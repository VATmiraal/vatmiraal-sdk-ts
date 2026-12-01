import type { Country } from '../common/domain-types';
import type { Labels } from '../common/reference-types';

/** The ISO 3166-1 codes for a country. */
export interface IsoCodes {
	alpha2: string;
	alpha3: string;
	numeric: string;
}

/** A country the VAT rules recognise, with its ISO codes and localized names. */
export interface CountryInfo {
	/** The country value used throughout the API. */
	value: Country;
	/** Whether the country has an official ISO 3166-1 code. */
	iso: boolean;
	/** The ISO 3166-1 codes, or null for a place without one. */
	iso_codes: IsoCodes | null;
	/** The country name in each supported language. */
	labels: Labels;
}
