import { describe, it, expect } from 'vitest';
import {
	isOutOfScopeReasonSpec,
	isTransactionTypeSchema,
	isTransactionTypeSchemaArray
} from '../../lib/transaction-type/transaction-type-guards';

const reference = {
	article: '28',
	paragraph: '1',
	section: 'n/a',
	subsection: 'n/a',
	book: 'wbtw',
	note: 'none'
};
const reasonSpec = { reason: 'cash_discount', article: reference };
const schema = {
	kind: 'out_of_scope',
	takes_place: false,
	takes_from_to: false,
	place_optional: false,
	for_resale: false,
	reasons: [reasonSpec, { reason: 'private_expense', article: null }]
};

describe(isOutOfScopeReasonSpec.name, () => {
	it('accepts a structured article or a null article', () => {
		expect(isOutOfScopeReasonSpec(reasonSpec)).toBe(true);
		expect(isOutOfScopeReasonSpec({ reason: 'private_expense', article: null })).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isOutOfScopeReasonSpec(null)).toBe(false);
		expect(isOutOfScopeReasonSpec({ ...reasonSpec, reason: 1 })).toBe(false);
		expect(isOutOfScopeReasonSpec({ ...reasonSpec, article: {} })).toBe(false);
	});
});

describe(isTransactionTypeSchema.name, () => {
	it('accepts a well-formed schema', () => {
		expect(isTransactionTypeSchema(schema)).toBe(true);
	});
	it('rejects non-records and each malformed field', () => {
		expect(isTransactionTypeSchema(null)).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, kind: 1 })).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, takes_place: 'no' })).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, takes_from_to: 'no' })).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, place_optional: 'no' })).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, for_resale: 'no' })).toBe(false);
		expect(isTransactionTypeSchema({ ...schema, reasons: [1] })).toBe(false);
	});
});

describe(isTransactionTypeSchemaArray.name, () => {
	it('accepts an array of schemas and rejects a bad element', () => {
		expect(isTransactionTypeSchemaArray([schema])).toBe(true);
		expect(isTransactionTypeSchemaArray([schema, {}])).toBe(false);
		expect(isTransactionTypeSchemaArray('nope')).toBe(false);
	});
});
