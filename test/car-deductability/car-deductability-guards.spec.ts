import { describe, it, expect } from 'vitest';
import {
	isCarDeductability,
	isCarDeductabilityResponse,
	isCarDeductabilitySchema,
	isCarDeductabilitySchemaMap,
	isCarDeductabilityValueArray,
	isDeductionMethod
} from '../../lib/car-deductability/car-deductability-guards';

const reference = {
	article: '45',
	paragraph: '2',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const schema = { regime: 'own', method: 'trip_records', inputs: ['business_km', 'total_km'] };
const method = { kind: 'trip_records', business_km: 8000, total_km: 10000 };
const outcome = { regime: 'own', method, percentage: 80, reference };
const response = { results: [outcome], not_applicable: false };

describe(isCarDeductabilitySchema.name, () => {
	it('accepts a well-formed schema', () => {
		expect(isCarDeductabilitySchema(schema)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isCarDeductabilitySchema(null)).toBe(false);
		expect(isCarDeductabilitySchema({ ...schema, regime: 1 })).toBe(false);
		expect(isCarDeductabilitySchema({ ...schema, method: 1 })).toBe(false);
		expect(isCarDeductabilitySchema({ ...schema, inputs: [1] })).toBe(false);
	});
});

describe(isCarDeductabilityValueArray.name, () => {
	it('accepts an array of value records and rejects a bad element', () => {
		expect(isCarDeductabilityValueArray([{ value: 'own' }])).toBe(true);
		expect(isCarDeductabilityValueArray([{ value: 1 }])).toBe(false);
		expect(isCarDeductabilityValueArray('nope')).toBe(false);
	});
});

describe(isCarDeductabilitySchemaMap.name, () => {
	it('accepts a map of schemas and rejects a bad entry', () => {
		expect(isCarDeductabilitySchemaMap({ trip_records: schema })).toBe(true);
		expect(isCarDeductabilitySchemaMap({ trip_records: {} })).toBe(false);
		expect(isCarDeductabilitySchemaMap(null)).toBe(false);
	});
});

describe(isDeductionMethod.name, () => {
	it('accepts a kind with optional integer inputs', () => {
		expect(isDeductionMethod({ kind: 'flat_rate' })).toBe(true);
		expect(isDeductionMethod(method)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isDeductionMethod(null)).toBe(false);
		expect(isDeductionMethod({ kind: 1 })).toBe(false);
		expect(isDeductionMethod({ ...method, home_work_km: 'x' })).toBe(false);
		expect(isDeductionMethod({ ...method, total_km: 'x' })).toBe(false);
		expect(isDeductionMethod({ ...method, days_in_use: 'x' })).toBe(false);
		expect(isDeductionMethod({ ...method, business_km: 'x' })).toBe(false);
	});
});

describe(isCarDeductability.name, () => {
	it('accepts a well-formed outcome', () => {
		expect(isCarDeductability(outcome)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isCarDeductability(null)).toBe(false);
		expect(isCarDeductability({ ...outcome, regime: 1 })).toBe(false);
		expect(isCarDeductability({ ...outcome, method: {} })).toBe(false);
		expect(isCarDeductability({ ...outcome, percentage: '80' })).toBe(false);
		expect(isCarDeductability({ ...outcome, reference: {} })).toBe(false);
	});
});

describe(isCarDeductabilityResponse.name, () => {
	it('accepts a well-formed response', () => {
		expect(isCarDeductabilityResponse(response)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isCarDeductabilityResponse(null)).toBe(false);
		expect(isCarDeductabilityResponse({ ...response, results: 'nope' })).toBe(false);
		expect(isCarDeductabilityResponse({ ...response, results: [{}] })).toBe(false);
		expect(isCarDeductabilityResponse({ ...response, not_applicable: 'no' })).toBe(false);
	});
});
