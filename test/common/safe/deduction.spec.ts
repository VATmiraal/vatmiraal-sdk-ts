import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { deduction, isSafeDeduction } from '../../../lib/common/safe/deduction';
import type { Vocabulary } from '../../../lib/common/safe/vocabulary';
import { VOCABULARY } from './fixtures';

describe(deduction.name, () => {
	it('accepts a non-partial kind without a proportion', () => {
		expect(isError(deduction({ kind: 'full' }, VOCABULARY))).toBe(false);
	});
	it('accepts partial with a proportion in the advertised range', () => {
		expect(isError(deduction({ kind: 'partial', proportion: 50 }, VOCABULARY))).toBe(false);
	});
	it('accepts partial with no proportion, letting the engine determine it', () => {
		expect(isError(deduction({ kind: 'partial' }, VOCABULARY))).toBe(false);
	});
	it('accepts partial with a null proportion', () => {
		expect(isError(deduction({ kind: 'partial', proportion: null }, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown kind', () => {
		expect(isError(deduction({ kind: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects partial with an out-of-range proportion', () => {
		expect(isError(deduction({ kind: 'partial', proportion: 0 }, VOCABULARY))).toBe(true);
	});
	it('rejects a non-partial kind carrying a proportion', () => {
		expect(isError(deduction({ kind: 'full', proportion: 50 }, VOCABULARY))).toBe(true);
	});
	it('skips the range check when the partial kind advertises no range', () => {
		const vocab: Vocabulary = {
			...VOCABULARY,
			deductionKinds: [{ kind: 'partial', proportion: null }]
		};
		expect(isError(deduction({ kind: 'partial', proportion: 0 }, vocab))).toBe(false);
	});
});

describe(isSafeDeduction.name, () => {
	it('narrows a valid deduction and rejects an invalid one', () => {
		expect(isSafeDeduction({ kind: 'full' }, VOCABULARY)).toBe(true);
		expect(isSafeDeduction({ kind: 'nope' }, VOCABULARY)).toBe(false);
	});
});
