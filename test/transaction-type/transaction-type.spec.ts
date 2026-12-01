import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	fetchTransactionType,
	fetchTransactionTypes
} from '../../lib/transaction-type/transaction-type';

const schema = {
	kind: 'service',
	takes_place: false,
	takes_from_to: false,
	place_optional: false,
	for_resale: false,
	reasons: []
};

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

describe(fetchTransactionTypes.name, () => {
	it('GETs /transaction-type and validates the schemas', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([schema]))));
		expect(await fetchTransactionTypes(client)).toBeResult([schema]);
		expect(send).toHaveBeenCalledWith('/transaction-type', undefined);
	});
	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchTransactionTypes(client))).toBe(true);
	});
});

describe(fetchTransactionType.name, () => {
	it('GETs /transaction-type/{value} and validates the schema', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(schema))));
		expect(await fetchTransactionType(client, 'service')).toBeResult(schema);
		expect(send).toHaveBeenCalledWith('/transaction-type/service', undefined);
	});
});
