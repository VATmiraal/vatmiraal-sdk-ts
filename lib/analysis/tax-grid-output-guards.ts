import { isLabels, isRecord, isReference, isStringArray } from '../common/guards';
import type { Reference } from '../common/reference-types';
import type {
	Debtor,
	Deductibility,
	Denial,
	DenialCondition,
	DeterminationError,
	DeterminedSolution,
	Exemption,
	Grid,
	ImportTreatment,
	InvalidSolution,
	Justification,
	Obligation,
	PlaceOfSupply,
	Rate,
	RateReference,
	Solution,
	StreamError,
	TransactionKind,
	Truncation
} from './tax-grid-output-types';

function isReferenceArray(value: unknown): value is Reference[] {
	return Array.isArray(value) && value.every(isReference);
}

function isOptionalString(value: unknown): value is string | undefined {
	return value === undefined || typeof value === 'string';
}

export function isGrid(value: unknown): value is Grid {
	return isRecord(value) && typeof value.grid === 'string' && typeof value.amount === 'number';
}

export function isPlaceOfSupply(value: unknown): value is PlaceOfSupply {
	return (
		isRecord(value) &&
		typeof value.zone === 'string' &&
		isReferenceArray(value.references) &&
		isLabels(value.labels)
	);
}

export function isDebtor(value: unknown): value is Debtor {
	return (
		isRecord(value) &&
		typeof value.party === 'string' &&
		isReferenceArray(value.references) &&
		isLabels(value.labels)
	);
}

export function isDeductibility(value: unknown): value is Deductibility {
	return (
		isRecord(value) &&
		typeof value.proportion === 'number' &&
		isReferenceArray(value.references) &&
		isLabels(value.labels)
	);
}

export function isDenialCondition(value: unknown): value is DenialCondition {
	return isRecord(value) && typeof value.code === 'string' && isLabels(value.labels);
}

export function isDenial(value: unknown): value is Denial {
	return (
		isRecord(value) &&
		typeof value.route === 'string' &&
		Array.isArray(value.conditions) &&
		value.conditions.every(isDenialCondition)
	);
}

export function isExemption(value: unknown): value is Exemption {
	return (
		isRecord(value) &&
		typeof value.status === 'string' &&
		isReferenceArray(value.references) &&
		Array.isArray(value.denials) &&
		value.denials.every(isDenial) &&
		isLabels(value.labels)
	);
}

export function isRateReference(value: unknown): value is RateReference {
	return (
		isRecord(value) &&
		typeof value.kind === 'string' &&
		isOptionalString(value.table) &&
		isOptionalString(value.rubric) &&
		isOptionalString(value.subrubric) &&
		isOptionalString(value.description)
	);
}

export function isRate(value: unknown): value is Rate {
	return (
		isRecord(value) &&
		typeof value.percentage === 'number' &&
		(value.reference === null || isRateReference(value.reference)) &&
		isLabels(value.labels)
	);
}

export function isImportTreatment(value: unknown): value is ImportTreatment {
	return (
		isRecord(value) &&
		typeof value.treatment === 'string' &&
		isReferenceArray(value.references) &&
		isLabels(value.labels)
	);
}

export function isJustification(value: unknown): value is Justification {
	return (
		isRecord(value) &&
		isPlaceOfSupply(value.place_of_supply) &&
		isDebtor(value.debtor) &&
		isDeductibility(value.deductibility) &&
		isExemption(value.exemption) &&
		isRate(value.rate) &&
		typeof value.private_use_amount === 'number' &&
		isImportTreatment(value.import_treatment)
	);
}

export function isObligation(value: unknown): value is Obligation {
	return (
		isRecord(value) &&
		typeof value.type === 'string' &&
		isOptionalString(value.zone) &&
		isReference(value.reference) &&
		isLabels(value.labels)
	);
}

export function isTransactionKind(value: unknown): value is TransactionKind {
	return isRecord(value) && typeof value.tag === 'string' && isStringArray(value.arguments);
}

export function isDeterminationError(value: unknown): value is DeterminationError {
	if (!isRecord(value) || !isLabels(value.labels)) {
		return false;
	}
	switch (value.kind) {
		case 'party_inconsistency':
			return typeof value.party === 'string' && typeof value.rule === 'string';
		case 'vat_mismatch':
			return (
				typeof value.charged === 'number' &&
				typeof value.expected === 'number' &&
				typeof value.cause === 'string'
			);
		case 'transport_mismatch':
		case 'private_use_out_of_scope':
		case 'private_use_on_capped_deduction':
			return true;
		case 'unknown_country':
			return typeof value.party === 'string' && typeof value.country === 'string';
		case 'invalid_vat_id':
			return typeof value.party === 'string';
		case 'unexpected_intervat_property':
			return typeof value.party === 'string' && typeof value.property === 'string';
		case 'place_incoherent':
			return (
				typeof value.alias === 'string' &&
				isTransactionKind(value.transaction_kind) &&
				(value.context === undefined || isStringArray(value.context))
			);
		case 'missing_input':
			return typeof value.input === 'string' && isReference(value.reference);
		default:
			return false;
	}
}

export function isDeterminedSolution(value: unknown): value is DeterminedSolution {
	return (
		isRecord(value) &&
		value.outcome === 'determined' &&
		isRecord(value.variables) &&
		Array.isArray(value.grids) &&
		value.grids.every(isGrid) &&
		isJustification(value.justification) &&
		Array.isArray(value.obligations) &&
		value.obligations.every(isObligation)
	);
}

export function isInvalidSolution(value: unknown): value is InvalidSolution {
	return (
		isRecord(value) &&
		value.outcome === 'invalid' &&
		isRecord(value.variables) &&
		isDeterminationError(value.error) &&
		(value.justification === undefined || isJustification(value.justification))
	);
}

export function isSolution(value: unknown): value is Solution {
	return isDeterminedSolution(value) || isInvalidSolution(value);
}

export function isTruncation(value: unknown): value is Truncation {
	return isRecord(value) && value.truncated === true;
}

export function isStreamError(value: unknown): value is StreamError {
	return isRecord(value) && typeof value.error === 'string';
}
