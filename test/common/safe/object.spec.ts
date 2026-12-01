import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { clientObject, isSafeClientObject } from '../../../lib/common/safe/object';
import { VOCABULARY } from './fixtures';

describe(clientObject.name, () => {
	it('accepts an object with no type (properties left to the server)', () => {
		expect(
			isError(clientObject({ properties: [{ type: 'anything', value: 1 }] }, VOCABULARY))
		).toBe(false);
	});
	it('accepts a known type with valid properties', () => {
		expect(
			isError(
				clientObject(
					{ type: 'car', properties: [{ type: 'origin', value: 'belgium' }] },
					VOCABULARY
				)
			)
		).toBe(false);
	});
	it('rejects an unknown type', () => {
		expect(isError(clientObject({ type: 'nope', properties: [] }, VOCABULARY))).toBe(true);
	});
	it('rejects an invalid property value for a known type', () => {
		expect(
			isError(
				clientObject({ type: 'car', properties: [{ type: 'origin', value: 'nope' }] }, VOCABULARY)
			)
		).toBe(true);
	});
});

describe(isSafeClientObject.name, () => {
	it('narrows a valid object and rejects an invalid one', () => {
		expect(isSafeClientObject({ type: 'car', properties: [] }, VOCABULARY)).toBe(true);
		expect(isSafeClientObject({ type: 'nope', properties: [] }, VOCABULARY)).toBe(false);
	});
});
