import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	fetchDeductionKinds,
	fetchDocumentKinds,
	fetchEnergyStatuses,
	fetchFilings,
	fetchIcs,
	fetchIntervatCodes,
	fetchPartyStatuses,
	fetchQualifications,
	fetchRegimes,
	fetchRoles,
	fetchStandings,
	fetchTransportBy
} from '../../lib/enums/enums';

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

/** Assert `fetch` GETs `path` and validates a string array. */
async function expectFetchesStrings(
	fetch: (client: Client) => Promise<unknown>,
	path: string
): Promise<void> {
	const { client, send } = clientReturning(result(new Response(JSON.stringify(['a', 'b']))));
	expect(await fetch(client)).toBeResult(['a', 'b']);
	expect(send).toHaveBeenCalledWith(path, undefined);
}

describe(fetchPartyStatuses.name, () => {
	it('GETs /party-status', () => expectFetchesStrings(fetchPartyStatuses, '/party-status'));

	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await fetchPartyStatuses(client))).toBe(true);
	});

	it('errors on an unexpected payload', async () => {
		const { client } = clientReturning(result(new Response(JSON.stringify([1]))));
		expect(isError(await fetchPartyStatuses(client))).toBe(true);
	});
});

describe(fetchTransportBy.name, () => {
	it('GETs /transport-by', () => expectFetchesStrings(fetchTransportBy, '/transport-by'));
});

describe(fetchRoles.name, () => {
	it('GETs /role', () => expectFetchesStrings(fetchRoles, '/role'));
});

describe(fetchDocumentKinds.name, () => {
	it('GETs /document-kind', () => expectFetchesStrings(fetchDocumentKinds, '/document-kind'));
});

describe(fetchFilings.name, () => {
	it('GETs /filing', () => expectFetchesStrings(fetchFilings, '/filing'));
});

describe(fetchRegimes.name, () => {
	it('GETs /regime', () => expectFetchesStrings(fetchRegimes, '/regime'));
});

describe(fetchStandings.name, () => {
	it('GETs /standing', () => expectFetchesStrings(fetchStandings, '/standing'));
});

describe(fetchIcs.name, () => {
	it('GETs /ic', () => expectFetchesStrings(fetchIcs, '/ic'));
});

describe(fetchEnergyStatuses.name, () => {
	it('GETs /energy-status', () => expectFetchesStrings(fetchEnergyStatuses, '/energy-status'));
});

describe(fetchQualifications.name, () => {
	it('GETs /qualification', () => expectFetchesStrings(fetchQualifications, '/qualification'));
});

describe(fetchDeductionKinds.name, () => {
	it('GETs /deduction and returns the kind shapes', async () => {
		const shapes = [
			{ kind: 'full', proportion: null },
			{ kind: 'partial', proportion: { min: 1, max: 99 } }
		];
		const { client, send } = clientReturning(result(new Response(JSON.stringify(shapes))));
		expect(await fetchDeductionKinds(client)).toBeResult(shapes);
		expect(send).toHaveBeenCalledWith('/deduction', undefined);
	});

	it('errors on an unexpected payload', async () => {
		const { client } = clientReturning(result(new Response(JSON.stringify(['full']))));
		expect(isError(await fetchDeductionKinds(client))).toBe(true);
	});
});

describe(fetchIntervatCodes.name, () => {
	it('GETs /intervat-code', () => expectFetchesStrings(fetchIntervatCodes, '/intervat-code'));
});
