import type { Vocabulary } from '../../../lib/common/safe/vocabulary';
import type { ReqDetermination } from '../../../lib/analysis/tax-grid-input-types';
import type { ObjectRecord } from '../../../lib/object/object-types';
import type { TransactionTypeSchema } from '../../../lib/transaction-type/transaction-type-types';

const labels = { nl: '', fr: '', en: '' };

/** A car object whose record carries one of each property-domain kind, for property validation. */
export const CAR: ObjectRecord = {
	value: 'car',
	label: labels,
	description: labels,
	categories: ['vehicle'],
	transaction_types: ['delivery'],
	properties: [
		[
			{
				name: 'engine_power_w',
				domain: { kind: 'int', min: 0, max: 1000000 },
				description: labels
			},
			{
				name: 'fuel',
				domain: { kind: 'enum', type: 'fuel_type', values: ['diesel', 'petrol'] },
				description: labels
			},
			{ name: 'origin', domain: { kind: 'country' }, description: labels },
			{ name: 'leased', domain: { kind: 'boolean' }, description: labels }
		]
	]
};

export const TX_SCHEMAS: TransactionTypeSchema[] = [
	{
		kind: 'delivery',
		takes_place: true,
		takes_from_to: false,
		place_optional: false,
		for_resale: true,
		reasons: []
	},
	{
		kind: 'delivery_transport',
		takes_place: false,
		takes_from_to: true,
		place_optional: false,
		for_resale: false,
		reasons: []
	},
	{
		kind: 'service',
		takes_place: false,
		takes_from_to: false,
		place_optional: false,
		for_resale: false,
		reasons: []
	},
	{
		kind: 'out_of_scope',
		takes_place: false,
		takes_from_to: false,
		place_optional: false,
		for_resale: false,
		reasons: [{ reason: 'private_expense', article: null }]
	}
];

/** A minimal but complete vocabulary the `safe` factories can validate against. */
export const VOCABULARY: Vocabulary = {
	countries: ['belgium', 'france'],
	partyStatuses: ['company', 'individual'],
	filings: ['monthly', 'quarterly'],
	regimes: ['none', 'franchise'],
	ics: ['ic_supplier'],
	standings: ['active', 'bankrupt'],
	intervatCodes: ['AM', 'BK'],
	qualifications: ['exporter'],
	energyStatuses: ['solar'],
	deductionKinds: [
		{ kind: 'none', proportion: null },
		{ kind: 'full', proportion: null },
		{ kind: 'mixed', proportion: null },
		{ kind: 'partial', proportion: { min: 1, max: 99 } }
	],
	roles: ['supplier', 'receiver'],
	documentKinds: ['invoice', 'credit_note'],
	transportBy: ['by_seller', 'by_buyer'],
	transactionTypes: TX_SCHEMAS,
	outOfScopeReasons: ['private_expense'],
	objects: [CAR]
};

/** A fresh, fully-valid request against {@link VOCABULARY} on every call. */
export function validRequest(): ReqDetermination {
	return {
		mode: 'vies',
		transaction: {
			taxable_date: '2026-01-01',
			taxable_amount: 100,
			vat_amount: 21,
			supplier: { vat_id: 'BE0123', status: 'company', seat: 'belgium' },
			receiver: { vat_id: 'FR0456', status: 'company', seat: 'france' },
			declarant: 'supplier',
			object: { type: 'car', properties: [{ type: 'origin', value: 'belgium' }] },
			operation: { kind: 'delivery', place: 'belgium', for_resale: false },
			document_kind: 'invoice',
			private_use: 10,
			transport: { by: 'by_seller', proof_of_transport: true }
		}
	};
}
