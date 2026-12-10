import type { LoadItem } from './types';

export const DAYS_PER_YEAR = 365;
export const DAYS_PER_MONTH = 365 / 12;

/** Daily energy for one load row, kWh. Returns NaN if any input is not finite. */
export function energyPerDayKWh(load: LoadItem): number {
  const values = [load.quantity, load.watts, load.hoursPerDay, load.daysPerWeek];
  if (values.some((value) => !Number.isFinite(value))) return Number.NaN;
  return (load.quantity * load.watts * load.hoursPerDay * load.daysPerWeek) / 7 / 1000;
}

export interface LoadSummary {
  perLoad: { id: string; dailyKWh: number }[];
  dailyKWh: number;
  monthlyKWh: number;
  annualKWh: number;
  connectedW: number;
  peakDemandW: number;
  surgeDemandW: number;
  largestSurgeExtraW: number;
}

/**
 * E_daily = Σ (qty × W × h/day × days/week ÷ 7) ÷ 1000
 * Peak demand = connected load × diversity factor
 * Surge demand = peak demand + largest motor starting surge above its running watts
 */
export function computeLoads(loads: LoadItem[], diversityFactor: number): LoadSummary {
  const perLoad = loads.map((load) => ({
    id: load.id,
    dailyKWh: energyPerDayKWh(load),
  }));

  const dailyKWh = perLoad.reduce((sum, row) => sum + (Number.isFinite(row.dailyKWh) ? row.dailyKWh : 0), 0);
  const connectedW = loads.reduce((sum, load) => sum + load.quantity * load.watts, 0);
  const peakDemandW = connectedW * diversityFactor;
  const largestSurgeExtraW = loads.reduce(
    (max, load) => Math.max(max, load.quantity * load.watts * Math.max(0, load.surgeFactor - 1)),
    0,
  );

  return {
    perLoad,
    dailyKWh,
    monthlyKWh: dailyKWh * DAYS_PER_MONTH,
    annualKWh: dailyKWh * DAYS_PER_YEAR,
    connectedW,
    peakDemandW,
    surgeDemandW: peakDemandW + largestSurgeExtraW,
    largestSurgeExtraW,
  };
}
