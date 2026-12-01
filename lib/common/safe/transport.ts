import { error, result, type Result } from 'result-interface';
import type { TransportInfo } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeOneOf } from './check';
import { scoped } from './path';

/** The `by` marker for no transport; valid on its own though it is not a transport-by value. */
const NONE = 'none';

/** Validate transport against the vocabulary; returns the validated transport or the failures. */
export function transport(
	input: TransportInfo,
	vocabulary: Vocabulary
): Result<Safe<TransportInfo>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateTransport(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link transport}; narrows `input` to `Safe<TransportInfo>`. */
export function isSafeTransport(
	input: DeepReadonly<TransportInfo>,
	vocabulary: Vocabulary
): input is Safe<TransportInfo> {
	const errors: ValidationError[] = [];
	validateTransport(input, vocabulary, '', errors);
	return errors.length === 0;
}

/** Append transport's failures to `errors` under `path` (used when nested in a transaction). */
export function validateTransport(
	input: DeepReadonly<TransportInfo>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	if (input.by !== undefined && input.by !== NONE) {
		mustBeOneOf(input.by, at('by'), vocabulary.transportBy, 'a known transport method', errors);
	}
}
