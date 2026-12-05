import type { Country, IntervatCode } from '../common/domain-types';
import type { DirectParty } from './tax-grid-input-types';

/** The Intervat scheme record resolved for a VAT id. */
export interface Intervat {
	code: IntervatCode;
	company_name: string;
	/** The day the record was captured, as `YYYY-MM-DD`. */
	captured_at: string;
}

/** The registered office resolved for a VAT id from the KBO. */
export interface KboResult {
	country: Country;
	address: string;
	/** The day the record was captured, as `YYYY-MM-DD`. */
	captured_at: string;
}

/** What a registry lookup resolved for one party: the sources consulted and the resolved party. */
export interface RegistrySource {
	vat_id: string;
	intervat?: Intervat;
	kbo?: KboResult;
	party: DirectParty;
}

/** The registry resolution reported for a transaction's parties, each present only when resolved. */
export interface RegistryMetadata {
	supplier?: RegistrySource;
	receiver?: RegistrySource;
}

/**
 * The leading line of a determination or audit stream, emitted when a party was registry-resolved.
 * Distinguished from a solution by its top-level `metadata` key.
 */
export interface RegistryMetadataLine {
	metadata: RegistryMetadata;
}
