import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { streamNdjson } from '../client/ndjson';
import type { ReqDetermination } from './tax-grid-input-types';
import type { Solution } from './tax-grid-output-types';
import { isSolution } from './tax-grid-output-guards';
import { parseSolutionLine, type StreamMarker } from './stream';

export type DeterminationLine = Solution | StreamMarker;

const PATH = '/tax-grid-analysis';

const parseLine = parseSolutionLine(isSolution);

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
	return streamNdjson(client, PATH, request, parseLine);
}
