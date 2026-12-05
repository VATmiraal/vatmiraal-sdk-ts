import { error, result, type Result } from 'result-interface';
import type { ReqDetermination } from '../../analysis/tax-grid-input-types';
import { DETERMINATION_MODES } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeOneOf } from './check';
import { validateClientTransaction } from './transaction';
import { scoped } from './path';

/** Validate a full determination request; returns the validated request or the failures. */
export function determination(
	input: ReqDetermination,
	vocabulary: Vocabulary
): Result<Safe<ReqDetermination>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateDetermination(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link determination}; narrows `input` when valid. */
export function isSafeDetermination(
	input: DeepReadonly<ReqDetermination>,
	vocabulary: Vocabulary
): input is Safe<ReqDetermination> {
	const errors: ValidationError[] = [];
	validateDetermination(input, vocabulary, '', errors);
	return errors.length === 0;
}

/** Append a request's failures to `errors` under `path`. */
export function validateDetermination(
	input: DeepReadonly<ReqDetermination>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	if (input.mode !== undefined) {
		mustBeOneOf(input.mode, at('mode'), DETERMINATION_MODES, "'template' or 'vies'", errors);
	}
	validateClientTransaction(input.transaction, vocabulary, at('transaction'), errors);
}
