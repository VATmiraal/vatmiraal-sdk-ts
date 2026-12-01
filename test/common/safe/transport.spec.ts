import { describe, it, expect } from 'vitest';
import { isError } from 'result-interface';
import { transport, isSafeTransport } from '../../../lib/common/safe/transport';
import { VOCABULARY } from './fixtures';

describe(transport.name, () => {
	it('accepts a known transport method', () => {
		expect(isError(transport({ by: 'by_seller' }, VOCABULARY))).toBe(false);
	});
	it('accepts the none marker', () => {
		expect(isError(transport({ by: 'none' }, VOCABULARY))).toBe(false);
	});
	it('accepts an omitted by', () => {
		expect(isError(transport({}, VOCABULARY))).toBe(false);
	});
	it('rejects an unknown transport method', () => {
		expect(isError(transport({ by: 'nope' }, VOCABULARY))).toBe(true);
	});
});

describe(isSafeTransport.name, () => {
	it('narrows a valid transport and rejects an invalid one', () => {
		expect(isSafeTransport({ by: 'by_seller' }, VOCABULARY)).toBe(true);
		expect(isSafeTransport({ by: 'nope' }, VOCABULARY)).toBe(false);
	});
});
