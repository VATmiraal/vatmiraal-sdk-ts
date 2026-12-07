import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { icAcquisitionAudit, isSafeIcAcquisitionAudit } from '../../lib/ic-acquisition-audit/safe';
import type { ReqIcAcquisitionAudit } from '../../lib/ic-acquisition-audit/ic-acquisition-audit-types';
import { validRequest, VOCABULARY } from '../common/safe/fixtures';

function auditRequest(): ReqIcAcquisitionAudit {
	return {
		mode: 'vies',
		transaction: validRequest().transaction,
		grids: [{ grid: '81', amount: 100 }]
	};
}

describe(icAcquisitionAudit.name, () => {
	it('accepts a valid audit request', () => {
		expect(isError(icAcquisitionAudit(auditRequest(), VOCABULARY))).toBe(false);
	});
	it('accepts a request without a mode', () => {
		const req = auditRequest();
		delete req.mode;
		expect(isError(icAcquisitionAudit(req, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown mode', () => {
		expect(
			isError(icAcquisitionAudit({ ...auditRequest(), mode: 'nope' as 'vies' }, VOCABULARY))
		).toBe(true);
	});
	it('rejects an invalid transaction', () => {
		const req = auditRequest();
		req.transaction = { ...req.transaction, declarant: 'nope' };
		expect(isError(icAcquisitionAudit(req, VOCABULARY))).toBe(true);
	});
	it('rejects an empty grid number and a non-finite amount', () => {
		expect(
			isError(
				icAcquisitionAudit({ ...auditRequest(), grids: [{ grid: '', amount: 1 }] }, VOCABULARY)
			)
		).toBe(true);
		expect(
			isError(
				icAcquisitionAudit({ ...auditRequest(), grids: [{ grid: '81', amount: NaN }] }, VOCABULARY)
			)
		).toBe(true);
	});
});

describe(isSafeIcAcquisitionAudit.name, () => {
	it('narrows a valid request and rejects an invalid one', () => {
		expect(isSafeIcAcquisitionAudit(auditRequest(), VOCABULARY)).toBe(true);
		expect(
			isSafeIcAcquisitionAudit({ ...auditRequest(), mode: 'nope' as 'vies' }, VOCABULARY)
		).toBe(false);
	});
});
