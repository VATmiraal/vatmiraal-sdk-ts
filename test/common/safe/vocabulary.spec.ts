import { describe, it, expect } from 'vitest';
import { result, error, isError, type SafePromise } from 'result-interface';
import type { Client } from '../../../lib/client/types';
import { fetchVocabulary } from '../../../lib/common/safe/vocabulary';
import { CAR, TX_SCHEMAS } from './fixtures';

const ENUM_PATHS = [
	'/country',
	'/party-status',
	'/filing',
	'/regime',
	'/ic',
	'/standing',
	'/intervat-code',
	'/qualification',
	'/energy-status',
	'/deduction',
	'/role',
	'/document-kind',
	'/transport-by'
];
const ALL_PATHS = [...ENUM_PATHS, '/object', '/transaction-type'];

// A client that serves the right body per path; `failPath` makes exactly that one fetch fail, and
// `schemas` lets a test drop the out-of-scope kind.
function vocabClient(failPath?: string, schemas = TX_SCHEMAS): Client {
	return {
		options: { token: 't' },
		routes: [],
		request(path: string): SafePromise<Response, Error> {
			if (path === failPath) {
				return Promise.resolve(error(new Error('down')));
			}
			if (path === '/object') {
				return Promise.resolve(result(new Response(JSON.stringify([CAR]))));
			}
			if (path === '/transaction-type') {
				return Promise.resolve(result(new Response(JSON.stringify(schemas))));
			}
			if (path === '/deduction') {
				const shapes = [{ kind: 'partial', proportion: { min: 1, max: 99 } }];
				return Promise.resolve(result(new Response(JSON.stringify(shapes))));
			}
			if (path === '/country') {
				const belgium = {
					value: 'belgium',
					iso: true,
					iso_codes: null,
					labels: { nl: '', fr: '', en: '' }
				};
				return Promise.resolve(result(new Response(JSON.stringify([belgium]))));
			}
			return Promise.resolve(result(new Response(JSON.stringify(['x']))));
		}
	};
}

describe(fetchVocabulary.name, () => {
	it('assembles the enum lists, objects, schemas, and out-of-scope reasons', async () => {
		const out = await fetchVocabulary(vocabClient());
		expect(isError(out)).toBe(false);
		if (!isError(out)) {
			expect(out.value.countries).toEqual(['belgium']);
			expect(out.value.objects).toEqual([CAR]);
			expect(out.value.transactionTypes).toEqual(TX_SCHEMAS);
			expect(out.value.outOfScopeReasons).toEqual(['private_expense']);
		}
	});

	it('yields no out-of-scope reasons when no kind carries them', async () => {
		const schemas = TX_SCHEMAS.filter((schema) => schema.kind !== 'out_of_scope');
		const out = await fetchVocabulary(vocabClient(undefined, schemas));
		if (!isError(out)) {
			expect(out.value.outOfScopeReasons).toEqual([]);
		}
	});

	it('returns the error when any single fetch fails', async () => {
		for (const path of ALL_PATHS) {
			expect(isError(await fetchVocabulary(vocabClient(path)))).toBe(true);
		}
	});
});
