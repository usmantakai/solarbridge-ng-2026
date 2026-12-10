import type { Assumptions } from './types';

export interface BatterySummary {
  usableRequiredKWh: number;
  nominalRequiredKWh: number;
  seriesPerString: number;
  parallelStrings: number;
  totalUnits: number;
  bankVoltage: number;
  actualNominalKWh: number;
  actualUsableKWh: number;
  voltageMismatch: number;
}

/**
 * Battery bank sizing:
 *
 * usable_required(kWh)  = E_daily × autonomy_days ÷ η_inverter
 * nominal_required(kWh) = usable_required ÷ DoD
 * series_per_string     = round(bus_voltage ÷ unit_voltage), minimum 1
 * parallel_strings      = ⌈ nominal_required ÷ (series × unit_Wh) ⌉
 *
 * The inverter efficiency is applied because the loads draw energy through
 * the inverter. Round-trip efficiency applies during charging and is
 * accounted for separately in PV sizing.
 */
export function computeBattery(dailyKWh: number, assumptions: Assumptions): BatterySummary {
  const usableRequiredKWh = (dailyKWh * assumptions.autonomyDays) / assumptions.inverterEfficiency;
  const nominalRequiredKWh = usableRequiredKWh / assumptions.batteryDoD;

  const seriesPerString = Math.max(1, Math.round(assumptions.dcBusVoltage / assumptions.batteryUnitVoltage));
  const stringWh = seriesPerString * assumptions.batteryUnitWh;
  const parallelStrings = Math.max(1, Math.ceil((nominalRequiredKWh * 1000) / stringWh));
  const totalUnits = seriesPerString * parallelStrings;

  const bankVoltage = seriesPerString * assumptions.batteryUnitVoltage;
  const actualNominalKWh = (totalUnits * assumptions.batteryUnitWh) / 1000;
  const actualUsableKWh = actualNominalKWh * assumptions.batteryDoD;
  const voltageMismatch = Math.abs(bankVoltage - assumptions.dcBusVoltage) / assumptions.dcBusVoltage;

  return {
    usableRequiredKWh,
    nominalRequiredKWh,
    seriesPerString,
    parallelStrings,
    totalUnits,
    bankVoltage,
    actualNominalKWh,
    actualUsableKWh,
    voltageMismatch,
  };
}
