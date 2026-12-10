import type { Assessment, Assumptions, BatteryChemistry, LoadItem } from './types';

export const DEFAULT_MODULE_WP = 550;
export const DEFAULT_PSH_ANNUAL = Number.NaN;
export const DEFAULT_PSH_WORST = Number.NaN;

export const DC_BUS_VOLTAGES = [12, 24, 48] as const;

/** Common market inverter sizes used when rounding the recommendation up, VA. */
export const STANDARD_INVERTER_SIZES_VA = [
  500, 800, 1000, 1500, 2000, 3000, 3500, 4000, 5000, 6000, 8000, 10000, 12000,
  15000, 20000,
] as const;

/** Largest inverter size this tool will recommend; larger projects need commercial design. */
export const MAX_STANDARD_INVERTER_VA = STANDARD_INVERTER_SIZES_VA[STANDARD_INVERTER_SIZES_VA.length - 1];

export const INVERTER_LIMIT_HEADLINE = 'Above 20 kVA — Commercial Design Required';

export const APP_VERSION = '1.0.1';

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  diversityFactor: 1,
  powerFactor: 0.9,
  inverterMargin: 0.25,
  inverterEfficiency: 0.95,
  dcBusVoltage: 48,
  autonomyDays: 1,
  batteryChemistry: 'lithium',
  batteryDoD: 0.8,
  batteryRoundTrip: 0.9,
  batteryUnitVoltage: 51.2,
  batteryUnitWh: 5120,
  soilingLoss: 0.04,
  temperatureLoss: 0.1,
  mismatchLoss: 0.02,
  dcCableLoss: 0.02,
  availabilityLoss: 0.02,
};

export interface ChemistryPreset {
  id: BatteryChemistry;
  label: string;
  description: string;
  dod: number;
  roundTrip: number;
  unitVoltage: number;
  unitWh: number;
  busVoltage: number;
}

export const CHEMISTRY_PRESETS: Record<BatteryChemistry, ChemistryPreset> = {
  lithium: {
    id: 'lithium',
    label: 'Lithium (LiFePO4)',
    description: 'Deep-cycle lithium, typically 80% usable depth of discharge.',
    dod: 0.8,
    roundTrip: 0.9,
    unitVoltage: 51.2,
    unitWh: 5120,
    busVoltage: 48,
  },
  'lead-acid': {
    id: 'lead-acid',
    label: 'Lead-acid (AGM / gel)',
    description: 'Deep-cycle lead-acid, typically 50% usable depth of discharge.',
    dod: 0.5,
    roundTrip: 0.85,
    unitVoltage: 12,
    unitWh: 2400,
    busVoltage: 48,
  },
};

export interface AppliancePreset {
  name: string;
  watts: number;
  hoursPerDay: number;
  surgeFactor: number;
  note: string;
}

/**
 * Typical nameplate ratings for guidance only. Ratings vary by model;
 * users are instructed to confirm every value against the appliance label.
 */
