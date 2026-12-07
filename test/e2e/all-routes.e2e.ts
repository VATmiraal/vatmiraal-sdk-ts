import { describe, it, expect } from 'vitest';
import { isError, type SafePromise } from 'result-interface';
import {
	ApiError,
	VatmiraalClient,
	ping,
	fetchCountries,
	fetchPartyStatuses,
	fetchTransportBy,
	fetchRoles,
	fetchDocumentKinds,
	fetchFilings,
	fetchRegimes,
	fetchStandings,
	fetchIcs,
	fetchEnergyStatuses,
	fetchQualifications,
	fetchDeductionKinds,
	fetchIntervatCodes,
	fetchObjects,
	fetchObject,
	fetchObjectsByCategory,
	fetchObjectsByProperty,
	fetchCategories,
	fetchProperties,
	fetchZoneCountries,
	fetchZones,
	fetchTransactionTypes,
	analyzeTaxGrid,
	auditTaxGrid,
	analyzeIcAcquisition,
	auditIcAcquisition,
	inferObject,
	parseInvoiceAsync,
	validateVat,
	fetchVatTemplates,
	fetchVatTemplate,
	fetchPricing,
	fetchPricingContract,
	fetchPricingHeimdallDefinition,
	fetchCarDeductabilityMethods,
	fetchCarDeductabilityRegimes,
	fetchCarDeductabilitySchemasByRegime,
	fetchCarDeductabilitySchema,
	computeCarDeductability,
	fetchVocabulary,
	determination,
	type ClientTransaction
} from '../../index';

const BASE_URL = process.env.VATMIRAAL_E2E_URL ?? 'http://localhost:8468';
const client = new VatmiraalClient({ baseUrl: BASE_URL, token: 'vatmiraal-dev-token' });

// Unwrap a Result, failing the test with the API error message if it is one.
async function ok<T>(label: string, promise: SafePromise<T, Error>): Promise<T> {
	const res = await promise;
	if (isError(res)) {
		const e = res.error;
		const detail =
			e instanceof ApiError
				? `${e.status} ${e.type}: ${e.message}${e.extra ? ` ${JSON.stringify(e.extra)}` : ''}`
				: e.message;
		throw new Error(`${label} failed: ${detail}`);
	}
	return res.value;
}

// A laptop carries no required properties in the KB, so a minimal object is valid.
const transaction: ClientTransaction = {
	taxable_date: '2026-03-29',
	taxable_amount: 100,
	vat_amount: 21,
	supplier: { vat_id: 'BE0123', status: 'company', seat: 'belgium' },
	receiver: { vat_id: 'FR0456', status: 'company', seat: 'france' },
	object: { type: 'laptop', properties: [] },
	operation: { kind: 'delivery', place: 'belgium' }
};

