import { describe, expect, it } from 'vitest';
import { fromCents, hasAtMostTwoDecimals, toCents } from '../../src/shared/money';

describe('money helpers', () => {
  it.each([
    [19.99, 1999],
    [0.1 + 0.2, 30],
    [100, 10000],
    [0, 0],
  ])('toCents(%s) = %s', (amount, cents) => {
    expect(toCents(amount)).toBe(cents);
  });

  it('converts cents back to currency units', () => {
    expect(fromCents(1250)).toBe(12.5);
  });

  it.each([
    [10, true],
    [10.5, true],
    [10.55, true],
    [19.99, true],
    [10.555, false],
  ])('hasAtMostTwoDecimals(%s) = %s', (amount, expected) => {
    expect(hasAtMostTwoDecimals(amount)).toBe(expected);
  });
});
