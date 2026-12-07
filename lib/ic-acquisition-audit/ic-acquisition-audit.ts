import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { streamNdjson } from '../client/ndjson';
import { parseSolutionLine, type StreamMarker } from '../analysis/stream';
import type { IcAuditSolution, ReqIcAcquisitionAudit } from './ic-acquisition-audit-types';
import { isIcAuditSolution } from './ic-acquisition-audit-guards';

const PATH = '/ic-acquisition/audit';

/** A single line of an IC-acquisition audit stream: an audit solution, the registry line, the
 * truncation marker, or an engine error. */
export type IcAuditLine = IcAuditSolution | StreamMarker;

const parseLine = parseSolutionLine(isIcAuditSolution);

/**
 * Audit a transaction against the IC-acquisition grids the caller declared. Resolves to an async
 * iterable that yields one {@link IcAuditSolution} per IC acquisition as the service streams them,
 * optionally preceded by a {@link RegistryMetadataLine} when a party was registry-resolved, and
 * ending with a {@link Truncation} marker when the service's time budget cut the stream off. A failed
 * request or a non-ok status resolves as an error; an engine failure mid-stream is yielded as a
 * {@link StreamError} line.
 */
export function auditIcAcquisition(
	client: Client,
	request: ReqIcAcquisitionAudit
): SafePromise<AsyncIterable<IcAuditLine>, Error> {
	return streamNdjson(client, PATH, request, parseLine);
}
