import { isLabels, isRecord } from '../common/guards';
import type { CountryInfo, IsoCodes } from './country-types';

export function isIsoCodes(value: unknown): value is IsoCodes {
	return (
		isRecord(value) &&
		typeof value.alpha2 === 'string' &&
		typeof value.alpha3 === 'string' &&
		typeof value.numeric === 'string'
	);
}

export function isCountryInfo(value: unknown): value is CountryInfo {
	return (
		isRecord(value) &&
		typeof value.value === 'string' &&
		typeof value.iso === 'boolean' &&
		(value.iso_codes === null || isIsoCodes(value.iso_codes)) &&
		isLabels(value.labels)
	);
}

export function isCountryInfoArray(value: unknown): value is CountryInfo[] {
	return Array.isArray(value) && value.every(isCountryInfo);
}
