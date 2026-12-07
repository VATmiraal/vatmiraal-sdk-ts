import { error, result, type Result } from 'result-interface';
import type { Vocabulary } from '../common/safe/vocabulary';
import type { ValidationError } from '../common/safe/errors';
import { asSafe, type DeepReadonly, type Safe } from '../common/safe/safe';
import { validateGridAudit } from '../audit/safe';
import type { ReqIcAcquisitionAudit } from './ic-acquisition-audit-types';

/** Validate an IC-acquisition audit request against the vocabulary; returns it or the failures. */
export function icAcquisitionAudit(
	input: ReqIcAcquisitionAudit,
	vocabulary: Vocabulary
): Result<Safe<ReqIcAcquisitionAudit>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateGridAudit(input, vocabulary, errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link icAcquisitionAudit}; narrows `input` when valid. */
export function isSafeIcAcquisitionAudit(
	input: DeepReadonly<ReqIcAcquisitionAudit>,
	vocabulary: Vocabulary
): input is Safe<ReqIcAcquisitionAudit> {
	const errors: ValidationError[] = [];
	validateGridAudit(input, vocabulary, errors);
	return errors.length === 0;
}
