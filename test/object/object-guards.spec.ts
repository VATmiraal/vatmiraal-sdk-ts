import { describe, it, expect } from 'vitest';
import {
	isObjectRecord,
	isObjectRecordArray,
	isPropertyDomain,
	isPropertySpec,
	isPropertySpecArray
} from '../../lib/object/object-guards';

const labels = { nl: 'n', fr: 'f', en: 'e' };
const spec = { name: 'power', domain: { kind: 'int', min: 0, max: 10 }, description: labels };
const record = {
	value: 'car',
	label: labels,
	description: labels,
	categories: ['vehicle'],
	transaction_types: ['delivery'],
	properties: [[spec]]
};

describe(isPropertyDomain.name, () => {
	it('accepts each domain kind', () => {
		expect(isPropertyDomain({ kind: 'int' })).toBe(true);
		expect(isPropertyDomain({ kind: 'int', min: 0, max: 10 })).toBe(true);
		expect(isPropertyDomain({ kind: 'boolean' })).toBe(true);
		expect(isPropertyDomain({ kind: 'country' })).toBe(true);
		expect(isPropertyDomain({ kind: 'enum', type: 'fuel', values: ['diesel'] })).toBe(true);
	});
	it('rejects non-records, unknown kinds, and malformed fields', () => {
		expect(isPropertyDomain(null)).toBe(false);
		expect(isPropertyDomain({ kind: 'nope' })).toBe(false);
		expect(isPropertyDomain({ kind: 'int', min: 'x' })).toBe(false);
		expect(isPropertyDomain({ kind: 'int', max: 'x' })).toBe(false);
		expect(isPropertyDomain({ kind: 'enum', type: 1, values: ['a'] })).toBe(false);
		expect(isPropertyDomain({ kind: 'enum', type: 'fuel', values: 'x' })).toBe(false);
	});
});

describe(isPropertySpec.name, () => {
	it('accepts a well-formed spec', () => {
		expect(isPropertySpec(spec)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isPropertySpec(null)).toBe(false);
		expect(isPropertySpec({ ...spec, name: 1 })).toBe(false);
		expect(isPropertySpec({ ...spec, domain: { kind: 'nope' } })).toBe(false);
		expect(isPropertySpec({ ...spec, description: { nl: 'n' } })).toBe(false);
	});
});

describe(isPropertySpecArray.name, () => {
	it('accepts an array of specs and rejects a bad element', () => {
		expect(isPropertySpecArray([spec])).toBe(true);
		expect(isPropertySpecArray([spec, {}])).toBe(false);
		expect(isPropertySpecArray('nope')).toBe(false);
	});
});

describe(isObjectRecord.name, () => {
	it('accepts a well-formed record', () => {
		expect(isObjectRecord(record)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isObjectRecord(null)).toBe(false);
		expect(isObjectRecord({ ...record, value: 1 })).toBe(false);
		expect(isObjectRecord({ ...record, label: { nl: 'n' } })).toBe(false);
		expect(isObjectRecord({ ...record, description: { nl: 'n' } })).toBe(false);
		expect(isObjectRecord({ ...record, categories: [1] })).toBe(false);
		expect(isObjectRecord({ ...record, transaction_types: [1] })).toBe(false);
		expect(isObjectRecord({ ...record, properties: [1] })).toBe(false);
		expect(isObjectRecord({ ...record, properties: [[{}]] })).toBe(false);
	});
});

describe(isObjectRecordArray.name, () => {
	it('accepts an array of records and rejects a bad element', () => {
		expect(isObjectRecordArray([record])).toBe(true);
		expect(isObjectRecordArray([record, {}])).toBe(false);
		expect(isObjectRecordArray('nope')).toBe(false);
	});
});
