import { useCallback, useEffect, useState } from 'react';
import {
  CHEMISTRY_PRESETS,
  createDefaultAssessment,
  createLoadFromPreset,
  type AppliancePreset,
} from '../domain/constants';
import type { Assessment, Assumptions, LoadItem, SolarInput } from '../domain/types';

const STORAGE_KEY = 'solarbridge.assessment.v1';

function asNumber(value: unknown, fallback = Number.NaN): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalize(raw: unknown): Assessment | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<Assessment>;
  const defaults = createDefaultAssessment();
  if (!Array.isArray(data.loads)) return null;

  const loads: LoadItem[] = data.loads.map((item, index) => {
    const load = (item ?? {}) as Partial<LoadItem>;
    return {
      id: typeof load.id === 'string' && load.id ? load.id : `load-restored-${index}`,
      name: typeof load.name === 'string' ? load.name : 'Appliance',
      quantity: asNumber(load.quantity),
      watts: asNumber(load.watts),
      hoursPerDay: asNumber(load.hoursPerDay),
      daysPerWeek: asNumber(load.daysPerWeek),
      surgeFactor: asNumber(load.surgeFactor, 1),
    };
  });

  const solar = (data.solar ?? {}) as Partial<SolarInput>;
  const assumptions = (data.assumptions ?? {}) as Partial<Assumptions>;
  const fallback = defaults.assumptions;

  return {
    loads,
    solar: {
      location: typeof solar.location === 'string' ? solar.location : '',
      pshAnnual: asNumber(solar.pshAnnual),
      pshWorstMonth: asNumber(solar.pshWorstMonth),
      moduleWp: asNumber(solar.moduleWp, defaults.solar.moduleWp),
    },
    assumptions: {
      diversityFactor: asNumber(assumptions.diversityFactor, fallback.diversityFactor),
      powerFactor: asNumber(assumptions.powerFactor, fallback.powerFactor),
      inverterMargin: asNumber(assumptions.inverterMargin, fallback.inverterMargin),
      inverterEfficiency: asNumber(assumptions.inverterEfficiency, fallback.inverterEfficiency),
      dcBusVoltage: asNumber(assumptions.dcBusVoltage, fallback.dcBusVoltage),
      autonomyDays: asNumber(assumptions.autonomyDays, fallback.autonomyDays),
      batteryChemistry: assumptions.batteryChemistry === 'lead-acid' ? 'lead-acid' : 'lithium',
      batteryDoD: asNumber(assumptions.batteryDoD, fallback.batteryDoD),
      batteryRoundTrip: asNumber(assumptions.batteryRoundTrip, fallback.batteryRoundTrip),
      batteryUnitVoltage: asNumber(assumptions.batteryUnitVoltage, fallback.batteryUnitVoltage),
      batteryUnitWh: asNumber(assumptions.batteryUnitWh, fallback.batteryUnitWh),
      soilingLoss: asNumber(assumptions.soilingLoss, fallback.soilingLoss),
      temperatureLoss: asNumber(assumptions.temperatureLoss, fallback.temperatureLoss),
      mismatchLoss: asNumber(assumptions.mismatchLoss, fallback.mismatchLoss),
      dcCableLoss: asNumber(assumptions.dcCableLoss, fallback.dcCableLoss),
      availabilityLoss: asNumber(assumptions.availabilityLoss, fallback.availabilityLoss),
    },
  };
}

function loadDraft(): Assessment | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalize(JSON.parse(raw));
  } catch {
    return null;
  }
}

function blankLoad(): LoadItem {
  return {
    id: `load-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: '',
    quantity: 1,
    watts: Number.NaN,
    hoursPerDay: Number.NaN,
    daysPerWeek: 7,
    surgeFactor: 1,
  };
}

export function useAssessment() {
  const [assessment, setAssessment] = useState<Assessment>(
    () => loadDraft() ?? createDefaultAssessment(),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assessment));
    } catch {
      // Draft persistence is a convenience; the app works without it.
    }
  }, [assessment]);

  const updateLoad = useCallback((id: string, patch: Partial<LoadItem>) => {
    setAssessment((prev) => ({
      ...prev,
      loads: prev.loads.map((load) => (load.id === id ? { ...load, ...patch } : load)),
    }));
  }, []);

  const addLoad = useCallback((preset?: AppliancePreset) => {
    setAssessment((prev) => ({
      ...prev,
      loads: [...prev.loads, preset ? createLoadFromPreset(preset) : blankLoad()],
    }));
  }, []);

  const removeLoad = useCallback((id: string) => {
    setAssessment((prev) => ({ ...prev, loads: prev.loads.filter((load) => load.id !== id) }));
  }, []);

  const updateSolar = useCallback((patch: Partial<SolarInput>) => {
    setAssessment((prev) => ({ ...prev, solar: { ...prev.solar, ...patch } }));
  }, []);

  const updateAssumptions = useCallback((patch: Partial<Assumptions>) => {
    setAssessment((prev) => ({ ...prev, assumptions: { ...prev.assumptions, ...patch } }));
  }, []);

  const applyChemistry = useCallback((chemistry: Assumptions['batteryChemistry']) => {
    const preset = CHEMISTRY_PRESETS[chemistry];
    setAssessment((prev) => ({
      ...prev,
      assumptions: {
        ...prev.assumptions,
        batteryChemistry: chemistry,
        batteryDoD: preset.dod,
        batteryRoundTrip: preset.roundTrip,
        batteryUnitVoltage: preset.unitVoltage,
        batteryUnitWh: preset.unitWh,
        dcBusVoltage: preset.busVoltage,
      },
    }));
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures during reset.
    }
    setAssessment(createDefaultAssessment());
  }, []);

  return {
    assessment,
    updateLoad,
    addLoad,
    removeLoad,
    updateSolar,
    updateAssumptions,
    applyChemistry,
    reset,
  };
}
