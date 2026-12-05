import { isRecord } from '../common/guards';
import type { DeductionKindShape, ProportionRange } from './enums-types';

/** Whether `value` is a {@link ProportionRange} with numeric `min`/`max`. */
export function isProportionRange(value: unknown): value is ProportionRange {
	return isRecord(value) && typeof value.min === 'number' && typeof value.max === 'number';
}

/** Whether `value` is a {@link DeductionKindShape}. */
export function isDeductionKindShape(value: unknown): value is DeductionKindShape {
	return (
		isRecord(value) &&
		typeof value.kind === 'string' &&
		(value.proportion === null || isProportionRange(value.proportion))
	);
}

/** Whether `value` is an array of {@link DeductionKindShape}. */
export function isDeductionKindShapeArray(value: unknown): value is DeductionKindShape[] {
	return Array.isArray(value) && value.every(isDeductionKindShape);
}
