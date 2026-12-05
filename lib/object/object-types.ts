import type { Labels } from '../common/reference-types';
import type { TransactionType } from '../common/domain-types';

/**
 * A property's value domain, discriminated by `kind`. An `int` carries its bounds (each present
 * only when finite); an `enum` carries the name of the type whose values it accepts.
 */
export type PropertyDomain =
	| { kind: 'int'; min?: number; max?: number }
	| { kind: 'boolean' }
	| { kind: 'country' }
	| { kind: 'enum'; type: string; values: string[] };

/** A property with its value domain and its description in each supported language. */
export interface PropertySpec {
	name: string;
	domain: PropertyDomain;
	description: Labels;
}

/** A client object's full vocabulary entry; `properties` holds one list per constraint set. */
export interface ObjectRecord {
	value: string;
	label: Labels;
	description: Labels;
	categories: string[];
	transaction_types: TransactionType[];
	properties: PropertySpec[][];
}
