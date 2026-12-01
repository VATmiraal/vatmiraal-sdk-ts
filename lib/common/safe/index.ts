/**
 * Validating factories and type guards that enforce the VATmiraal contract at runtime.
 *
 * Each factory checks a plain interface against the live vocabulary (see {@link fetchVocabulary})
 * and returns a {@link Safe} value on success; each `isSafe*` guard narrows a value to its `Safe`
 * form. This is where the enums modelled as `string` are confirmed against the vocabulary the API
 * reports.
 *
 * @module safe
 */

export type { DeepReadonly, Safe } from './safe';
export type { ValidationError } from './errors';
export type { Vocabulary } from './vocabulary';
export { fetchVocabulary } from './vocabulary';
export { deduction, isSafeDeduction } from './deduction';
export { transport, isSafeTransport } from './transport';
export { party, isSafeParty } from './party';
export { clientObject, isSafeClientObject } from './object';
export { operation, isSafeOperation } from './operation';
export { clientTransaction, isSafeClientTransaction } from './transaction';
export { determination, isSafeDetermination } from './request';
