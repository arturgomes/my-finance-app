import { describe, expect, it } from 'vitest';
import { calculateSavings, canUpgradeTo, formatPrice } from './pricing';

describe('formatPrice', () => {
  it('formats cents to BRL currency correctly', () => {
    expect(formatPrice(2990)).toBe('R$\u00A029,90');
    expect(formatPrice(7990)).toBe('R$\u00A079,90');
    expect(formatPrice(29900)).toBe('R$\u00A0299,00');
  });

  it('handles zero correctly', () => {
    expect(formatPrice(0)).toBe('R$\u00A00,00');
  });

  it('handles single digit cents', () => {
    expect(formatPrice(105)).toBe('R$\u00A01,05');
  });

  it('handles large amounts', () => {
    expect(formatPrice(100000)).toBe('R$\u00A01.000,00');
  });
});

describe('calculateSavings', () => {
  it('calculates correct savings percentage for pro plan', () => {
    const monthly = 2990;
    const yearly = 29900;
    const expected = Math.round(((monthly * 12 - yearly) / (monthly * 12)) * 100);
    expect(calculateSavings(monthly, yearly)).toBe(expected);
  });

  it('calculates correct savings percentage for business plan', () => {
    const monthly = 7990;
    const yearly = 79900;
    const expected = Math.round(((monthly * 12 - yearly) / (monthly * 12)) * 100);
    expect(calculateSavings(monthly, yearly)).toBe(expected);
  });

  it('returns 0 when yearly equals monthly * 12', () => {
    expect(calculateSavings(1000, 12000)).toBe(0);
  });

  it('handles free plan (zero values)', () => {
    expect(calculateSavings(0, 0)).toBe(0);
  });
});

describe('canUpgradeTo', () => {
  it('returns true when upgrading from free to pro', () => {
    expect(canUpgradeTo('free', 'pro')).toBe(true);
  });

  it('returns true when upgrading from free to business', () => {
    expect(canUpgradeTo('free', 'business')).toBe(true);
  });

  it('returns true when upgrading from pro to business', () => {
    expect(canUpgradeTo('pro', 'business')).toBe(true);
  });

  it('returns false for same tier', () => {
    expect(canUpgradeTo('free', 'free')).toBe(false);
    expect(canUpgradeTo('pro', 'pro')).toBe(false);
    expect(canUpgradeTo('business', 'business')).toBe(false);
  });

  it('returns false when downgrading', () => {
    expect(canUpgradeTo('pro', 'free')).toBe(false);
    expect(canUpgradeTo('business', 'free')).toBe(false);
    expect(canUpgradeTo('business', 'pro')).toBe(false);
  });
});
