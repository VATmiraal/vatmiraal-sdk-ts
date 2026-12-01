import type { Reference } from '../common/reference-types';
import type { OutOfScopeReason, TransactionType } from '../common/domain-types';

/** An out-of-scope reason and the legal article it maps to; reasons without one carry a null article. */
export interface OutOfScopeReasonSpec {
	reason: OutOfScopeReason;
	article: Reference | null;
}

/** A transaction type's input schema: which countries it takes, whether resale applies, and,
 * for the out-of-scope kind, the reasons it accepts. */
export interface TransactionTypeSchema {
	kind: TransactionType;
	takes_place: boolean;
	takes_from_to: boolean;
	place_optional: boolean;
	for_resale: boolean;
	reasons: OutOfScopeReasonSpec[];
}
