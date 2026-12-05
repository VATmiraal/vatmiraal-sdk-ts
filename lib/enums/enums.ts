import type { SafePromise } from 'result-interface';
import type { Client } from '../client/types';
import { requestJson } from '../client/json';
import { isStringArray } from '../common/guards';
import type { DeductionKindShape } from './enums-types';
import { isDeductionKindShapeArray } from './enums-guards';
import type {
	DocumentKind,
	EnergyStatus,
	Filing,
	Ic,
	IntervatCode,
	PartyStatus,
	Qualification,
	Regime,
	Role,
	Standing,
	TransportBy
} from '../common/domain-types';

/** Fetch the legal natures a party can have. */
export function fetchPartyStatuses(client: Client): SafePromise<PartyStatus[], Error> {
	return requestJson(client, '/party-status', isStringArray);
}

/** Fetch the means of transport an object can move by. */
export function fetchTransportBy(client: Client): SafePromise<TransportBy[], Error> {
	return requestJson(client, '/transport-by', isStringArray);
}

/** Fetch the roles a party can declare the transaction under. */
export function fetchRoles(client: Client): SafePromise<Role[], Error> {
	return requestJson(client, '/role', isStringArray);
}

/** Fetch the document kinds a transaction can be recorded on. */
export function fetchDocumentKinds(client: Client): SafePromise<DocumentKind[], Error> {
	return requestJson(client, '/document-kind', isStringArray);
}

/** Fetch the VAT filing frequencies a party can have. */
export function fetchFilings(client: Client): SafePromise<Filing[], Error> {
	return requestJson(client, '/filing', isStringArray);
}

/** Fetch the special VAT regimes a party can be under. */
export function fetchRegimes(client: Client): SafePromise<Regime[], Error> {
	return requestJson(client, '/regime', isStringArray);
}

/** Fetch the standings a party can have. */
export function fetchStandings(client: Client): SafePromise<Standing[], Error> {
	return requestJson(client, '/standing', isStringArray);
}

/** Fetch the intra-community status flags a party can carry. */
export function fetchIcs(client: Client): SafePromise<Ic[], Error> {
	return requestJson(client, '/ic', isStringArray);
}

/** Fetch the energy statuses an object can have. */
export function fetchEnergyStatuses(client: Client): SafePromise<EnergyStatus[], Error> {
	return requestJson(client, '/energy-status', isStringArray);
}

/** Fetch the qualifications an object can have. */
export function fetchQualifications(client: Client): SafePromise<Qualification[], Error> {
	return requestJson(client, '/qualification', isStringArray);
}

/** Fetch the deduction kinds and, for the partial kind, the proportion range it accepts. */
export function fetchDeductionKinds(client: Client): SafePromise<DeductionKindShape[], Error> {
	return requestJson(client, '/deduction', isDeductionKindShapeArray);
}

/** Fetch the Intervat codes a party can be filed under. */
export function fetchIntervatCodes(client: Client): SafePromise<IntervatCode[], Error> {
	return requestJson(client, '/intervat-code', isStringArray);
}
