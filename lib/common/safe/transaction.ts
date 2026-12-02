import { error, result, type Result } from 'result-interface';
import type { ClientTransaction } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeDate, mustBeIntInRange, mustBeNonNegative, mustBeOneOf } from './check';
import { validateParty } from './party';
import { validateClientObject } from './object';
import { validateOperation } from './operation';
import { validateTransport } from './transport';
import { scoped } from './path';

/** Validate a transaction against the vocabulary; returns the validated transaction or the failures. */
export function clientTransaction(
	input: ClientTransaction,
	vocabulary: Vocabulary
): Result<Safe<ClientTransaction>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateClientTransaction(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link clientTransaction}; narrows `input` when valid. */
export function isSafeClientTransaction(
	input: DeepReadonly<ClientTransaction>,
	vocabulary: Vocabulary
): input is Safe<ClientTransaction> {
	const errors: ValidationError[] = [];
	validateClientTransaction(input, vocabulary, '', errors);
	return errors.length === 0;
}

/** Append a transaction's failures to `errors` under `path` (used when nested in a request). */
export function validateClientTransaction(
	input: DeepReadonly<ClientTransaction>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	if (input.taxable_date !== undefined) {
		mustBeDate(input.taxable_date, at('taxable_date'), errors);
	}
	if (input.taxable_amount !== undefined) {
		mustBeNonNegative(input.taxable_amount, at('taxable_amount'), errors);
	}
	if (input.vat_amount !== undefined) {
		mustBeNonNegative(input.vat_amount, at('vat_amount'), errors);
	}
	validateParty(input.supplier, vocabulary, at('supplier'), errors);
	validateParty(input.receiver, vocabulary, at('receiver'), errors);
	if (input.declarant !== undefined) {
		mustBeOneOf(input.declarant, at('declarant'), vocabulary.roles, 'a known role', errors);
	}
	validateClientObject(input.object, vocabulary, at('object'), errors);
	if (input.operation !== undefined) {
		const op = input.operation;
		validateOperation(op, vocabulary, at('operation'), errors);
		const schema = vocabulary.transactionTypes.find((kind) => kind.kind === op.kind);
		if (schema?.takes_from_to === true && input.transport === undefined) {
			errors.push({
				path: at('transport'),
				message: `operation '${op.kind}' requires a transport block`
			});
		}
	}
	if (input.document_kind !== undefined) {
		mustBeOneOf(
			input.document_kind,
			at('document_kind'),
			vocabulary.documentKinds,
			'a known document kind',
			errors
		);
	}
	if (input.private_use !== undefined) {
		mustBeIntInRange(input.private_use, at('private_use'), 0, 100, errors);
	}
	if (input.transport !== undefined) {
		validateTransport(input.transport, vocabulary, at('transport'), errors);
	}
}
