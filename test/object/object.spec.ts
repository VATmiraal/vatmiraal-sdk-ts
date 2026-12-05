import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	fetchCategories,
	fetchObject,
	fetchObjects,
	fetchObjectsByCategory,
	fetchObjectsByProperty,
	fetchProperties
} from '../../lib/object/object';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const spec = { name: 'power', domain: { kind: 'int', min: 0, max: 10 }, description: labels };
const record = {
	value: 'car',
	label: labels,
	description: labels,
	categories: ['vehicle'],
	transaction_types: ['delivery'],
	properties: [[spec]]
};

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

describe(fetchObjects.name, () => {
	it('GETs /object and validates the records', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([record]))));
		expect(await fetchObjects(client)).toBeResult([record]);
		expect(send).toHaveBeenCalledWith('/object', undefined);
	});
	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchObjects(client))).toBe(true);
	});
});

describe(fetchObject.name, () => {
	it('GETs /object/{value}, encoding the value', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(record))));
		expect(await fetchObject(client, 'a/b')).toBeResult(record);
		expect(send).toHaveBeenCalledWith('/object/a%2Fb', undefined);
	});
});

describe(fetchCategories.name, () => {
	it('GETs /category and validates a string array', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(['vehicle']))));
		expect(await fetchCategories(client)).toBeResult(['vehicle']);
		expect(send).toHaveBeenCalledWith('/category', undefined);
	});
});

describe(fetchObjectsByCategory.name, () => {
	it('GETs /category/{value} and validates the records', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([record]))));
		expect(await fetchObjectsByCategory(client, 'vehicle')).toBeResult([record]);
		expect(send).toHaveBeenCalledWith('/category/vehicle', undefined);
	});
});

describe(fetchProperties.name, () => {
	it('GETs /property and validates the specs', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([spec]))));
		expect(await fetchProperties(client)).toBeResult([spec]);
		expect(send).toHaveBeenCalledWith('/property', undefined);
	});
});

describe(fetchObjectsByProperty.name, () => {
	it('GETs /property/{name} and validates the records', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([record]))));
		expect(await fetchObjectsByProperty(client, 'power')).toBeResult([record]);
		expect(send).toHaveBeenCalledWith('/property/power', undefined);
	});
});
