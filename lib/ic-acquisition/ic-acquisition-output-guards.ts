import { isLabels, isRecord, isReference } from '../common/guards';
import {
	isDenialCondition,
	isDeterminationError,
	isGrid,
	isJustification,
	isObligation
} from '../analysis/tax-grid-output-guards';
import type {
	AcquisitionSolution,
	BareReason,
	DeniedCase,
	Form,
	IcAcquisitionSolution,
	IcJustification,
	IcReason,
	InvalidIcSolution,
	NoAcquisitionSolution,
	Taxability
} from './ic-acquisition-output-types';
import { IC_FORMS } from './ic-acquisition-output-types';

/** True when `value` is a {@link Taxability} verdict. */
export function isTaxability(value: unknown): value is Taxability {
	return (
		isRecord(value) &&
		typeof value.taxability === 'string' &&
		Array.isArray(value.references) &&
		value.references.every(isReference) &&
		isLabels(value.labels)
	);
}

/** True when `value` is an {@link IcJustification}: a taxability verdict or a legal justification. */
export function isIcJustification(value: unknown): value is IcJustification {
	return isTaxability(value) || isJustification(value);
}

/** True when `value` is a {@link DeniedCase}. */
export function isDeniedCase(value: unknown): value is DeniedCase {
	return (
		isRecord(value) &&
		typeof value.case === 'string' &&
		Array.isArray(value.conditions) &&
		value.conditions.every(isDenialCondition)
	);
}

/** True when `value` is a {@link BareReason}. */
export function isBareReason(value: unknown): value is BareReason {
	return isRecord(value) && typeof value.reason === 'string' && isLabels(value.labels);
}

/** True when `value` is an {@link IcReason}: a denied case or a bare reason. */
export function isIcReason(value: unknown): value is IcReason {
	return isDeniedCase(value) || isBareReason(value);
}

/** True when `value` is an {@link AcquisitionSolution}. */
export function isAcquisitionSolution(value: unknown): value is AcquisitionSolution {
	return (
		isRecord(value) &&
		value.outcome === 'ic_acquisition' &&
		isRecord(value.variables) &&
		IC_FORMS.includes(value.form as Form) &&
		Array.isArray(value.grids) &&
		value.grids.every(isGrid) &&
		isIcJustification(value.justification) &&
		Array.isArray(value.obligations) &&
		value.obligations.every(isObligation)
	);
}

/** True when `value` is a {@link NoAcquisitionSolution}. */
export function isNoAcquisitionSolution(value: unknown): value is NoAcquisitionSolution {
	return (
		isRecord(value) &&
		value.outcome === 'no_ic_acquisition' &&
		isRecord(value.variables) &&
		Array.isArray(value.reasons) &&
		value.reasons.every(isIcReason)
	);
}

/** True when `value` is an {@link InvalidIcSolution}. */
export function isInvalidIcSolution(value: unknown): value is InvalidIcSolution {
	return (
		isRecord(value) &&
		value.outcome === 'invalid' &&
		isRecord(value.variables) &&
		isDeterminationError(value.error) &&
		(value.justification === undefined || isJustification(value.justification))
	);
}

/** True when `value` is an {@link IcAcquisitionSolution}. */
export function isIcAcquisitionSolution(value: unknown): value is IcAcquisitionSolution {
	return (
		isAcquisitionSolution(value) || isNoAcquisitionSolution(value) || isInvalidIcSolution(value)
	);
}
