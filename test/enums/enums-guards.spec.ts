import { describe, it, expect } from 'vitest';
import {
	isDeductionKindShape,
	isDeductionKindShapeArray,
	isProportionRange
} from '../../lib/enums/enums-guards';

describe(isProportionRange.name, () => {
	it('accepts a numeric range and rejects malformed ones', () => {
		expect(isProportionRange({ min: 1, max: 99 })).toBe(true);
		expect(isProportionRange(null)).toBe(false);
		expect(isProportionRange({ min: '1', max: 99 })).toBe(false);
		expect(isProportionRange({ min: 1, max: '99' })).toBe(false);
	});
});

describe(isDeductionKindShape.name, () => {
	it('accepts a shape with a null or a range proportion', () => {
		expect(isDeductionKindShape({ kind: 'full', proportion: null })).toBe(true);
		expect(isDeductionKindShape({ kind: 'partial', proportion: { min: 1, max: 99 } })).toBe(true);
	});
	it('rejects a non-record, a non-string kind, and a malformed proportion', () => {
		expect(isDeductionKindShape(null)).toBe(false);
		expect(isDeductionKindShape({ kind: 1, proportion: null })).toBe(false);
		expect(isDeductionKindShape({ kind: 'partial', proportion: { min: 'x' } })).toBe(false);
	});
});

describe(isDeductionKindShapeArray.name, () => {
	it('accepts an array of shapes and rejects anything else', () => {
		expect(isDeductionKindShapeArray([{ kind: 'full', proportion: null }])).toBe(true);
		expect(isDeductionKindShapeArray([])).toBe(true);
		expect(isDeductionKindShapeArray('x')).toBe(false);
		expect(isDeductionKindShapeArray(['full'])).toBe(false);
	});
});
