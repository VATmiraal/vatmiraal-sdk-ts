import { error, result, type Result } from 'result-interface';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { mustBeOneOf } from '../common/safe/check';
import { scoped } from '../common/safe/path';
import type { ParseInvoiceOptions } from './invoice-types';
import { INVOICE_MODES } from './invoice-types';

/** Append a parse-invoice options' failures to `errors`. */
function validateParseInvoiceOptions(
	input: DeepReadonly<ParseInvoiceOptions>,
	errors: ValidationError[]
): void {
	const at = scoped('');
	if (input.mode !== undefined) {
		mustBeOneOf(input.mode, at('mode'), INVOICE_MODES, 'a known extraction mode', errors);
	}
}

/** Validate the options passed to {@link parseInvoice}; returns them validated or the failures. */
export function parseInvoiceOptions(
	input: ParseInvoiceOptions
): Result<Safe<ParseInvoiceOptions>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateParseInvoiceOptions(input, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link parseInvoiceOptions}; narrows `input` when valid. */
export function isSafeParseInvoiceOptions(
	input: DeepReadonly<ParseInvoiceOptions>
): input is Safe<ParseInvoiceOptions> {
	const errors: ValidationError[] = [];
	validateParseInvoiceOptions(input, errors);
	return errors.length === 0;
}
