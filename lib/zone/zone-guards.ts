import { isRecord, isStringArray } from '../common/guards';
import type { ZoneWithCountries } from './zone-types';

export function isZoneWithCountries(value: unknown): value is ZoneWithCountries {
	return isRecord(value) && typeof value.zone === 'string' && isStringArray(value.countries);
}

export function isZoneWithCountriesArray(value: unknown): value is ZoneWithCountries[] {
	return Array.isArray(value) && value.every(isZoneWithCountries);
}
