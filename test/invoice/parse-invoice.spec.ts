import { describe, it, expect, vi } from 'vitest';
import 'result-interface/vitest';
import { result, error } from 'result-interface';
import type { Client } from '../../lib/client/types';
import {
	parseInvoice,
	submitInvoiceJob,
	getInvoiceJob,
	parseInvoiceAsync
} from '../../lib/invoice/parse-invoice';

const meta = (field: string, comment: string) => ({
	[field]: { confidence: 'high', comment }
});

const INVOICE = {
	vat_data: {
		supplier: {
			type: 'company',
			vat_number: 'BE0123456789',
			country: 'belgium',
			metadata: meta('country', 'Belgian address')
		},
		receiver: {
			// the Go layer maps the "unknown" sentinel to null at the client boundary
			type: null,
			vat_number: '',
			country: null,
			metadata: meta('vat_number', 'no VAT stated')
		},
		transactions: {
			t1: {
				object: { candidates: [] },
				taxable_point: '2026-01-01',
				taxable_amount: 100,
				vat_amount: 21,
				transport: null,
				metadata: meta('vat_amount', 'BTW 21% line')
			}
		}
	},
	document: {
		invoice_number: 'INV-1',
		vendor_name: 'Acme',
		supplier_address: 'Rue 1',
		receiver_address: 'Rue 2',
		issue_date: '2026-01-01',
		due_date: null,
		currency: 'EUR',
		subtotal: 100,
		total: 121,
		line_items: {
			t1: [
				{
					kind: 'supply',
					description: 'widget',
					amount: 100,
					vat_rate: 21,
					quantity: 1,
					unit_price: 100,
					chargeability_date: null,
					metadata: meta('amount', 'line total')
				}
			]
		},
		extra: {},
		metadata: meta('total', 'invoice total')
	},
	metadata: {
		extraction: {
			mode: 'bbox-text',
			text_layer_present: true,
			escalated_from: null,
			page_count: 1
		},
		validation: { passed: true, checks: [] }
	}
};

const VALID = { status: 'valid', ...INVOICE };
const FAILED = {
	status: 'validation_failed',
	error: {
		kind: 'validation_failed',
		checks: [
			{ name: 'totals', passed: false, detail: 'subtotal + vat != total', fields: ['total'] }
		]
	},
	data: INVOICE
};

function clientReturning(body: unknown) {
	const send = vi.fn().mockResolvedValue(result(new Response(JSON.stringify(body))));
	const client: Client = { options: { token: 't' }, routes: [], request: send };
	return { client, send };
}

describe(parseInvoice.name, () => {
	it('POSTs the PDF to /parse-invoice as multipart and parses a valid reading', async () => {
		const { client, send } = clientReturning(VALID);

		expect(await parseInvoice(client, new Blob([new Uint8Array([1, 2, 3])]))).toBeResult(VALID);

		const [path, init] = send.mock.calls[0]!;
		expect(path).toBe('/parse-invoice');
		expect(init.method).toBe('POST');
		expect(init.body).toBeInstanceOf(FormData);
		expect((init.body as FormData).get('file')).toBeInstanceOf(Blob);
		// fetch sets the multipart boundary itself, so the SDK must not pin a Content-Type.
		expect(init.headers).not.toHaveProperty('Content-Type');
	});

	it('parses a validation_failed reading, carrying the data read', async () => {
		const { client } = clientReturning(FAILED);
		expect(await parseInvoice(client, new Blob([new Uint8Array([1])]))).toBeResult(FAILED);
	});

	it('appends the mode query when given', async () => {
		const { client, send } = clientReturning(VALID);
		await parseInvoice(client, new Blob([new Uint8Array([1])]), { mode: 'vision' });
		expect(send.mock.calls[0]![0]).toBe('/parse-invoice?mode=vision');
	});

	it.each([
		['Uint8Array', new Uint8Array([1, 2, 3])],
		['ArrayBuffer', new Uint8Array([1, 2, 3]).buffer],
		['Blob', new Blob([new Uint8Array([1, 2, 3])], { type: 'application/pdf' })]
	])('accepts a %s file argument', async (_label, file) => {
		const { client, send } = clientReturning(VALID);
		await parseInvoice(client, file);
		const body = send.mock.calls[0]![1].body as FormData;
		expect(body.get('file')).toBeInstanceOf(Blob);
	});

	it('errors when the payload is not a parse-invoice response', async () => {
		const { client } = clientReturning({ status: 'nope' });
		expect(await parseInvoice(client, new Blob([new Uint8Array([1])]))).toBeError();
	});
});

