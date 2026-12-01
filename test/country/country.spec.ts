import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import { fetchCountries } from '../../lib/country/country';

const country = {
	value: 'belgium',
	iso: true,
	iso_codes: { alpha2: 'BE', alpha3: 'BEL', numeric: '056' },
	labels: { nl: 'België', fr: 'Belgique', en: 'Belgium' }
};

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

describe(fetchCountries.name, () => {
	it('GETs /country and validates the country records', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([country]))));
		expect(await fetchCountries(client)).toBeResult([country]);
		expect(send).toHaveBeenCalledWith('/country', undefined);
	});
	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchCountries(client))).toBe(true);
	});
	it('errors on an unexpected payload', async () => {
		const { client } = clientReturning(result(new Response(JSON.stringify(['belgium']))));
		expect(isError(await fetchCountries(client))).toBe(true);
	});
});
