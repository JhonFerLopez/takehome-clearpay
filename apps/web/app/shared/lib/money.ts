import Decimal from 'decimal.js';

export function sumAmounts(amounts: string[]): Decimal {
  return amounts.reduce((acc, a) => {
    try {
      return acc.plus(new Decimal(a));
    } catch {
      return acc;
    }
  }, new Decimal(0));
}

export function formatMoney(value: string | Decimal): string {
  const d = typeof value === 'string' ? new Decimal(value) : value;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(d.toNumber());
}