// A client whose request resolves each queued Response in turn, for multi-step async flows.
function clientSequence(...responses: Response[]) {
	const send = vi.fn();
	for (const res of responses) {
		send.mockResolvedValueOnce(result(res));
	}
	const client: Client = { options: { token: 't' }, routes: [], request: send };
	return { client, send };
}

const PDF = () => new Blob([new Uint8Array([1, 2, 3])]);

describe(submitInvoiceJob.name, () => {
	it('POSTs with Prefer: respond-async and returns the job id', async () => {
		const { client, send } = clientSequence(
			new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 })
		);

		expect(await submitInvoiceJob(client, PDF())).toBeResult({ job_id: 'job-1' });

		const [path, init] = send.mock.calls[0]!;
		expect(path).toBe('/parse-invoice');
		expect(init.method).toBe('POST');
		expect(new Headers(init.headers).get('Prefer')).toBe('respond-async');
	});

	it('appends the mode query when given', async () => {
		const { client, send } = clientSequence(
			new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 })
		);
		await submitInvoiceJob(client, PDF(), { mode: 'vision' });
		expect(send.mock.calls[0]![0]).toBe('/parse-invoice?mode=vision');
	});
});

describe(getInvoiceJob.name, () => {
	it('reports pending with the Retry-After hint on a 202', async () => {
		const { client, send } = clientSequence(
			new Response(null, { status: 202, headers: { 'Retry-After': '2' } })
		);

		expect(await getInvoiceJob(client, 'job-1')).toBeResult({
			status: 'pending',
			retryAfterMs: 2000
		});

		const [path, init] = send.mock.calls[0]!;
		expect(path).toBe('/parse-invoice/job-1');
		expect(init.method).toBe('GET');
	});

	it('returns the terminal reading once the job is done', async () => {
		const { client } = clientSequence(new Response(JSON.stringify(VALID)));
		expect(await getInvoiceJob(client, 'job-1')).toBeResult(VALID);
	});

	it('reports pending with no hint when Retry-After is absent', async () => {
		const { client } = clientSequence(new Response(null, { status: 202 }));
		expect(await getInvoiceJob(client, 'job-1')).toBeResult({
			status: 'pending',
			retryAfterMs: undefined
		});
	});

	it('propagates a transport error', async () => {
		const send = vi.fn().mockResolvedValue(error(new Error('down')));
		const client: Client = { options: { token: 't' }, routes: [], request: send };
		expect(await getInvoiceJob(client, 'job-1')).toBeError();
	});

	it('ignores an unparseable Retry-After', async () => {
		const { client } = clientSequence(
			new Response(null, { status: 202, headers: { 'Retry-After': 'soon' } })
		);
		expect(await getInvoiceJob(client, 'job-1')).toBeResult({
			status: 'pending',
			retryAfterMs: undefined
		});
	});
});

describe(parseInvoiceAsync.name, () => {
	it('submits, polls past pending, and resolves the reading', async () => {
		const { client, send } = clientSequence(
			new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 }),
			new Response(null, { status: 202, headers: { 'Retry-After': '0' } }),
			new Response(JSON.stringify(VALID))
		);

		expect(await parseInvoiceAsync(client, PDF(), { pollIntervalMs: 0 })).toBeResult(VALID);
		expect(send).toHaveBeenCalledTimes(3);
	});

	it('errors when the job does not finish within maxWaitMs', async () => {
		const { client } = clientSequence(
			new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 }),
			new Response(null, { status: 202, headers: { 'Retry-After': '0' } })
		);
		expect(await parseInvoiceAsync(client, PDF(), { maxWaitMs: 0 })).toBeError();
	});

	it('propagates a submit error', async () => {
		const send = vi.fn().mockResolvedValue(error(new Error('down')));
		const client: Client = { options: { token: 't' }, routes: [], request: send };
		expect(await parseInvoiceAsync(client, PDF())).toBeError();
	});

	it('propagates a poll error', async () => {
		const send = vi
			.fn()
			.mockResolvedValueOnce(
				result(new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 }))
			)
			.mockResolvedValueOnce(error(new Error('down')));
		const client: Client = { options: { token: 't' }, routes: [], request: send };
		expect(await parseInvoiceAsync(client, PDF())).toBeError();
	});

	it('falls back to the default poll interval when no hint is given', async () => {
		const { client } = clientSequence(
			new Response(JSON.stringify({ job_id: 'job-1' }), { status: 202 }),
			new Response(null, { status: 202 }),
			new Response(JSON.stringify(VALID))
		);
		expect(await parseInvoiceAsync(client, PDF(), { maxWaitMs: 100 })).toBeResult(VALID);
	});
});
