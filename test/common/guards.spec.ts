import { describe, it, expect } from 'vitest';
import { isLabels, isRecord, isReference, isStringArray } from '../../lib/common/guards';

const reference = {
	article: '1',
	paragraph: '2',
	section: '3',
	subsection: '4',
	book: 'wbtw',
	note: 'none'
};

describe(isRecord.name, () => {
	it('accepts a plain object', () => {
		expect(isRecord({})).toBe(true);
	});

	it('rejects null and non-objects', () => {
		expect(isRecord(null)).toBe(false);
		expect(isRecord('x')).toBe(false);
		expect(isRecord(3)).toBe(false);
	});
});

describe(isStringArray.name, () => {
	it('accepts arrays of strings', () => {
		expect(isStringArray([])).toBe(true);
		expect(isStringArray(['a', 'b'])).toBe(true);
	});

	it('rejects non-arrays and non-string elements', () => {
		expect(isStringArray('a')).toBe(false);
		expect(isStringArray([1])).toBe(false);
	});
});

describe(isReference.name, () => {
	it('accepts a full reference', () => {
		expect(isReference(reference)).toBe(true);
	});
	it('rejects non-records and each missing component', () => {
		expect(isReference(null)).toBe(false);
		expect(isReference({ ...reference, article: 1 })).toBe(false);
		expect(isReference({ ...reference, paragraph: 1 })).toBe(false);
		expect(isReference({ ...reference, section: 1 })).toBe(false);
		expect(isReference({ ...reference, subsection: 1 })).toBe(false);
		expect(isReference({ ...reference, book: 1 })).toBe(false);
		expect(isReference({ ...reference, note: 1 })).toBe(false);
	});
});

describe(isLabels.name, () => {
	it('accepts the three-language set', () => {
		expect(isLabels({ nl: 'n', fr: 'f', en: 'e' })).toBe(true);
	});
	it('rejects non-records and each missing language', () => {
		expect(isLabels(null)).toBe(false);
		expect(isLabels({ nl: 'n', fr: 'f' })).toBe(false);
		expect(isLabels({ nl: 'n', fr: 'f', en: 1 })).toBe(false);
	});
});
