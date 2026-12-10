import { CHEMISTRY_PRESETS, INVERTER_LIMIT_HEADLINE } from '../domain/constants';
import { formatNumber, formatPercent, formatWhole } from '../domain/format';
import type { AssessmentResult } from '../domain/recommend';
import type { Assumptions, SolarInput } from '../domain/types';
import type { ValidationResult } from '../domain/validation';
import { SectionHeader, WarningList } from './fields';

interface ResultsDashboardProps {
  result: AssessmentResult | null;
  validation: ValidationResult;
  solar: SolarInput;
  assumptions: Assumptions;
  onOpenReport: () => void;
}

function safeRatio(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return Number.NaN;
  }
  return numerator / denominator;
}

export function ResultsDashboard({
  result,
  validation,
  solar,
  assumptions,
  onOpenReport,
}: ResultsDashboardProps) {
  if (!result) {
    const visibleErrors = validation.errors.slice(0, 8);
    const remaining = validation.errors.length - visibleErrors.length;
    return (
      <section className="card results-card" id="results">
        <SectionHeader
          step="4"
          title="Preliminary recommendation"
          description="Sizing results appear here as soon as the inputs are complete."
          aside={<span className="pill pill-muted">Awaiting inputs</span>}
        />
        <div className="empty-state">
          <div className="empty-mark" aria-hidden="true">
            !
          </div>
          <div>
            <h3>
              {validation.errors.length === 0
                ? 'Enter your inputs to generate a recommendation.'
                : `${validation.errors.length} input issue${validation.errors.length === 1 ? ' needs' : 's need'} attention`}
            </h3>
            {visibleErrors.length > 0 && (
              <ul className="issue-list issue-list-error">
                {visibleErrors.map((issue) => (
                  <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>
                ))}
                {remaining > 0 && <li>…and {remaining} more.</li>}
              </ul>
            )}
            <p className="footnote">
              This tool requires your appliance schedule, a site location, and the annual and
              worst-month solar resource values. It does not generate irradiance data.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const designDayCoverage = safeRatio(result.pv.designDailyYieldKWh, result.loads.dailyKWh);
  const autonomyProvided = safeRatio(
    result.battery.actualUsableKWh * assumptions.inverterEfficiency,
    result.loads.dailyKWh,
  );
  const sizingApplianceCount = result.loads.perLoad.length;
  const recommendedVA = result.inverter.recommendedVA;

  return (
    <section className="card results-card" id="results">
      <SectionHeader
        step="4"
        title="Preliminary system recommendation"
        description={`Array sized on the worst-month resource (${formatNumber(solar.pshWorstMonth, 2)} kWh/m²/day); annual yield uses the annual average (${formatNumber(solar.pshAnnual, 2)} kWh/m²/day).`}
        aside={<span className="pill pill-good">Estimate ready</span>}
      />

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi-label">Daily energy</span>
          <strong className="kpi-value">{formatNumber(result.loads.dailyKWh, 2)} kWh</strong>
          <span className="kpi-note">{formatWhole(result.loads.annualKWh)} kWh per year</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Monthly energy</span>
          <strong className="kpi-value">{formatNumber(result.loads.monthlyKWh, 1)} kWh</strong>
          <span className="kpi-note">average month (365 ÷ 12 days)</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Peak demand</span>
          <strong className="kpi-value">{formatWhole(result.loads.peakDemandW)} W</strong>
          <span className="kpi-note">at {formatPercent(assumptions.diversityFactor)} diversity</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Connected load</span>
          <strong className="kpi-value">{formatWhole(result.loads.connectedW)} W</strong>
          <span className="kpi-note">
            {sizingApplianceCount} appliance line{sizingApplianceCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      <div className="recommendation-grid">
        <article className="system-card">
          <div className="system-card-head">
            <span className="system-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
              </svg>
            </span>
            <span className="eyebrow">Solar array</span>
          </div>
          <strong className="system-value">{formatNumber(result.pv.installedKWp, 2)} kWp</strong>
          <p className="system-sub">
            {result.pv.modulesRequired} × {formatWhole(solar.moduleWp)} Wp modules
          </p>
          <dl className="detail-list">
            <div>
              <dt>Required before rounding</dt>
              <dd>{formatNumber(result.pv.requiredKWp, 2)} kWp</dd>
            </div>
            <div>
              <dt>Design-month yield</dt>
              <dd>{formatNumber(result.pv.designDailyYieldKWh, 2)} kWh/day</dd>
            </div>
            <div>
              <dt>Annual yield</dt>
              <dd>{formatWhole(result.pv.annualYieldKWh)} kWh</dd>
            </div>
            <div>
              <dt>Annual demand coverage</dt>
              <dd>{formatPercent(result.pv.annualCoverage)}</dd>
            </div>
          </dl>
        </article>

        <article className="system-card">
          <div className="system-card-head">
            <span className="system-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="7" width="16" height="10" rx="2" />
                <path d="M21 10v4M6 10v4M10 10v4M14 10v4" />
              </svg>
            </span>
            <span className="eyebrow">Battery bank</span>
          </div>
          <strong className="system-value">{formatNumber(result.battery.actualNominalKWh, 2)} kWh</strong>
          <p className="system-sub">
            {formatNumber(result.battery.actualUsableKWh, 2)} kWh usable at{' '}
            {formatPercent(assumptions.batteryDoD)} depth of discharge
          </p>
          <dl className="detail-list">
            <div>
              <dt>Configuration</dt>
              <dd>
                {result.battery.parallelStrings} string{result.battery.parallelStrings === 1 ? '' : 's'} ×{' '}
                {result.battery.seriesPerString} unit{result.battery.seriesPerString === 1 ? '' : 's'}
              </dd>
            </div>
            <div>
              <dt>Bank voltage</dt>
              <dd>{formatNumber(result.battery.bankVoltage, 1)} V</dd>
            </div>
            <div>
              <dt>Unit rating</dt>
              <dd>
                {formatNumber(assumptions.batteryUnitVoltage, 1)} V / {formatWhole(assumptions.batteryUnitWh)} Wh
              </dd>
            </div>
            <div>
              <dt>Autonomy provided</dt>
              <dd>{formatNumber(autonomyProvided, 1)} days</dd>
            </div>
          </dl>
        </article>

        <article className="system-card">
          <div className="system-card-head">
            <span className="system-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M13 2 5 14h6l-1 8 8-12h-6l1-8Z" />
              </svg>
            </span>
            <span className="eyebrow">Inverter</span>
          </div>
          {recommendedVA === null ? (
            <>
              <strong className="system-value system-value-limit">{INVERTER_LIMIT_HEADLINE}</strong>
              <p className="system-sub">
                No supported inverter recommendation is made at this capacity.
              </p>
            </>
          ) : (
            <>
              <strong className="system-value">{formatWhole(recommendedVA)} VA</strong>
              <p className="system-sub">next standard size above demand</p>
            </>
          )}
          <dl className="detail-list">
            <div>
              <dt>Continuous demand</dt>
              <dd>
                {formatWhole(result.inverter.continuousVA)} VA ({formatWhole(result.loads.peakDemandW)} W at{' '}
                {formatNumber(assumptions.powerFactor, 2)} PF)
              </dd>
            </div>
            <div>
              <dt>Surge demand</dt>
              <dd>
                {formatWhole(result.inverter.surgeVA)} VA ({formatWhole(result.loads.surgeDemandW)} W)
              </dd>
            </div>
            <div>
              <dt>Sizing target</dt>
              <dd>{formatWhole(result.inverter.targetVA)} VA</dd>
            </div>
            <div>
              <dt>Safety margin</dt>
              <dd>{formatPercent(assumptions.inverterMargin)}</dd>
            </div>
          </dl>
          {recommendedVA === null && (
            <p className="system-limit-note">
              Required capacity is <strong>{formatWhole(result.inverter.targetVA)} VA</strong>, above
              this tool's {formatNumber(result.inverter.supportedMaxVA / 1000, 0)} kVA preliminary range.
              The application cannot provide a supported inverter recommendation at this capacity.
              Engage a qualified engineer to specify the inverter through a commercial design.
            </p>
          )}
        </article>
      </div>

      <div className="checks">
        <h3>Design checks</h3>
        {result.warnings.length > 0 ? (
          <WarningList messages={result.warnings} />
        ) : (
          <p className="check-ok">No design warnings were raised for these inputs.</p>
        )}
        <ul className="pass-list">
          <li>
            Design-month array yield covers <strong>{formatPercent(designDayCoverage)}</strong> of daily
            demand.
          </li>
          <li>
            Usable battery capacity provides <strong>{formatNumber(autonomyProvided, 1)} days</strong> of
            autonomy against {formatNumber(assumptions.autonomyDays, 1)} requested.
          </li>
          {recommendedVA === null ? (
            <li className="pass-list-limit">
              Inverter sizing target is <strong>{formatWhole(result.inverter.targetVA)} VA</strong>, above
              the {formatNumber(result.inverter.supportedMaxVA / 1000, 0)} kVA preliminary range. No
              supported inverter recommendation is made; commercial design is required.
            </li>
          ) : (
            <li>Recommended inverter equals or exceeds the larger of continuous and surge demand.</li>
          )}
        </ul>
      </div>

      <div className="assumptions-applied">
        <h3>Assumptions applied</h3>
        <dl className="summary-grid">
          <div>
            <dt>System efficiency</dt>
            <dd>{formatPercent(result.efficiency.systemEfficiency, 1)}</dd>
          </div>
          <div>
            <dt>Battery chemistry</dt>
            <dd>{CHEMISTRY_PRESETS[assumptions.batteryChemistry].label}</dd>
          </div>
          <div>
            <dt>Autonomy requested</dt>
            <dd>{formatNumber(assumptions.autonomyDays, 1)} days</dd>
          </div>
          <div>
            <dt>Depth of discharge</dt>
            <dd>{formatPercent(assumptions.batteryDoD)}</dd>
          </div>
          <div>
            <dt>Round-trip efficiency</dt>
            <dd>{formatPercent(assumptions.batteryRoundTrip)}</dd>
          </div>
          <div>
            <dt>System DC voltage</dt>
            <dd>{formatWhole(assumptions.dcBusVoltage)} V</dd>
          </div>
          <div>
            <dt>Power factor</dt>
            <dd>{formatNumber(assumptions.powerFactor, 2)}</dd>
          </div>
          <div>
            <dt>Diversity factor</dt>
            <dd>{formatPercent(assumptions.diversityFactor)}</dd>
          </div>
          <div>
            <dt>Annual / worst-month PSH</dt>
            <dd>
              {formatNumber(solar.pshAnnual, 2)} / {formatNumber(solar.pshWorstMonth, 2)} kWh/m²/day
            </dd>
          </div>
        </dl>
      </div>

      <div className="disclosure">
        <p>
          <strong>Preliminary estimate.</strong> This is a daily energy-balance calculation, not a
          detailed design. It does not model hourly load profiles, shading, tilt or azimuth, hourly
          temperature, battery C-rates, cable voltage drop, or local code requirements. Solar resource
          values were supplied by you and are not verified by this tool. Confirm the design with a site
          assessment and a qualified installer before purchase or installation.
        </p>
      </div>

      <div className="results-actions">
        <button type="button" className="button button-primary" onClick={onOpenReport}>
          Open printable report
        </button>
        <span className="footnote">Print or save as PDF from the report view.</span>
      </div>
    </section>
  );
}
