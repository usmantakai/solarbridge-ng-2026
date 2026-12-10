export type BatteryChemistry = 'lithium' | 'lead-acid';

export interface LoadItem {
  id: string;
  name: string;
  quantity: number;
  watts: number;
  hoursPerDay: number;
  daysPerWeek: number;
  surgeFactor: number;
}

export interface SolarInput {
  location: string;
  /** Long-term annual average daily irradiation, kWh/m²/day. Supplied by the user. */
  pshAnnual: number;
  /** Lowest monthly average daily irradiation, kWh/m²/day. Supplied by the user. */
  pshWorstMonth: number;
  /** Nameplate rating of one PV module, W. */
  moduleWp: number;
}

export interface Assumptions {
  /** Share of connected load assumed to run simultaneously at peak (fraction). */
  diversityFactor: number;
  /** Load power factor used to convert W to VA (fraction). */
  powerFactor: number;
  /** Inverter sizing safety margin above continuous demand (fraction). */
  inverterMargin: number;
  /** Inverter conversion efficiency (fraction). */
  inverterEfficiency: number;
  /** Nominal DC bus voltage, V. */
  dcBusVoltage: number;
  /** Days of battery autonomy required. */
  autonomyDays: number;
  batteryChemistry: BatteryChemistry;
  /** Maximum depth of discharge (fraction of nominal capacity). */
  batteryDoD: number;
  /** Battery round-trip efficiency (fraction). */
  batteryRoundTrip: number;
  /** Nominal voltage of one battery unit, V. */
  batteryUnitVoltage: number;
  /** Nominal energy of one battery unit, Wh. */
  batteryUnitWh: number;
  /** PV losses as fractions of ideal output. */
  soilingLoss: number;
  temperatureLoss: number;
  mismatchLoss: number;
  dcCableLoss: number;
  availabilityLoss: number;
}

export interface Assessment {
  loads: LoadItem[];
  solar: SolarInput;
  assumptions: Assumptions;
}
