import { describe, expect, it } from 'vitest';
import { createDefaultAssessment } from './constants';
import type { Assessment, LoadItem } from './types';
import { validateAssessment } from './validation';

function validAssessment(): Assessment {
  const assessment = createDefaultAssessment();
  assessment.solar.location = 'Ikeja, Lagos';
  assessment.solar.pshAnnual = 4.9;
  assessment.solar.pshWorstMonth = 3.9;
  return assessment;
}

function paths(issues: { path: string }[]): string[] {
  return issues.map((issue) => issue.path);
}

describe('validateAssessment', () => {
  it('accepts a complete assessment', () => {
    const result = validateAssessment(validAssessment());
    expect(result.errors).toEqual([]);
    expect(result.canCompute).toBe(true);
  });

  it('requires the user-supplied solar resource instead of inventing one', () => {
    const result = validateAssessment(createDefaultAssessment());
    expect(paths(result.errors)).toEqual(
      expect.arrayContaining(['solar.location', 'solar.pshAnnual', 'solar.pshWorstMonth']),
    );
    expect(result.canCompute).toBe(false);
  });

  it('rejects a worst-month resource above the annual average', () => {
    const assessment = validAssessment();
    assessment.solar.pshWorstMonth = 5.2;
    const result = validateAssessment(assessment);
    expect(result.errors.some((issue) => issue.path === 'solar.pshWorstMonth')).toBe(true);
    expect(result.canCompute).toBe(false);
  });

  it('rejects unrealistic hours per day', () => {
    const assessment = validAssessment();
    assessment.loads[0].hoursPerDay = 25;
    const result = validateAssessment(assessment);
    expect(result.errors.some((issue) => issue.path === `loads.${assessment.loads[0].id}.hoursPerDay`)).toBe(true);
  });

  it('requires at least one appliance and non-zero total energy', () => {
    const assessment = validAssessment();
    assessment.loads = [];
    expect(validateAssessment(assessment).errors.some((issue) => issue.path === 'loads')).toBe(true);

    const zeroEnergy: LoadItem = {
      id: 'zero',
      name: 'Off appliance',
      quantity: 1,
      watts: 100,
      hoursPerDay: 0,
      daysPerWeek: 7,
      surgeFactor: 1,
    };
    assessment.loads = [zeroEnergy];
    expect(validateAssessment(assessment).errors.some((issue) => issue.path === 'loads')).toBe(true);
  });

  it('requires a location for the report', () => {
    const assessment = validAssessment();
    assessment.solar.location = '   ';
    const result = validateAssessment(assessment);
    expect(result.errors.some((issue) => issue.path === 'solar.location')).toBe(true);
  });

  it('enforces assumption ranges', () => {
    const assessment = validAssessment();
    assessment.assumptions.autonomyDays = 0.2;
    assessment.assumptions.diversityFactor = 0.1;
    const result = validateAssessment(assessment);
    expect(paths(result.errors)).toEqual(
      expect.arrayContaining(['assumptions.autonomyDays', 'assumptions.diversityFactor']),
    );
  });

  it('warns on a plausible-data outlier without blocking the calculation', () => {
    const assessment = validAssessment();
    assessment.solar.pshAnnual = 2.5;
    assessment.solar.pshWorstMonth = 2.2;
    assessment.assumptions.diversityFactor = 0.7;
    const result = validateAssessment(assessment);
    expect(result.errors).toEqual([]);
    expect(paths(result.warnings)).toEqual(
      expect.arrayContaining(['solar.pshAnnual', 'assumptions.diversityFactor']),
    );
  });

  it('warns when lead-acid batteries are cycled too deeply', () => {
    const assessment = validAssessment();
    assessment.assumptions.batteryChemistry = 'lead-acid';
    assessment.assumptions.batteryDoD = 0.8;
    const result = validateAssessment(assessment);
    expect(result.warnings.some((issue) => issue.path === 'assumptions.batteryDoD')).toBe(true);
  });
});
