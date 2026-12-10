import type { Assumptions } from './types';

export interface EfficiencyBreakdown {
  dcChainEfficiency: number;
  inverterEfficiency: number;
  batteryRoundTrip: number;
  systemEfficiency: number;
}

/**
 * End-to-end efficiency from irradiance energy to load energy:
 * (1 − soiling)(1 − temp)(1 − mismatch)(1 − DC cable)(1 − availability)
 * × inverter efficiency × battery round-trip efficiency.
 *
 * The battery round-trip term is included conservatively: it assumes all
 * energy is cycled through the battery, as is typical in a backup system.
 */
export function computeEfficiency(assumptions: Assumptions): EfficiencyBreakdown {
  const dcChainEfficiency =
    (1 - assumptions.soilingLoss) *
    (1 - assumptions.temperatureLoss) *
    (1 - assumptions.mismatchLoss) *
    (1 - assumptions.dcCableLoss) *
    (1 - assumptions.availabilityLoss);

  const systemEfficiency =
    dcChainEfficiency * assumptions.inverterEfficiency * assumptions.batteryRoundTrip;

  return {
    dcChainEfficiency,
    inverterEfficiency: assumptions.inverterEfficiency,
    batteryRoundTrip: assumptions.batteryRoundTrip,
    systemEfficiency,
  };
}
