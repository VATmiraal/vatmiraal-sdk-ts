import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { clientTransaction, isSafeClientTransaction } from '../../../lib/common/safe/transaction';
import { validRequest, VOCABULARY } from './fixtures';

const tx = () => validRequest().transaction;

describe(clientTransaction.name, () => {
	it('accepts a full valid transaction', () => {
		expect(isError(clientTransaction(tx(), VOCABULARY))).toBe(false);
	});
	it('accepts a minimal transaction', () => {
		expect(
			isError(
				clientTransaction(
					{ supplier: { vat_id: '' }, receiver: { vat_id: '' }, object: { properties: [] } },
					VOCABULARY
				)
			)
		).toBe(false);
	});
	it('rejects each malformed field', () => {
		expect(isError(clientTransaction({ ...tx(), taxable_date: 'x' }, VOCABULARY))).toBe(true);
		expect(isError(clientTransaction({ ...tx(), taxable_amount: -1 }, VOCABULARY))).toBe(true);
		expect(isError(clientTransaction({ ...tx(), vat_amount: -1 }, VOCABULARY))).toBe(true);
		expect(isError(clientTransaction({ ...tx(), declarant: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(clientTransaction({ ...tx(), document_kind: 'nope' }, VOCABULARY))).toBe(true);
		expect(isError(clientTransaction({ ...tx(), private_use: 150 }, VOCABULARY))).toBe(true);
		expect(
			isError(clientTransaction({ ...tx(), supplier: { vat_id: '', status: 'nope' } }, VOCABULARY))
		).toBe(true);
		expect(
			isError(clientTransaction({ ...tx(), object: { type: 'nope', properties: [] } }, VOCABULARY))
		).toBe(true);
		expect(isError(clientTransaction({ ...tx(), operation: { kind: 'nope' } }, VOCABULARY))).toBe(
			true
		);
		expect(isError(clientTransaction({ ...tx(), transport: { by: 'nope' } }, VOCABULARY))).toBe(
			true
		);
	});
	it('rejects a from/to kind with no transport block', () => {
		const t = tx();
		t.operation = { kind: 'delivery_transport', from: 'belgium', to: 'france' };
		delete t.transport;
		expect(isError(clientTransaction(t, VOCABULARY))).toBe(true);
	});
	it('accepts a from/to kind whose transport omits the carrier', () => {
		expect(
			isError(
				clientTransaction(
					{
						...tx(),
						operation: { kind: 'delivery_transport', from: 'belgium', to: 'france' },
						transport: { proof_of_transport: true }
					},
					VOCABULARY
				)
			)
		).toBe(false);
	});
	it('accepts a place-kind with no transport block', () => {
		const t = tx();
		t.operation = { kind: 'delivery', place: 'belgium' };
		delete t.transport;
		expect(isError(clientTransaction(t, VOCABULARY))).toBe(false);
	});
});

describe(isSafeClientTransaction.name, () => {
	it('narrows a valid transaction and rejects an invalid one', () => {
		expect(isSafeClientTransaction(tx(), VOCABULARY)).toBe(true);
		expect(isSafeClientTransaction({ ...tx(), taxable_date: 'x' }, VOCABULARY)).toBe(false);
	});
});
