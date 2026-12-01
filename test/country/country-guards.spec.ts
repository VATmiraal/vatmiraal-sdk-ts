import { describe, it, expect } from 'vitest';
import { isCountryInfo, isCountryInfoArray, isIsoCodes } from '../../lib/country/country-guards';

const codes = { alpha2: 'BE', alpha3: 'BEL', numeric: '056' };
const labels = { nl: 'België', fr: 'Belgique', en: 'Belgium' };
const country = { value: 'belgium', iso: true, iso_codes: codes, labels };

describe(isIsoCodes.name, () => {
	it('accepts a full set and rejects malformed fields', () => {
		expect(isIsoCodes(codes)).toBe(true);
		expect(isIsoCodes(null)).toBe(false);
		expect(isIsoCodes({ ...codes, alpha2: 1 })).toBe(false);
		expect(isIsoCodes({ ...codes, alpha3: 1 })).toBe(false);
		expect(isIsoCodes({ ...codes, numeric: 1 })).toBe(false);
	});
});

describe(isCountryInfo.name, () => {
	it('accepts a country with codes or a null iso_codes', () => {
		expect(isCountryInfo(country)).toBe(true);
		expect(isCountryInfo({ ...country, iso: false, iso_codes: null })).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isCountryInfo(null)).toBe(false);
		expect(isCountryInfo({ ...country, value: 1 })).toBe(false);
		expect(isCountryInfo({ ...country, iso: 'yes' })).toBe(false);
		expect(isCountryInfo({ ...country, iso_codes: {} })).toBe(false);
		expect(isCountryInfo({ ...country, labels: { nl: 'x' } })).toBe(false);
	});
});

describe(isCountryInfoArray.name, () => {
	it('accepts an array of countries and rejects a bad element', () => {
		expect(isCountryInfoArray([country])).toBe(true);
		expect(isCountryInfoArray([country, {}])).toBe(false);
		expect(isCountryInfoArray('nope')).toBe(false);
	});
});
