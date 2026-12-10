import { describe, expect, it } from 'vitest';
import { computeLoads, energyPerDayKWh } from './loads';
import type { LoadItem } from './types';

function load(partial: Partial<LoadItem> & Pick<LoadItem, 'id'>): LoadItem {
  return {
    name: 'Test load',
    quantity: 1,
    watts: 100,
    hoursPerDay: 1,
    daysPerWeek: 7,
    surgeFactor: 1,
    ...partial,
  };
}

// Hand calculation for the three-row example:
// L1: 2 × 100 W × 4 h × 7/7 = 800 Wh  = 0.8 kWh
// L2: 1 ×  50 W × 24 h × 7/7 = 1200 Wh = 1.2 kWh
// L3: 1 × 1000 W × 1 h × 3/7 = 428.571 Wh = 0.428571 kWh
// Total = 2.428571 kWh/day; annual = × 365 = 886.428571 kWh
// Connected = 200 + 50 + 1000 = 1250 W
// Peak at 80% diversity = 1000 W
// Largest surge: L3 with factor 2 adds 1000 W → surge = 2000 W
describe('computeLoads', () => {
  const loads: LoadItem[] = [
    load({ id: 'l1', quantity: 2, watts: 100, hoursPerDay: 4, daysPerWeek: 7, surgeFactor: 1 }),
    load({ id: 'l2', quantity: 1, watts: 50, hoursPerDay: 24, daysPerWeek: 7, surgeFactor: 1 }),
    load({ id: 'l3', quantity: 1, watts: 1000, hoursPerDay: 1, daysPerWeek: 3, surgeFactor: 2 }),
  ];

  it('computes daily, monthly and annual energy', () => {
    const result = computeLoads(loads, 0.8);
    expect(result.dailyKWh).toBeCloseTo(2.4285714286, 8);
    expect(result.monthlyKWh).toBeCloseTo(73.869047619, 6);
    expect(result.annualKWh).toBeCloseTo(886.428571429, 6);
    expect(result.perLoad.map((row) => row.id)).toEqual(['l1', 'l2', 'l3']);
    expect(result.perLoad[2].dailyKWh).toBeCloseTo(0.4285714286, 8);
  });

  it('computes connected load, diversified peak and surge demand', () => {
    const result = computeLoads(loads, 0.8);
    expect(result.connectedW).toBe(1250);
    expect(result.peakDemandW).toBe(1000);
    expect(result.largestSurgeExtraW).toBe(1000);
    expect(result.surgeDemandW).toBe(2000);
  });

  it('scales weekly use down to a daily average', () => {
    const onceAWeek = load({ id: 'weekly', watts: 700, hoursPerDay: 1, daysPerWeek: 1 });
    expect(energyPerDayKWh(onceAWeek)).toBeCloseTo(0.1, 10);
  });

  it('returns NaN for an incomplete row instead of a misleading number', () => {
    const incomplete = load({ id: 'x', watts: Number.NaN });
    expect(Number.isNaN(energyPerDayKWh(incomplete))).toBe(true);
  });
});
