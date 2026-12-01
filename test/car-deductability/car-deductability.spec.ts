import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	computeCarDeductability,
	fetchCarDeductabilityMethods,
	fetchCarDeductabilityRegimes,
	fetchCarDeductabilitySchema,
	fetchCarDeductabilitySchemasByMethod,
	fetchCarDeductabilitySchemasByRegime
} from '../../lib/car-deductability/car-deductability';

const schema = { regime: 'own', method: 'trip_records', inputs: ['business_km', 'total_km'] };
const reference = {
	article: '45',
	paragraph: '2',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const response = {
	results: [
		{
			regime: 'own',
			method: { kind: 'trip_records', business_km: 8000, total_km: 10000 },
			percentage: 80,
			reference
		}
	],
	not_applicable: false
};

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

describe(fetchCarDeductabilityMethods.name, () => {
	it('GETs the method list', async () => {
		const { client, send } = clientReturning(
			result(new Response(JSON.stringify([{ value: 'trip_records' }])))
		);
		expect(await fetchCarDeductabilityMethods(client)).toBeResult([{ value: 'trip_records' }]);
		expect(send).toHaveBeenCalledWith('/deductability/car/schema/method', undefined);
	});
	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchCarDeductabilityMethods(client))).toBe(true);
	});
});

describe(fetchCarDeductabilityRegimes.name, () => {
	it('GETs the regime list', async () => {
		const { client, send } = clientReturning(
			result(new Response(JSON.stringify([{ value: 'own' }])))
		);
		expect(await fetchCarDeductabilityRegimes(client)).toBeResult([{ value: 'own' }]);
		expect(send).toHaveBeenCalledWith('/deductability/car/schema/regime', undefined);
	});
});

describe(fetchCarDeductabilitySchemasByMethod.name, () => {
	it('GETs the schemas keyed by regime, encoding the method', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify({ own: schema }))));
		expect(await fetchCarDeductabilitySchemasByMethod(client, 'trip_records')).toBeResult({
			own: schema
		});
		expect(send).toHaveBeenCalledWith('/deductability/car/schema/method/trip_records', undefined);
	});
});

describe(fetchCarDeductabilitySchemasByRegime.name, () => {
	it('GETs the schemas keyed by method, encoding the regime', async () => {
		const { client, send } = clientReturning(
			result(new Response(JSON.stringify({ trip_records: schema })))
		);
		expect(await fetchCarDeductabilitySchemasByRegime(client, 'own')).toBeResult({
			trip_records: schema
		});
		expect(send).toHaveBeenCalledWith('/deductability/car/schema/regime/own', undefined);
	});
});

describe(fetchCarDeductabilitySchema.name, () => {
	it('GETs a single schema by regime and method', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(schema))));
		expect(await fetchCarDeductabilitySchema(client, 'own', 'trip_records')).toBeResult(schema);
		expect(send).toHaveBeenCalledWith('/deductability/car/schema/own/trip_records', undefined);
	});
});

describe(computeCarDeductability.name, () => {
	it('POSTs the request and validates the response', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(response))));
		const input = {
			regime: 'own',
			method: { kind: 'trip_records', business_km: 8000, total_km: 10000 }
		};
		expect(await computeCarDeductability(client, input)).toBeResult(response);
		expect(send).toHaveBeenCalledWith('/deductability/car', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify(input)
		});
	});
});
