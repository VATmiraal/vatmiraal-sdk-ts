import type { ClientTransaction, DeterminationMode } from '../analysis/tax-grid-input-types';
import type { DeterminationError, Grid, Obligation } from '../analysis/tax-grid-output-types';
import type { GridMismatch } from '../audit/audit-types';
import type {
	Form,
	IcJustification,
	IcReason
} from '../ic-acquisition/ic-acquisition-output-types';

/** A request to audit a transaction against the IC-acquisition grids the caller declared. */
export interface ReqIcAcquisitionAudit {
	/** Validation mode; defaults to `vies` when omitted. */
	mode?: DeterminationMode;
	transaction: ClientTransaction;
	/** The tax grids and amounts the caller declared, in euros. */
	grids: Grid[];
}

/** The verdict of a declared grid set against one IC acquisition. */
export const IC_AUDIT_OUTCOMES = [
	'valid',
	'missing_grids',
	'invalid',
	'no_ic_acquisition'
] as const;
export type IcAuditOutcome = (typeof IC_AUDIT_OUTCOMES)[number];

/**
 * One IC-acquisition audit line: the verdict of the declared grids against an IC acquisition. `valid`
 * and `missing_grids` carry the IC `form`/`justification`/`obligations`; `missing_grids` adds the
 * grids still owed; `invalid` carries the `mismatches`, `extra` declared grids and grids still owed,
 * or the `error` of a rejected determination; `no_ic_acquisition` carries the `reasons` there is none.
 */
export interface IcAuditSolution {
	variables: Record<string, unknown>;
	outcome: IcAuditOutcome;
	form?: Form;
	justification?: IcJustification;
	reasons?: IcReason[];
	obligations?: Obligation[];
	missing_grids?: Grid[];
	mismatches?: GridMismatch[];
	extra?: Grid[];
	error?: DeterminationError;
}
