import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import type { CarRegime } from '../common/domain-types';
import type {
	CarDeductabilityMethod,
	CarDeductabilityRequest,
	CarDeductabilityResponse,
	CarDeductabilitySchema,
	CarDeductabilityValue
} from './car-deductability-types';
import {
	isCarDeductabilityResponse,
	isCarDeductabilitySchema,
	isCarDeductabilitySchemaMap,
	isCarDeductabilityValueArray
} from './car-deductability-guards';

/** Fetch the deductability methods the rules recognise. */
export function fetchCarDeductabilityMethods(
	client: Client
): SafePromise<CarDeductabilityValue[], Error> {
	return requestJson(client, '/deductability/car/schema/method', isCarDeductabilityValueArray);
}

/** Fetch each regime's schema for a method, keyed by regime. */
export function fetchCarDeductabilitySchemasByMethod(
	client: Client,
	method: CarDeductabilityMethod
): SafePromise<Record<string, CarDeductabilitySchema>, Error> {
	return requestJson(
		client,
		`/deductability/car/schema/method/${encodeURIComponent(method)}`,
		isCarDeductabilitySchemaMap
	);
}

/** Fetch the vehicle regimes the rules recognise. */
export function fetchCarDeductabilityRegimes(
	client: Client
): SafePromise<CarDeductabilityValue[], Error> {
	return requestJson(client, '/deductability/car/schema/regime', isCarDeductabilityValueArray);
}

/** Fetch each method's schema for a regime, keyed by method. */
export function fetchCarDeductabilitySchemasByRegime(
	client: Client,
	regime: CarRegime
): SafePromise<Record<string, CarDeductabilitySchema>, Error> {
	return requestJson(
		client,
		`/deductability/car/schema/regime/${encodeURIComponent(regime)}`,
		isCarDeductabilitySchemaMap
	);
}

/** Fetch the schema for a single regime and method. */
export function fetchCarDeductabilitySchema(
	client: Client,
	regime: CarRegime,
	method: CarDeductabilityMethod
): SafePromise<CarDeductabilitySchema, Error> {
	return requestJson(
		client,
		`/deductability/car/schema/${encodeURIComponent(regime)}/${encodeURIComponent(method)}`,
		isCarDeductabilitySchema
	);
}

/** Compute a vehicle's deductability for a regime, method, and the method's integer inputs. */
export function computeCarDeductability(
	client: Client,
	input: CarDeductabilityRequest
): SafePromise<CarDeductabilityResponse, Error> {
	return requestJson(client, '/deductability/car', isCarDeductabilityResponse, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify(input)
	});
}
