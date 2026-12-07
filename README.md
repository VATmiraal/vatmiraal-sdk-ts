# @vatmiraal/vatmiraal-sdk

[![npm](https://img.shields.io/npm/v/@vatmiraal/vatmiraal-sdk)](https://www.npmjs.com/package/@vatmiraal/vatmiraal-sdk)
[![docs](https://img.shields.io/badge/docs-typedoc-blue)](https://vatmiraal.github.io/vatmiraal-sdk-ts/)
[![license](https://img.shields.io/badge/license-Apache--2.0-blue)](./LICENSE)

TypeScript and JavaScript client for the VATmiraal API.

- Typing that mirrors the API, with runtime type guards for every response.
- A functional API: each operation is a plain function that takes a client.
- Results instead of exceptions, via [`result-interface`](https://www.npmjs.com/package/result-interface).
- Opt-in validation that checks a request against the live schema before it is sent.
- Ships ESM, CommonJS, and a minified browser bundle.

## Installation

Install with any JavaScript package manager:

```bash
npm install @vatmiraal/vatmiraal-sdk
# or
yarn add @vatmiraal/vatmiraal-sdk
# or
pnpm add @vatmiraal/vatmiraal-sdk
# or
bun add @vatmiraal/vatmiraal-sdk
```

## Getting started

Create a client, authenticating with an API token or browser credentials (see
[Authentication](#authentication)), then call an operation with it. Every operation resolves to
a `Result`: a value on success, or an `Error` on failure.

```ts
import { VatmiraalClient, ping } from '@vatmiraal/vatmiraal-sdk';
import { isError } from 'result-interface';

const client = new VatmiraalClient({ token: 'your-token' });

const alive = await ping(client);
if (isError(alive)) {
	console.error('service unreachable:', alive.error.message);
} else {
	console.log('service alive:', alive.value);
}
```

## Authentication

The client authenticates each request with either a bearer token or browser credentials.

```ts
// Bearer token.
new VatmiraalClient({ token: 'your-token' });

// Cookie or OAuth session, sent with each request.
new VatmiraalClient({ credentials: 'include' });
```

A client's options are fixed once it is created. When a token or session expires, the request
resolves to an `ApiError` with status `401`; apply a refreshed token by creating a new client
with it.

```ts
const client = new VatmiraalClient({ token: rotatedToken });
```

The base URL defaults to the public service and can be overridden with `baseUrl`.

## Reading results

Operations never throw for an expected failure. Each returns a `Result` from `result-interface`;
narrow it with `isError` or `isResult`, or use `unwrap` to throw on error.

```ts
import { isError } from 'result-interface';

const res = await validateVat(client, { vat: 'BE0123456789' });
if (isError(res)) {
	// res.error is an Error; an ApiError when the service reported the problem.
} else {
	// res.value is a VatValidationOutput.
}
```

## Operations

### Tax-grid analysis

Determine the VAT grids a transaction maps to. The service streams one solution per line, so the
call resolves to an async iterable you consume as results arrive.

```ts
import { analyzeTaxGrid } from '@vatmiraal/vatmiraal-sdk';

const res = await analyzeTaxGrid(client, {
	transaction: {
		taxable_date: '2026-01-01',
		taxable_amount: 100,
		vat_amount: 21,
		supplier: { vat_id: 'BE0123', status: 'company', seat: 'belgium' },
		receiver: { vat_id: 'FR0456', status: 'company', seat: 'france' },
		object: { type: 'general_service', properties: [] },
		operation: { kind: 'delivery', place: 'belgium' }
	}
});

if (!isError(res)) {
	for await (const line of res.value) {
		if ('outcome' in line) {
			// a Solution: 'determined' carries grids + justification, 'invalid' carries an error
		} else if ('metadata' in line) {
			// a RegistryMetadataLine: the Intervat/KBO data a party was resolved from
		} else if ('error' in line) {
			// a StreamError: the engine failed mid-stream (surfaced as data, never thrown)
		} // else a Truncation marker ({ truncated: true }) when the time budget was hit
	}
}
```

A party can be given field by field, by Intervat `code`, or resolved from its VAT id with
`from_registry` (`'intervat'`, `'kbo'`, or `'both'`). Pass `mode: 'template'` to check VAT numbers
by format only, or `include_invalid: true` to also stream rejected solutions. Each solution's
`variables` holds the values its freed fields took; monetary ones (`taxable_amount`, `vat_amount`)
are reported in euros.

### Tax-grid audit

Audit the grids a caller declared against what the engine determines. It streams one line per
determination; each is `valid`, `missing_grids` (lawful but under-declared), or `invalid` (with the
`mismatches`, `extra` grids, and grids still owed, or the determination `error`).

```ts
import { auditTaxGrid } from '@vatmiraal/vatmiraal-sdk';

const res = await auditTaxGrid(client, {
	transaction,
	grids: [{ grid: '00', amount: 100 }]
});

if (!isError(res)) {
	for await (const line of res.value) {
		if ('outcome' in line) {
			// an AuditSolution: line.outcome is 'valid' | 'missing_grids' | 'invalid'
		}
	}
}
```

### Intra-community acquisition

Decide the intra-community acquisition a transaction triggers. It streams one solution per line:
`ic_acquisition` (with the `form`, `grids`, `justification`, and `obligations`), `no_ic_acquisition`
(with the `reasons` there is none), or `invalid` (with an `error`).

```ts
import { analyzeIcAcquisition } from '@vatmiraal/vatmiraal-sdk';

const res = await analyzeIcAcquisition(client, { transaction });

if (!isError(res)) {
	for await (const line of res.value) {
		if ('outcome' in line) {
			// an IcAcquisitionSolution: 'ic_acquisition' | 'no_ic_acquisition' | 'invalid'
		}
	}
}
```

### Intra-community acquisition audit

Audit the grids a caller declared against the intra-community acquisition. It streams one line per
acquisition; each is `valid`, `missing_grids`, `invalid` (with the `mismatches`, `extra` grids, and
grids still owed, or the determination `error`), or `no_ic_acquisition` (with the `reasons`).

```ts
import { auditIcAcquisition } from '@vatmiraal/vatmiraal-sdk';

const res = await auditIcAcquisition(client, {
	transaction,
	grids: [{ grid: '81', amount: 100 }]
});

if (!isError(res)) {
	for await (const line of res.value) {
		if ('outcome' in line) {
			// an IcAuditSolution: 'valid' | 'missing_grids' | 'invalid' | 'no_ic_acquisition'
		}
	}
}
```

### VAT number validation

```ts
import { validateVat, fetchVatTemplates, fetchVatTemplate } from '@vatmiraal/vatmiraal-sdk';

await validateVat(client, { vat: 'BE0123456789', template_validation: true });
await fetchVatTemplates(client); // every country's VAT number template
await fetchVatTemplate(client, 'belgium'); // one country's template
```

### Object inference

Turn a free-form description into candidate objects for an analysis.

```ts
import { inferObject } from '@vatmiraal/vatmiraal-sdk';

await inferObject(client, 'consulting services');
```

### Invoice parsing

Extract the VAT facts from a PDF invoice. `parseInvoice` reads it in one request;
`parseInvoiceAsync` submits a job and polls until it finishes (use `submitInvoiceJob` /
`getInvoiceJob` to drive the polling yourself).

```ts
import { parseInvoice, parseInvoiceAsync } from '@vatmiraal/vatmiraal-sdk';

await parseInvoice(client, pdfBytes, { mode: 'auto' });
await parseInvoiceAsync(client, pdfBytes); // for larger documents
```

The result is a union on `status`: `valid` carries the extracted invoice, `validation_failed`
carries the failed checks alongside the data read despite them.

### Car deductability

```ts
import { computeCarDeductability, fetchCarDeductabilitySchema } from '@vatmiraal/vatmiraal-sdk';

await computeCarDeductability(client, { regime, method: { kind: 'real', business_km: 15000 } });
```

### Vocabulary

Fetch the vocabularies the API validates against — transaction types, countries, object records,
and every enum — in one call. Individual endpoints (`fetchCountries`, `fetchCategories`,
`fetchTransactionTypes`, and the rest) are exported too when only part is needed.

```ts
import { fetchVocabulary } from '@vatmiraal/vatmiraal-sdk';

const vocabulary = await fetchVocabulary(client); // one call for the whole vocabulary
```

## Validating a request

The plain request types accept any values, so a request can be built freely. To catch invalid
values before a request is sent, validate it — **every request-bearing route has a safe factory**.
A factory returns either a branded, deeply-readonly `Safe` value or the list of failures, each with
a dotted path to the offending field, and each has a matching `isSafe*` type guard.

The transaction-based factories (`determination`, `gridAudit`, `icAcquisition`,
`icAcquisitionAudit`) check a request against the live vocabulary from `fetchVocabulary`:

```ts
import { fetchVocabulary, determination, analyzeTaxGrid } from '@vatmiraal/vatmiraal-sdk';
import { isError } from 'result-interface';

const vocabulary = await fetchVocabulary(client);
if (isError(vocabulary)) throw vocabulary.error;

const checked = determination({ transaction }, vocabulary.value);
if (isError(checked)) {
	// checked.error is a ValidationError[], e.g.
	// [{ path: 'transaction.supplier.seat', message: 'must be a known country' }]
} else {
	await analyzeTaxGrid(client, checked.value); // checked.value is Safe<ReqDetermination>
}
```

The transaction's parts validate on their own too: `clientTransaction`, `party`, `clientObject`,
`operation`, `transport`, and `deduction`. The other routes have their own factories:
`carDeductability` (checked against the fetched car schemas), `vatValidation`, `inference`, and
`parseInvoiceOptions`.

## Browser

The client runs in any modern browser. For a script tag, load the bundle from a CDN and use the
`Vatmiraal` global.

```html
<script src="https://unpkg.com/@vatmiraal/vatmiraal-sdk"></script>
<script>
	const client = new Vatmiraal.VatmiraalClient({ token: 'your-token' });
	Vatmiraal.ping(client).then(console.log);
</script>
```

## Module formats

The package ships an ESM build (`import`), a CommonJS build (`require`), and TypeScript
declarations. The correct build is selected automatically by the `exports` field.

## Development

To check the SDK against a real backend, start one locally and run `bun run e2e`: it exercises the
SDK against every route and asserts it covers the whole API. This is a local-only tool and is
intentionally not part of CI.

It expects a backend reachable at `http://localhost:8468`; point it elsewhere with
`VATMIRAAL_E2E_URL`. The suite authenticates with the backend's dev token.

## License

Apache-2.0. Copyright VATmiraal BV. See [LICENSE](./LICENSE).
