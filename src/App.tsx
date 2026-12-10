import { useEffect, useMemo, useState } from 'react';
import { AssumptionsSection } from './components/AssumptionsSection';
import { BrandLogo } from './components/BrandLogo';
import { LoadsSection } from './components/LoadsSection';
import { ReportView } from './components/ReportView';
import { ResultsDashboard } from './components/ResultsDashboard';
import { SolarSection } from './components/SolarSection';
import { computeEfficiency } from './domain/efficiency';
import { computeLoads } from './domain/loads';
import { computeAssessment } from './domain/recommend';
import { validateAssessment } from './domain/validation';
import { useAssessment } from './state/useAssessment';

export default function App() {
  const {
    assessment,
    updateLoad,
    addLoad,
    removeLoad,
    updateSolar,
    updateAssumptions,
    applyChemistry,
    reset,
  } = useAssessment();

  const [view, setView] = useState<'input' | 'report'>('input');
  const [generatedAt, setGeneratedAt] = useState<Date>(() => new Date());

  const validation = useMemo(() => validateAssessment(assessment), [assessment]);
  const result = useMemo(
    () => (validation.canCompute ? computeAssessment(assessment) : null),
    [assessment, validation],
  );
  const loadSummary = useMemo(
    () => computeLoads(assessment.loads, assessment.assumptions.diversityFactor),
    [assessment.loads, assessment.assumptions.diversityFactor],
  );
  const efficiency = useMemo(() => computeEfficiency(assessment.assumptions), [assessment.assumptions]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const openReport = () => {
    if (!result) return;
    setGeneratedAt(new Date());
    setView('report');
  };

  const handleReset = () => {
    if (!window.confirm('Reset all inputs to the defaults? This clears the draft saved in this browser.')) {
      return;
    }
    reset();
    setView('input');
  };

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <BrandLogo />
            <div className="brand-text">
              <strong>
                SolarBridge <span>Nigeria</span>
              </strong>
              <span className="brand-sub">Solar assessment workspace</span>
            </div>
          </div>
          <nav className="app-nav" aria-label="Views">
            <button
              type="button"
              className={`nav-button${view === 'input' ? ' active' : ''}`}
              onClick={() => setView('input')}
            >
              Assessment
            </button>
            <button
              type="button"
              className={`nav-button${view === 'report' ? ' active' : ''}`}
              onClick={openReport}
              disabled={!result}
              title={!result ? 'Complete the required inputs to generate a report' : undefined}
            >
              Report
            </button>
            <button type="button" className="nav-button nav-reset" onClick={handleReset}>
              Reset
            </button>
          </nav>
        </div>
      </header>

      <main className="page" id="main">
        {view === 'report' && result ? (
          <ReportView
            assessment={assessment}
            result={result}
            generatedAt={generatedAt}
            validationNotes={validation.warnings.map((warning) => warning.message)}
            onBack={() => setView('input')}
          />
        ) : (
          <>
            <section className="hero">
              <div>
                <span className="eyebrow">Engineering decision support</span>
                <h1>Size a solar system around your actual load.</h1>
                <p>
                  Preliminary PV, battery and inverter sizing for Nigerian homes and businesses.
                  Transparent calculations, editable assumptions and a printable report. Solar resource
                  values come from you — the tool does not invent irradiance data.
                </p>
              </div>
              <ul className="hero-chips" aria-label="Tool characteristics">
                <li>Daily energy balance</li>
                <li>Units on every figure</li>
                <li>Print-ready report</li>
              </ul>
            </section>

            <div className="sections">
              <LoadsSection
                loads={assessment.loads}
                summary={loadSummary}
                errors={validation.errors}
                onChange={updateLoad}
                onAdd={addLoad}
                onRemove={removeLoad}
              />
              <SolarSection
                solar={assessment.solar}
                errors={validation.errors}
                warnings={validation.warnings}
                onChange={updateSolar}
              />
              <AssumptionsSection
                assumptions={assessment.assumptions}
                efficiency={efficiency}
                errors={validation.errors}
                warnings={validation.warnings}
                onChange={updateAssumptions}
                onChemistryChange={applyChemistry}
              />
              <ResultsDashboard
                result={result}
                validation={validation}
                solar={assessment.solar}
                assumptions={assessment.assumptions}
                onOpenReport={openReport}
              />
            </div>

            <footer className="app-footer">
              <span>
                SolarBridge Nigeria · Preliminary engineering estimate. Not a substitute for a site
                assessment, electrical design or professional installation.
              </span>
              <span>Inputs are saved locally in this browser.</span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
