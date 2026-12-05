import { describe, it, expect } from 'vitest';
import {
	isDebtor,
	isDeductibility,
	isDenial,
	isDenialCondition,
	isDeterminationError,
	isDeterminedSolution,
	isExemption,
	isGrid,
	isImportTreatment,
	isInvalidSolution,
	isJustification,
	isObligation,
	isPlaceOfSupply,
	isRate,
	isRateReference,
	isSolution,
	isStreamError,
	isTransactionKind,
	isTruncation
} from '../../lib/analysis/tax-grid-output-guards';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const reference = {
	article: '15',
	paragraph: '2',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const placeOfSupply = { zone: 'be', references: [reference], labels };
const debtor = { party: 'supplier', references: [reference], labels };
const deductibility = { proportion: 100, references: [reference], labels };
const denialCondition = { code: 'c1', labels };
const denial = { route: 'r1', conditions: [denialCondition] };
const exemption = { status: 'exempt', references: [reference], denials: [denial], labels };
const rateReference = { kind: 'kb20', table: 't', rubric: 'r', subrubric: 's', description: 'd' };
const rate = { percentage: 21, reference: rateReference, labels };
const importTreatment = { treatment: 'none', references: [reference], labels };
const justification = {
	place_of_supply: placeOfSupply,
	debtor,
	deductibility,
	exemption,
	rate,
	private_use_amount: 0,
	import_treatment: importTreatment
};
const grid = { grid: '00', amount: 100 };
const obligation = { type: 'register_in', zone: 'be', reference, labels };

describe(isGrid.name, () => {
	it('accepts a grid and rejects malformed fields', () => {
		expect(isGrid(grid)).toBe(true);
		expect(isGrid(null)).toBe(false);
		expect(isGrid({ ...grid, grid: 1 })).toBe(false);
		expect(isGrid({ ...grid, amount: '1' })).toBe(false);
	});
});

describe(isPlaceOfSupply.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isPlaceOfSupply(placeOfSupply)).toBe(true);
		expect(isPlaceOfSupply(null)).toBe(false);
		expect(isPlaceOfSupply({ ...placeOfSupply, zone: 1 })).toBe(false);
		expect(isPlaceOfSupply({ ...placeOfSupply, references: [{}] })).toBe(false);
		expect(isPlaceOfSupply({ ...placeOfSupply, labels: {} })).toBe(false);
	});
});

describe(isDebtor.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isDebtor(debtor)).toBe(true);
		expect(isDebtor({ ...debtor, party: 1 })).toBe(false);
		expect(isDebtor({ ...debtor, references: 'x' })).toBe(false);
	});
});

describe(isDeductibility.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isDeductibility(deductibility)).toBe(true);
		expect(isDeductibility({ ...deductibility, proportion: '1' })).toBe(false);
	});
});

describe(isDenialCondition.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isDenialCondition(denialCondition)).toBe(true);
		expect(isDenialCondition({ ...denialCondition, code: 1 })).toBe(false);
		expect(isDenialCondition({ ...denialCondition, labels: {} })).toBe(false);
	});
});

describe(isDenial.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isDenial(denial)).toBe(true);
		expect(isDenial({ ...denial, route: 1 })).toBe(false);
		expect(isDenial({ ...denial, conditions: [{}] })).toBe(false);
	});
});

describe(isExemption.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isExemption(exemption)).toBe(true);
		expect(isExemption({ ...exemption, status: 1 })).toBe(false);
		expect(isExemption({ ...exemption, denials: [{}] })).toBe(false);
	});
});

describe(isRateReference.name, () => {
	it('accepts with and without the optional KB-20 fields', () => {
		expect(isRateReference(rateReference)).toBe(true);
		expect(isRateReference({ kind: 'standard' })).toBe(true);
	});
	it('rejects malformed fields', () => {
		expect(isRateReference(null)).toBe(false);
		expect(isRateReference({ kind: 1 })).toBe(false);
		expect(isRateReference({ kind: 'kb20', table: 1 })).toBe(false);
		expect(isRateReference({ kind: 'kb20', rubric: 1 })).toBe(false);
		expect(isRateReference({ kind: 'kb20', subrubric: 1 })).toBe(false);
		expect(isRateReference({ kind: 'kb20', description: 1 })).toBe(false);
	});
});

