import { APP_VERSION, CHEMISTRY_PRESETS, INVERTER_LIMIT_HEADLINE } from '../domain/constants';
import { formatNumber, formatPercent, formatWhole } from '../domain/format';
import { energyPerDayKWh } from '../domain/loads';
import type { AssessmentResult } from '../domain/recommend';
import type { Assessment } from '../domain/types';
import { BrandLogo } from './BrandLogo';

interface ReportViewProps {
  assessment: Assessment;
  result: AssessmentResult;
  generatedAt: Date;
  validationNotes: string[];
  onBack: () => void;
}

export function ReportView({
  assessment,
  result,
  generatedAt,
  validationNotes,
  onBack,
}: ReportViewProps) {
  const { loads, solar, assumptions } = assessment;
  const { pv, battery, inverter } = result;
  const generatedLabel = generatedAt.toLocaleString('en-NG', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  return (
    <div className="report-shell">
      <div className="report-toolbar no-print">
        <button type="button" className="button button-ghost" onClick={onBack}>
          ← Back to assessment
        </button>
        <div className="report-toolbar-actions">
          <span className="footnote">Use the print dialog to save this report as a PDF.</span>
          <button type="button" className="button button-primary" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
        </div>
      </div>

      <article className="report">
        <header className="report-head">
          <div className="report-brand">
            <BrandLogo size={40} />
            <div>
              <strong>SolarBridge Nigeria</strong>
              <span>Preliminary solar assessment · v{APP_VERSION}</span>
            </div>
          </div>
          <div className="report-meta">
            <span>Generated {generatedLabel}</span>
            <span>Decision-support estimate</span>
          </div>
          <h1>Solar energy assessment — {solar.location.trim()}</h1>
          <p className="report-subtitle">
            Preliminary PV array, battery bank and inverter sizing based on a daily energy balance.
          </p>
        </header>

        <div className="report-notice">
          <strong>Preliminary estimate.</strong> This report supports early decisions only. It is not a
          substitute for a site assessment, electrical design, safety checks, permitting or professional
          installation. All results depend on the inputs and assumptions listed below.
        </div>

        <section className="report-section">
          <h2>1. Site and solar resource</h2>
          <div className="report-table-wrap">
          <table className="report-table">
            <tbody>
              <tr>
                <th scope="row">Site location</th>
                <td>{solar.location.trim()}</td>
              </tr>
              <tr>
                <th scope="row">Annual average daily PSH</th>
                <td>{formatNumber(solar.pshAnnual, 2)} kWh/m²/day</td>
              </tr>
              <tr>
                <th scope="row">Worst-month daily PSH</th>
                <td>{formatNumber(solar.pshWorstMonth, 2)} kWh/m²/day</td>
              </tr>
              <tr>
                <th scope="row">PV module rating</th>
                <td>{formatWhole(solar.moduleWp)} Wp</td>
              </tr>
            </tbody>
          </table>
          </div>
          <p className="report-note">
            Solar resource values were supplied by the user from the source of their choice. SolarBridge
            Nigeria does not generate, store or verify irradiance data. The array is sized on the
            worst-month value; the annual yield uses the annual average.
          </p>
        </section>

        <section className="report-section">
          <h2>2. Load schedule</h2>
          <div className="report-table-wrap">
          <table className="report-table report-table-loads">
            <thead>
              <tr>
                <th scope="col">Appliance</th>
                <th scope="col" className="num">
                  Qty
                </th>
                <th scope="col" className="num">
                  Watts each
                </th>
                <th scope="col" className="num">
                  Hours/day
                </th>
                <th scope="col" className="num">
                  Days/week
                </th>
                <th scope="col" className="num">
                  Surge ×
                </th>
                <th scope="col" className="num">
                  kWh/day
                </th>
              </tr>
            </thead>
            <tbody>
              {loads.map((load) => (
                <tr key={load.id}>
                  <td>{load.name.trim() || 'Appliance'}</td>
                  <td className="num">{formatNumber(load.quantity, 0)}</td>
                  <td className="num">{formatNumber(load.watts, 2)}</td>
                  <td className="num">{formatNumber(load.hoursPerDay, 1)}</td>
                  <td className="num">{formatNumber(load.daysPerWeek, 0)}</td>
                  <td className="num">{formatNumber(load.surgeFactor, 1)}</td>
                  <td className="num">{formatNumber(energyPerDayKWh(load), 2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={6}>
                  Total daily energy
                </th>
                <td className="num">{formatNumber(result.loads.dailyKWh, 2)}</td>
              </tr>
              <tr>
                <th scope="row" colSpan={6}>
                  Connected load
                </th>
                <td className="num">{formatWhole(result.loads.connectedW)} W</td>
              </tr>
            </tfoot>
          </table>
          </div>
          <p className="report-table-hint no-print">Swipe the table sideways to see every column.</p>
        </section>

        <section className="report-section">
          <h2>3. Assumptions</h2>
          <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Assumption</th>
                <th scope="col">Value</th>
                <th scope="col">Basis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Diversity factor</th>
                <td>{formatPercent(assumptions.diversityFactor)}</td>
                <td>Share of connected load assumed to run simultaneously</td>
              </tr>
              <tr>
                <th scope="row">Power factor</th>
                <td>{formatNumber(assumptions.powerFactor, 2)}</td>
                <td>Converts peak watts to inverter VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter safety margin</th>
                <td>{formatPercent(assumptions.inverterMargin)}</td>
                <td>Headroom above continuous demand</td>
              </tr>
              <tr>
                <th scope="row">Inverter efficiency</th>
                <td>{formatPercent(assumptions.inverterEfficiency)}</td>
                <td>DC to AC conversion</td>
              </tr>
              <tr>
                <th scope="row">Autonomy</th>
                <td>{formatNumber(assumptions.autonomyDays, 1)} days</td>
                <td>Battery days required to carry the daily load</td>
              </tr>
              <tr>
                <th scope="row">Battery chemistry</th>
                <td>{CHEMISTRY_PRESETS[assumptions.batteryChemistry].label}</td>
                <td>Selected chemistry preset</td>
              </tr>
              <tr>
                <th scope="row">Depth of discharge</th>
                <td>{formatPercent(assumptions.batteryDoD)}</td>
                <td>Usable share of nominal battery capacity</td>
              </tr>
              <tr>
                <th scope="row">Battery round-trip efficiency</th>
                <td>{formatPercent(assumptions.batteryRoundTrip)}</td>
                <td>Charging and discharging losses</td>
              </tr>
              <tr>
                <th scope="row">System DC voltage</th>
                <td>{formatWhole(assumptions.dcBusVoltage)} V</td>
                <td>Nominal battery and inverter DC bus</td>
              </tr>
              <tr>
                <th scope="row">Battery unit</th>
                <td>
                  {formatNumber(assumptions.batteryUnitVoltage, 1)} V /{' '}
                  {formatWhole(assumptions.batteryUnitWh)} Wh
                </td>
                <td>One battery module or unit</td>
              </tr>
              <tr>
                <th scope="row">Soiling loss</th>
                <td>{formatPercent(assumptions.soilingLoss)}</td>
                <td>Dust and dirt on modules</td>
              </tr>
              <tr>
                <th scope="row">Temperature derating</th>
                <td>{formatPercent(assumptions.temperatureLoss)}</td>
                <td>High module operating temperature</td>
              </tr>
              <tr>
                <th scope="row">Module mismatch</th>
                <td>{formatPercent(assumptions.mismatchLoss)}</td>
                <td>Variation between modules in a string</td>
              </tr>
              <tr>
                <th scope="row">DC cable loss</th>
                <td>{formatPercent(assumptions.dcCableLoss)}</td>
                <td>Resistive losses in DC wiring</td>
              </tr>
              <tr>
                <th scope="row">Availability</th>
                <td>{formatPercent(assumptions.availabilityLoss)}</td>
                <td>Downtime for maintenance and faults</td>
              </tr>
            </tbody>
          </table>
          </div>
        </section>

        <section className="report-section">
          <h2>4. Results</h2>
          <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col" className="num">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Daily energy demand</th>
                <td className="num">{formatNumber(result.loads.dailyKWh, 2)} kWh/day</td>
              </tr>
              <tr>
                <th scope="row">Average monthly energy</th>
                <td className="num">{formatNumber(result.loads.monthlyKWh, 1)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Annual energy demand</th>
                <td className="num">{formatWhole(result.loads.annualKWh)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Connected load</th>
                <td className="num">{formatWhole(result.loads.connectedW)} W</td>
              </tr>
              <tr>
                <th scope="row">Estimated peak demand</th>
                <td className="num">{formatWhole(result.loads.peakDemandW)} W</td>
              </tr>
              <tr>
                <th scope="row">Surge demand (largest motor starting)</th>
                <td className="num">{formatWhole(result.loads.surgeDemandW)} W</td>
              </tr>
              <tr>
                <th scope="row">Overall PV-to-load efficiency</th>
                <td className="num">{formatPercent(result.efficiency.systemEfficiency, 1)}</td>
              </tr>
              <tr>
                <th scope="row">PV required (before module rounding)</th>
                <td className="num">{formatNumber(pv.requiredKWp, 2)} kWp</td>
              </tr>
              <tr>
                <th scope="row">PV installed</th>
                <td className="num">
                  {formatNumber(pv.installedKWp, 2)} kWp ({pv.modulesRequired} modules)
                </td>
              </tr>
              <tr>
                <th scope="row">Design-month PV yield</th>
                <td className="num">{formatNumber(pv.designDailyYieldKWh, 2)} kWh/day</td>
              </tr>
              <tr>
                <th scope="row">Annual PV yield</th>
                <td className="num">{formatWhole(pv.annualYieldKWh)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Annual demand coverage</th>
                <td className="num">{formatPercent(pv.annualCoverage)}</td>
              </tr>
              <tr>
                <th scope="row">Battery nominal capacity (required)</th>
                <td className="num">{formatNumber(battery.nominalRequiredKWh, 2)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Battery bank installed</th>
                <td className="num">
                  {formatNumber(battery.actualNominalKWh, 2)} kWh nominal /{' '}
                  {formatNumber(battery.actualUsableKWh, 2)} kWh usable
                </td>
              </tr>
              <tr>
                <th scope="row">Battery configuration</th>
                <td className="num">
                  {battery.parallelStrings} strings × {battery.seriesPerString} units,{' '}
                  {formatNumber(battery.bankVoltage, 1)} V
                </td>
              </tr>
              <tr>
                <th scope="row">Inverter continuous demand</th>
                <td className="num">{formatWhole(inverter.continuousVA)} VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter surge demand</th>
                <td className="num">{formatWhole(inverter.surgeVA)} VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter recommended</th>
                <td className={inverter.recommendedVA === null ? 'report-limit-value' : 'num'}>
                  {inverter.recommendedVA === null
                    ? INVERTER_LIMIT_HEADLINE
                    : `${formatWhole(inverter.recommendedVA)} VA`}
                </td>
              </tr>
            </tbody>
          </table>
          </div>
          {inverter.recommendedVA === null && (
            <p className="report-note">
              Required inverter capacity is <strong>{formatWhole(inverter.targetVA)} VA</strong>, above
              the {formatNumber(inverter.supportedMaxVA / 1000, 0)} kVA preliminary range. The application
              cannot provide a supported inverter recommendation at this capacity. The inverter must be
              specified through a commercial design by a qualified engineer.
            </p>
          )}
        </section>

        <section className="report-section">
          <h2>5. Method and substituted values</h2>
          <div className="report-table-wrap">
          <table className="report-table report-table-formulas">
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">Relationship</th>
                <th scope="col">Substitution</th>
                <th scope="col" className="num">
                  Result
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Daily energy</th>
                <td>Σ (qty × W × h/day × days/week ÷ 7) ÷ 1000</td>
                <td>Sum of {loads.length} appliance rows</td>
                <td className="num">{formatNumber(result.loads.dailyKWh, 2)} kWh/day</td>
              </tr>
              <tr>
                <th scope="row">Peak demand</th>
                <td>Connected load × diversity factor</td>
                <td>
                  {formatWhole(result.loads.connectedW)} W × {formatPercent(assumptions.diversityFactor)}
                </td>
                <td className="num">{formatWhole(result.loads.peakDemandW)} W</td>
              </tr>
              <tr>
                <th scope="row">Surge demand</th>
                <td>Peak demand + largest motor surge</td>
                <td>
                  {formatWhole(result.loads.peakDemandW)} W +{' '}
                  {formatWhole(result.loads.largestSurgeExtraW)} W
                </td>
                <td className="num">{formatWhole(result.loads.surgeDemandW)} W</td>
              </tr>
              <tr>
                <th scope="row">System efficiency</th>
                <td>DC loss chain × inverter efficiency × battery round trip</td>
                <td>
                  {formatPercent(result.efficiency.dcChainEfficiency, 1)} ×{' '}
                  {formatPercent(result.efficiency.inverterEfficiency)} ×{' '}
                  {formatPercent(result.efficiency.batteryRoundTrip)}
                </td>
                <td className="num">{formatPercent(result.efficiency.systemEfficiency, 1)}</td>
              </tr>
              <tr>
                <th scope="row">PV required</th>
                <td>Daily energy ÷ (worst-month PSH × system efficiency)</td>
                <td>
                  {formatNumber(result.loads.dailyKWh, 2)} ÷ ({formatNumber(solar.pshWorstMonth, 2)} ×{' '}
                  {formatNumber(result.efficiency.systemEfficiency, 4)})
                </td>
                <td className="num">{formatNumber(pv.requiredKWp, 2)} kWp</td>
              </tr>
              <tr>
                <th scope="row">Modules</th>
                <td>⌈PV required × 1000 ÷ module rating⌉</td>
                <td>
                  ⌈{formatNumber(pv.requiredKWp, 2)} × 1000 ÷ {formatWhole(solar.moduleWp)}⌉
                </td>
                <td className="num">
                  {pv.modulesRequired} ({formatNumber(pv.installedKWp, 2)} kWp)
                </td>
              </tr>
              <tr>
                <th scope="row">Design-month yield</th>
                <td>PV installed × worst-month PSH × system efficiency</td>
                <td>
                  {formatNumber(pv.installedKWp, 2)} × {formatNumber(solar.pshWorstMonth, 2)} ×{' '}
                  {formatNumber(result.efficiency.systemEfficiency, 4)}
                </td>
                <td className="num">{formatNumber(pv.designDailyYieldKWh, 2)} kWh/day</td>
              </tr>
              <tr>
                <th scope="row">Annual yield</th>
                <td>PV installed × annual PSH × 365 × system efficiency</td>
                <td>
                  {formatNumber(pv.installedKWp, 2)} × {formatNumber(solar.pshAnnual, 2)} × 365 ×{' '}
                  {formatNumber(result.efficiency.systemEfficiency, 4)}
                </td>
                <td className="num">{formatWhole(pv.annualYieldKWh)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Usable battery required</th>
                <td>Daily energy × autonomy ÷ inverter efficiency</td>
                <td>
                  {formatNumber(result.loads.dailyKWh, 2)} × {formatNumber(assumptions.autonomyDays, 1)} ÷{' '}
                  {formatNumber(assumptions.inverterEfficiency, 2)}
                </td>
                <td className="num">{formatNumber(battery.usableRequiredKWh, 2)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Nominal battery required</th>
                <td>Usable required ÷ depth of discharge</td>
                <td>
                  {formatNumber(battery.usableRequiredKWh, 2)} ÷ {formatNumber(assumptions.batteryDoD, 2)}
                </td>
                <td className="num">{formatNumber(battery.nominalRequiredKWh, 2)} kWh</td>
              </tr>
              <tr>
                <th scope="row">Battery configuration</th>
                <td>
                  Series = round(DC bus ÷ unit V); strings = ⌈nominal ÷ (series × unit Wh)⌉
                </td>
                <td>
                  {formatWhole(assumptions.dcBusVoltage)} ÷ {formatNumber(assumptions.batteryUnitVoltage, 1)};{' '}
                  {formatNumber(battery.nominalRequiredKWh, 2)} × 1000 ÷ (
                  {battery.seriesPerString} × {formatWhole(assumptions.batteryUnitWh)})
                </td>
                <td className="num">
                  {battery.parallelStrings} × {battery.seriesPerString} units
                </td>
              </tr>
              <tr>
                <th scope="row">Inverter continuous</th>
                <td>Peak demand ÷ power factor</td>
                <td>
                  {formatWhole(result.loads.peakDemandW)} ÷ {formatNumber(assumptions.powerFactor, 2)}
                </td>
                <td className="num">{formatWhole(inverter.continuousVA)} VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter with margin</th>
                <td>Continuous demand × (1 + safety margin)</td>
                <td>
                  {formatWhole(inverter.continuousVA)} × (1 + {formatNumber(assumptions.inverterMargin, 2)})
                </td>
                <td className="num">{formatWhole(inverter.requiredContinuousVA)} VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter surge</th>
                <td>Surge demand ÷ power factor</td>
                <td>
                  {formatWhole(result.loads.surgeDemandW)} ÷ {formatNumber(assumptions.powerFactor, 2)}
                </td>
                <td className="num">{formatWhole(inverter.surgeVA)} VA</td>
              </tr>
              <tr>
                <th scope="row">Inverter recommended</th>
                <td>
                  Next standard size ≥ max(margin demand, surge demand)
                  {inverter.recommendedVA === null &&
                    `; above the ${formatNumber(inverter.supportedMaxVA / 1000, 0)} kVA range`}
                </td>
                <td>
                  max({formatWhole(inverter.requiredContinuousVA)}, {formatWhole(inverter.surgeVA)})
                  {inverter.recommendedVA === null && ` = ${formatWhole(inverter.targetVA)} VA`}
                </td>
                <td className={inverter.recommendedVA === null ? 'report-limit-value' : 'num'}>
                  {inverter.recommendedVA === null
                    ? INVERTER_LIMIT_HEADLINE
                    : `${formatWhole(inverter.recommendedVA)} VA`}
                </td>
              </tr>
            </tbody>
          </table>
          </div>
        </section>

        <section className="report-section">
          <h2>6. Review notes</h2>
          {result.warnings.length === 0 && validationNotes.length === 0 ? (
            <p className="report-note">No design warnings or data plausibility notes were raised.</p>
          ) : (
            <>
              {result.warnings.length > 0 && (
                <>
                  <h3>Design checks</h3>
                  <ul className="report-list">
                    {result.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </>
              )}
              {validationNotes.length > 0 && (
                <>
                  <h3>Data plausibility notes</h3>
                  <ul className="report-list">
                    {validationNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </section>

        <section className="report-section">
          <h2>7. Limitations</h2>
          <ol className="report-list report-list-numbered">
            <li>
              Daily energy-balance method using monthly average solar resource values. No hourly
              simulation, load profile or day-to-day variability is modelled.
            </li>
            <li>
              Irradiation data is supplied by the user and is not verified. Shading, tilt, azimuth,
              horizon and soiling patterns specific to the site are not modelled.
            </li>
            <li>
              Losses are user-selected percentages applied uniformly; module temperature is not modelled
              hour by hour.
            </li>
            <li>
              Battery sizing uses energy capacity only. Discharge C-rate, temperature derating, cycle
              life, ageing and manufacturer limits are not verified.
            </li>
            <li>
              Inverter sizing uses a simplified surge model for the largest motor and a standard size list.
              Recommendations are limited to 20 kVA; larger targets require commercial design. Manufacturer
              surge curves and parallel inverter operation are not modelled.
            </li>
            <li>
              No cable voltage drop, protection coordination, earthing, structural mounting, metering or
              grid-interconnection design is included.
            </li>
            <li>No cost, payback or financing analysis is included.</li>
            <li>
              This report is not a substitute for a site survey, electrical design, safety checks,
              permitting or professional installation.
            </li>
          </ol>
        </section>

        <section className="report-section">
          <h2>8. Disclaimer</h2>
          <p className="report-note">
            SolarBridge Nigeria provides engineering decision support. Results are preliminary estimates
            that depend entirely on the inputs and assumptions above. Verify all figures independently and
            engage a qualified solar engineer or installer before purchasing equipment or carrying out
            installation.
          </p>
        </section>

        <footer className="report-footer">
          <span>SolarBridge Nigeria · Preliminary solar assessment · v{APP_VERSION}</span>
          <span>{generatedLabel}</span>
        </footer>
      </article>
    </div>
  );
}
