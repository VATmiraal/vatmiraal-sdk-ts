import { error, result, type Result } from 'result-interface';
import type { Vocabulary } from '../common/safe/vocabulary';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { mustBeOneOf } from '../common/safe/check';
import { validateClientTransaction } from '../common/safe/transaction';
import { scoped } from '../common/safe/path';
import { DETERMINATION_MODES } from '../analysis/tax-grid-input-types';
import type { ReqGridAudit } from './audit-types';

/** Append an audit request's failures to `errors`. */
export function validateGridAudit(
	input: DeepReadonly<ReqGridAudit>,
	vocabulary: Vocabulary,
	errors: ValidationError[]
): void {
	const at = scoped('');
	if (input.mode !== undefined) {
		mustBeOneOf(input.mode, at('mode'), DETERMINATION_MODES, "'template' or 'vies'", errors);
	}
	validateClientTransaction(input.transaction, vocabulary, at('transaction'), errors);
	input.grids.forEach((grid, i) => {
		const gridAt = scoped(`grids[${i}]`);
		if (grid.grid === '') {
			errors.push({ path: gridAt('grid'), message: 'must be a non-empty grid number' });
		}
		if (!Number.isFinite(grid.amount)) {
			errors.push({ path: gridAt('amount'), message: 'must be a finite amount' });
		}
	});
}

/** Validate an audit request against the vocabulary; returns the validated request or the failures. */
export function gridAudit(
	input: ReqGridAudit,
	vocabulary: Vocabulary
): Result<Safe<ReqGridAudit>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateGridAudit(input, vocabulary, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link gridAudit}; narrows `input` when valid. */
export function isSafeGridAudit(
	input: DeepReadonly<ReqGridAudit>,
	vocabulary: Vocabulary
): input is Safe<ReqGridAudit> {
	const errors: ValidationError[] = [];
	validateGridAudit(input, vocabulary, errors);
	return errors.length === 0;
}
