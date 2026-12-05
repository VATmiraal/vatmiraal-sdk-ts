import { result, isError, type SafePromise } from 'result-interface';
import type { Client } from '../../client/types';
import type {
	Country,
	DocumentKind,
	EnergyStatus,
	Filing,
	Ic,
	IntervatCode,
	OutOfScopeReason,
	PartyStatus,
	Qualification,
	Regime,
	Role,
	Standing,
	TransportBy
} from '../domain-types';
import type { DeductionKindShape } from '../../enums/enums-types';
import type { ObjectRecord } from '../../object/object-types';
import type { TransactionTypeSchema } from '../../transaction-type/transaction-type-types';
import { fetchCountries } from '../../country/country';
import {
	fetchDeductionKinds,
	fetchDocumentKinds,
	fetchEnergyStatuses,
	fetchFilings,
	fetchIcs,
	fetchIntervatCodes,
	fetchPartyStatuses,
	fetchQualifications,
	fetchRegimes,
	fetchRoles,
	fetchStandings,
	fetchTransportBy
} from '../../enums/enums';
import { fetchObjects } from '../../object/object';
import { fetchTransactionTypes } from '../../transaction-type/transaction-type';

/**
 * The live vocabulary the {@link safe} validators check a request against: each enum's accepted
 * values and the object records used to validate an object's properties. Load it once with
 * {@link fetchVocabulary} and reuse it across validations.
 */
export interface Vocabulary {
	countries: Country[];
	partyStatuses: PartyStatus[];
	filings: Filing[];
	regimes: Regime[];
	ics: Ic[];
	standings: Standing[];
	intervatCodes: IntervatCode[];
	qualifications: Qualification[];
	energyStatuses: EnergyStatus[];
	deductionKinds: DeductionKindShape[];
	roles: Role[];
	documentKinds: DocumentKind[];
	transportBy: TransportBy[];
	transactionTypes: TransactionTypeSchema[];
	outOfScopeReasons: OutOfScopeReason[];
	objects: ObjectRecord[];
}

/** The operation kind the out-of-scope reasons are attached to in the transaction-type schema. */
const OUT_OF_SCOPE = 'out_of_scope';

/**
 * Fetch the full vocabulary used to validate analysis requests, assembling the enum lists, the
 * object records, and the transaction types (with their out-of-scope reasons) in one call. The
 * fetches run in parallel and the first failure is returned.
 */
export async function fetchVocabulary(client: Client): SafePromise<Vocabulary, Error> {
	const [
		countries,
		partyStatuses,
		filings,
		regimes,
		ics,
		standings,
		intervatCodes,
		qualifications,
		energyStatuses,
		deductionKinds,
		roles,
		documentKinds,
		transportBy,
		objects,
		transactionSchemas
	] = await Promise.all([
		fetchCountries(client),
		fetchPartyStatuses(client),
		fetchFilings(client),
		fetchRegimes(client),
		fetchIcs(client),
		fetchStandings(client),
		fetchIntervatCodes(client),
		fetchQualifications(client),
		fetchEnergyStatuses(client),
		fetchDeductionKinds(client),
		fetchRoles(client),
		fetchDocumentKinds(client),
		fetchTransportBy(client),
		fetchObjects(client),
		fetchTransactionTypes(client)
	]);
	if (isError(countries)) return countries;
	if (isError(partyStatuses)) return partyStatuses;
	if (isError(filings)) return filings;
	if (isError(regimes)) return regimes;
	if (isError(ics)) return ics;
	if (isError(standings)) return standings;
	if (isError(intervatCodes)) return intervatCodes;
	if (isError(qualifications)) return qualifications;
	if (isError(energyStatuses)) return energyStatuses;
	if (isError(deductionKinds)) return deductionKinds;
	if (isError(roles)) return roles;
	if (isError(documentKinds)) return documentKinds;
	if (isError(transportBy)) return transportBy;
	if (isError(objects)) return objects;
	if (isError(transactionSchemas)) return transactionSchemas;

	const schemas = transactionSchemas.value;
	const outOfScope = schemas.find((schema) => schema.kind === OUT_OF_SCOPE);
	return result({
		countries: countries.value.map((country) => country.value),
		partyStatuses: partyStatuses.value,
		filings: filings.value,
		regimes: regimes.value,
		ics: ics.value,
		standings: standings.value,
		intervatCodes: intervatCodes.value,
		qualifications: qualifications.value,
		energyStatuses: energyStatuses.value,
		deductionKinds: deductionKinds.value,
		roles: roles.value,
		documentKinds: documentKinds.value,
		transportBy: transportBy.value,
		transactionTypes: schemas,
		outOfScopeReasons: outOfScope ? outOfScope.reasons.map((reason) => reason.reason) : [],
		objects: objects.value
	});
}
