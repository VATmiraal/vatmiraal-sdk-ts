import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { parseInvoiceOptions, isSafeParseInvoiceOptions } from '../../lib/invoice/safe';

describe(parseInvoiceOptions.name, () => {
	it('accepts options with a known mode or no mode', () => {
		expect(isError(parseInvoiceOptions({}))).toBe(false);
		expect(isError(parseInvoiceOptions({ mode: 'vision' }))).toBe(false);
	});
	it('rejects an unknown mode', () => {
		expect(isError(parseInvoiceOptions({ mode: 'nope' as 'vision' }))).toBe(true);
	});
});

describe(isSafeParseInvoiceOptions.name, () => {
	it('narrows valid options and rejects an unknown mode', () => {
		expect(isSafeParseInvoiceOptions({ mode: 'auto' })).toBe(true);
		expect(isSafeParseInvoiceOptions({ mode: 'nope' as 'auto' })).toBe(false);
	});
});
