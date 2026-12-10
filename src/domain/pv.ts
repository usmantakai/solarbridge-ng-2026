import { computeEfficiency } from './efficiency';
import type { Assumptions, SolarInput } from './types';

export interface PvSummary {
  systemEfficiency: number;
  requiredKWp: number;
  modulesRequired: number;
  installedKWp: number;
  designDailyYieldKWh: number;
  annualYieldKWh: number;
  annualDemandKWh: number;
  annualCoverage: number;
  moduleOversizing: number;
}

/**
 * Preliminary PV array sizing, daily energy-balance method:
 *
 * P_req(kWp) = E_daily(kWh) ÷ [ PSH_design(h/day) × η_system ]
 * modules    = ⌈ P_req × 1000 ÷ Wp_per_module ⌉
 * yield      = P_installed(kWp) × PSH(h/day) × η_system
 *
 * Sizing uses the worst-month PSH. Annual yield uses the annual average PSH.
 */
export function computePv(dailyKWh: number, solar: SolarInput, assumptions: Assumptions): PvSummary {
  const { systemEfficiency } = computeEfficiency(assumptions);

  const requiredKWp = dailyKWh / (solar.pshWorstMonth * systemEfficiency);
  const modulesRequired = Math.max(0, Math.ceil((requiredKWp * 1000) / solar.moduleWp));
  const installedKWp = (modulesRequired * solar.moduleWp) / 1000;

  const designDailyYieldKWh = installedKWp * solar.pshWorstMonth * systemEfficiency;
  const annualYieldKWh = installedKWp * solar.pshAnnual * 365 * systemEfficiency;
  const annualDemandKWh = dailyKWh * 365;
  const annualCoverage = annualDemandKWh > 0 ? annualYieldKWh / annualDemandKWh : 0;

  return {
    systemEfficiency,
    requiredKWp,
    modulesRequired,
    installedKWp,
    designDailyYieldKWh,
    annualYieldKWh,
    annualDemandKWh,
    annualCoverage,
    moduleOversizing: requiredKWp > 0 ? installedKWp / requiredKWp - 1 : 0,
  };
}
