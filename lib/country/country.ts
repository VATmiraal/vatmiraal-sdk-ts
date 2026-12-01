import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import type { CountryInfo } from './country-types';
import { isCountryInfoArray } from './country-guards';

/** Fetch the countries the VAT rules recognise, with their ISO codes and localized names. */
export function fetchCountries(client: Client): SafePromise<CountryInfo[], Error> {
	return requestJson(client, '/country', isCountryInfoArray);
}
