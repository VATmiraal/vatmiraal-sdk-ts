import type { Labels, Reference } from '../common/reference-types';
import type { TransactionType } from '../common/domain-types';

/** A VAT-return box posting with its grid number and amount. */
export interface Grid {
	grid: string;
	amount: number;
}

/** Where the operation is located and the articles that fix it. */
export interface PlaceOfSupply {
	zone: string;
	references: Reference[];
	labels: Labels;
}

/** Who owes the VAT and the articles that fix it. */
export interface Debtor {
	party: string;
	references: Reference[];
	labels: Labels;
}

/** The receiver's input-VAT deduction percentage and its basis. */
export interface Deductibility {
	proportion: number;
	references: Reference[];
	labels: Labels;
}

/** A failed exemption condition with its message. */
export interface DenialCondition {
	code: string;
	labels: Labels;
}

/** An exemption route that failed and the conditions that blocked it. */
export interface Denial {
	route: string;
	conditions: DenialCondition[];
}

/** The exemption status, the articles behind it, and any near-miss denials. */
export interface Exemption {
	status: string;
	references: Reference[];
	denials: Denial[];
	labels: Labels;
}

/** The basis of the rate: the standard rate, or a KB nr. 20 entry when its fields are present. */
export interface RateReference {
	kind: string;
	table?: string;
	rubric?: string;
	subrubric?: string;
	description?: string;
}

/** The VAT rate percentage and its reference; `reference` is null for the standard rate. */
export interface Rate {
	percentage: number;
	reference: RateReference | null;
	labels: Labels;
}

/** The import-VAT regime and the articles behind it. */
export interface ImportTreatment {
	treatment: string;
	references: Reference[];
	labels: Labels;
}

/** The seven legal grounds behind a determination. */
export interface Justification {
	place_of_supply: PlaceOfSupply;
	debtor: Debtor;
	deductibility: Deductibility;
	exemption: Exemption;
	rate: Rate;
	private_use_amount: number;
	import_treatment: ImportTreatment;
}

/** An extra filing duty the operation triggers; `zone` is set only for `register_in`. */
export interface Obligation {
	type: string;
	zone?: string;
	reference: Reference;
	labels: Labels;
}

/** A declared transaction kind: its operation-kind tag and territory-zone arguments. */
export interface TransactionKind {
	tag: TransactionType;
	arguments: string[];
}

/** A rejected determination, discriminated by `kind`. */
export type DeterminationError =
	| { kind: 'party_inconsistency'; party: string; rule: string; labels: Labels }
	| { kind: 'vat_mismatch'; charged: number; expected: number; cause: string; labels: Labels }
	| { kind: 'transport_mismatch'; labels: Labels }
	| { kind: 'private_use_out_of_scope'; labels: Labels }
	| { kind: 'private_use_on_capped_deduction'; labels: Labels }
	| { kind: 'unknown_country'; party: string; country: string; labels: Labels }
	| { kind: 'invalid_vat_id'; party: string; labels: Labels }
	| { kind: 'unexpected_intervat_property'; party: string; property: string; labels: Labels }
	| {
			kind: 'place_incoherent';
			alias: string;
			transaction_kind: TransactionKind;
			context?: string[];
			labels: Labels;
	  }
	| { kind: 'missing_input'; input: string; reference: Reference; labels: Labels };

/** A successful determination outcome and the values its freed variables took. */
export interface DeterminedSolution {
	variables: Record<string, unknown>;
	outcome: 'determined';
	grids: Grid[];
	justification: Justification;
	obligations: Obligation[];
}

/** A rejected determination outcome; `justification` is present only for a `vat_mismatch`. */
export interface InvalidSolution {
	variables: Record<string, unknown>;
	outcome: 'invalid';
	error: DeterminationError;
	justification?: Justification;
}

/** One determination outcome, discriminated by `outcome`. */
export type Solution = DeterminedSolution | InvalidSolution;

/** The terminal line emitted when the determination's time budget cut the stream off. */
export interface Truncation {
	truncated: true;
}

export interface StreamError {
	error: string;
}
