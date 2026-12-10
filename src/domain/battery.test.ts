import { describe, expect, it } from 'vitest';
import { computeBattery } from './battery';
import { DEFAULT_ASSUMPTIONS } from './constants';

// Hand calculation, 10 kWh/day, 1 day autonomy, 95% inverter, 80% DoD:
// Usable required  = 10 ÷ 0.95 = 10.52632 kWh
// Nominal required = 10.52632 ÷ 0.8 = 13.15789 kWh
// Lithium unit 51.2 V × 100 Ah = 5120 Wh, one per string at 48 V bus
// Parallel strings = ⌈13157.89 ÷ 5120⌉ = 3 → 15.36 kWh nominal, 12.288 kWh usable
describe('computeBattery', () => {
  it('sizes a lithium bank to cover usable energy and DoD', () => {
    const result = computeBattery(10, DEFAULT_ASSUMPTIONS);
    expect(result.usableRequiredKWh).toBeCloseTo(10.52632, 4);
    expect(result.nominalRequiredKWh).toBeCloseTo(13.15789, 4);
    expect(result.seriesPerString).toBe(1);
    expect(result.parallelStrings).toBe(3);
    expect(result.totalUnits).toBe(3);
    expect(result.bankVoltage).toBeCloseTo(51.2, 9);
    expect(result.actualNominalKWh).toBeCloseTo(15.36, 9);
    expect(result.actualUsableKWh).toBeCloseTo(12.288, 9);
    expect(result.voltageMismatch).toBeCloseTo(0.066667, 5);
  });

  it('wires four 12 V lead-acid units per string', () => {
    const result = computeBattery(10, {
      ...DEFAULT_ASSUMPTIONS,
      batteryChemistry: 'lead-acid',
      batteryDoD: 0.5,
      batteryRoundTrip: 0.85,
      batteryUnitVoltage: 12,
      batteryUnitWh: 2400,
    });
    expect(result.nominalRequiredKWh).toBeCloseTo(21.05263, 4);
    expect(result.seriesPerString).toBe(4);
    expect(result.parallelStrings).toBe(3);
    expect(result.totalUnits).toBe(12);
    expect(result.bankVoltage).toBe(48);
    expect(result.actualNominalKWh).toBeCloseTo(28.8, 9);
    expect(result.actualUsableKWh).toBeCloseTo(14.4, 9);
  });

  it('scales the bank with autonomy days', () => {
    const result = computeBattery(10, { ...DEFAULT_ASSUMPTIONS, autonomyDays: 2 });
    expect(result.nominalRequiredKWh).toBeCloseTo(26.31579, 4);
    expect(result.parallelStrings).toBe(6);
    expect(result.actualNominalKWh).toBeCloseTo(30.72, 9);
  });
});
