import type { StreamError, Truncation } from './tax-grid-output-types';
import { isStreamError, isTruncation } from './tax-grid-output-guards';
import type { RegistryMetadataLine } from './registry-metadata-types';
import { isRegistryMetadataLine } from './registry-metadata-guards';

/** The non-solution lines every analysis stream can carry: the registry line, the truncation marker,
 * or an engine error. */
export type StreamMarker = RegistryMetadataLine | Truncation | StreamError;

/**
 * Build a line parser for a solution stream: it parses one NDJSON line into a solution (via
 * `isSolution`), the registry line, the truncation marker, or an engine error, skipping anything
 * unparseable or unrecognised.
 */
export function parseSolutionLine<T>(
	isSolution: (value: unknown) => value is T
): (line: string) => T | StreamMarker | undefined {
	return (line) => {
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
	};
}
