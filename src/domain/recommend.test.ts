import { describe, expect, it } from 'vitest';
import { createDefaultAssessment } from './constants';
import { computeAssessment } from './recommend';
import type { Assessment } from './types';

function assessmentWithPsh(): Assessment {
  const assessment = createDefaultAssessment();
  assessment.solar.location = 'Ikeja, Lagos';
  assessment.solar.pshAnnual = 5.5;
  assessment.solar.pshWorstMonth = 4;
  return assessment;
}

// Default appliance schedule, hand calculation:
// 0.50 + 1.50 + 0.50 + 1.12 + 0.12 + 0.39 = 4.13 kWh/day
// Connected = 595 W → diversified peak 595 W; fridge surge adds 300 W → 895 W
// PV: 4.13 ÷ (4 × 0.695277) = 1.485 kWp → 3 × 550 Wp = 1.65 kWp
// Battery: 4.13 ÷ 0.95 ÷ 0.8 = 5.434 kWh nominal → 2 × 5.12 kWh units
// Inverter: surge 895 ÷ 0.9 = 994.4 VA → 1000 VA standard size
describe('computeAssessment', () => {
  it('ties the sub-calculations together for the default schedule', () => {
    const result = computeAssessment(assessmentWithPsh());

    expect(result.loads.dailyKWh).toBeCloseTo(4.13, 9);
    expect(result.loads.connectedW).toBe(595);
    expect(result.loads.peakDemandW).toBe(595);
    expect(result.loads.surgeDemandW).toBe(895);

    expect(result.pv.modulesRequired).toBe(3);
    expect(result.pv.installedKWp).toBeCloseTo(1.65, 9);
    expect(result.pv.designDailyYieldKWh).toBeCloseTo(4.5888, 3);

    expect(result.battery.parallelStrings).toBe(2);
    expect(result.battery.actualNominalKWh).toBeCloseTo(10.24, 9);

    expect(result.inverter.recommendedVA).toBe(1000);
    expect(result.warnings).toEqual([]);
  });

  it('withholds an inverter recommendation above 20 kVA and warns', () => {
    const assessment = assessmentWithPsh();
    assessment.loads = [
      ...assessment.loads,
      {
        id: 'commercial',
        name: 'Commercial load (30 kW)',
        quantity: 1,
        watts: 30000,
        hoursPerDay: 1,
        daysPerWeek: 7,
        surgeFactor: 1,
      },
    ];
    const result = computeAssessment(assessment);

    expect(result.loads.peakDemandW).toBe(30595);
    expect(result.inverter.targetVA).toBeCloseTo(42493.06, 2);
    expect(result.inverter.exceedsList).toBe(true);
    expect(result.inverter.recommendedVA).toBeNull();
    expect(result.inverter.supportedMaxVA).toBe(20000);
    expect(
      result.warnings.some((message) => /cannot provide a supported inverter recommendation/i.test(message)),
    ).toBe(true);
  });

  it('warns when autonomy is below one day', () => {
    const assessment = assessmentWithPsh();
    assessment.assumptions.autonomyDays = 0.5;
    const result = computeAssessment(assessment);
    expect(result.warnings.some((message) => /autonomy is below one day/i.test(message))).toBe(true);
  });

  it('warns when too many battery strings are required', () => {
    const assessment = assessmentWithPsh();
    assessment.loads = [
      {
        id: 'pump',
        name: 'Pump',
        quantity: 1,
        watts: 2000,
        hoursPerDay: 5,
        daysPerWeek: 7,
        surgeFactor: 3,
      },
    ];
    assessment.assumptions.batteryUnitWh = 600;
    assessment.assumptions.batteryUnitVoltage = 12;
    const result = computeAssessment(assessment);
    expect(result.battery.parallelStrings).toBeGreaterThan(4);
    expect(result.warnings.some((message) => /strings in parallel/i.test(message))).toBe(true);
  });
});
