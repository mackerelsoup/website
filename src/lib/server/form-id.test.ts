import { expect, test } from 'bun:test';
import { parseId } from './form-id';

test('a row id from a form is read as a number', () => {
	expect(parseId('1')).toBe(1);
	expect(parseId('2147483647')).toBe(2147483647);
});

test('anything that cannot be a row id is refused', () => {
	for (const bad of [null, '', ' ', 'abc', '1.5', '-1', '0', '1e3', '0x10', '2147483648', 'NaN']) {
		expect(() => parseId(bad)).toThrow('Invalid id');
	}
});
