import { MAX_STANDARD_INVERTER_VA } from './constants';
import { computeBattery, type BatterySummary } from './battery';
import { computeEfficiency, type EfficiencyBreakdown } from './efficiency';
import { computeInverter, type InverterSummary } from './inverter';
import { computeLoads, type LoadSummary } from './loads';
import { computePv, type PvSummary } from './pv';
import type { Assessment } from './types';

export interface AssessmentResult {
  loads: LoadSummary;
  pv: PvSummary;
  battery: BatterySummary;
  inverter: InverterSummary;
  efficiency: EfficiencyBreakdown;
  warnings: string[];
}

export function computeAssessment(assessment: Assessment): AssessmentResult {
  const { loads, solar, assumptions } = assessment;

  const loadSummary = computeLoads(loads, assumptions.diversityFactor);
  const pv = computePv(loadSummary.dailyKWh, solar, assumptions);
  const battery = computeBattery(loadSummary.dailyKWh, assumptions);
  const inverter = computeInverter(loadSummary.peakDemandW, loadSummary.surgeDemandW, assumptions);
  const efficiency = computeEfficiency(assumptions);

  const warnings: string[] = [];

  if (assumptions.autonomyDays < 1) {
    warnings.push(
      'Battery autonomy is below one day. Consider 1–2 days if long or frequent grid outages are expected.',
    );
  }
  if (battery.voltageMismatch > 0.1) {
    warnings.push(
      `The battery bank nominal voltage (${battery.bankVoltage.toFixed(1)} V) differs from the ${assumptions.dcBusVoltage} V DC bus by more than 10%.`,
    );
  }
  if (battery.parallelStrings > 4) {
    warnings.push(
      `${battery.parallelStrings} battery strings in parallel is usually discouraged. Use larger-capacity units to reduce the string count.`,
    );
  }
  if (inverter.exceedsList) {
    warnings.push(
      `The required inverter capacity is above the ${MAX_STANDARD_INVERTER_VA / 1000} kVA preliminary range. This application cannot provide a supported inverter recommendation at this capacity; the project requires a commercial design by a qualified engineer.`,
    );
  }
  if (pv.modulesRequired > 0 && pv.moduleOversizing > 0.35) {
    warnings.push(
      `Rounding up to whole modules increases the array to ${(pv.moduleOversizing * 100).toFixed(0)}% above the calculated requirement.`,
    );
  }
  if (pv.annualCoverage < 1) {
    warnings.push(
      `Estimated annual PV yield is ${(pv.annualCoverage * 100).toFixed(0)}% of annual demand. Review the solar resource and loss assumptions.`,
    );
  }
  if (pv.requiredKWp > 0 && pv.designDailyYieldKWh < loadSummary.dailyKWh) {
    warnings.push('Design-month PV yield is below daily demand. Check the solar resource values.');
  }

  return { loads: loadSummary, pv, battery, inverter, efficiency, warnings };
}
