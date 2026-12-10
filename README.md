# SolarBridge Nigeria

Preliminary solar PV, battery and inverter sizing for Nigerian homes and small businesses.

SolarBridge Nigeria is a decision-support tool. It turns a user-entered load schedule, site solar
resource and engineering assumptions into a transparent system recommendation and a printable
assessment report. All calculations run locally in the browser. **No generative AI is used in the
calculation path, and no solar irradiance data is bundled, cached or fabricated by the app.**

> **Important:** Outputs are preliminary estimates. They are not a substitute for a site assessment,
> electrical design, safety checks, permitting or professional installation.

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # local dev server
npm test           # domain unit tests
npm run build      # type-check and production build
npm run preview    # serve the production build
```

The app stores the current draft in `localStorage` under `solarbridge.assessment.v1`. Use **Reset** to
clear it.

## What the MVP does

- Appliance load schedule with quantity, rated power, hours/day, days/week and motor surge factor.
- Daily, monthly and annual energy demand.
- Connected load, diversified peak demand and surge demand.
- Daily energy-balance PV array sizing, module count and design-month/annual yield.
- Battery bank sizing with usable/nominal capacity, series/parallel configuration and autonomy.
- Inverter sizing in VA with power factor, safety margin, surge and standard-size rounding, with
  recommendations limited to 20 kVA.
- Location-based solar production only from values the user supplies.
- Editable engineering assumptions with live efficiency feedback.
- Validation errors that block calculation and plausibility warnings that do not.
- Results dashboard and a printable/PDF report with method, substituted values and limitations.

Out of scope for v1.0.x: shading and tilt/azimuth modelling, hourly simulation, cable and protection
design, structural design, cost/payback analysis, grid interconnection and automatic weather lookup.

## Solar resource data policy

The app does **not** ship a solar atlas, weather API or cached irradiance values. The user must enter:

- **Annual average daily PSH** (peak sun hours, kWh/m²/day) for the site.
- **Worst-month daily PSH** for the site.
- **PV module rating** in Wp.

The UI links to Global Solar Atlas, PVGIS and NASA POWER so users can look up values themselves, but
nothing is fetched or verified by SolarBridge. The report repeats this provenance. The calculations
remain invalid (and are blocked) until both PSH values are supplied.

## Method and formulas

### 1. Energy demand

For each load row:

```
E_row(kWh/day) = qty × watts × hours_per_day × days_per_week ÷ 7 ÷ 1000
E_daily(kWh)   = Σ E_row
E_monthly      = E_daily × 365 ÷ 12
E_annual       = E_daily × 365
```

Connected load is the sum of `qty × watts`. Peak demand is:

```
P_peak(W) = connected_load × diversity_factor
```

The surge model adds the **largest single motor starting increment** to peak demand:

```
surge_extra_max = max over rows of [qty × watts × max(0, surge_factor − 1)]
P_surge(W)      = P_peak + surge_extra_max
```

### 2. Efficiency chain

Losses multiply rather than add:

```
η_dc     = (1 − soiling)(1 − temperature)(1 − mismatch)(1 − DC cable)(1 − availability)
η_system = η_dc × η_inverter × η_battery_round_trip
```

Battery round-trip efficiency is included conservatively, assuming energy is cycled through the
battery — typical for a backup-oriented system.

### 3. PV array

Sizing uses the worst-month PSH; annual yield uses the annual average:

```
P_required(kWp) = E_daily ÷ (PSH_worst_month × η_system)
modules         = ⌈ P_required × 1000 ÷ module_Wp ⌉
P_installed     = modules × module_Wp ÷ 1000
yield_design    = P_installed × PSH_worst_month × η_system
yield_annual    = P_installed × PSH_annual × 365 × η_system
coverage        = yield_annual ÷ (E_daily × 365)
```

### 4. Battery bank

```
usable_required(kWh)  = E_daily × autonomy_days ÷ η_inverter
nominal_required(kWh) = usable_required ÷ depth_of_discharge
series_per_string     = max(1, round(DC_bus_voltage ÷ unit_voltage))
parallel_strings      = max(1, ⌈ nominal_required × 1000 ÷ (series × unit_Wh) ⌉)
bank_voltage          = series_per_string × unit_voltage
installed_nominal     = total_units × unit_Wh ÷ 1000
installed_usable      = installed_nominal × depth_of_discharge
```

Inverter efficiency is applied because the load draws through the inverter; round-trip losses are
handled in overall system efficiency instead of being double-counted here.

### 5. Inverter

```
continuous_VA = P_peak ÷ power_factor
required_VA   = continuous_VA × (1 + safety_margin)
surge_VA      = P_surge ÷ power_factor
recommended   = next standard size ≥ max(required_VA, surge_VA), up to 20 kVA
```

Standard sizes (VA): 500, 800, 1000, 1500, 2000, 3000, 3500, 4000, 5000, 6000, 8000, 10000, 12000,
15000, 20000. A target above 20 kVA receives no numeric recommendation: the app displays
"Above 20 kVA — Commercial Design Required" and explains that the inverter must be specified through
commercial design.

## Default assumptions

Every value is editable in the UI and printed in the report.

| Assumption | Default | Notes |
| --- | --- | --- |
| Diversity factor | 1.00 | 100% is conservative; lower it only with justification |
| Power factor | 0.90 | Converts peak watts to inverter VA |
| Inverter safety margin | 25% | Headroom above continuous demand |
| Inverter efficiency | 95% | DC-to-AC conversion |
| DC bus voltage | 48 V | Nominal battery/inverter bus |
| Autonomy | 1 day | Days of daily load carried by the battery |
| Battery chemistry | Lithium (LiFePO4) | Switching chemistry applies preset values |
| Depth of discharge | 80% | Lithium default; lead-acid preset uses 50% |
| Battery round-trip | 90% | Lithium default; lead-acid preset uses 85% |
| Battery unit | 51.2 V / 5120 Wh | Lithium default; lead-acid preset uses 12 V / 2400 Wh |
| Soiling loss | 4% | Dust and dirt on modules |
| Temperature derating | 10% | High module operating temperature |
| Module mismatch | 2% | Variation between modules |
| DC cable loss | 2% | Resistive wiring loss |
| Availability | 2% | Maintenance and faults |

Appliance presets (LED bulb, refrigerator, air conditioner, pump, etc.) are typical nameplate values
for guidance only. Users are instructed to confirm ratings against the appliance label and to enter
effective compressor run-time rather than 24 hours for refrigerators and freezers.

## Validation

**Errors block calculation** — for example missing location, missing/non-numeric PSH values, PSH outside
0.5–10 kWh/m²/day, worst-month PSH above annual PSH, zero or negative quantities, zero daily energy,
duty values out of range, or invalid efficiency fractions. Each message is attached to the relevant
field.

**Warnings do not block calculation** — for example PSH outside a typical 3–7.5 range, lead-acid DoD
above 60%, DoD above 90%, temperature derating below 5%, system efficiency below 60%, battery voltage
mismatch above 10%, more than four parallel strings, module oversizing above 35%, design yield below
daily demand, annual coverage below 100%, or an inverter target above the 20 kVA range. The report
includes every warning that was raised.

## Transparency and verification

- Engineering logic lives in `src/domain/` and is independent of React and of any generative AI.
- The report prints each formula with substituted values, so every headline number can be
  recalculated by hand.
- The unit suite (`src/domain/*.test.ts`, 27 tests) validates the domain against independently
  hand-calculated expected values, including module rounding, battery string rounding, inverter
  standard-size selection, validation edge cases and a complete default assessment.
- The UI was checked in a real browser at desktop and mobile widths: live calculation, validation,
  row add/remove, persistence, chemistry presets, print media, report layout and reset.
- Results were cross-checked against manual calculations, for example a 4.13 kWh/day default load and
  worst-month PSH of 3.9 yielding 1.52 kWp required, 3 × 550 Wp modules, 1.65 kWp installed and
  4.47 kWh/day design-month yield.

## Project structure

```
index.html
src/
  App.tsx                    view switching, reset, memoized results
  main.tsx                   React entry point
  styles.css                 design system, responsive layout, print rules
  components/
    LoadsSection.tsx         appliance table and presets
    SolarSection.tsx         site and user-supplied solar resource
    AssumptionsSection.tsx   editable engineering assumptions
    ResultsDashboard.tsx     KPIs, system cards, design checks
    ReportView.tsx           printable report with substituted formulas
    fields.tsx               numeric/percent/text/select fields and issue lists
    BrandLogo.tsx
  domain/                    pure calculation, validation and formatting modules
    types.ts constants.ts loads.ts efficiency.ts pv.ts battery.ts
    inverter.ts validation.ts recommend.ts format.ts
    *.test.ts                Vitest unit tests
  state/useAssessment.ts     draft state, preset actions, localStorage
```

## Limitations

1. Daily energy-balance method using monthly average solar resource values; no hourly simulation,
   load profile or day-to-day variability.
2. Irradiance is user-supplied and unverified; shading, tilt, azimuth and horizon are not modelled.
3. Losses are uniform user-selected percentages; module temperature is not modelled hour by hour.
4. Battery sizing uses energy capacity only. Discharge C-rate, temperature derating, cycle life,
   ageing and manufacturer limits are not verified.
5. Inverter sizing uses a simplified single-motor surge model and a standard size list.
   Recommendations are limited to 20 kVA; larger targets require commercial design. Manufacturer
   surge curves and parallel operation are not modelled.
6. No cable voltage drop, protection coordination, earthing, structural mounting, metering or
   grid-interconnection design.
7. No cost, payback or financing analysis.

**Disclaimer:** SolarBridge Nigeria provides engineering decision support. Results depend entirely on
the inputs and assumptions above. Verify all figures independently and engage a qualified solar
engineer or installer before purchasing equipment or carrying out installation.

## Version

1.0.1 — Inverter above-20 kVA recommendation correction, November 2026.
1.0.0 — MVP, November 2026.
