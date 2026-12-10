import { APPLIANCE_PRESETS, type AppliancePreset } from '../domain/constants';
import { formatNumber, formatWhole } from '../domain/format';
import { energyPerDayKWh, type LoadSummary } from '../domain/loads';
import type { LoadItem } from '../domain/types';
import type { Issue } from '../domain/validation';
import { IssueList, NumericField, SectionHeader } from './fields';

interface LoadsSectionProps {
  loads: LoadItem[];
  summary: LoadSummary;
  errors: Issue[];
  onChange: (id: string, patch: Partial<LoadItem>) => void;
  onAdd: (preset?: AppliancePreset) => void;
  onRemove: (id: string) => void;
}

export function LoadsSection({ loads, summary, errors, onChange, onAdd, onRemove }: LoadsSectionProps) {
  const loadErrors = errors.filter((issue) => issue.path === 'loads' || issue.path.startsWith('loads.'));
  const errorPaths = new Set(loadErrors.map((issue) => issue.path));

  const handlePreset = (value: string) => {
    if (value === '') return;
    onAdd(APPLIANCE_PRESETS[Number(value)]);
  };

  return (
    <section className="card" id="loads">
      <SectionHeader
        step="1"
        title="Appliance loads"
        description="Build your load schedule. Energy values update as you type."
        aside={
          <div className="totals">
            <div className="total">
              <span>Connected load</span>
              <strong>{formatWhole(summary.connectedW)} W</strong>
            </div>
            <div className="total">
              <span>Peak demand</span>
              <strong>{formatWhole(summary.peakDemandW)} W</strong>
            </div>
            <div className="total total-accent">
              <span>Daily energy</span>
              <strong>{formatNumber(summary.dailyKWh, 2)} kWh</strong>
            </div>
          </div>
        }
      />

      <div className="toolbar">
        <div className="toolbar-actions">
          <label className="add-select-wrap">
            <span className="sr-only">Add a typical appliance</span>
            <select className="add-select" value="" onChange={(event) => handlePreset(event.target.value)}>
              <option value="">Add typical appliance…</option>
              {APPLIANCE_PRESETS.map((preset, index) => (
                <option key={preset.name} value={index}>
                  {preset.name} — {preset.watts} W
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="button button-ghost" onClick={() => onAdd()}>
            + Blank row
          </button>
        </div>
        <p className="toolbar-note">
          Typical values are guidance only — confirm each rating against the appliance label.
        </p>
      </div>

      <div className="table-scroll">
        <table className="load-table">
          <thead>
            <tr>
              <th scope="col" className="col-name">
                Appliance
              </th>
              <th scope="col">Qty</th>
              <th scope="col">Rated power (W)</th>
              <th scope="col">Hours/day</th>
              <th scope="col">Days/week</th>
              <th scope="col">
                <abbr title="Starting current multiplier for motor loads">Surge ×</abbr>
              </th>
              <th scope="col" className="col-energy">
                Energy (kWh/day)
              </th>
              <th scope="col">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loads.length === 0 && (
              <tr className="row-empty">
                <td colSpan={8} className="empty-row">
                  No appliances yet. Add a typical appliance or a blank row to begin.
                </td>
              </tr>
            )}
            {loads.map((load) => {
              const daily = energyPerDayKWh(load);
              const base = `loads.${load.id}`;
              return (
                <tr key={load.id}>
                  <td data-label="Appliance">
                    <input
                      className="cell-input cell-name"
                      type="text"
                      value={load.name}
                      placeholder="Appliance name"
                      aria-label="Appliance name"
                      onChange={(event) => onChange(load.id, { name: event.target.value })}
                    />
                  </td>
                  <td data-label="Qty">
                    <NumericField
                      label={`${load.name || 'Appliance'} quantity`}
                      value={load.quantity}
                      onChange={(value) => onChange(load.id, { quantity: value })}
                      hideLabel
                      compact
                      invalid={errorPaths.has(`${base}.quantity`)}
                    />
                  </td>
                  <td data-label="Rated power (W)">
                    <NumericField
                      label={`${load.name || 'Appliance'} rated power in watts`}
                      value={load.watts}
                      onChange={(value) => onChange(load.id, { watts: value })}
                      hideLabel
                      compact
                      placeholder="W"
                      invalid={errorPaths.has(`${base}.watts`)}
                    />
                  </td>
                  <td data-label="Hours/day">
                    <NumericField
                      label={`${load.name || 'Appliance'} hours per day`}
                      value={load.hoursPerDay}
                      onChange={(value) => onChange(load.id, { hoursPerDay: value })}
                      hideLabel
                      compact
                      placeholder="h"
                      invalid={errorPaths.has(`${base}.hoursPerDay`)}
                    />
                  </td>
                  <td data-label="Days/week">
                    <NumericField
                      label={`${load.name || 'Appliance'} days per week`}
                      value={load.daysPerWeek}
                      onChange={(value) => onChange(load.id, { daysPerWeek: value })}
                      hideLabel
                      compact
                      placeholder="d"
                      invalid={errorPaths.has(`${base}.daysPerWeek`)}
                    />
                  </td>
                  <td data-label="Surge ×">
                    <NumericField
                      label={`${load.name || 'Appliance'} surge factor`}
                      value={load.surgeFactor}
                      onChange={(value) => onChange(load.id, { surgeFactor: value })}
                      hideLabel
                      compact
                      placeholder="1"
                      invalid={errorPaths.has(`${base}.surgeFactor`)}
                    />
                  </td>
                  <td className="cell-energy" data-label="Energy (kWh/day)">{formatNumber(daily, 2)}</td>
                  <td>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remove ${load.name || 'appliance'}`}
                      title="Remove row"
                      onClick={() => onRemove(load.id)}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="notes">
        <p>
          <strong>Hours/day</strong> is the time the appliance actually draws its rated power. For
          refrigerators and air conditioners, enter compressor run-time, not 24 hours.
        </p>
        <p>
          <strong>Surge ×</strong> covers motor starting current. Use 2–4 for compressors, pumps and
          other motors; 1 for lights and electronics.
        </p>
        <p>
          <strong>Peak demand</strong> = connected load × diversity factor (set in assumptions; 100% by
          default, which assumes every appliance may run at once).
        </p>
      </div>

      <IssueList issues={loadErrors} variant="error" />
    </section>
  );
}
