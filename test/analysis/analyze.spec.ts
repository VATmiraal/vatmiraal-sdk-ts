import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error, isError } from 'result-interface';
import type { Client } from '../../lib/client/types';
import { ApiError } from '../../lib/client/api-error';
import { analyzeTaxGrid, type DeterminationLine } from '../../lib/analysis/analyze';
import type { ReqDetermination } from '../../lib/analysis/tax-grid-input-types';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const reference = {
	article: '15',
	paragraph: '2',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const ground = { references: [reference], labels };
const justification = {
	place_of_supply: { zone: 'be', ...ground },
	debtor: { party: 'supplier', ...ground },
	deductibility: { proportion: 100, ...ground },
	exemption: { status: 'taxable', references: [reference], denials: [], labels },
	rate: { percentage: 21, reference: null, labels },
	private_use_amount: 0,
	import_treatment: { treatment: 'none', ...ground }
};
const determined = {
	variables: {},
	outcome: 'determined',
	grids: [{ grid: '00', amount: 100 }],
	justification,
	obligations: []
};
const request: ReqDetermination = {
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

async function drain(iterable: AsyncIterable<DeterminationLine>): Promise<DeterminationLine[]> {
	const items: DeterminationLine[] = [];
	for await (const item of iterable) {
		items.push(item);
	}
	return items;
}

describe(analyzeTaxGrid.name, () => {
	it('POSTs the request and streams solutions ending with the truncation marker', async () => {
		const body = `${JSON.stringify(determined)}\n${JSON.stringify({ truncated: true })}\n`;
		const { client, send } = clientReturning(result(new Response(body)));
		const out = await analyzeTaxGrid(client, request);
		expect(isError(out)).toBe(false);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([determined, { truncated: true }]);
		}
		expect(send).toHaveBeenCalledWith('/tax-grid-analysis', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
			body: JSON.stringify(request)
		});
	});

	it('yields a leading registry-metadata line before the solutions', async () => {
		const meta = { metadata: { supplier: { vat_id: 'BE1', party: { vat_id: 'BE1' } } } };
		const body = `${JSON.stringify(meta)}\n${JSON.stringify(determined)}\n`;
		const { client } = clientReturning(result(new Response(body)));
		const out = await analyzeTaxGrid(client, request);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([meta, determined]);
		}
	});

	it('parses a final line without a trailing newline and skips unparseable or unrecognised lines', async () => {
		const body = `garbage\n${JSON.stringify({ foo: 1 })}\n${JSON.stringify(determined)}`;
		const { client } = clientReturning(result(new Response(body)));
		const out = await analyzeTaxGrid(client, request);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([determined]);
		}
	});

	it('yields an engine-error line instead of throwing', async () => {
		const { client } = clientReturning(
			result(new Response(`${JSON.stringify({ error: 'boom' })}\n`))
		);
		const out = await analyzeTaxGrid(client, request);
		expect(isError(out)).toBe(false);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([{ error: 'boom' }]);
		}
	});

	it('yields nothing when the response has no body', async () => {
		const { client } = clientReturning(result({ ok: true, body: null } as unknown as Response));
		const out = await analyzeTaxGrid(client, request);
		if (!isError(out)) {
			expect(await drain(out.value)).toEqual([]);
		}
	});

	it('propagates a transport error', async () => {
		const { client } = clientReturning(error(new Error('down')));
		expect(isError(await analyzeTaxGrid(client, request))).toBe(true);
	});

	it('surfaces a structured API error on a non-ok status', async () => {
		const body = JSON.stringify({ type: 'invalid_param', message: 'bad' });
		const { client } = clientReturning(result(new Response(body, { status: 400 })));
		const out = await analyzeTaxGrid(client, request);
		expect(isError(out)).toBe(true);
		if (isError(out)) {
			expect(out.error).toBeInstanceOf(ApiError);
			expect((out.error as ApiError).status).toBe(400);
		}
	});

	it('falls back to a generic error when the non-ok body is not an API error', async () => {
		const { client } = clientReturning(result(new Response('oops', { status: 500 })));
		expect(await analyzeTaxGrid(client, request)).toBeError(
			new Error('/tax-grid-analysis returned 500')
		);
	});
});
