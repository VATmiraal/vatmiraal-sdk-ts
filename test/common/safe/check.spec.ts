import { describe, it, expect } from 'vitest';
import {
	mustBeDate,
	mustBeEachOneOf,
	mustBeIntInRange,
	mustBeNonNegative,
	mustBeOneOf
} from '../../../lib/common/safe/check';
import type { ValidationError } from '../../../lib/common/safe/errors';

describe(mustBeOneOf.name, () => {
	it('appends nothing when the value is allowed', () => {
		const errors: ValidationError[] = [];
		mustBeOneOf('a', 'field', ['a', 'b'], 'a or b', errors);
		expect(errors).toEqual([]);
	});
	it('appends an error naming the expected set when the value is not allowed', () => {
		const errors: ValidationError[] = [];
		mustBeOneOf('z', 'field', ['a', 'b'], 'a or b', errors);
		expect(errors).toEqual([{ path: 'field', message: 'must be a or b' }]);
	});
});

describe(mustBeDate.name, () => {
	it('accepts a YYYY-MM-DD string', () => {
		const errors: ValidationError[] = [];
		mustBeDate('2026-01-01', 'when', errors);
		expect(errors).toEqual([]);
	});
	it('rejects anything else', () => {
		const errors: ValidationError[] = [];
		mustBeDate('01/01/2026', 'when', errors);
		expect(errors).toEqual([{ path: 'when', message: 'must be a date in YYYY-MM-DD format' }]);
	});
});

describe(mustBeNonNegative.name, () => {
	it('accepts zero and positive numbers', () => {
		const errors: ValidationError[] = [];
		mustBeNonNegative(0, 'amount', errors);
		mustBeNonNegative(5, 'amount', errors);
		expect(errors).toEqual([]);
	});
	it('rejects negative numbers', () => {
		const errors: ValidationError[] = [];
		mustBeNonNegative(-1, 'amount', errors);
		expect(errors).toEqual([{ path: 'amount', message: 'must be a number >= 0' }]);
	});
});

describe(mustBeEachOneOf.name, () => {
	it('appends nothing when every element is allowed', () => {
		const errors: ValidationError[] = [];
		mustBeEachOneOf(['a', 'b'], 'list', ['a', 'b'], 'a or b', errors);
		expect(errors).toEqual([]);
	});
	it('appends an indexed error for each disallowed element', () => {
		const errors: ValidationError[] = [];
		mustBeEachOneOf(['a', 'z'], 'list', ['a', 'b'], 'a or b', errors);
		expect(errors).toEqual([{ path: 'list[1]', message: 'must be a or b' }]);
	});
});

describe(mustBeIntInRange.name, () => {
	it('accepts an integer within the range', () => {
		const errors: ValidationError[] = [];
		mustBeIntInRange(50, 'pct', 1, 99, errors);
		expect(errors).toEqual([]);
	});
	it('rejects non-integers and out-of-range values', () => {
		const errors: ValidationError[] = [];
		mustBeIntInRange(1.5, 'a', 1, 99, errors);
		mustBeIntInRange(0, 'b', 1, 99, errors);
		mustBeIntInRange(100, 'c', 1, 99, errors);
		expect(errors.map((e) => e.path)).toEqual(['a', 'b', 'c']);
	});
});
