import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { operation, isSafeOperation } from '../../../lib/common/safe/operation';
import { VOCABULARY } from './fixtures';

describe(operation.name, () => {
	it('accepts a place kind with a place, optionally for resale', () => {
		expect(isError(operation({ kind: 'delivery', place: 'belgium' }, VOCABULARY))).toBe(false);
		expect(
			isError(operation({ kind: 'delivery', place: 'belgium', for_resale: true }, VOCABULARY))
		).toBe(false);
	});
	it('accepts a from/to kind', () => {
		expect(
			isError(operation({ kind: 'delivery_transport', from: 'belgium', to: 'france' }, VOCABULARY))
		).toBe(false);
	});
	it('accepts a no-country kind', () => {
		expect(isError(operation({ kind: 'service' }, VOCABULARY))).toBe(false);
	});
	it('accepts out_of_scope with a known reason', () => {
		expect(
			isError(operation({ kind: 'out_of_scope', reason: 'private_expense' }, VOCABULARY))
		).toBe(false);
	});
	it('rejects an unknown kind', () => {
		expect(isError(operation({ kind: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects an unknown out-of-scope reason', () => {
		expect(isError(operation({ kind: 'out_of_scope', reason: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects an unknown place country', () => {
		expect(isError(operation({ kind: 'delivery', place: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects from or to on a place kind', () => {
		expect(isError(operation({ kind: 'delivery', from: 'belgium' }, VOCABULARY))).toBe(true);
		expect(isError(operation({ kind: 'delivery', to: 'france' }, VOCABULARY))).toBe(true);
	});
	it('rejects place and unknown countries on a from/to kind', () => {
		expect(isError(operation({ kind: 'delivery_transport', place: 'belgium' }, VOCABULARY))).toBe(
			true
		);
		expect(isError(operation({ kind: 'delivery_transport', from: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(operation({ kind: 'delivery_transport', to: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects any country on a no-country kind', () => {
		expect(isError(operation({ kind: 'service', place: 'belgium' }, VOCABULARY))).toBe(true);
		expect(isError(operation({ kind: 'service', from: 'belgium' }, VOCABULARY))).toBe(true);
		expect(isError(operation({ kind: 'service', to: 'belgium' }, VOCABULARY))).toBe(true);
	});
	it('rejects for_resale on a kind that forbids it', () => {
		expect(isError(operation({ kind: 'service', for_resale: true }, VOCABULARY))).toBe(true);
	});
});

describe(isSafeOperation.name, () => {
	it('narrows a valid operation and rejects an invalid one', () => {
		expect(isSafeOperation({ kind: 'service' }, VOCABULARY)).toBe(true);
		expect(isSafeOperation({ kind: 'nope' }, VOCABULARY)).toBe(false);
	});
});
