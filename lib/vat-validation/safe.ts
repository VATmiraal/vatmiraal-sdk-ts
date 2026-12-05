import { error, result, type Result } from 'result-interface';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { scoped } from '../common/safe/path';
import type { VatValidationInput } from './vat-validation-types';

/** Append a VAT-validation request's failures to `errors`. */
function validateVatValidation(
	input: DeepReadonly<VatValidationInput>,
	errors: ValidationError[]
): void {
	const at = scoped('');
	if (input.vat === '') {
		errors.push({ path: at('vat'), message: 'must be a non-empty VAT number' });
	}
}

/**
 * Validate a VAT-validation request; returns it validated or the failures. The VAT number is
 * checked only for presence — whether it is a valid number is exactly what the route decides.
 */
export function vatValidation(
	input: VatValidationInput
): Result<Safe<VatValidationInput>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateVatValidation(input, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link vatValidation}; narrows `input` when valid. */
export function isSafeVatValidation(
	input: DeepReadonly<VatValidationInput>
): input is Safe<VatValidationInput> {
	const errors: ValidationError[] = [];
	validateVatValidation(input, errors);
	return errors.length === 0;
}
