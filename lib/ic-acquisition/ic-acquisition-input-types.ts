import type { ClientTransaction, DeterminationMode } from '../analysis/tax-grid-input-types';

/** A request to decide the intra-community acquisition for a transaction. */
export interface ReqIcAcquisition {
	/** Validation mode; defaults to `vies` when omitted. */
	mode?: DeterminationMode;
	/** When set, invalid solutions (rejections) are streamed as well. */
	include_invalid?: boolean;
	transaction: ClientTransaction;
}
