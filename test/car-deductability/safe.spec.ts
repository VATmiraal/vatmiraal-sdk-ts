import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { carDeductability, isSafeCarDeductability } from '../../lib/car-deductability/safe';
import type {
	CarDeductabilityRequest,
	CarDeductabilitySchema
} from '../../lib/car-deductability/car-deductability-types';

const SCHEMAS: CarDeductabilitySchema[] = [
	{ regime: 'electric', method: 'real', inputs: ['business_km', 'total_km'] },
	{ regime: 'electric', method: 'flat', inputs: [] }
];

const valid: CarDeductabilityRequest = {
	regime: 'electric',
	method: { kind: 'real', business_km: 100, total_km: 1000 }
};

describe(carDeductability.name, () => {
	it('accepts a known combination with its required inputs', () => {
		expect(isError(carDeductability(valid, SCHEMAS))).toBe(false);
	});
	it('rejects an unknown regime and method combination', () => {
		expect(isError(carDeductability({ ...valid, regime: 'nope' }, SCHEMAS))).toBe(true);
	});
	it('rejects a missing required input', () => {
		expect(
			isError(
				carDeductability({ regime: 'electric', method: { kind: 'real', total_km: 1000 } }, SCHEMAS)
			)
		).toBe(true);
	});
	it('rejects an input the method does not accept', () => {
		expect(
			isError(
				carDeductability({ regime: 'electric', method: { kind: 'flat', business_km: 1 } }, SCHEMAS)
			)
		).toBe(true);
	});
	it('rejects a negative input', () => {
		expect(
			isError(
				carDeductability(
					{ regime: 'electric', method: { kind: 'real', business_km: -1, total_km: 1000 } },
					SCHEMAS
				)
			)
		).toBe(true);
	});
});

describe(isSafeCarDeductability.name, () => {
	it('narrows a valid request and rejects an invalid one', () => {
		expect(isSafeCarDeductability(valid, SCHEMAS)).toBe(true);
		expect(isSafeCarDeductability({ ...valid, regime: 'nope' }, SCHEMAS)).toBe(false);
	});
});
