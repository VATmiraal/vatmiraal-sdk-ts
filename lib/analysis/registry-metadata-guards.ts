import { isRecord } from '../common/guards';
import type {
	Intervat,
	KboResult,
	RegistryMetadata,
	RegistryMetadataLine,
	RegistrySource
} from './registry-metadata-types';

function isIntervat(value: unknown): value is Intervat {
	return (
		isRecord(value) &&
		typeof value.code === 'string' &&
		typeof value.company_name === 'string' &&
		typeof value.captured_at === 'string'
	);
}

function isKboResult(value: unknown): value is KboResult {
	return (
		isRecord(value) &&
		typeof value.country === 'string' &&
		typeof value.address === 'string' &&
		typeof value.captured_at === 'string'
	);
}

function isRegistrySource(value: unknown): value is RegistrySource {
	return (
		isRecord(value) &&
		typeof value.vat_id === 'string' &&
		(value.intervat === undefined || isIntervat(value.intervat)) &&
		(value.kbo === undefined || isKboResult(value.kbo)) &&
		isRecord(value.party)
	);
}

function isRegistryMetadata(value: unknown): value is RegistryMetadata {
	return (
		isRecord(value) &&
		(value.supplier === undefined || isRegistrySource(value.supplier)) &&
		(value.receiver === undefined || isRegistrySource(value.receiver))
	);
}

/** True when `value` is a {@link RegistryMetadataLine} (a stream line carrying `metadata`). */
export function isRegistryMetadataLine(value: unknown): value is RegistryMetadataLine {
	return isRecord(value) && isRegistryMetadata(value.metadata);
}
