import type { Labels, Reference } from './reference-types';

/** True when `value` is a non-null object. */
export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

/** True when `value` is an array of strings. */
export function isStringArray(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((v) => typeof v === 'string');
}

/** True when `value` is a structured legal {@link Reference}. */
export function isReference(value: unknown): value is Reference {
	return (
		isRecord(value) &&
		typeof value.article === 'string' &&
		typeof value.paragraph === 'string' &&
		typeof value.section === 'string' &&
		typeof value.subsection === 'string' &&
		typeof value.book === 'string' &&
		typeof value.note === 'string'
	);
}

/** True when `value` is a {@link Labels} translation set. */
export function isLabels(value: unknown): value is Labels {
	return (
		isRecord(value) &&
		typeof value.nl === 'string' &&
		typeof value.fr === 'string' &&
		typeof value.en === 'string'
	);
}
