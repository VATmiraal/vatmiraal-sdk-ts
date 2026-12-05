import { error, result, type Result } from 'result-interface';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { mustBeNonNegative } from '../common/safe/check';
import { scoped } from '../common/safe/path';
import type { CarDeductabilityRequest, CarDeductabilitySchema } from './car-deductability-types';

/** The method inputs a request can carry; each is required only when its schema lists it. */
const METHOD_INPUTS = ['home_work_km', 'total_km', 'days_in_use', 'business_km'] as const;

/** Append a car-deductability request's failures to `errors`, checked against the schemas. */
function validateCarDeductability(
	input: DeepReadonly<CarDeductabilityRequest>,
	schemas: readonly CarDeductabilitySchema[],
	errors: ValidationError[]
): void {
	const at = scoped('');
	const schema = schemas.find((s) => s.regime === input.regime && s.method === input.method.kind);
	if (schema === undefined) {
		errors.push({ path: at('method'), message: 'must be a known regime and method combination' });
		return;
	}
	const methodAt = scoped('method');
	for (const key of METHOD_INPUTS) {
		const value = input.method[key];
		const required = schema.inputs.includes(key);
		if (required && value === undefined) {
			errors.push({
				path: methodAt(key),
				message: `the ${input.method.kind} method requires ${key}`
			});
		} else if (!required && value !== undefined) {
			errors.push({
				path: methodAt(key),
				message: `the ${input.method.kind} method does not accept ${key}`
			});
		} else if (value !== undefined) {
			mustBeNonNegative(value, methodAt(key), errors);
		}
	}
}

/** Validate a car-deductability request against the schemas; returns it validated or the failures. */
export function carDeductability(
	input: CarDeductabilityRequest,
	schemas: readonly CarDeductabilitySchema[]
): Result<Safe<CarDeductabilityRequest>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateCarDeductability(input, schemas, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link carDeductability}; narrows `input` when valid. */
export function isSafeCarDeductability(
	input: DeepReadonly<CarDeductabilityRequest>,
	schemas: readonly CarDeductabilitySchema[]
): input is Safe<CarDeductabilityRequest> {
	const errors: ValidationError[] = [];
	validateCarDeductability(input, schemas, errors);
	return errors.length === 0;
}
