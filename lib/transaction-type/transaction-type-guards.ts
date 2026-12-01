import { isRecord, isReference } from '../common/guards';
import type { OutOfScopeReasonSpec, TransactionTypeSchema } from './transaction-type-types';

export function isOutOfScopeReasonSpec(value: unknown): value is OutOfScopeReasonSpec {
	return (
		isRecord(value) &&
		typeof value.reason === 'string' &&
		(value.article === null || isReference(value.article))
	);
}

export function isTransactionTypeSchema(value: unknown): value is TransactionTypeSchema {
	return (
		isRecord(value) &&
		typeof value.kind === 'string' &&
		typeof value.takes_place === 'boolean' &&
		typeof value.takes_from_to === 'boolean' &&
		typeof value.place_optional === 'boolean' &&
		typeof value.for_resale === 'boolean' &&
		Array.isArray(value.reasons) &&
		value.reasons.every(isOutOfScopeReasonSpec)
	);
}

export function isTransactionTypeSchemaArray(value: unknown): value is TransactionTypeSchema[] {
	return Array.isArray(value) && value.every(isTransactionTypeSchema);
}
