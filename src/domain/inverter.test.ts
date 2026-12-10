import { describe, expect, it } from 'vitest';
import { DEFAULT_ASSUMPTIONS } from './constants';
import { computeInverter, nextStandardInverterVA } from './inverter';

// Hand calculation, 575 W peak, 875 W surge, PF 0.9, 25% margin:
// Continuous VA = 575 ÷ 0.9 = 638.89 VA
// Required VA   = 638.89 × 1.25 = 798.61 VA
// Surge VA      = 875 ÷ 0.9 = 972.22 VA
// Target        = max(798.61, 972.22) = 972.22 → next standard 1000 VA
describe('computeInverter', () => {
  it('sizes on the larger of continuous margin and surge demand', () => {
    const result = computeInverter(575, 875, DEFAULT_ASSUMPTIONS);
    expect(result.continuousVA).toBeCloseTo(638.89, 2);
    expect(result.requiredContinuousVA).toBeCloseTo(798.61, 2);
    expect(result.surgeVA).toBeCloseTo(972.22, 2);
    expect(result.targetVA).toBeCloseTo(972.22, 2);
    expect(result.recommendedVA).toBe(1000);
    expect(result.supportedMaxVA).toBe(20000);
    expect(result.exceedsList).toBe(false);
  });

  it('keeps the 20 kVA rating when the target equals the list maximum', () => {
    // 14,400 W ÷ 0.9 × 1.25 = 20,000 VA exactly.
    const result = computeInverter(14400, 14400, DEFAULT_ASSUMPTIONS);
    expect(result.targetVA).toBeCloseTo(20000, 6);
    expect(result.recommendedVA).toBe(20000);
    expect(result.exceedsList).toBe(false);
  });

  it('returns no recommendation just above the list maximum', () => {
    // 14,400.72 W ÷ 0.9 × 1.25 = 20,001 VA.
    const result = computeInverter(14400.72, 14400, DEFAULT_ASSUMPTIONS);
    expect(result.targetVA).toBeCloseTo(20001, 6);
    expect(result.recommendedVA).toBeNull();
    expect(result.exceedsList).toBe(true);
  });

  it('flags projects beyond the standard size list without capping the recommendation', () => {
    const result = computeInverter(30000, 35000, DEFAULT_ASSUMPTIONS);
    expect(result.targetVA).toBeCloseTo(41666.67, 2);
    expect(result.exceedsList).toBe(true);
    expect(result.recommendedVA).toBeNull();
    expect(result.supportedMaxVA).toBe(20000);
  });
});

describe('nextStandardInverterVA', () => {
  it('returns the exact size when the target matches a standard rating', () => {
    expect(nextStandardInverterVA(1000)).toEqual({ va: 1000, exceedsList: false });
  });

  it('rounds up to the next rating', () => {
    expect(nextStandardInverterVA(1000.1)).toEqual({ va: 1500, exceedsList: false });
  });

  it('flags a target above the list maximum', () => {
    expect(nextStandardInverterVA(20001)).toEqual({ va: 20000, exceedsList: true });
  });

  it('absorbs floating-point noise at a listed boundary', () => {
    expect(nextStandardInverterVA(20000.0000000005)).toEqual({ va: 20000, exceedsList: false });
  });
});
