import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { party, isSafeParty } from '../../../lib/common/safe/party';
import type {
	DirectParty,
	IntervatParty,
	RegistryParty
} from '../../../lib/analysis/tax-grid-input-types';
import { VOCABULARY } from './fixtures';

const fullDirect: DirectParty = {
	vat_id: 'BE1',
	seat: 'belgium',
	domicile: 'belgium',
	residence: 'france',
	fix_establishments: ['belgium'],
	qualifications: ['exporter'],
	energies: ['solar'],
	deduction: { kind: 'full' },
	status: 'company',
	filing: 'monthly',
	regime: 'none',
	ics: ['ic_supplier'],
	standing: 'active'
};
const intervat: IntervatParty = { code: 'AM', vat_id: 'BE1' };
const registry: RegistryParty = { from_registry: 'intervat', vat_id: 'BE1' };

describe(party.name, () => {
	it('accepts a full direct party', () => {
		expect(isError(party(fullDirect, VOCABULARY))).toBe(false);
	});
	it('accepts a minimal direct party with only a vat_id', () => {
		expect(isError(party({ vat_id: '' }, VOCABULARY))).toBe(false);
	});
	it('accepts an intervat party', () => {
		expect(isError(party(intervat, VOCABULARY))).toBe(false);
	});
	it('accepts a registry party', () => {
		expect(isError(party(registry, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown intervat code', () => {
		expect(isError(party({ code: 'nope', vat_id: '' }, VOCABULARY))).toBe(true);
	});
	it('rejects an unknown registry and a registry party without a vat_id', () => {
		expect(isError(party({ from_registry: 'nope' as 'kbo', vat_id: 'BE1' }, VOCABULARY))).toBe(
			true
		);
		expect(isError(party({ from_registry: 'kbo', vat_id: '' }, VOCABULARY))).toBe(true);
	});
	it('rejects each malformed direct field', () => {
		expect(isError(party({ ...fullDirect, status: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, filing: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, regime: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, ics: ['nope'] }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, standing: 'nope' }, VOCABULARY))).toBe(true);
	});
	it('rejects each malformed shared extra', () => {
		expect(isError(party({ ...fullDirect, seat: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, domicile: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, residence: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, fix_establishments: ['nope'] }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, qualifications: ['nope'] }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, energies: ['nope'] }, VOCABULARY))).toBe(true);
		expect(isError(party({ ...fullDirect, deduction: { kind: 'nope' } }, VOCABULARY))).toBe(true);
	});
});

describe(isSafeParty.name, () => {
	it('narrows a valid party and rejects an invalid one', () => {
		expect(isSafeParty(fullDirect, VOCABULARY)).toBe(true);
		expect(isSafeParty({ ...fullDirect, status: 'nope' }, VOCABULARY)).toBe(false);
	});
});
