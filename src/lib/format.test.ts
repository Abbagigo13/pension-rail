import { describe, expect, it } from 'vitest';
import {
  clamp,
  formatLocal,
  formatMoney,
  formatPercent,
  initials,
  shortAddress,
  shortHash,
} from './format';

describe('formatMoney', () => {
  it('formats USD cents', () => {
    expect(formatMoney(12345)).toBe('$123.45');
    expect(formatMoney(0)).toBe('$0.00');
  });

  it('supports signs and negative values', () => {
    expect(formatMoney(500, { sign: true })).toBe('+$5.00');
    expect(formatMoney(-500, { sign: true })).toBe('−$5.00');
    expect(formatMoney(-500)).toBe('−$5.00');
  });
});

describe('formatLocal', () => {
  it('converts USD cents to EUR and GBP', () => {
    expect(formatLocal(10000, 'EUR', 0.92)).toBe('€92.00');
    expect(formatLocal(10000, 'GBP', 0.79)).toBe('£79.00');
  });

  it('handles zero-decimal JPY', () => {
    expect(formatLocal(10000, 'JPY', 157)).toBe('¥15,700');
  });
});

describe('formatPercent', () => {
  it('formats integer and decimal percentages', () => {
    expect(formatPercent(5)).toBe('5%');
    expect(formatPercent(5.5)).toBe('5.5%');
  });
});

describe('hash and address helpers', () => {
  it('shortens hashes and addresses', () => {
    expect(shortHash('abcdef1234567890')).toBe('abcdef…567890');
    expect(shortHash('short')).toBe('short');
    expect(shortAddress('GCVDCCVVILNXUBQXFFHLJQF5BTLO5WLILQBAOZUL67TR7PFE3II62ZIG')).toBe(
      'GCVD…2ZIG',
    );
  });

  it('derives initials and clamps values', () => {
    expect(initials('Amara Okafor')).toBe('AO');
    expect(initials('Mina Park')).toBe('MP');
    expect(clamp(10, 1, 5)).toBe(5);
    expect(clamp(-1, 1, 5)).toBe(1);
    expect(clamp(3, 1, 5)).toBe(3);
  });
});
