import { CHEMISTRY_PRESETS, DC_BUS_VOLTAGES } from '../domain/constants';
import type { EfficiencyBreakdown } from '../domain/efficiency';
import { formatPercent } from '../domain/format';
import type { Assumptions } from '../domain/types';
import type { Issue } from '../domain/validation';
import { IssueList, NumericField, PercentField, SectionHeader, SelectField } from './fields';

interface AssumptionsSectionProps {
  assumptions: Assumptions;
  efficiency: EfficiencyBreakdown;
  errors: Issue[];
  warnings: Issue[];
  onChange: (patch: Partial<Assumptions>) => void;
  onChemistryChange: (chemistry: Assumptions['batteryChemistry']) => void;
}

export function AssumptionsSection({
  assumptions,
  efficiency,
  errors,
  warnings,
  onChange,
  onChemistryChange,
}: AssumptionsSectionProps) {
  const assumptionErrors = errors.filter(
    (issue) => issue.path === 'assumptions' || issue.path.startsWith('assumptions.'),
  );
  const assumptionWarnings = warnings.filter((issue) => issue.path.startsWith('assumptions.'));
  const errorFor = (path: string) => assumptionErrors.find((issue) => issue.path === path)?.message;

  return (
    <section className="card" id="assumptions">
      <SectionHeader
        step="3"
        title="Assumptions"
        description="Every value below is editable and is printed in the report."
        aside={<span className="pill pill-outline">Engineering assumptions</span>}
      />

      <div className="efficiency-callout">
        <div className="efficiency-value">
          <span className="eyebrow">Overall PV-to-load efficiency</span>
          <strong>{formatPercent(efficiency.systemEfficiency, 1)}</strong>
        </div>
        <p>
          DC chain {formatPercent(efficiency.dcChainEfficiency, 1)} × inverter{' '}
          {formatPercent(efficiency.inverterEfficiency, 1)} × battery round trip{' '}
          {formatPercent(efficiency.batteryRoundTrip, 1)}. This factor is applied to the solar resource
          when sizing the array.
        </p>
      </div>

      <div className="assumption-groups">
        <section className="assumption-group">
          <h3>Load &amp; inverter</h3>
          <div className="field-grid">
            <PercentField
              label="Diversity factor"
              value={assumptions.diversityFactor}
              onChange={(value) => onChange({ diversityFactor: value })}
              hint="Share of connected load assumed to run at peak. 100% is conservative."
              error={errorFor('assumptions.diversityFactor')}
            />
            <NumericField
              label="Power factor"
              value={assumptions.powerFactor}
              onChange={(value) => onChange({ powerFactor: value })}
              hint="Converts peak watts to inverter VA. 0.9 for mixed loads."
              error={errorFor('assumptions.powerFactor')}
            />
            <PercentField
              label="Inverter safety margin"
              value={assumptions.inverterMargin}
              onChange={(value) => onChange({ inverterMargin: value })}
              hint="Headroom above continuous demand."
              error={errorFor('assumptions.inverterMargin')}
            />
            <PercentField
              label="Inverter efficiency"
              value={assumptions.inverterEfficiency}
              onChange={(value) => onChange({ inverterEfficiency: value })}
              hint="Conversion efficiency of the inverter."
              error={errorFor('assumptions.inverterEfficiency')}
            />
          </div>
        </section>

        <section className="assumption-group">
          <h3>Battery bank</h3>
          <div className="field-grid">
            <SelectField
              label="Battery chemistry"
              value={assumptions.batteryChemistry}
              options={[
                { value: 'lithium', label: CHEMISTRY_PRESETS.lithium.label },
                { value: 'lead-acid', label: CHEMISTRY_PRESETS['lead-acid'].label },
              ]}
              onChange={(value) => onChemistryChange(value as Assumptions['batteryChemistry'])}
              hint={CHEMISTRY_PRESETS[assumptions.batteryChemistry].description}
            />
            <NumericField
              label="Autonomy"
              value={assumptions.autonomyDays}
              onChange={(value) => onChange({ autonomyDays: value })}
              unit="days"
              hint="Days the battery must carry the daily load."
              error={errorFor('assumptions.autonomyDays')}
            />
            <PercentField
              label="Depth of discharge"
              value={assumptions.batteryDoD}
              onChange={(value) => onChange({ batteryDoD: value })}
              hint="Usable share of nominal battery capacity."
              error={errorFor('assumptions.batteryDoD')}
            />
            <PercentField
              label="Round-trip efficiency"
              value={assumptions.batteryRoundTrip}
              onChange={(value) => onChange({ batteryRoundTrip: value })}
              hint="Charging and discharging losses; used in PV sizing."
              error={errorFor('assumptions.batteryRoundTrip')}
            />
            <SelectField
              label="System DC voltage"
              value={String(assumptions.dcBusVoltage)}
              options={DC_BUS_VOLTAGES.map((voltage) => ({ value: String(voltage), label: `${voltage} V` }))}
              onChange={(value) => onChange({ dcBusVoltage: Number(value) })}
              hint="Nominal battery and inverter DC bus voltage."
              error={errorFor('assumptions.dcBusVoltage')}
            />
            <NumericField
              label="Battery unit voltage"
              value={assumptions.batteryUnitVoltage}
              onChange={(value) => onChange({ batteryUnitVoltage: value })}
              unit="V"
              hint="Nominal voltage of one battery module or unit."
              error={errorFor('assumptions.batteryUnitVoltage')}
            />
            <NumericField
              label="Battery unit capacity"
              value={assumptions.batteryUnitWh}
              onChange={(value) => onChange({ batteryUnitWh: value })}
              unit="Wh"
              hint="e.g. 51.2 V × 100 Ah ≈ 5,120 Wh."
              error={errorFor('assumptions.batteryUnitWh')}
            />
          </div>
        </section>

        <section className="assumption-group">
          <h3>PV losses</h3>
          <div className="field-grid">
            <PercentField
              label="Soiling"
              value={assumptions.soilingLoss}
              onChange={(value) => onChange({ soilingLoss: value })}
              hint="Dust and dirt on the modules."
              error={errorFor('assumptions.soilingLoss')}
            />
            <PercentField
              label="Temperature derating"
              value={assumptions.temperatureLoss}
              onChange={(value) => onChange({ temperatureLoss: value })}
              hint="High module temperature; 8–12% typical in Nigeria."
              error={errorFor('assumptions.temperatureLoss')}
            />
            <PercentField
              label="Module mismatch"
              value={assumptions.mismatchLoss}
              onChange={(value) => onChange({ mismatchLoss: value })}
              hint="Difference between modules in a string."
              error={errorFor('assumptions.mismatchLoss')}
            />
            <PercentField
              label="DC cable loss"
              value={assumptions.dcCableLoss}
              onChange={(value) => onChange({ dcCableLoss: value })}
              hint="Resistive losses in DC wiring."
              error={errorFor('assumptions.dcCableLoss')}
            />
            <PercentField
              label="Availability"
              value={assumptions.availabilityLoss}
              onChange={(value) => onChange({ availabilityLoss: value })}
              hint="Downtime for maintenance and faults."
              error={errorFor('assumptions.availabilityLoss')}
            />
          </div>
        </section>
      </div>

      <IssueList issues={assumptionWarnings} variant="warning" />
    </section>
  );
}
