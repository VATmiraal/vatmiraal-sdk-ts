/**
 * The VATmiraal enums shared across the client's modules.
 *
 * The API dictates which values each of these vocabularies allows, and that set can change,
 * so they cannot be pinned to string-literal unions at compile time. They are modelled as
 * `string`, and a value can only be confirmed valid at runtime against the vocabulary the API
 * reports (loaded through the schema module). The plain interfaces are typed with these enums
 * but do not themselves enforce the contract; to enforce it, use the validating factories and
 * type guards from the {@link safe} module to check a value, or a whole interface, against the
 * current vocabulary, yielding a {@link Safe} value that is guaranteed to hold only valid vocabulary.
 *
 * @module
 */

/**
 * A country the VAT rules recognise.
 *
 * @example 'belgium'
 */
export type Country = string;

/** An ISO 4217 currency code. */
export type Currency = string;

/**
 * The legal nature of a party to the transaction.
 *
 * @example 'company' // also 'individual', 'non_taxable_legal_entity'
 */
export type PartyStatus = string;

/**
 * The kind of transaction being analysed.
 *
 * @example 'service' // also 'delivery', 'transfer_of_goods', 'ic_acquisition', 'out_of_scope'
 */
export type TransactionType = string;

/**
 * Why a transaction is out of VAT scope, for the `out_of_scope` kind.
 *
 * @example 'private_expense' // also 'cash_discount', 'public_authority', 'transfer_of_going_concern'
 */
export type OutOfScopeReason = string;

/**
 * The category of the good or service being transacted.
 *
 * @example 'general_service'
 */
export type ObjectType = string;

/**
 * Who is responsible for transporting the object.
 *
 * @example 'transport_by_seller' // also 'transport_on_account_of_seller', 'transport_by_buyer', 'transport_on_account_of_buyer'
 */
export type TransportBy = string;

/** Which party files the VAT return. */
export type Role = string;

/** Whether a document is an invoice or a credit note. */
export type DocumentKind = string;

/** A party's VAT filing frequency. */
export type Filing = string;

/** A special VAT regime a party can be under. */
export type Regime = string;

/** A party's VAT standing (active, inactive, bankrupt). */
export type Standing = string;

/** An intra-community status flag a party can carry. */
export type Ic = string;

/** An energy-related status flag a party can carry. */
export type EnergyStatus = string;

/** A qualification a party can hold. */
export type Qualification = string;

/** How a party deducts input VAT (none, full, mixed, partial). */
export type DeductionKind = string;

/** An Intervat scheme code a party can be filed under. */
export type IntervatCode = string;

/** A geographic zone countries are grouped into. */
export type Zone = string;

/** A vehicle regime the car deductability rules recognise. */
export type CarRegime = string;
