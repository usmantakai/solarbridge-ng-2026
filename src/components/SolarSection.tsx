import type { SolarInput } from '../domain/types';
import type { Issue } from '../domain/validation';
import { IssueList, NumericField, SectionHeader, TextField } from './fields';

interface SolarSectionProps {
  solar: SolarInput;
  errors: Issue[];
  warnings: Issue[];
  onChange: (patch: Partial<SolarInput>) => void;
}

export function SolarSection({ solar, errors, warnings, onChange }: SolarSectionProps) {
  const solarErrors = errors.filter((issue) => issue.path.startsWith('solar.'));
  const solarWarnings = warnings.filter((issue) => issue.path.startsWith('solar.'));
  const errorFor = (path: string) => solarErrors.find((issue) => issue.path === path)?.message;

  return (
    <section className="card" id="solar">
      <SectionHeader
        step="2"
        title="Solar resource"
        description="Enter irradiation values you have looked up for the site. The tool does not generate or estimate them."
        aside={<span className="pill pill-outline">User-supplied data</span>}
      />

      <div className="solar-layout">
        <div className="solar-fields">
          <div className="span-3">
            <TextField
              label="Site location"
              value={solar.location}
              onChange={(value) => onChange({ location: value })}
              placeholder="e.g., Ikeja, Lagos"
              hint="Printed on the report to identify the assessment."
              error={errorFor('solar.location')}
              maxLength={80}
            />
          </div>
          <NumericField
            label="Annual average PSH"
            value={solar.pshAnnual}
            onChange={(value) => onChange({ pshAnnual: value })}
            unit="kWh/m²/day"
            placeholder="e.g., 4.9"
            hint="Long-term average daily irradiation for the site."
            error={errorFor('solar.pshAnnual')}
          />
          <NumericField
            label="Worst-month PSH"
            value={solar.pshWorstMonth}
            onChange={(value) => onChange({ pshWorstMonth: value })}
            unit="kWh/m²/day"
            placeholder="e.g., 3.9"
            hint="Lowest monthly average. Used to size the array."
            error={errorFor('solar.pshWorstMonth')}
          />
          <NumericField
            label="PV module rating"
            value={solar.moduleWp}
            onChange={(value) => onChange({ moduleWp: value })}
            unit="Wp"
            hint="Nameplate rating of one module you plan to use."
            error={errorFor('solar.moduleWp')}
          />
        </div>

        <aside className="source-card">
          <h3>Where to find these values</h3>
          <p>
            Look up daily irradiation in <strong>kWh/m²/day</strong> for the exact site coordinates.
            Record the long-term annual average and the lowest monthly average.
          </p>
          <ul>
            <li>
              <a href="https://globalsolaratlas.info" target="_blank" rel="noreferrer">
                Global Solar Atlas
              </a>{' '}
              — read the daily PV output or GHI for the site.
            </li>
            <li>
              <a href="https://re.jrc.ec.europa.eu/pvg_tools/en/" target="_blank" rel="noreferrer">
                PVGIS
              </a>{' '}
              — use the monthly irradiation table.
            </li>
            <li>
              <a href="https://power.larc.nasa.gov/data-access-viewer/" target="_blank" rel="noreferrer">
                NASA POWER
              </a>{' '}
              — ALLSKY_SFC_SW_DWN monthly averages ÷ days in month.
            </li>
          </ul>
          <p className="footnote">
            SolarBridge does not invent, store or verify solar data. The values you enter here are
            disclosed in the report.
          </p>
        </aside>
      </div>

      <IssueList issues={solarWarnings} variant="warning" />
    </section>
  );
}
