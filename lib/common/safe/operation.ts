import { error, result, type Result } from 'result-interface';
import type { Operation } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeOneOf } from './check';
import { scoped } from './path';

/** Validate an operation against the vocabulary; returns the validated operation or the failures. */
export function operation(
	input: Operation,
	vocabulary: Vocabulary
): Result<Safe<Operation>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateOperation(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link operation}; narrows `input` to `Safe<Operation>` when valid. */
export function isSafeOperation(
	input: DeepReadonly<Operation>,
	vocabulary: Vocabulary
): input is Safe<Operation> {
	const errors: ValidationError[] = [];
	validateOperation(input, vocabulary, '', errors);
	return errors.length === 0;
}

/**
 * Append an operation's failures to `errors` under `path`. The kind must be known; `out_of_scope`
 * carries a reason and no country; every other kind's countries are checked against the kind's
 * schema arity (place, or from/to), and `for_resale` only where the kind allows it.
 */
export function validateOperation(
	input: DeepReadonly<Operation>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	const schema = vocabulary.transactionTypes.find((kind) => kind.kind === input.kind);
	if (schema === undefined) {
		errors.push({ path: at('kind'), message: 'must be a known transaction type' });
		return;
	}
	if ('reason' in input) {
		mustBeOneOf(
			input.reason,
			at('reason'),
			vocabulary.outOfScopeReasons,
			'a known out-of-scope reason',
			errors
		);
		return;
	}
	const country = 'a known country';
	if (schema.takes_place) {
		if (input.place !== undefined) {
			mustBeOneOf(input.place, at('place'), vocabulary.countries, country, errors);
		}
		if (input.from !== undefined || input.to !== undefined) {
			errors.push({
				path: at('from'),
				message: `operation '${input.kind}' uses place, not from/to`
			});
		}
	} else if (schema.takes_from_to) {
		if (input.place !== undefined) {
			errors.push({
				path: at('place'),
				message: `operation '${input.kind}' uses from/to, not place`
			});
		}
		if (input.from !== undefined) {
			mustBeOneOf(input.from, at('from'), vocabulary.countries, country, errors);
		}
		if (input.to !== undefined) {
			mustBeOneOf(input.to, at('to'), vocabulary.countries, country, errors);
		}
	} else if (input.place !== undefined || input.from !== undefined || input.to !== undefined) {
		errors.push({ path: at('kind'), message: `operation '${input.kind}' takes no country` });
	}
	if (input.for_resale && !schema.for_resale) {
		errors.push({
			path: at('for_resale'),
			message: `operation '${input.kind}' cannot be for resale`
		});
	}
}
