import { describe, it, expect } from 'vitest';
import { isIcAuditSolution } from '../../lib/ic-acquisition-audit/ic-acquisition-audit-guards';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const reference = {
	article: '25ter',
	paragraph: '1',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const taxability = { taxability: 'taxable', references: [reference], labels };
const obligation = { type: 'register_in', zone: 'fr', reference, labels };
const grid = { grid: '81', amount: 100 };
const mismatch = { grid: '81', declared: 100, expected: 90 };
const bareReason = { reason: 'no_movement', labels };
const error = { kind: 'transport_mismatch', labels };

describe(isIcAuditSolution.name, () => {
	it('accepts each outcome with its payload', () => {
		expect(
			isIcAuditSolution({
				variables: {},
				outcome: 'valid',
				form: 'own_procedure',
				justification: taxability,
				obligations: [obligation]
			})
		).toBe(true);
		expect(
			isIcAuditSolution({ variables: {}, outcome: 'missing_grids', missing_grids: [grid] })
		).toBe(true);
		expect(
			isIcAuditSolution({
				variables: {},
				outcome: 'invalid',
				mismatches: [mismatch],
				extra: [grid]
			})
		).toBe(true);
		expect(isIcAuditSolution({ variables: {}, outcome: 'invalid', error })).toBe(true);
		expect(
			isIcAuditSolution({ variables: {}, outcome: 'no_ic_acquisition', reasons: [bareReason] })
		).toBe(true);
		expect(isIcAuditSolution({ variables: {}, outcome: 'valid' })).toBe(true);
	});

	it('rejects an unknown outcome, a non-record, and bad variables', () => {
		expect(isIcAuditSolution(null)).toBe(false);
		expect(isIcAuditSolution({ variables: {}, outcome: 'nope' })).toBe(false);
		expect(isIcAuditSolution({ variables: 'x', outcome: 'valid' })).toBe(false);
	});

	it('rejects each malformed optional field', () => {
		const base = { variables: {}, outcome: 'valid' };
		expect(isIcAuditSolution({ ...base, form: 'form999' })).toBe(false);
		expect(isIcAuditSolution({ ...base, justification: {} })).toBe(false);
		expect(isIcAuditSolution({ ...base, reasons: [{}] })).toBe(false);
		expect(isIcAuditSolution({ ...base, obligations: [{}] })).toBe(false);
		expect(isIcAuditSolution({ ...base, missing_grids: [{}] })).toBe(false);
		expect(isIcAuditSolution({ ...base, mismatches: [{}] })).toBe(false);
		expect(isIcAuditSolution({ ...base, extra: [{}] })).toBe(false);
		expect(isIcAuditSolution({ ...base, error: { kind: 'nope' } })).toBe(false);
	});
});