describe(isRate.name, () => {
	it('accepts a reference or null, and rejects malformed fields', () => {
		expect(isRate(rate)).toBe(true);
		expect(isRate({ ...rate, reference: null })).toBe(true);
		expect(isRate({ ...rate, percentage: '21' })).toBe(false);
		expect(isRate({ ...rate, reference: { kind: 1 } })).toBe(false);
	});
});

describe(isImportTreatment.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isImportTreatment(importTreatment)).toBe(true);
		expect(isImportTreatment({ ...importTreatment, treatment: 1 })).toBe(false);
	});
});

describe(isJustification.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isJustification(justification)).toBe(true);
		expect(isJustification(null)).toBe(false);
		expect(isJustification({ ...justification, place_of_supply: {} })).toBe(false);
		expect(isJustification({ ...justification, debtor: {} })).toBe(false);
		expect(isJustification({ ...justification, deductibility: {} })).toBe(false);
		expect(isJustification({ ...justification, exemption: {} })).toBe(false);
		expect(isJustification({ ...justification, rate: {} })).toBe(false);
		expect(isJustification({ ...justification, private_use_amount: '0' })).toBe(false);
		expect(isJustification({ ...justification, import_treatment: {} })).toBe(false);
	});
});

describe(isObligation.name, () => {
	it('accepts with and without a zone, and rejects malformed fields', () => {
		expect(isObligation(obligation)).toBe(true);
		expect(isObligation({ type: 'file', reference, labels })).toBe(true);
		expect(isObligation({ ...obligation, type: 1 })).toBe(false);
		expect(isObligation({ ...obligation, zone: 1 })).toBe(false);
		expect(isObligation({ ...obligation, reference: {} })).toBe(false);
	});
});

describe(isTransactionKind.name, () => {
	it('accepts and rejects malformed fields', () => {
		expect(isTransactionKind({ tag: 'delivery', arguments: ['be'] })).toBe(true);
		expect(isTransactionKind({ tag: 1, arguments: [] })).toBe(false);
		expect(isTransactionKind({ tag: 'delivery', arguments: [1] })).toBe(false);
	});
});

describe(isDeterminationError.name, () => {
	it('accepts each error kind', () => {
		expect(
			isDeterminationError({ kind: 'party_inconsistency', party: 's', rule: 'r', labels })
		).toBe(true);
		expect(
			isDeterminationError({ kind: 'vat_mismatch', charged: 1, expected: 0, cause: 'c', labels })
		).toBe(true);
		expect(isDeterminationError({ kind: 'transport_mismatch', labels })).toBe(true);
		expect(isDeterminationError({ kind: 'private_use_out_of_scope', labels })).toBe(true);
		expect(isDeterminationError({ kind: 'private_use_on_capped_deduction', labels })).toBe(true);
		expect(
			isDeterminationError({ kind: 'unknown_country', party: 's', country: 'x', labels })
		).toBe(true);
		expect(isDeterminationError({ kind: 'invalid_vat_id', party: 's', labels })).toBe(true);
		expect(
			isDeterminationError({
				kind: 'unexpected_intervat_property',
				party: 's',
				property: 'p',
				labels
			})
		).toBe(true);
		expect(
			isDeterminationError({
				kind: 'place_incoherent',
				alias: 'a',
				transaction_kind: { tag: 'delivery', arguments: [] },
				labels
			})
		).toBe(true);
		expect(
			isDeterminationError({
				kind: 'place_incoherent',
				alias: 'a',
				transaction_kind: { tag: 'delivery', arguments: [] },
				context: ['x'],
				labels
			})
		).toBe(true);
		expect(isDeterminationError({ kind: 'missing_input', input: 'i', reference, labels })).toBe(
			true
		);
	});
	it('rejects an unknown kind, missing labels, and malformed fields', () => {
		expect(isDeterminationError(null)).toBe(false);
		expect(isDeterminationError({ kind: 'nope', labels })).toBe(false);
		expect(isDeterminationError({ kind: 'transport_mismatch' })).toBe(false);
		expect(isDeterminationError({ kind: 'party_inconsistency', party: 1, rule: 'r', labels })).toBe(
			false
		);
		expect(
			isDeterminationError({ kind: 'vat_mismatch', charged: '1', expected: 0, cause: 'c', labels })
		).toBe(false);
		expect(isDeterminationError({ kind: 'unknown_country', party: 's', country: 1, labels })).toBe(
			false
		);
		expect(isDeterminationError({ kind: 'invalid_vat_id', party: 1, labels })).toBe(false);
		expect(
			isDeterminationError({
				kind: 'unexpected_intervat_property',
				party: 's',
				property: 1,
				labels
			})
		).toBe(false);
		expect(
			isDeterminationError({ kind: 'place_incoherent', alias: 'a', transaction_kind: {}, labels })
		).toBe(false);
		expect(
			isDeterminationError({
				kind: 'place_incoherent',
				alias: 'a',
				transaction_kind: { tag: 'd', arguments: [] },
				context: [1],
				labels
			})
		).toBe(false);
		expect(isDeterminationError({ kind: 'missing_input', input: 'i', reference: {}, labels })).toBe(
			false
		);
	});
});

