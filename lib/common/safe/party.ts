import { error, result, type Result } from 'result-interface';
import type { ClientParty, PartyExtras } from '../../analysis/tax-grid-input-types';
import { REGISTRY_FROMS } from '../../analysis/tax-grid-input-types';
import type { Vocabulary } from './vocabulary';
import type { ValidationError } from './errors';
import { asSafe, type DeepReadonly, type Safe } from './safe';
import { mustBeEachOneOf, mustBeOneOf } from './check';
import { validateDeduction } from './deduction';
import { scoped } from './path';

/** Validate a party against the vocabulary; returns the validated party or the failures. */
export function party(
	input: ClientParty,
	vocabulary: Vocabulary
): Result<Safe<ClientParty>, ValidationError[]> {
	const errors: ValidationError[] = [];
	validateParty(input, vocabulary, '', errors);
	return errors.length > 0 ? error(errors) : result(asSafe(input));
}

/** A boolean-guard form of {@link party}; narrows `input` to `Safe<ClientParty>` when valid. */
export function isSafeParty(
	input: DeepReadonly<ClientParty>,
	vocabulary: Vocabulary
): input is Safe<ClientParty> {
	const errors: ValidationError[] = [];
	validateParty(input, vocabulary, '', errors);
	return errors.length === 0;
}

/** Append the failures of the extras every party shares to `errors` under `path`. */
function validatePartyExtras(
	input: DeepReadonly<PartyExtras>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	const country = 'a known country';
	if (input.seat !== undefined) {
		mustBeOneOf(input.seat, at('seat'), vocabulary.countries, country, errors);
	}
	if (input.domicile !== undefined) {
		mustBeOneOf(input.domicile, at('domicile'), vocabulary.countries, country, errors);
	}
	if (input.residence !== undefined) {
		mustBeOneOf(input.residence, at('residence'), vocabulary.countries, country, errors);
	}
	if (input.fix_establishments !== undefined) {
		mustBeEachOneOf(
			input.fix_establishments,
			at('fix_establishments'),
			vocabulary.countries,
			country,
			errors
		);
	}
	if (input.qualifications !== undefined) {
		mustBeEachOneOf(
			input.qualifications,
			at('qualifications'),
			vocabulary.qualifications,
			'a known qualification',
			errors
		);
	}
	if (input.energies !== undefined) {
		mustBeEachOneOf(
			input.energies,
			at('energies'),
			vocabulary.energyStatuses,
			'a known energy status',
			errors
		);
	}
	if (input.deduction !== undefined) {
		validateDeduction(input.deduction, vocabulary, at('deduction'), errors);
	}
}

/** Append a party's failures to `errors` under `path`, dispatching on its shape. */
export function validateParty(
	input: DeepReadonly<ClientParty>,
	vocabulary: Vocabulary,
	path: string,
	errors: ValidationError[]
): void {
	const at = scoped(path);
	if ('from_registry' in input) {
		mustBeOneOf(
			input.from_registry,
			at('from_registry'),
			REGISTRY_FROMS,
			"'intervat', 'kbo', or 'both'",
			errors
		);
		if (input.vat_id === '') {
			errors.push({ path: at('vat_id'), message: 'a registry party requires a vat_id' });
		}
	} else if ('code' in input) {
		mustBeOneOf(input.code, at('code'), vocabulary.intervatCodes, 'a known intervat code', errors);
	} else {
		if (input.status !== undefined) {
			mustBeOneOf(
				input.status,
				at('status'),
				vocabulary.partyStatuses,
				'a known party status',
				errors
			);
		}
		if (input.filing !== undefined) {
			mustBeOneOf(input.filing, at('filing'), vocabulary.filings, 'a known filing', errors);
		}
		if (input.regime !== undefined) {
			mustBeOneOf(input.regime, at('regime'), vocabulary.regimes, 'a known regime', errors);
		}
		if (input.ics !== undefined) {
			mustBeEachOneOf(
				input.ics,
				at('ics'),
				vocabulary.ics,
				'a known intra-community status',
				errors
			);
		}
		if (input.standing !== undefined) {
			mustBeOneOf(input.standing, at('standing'), vocabulary.standings, 'a known standing', errors);
		}
	}
	validatePartyExtras(input, vocabulary, path, errors);
}
