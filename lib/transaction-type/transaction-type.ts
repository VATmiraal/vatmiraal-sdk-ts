import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import type { TransactionTypeSchema } from './transaction-type-types';
import { isTransactionTypeSchema, isTransactionTypeSchemaArray } from './transaction-type-guards';

/** Fetch every transaction type with its input schema. */
export function fetchTransactionTypes(client: Client): SafePromise<TransactionTypeSchema[], Error> {
	return requestJson(client, '/transaction-type', isTransactionTypeSchemaArray);
}

/** Fetch a single transaction type's input schema by its kind. */
export function fetchTransactionType(
	client: Client,
	value: string
): SafePromise<TransactionTypeSchema, Error> {
	return requestJson(
		client,
		`/transaction-type/${encodeURIComponent(value)}`,
		isTransactionTypeSchema
	);
}
