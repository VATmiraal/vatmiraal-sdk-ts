import { result, error, safePromise, isError, type SafePromise } from 'result-interface';
import type { Client } from './types';
import { ApiError, isApiErrorBody } from './api-error';

/** Build the error for a non-ok response, preferring the API's structured error body. */
async function responseError(res: Response, path: string): Promise<Error> {
	const body = await safePromise(res.json());
	if (!isError(body) && isApiErrorBody(body.value)) {
		return new ApiError(res.status, body.value.type, body.value.message, body.value.extra);
	}
	return new Error(`${path} returned ${res.status}`);
}

/** Read an NDJSON body line by line, parsing each with `parse` and yielding the defined results. */
async function* readLines<T>(
	res: Response,
	parse: (line: string) => T | undefined
): AsyncIterable<T> {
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
				const parsed = parse(buffer.slice(0, nl));
				buffer = buffer.slice(nl + 1);
				if (parsed !== undefined) {
					yield parsed;
				}
			}
		}
		const parsed = parse(buffer);
		if (parsed !== undefined) {
			yield parsed;
		}
	} finally {
		reader.releaseLock();
	}
}

/**
 * POST `request` as JSON to `path` and stream the NDJSON response, parsing each line with `parse`
 * as it arrives. A failed request or a non-ok status resolves as an error; `parse` throwing (e.g.
 * on an engine-error line) surfaces while iterating.
 */
export async function streamNdjson<T>(
	client: Client,
	path: string,
	request: unknown,
	parse: (line: string) => T | undefined
): SafePromise<AsyncIterable<T>, Error> {
	const res = await client.request(path, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
		body: JSON.stringify(request)
	});
	if (isError(res)) {
		return res;
	}
	if (!res.value.ok) {
		return error(await responseError(res.value, path));
	}
	return result(readLines(res.value, parse));
}
