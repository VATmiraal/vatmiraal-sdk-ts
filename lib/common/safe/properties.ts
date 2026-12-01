import type { ObjectProperty } from '../../analysis/tax-grid-input-types';
import type { ObjectRecord, PropertyDomain } from '../../object/object-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import type { DeepReadonly } from './safe';

/** Build a lookup from property name to its domain across all of a record's constraint sets. */
function propertyDomains(record: ObjectRecord): Map<string, PropertyDomain> {
	const domains = new Map<string, PropertyDomain>();
	for (const set of record.properties) {
		for (const spec of set) {
			domains.set(spec.name, spec.domain);
		}
	}
	return domains;
}

/** Append a failure at `path` unless `value` satisfies `domain`: an integer within bounds, a
 * boolean, a known country, or one of an enum domain's values. */
function validateDomain(
	value: unknown,
	domain: PropertyDomain,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	switch (domain.kind) {
		case 'int':
			if (typeof value !== 'number' || !Number.isInteger(value)) {
				errors.push({ path, message: 'must be an integer' });
			} else if (domain.min !== undefined && value < domain.min) {
				errors.push({ path, message: `must be >= ${domain.min}` });
			} else if (domain.max !== undefined && value > domain.max) {
				errors.push({ path, message: `must be <= ${domain.max}` });
			}
			return;
		case 'boolean':
			if (typeof value !== 'boolean') {
				errors.push({ path, message: 'must be a boolean' });
			}
			return;
		case 'country':
			if (typeof value !== 'string' || !vocabulary.countries.includes(value)) {
				errors.push({ path, message: 'must be a known country' });
			}
			return;
		case 'enum':
			if (typeof value !== 'string' || !domain.values.includes(value)) {
				errors.push({ path, message: `must be one of: ${domain.values.join(', ')}` });
			}
	}
}

/**
 * Validate an object's `properties` against its `record`, appending failures under `path`. Each
 * property must be one the object type accepts, must not repeat, and its value must satisfy the
 * property's domain.
 */
export function validateObjectProperties(
	properties: DeepReadonly<ObjectProperty[]>,
	record: ObjectRecord,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const domains = propertyDomains(record);
	const seen = new Set<string>();
	properties.forEach((prop, i) => {
		const at = `${path}[${i}]`;
		const domain = domains.get(prop.type);
		if (domain === undefined) {
			errors.push({
				path: `${at}.type`,
				message: `object type '${record.value}' does not accept property '${prop.type}'`
			});
			return;
		}
		if (seen.has(prop.type)) {
			errors.push({ path: `${at}.type`, message: `duplicate property '${prop.type}'` });
			return;
		}
		seen.add(prop.type);
		validateDomain(prop.value, domain, vocabulary, `${at}.value`, errors);
	});
}
