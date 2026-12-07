import type { ClientTransaction, DeterminationMode } from '../analysis/tax-grid-input-types';
import type {
	DeterminationError,
	Grid,
	Justification,
	Obligation
} from '../analysis/tax-grid-output-types';

/** A request to audit a transaction against the tax grids the caller declared. */
export interface ReqGridAudit {
	/** Validation mode; defaults to `vies` when omitted. */
	mode?: DeterminationMode;
	transaction: ClientTransaction;
	/** The tax grids and amounts the caller declared, in euros. */
	grids: Grid[];
}

/** The verdict of a declared grid set against one determination. */
export const AUDIT_OUTCOMES = ['valid', 'missing_grids', 'invalid'] as const;
export type AuditOutcome = (typeof AUDIT_OUTCOMES)[number];

/** The Intervat form a matched determination maps to; only form 625 for a plain determination audit. */
export const AUDIT_FORMS = ['form625'] as const;
export type AuditForm = (typeof AUDIT_FORMS)[number];

/** A declared grid whose amount does not match the determined one. */
export interface GridMismatch {
	grid: string;
	declared: number;
	expected: number;
}

/**
 * One audit line: the verdict of the declared grids against a determination. `valid` and
 * `missing_grids` carry the determination's `justification`/`obligations`; `missing_grids` adds the
 * grids still owed; `invalid` carries the `mismatches`, `extra` declared grids and grids still owed,
 * or the `error` of a rejected determination.
 */
export interface AuditSolution {
	variables: Record<string, unknown>;
	outcome: AuditOutcome;
	form?: AuditForm;
	justification?: Justification;
	obligations?: Obligation[];
	missing_grids?: Grid[];
	mismatches?: GridMismatch[];
	extra?: Grid[];
	error?: DeterminationError;
}
