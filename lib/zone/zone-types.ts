import type { Country, Zone } from '../common/domain-types';

/** A geographic zone together with every country that belongs to it. */
export interface ZoneWithCountries {
	zone: Zone;
	countries: Country[];
}
