import { DC_BUS_VOLTAGES } from './constants';
import { computeEfficiency } from './efficiency';
import { energyPerDayKWh } from './loads';
import type { Assessment } from './types';

export interface Issue {
  path: string;
  message: string;
}

export interface ValidationResult {
  errors: Issue[];
  warnings: Issue[];
  canCompute: boolean;
}

interface NumericCheck {
  required: string;
  range: string;
  min: number;
  max: number;
  integer?: boolean;
}

function checkNumber(errors: Issue[], path: string, value: number, check: NumericCheck): void {
  if (!Number.isFinite(value)) {
    errors.push({ path, message: check.required });
    return;
  }
  if (check.integer && !Number.isInteger(value)) {
    errors.push({ path, message: check.range });
    return;
  }
  if (value < check.min || value > check.max) {
    errors.push({ path, message: check.range });
  }
}

const pct = (value: number) => `${Math.round(value * 100)}%`;

export function validateAssessment(assessment: Assessment): ValidationResult {
  const errors: Issue[] = [];
  const warnings: Issue[] = [];
  const { loads, solar, assumptions } = assessment;

  if (loads.length === 0) {
    errors.push({ path: 'loads', message: 'Add at least one appliance to the load schedule.' });
  }

  for (const load of loads) {
    const row = load.name.trim() || 'Appliance';

    checkNumber(errors, `loads.${load.id}.quantity`, load.quantity, {
      required: `${row}: enter a quantity.`,
      range: `${row}: quantity must be a whole number between 1 and 999.`,
      min: 1,
      max: 999,
      integer: true,
    });
    checkNumber(errors, `loads.${load.id}.watts`, load.watts, {
      required: `${row}: enter the rated power.`,
      range: `${row}: rated power must be between 0.1 and 100,000 W.`,
      min: 0.1,
      max: 100000,
    });
    checkNumber(errors, `loads.${load.id}.hoursPerDay`, load.hoursPerDay, {
      required: `${row}: enter hours of use per day.`,
      range: `${row}: hours per day must be between 0 and 24.`,
      min: 0,
      max: 24,
    });
    checkNumber(errors, `loads.${load.id}.daysPerWeek`, load.daysPerWeek, {
      required: `${row}: enter days of use per week.`,
      range: `${row}: days per week must be a whole number between 1 and 7.`,
      min: 1,
      max: 7,
      integer: true,
    });
    checkNumber(errors, `loads.${load.id}.surgeFactor`, load.surgeFactor, {
      required: `${row}: enter a surge factor.`,
      range: `${row}: surge factor must be between 1 and 10.`,
      min: 1,
      max: 10,
    });
  }

  if (loads.length > 0 && loads.every((load) => Number.isFinite(energyPerDayKWh(load)))) {
    const total = loads.reduce((sum, load) => sum + energyPerDayKWh(load), 0);
    if (total <= 0) {
      errors.push({
        path: 'loads',
        message: 'Total daily energy is 0 kWh. Check appliance quantities, ratings and hours of use.',
      });
    }
  }

  if (!solar.location.trim()) {
    errors.push({ path: 'solar.location', message: 'Enter the site location. It is printed on the report.' });
  } else if (solar.location.trim().length > 80) {
    errors.push({ path: 'solar.location', message: 'Keep the location under 80 characters.' });
  }

  checkNumber(errors, 'solar.pshAnnual', solar.pshAnnual, {
    required: 'Enter the annual average daily PSH you looked up.',
    range: 'Annual average PSH must be between 0.5 and 10 kWh/m²/day.',
    min: 0.5,
    max: 10,
  });
  checkNumber(errors, 'solar.pshWorstMonth', solar.pshWorstMonth, {
    required: 'Enter the worst-month daily PSH you looked up.',
    range: 'Worst-month PSH must be between 0.5 and 10 kWh/m²/day.',
    min: 0.5,
    max: 10,
  });

  if (
    Number.isFinite(solar.pshAnnual) &&
    Number.isFinite(solar.pshWorstMonth) &&
    solar.pshWorstMonth > solar.pshAnnual
  ) {
    errors.push({
      path: 'solar.pshWorstMonth',
      message: 'Worst-month PSH cannot exceed the annual average PSH. Check both values.',
    });
  }

  checkNumber(errors, 'solar.moduleWp', solar.moduleWp, {
    required: 'Enter the PV module nameplate rating.',
    range: 'Module rating must be between 50 and 800 Wp.',
    min: 50,
    max: 800,
  });

  checkNumber(errors, 'assumptions.diversityFactor', assumptions.diversityFactor, {
    required: 'Enter a diversity factor.',
    range: 'Diversity factor must be between 20% and 100%.',
    min: 0.2,
    max: 1,
  });
  checkNumber(errors, 'assumptions.powerFactor', assumptions.powerFactor, {
    required: 'Enter a power factor.',
    range: 'Power factor must be between 0.5 and 1.0.',
    min: 0.5,
    max: 1,
  });
  checkNumber(errors, 'assumptions.inverterMargin', assumptions.inverterMargin, {
    required: 'Enter an inverter safety margin.',
    range: 'Inverter safety margin must be between 0% and 60%.',
    min: 0,
    max: 0.6,
  });
  checkNumber(errors, 'assumptions.inverterEfficiency', assumptions.inverterEfficiency, {
    required: 'Enter an inverter efficiency.',
    range: 'Inverter efficiency must be between 70% and 100%.',
    min: 0.7,
    max: 1,
  });

  if (!DC_BUS_VOLTAGES.includes(assumptions.dcBusVoltage as (typeof DC_BUS_VOLTAGES)[number])) {
    errors.push({ path: 'assumptions.dcBusVoltage', message: 'Choose a system DC voltage of 12, 24 or 48 V.' });
  }

  checkNumber(errors, 'assumptions.autonomyDays', assumptions.autonomyDays, {
    required: 'Enter the required autonomy.',
    range: 'Autonomy must be between 0.5 and 10 days.',
    min: 0.5,
    max: 10,
  });
  checkNumber(errors, 'assumptions.batteryDoD', assumptions.batteryDoD, {
    required: 'Enter a depth of discharge.',
    range: 'Depth of discharge must be between 20% and 100%.',
    min: 0.2,
    max: 1,
  });
  checkNumber(errors, 'assumptions.batteryRoundTrip', assumptions.batteryRoundTrip, {
    required: 'Enter a round-trip efficiency.',
    range: 'Round-trip efficiency must be between 70% and 100%.',
    min: 0.7,
    max: 1,
  });
  checkNumber(errors, 'assumptions.batteryUnitVoltage', assumptions.batteryUnitVoltage, {
    required: 'Enter the battery unit voltage.',
    range: 'Battery unit voltage must be between 6 and 60 V.',
    min: 6,
    max: 60,
  });
  checkNumber(errors, 'assumptions.batteryUnitWh', assumptions.batteryUnitWh, {
    required: 'Enter the battery unit capacity.',
    range: 'Battery unit capacity must be between 100 and 50,000 Wh.',
    min: 100,
    max: 50000,
  });

  checkNumber(errors, 'assumptions.soilingLoss', assumptions.soilingLoss, {
    required: 'Enter the soiling loss.',
    range: 'Soiling loss must be between 0% and 30%.',
    min: 0,
    max: 0.3,
  });
  checkNumber(errors, 'assumptions.temperatureLoss', assumptions.temperatureLoss, {
    required: 'Enter the temperature derating.',
    range: 'Temperature derating must be between 0% and 40%.',
    min: 0,
    max: 0.4,
  });
  checkNumber(errors, 'assumptions.mismatchLoss', assumptions.mismatchLoss, {
    required: 'Enter the module mismatch loss.',
    range: 'Module mismatch loss must be between 0% and 20%.',
    min: 0,
    max: 0.2,
  });
  checkNumber(errors, 'assumptions.dcCableLoss', assumptions.dcCableLoss, {
    required: 'Enter the DC cable loss.',
    range: 'DC cable loss must be between 0% and 20%.',
    min: 0,
    max: 0.2,
  });
  checkNumber(errors, 'assumptions.availabilityLoss', assumptions.availabilityLoss, {
    required: 'Enter the availability loss.',
    range: 'Availability loss must be between 0% and 30%.',
    min: 0,
    max: 0.3,
  });

  if (Number.isFinite(solar.pshAnnual) && (solar.pshAnnual < 3 || solar.pshAnnual > 7.5)) {
    warnings.push({
      path: 'solar.pshAnnual',
      message: `Annual PSH of ${solar.pshAnnual} kWh/m²/day is outside the typical Nigerian range of about 3–7.5. Confirm the value and its units.`,
    });
  }
  if (Number.isFinite(assumptions.diversityFactor) && assumptions.diversityFactor < 1) {
    warnings.push({
      path: 'assumptions.diversityFactor',
      message: `Peak demand assumes only ${pct(assumptions.diversityFactor)} of connected load runs at once. Confirm this matches actual usage.`,
    });
  }
  if (Number.isFinite(assumptions.batteryDoD) && assumptions.batteryDoD > 0.9) {
    warnings.push({
      path: 'assumptions.batteryDoD',
      message: 'A depth of discharge above 90% will shorten battery life.',
    });
  }
  if (
    assumptions.batteryChemistry === 'lead-acid' &&
    Number.isFinite(assumptions.batteryDoD) &&
    assumptions.batteryDoD > 0.6
  ) {
    warnings.push({
      path: 'assumptions.batteryDoD',
      message: 'Lead-acid batteries are normally limited to 50–60% depth of discharge for reasonable service life.',
    });
  }
  if (Number.isFinite(assumptions.temperatureLoss) && assumptions.temperatureLoss < 0.05) {
    warnings.push({
      path: 'assumptions.temperatureLoss',
      message: 'Temperature derating below 5% is optimistic for Nigerian ambient temperatures; 8–12% is typical.',
    });
  }

  const efficiency = computeEfficiency(assumptions);
  if (
    Number.isFinite(efficiency.systemEfficiency) &&
    efficiency.systemEfficiency > 0 &&
    efficiency.systemEfficiency < 0.6
  ) {
    warnings.push({
      path: 'assumptions',
      message: `Combined system efficiency is ${pct(efficiency.systemEfficiency)}. Review the loss assumptions if this is unintended.`,
    });
  }

  return { errors, warnings, canCompute: errors.length === 0 };
}
