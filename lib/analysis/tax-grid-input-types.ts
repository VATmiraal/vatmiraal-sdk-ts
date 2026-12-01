import type {
	Country,
	DeductionKind,
	DocumentKind,
	EnergyStatus,
	Filing,
	Ic,
	IntervatCode,
	ObjectType,
	OutOfScopeReason,
	PartyStatus,
	Qualification,
	Regime,
	Role,
	Standing,
	TransactionType,
	TransportBy
} from '../common/domain-types';

/** How VAT numbers are checked: `template` (format only) or `vies` (official registry). */
export type DeterminationMode = 'template' | 'vies';

/** A party's input-VAT deduction. `proportion` (1-99) is set only when `kind` is `partial`. */
export interface Deduction {
	kind: DeductionKind;
	proportion?: number;
}

/** The party fields an Intervat scheme code does not provide; shared by both party shapes. */
export interface PartyExtras {
	/** The party's VAT number; empty string for a party with none. */
	vat_id: string;
	seat?: Country;
	deduction?: Deduction;
	qualifications?: Qualification[];
	domicile?: Country;
	residence?: Country;
	energies?: EnergyStatus[];
	fix_establishments?: Country[];
}

/** A party given field by field. */
export interface DirectParty extends PartyExtras {
	status?: PartyStatus;
	filing?: Filing;
	regime?: Regime;
	ics?: Ic[];
	vat_unit?: boolean;
	standing?: Standing;
}

/** A party whose status, filing, regime, ICS and standing come from an Intervat scheme code. */
export interface IntervatParty extends PartyExtras {
	code: IntervatCode;
}

/** A party in one of two shapes: field-by-field (direct) or by Intervat code. */
export type ClientParty = DirectParty | IntervatParty;

/** A qualifier of an object: a property name and its single value. */
export interface ObjectProperty {
	type: string;
	value: string | number | boolean;
}

/** The good or service being transacted. */
export interface ClientObject {
	type?: ObjectType;
	properties: ObjectProperty[];
}

/**
 * The transaction kind and the countries it takes. The `out_of_scope` kind carries a `reason` and
 * no countries; every other kind carries its countries (`place`, or `from`/`to`, per the kind's
 * shape) and may be `for_resale`.
 */
export type Operation =
	| { kind: 'out_of_scope'; reason: OutOfScopeReason }
	| {
			kind: TransactionType;
			place?: Country;
			from?: Country;
			to?: Country;
			for_resale?: boolean;
	  };

/** Who moves the object and whether proof of transport is held. */
export interface TransportInfo {
	by?: TransportBy;
	proof_of_transport?: boolean;
}

/** The transaction being evaluated. */
export interface ClientTransaction {
	/** Date the taxable event occurs, as `YYYY-MM-DD`. */
	taxable_date?: string;
	/** Net amount subject to VAT, excluding VAT itself. */
	taxable_amount?: number;
	/** VAT amount charged on the transaction. */
	vat_amount?: number;
	supplier: ClientParty;
	receiver: ClientParty;
	/** Which party files the return. */
	declarant?: Role;
	object: ClientObject;
	operation?: Operation;
	document_kind?: DocumentKind;
	/** Private-use percentage, 0-100. */
	private_use?: number;
	transport?: TransportInfo;
}

/** A determination request. */
export interface ReqDetermination {
	/** Validation mode; defaults to `vies` when omitted. */
	mode?: DeterminationMode;
	/** When set, invalid solutions (audit rejections) are streamed as well. */
	include_invalid?: boolean;
	transaction: ClientTransaction;
}
