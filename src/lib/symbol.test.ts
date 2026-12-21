import { describe, expect, it } from 'vitest';
import { sanitizeSymbol } from './symbol';

describe('sanitizeSymbol', () => {
  it('replaces spaces and punctuation with underscores', () => {
    expect(sanitizeSymbol('Testnet payout')).toBe('Testnet_payout');
    expect(sanitizeSymbol('Orbit Couriers payout')).toBe('Orbit_Couriers_payout');
    expect(sanitizeSymbol('Orbit Couriers match')).toBe('Orbit_Couriers_match');
  });

  it('trims leading/trailing underscores and falls back for empty input', () => {
    expect(sanitizeSymbol('  payout!!  ')).toBe('payout');
    expect(sanitizeSymbol('   ')).toBe('payout');
    expect(sanitizeFallback()).toBe('payout');
  });

  it('truncates to the Soroban symbol limit of 32 characters', () => {
    expect(sanitizeSymbol('a'.repeat(40)).length).toBe(32);
    expect(sanitizeSymbol('a'.repeat(40))).toBe('a'.repeat(32));
  });
});

function sanitizeFallback() {
  return sanitizeSymbol('!!!');
}
