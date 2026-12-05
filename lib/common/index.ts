export type {
	CarRegime,
	Country,
	Currency,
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
	TransportBy,
	Zone
} from './domain-types';
export type { Confidence, FieldMeta, Metadata } from './metadata-types';
export { CONFIDENCES } from './metadata-types';
export type { Labels, Reference } from './reference-types';
export { isLabels, isRecord, isReference, isStringArray } from './guards';
export * from './safe';
