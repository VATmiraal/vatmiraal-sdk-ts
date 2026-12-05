import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { gridAudit, isSafeGridAudit } from '../../lib/audit/safe';
import type { ReqGridAudit } from '../../lib/audit/audit-types';
import { validRequest, VOCABULARY } from '../common/safe/fixtures';

function auditRequest(): ReqGridAudit {
	return {
		mode: 'vies',
		transaction: validRequest().transaction,
		grids: [{ grid: '00', amount: 100 }]
	};
}

describe(gridAudit.name, () => {
	it('accepts a valid audit request', () => {
		expect(isError(gridAudit(auditRequest(), VOCABULARY))).toBe(false);
	});
	it('accepts a request without a mode', () => {
		const req = auditRequest();
		delete req.mode;
		expect(isError(gridAudit(req, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown mode', () => {
		expect(isError(gridAudit({ ...auditRequest(), mode: 'nope' as 'vies' }, VOCABULARY))).toBe(
			true
		);
	});
	it('rejects an invalid transaction', () => {
		const req = auditRequest();
		req.transaction = { ...req.transaction, declarant: 'nope' };
		expect(isError(gridAudit(req, VOCABULARY))).toBe(true);
	});
	it('rejects an empty grid number and a non-finite amount', () => {
		expect(
			isError(gridAudit({ ...auditRequest(), grids: [{ grid: '', amount: 1 }] }, VOCABULARY))
		).toBe(true);
		expect(
			isError(gridAudit({ ...auditRequest(), grids: [{ grid: '00', amount: NaN }] }, VOCABULARY))
		).toBe(true);
	});
});

describe(isSafeGridAudit.name, () => {
	it('narrows a valid request and rejects an invalid one', () => {
		expect(isSafeGridAudit(auditRequest(), VOCABULARY)).toBe(true);
		expect(isSafeGridAudit({ ...auditRequest(), mode: 'nope' as 'vies' }, VOCABULARY)).toBe(false);
	});
});
