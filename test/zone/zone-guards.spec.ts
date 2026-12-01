import { describe, it, expect } from 'vitest';
import { isZoneWithCountries, isZoneWithCountriesArray } from '../../lib/zone/zone-guards';

const zone = { zone: 'eu', countries: ['belgium', 'france'] };

describe(isZoneWithCountries.name, () => {
	it('accepts a well-formed zone', () => {
		expect(isZoneWithCountries(zone)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isZoneWithCountries(null)).toBe(false);
		expect(isZoneWithCountries({ ...zone, zone: 1 })).toBe(false);
		expect(isZoneWithCountries({ ...zone, countries: [1] })).toBe(false);
	});
});

describe(isZoneWithCountriesArray.name, () => {
	it('accepts an array of zones and rejects a bad element', () => {
		expect(isZoneWithCountriesArray([zone])).toBe(true);
		expect(isZoneWithCountriesArray([zone, {}])).toBe(false);
		expect(isZoneWithCountriesArray('nope')).toBe(false);
	});
});
