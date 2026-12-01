import { error, result, type Result } from 'result-interface';
import type { ClientObject } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { validateObjectProperties } from './properties';
import { scoped } from './path';

/** Validate an object against the vocabulary; returns the validated object or the failures. */
export function clientObject(
	input: ClientObject,
	vocabulary: Vocabulary
): Result<Safe<ClientObject>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateClientObject(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link clientObject}; narrows `input` to `Safe<ClientObject>`. */
export function isSafeClientObject(
	input: DeepReadonly<ClientObject>,
	vocabulary: Vocabulary
): input is Safe<ClientObject> {
	const errors: ValidationError[] = [];
	validateClientObject(input, vocabulary, '', errors);
	return errors.length === 0;
}

/**
 * Append an object's failures to `errors` under `path`. With no type, the object's properties
 * cannot be checked against a constraint here and are left to the server; with a known type, each
 * property is validated against that type's record.
 */
export function validateClientObject(
	input: DeepReadonly<ClientObject>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	if (input.type === undefined) {
		return;
	}
	const record = vocabulary.objects.find((object) => object.value === input.type);
	if (record === undefined) {
		errors.push({ path: at('type'), message: 'must be a known object type' });
		return;
	}
	validateObjectProperties(input.properties, record, vocabulary, at('properties'), errors);
}
