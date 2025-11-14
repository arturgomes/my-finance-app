import { describe, expect, it } from 'vitest';
import { formatMonth, getCurrentMonth, getLastNMonths, isValidMonthFormat } from './date';

describe('getLastNMonths', () => {
  const REFERENCE_DATE = new Date('2025-01-15');
  const EXPECTED_MONTHS_COUNT = 6;

  it('returns correct number of months', () => {
    const result = getLastNMonths(EXPECTED_MONTHS_COUNT, REFERENCE_DATE);

    expect(result).toHaveLength(EXPECTED_MONTHS_COUNT);
  });

  it('returns months in descending order (most recent first)', () => {
    const result = getLastNMonths(3, REFERENCE_DATE);

    expect(result[0].value).toBe('2025-01');
    expect(result[1].value).toBe('2024-12');
    expect(result[2].value).toBe('2024-11');
  });

  it('handles year transition correctly', () => {
    const result = getLastNMonths(3, REFERENCE_DATE);

    expect(result[0].year).toBe(2025);
    expect(result[1].year).toBe(2024);
    expect(result[2].year).toBe(2024);
  });

  it('returns month info with correct structure', () => {
    const result = getLastNMonths(1, REFERENCE_DATE);
    const monthInfo = result[0];

    expect(monthInfo).toHaveProperty('value');
    expect(monthInfo).toHaveProperty('label');
    expect(monthInfo).toHaveProperty('year');
    expect(monthInfo).toHaveProperty('month');
  });

  it('formats month value with zero padding', () => {
    const marchDate = new Date('2025-03-15');
    const result = getLastNMonths(3, marchDate);

    expect(result[0].value).toBe('2025-03');
    expect(result[1].value).toBe('2025-02');
    expect(result[2].value).toBe('2025-01');
  });

  it('handles 12 months correctly across year boundary', () => {
    const MONTHS_IN_YEAR = 12;
    const result = getLastNMonths(MONTHS_IN_YEAR, REFERENCE_DATE);

    expect(result[0].value).toBe('2025-01');
    expect(result[11].value).toBe('2024-02');
  });
});

describe('formatMonth', () => {
  it('formats month correctly in Portuguese', () => {
    expect(formatMonth('2025-01')).toBe('jan/2025');
    expect(formatMonth('2025-12')).toBe('dez/2025');
  });

  it('handles all months correctly', () => {
    const EXPECTED_MONTHS = [
      'jan',
      'fev',
      'mar',
      'abr',
      'mai',
      'jun',
      'jul',
      'ago',
      'set',
      'out',
      'nov',
      'dez',
    ];

    for (let i = 0; i < EXPECTED_MONTHS.length; i++) {
      const month = String(i + 1).padStart(2, '0');
      const result = formatMonth(`2025-${month}`);
      expect(result).toBe(`${EXPECTED_MONTHS[i]}/2025`);
    }
  });

  it('returns original string if format is invalid', () => {
    const INVALID_FORMAT = 'invalid-format';
    expect(formatMonth(INVALID_FORMAT)).toBe(INVALID_FORMAT);
  });

  it('returns original string if month is out of range', () => {
    const INVALID_MONTH_LOW = '2025-00';
    const INVALID_MONTH_HIGH = '2025-13';

    expect(formatMonth(INVALID_MONTH_LOW)).toBe(INVALID_MONTH_LOW);
    expect(formatMonth(INVALID_MONTH_HIGH)).toBe(INVALID_MONTH_HIGH);
  });
});

describe('getCurrentMonth', () => {
  it('returns month in YYYY-MM format', () => {
    const result = getCurrentMonth();

    expect(isValidMonthFormat(result)).toBe(true);
  });

  it('pads month with zero when necessary', () => {
    const result = getCurrentMonth();
    const parts = result.split('-');

    expect(parts[1]).toHaveLength(2);
  });
});

describe('isValidMonthFormat', () => {
  it('validates correct month format', () => {
    expect(isValidMonthFormat('2025-01')).toBe(true);
    expect(isValidMonthFormat('2024-12')).toBe(true);
  });

  it('rejects invalid formats', () => {
    expect(isValidMonthFormat('2025-1')).toBe(false);
    expect(isValidMonthFormat('25-01')).toBe(false);
    expect(isValidMonthFormat('2025/01')).toBe(false);
    expect(isValidMonthFormat('invalid')).toBe(false);
    expect(isValidMonthFormat('')).toBe(false);
  });
});
