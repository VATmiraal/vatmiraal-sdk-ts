import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { streamNdjson } from '../client/ndjson';
import type { ReqDetermination } from './tax-grid-input-types';
import type { Solution, StreamError, Truncation } from './tax-grid-output-types';
import { isSolution, isStreamError, isTruncation } from './tax-grid-output-guards';
import type { RegistryMetadataLine } from './registry-metadata-types';
import { isRegistryMetadataLine } from './registry-metadata-guards';

export type DeterminationLine = Solution | RegistryMetadataLine | Truncation | StreamError;

const PATH = '/tax-grid-analysis';

/** Parse one NDJSON line into a solution, the registry line, the truncation marker, or an engine
 * error, skipping anything unparseable or unrecognised. */
function parseNdJsonLine(line: string): DeterminationLine | undefined {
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
	if (isRegistryMetadataLine(value)) {
		return value;
	}
	if (isStreamError(value)) {
		return value;
	}
	return undefined;
}

/**
 * Determine the tax grids for a transaction. Resolves to an async iterable that yields one
 * {@link Solution} per line as the service streams them, optionally preceded by a
 * {@link RegistryMetadataLine} when a party was registry-resolved, and ending with a
 * {@link Truncation} marker when the service's time budget cut the stream off. A failed request or
 * a non-ok status resolves as an error; an engine failure mid-stream is yielded as a
 * {@link StreamError} line.
 */
export function analyzeTaxGrid(
	client: Client,
	request: ReqDetermination
): SafePromise<AsyncIterable<DeterminationLine>, Error> {
	return streamNdjson(client, PATH, request, parseNdJsonLine);
}
