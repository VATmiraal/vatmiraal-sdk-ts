import { isRecord, isReference, isStringArray } from '../common/guards';
import type {
	CarDeductability,
	CarDeductabilityResponse,
	CarDeductabilitySchema,
	CarDeductabilityValue,
	DeductionMethod
} from './car-deductability-types';

function isOptionalNumber(value: unknown): value is number | undefined {
	return value === undefined || typeof value === 'number';
}

export function isCarDeductabilitySchema(value: unknown): value is CarDeductabilitySchema {
	return (
		isRecord(value) &&
		typeof value.regime === 'string' &&
		typeof value.method === 'string' &&
		isStringArray(value.inputs)
	);
}

export function isCarDeductabilityValueArray(value: unknown): value is CarDeductabilityValue[] {
	return Array.isArray(value) && value.every((v) => isRecord(v) && typeof v.value === 'string');
}

export function isCarDeductabilitySchemaMap(
	value: unknown
): value is Record<string, CarDeductabilitySchema> {
	return isRecord(value) && Object.values(value).every(isCarDeductabilitySchema);
}

export function isDeductionMethod(value: unknown): value is DeductionMethod {
	return (
		isRecord(value) &&
		typeof value.kind === 'string' &&
		isOptionalNumber(value.home_work_km) &&
		isOptionalNumber(value.total_km) &&
		isOptionalNumber(value.days_in_use) &&
		isOptionalNumber(value.business_km)
	);
}

export function isCarDeductability(value: unknown): value is CarDeductability {
	return (
		isRecord(value) &&
		typeof value.regime === 'string' &&
		isDeductionMethod(value.method) &&
		typeof value.percentage === 'number' &&
		isReference(value.reference)
	);
}

export function isCarDeductabilityResponse(value: unknown): value is CarDeductabilityResponse {
	return (
		isRecord(value) &&
		Array.isArray(value.results) &&
		value.results.every(isCarDeductability) &&
		typeof value.not_applicable === 'boolean'
	);
}
