import { isLabels, isRecord, isStringArray } from '../common/guards';
import type { ObjectRecord, PropertyDomain, PropertySpec } from './object-types';

export function isPropertyDomain(value: unknown): value is PropertyDomain {
	if (!isRecord(value)) {
		return false;
	}
	switch (value.kind) {
		case 'int':
			return (
				(value.min === undefined || typeof value.min === 'number') &&
				(value.max === undefined || typeof value.max === 'number')
			);
		case 'boolean':
		case 'country':
			return true;
		case 'enum':
			return typeof value.type === 'string' && isStringArray(value.values);
		default:
			return false;
	}
}

export function isPropertySpec(value: unknown): value is PropertySpec {
	return (
		isRecord(value) &&
		typeof value.name === 'string' &&
		isPropertyDomain(value.domain) &&
		isLabels(value.description)
	);
}

export function isPropertySpecArray(value: unknown): value is PropertySpec[] {
	return Array.isArray(value) && value.every(isPropertySpec);
}

export function isObjectRecord(value: unknown): value is ObjectRecord {
	return (
		isRecord(value) &&
		typeof value.value === 'string' &&
		isLabels(value.label) &&
		isLabels(value.description) &&
		isStringArray(value.categories) &&
		isStringArray(value.transaction_types) &&
		Array.isArray(value.properties) &&
		value.properties.every((set) => Array.isArray(set) && set.every(isPropertySpec))
	);
}

export function isObjectRecordArray(value: unknown): value is ObjectRecord[] {
	return Array.isArray(value) && value.every(isObjectRecord);
}
