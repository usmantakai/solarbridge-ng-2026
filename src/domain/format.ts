const numberFormat = new Intl.NumberFormat('en-NG');

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-NG', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatWhole(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return numberFormat.format(Math.round(value));
}

export function formatPercent(fraction: number, digits = 0): string {
  if (!Number.isFinite(fraction)) return '—';
  return `${(fraction * 100).toFixed(digits)}%`;
}
