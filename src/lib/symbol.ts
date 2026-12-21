export function sanitizeSymbol(value: string): string {
  // Soroban Symbols only allow alphanumeric characters and underscores (max 32).
  return (
    value
      .trim()
      .replace(/[^A-Za-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32) || 'payout'
  );
}
