import { isRecord } from '../common/guards';
import type { Grid } from '../analysis/tax-grid-output-types';
import {
	isDeterminationError,
	isGrid,
	isJustification,
	isObligation
} from '../analysis/tax-grid-output-guards';
import type { AuditForm, AuditOutcome, AuditSolution, GridMismatch } from './audit-types';
import { AUDIT_FORMS, AUDIT_OUTCOMES } from './audit-types';

function isGridArray(value: unknown): value is Grid[] {
	return Array.isArray(value) && value.every(isGrid);
}

/** True when `value` is a {@link GridMismatch}. */
export function isGridMismatch(value: unknown): value is GridMismatch {
	return (
		isRecord(value) &&
		typeof value.grid === 'string' &&
		typeof value.declared === 'number' &&
		typeof value.expected === 'number'
	);
}

/** True when `value` is an {@link AuditSolution}. */
export function isAuditSolution(value: unknown): value is AuditSolution {
	return (
		isRecord(value) &&
		AUDIT_OUTCOMES.includes(value.outcome as AuditOutcome) &&
		isRecord(value.variables) &&
		(value.form === undefined || AUDIT_FORMS.includes(value.form as AuditForm)) &&
		(value.justification === undefined || isJustification(value.justification)) &&
		(value.obligations === undefined ||
			(Array.isArray(value.obligations) && value.obligations.every(isObligation))) &&
		(value.missing_grids === undefined || isGridArray(value.missing_grids)) &&
		(value.mismatches === undefined ||
			(Array.isArray(value.mismatches) && value.mismatches.every(isGridMismatch))) &&
		(value.extra === undefined || isGridArray(value.extra)) &&
		(value.error === undefined || isDeterminationError(value.error))
	);
}
