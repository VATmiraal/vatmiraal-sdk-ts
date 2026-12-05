import { error, result, type Result } from 'result-interface';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { scoped } from '../common/safe/path';
import type { InferenceRequest } from './inference-types';

/** Append an inference request's failures to `errors`. */
function validateInference(input: DeepReadonly<InferenceRequest>, errors: ValidationError[]): void {
	const at = scoped('');
	if (input.description === '') {
		errors.push({ path: at('description'), message: 'must be a non-empty description' });
	}
}

/** Validate an inference request; returns it validated or the failures. */
export function inference(
	input: InferenceRequest
): Result<Safe<InferenceRequest>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateInference(input, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link inference}; narrows `input` when valid. */
export function isSafeInference(
	input: DeepReadonly<InferenceRequest>
): input is Safe<InferenceRequest> {
	const errors: ValidationError[] = [];
	validateInference(input, errors);
	return errors.length === 0;
}