export const APPLIANCE_PRESETS: AppliancePreset[] = [
  { name: 'LED bulb', watts: 10, hoursPerDay: 5, surgeFactor: 1, note: 'Lighting' },
  { name: 'Security floodlight (LED)', watts: 50, hoursPerDay: 10, surgeFactor: 1, note: 'Outdoor lighting' },
  { name: 'Ceiling fan', watts: 75, hoursPerDay: 8, surgeFactor: 1, note: 'Cooling' },
  { name: 'Standing fan', watts: 60, hoursPerDay: 8, surgeFactor: 1, note: 'Cooling' },
  { name: 'Television', watts: 100, hoursPerDay: 5, surgeFactor: 1, note: 'Electronics' },
  { name: 'Decoder / set-top box', watts: 30, hoursPerDay: 5, surgeFactor: 1, note: 'Electronics' },
  { name: 'Laptop', watts: 65, hoursPerDay: 6, surgeFactor: 1, note: 'Electronics' },
  { name: 'Phone charger', watts: 10, hoursPerDay: 3, surgeFactor: 1, note: 'Electronics' },
  { name: 'Wi-Fi router', watts: 15, hoursPerDay: 24, surgeFactor: 1, note: 'Always on' },
  {
    name: 'Refrigerator (compressor)',
    watts: 150,
    hoursPerDay: 10,
    surgeFactor: 3,
    note: 'Enter effective compressor run-time, not 24 h',
  },
  {
    name: 'Chest freezer',
    watts: 200,
    hoursPerDay: 10,
    surgeFactor: 3,
    note: 'Enter effective compressor run-time, not 24 h',
  },
  {
    name: 'Split air conditioner, 1 HP',
    watts: 900,
    hoursPerDay: 6,
    surgeFactor: 3,
    note: 'Enter effective compressor run-time',
  },
  {
    name: 'Split air conditioner, 1.5 HP',
    watts: 1300,
    hoursPerDay: 6,
    surgeFactor: 3,
    note: 'Enter effective compressor run-time',
  },
  { name: 'Washing machine', watts: 500, hoursPerDay: 1, surgeFactor: 2, note: 'Motor load' },
  { name: 'Water pump, 0.75 HP', watts: 560, hoursPerDay: 2, surgeFactor: 3, note: 'Motor load' },
  { name: 'Electric iron', watts: 1000, hoursPerDay: 0.5, surgeFactor: 1, note: 'Heating' },
  { name: 'Microwave', watts: 1200, hoursPerDay: 0.3, surgeFactor: 1, note: 'Heating' },
  { name: 'Electric kettle', watts: 1500, hoursPerDay: 0.3, surgeFactor: 1, note: 'Heating' },
  { name: 'Rice cooker', watts: 700, hoursPerDay: 1, surgeFactor: 1, note: 'Heating' },
  { name: 'Blender', watts: 400, hoursPerDay: 0.2, surgeFactor: 2, note: 'Motor load' },
];

export const DEFAULT_LOADS: LoadItem[] = [
  { id: 'load-1', name: 'LED bulbs', quantity: 10, watts: 10, hoursPerDay: 5, daysPerWeek: 7, surgeFactor: 1 },
  { id: 'load-2', name: 'Refrigerator (compressor)', quantity: 1, watts: 150, hoursPerDay: 10, daysPerWeek: 7, surgeFactor: 3 },
  { id: 'load-3', name: 'Television', quantity: 1, watts: 100, hoursPerDay: 5, daysPerWeek: 7, surgeFactor: 1 },
  { id: 'load-4', name: 'Ceiling fans', quantity: 2, watts: 70, hoursPerDay: 8, daysPerWeek: 7, surgeFactor: 1 },
  { id: 'load-5', name: 'Phone chargers', quantity: 4, watts: 10, hoursPerDay: 3, daysPerWeek: 7, surgeFactor: 1 },
  { id: 'load-6', name: 'Laptop', quantity: 1, watts: 65, hoursPerDay: 6, daysPerWeek: 7, surgeFactor: 1 },
];

export function createDefaultAssessment(): Assessment {
  return {
    loads: DEFAULT_LOADS.map((load) => ({ ...load })),
    solar: {
      location: '',
      pshAnnual: DEFAULT_PSH_ANNUAL,
      pshWorstMonth: DEFAULT_PSH_WORST,
      moduleWp: DEFAULT_MODULE_WP,
    },
    assumptions: { ...DEFAULT_ASSUMPTIONS },
  };
}

export function createLoadFromPreset(preset: AppliancePreset): LoadItem {
  return {
    id: `load-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: preset.name,
    quantity: 1,
    watts: preset.watts,
    hoursPerDay: preset.hoursPerDay,
    daysPerWeek: 7,
    surgeFactor: preset.surgeFactor,
  };
}
