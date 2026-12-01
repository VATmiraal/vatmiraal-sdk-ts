import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { determination, isSafeDetermination } from '../../../lib/common/safe/request';
import type { ReqDetermination } from '../../../lib/analysis/tax-grid-input-types';
import { validRequest, VOCABULARY } from './fixtures';

describe(determination.name, () => {
	it('accepts a valid request', () => {
		expect(isError(determination(validRequest(), VOCABULARY))).toBe(false);
	});
	it('accepts a request without a mode', () => {
		const req = validRequest();
		delete req.mode;
		expect(isError(determination(req, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown mode', () => {
		const req = { ...validRequest(), mode: 'nope' } as unknown as ReqDetermination;
		expect(isError(determination(req, VOCABULARY))).toBe(true);
	});
	it('rejects an invalid transaction', () => {
		const req = validRequest();
		req.transaction.taxable_date = 'x';
		expect(isError(determination(req, VOCABULARY))).toBe(true);
	});
});

describe(isSafeDetermination.name, () => {
	it('narrows a valid request and rejects an invalid one', () => {
		expect(isSafeDetermination(validRequest(), VOCABULARY)).toBe(true);
		expect(
			isSafeDetermination(
				{ ...validRequest(), mode: 'nope' } as unknown as ReqDetermination,
				VOCABULARY
			)
		).toBe(false);
	});
});
