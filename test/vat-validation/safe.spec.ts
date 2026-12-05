import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { vatValidation, isSafeVatValidation } from '../../lib/vat-validation/safe';

describe(vatValidation.name, () => {
	it('accepts a non-empty VAT number', () => {
		expect(isError(vatValidation({ vat: 'BE0123456789' }))).toBe(false);
		expect(isError(vatValidation({ vat: 'BE0', template_validation: true }))).toBe(false);
	});
	it('rejects an empty VAT number', () => {
		expect(isError(vatValidation({ vat: '' }))).toBe(true);
	});
});

describe(isSafeVatValidation.name, () => {
	it('narrows a valid input and rejects an empty one', () => {
		expect(isSafeVatValidation({ vat: 'BE0' })).toBe(true);
		expect(isSafeVatValidation({ vat: '' })).toBe(false);
	});
});
