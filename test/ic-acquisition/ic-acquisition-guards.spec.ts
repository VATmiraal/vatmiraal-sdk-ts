import { describe, it, expect } from 'vitest';
import {
	isAcquisitionSolution,
	isBareReason,
	isDeniedCase,
	isIcAcquisitionSolution,
	isIcJustification,
	isIcReason,
	isInvalidIcSolution,
	isNoAcquisitionSolution,
	isTaxability
} from '../../lib/ic-acquisition/ic-acquisition-output-guards';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const reference = {
	article: '25ter',
	paragraph: '1',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const ground = { references: [reference], labels };
const taxability = { taxability: 'taxable', references: [reference], labels };
const legal = {
	place_of_supply: { zone: 'be', ...ground },
	debtor: { party: 'receiver', ...ground },
	deductibility: { proportion: 100, ...ground },
	exemption: { status: 'taxable', references: [reference], denials: [], labels },
	rate: { percentage: 21, reference: null, labels },
	private_use_amount: 0,
	import_treatment: { treatment: 'none', ...ground }
};
const obligation = { type: 'register_in', zone: 'fr', reference, labels };
const grid = { grid: '81', amount: 100 };
const deniedCase = { case: 'triangular', conditions: [{ code: 'A', labels }] };
const bareReason = { reason: 'no_movement', labels };
const error = { kind: 'transport_mismatch', labels };

describe(isTaxability.name, () => {
	it('accepts a well-formed verdict and rejects malformed ones', () => {
		expect(isTaxability(taxability)).toBe(true);
		expect(isTaxability(null)).toBe(false);
		expect(isTaxability({ taxability: 1, references: [], labels })).toBe(false);
		expect(isTaxability({ taxability: 'taxable', references: [{}], labels })).toBe(false);
	});
});

describe(isIcJustification.name, () => {
	it('accepts both the taxability and legal views', () => {
		expect(isIcJustification(taxability)).toBe(true);
		expect(isIcJustification(legal)).toBe(true);
		expect(isIcJustification({})).toBe(false);
	});
});

describe(isDeniedCase.name, () => {
	it('accepts a well-formed case and rejects malformed ones', () => {
		expect(isDeniedCase(deniedCase)).toBe(true);
		expect(isDeniedCase({ case: 'x', conditions: [{}] })).toBe(false);
		expect(isDeniedCase({ conditions: [] })).toBe(false);
	});
});

describe(isBareReason.name, () => {
	it('accepts a well-formed reason and rejects malformed ones', () => {
		expect(isBareReason(bareReason)).toBe(true);
		expect(isBareReason({ reason: 1, labels })).toBe(false);
		expect(isBareReason({ reason: 'x' })).toBe(false);
	});
});

describe(isIcReason.name, () => {
	it('accepts a denied case or a bare reason', () => {
		expect(isIcReason(deniedCase)).toBe(true);
		expect(isIcReason(bareReason)).toBe(true);
		expect(isIcReason({})).toBe(false);
	});
});

describe(isIcAcquisitionSolution.name, () => {
	it('accepts each outcome with its payload', () => {
		expect(
			isAcquisitionSolution({
				variables: {},
				outcome: 'ic_acquisition',
				form: 'form625',
				grids: [grid],
				justification: taxability,
				obligations: [obligation]
			})
		).toBe(true);
		expect(
			isNoAcquisitionSolution({
				variables: {},
				outcome: 'no_ic_acquisition',
				reasons: [bareReason]
			})
		).toBe(true);
		expect(isInvalidIcSolution({ variables: {}, outcome: 'invalid', error })).toBe(true);
		expect(
			isInvalidIcSolution({ variables: {}, outcome: 'invalid', error, justification: legal })
		).toBe(true);
		expect(
			isIcAcquisitionSolution({ variables: {}, outcome: 'no_ic_acquisition', reasons: [] })
		).toBe(true);
	});

	it('rejects an unknown outcome, a non-record, and a bad form', () => {
		expect(isIcAcquisitionSolution(null)).toBe(false);
		expect(isIcAcquisitionSolution({ variables: {}, outcome: 'nope' })).toBe(false);
		expect(
			isAcquisitionSolution({
				variables: {},
				outcome: 'ic_acquisition',
				form: 'form999',
				grids: [grid],
				justification: taxability,
				obligations: []
			})
		).toBe(false);
	});

	it('rejects each malformed payload', () => {
		expect(
			isAcquisitionSolution({ variables: {}, outcome: 'ic_acquisition', form: 'form625' })
		).toBe(false);
		expect(
			isNoAcquisitionSolution({ variables: {}, outcome: 'no_ic_acquisition', reasons: [{}] })
		).toBe(false);
		expect(
			isInvalidIcSolution({ variables: {}, outcome: 'invalid', error: { kind: 'nope' } })
		).toBe(false);
	});
});
