import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	analyzeIcAcquisition,
	type IcAcquisitionLine
} from '../../lib/ic-acquisition/ic-acquisition';
import type { ReqIcAcquisition } from '../../lib/ic-acquisition/ic-acquisition-input-types';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const solution = {
	variables: {},
	outcome: 'ic_acquisition',
	form: 'form625',
	grids: [{ grid: '81', amount: 100 }],
	justification: { taxability: 'taxable', references: [], labels },
	obligations: []
};
const request: ReqIcAcquisition = {
	transaction: {
		supplier: { vat_id: 'BE1' },
		receiver: { vat_id: 'FR1' },
		object: { properties: [] }
	}
};

function clientReturning(res: unknown): { client: Client; send: ReturnType<typeof vi.fn> } {
	const send = vi.fn().mockResolvedValue(res);
	return { client: { options: { token: 't' }, routes: [], request: send }, send };
}

async function drain(iterable: AsyncIterable<IcAcquisitionLine>): Promise<IcAcquisitionLine[]> {
	const items: IcAcquisitionLine[] = [];
	for await (const item of iterable) {
		items.push(item);
	}
	return items;
}

describe(analyzeIcAcquisition.name, () => {
	it('POSTs the request and streams solutions, the registry line, and the truncation marker', async () => {
		const meta = { metadata: { receiver: { vat_id: 'FR1', party: { vat_id: 'FR1' } } } };
		const body =
			`${JSON.stringify(meta)}\n` +
			`${JSON.stringify(solution)}\n` +
			`${JSON.stringify({ truncated: true })}\n`;
		const { client, send } = clientReturning(result(new Response(body)));
		const out = await analyzeIcAcquisition(client, request);
		expect(isError(out)).toBe(false);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([meta, solution, { truncated: true }]);
		}
		expect(send).toHaveBeenCalledWith('/ic-acquisition', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
			body: JSON.stringify(request)
		});
	});

	it('skips unparseable and unrecognised lines', async () => {
		const body = `garbage\n${JSON.stringify({ foo: 1 })}\n${JSON.stringify(solution)}`;
		const { client } = clientReturning(result(new Response(body)));
		const out = await analyzeIcAcquisition(client, request);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([solution]);
		}
	});

	it('yields an engine-error line instead of throwing', async () => {
		const { client } = clientReturning(
			result(new Response(`${JSON.stringify({ error: 'boom' })}\n`))
		);
		const out = await analyzeIcAcquisition(client, request);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([{ error: 'boom' }]);
		}
	});

	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await analyzeIcAcquisition(client, request))).toBe(true);
	});
});
