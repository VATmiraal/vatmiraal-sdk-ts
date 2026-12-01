import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import { fetchZoneCountries, fetchZones } from '../../lib/zone/zone';

const zone = { zone: 'eu', countries: ['belgium', 'france'] };

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

describe(fetchZones.name, () => {
	it('GETs /zone and validates the zones', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify([zone]))));
		expect(await fetchZones(client)).toBeResult([zone]);
		expect(send).toHaveBeenCalledWith('/zone', undefined);
	});
	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchZones(client))).toBe(true);
	});
});

describe(fetchZoneCountries.name, () => {
	it('GETs /zone/{zone} and validates a string array', async () => {
		const { client, send } = clientReturning(result(new Response(JSON.stringify(['belgium']))));
		expect(await fetchZoneCountries(client, 'eu')).toBeResult(['belgium']);
		expect(send).toHaveBeenCalledWith('/zone/eu', undefined);
	});
});
