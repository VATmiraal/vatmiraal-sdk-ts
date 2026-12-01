import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import { isStringArray } from '../common/guards';
import type { Country } from '../common/domain-types';
import type { ZoneWithCountries } from './zone-types';
import { isZoneWithCountriesArray } from './zone-guards';

/** Fetch the zones and the countries grouped under each. */
export function fetchZones(client: Client): SafePromise<ZoneWithCountries[], Error> {
	return requestJson(client, '/zone', isZoneWithCountriesArray);
}

/** Fetch the countries belonging to a single zone. */
export function fetchZoneCountries(client: Client, zone: string): SafePromise<Country[], Error> {
	return requestJson(client, `/zone/${encodeURIComponent(zone)}`, isStringArray);
}
