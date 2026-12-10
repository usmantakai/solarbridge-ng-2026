import { describe, expect, it } from 'vitest';
import { computeEfficiency } from './efficiency';
import { computePv } from './pv';
import { DEFAULT_ASSUMPTIONS } from './constants';

// Default loss chain, independently evaluated:
// DC chain = 0.96 × 0.90 × 0.98 × 0.98 × 0.98 = 0.813189888
// System   = 0.813189888 × 0.95 (inverter) × 0.90 (battery round trip)
//          = 0.69527735424
describe('computeEfficiency', () => {
  it('multiplies the default loss chain to the expected system efficiency', () => {
    const result = computeEfficiency(DEFAULT_ASSUMPTIONS);
    expect(result.dcChainEfficiency).toBeCloseTo(0.813189888, 9);
    expect(result.systemEfficiency).toBeCloseTo(0.69527735424, 9);
  });

  it('returns 100% when every loss is removed', () => {
    const result = computeEfficiency({
      ...DEFAULT_ASSUMPTIONS,
      soilingLoss: 0,
      temperatureLoss: 0,
      mismatchLoss: 0,
      dcCableLoss: 0,
      availabilityLoss: 0,
      inverterEfficiency: 1,
      batteryRoundTrip: 1,
    });
    expect(result.systemEfficiency).toBeCloseTo(1, 12);
  });
});

// Hand calculation, 10 kWh/day, worst-month PSH 4, 550 Wp modules:
// Required kWp = 10 ÷ (4 × 0.69527735424) = 3.595687 kWp
// Modules = ⌈3595.687 ÷ 550⌉ = ⌈6.5376⌉ = 7 → 3.85 kWp installed
// Design-month yield = 3.85 × 4 × 0.69527735424 = 10.70727 kWh/day
// Annual yield = 3.85 × 5.5 × 365 × 0.69527735424 = 5373.712 kWh
// Annual demand = 10 × 365 = 3650 kWh → coverage 147.2%
// Module rounding = 3.85 ÷ 3.595687 − 1 = 7.07%
describe('computePv', () => {
  const solar = { location: 'Test site', pshAnnual: 5.5, pshWorstMonth: 4, moduleWp: 550 };

  it('sizes the array on the worst-month resource and rounds to whole modules', () => {
    const result = computePv(10, solar, DEFAULT_ASSUMPTIONS);
    expect(result.requiredKWp).toBeCloseTo(3.5957, 3);
    expect(result.modulesRequired).toBe(7);
    expect(result.installedKWp).toBeCloseTo(3.85, 9);
    expect(result.designDailyYieldKWh).toBeCloseTo(10.7073, 3);
    expect(result.moduleOversizing).toBeCloseTo(0.0707, 3);
  });

  it('estimates annual yield and coverage from the annual average resource', () => {
    const result = computePv(10, solar, DEFAULT_ASSUMPTIONS);
    expect(result.annualYieldKWh).toBeCloseTo(5373.71, 1);
    expect(result.annualDemandKWh).toBe(3650);
    expect(result.annualCoverage).toBeCloseTo(1.4723, 3);
  });
});
