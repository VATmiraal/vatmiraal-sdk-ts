import { error, result, type Result } from 'result-interface';
import type { Deduction } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeIntInRange, mustBeOneOf } from './check';
import { scoped } from './path';

/** The deduction kind that carries a proportion. */
const PARTIAL = 'partial';

/** Validate a deduction against the vocabulary; returns the validated deduction or the failures. */
export function deduction(
	input: Deduction,
	vocabulary: Vocabulary
): Result<Safe<Deduction>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateDeduction(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link deduction}; narrows `input` to `Safe<Deduction>` when valid. */
export function isSafeDeduction(
	input: DeepReadonly<Deduction>,
	vocabulary: Vocabulary
): input is Safe<Deduction> {
	const errors: ValidationError[] = [];
	validateDeduction(input, vocabulary, '', errors);
	return errors.length === 0;
}

export function validateDeduction(
	input: DeepReadonly<Deduction>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	const kinds = vocabulary.deductionKinds.map((shape) => shape.kind);
	mustBeOneOf(input.kind, at('kind'), kinds, 'a known deduction kind', errors);
	if (input.kind === PARTIAL) {
		const range = vocabulary.deductionKinds.find((shape) => shape.kind === PARTIAL)?.proportion;
		if (typeof input.proportion === 'number' && range) {
			mustBeIntInRange(input.proportion, at('proportion'), range.min, range.max, errors);
		}
	} else if (typeof input.proportion === 'number') {
		errors.push({
			path: at('proportion'),
			message: `a '${input.kind}' deduction must not carry a proportion`
		});
	}
}
