import type { DeductionKind } from '../common/domain-types';

/** The inclusive range a partial deduction's proportion must fall within, as advertised by the KB. */
export interface ProportionRange {
	min: number;
	max: number;
}

/** A deduction kind and, for `partial`, the proportion range it carries (null for the others). */
export interface DeductionKindShape {
	kind: DeductionKind;
	proportion: ProportionRange | null;
}
