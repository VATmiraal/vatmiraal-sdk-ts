import { result, error, safePromise, isError, type SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { ApiError, isApiErrorBody } from '../client/api-error';
import { isRecord } from '../common/guards';
import type { ReqDetermination } from './tax-grid-input-types';
import type { Solution, Truncation } from './tax-grid-output-types';
import { isSolution, isTruncation } from './tax-grid-output-guards';

const PATH = '/tax-grid-analysis';

/** Build the error for a non-ok response, preferring the API's structured error body. */
async function responseError(res: Response): Promise<Error> {
	const body = await safePromise(res.json());
	if (!isError(body) && isApiErrorBody(body.value)) {
		return new ApiError(res.status, body.value.type, body.value.message, body.value.extra);
	}
	return new Error(`${PATH} returned ${res.status}`);
}

/** Parse one NDJSON line into a solution or the truncation marker, throwing on an engine-error
 * line and skipping anything unparseable or unrecognised. */
function parseLine(line: string): Solution | Truncation | undefined {
	let value: unknown;
	try {
		value = JSON.parse(line);
	} catch {
		return undefined;
	}
	if (isSolution(value)) {
		return value;
	}
	if (isTruncation(value)) {
		return value;
	}
	if (isRecord(value) && typeof value.error === 'string') {
		throw new Error(value.error);
	}
	return undefined;
}

/** Yield each parsed line of the determination's NDJSON body as it arrives. */
async function* streamSolutions(res: Response): AsyncIterable<Solution | Truncation> {
	if (!res.body) {
		return;
	}
	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let buffer = '';
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) {
				break;
			}
			buffer += decoder.decode(value, { stream: true });
			let nl: number;
			while ((nl = buffer.indexOf('\n')) !== -1) {
				const parsed = parseLine(buffer.slice(0, nl));
				buffer = buffer.slice(nl + 1);
				if (parsed !== undefined) {
					yield parsed;
				}
			}
		}
		const parsed = parseLine(buffer);
		if (parsed !== undefined) {
			yield parsed;
		}
	} finally {
		reader.releaseLock();
	}
}

/**
 * Determine the tax grids for a transaction. Resolves to an async iterable that yields one
 * {@link Solution} per line as the service streams them, ending with a {@link Truncation} marker
 * when the service's time budget cut the stream off. A failed request or a non-ok status resolves
 * as an error; an engine failure mid-stream throws while iterating.
 */
export async function analyzeTaxGrid(
	client: Client,
	request: ReqDetermination
): SafePromise<AsyncIterable<Solution | Truncation>, Error> {
	const res = await client.request(PATH, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
		body: JSON.stringify(request)
	});
	if (isError(res)) {
		return res;
	}
	if (!res.value.ok) {
		return error(await responseError(res.value));
	}
	return result(streamSolutions(res.value));
}
