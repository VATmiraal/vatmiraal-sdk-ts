import { describe, it, expect } from 'vitest';
import { validateObjectProperties } from '../../../lib/common/safe/properties';
import type { ValidationError } from '../../../lib/common/safe/errors';
import type { ObjectProperty } from '../../../lib/analysis/tax-grid-input-types';
import { CAR, VOCABULARY } from './fixtures';

// CAR carries one property of each domain kind: engine_power_w (int 0..1e6), fuel (enum
// diesel|petrol), origin (country), leased (boolean).
function errorsFor(properties: ObjectProperty[]): ValidationError[] {
	const errors: ValidationError[] = [];
	validateObjectProperties(properties, CAR, VOCABULARY, 'object.properties', errors);
	return errors;
}

describe(validateObjectProperties.name, () => {
	it('accepts a valid value for each domain kind', () => {
		expect(
			errorsFor([
				{ type: 'engine_power_w', value: 100 },
				{ type: 'fuel', value: 'diesel' },
				{ type: 'origin', value: 'belgium' },
				{ type: 'leased', value: true }
			])
		).toEqual([]);
	});
	it('rejects a property the type does not accept', () => {
		expect(errorsFor([{ type: 'nope', value: 1 }]).length).toBe(1);
	});
	it('rejects a duplicate property', () => {
		expect(
			errorsFor([
				{ type: 'origin', value: 'belgium' },
				{ type: 'origin', value: 'france' }
			]).length
		).toBe(1);
	});
	it('rejects a non-integer, out-of-bounds int value', () => {
		expect(errorsFor([{ type: 'engine_power_w', value: 'x' }]).length).toBe(1);
		expect(errorsFor([{ type: 'engine_power_w', value: -1 }]).length).toBe(1);
		expect(errorsFor([{ type: 'engine_power_w', value: 2000000 }]).length).toBe(1);
	});
	it('rejects a non-boolean value', () => {
		expect(errorsFor([{ type: 'leased', value: 'x' }]).length).toBe(1);
	});
	it('rejects an unknown country value', () => {
		expect(errorsFor([{ type: 'origin', value: 'nope' }]).length).toBe(1);
	});
	it('rejects a value outside the enum', () => {
		expect(errorsFor([{ type: 'fuel', value: 'nope' }]).length).toBe(1);
	});
});
