const GHS = new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS', currencyDisplay: 'code' });

export function formatMoney(amount: number) {
  return GHS.format(amount);
}

// 0 or more, at most 2 decimal places
export const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;

// worked out in pesewas, so 0.1 x 3 stays 0.30
export function totalCost(unitCost: number, quantity: number) {
  return (Math.round(unitCost * 100) * quantity) / 100;
}

// as the user types an amount: digits and one dot only, at most 2 decimals
export function sanitizeAmountInput(value: string) {
  const cleaned = value.replace(/[^0-9.]/g, '');
  const [whole, ...rest] = cleaned.split('.');

  return rest.length > 0 ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
}

const ROUND_FIGURES = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];

// the next round amounts above a total, for cash quick buttons (45 -> 50, 100, 200)
export function nextRoundFigures(total: number, count = 3) {
  return ROUND_FIGURES.filter((figure) => figure > total).slice(0, count);
}
