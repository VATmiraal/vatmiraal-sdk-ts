import { describe, it, expect } from 'vitest';
import { isAuditSolution, isGridMismatch } from '../../lib/audit/audit-guards';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const reference = {
	article: '15',
	paragraph: '2',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const ground = { references: [reference], labels };
const justification = {
	place_of_supply: { zone: 'be', ...ground },
	debtor: { party: 'supplier', ...ground },
	deductibility: { proportion: 100, ...ground },
	exemption: { status: 'taxable', references: [reference], denials: [], labels },
	rate: { percentage: 21, reference: null, labels },
	private_use_amount: 0,
	import_treatment: { treatment: 'none', ...ground }
};
const obligation = { type: 'register_in', zone: 'fr', reference, labels };
const grid = { grid: '00', amount: 100 };
const mismatch = { grid: '00', declared: 100, expected: 90 };
const error = { kind: 'transport_mismatch', labels };

describe(isGridMismatch.name, () => {
	it('accepts a well-formed mismatch and rejects malformed ones', () => {
		expect(isGridMismatch(mismatch)).toBe(true);
		expect(isGridMismatch(null)).toBe(false);
		expect(isGridMismatch({ grid: 1, declared: 1, expected: 2 })).toBe(false);
		expect(isGridMismatch({ grid: '00', declared: 'x', expected: 2 })).toBe(false);
		expect(isGridMismatch({ grid: '00', declared: 1, expected: 'x' })).toBe(false);
	});
});

describe(isAuditSolution.name, () => {
	it('accepts each outcome with its payload', () => {
		expect(
			isAuditSolution({
				variables: {},
				outcome: 'valid',
				form: 'form625',
				justification,
				obligations: [obligation]
			})
		).toBe(true);
		expect(
			isAuditSolution({ variables: {}, outcome: 'missing_grids', missing_grids: [grid] })
		).toBe(true);
		expect(
			isAuditSolution({ variables: {}, outcome: 'invalid', mismatches: [mismatch], extra: [grid] })
		).toBe(true);
		expect(isAuditSolution({ variables: {}, outcome: 'invalid', error })).toBe(true);
		expect(isAuditSolution({ variables: {}, outcome: 'valid' })).toBe(true);
	});

	it('rejects an unknown outcome, a non-record, and bad variables', () => {
		expect(isAuditSolution(null)).toBe(false);
		expect(isAuditSolution({ variables: {}, outcome: 'nope' })).toBe(false);
		expect(isAuditSolution({ variables: 'x', outcome: 'valid' })).toBe(false);
	});

	it('rejects each malformed optional field', () => {
		const base = { variables: {}, outcome: 'valid' };
		expect(isAuditSolution({ ...base, form: 'form629' })).toBe(false);
		expect(isAuditSolution({ ...base, justification: {} })).toBe(false);
		expect(isAuditSolution({ ...base, obligations: [{}] })).toBe(false);
		expect(isAuditSolution({ ...base, missing_grids: [{}] })).toBe(false);
		expect(isAuditSolution({ ...base, mismatches: [{}] })).toBe(false);
		expect(isAuditSolution({ ...base, extra: [{}] })).toBe(false);
		expect(isAuditSolution({ ...base, error: { kind: 'nope' } })).toBe(false);
	});
});
