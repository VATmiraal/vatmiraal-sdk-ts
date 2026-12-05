import type { Country, PartyStatus, TransportBy } from '../common/domain-types';
import type { Metadata } from '../common/metadata-types';
import type { InferenceResult } from '../inference/inference-types';

/** The extraction path requested of the parser; `auto`/`vision-auto` resolve to a concrete one. */
export const INVOICE_MODES = [
	'auto',
	'bbox-text',
	'vision',
	'vision-transcribe',
	'vision-auto'
] as const;
export type InvoiceMode = (typeof INVOICE_MODES)[number];

/** The concrete path the parser took to turn the PDF into model input. */
export const EXTRACTION_MODES = ['bbox-text', 'vision', 'vision-transcribe'] as const;
export type ExtractionMode = (typeof EXTRACTION_MODES)[number];

/** What a printed billed line is: a supply, or a prepayment/discount adjustment. */
export type LineKind = 'supply' | 'prepayment' | 'discount';

/** A billed good/service line, as printed; its `amount` is the taxable base (positive). */
export interface SupplyLine {
	kind: 'supply';
	description: string;
	amount: number;
	vat_rate: number | null;
	quantity: number | null;
	unit_price: number | null;
	chargeability_date: string | null;
	metadata: Metadata;
}

/** A prepayment or discount line (negative amount); it carries no quantity or unit price. */
export interface AdjustmentLine {
	kind: 'prepayment' | 'discount';
	description: string;
	amount: number;
	vat_rate: number | null;
	metadata: Metadata;
}

/** One printed line: exactly one variant, selected by its `kind`. */
export type LineItem = SupplyLine | AdjustmentLine;

/** The cross-border movement stated for a transaction. */
export interface InvoiceTransport {
	from: Country | null;
	to: Country | null;
	by: TransportBy | null;
}

/** One consistency check run over the extracted invoice. */
export interface Check {
	name: string;
	passed: boolean;
	detail: string;
	fields: string[];
}

/** The deterministic checklist outcome. */
export interface Validation {
	passed: boolean;
	checks: Check[];
}

/** How the reading was produced. */
export interface ExtractionInfo {
	mode: ExtractionMode;
	text_layer_present: boolean;
	escalated_from: ExtractionMode | null;
	page_count: number;
}

/** Run-level metadata: how the invoice was read and whether it is self-consistent. */
export interface InvoiceMetadata {
	extraction: ExtractionInfo;
	validation: Validation;
}

/** A supplier or receiver read off the invoice. */
export interface InvoiceParty {
	type: PartyStatus | null;
	vat_number: string;
	country: Country | null;
	metadata: Metadata;
}

/** One billed line's VAT facts, in EUR, keyed by id (e.g. `t1`) in {@link VatData}. */
export interface Transaction {
	object: InferenceResult;
	taxable_point: string | null;
	taxable_amount: number;
	vat_amount: number;
	transport: InvoiceTransport | null;
	metadata: Metadata;
}

/** The parties and the per-line transactions, keyed by id. */
export interface VatData {
	supplier: InvoiceParty;
	receiver: InvoiceParty;
	transactions: Record<string, Transaction>;
}

/** What the invoice states about itself, outside the VAT facts. */
export interface Document {
	invoice_number: string | null;
	vendor_name: string;
	supplier_address: string;
	receiver_address: string;
	issue_date: string | null;
	due_date: string | null;
	currency: string | null;
	subtotal: number;
	total: number;
	line_items: Record<string, LineItem[]>;
	extra: Record<string, string>;
	metadata: Metadata;
}

/** The facts read off an invoice, grouped by what consumes them. */
export interface ExtractedInvoice {
	vat_data: VatData;
	document: Document;
	metadata: InvoiceMetadata;
}

/**
 * The status-discriminated result of parsing an invoice. `valid` flattens the
 * {@link ExtractedInvoice} alongside the status; `validation_failed` carries the failed
 * checks and the data read despite them.
 */
export type ParseInvoiceResponse =
	| ({ status: 'valid' } & ExtractedInvoice)
	| {
			status: 'validation_failed';
			error: { kind: string; checks: Check[] };
			data: ExtractedInvoice;
	  };

/** Options for {@link parseInvoice} and {@link submitInvoiceJob}. */
export interface ParseInvoiceOptions {
	/** The extraction path; defaults to `auto` server-side when omitted. */
	mode?: InvoiceMode;
}

/** Options for {@link parseInvoiceAsync}: the submit options plus poll timing. */
export interface ParseInvoiceAsyncOptions extends ParseInvoiceOptions {
	/** Override the poll interval; defaults to the server's `Retry-After`, else 2000ms. */
	pollIntervalMs?: number;
	/** Give up polling after this many ms in total; defaults to 600000 (10 minutes). */
	maxWaitMs?: number;
}

/** A submitted async invoice job, identified for polling via {@link getInvoiceJob}. */
export interface InvoiceJob {
	job_id: string;
}

/** The state of an async invoice job: still running, or the terminal reading. */
export type InvoiceJobResult = { status: 'pending'; retryAfterMs?: number } | ParseInvoiceResponse;
