import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { streamNdjson } from '../client/ndjson';
import { parseSolutionLine, type StreamMarker } from '../analysis/stream';
import type { ReqIcAcquisition } from './ic-acquisition-input-types';
import type { IcAcquisitionSolution } from './ic-acquisition-output-types';
import { isIcAcquisitionSolution } from './ic-acquisition-output-guards';

const PATH = '/ic-acquisition';

/** A single line of an IC-acquisition stream: a solution, the registry line, the truncation marker,
 * or an engine error. */
export type IcAcquisitionLine = IcAcquisitionSolution | StreamMarker;

const parseLine = parseSolutionLine(isIcAcquisitionSolution);

/**
 * Decide the intra-community acquisition for a transaction. Resolves to an async iterable that yields
 * one {@link IcAcquisitionSolution} per line as the service streams them, optionally preceded by a
 * {@link RegistryMetadataLine} when a party was registry-resolved, and ending with a
 * {@link Truncation} marker when the service's time budget cut the stream off. A failed request or a
 * non-ok status resolves as an error; an engine failure mid-stream is yielded as a
 * {@link StreamError} line.
 */
export function analyzeIcAcquisition(
	client: Client,
	request: ReqIcAcquisition
): SafePromise<AsyncIterable<IcAcquisitionLine>, Error> {
	return streamNdjson(client, PATH, request, parseLine);
}
