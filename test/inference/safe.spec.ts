import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { inference, isSafeInference } from '../../lib/inference/safe';

describe(inference.name, () => {
	it('accepts a non-empty description', () => {
		expect(isError(inference({ description: 'consulting services' }))).toBe(false);
	});
	it('rejects an empty description', () => {
		expect(isError(inference({ description: '' }))).toBe(true);
	});
});

describe(isSafeInference.name, () => {
	it('narrows a valid request and rejects an empty one', () => {
		expect(isSafeInference({ description: 'x' })).toBe(true);
		expect(isSafeInference({ description: '' })).toBe(false);
	});
});
