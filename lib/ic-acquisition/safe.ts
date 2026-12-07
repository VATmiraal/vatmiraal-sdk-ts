import { error, result, type Result } from 'result-interface';
import type { Vocabulary } from '../common/safe/vocabulary';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { validateDetermination } from '../common/safe/request';
import type { ReqIcAcquisition } from './ic-acquisition-input-types';

/** Validate an IC-acquisition request against the vocabulary; returns it or the failures. */
export function icAcquisition(
	input: ReqIcAcquisition,
	vocabulary: Vocabulary
): Result<Safe<ReqIcAcquisition>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateDetermination(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link icAcquisition}; narrows `input` when valid. */
export function isSafeIcAcquisition(
	input: DeepReadonly<ReqIcAcquisition>,
	vocabulary: Vocabulary
): input is Safe<ReqIcAcquisition> {
	const errors: ValidationError[] = [];
	validateDetermination(input, vocabulary, '', errors);
	return errors.length === 0;
}
