import { describe, it, expect } from 'vitest';
import { isRegistryMetadataLine } from '../../lib/analysis/registry-metadata-guards';

const intervat = { code: 'AM', company_name: 'Acme', captured_at: '2026-01-01' };
const kbo = { country: 'belgium', address: 'Rue 1', captured_at: '2026-01-01' };
const source = { vat_id: 'BE1', intervat, kbo, party: { vat_id: 'BE1' } };
const line = (metadata: unknown) => ({ metadata });

/** Assert a line carrying a supplier source built from `source` with `override` applied is rejected. */
function rejectsSource(override: object): void {
	expect(isRegistryMetadataLine(line({ supplier: { ...source, ...override } }))).toBe(false);
}

describe(isRegistryMetadataLine.name, () => {
	it('accepts a line with supplier and receiver sources', () => {
		expect(isRegistryMetadataLine(line({ supplier: source, receiver: source }))).toBe(true);
	});
	it('accepts a source without intervat or kbo, and empty metadata', () => {
		expect(isRegistryMetadataLine(line({ supplier: { vat_id: 'BE1', party: {} } }))).toBe(true);
		expect(isRegistryMetadataLine(line({}))).toBe(true);
	});
	it('rejects a non-record line or non-record metadata', () => {
		expect(isRegistryMetadataLine(null)).toBe(false);
		expect(isRegistryMetadataLine(line('x'))).toBe(false);
	});
	it('rejects a malformed source field', () => {
		rejectsSource({ vat_id: 1 });
		rejectsSource({ party: 'x' });
	});
	it('rejects a malformed intervat', () => {
		rejectsSource({ intervat: { ...intervat, code: 1 } });
		rejectsSource({ intervat: { ...intervat, company_name: 1 } });
		rejectsSource({ intervat: { ...intervat, captured_at: 1 } });
		rejectsSource({ intervat: 'x' });
	});
	it('rejects a malformed kbo', () => {
		rejectsSource({ kbo: { ...kbo, country: 1 } });
		rejectsSource({ kbo: { ...kbo, address: 1 } });
		rejectsSource({ kbo: { ...kbo, captured_at: 1 } });
	});
	it('rejects a malformed receiver source', () => {
		expect(isRegistryMetadataLine(line({ receiver: { vat_id: 1, party: {} } }))).toBe(false);
	});
});
