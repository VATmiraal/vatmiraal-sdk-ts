import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { streamNdjson } from '../client/ndjson';
import { parseSolutionLine, type StreamMarker } from '../analysis/stream';
import type { AuditSolution, ReqGridAudit } from './audit-types';
import { isAuditSolution } from './audit-guards';

const PATH = '/tax-grid-analysis/audit';

/** A single line of an audit stream: an audit solution, the registry line, the truncation marker,
 * or an engine error. */
export type AuditLine = AuditSolution | StreamMarker;

const parseLine = parseSolutionLine(isAuditSolution);

/**
 * Audit a transaction against the tax grids the caller declared. Resolves to an async iterable that
 * yields one {@link AuditSolution} per determination as the service streams them, optionally preceded
 * by a {@link RegistryMetadataLine} when a party was registry-resolved, and ending with a
 * {@link Truncation} marker when the service's time budget cut the stream off. A failed request or a
 * non-ok status resolves as an error; an engine failure mid-stream is yielded as a
 * {@link StreamError} line.
 */
export function auditTaxGrid(
	client: Client,
	request: ReqGridAudit
): SafePromise<AsyncIterable<AuditLine>, Error> {
	return streamNdjson(client, PATH, request, parseLine);
}
