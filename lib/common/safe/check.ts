import type { ValidationError } from './errors';

/**
 * Append an error at `name` unless `value` is one of `allowed`. `describe` names the expected
 * set for the message, e.g. `'a known country'`.
 */
export function mustBeOneOf<T extends string>(
	value: T,
	name: string,
	allowed: readonly T[],
	describe: string,
	errors: ValidationError[]
): void {
	if (!allowed.includes(value)) {
		errors.push({ path: name, message: `must be ${describe}` });
	}
}

/**
 * Append an error at `name[i]` for each element of `values` that is not one of `allowed`.
 * `describe` names the expected set for the message.
 */
export function mustBeEachOneOf<T extends string>(
	values: readonly T[],
	name: string,
	allowed: readonly T[],
	describe: string,
	errors: ValidationError[]
): void {
	values.forEach((value, i) => mustBeOneOf(value, `${name}[${i}]`, allowed, describe, errors));
}

/** Append an error at `name` unless `value` is an integer within the inclusive `[min, max]` range. */
export function mustBeIntInRange(
	value: number,
	name: string,
	min: number,
	max: number,
	errors: ValidationError[]
): void {
	if (!Number.isInteger(value) || value < min || value > max) {
		errors.push({ path: name, message: `must be an integer between ${min} and ${max}` });
	}
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Append an error at `name` unless `value` is a `YYYY-MM-DD` date string. */
export function mustBeDate(value: string, name: string, errors: ValidationError[]): void {
	if (!ISO_DATE.test(value)) {
		errors.push({ path: name, message: 'must be a date in YYYY-MM-DD format' });
	}
}

/** Append an error at `name` unless `value` is a number `>= 0`. */
export function mustBeNonNegative(value: number, name: string, errors: ValidationError[]): void {
	if (!(value >= 0)) {
		errors.push({ path: name, message: 'must be a number >= 0' });
	}
}
