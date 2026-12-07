import { isRecord } from '../common/guards';
import type { Grid } from '../analysis/tax-grid-output-types';
import { isDeterminationError, isGrid, isObligation } from '../analysis/tax-grid-output-guards';
import { isGridMismatch } from '../audit/audit-guards';
import type { Form } from '../ic-acquisition/ic-acquisition-output-types';
import { IC_FORMS } from '../ic-acquisition/ic-acquisition-output-types';
import { isIcJustification, isIcReason } from '../ic-acquisition/ic-acquisition-output-guards';
import type { IcAuditOutcome, IcAuditSolution } from './ic-acquisition-audit-types';
import { IC_AUDIT_OUTCOMES } from './ic-acquisition-audit-types';

function isGridArray(value: unknown): value is Grid[] {
	return Array.isArray(value) && value.every(isGrid);
}

/** True when `value` is an {@link IcAuditSolution}. */
export function isIcAuditSolution(value: unknown): value is IcAuditSolution {
	return (
		isRecord(value) &&
		IC_AUDIT_OUTCOMES.includes(value.outcome as IcAuditOutcome) &&
		isRecord(value.variables) &&
		(value.form === undefined || IC_FORMS.includes(value.form as Form)) &&
		(value.justification === undefined || isIcJustification(value.justification)) &&
		(value.reasons === undefined ||
			(Array.isArray(value.reasons) && value.reasons.every(isIcReason))) &&
		(value.obligations === undefined ||
			(Array.isArray(value.obligations) && value.obligations.every(isObligation))) &&
		(value.missing_grids === undefined || isGridArray(value.missing_grids)) &&
		(value.mismatches === undefined ||
			(Array.isArray(value.mismatches) && value.mismatches.every(isGridMismatch))) &&
		(value.extra === undefined || isGridArray(value.extra)) &&
		(value.error === undefined || isDeterminationError(value.error))
	);
}
