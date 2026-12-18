const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an INR amount using the Indian Rupee symbol (e.g. ₹60 or ₹13,999).
 */
export function formatInr(amount: number | null | undefined): string {
  if (amount == null || !Number.isFinite(amount)) {
    return '';
  }
  return Number.isInteger(amount)
    ? inrWholeFormatter.format(amount)
    : inrDecimalFormatter.format(amount);
}
