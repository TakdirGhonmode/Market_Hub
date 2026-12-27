const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrCompactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') return inrFormatter.format(0);
  const numeric = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) return inrFormatter.format(0);
  return inrFormatter.format(numeric);
}

export function formatCurrencyWhole(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') return inrCompactFormatter.format(0);
  const numeric = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) return inrCompactFormatter.format(0);
  return inrCompactFormatter.format(numeric);
}