describe(isDeterminedSolution.name, () => {
	const determined = {
		variables: {},
		outcome: 'determined',
		grids: [grid],
		justification,
		obligations: [obligation]
	};
	it('accepts and rejects malformed fields', () => {
		expect(isDeterminedSolution(determined)).toBe(true);
		expect(isDeterminedSolution(null)).toBe(false);
		expect(isDeterminedSolution({ ...determined, outcome: 'invalid' })).toBe(false);
		expect(isDeterminedSolution({ ...determined, variables: 'x' })).toBe(false);
		expect(isDeterminedSolution({ ...determined, grids: [{}] })).toBe(false);
		expect(isDeterminedSolution({ ...determined, justification: {} })).toBe(false);
		expect(isDeterminedSolution({ ...determined, obligations: [{}] })).toBe(false);
	});
});

describe(isInvalidSolution.name, () => {
	const err = { kind: 'transport_mismatch', labels };
	const invalid = { variables: {}, outcome: 'invalid', error: err };
	it('accepts with and without a justification, and rejects malformed fields', () => {
		expect(isInvalidSolution(invalid)).toBe(true);
		expect(isInvalidSolution({ ...invalid, justification })).toBe(true);
		expect(isInvalidSolution({ ...invalid, outcome: 'determined' })).toBe(false);
		expect(isInvalidSolution({ ...invalid, variables: 'x' })).toBe(false);
		expect(isInvalidSolution({ ...invalid, error: {} })).toBe(false);
		expect(isInvalidSolution({ ...invalid, justification: {} })).toBe(false);
	});
});

describe(isSolution.name, () => {
	it('accepts either outcome and rejects neither', () => {
		expect(
			isSolution({
				variables: {},
				outcome: 'determined',
				grids: [grid],
				justification,
				obligations: []
			})
		).toBe(true);
		expect(
			isSolution({
				variables: {},
				outcome: 'invalid',
				error: { kind: 'transport_mismatch', labels }
			})
		).toBe(true);
		expect(isSolution({ outcome: 'other' })).toBe(false);
	});
});

describe(isTruncation.name, () => {
	it('accepts the truncation marker and rejects anything else', () => {
		expect(isTruncation({ truncated: true })).toBe(true);
		expect(isTruncation({ truncated: false })).toBe(false);
		expect(isTruncation(null)).toBe(false);
	});
});

describe(isStreamError.name, () => {
	it('accepts a line with a string error and rejects anything else', () => {
		expect(isStreamError({ error: 'boom' })).toBe(true);
		expect(isStreamError({ error: 1 })).toBe(false);
		expect(isStreamError(null)).toBe(false);
	});
});
