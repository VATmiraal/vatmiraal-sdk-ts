import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { icAcquisition, isSafeIcAcquisition } from '../../lib/ic-acquisition/safe';
import type { ReqIcAcquisition } from '../../lib/ic-acquisition/ic-acquisition-input-types';
import { validRequest, VOCABULARY } from '../common/safe/fixtures';

function icRequest(): ReqIcAcquisition {
	return { mode: 'vies', transaction: validRequest().transaction };
}

describe(icAcquisition.name, () => {
	it('accepts a valid request', () => {
		expect(isError(icAcquisition(icRequest(), VOCABULARY))).toBe(false);
	});
	it('accepts a request without a mode', () => {
		const req = icRequest();
		delete req.mode;
		expect(isError(icAcquisition(req, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown mode', () => {
		expect(isError(icAcquisition({ ...icRequest(), mode: 'nope' as 'vies' }, VOCABULARY))).toBe(
			true
		);
	});
	it('rejects an invalid transaction', () => {
		const req = icRequest();
		req.transaction = { ...req.transaction, declarant: 'nope' };
		expect(isError(icAcquisition(req, VOCABULARY))).toBe(true);
	});
});

describe(isSafeIcAcquisition.name, () => {
	it('narrows a valid request and rejects an invalid one', () => {
		expect(isSafeIcAcquisition(icRequest(), VOCABULARY)).toBe(true);
		expect(isSafeIcAcquisition({ ...icRequest(), mode: 'nope' as 'vies' }, VOCABULARY)).toBe(false);
	});
});
