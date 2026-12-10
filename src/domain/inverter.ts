import { MAX_STANDARD_INVERTER_VA, STANDARD_INVERTER_SIZES_VA } from './constants';
import type { Assumptions } from './types';

export interface InverterSummary {
  continuousVA: number;
  requiredContinuousVA: number;
  surgeVA: number;
  targetVA: number;
  /** Null when the target exceeds the supported 20 kVA range. */
  recommendedVA: number | null;
  supportedMaxVA: number;
  exceedsList: boolean;
}

export interface StandardSize {
  va: number;
  exceedsList: boolean;
}

/** Absorbs floating-point noise at a listed size boundary (e.g. 20000.000000000004 VA). */
const SIZE_EPSILON_VA = 1e-6;

/** Look up the next size in the common-market list; flag targets above the last size. */
export function nextStandardInverterVA(targetVA: number): StandardSize {
  for (const va of STANDARD_INVERTER_SIZES_VA) {
    if (va >= targetVA - SIZE_EPSILON_VA) return { va, exceedsList: false };
  }
  return { va: MAX_STANDARD_INVERTER_VA, exceedsList: true };
}

/**
 * Inverter sizing:
 *
 * continuous_VA = peak_demand_W ÷ power_factor
 * required_VA   = continuous_VA × (1 + safety_margin)
 * surge_VA      = surge_demand_W ÷ power_factor
 * recommendation = next standard size ≥ max(required_VA, surge_VA)
 *
 * A target above the last standard size yields no recommendation (null). The
 * sizing values are still returned so the shortfall is visible and auditable.
 */
export function computeInverter(
  peakDemandW: number,
  surgeDemandW: number,
  assumptions: Assumptions,
): InverterSummary {
  const continuousVA = peakDemandW / assumptions.powerFactor;
  const requiredContinuousVA = continuousVA * (1 + assumptions.inverterMargin);
  const surgeVA = surgeDemandW / assumptions.powerFactor;
  const targetVA = Math.max(requiredContinuousVA, surgeVA);
  const { va, exceedsList } = nextStandardInverterVA(targetVA);

  return {
    continuousVA,
    requiredContinuousVA,
    surgeVA,
    targetVA,
    recommendedVA: exceedsList ? null : va,
    supportedMaxVA: MAX_STANDARD_INVERTER_VA,
    exceedsList,
  };
}