describe('SDK against the live backend', () => {
	it('ping reports the service alive', async () => {
		expect(await ok('ping', ping(client))).toBe(true);
	});

	it('fetches every enum vocabulary', async () => {
		await ok('fetchCountries', fetchCountries(client));
		await ok('fetchPartyStatuses', fetchPartyStatuses(client));
		await ok('fetchTransportBy', fetchTransportBy(client));
		await ok('fetchRoles', fetchRoles(client));
		await ok('fetchDocumentKinds', fetchDocumentKinds(client));
		await ok('fetchFilings', fetchFilings(client));
		await ok('fetchRegimes', fetchRegimes(client));
		await ok('fetchStandings', fetchStandings(client));
		await ok('fetchIcs', fetchIcs(client));
		await ok('fetchEnergyStatuses', fetchEnergyStatuses(client));
		await ok('fetchQualifications', fetchQualifications(client));
		await ok('fetchDeductionKinds', fetchDeductionKinds(client));
		await ok('fetchIntervatCodes', fetchIntervatCodes(client));
	});

	it('fetches the object vocabulary and zones', async () => {
		const objects = await ok('fetchObjects', fetchObjects(client));
		expect(objects.length).toBeGreaterThan(0);
		await ok('fetchObject', fetchObject(client, objects[0]!.value));
		const categories = await ok('fetchCategories', fetchCategories(client));
		expect(categories.length).toBeGreaterThan(0);
		await ok('fetchObjectsByCategory', fetchObjectsByCategory(client, categories[0]!));
		const properties = await ok('fetchProperties', fetchProperties(client));
		expect(properties.length).toBeGreaterThan(0);
		// /property/{name} only indexes properties attached to an object, so pick one from a record.
		const attached = objects.flatMap((o) => o.properties.flat())[0];
		if (attached) {
			await ok('fetchObjectsByProperty', fetchObjectsByProperty(client, attached.name));
		}
		const zones = await ok('fetchZones', fetchZones(client));
		await ok('fetchZoneCountries', fetchZoneCountries(client, zones[0]!.zone));
	});

	it('fetches the transaction types', async () => {
		const kinds = await ok('fetchTransactionTypes', fetchTransactionTypes(client));
		expect(kinds.length).toBeGreaterThan(0);
	});

	it('streams a determination into solutions', async () => {
		const stream = await ok('analyzeTaxGrid', analyzeTaxGrid(client, { transaction }));
		let count = 0;
		for await (const _solution of stream) {
			count += 1;
			if (count > 100) {
				break;
			}
		}
	});

	it('validates a request against the live vocabulary with the safe factory', async () => {
		const vocabulary = await ok('fetchVocabulary', fetchVocabulary(client));
		const safe = determination({ transaction }, vocabulary);
		expect(isError(safe)).toBe(false);
	});

	it('streams an audit of declared grids', async () => {
		const stream = await ok(
			'auditTaxGrid',
			auditTaxGrid(client, { transaction, grids: [{ grid: '00', amount: 100 }] })
		);
		let count = 0;
		for await (const _line of stream) {
			count += 1;
			if (count > 100) {
				break;
			}
		}
	});

	it('streams an IC acquisition into solutions', async () => {
		const stream = await ok('analyzeIcAcquisition', analyzeIcAcquisition(client, { transaction }));
		let count = 0;
		for await (const _solution of stream) {
			count += 1;
			if (count > 100) {
				break;
			}
		}
	});

	it('streams an IC-acquisition audit of declared grids', async () => {
		const stream = await ok(
			'auditIcAcquisition',
			auditIcAcquisition(client, { transaction, grids: [{ grid: '81', amount: 100 }] })
		);
		let count = 0;
		for await (const _line of stream) {
			count += 1;
			if (count > 100) {
				break;
			}
		}
	});

	it('infers an object from a description', async () => {
		await ok('inferObject', inferObject(client, 'a laptop sold to a company'));
	});

	it('parses an invoice PDF asynchronously', async () => {
		const pdf = await Bun.file(`${import.meta.dir}/fixtures/invoice.pdf`).bytes();
		await ok('parseInvoiceAsync', parseInvoiceAsync(client, pdf));
	});

	it('validates a VAT number and fetches templates', async () => {
		await ok(
			'validateVat',
			validateVat(client, { vat: 'BE0899999999', template_validation: true })
		);
		await ok('fetchVatTemplates', fetchVatTemplates(client));
		await ok('fetchVatTemplate', fetchVatTemplate(client, 'belgium'));
	});

	it('fetches the pricing numbers and the contract and definition PDFs', async () => {
		const isPdf = (b: Uint8Array) =>
			b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;
		const pricing = await ok('fetchPricing', fetchPricing(client));
		expect(pricing.tiers.length).toBeGreaterThan(0);
		for (const lang of ['en', 'nl', 'fr']) {
			expect(
				isPdf(await ok(`fetchPricingContract ${lang}`, fetchPricingContract(client, lang)))
			).toBe(true);
			expect(
				isPdf(
					await ok(
						`fetchPricingHeimdallDefinition ${lang}`,
						fetchPricingHeimdallDefinition(client, lang)
					)
				)
			).toBe(true);
		}
	});

	it('lists car deductability schemas and computes a deduction', async () => {
		const regimes = await ok('fetchCarDeductabilityRegimes', fetchCarDeductabilityRegimes(client));
		expect(regimes.length).toBeGreaterThan(0);
		await ok('fetchCarDeductabilityMethods', fetchCarDeductabilityMethods(client));
		const regime = regimes[0]!.value;
		const schemas = await ok(
			'fetchCarDeductabilitySchemasByRegime',
			fetchCarDeductabilitySchemasByRegime(client, regime)
		);
		const method = Object.keys(schemas)[0]!;
		await ok('fetchCarDeductabilitySchema', fetchCarDeductabilitySchema(client, regime, method));
		await ok(
			'computeCarDeductability',
			computeCarDeductability(client, { regime, method: { kind: method } })
		);
	});
});

describe('OpenAPI completeness', () => {
	// Compare routes by shape, not by parameter name: a path parameter's name is cosmetic and does
	// not affect routing, so '/vat-template/{country}' and '/vat-template/{iso}' are the same route.
	const shape = (route: string) => route.replace(/\{[^}]+\}/g, '{}');

	// The SDK's own route registry — the client refuses anything not in it — in OpenAPI key form.
	// Derived from the client, not restated here, so it can never drift from what the SDK calls.
	const SDK_ROUTES = new Set(client.routes.map((r) => shape(`${r.method} ${r.path}`)));

	// Routes the spec exposes that the SDK deliberately does not wrap (meta, docs, admin).
	const NOT_WRAPPED = new Set(
		['GET /openapi.json', 'GET /doc', 'GET /doc/', 'GET /debug'].map(shape)
	);

	// Auth session routes the SDK calls but the spec omits.
	const SPEC_EXEMPT = new Set(['POST /auth/login', 'GET /auth/me', 'POST /auth/logout'].map(shape));

	it('the SDK covers every route the API exposes', async () => {
		const res = await fetch(`${BASE_URL}/openapi.json`);
		const spec = (await res.json()) as { paths: Record<string, Record<string, unknown>> };
		const specRoutes = new Set<string>(SPEC_EXEMPT);
		for (const [path, item] of Object.entries(spec.paths)) {
			for (const method of Object.keys(item)) {
				specRoutes.add(shape(`${method.toUpperCase()} ${path}`));
			}
		}

		// Every route the SDK calls must still exist in the spec.
		for (const route of SDK_ROUTES) {
			expect(specRoutes.has(route), `SDK route missing from the API: ${route}`).toBe(true);
		}

		// Every route the API exposes must be either wrapped by the SDK or consciously excluded.
		const uncovered = [...specRoutes].filter((r) => !SDK_ROUTES.has(r) && !NOT_WRAPPED.has(r));
		expect(uncovered, `API routes the SDK does not cover: ${uncovered.join(', ')}`).toEqual([]);
	});
});
