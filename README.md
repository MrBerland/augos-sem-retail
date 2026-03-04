# Augos — Retail Energy Management (SEM) · V5

A client-side prototype of the **Augos Smart Energy Management** platform, purpose-built for retail portfolio operators. Built with vanilla HTML, CSS, and JavaScript — no build step required.

---

## Overview

This application provides a full-featured energy intelligence dashboard for a 23-site retail portfolio (Lewis Stores, South Africa). It covers operational monitoring, alert-response tracking, M&V project management, carbon/ESG reporting, and site onboarding — all driven by a structured in-memory data layer.

---

## Quick Start

```bash
# No build step needed — open directly in a browser
open index.html
# Or serve locally to avoid file:// restrictions
npx serve .
```

---

## File Structure

```
SEM_Retail_V3/v5/
│
├── index.html                  # Shell: sidebar nav, page containers, theme toggle
├── styles.css                  # Full design system: tokens, layout, components
│
├── app.js                      # Router (showPage), theme, chart tooltip init
├── data.js                     # All data: FLEET, ALERTS, MESSAGES, PROJECTS,
│                               #   helper functions (calcPortfolioStats,
│                               #   calcRegionStats, calcDisciplineStats,
│                               #   generateSiteData, M&V maths, MV_METHODS)
│
├── pages-ceo.js                # CEO Scorecard — portfolio KPIs, fleet map,
│                               #   region table, alert culture, project summary
├── pages-site.js               # Site Detail — day profile chart, radar,
│                               #   discipline history, project enrolment
├── pages-site-v2.js            # Site Detail V2 (alternative layout — legacy)
├── pages-messaging.js          # Alerts & Messaging — discipline funnel,
│                               #   trigger log, response tracking, escalations
├── pages-projects.js           # Projects & M&V — lifecycle pipeline,
│                               #   IPMVP cumulative charts, site-level reports
├── pages-other.js              # Carbon & ESG, Users, Settings (scaffolded)
├── pages-site-manager.js       # Energy Manager (Admin) — per-site config:
│                               #   identity, per-day schedule, metering, contacts,
│                               #   live data feed, installation job card
│
└── SPEC_Performance_Drivers.md # Domain specification: scoring model, M&V taxonomy,
                                #   trigger taxonomy, discipline funnel logic
```

---

## Pages & Navigation

| Page | Nav Label | Key Features |
|---|---|---|
| **CEO Scorecard** | CEO Scorecard | Portfolio KPIs, fleet score distribution, region leaderboard, alert culture card, M&V headline |
| **Portfolio** | Portfolio | 23-site sortable table, EUI, score, AH%, trend, grade, profile tags |
| **Site Detail** | Site Detail | 48×HH day profile, 28-day history selector, radar chart, discipline log |
| **Carbon & ESG** | Carbon & ESG | Scope 2 MTD, MWh avoided from M&V, annualised projection, site emissions ranking |
| **Alerts & Messaging** | Alerts & Messaging | Discipline funnel, trigger type breakdown, repeat offender list, green week recognition |
| **Projects & M&V** | Projects & M&V | Project pipeline (5 projects), IPMVP cumulative charts, site-level M&V reports |
| **Users** | Users | User roster (placeholder) |
| **Energy Manager** | Energy Manager | Per-site configuration editor with 6 tabs |
| **Settings** | Settings | Platform config cards (scaffolded) |

---

## Energy Manager Tabs

The Energy Manager (`pages-site-manager.js`) is the primary admin interface. Each site has 6 configuration tabs:

| Tab | Purpose |
|---|---|
| 🏢 **Identity** | Name, region, floor area (m²), store type, notes |
| 🕐 **Schedule** | Per-day trading hours (Mon–Sun individual config), public holiday rule |
| 📡 **Metering** | Meter reference, type, tariff code, tariff rate, demand charge |
| 👤 **Contacts** | Primary contact email, escalation contact, reporting frequency, alert SLA |
| 📶 **Live Data** | Signal strength, last reading timestamp, uptime %, per-phase V/I/kW/PF |
| 🔧 **Job Card** | Installation record from Augos Installer App — CT ratio, meter validation snapshot, GPS, photos |

---

## Data Model

### `FLEET.sites[]` — core site record

```js
{
  id, name, region, area,        // identity
  hours,                          // 'HH:MM–HH:MM' trading window (Mon default)
  score, grade, eui,             // performance: score 0–100, grade A–D, EUI kWh/m²/mo
  ahPct, mwh, trend, co2,       // energy: after-hours %, monthly MWh, trend %, CO₂ tonne
  alerts, response,               // discipline: alert count, response rate %
  closeDown, startUp,             // discipline: shutdown/startup compliance %
  tradCV, ahCV,                   // variability: CoV % trading/after-hours
  tradI, ahI, fci                 // intensity: kWh/HH trading/AH, facility condition index
}
```

### `PROJECTS[]` — M&V project record (IPMVP-aligned)

```js
{
  id, name, status, type,
  ipmvpOption, adjustmentMethod,
  capex,
  baselinePeriod, reportingPeriod,
  sites: [{
    siteId, implDate, cost,
    baselineTradKwh, baselineNonTradKwh,
    reportingTradKwh, reportingNonTradKwh,
    cumulativeActual[], cumulativeExpected[]  // monthly cumulative kWh avoided
  }]
}
```

### `MESSAGES[]` — Alert/message log

```js
{
  id, siteId, trigger,            // trigger key → TRIGGER_META
  sentDate, sentTime,
  responded, responseTime,        // hrs to first response
  actioned, recoveryMin,          // corrective action taken, energy recovery time
  escalatedTo                     // escalation contact or null
}
```

---

## Scoring Model

| Range | Grade | Description |
|---|---|---|
| 90–100 | A | Excellent — consistent discipline, low AH%, compliant profile |
| 75–89 | B | Good — minor variability, responsive to alerts |
| 60–74 | C | Fair — recurring issues, moderate AH leakage |
| < 60 | D | At Risk — persistent non-compliance, high AH%, poor response |

Score inputs: `closeDown`, `startUp`, `tradCV`, `ahCV`, `ahPct`, `response`.

---

## M&V Methods

| Tier | IPMVP | Confidence | Min Period |
|---|---|---|---|
| **Indicative** | Option C (short-form) | ±20% | 6 weeks |
| **Standard** | Option C — Whole Building | ±10% | 12 weeks |
| **Enhanced** | Option B — Retrofit Isolation | ±5% | 16 weeks |
| **Gold Standard** | Option A — Partially Measured | ±2% | 24 weeks+ |

---

## Alert Trigger Taxonomy

Triggers are classified into two tiers:

**Tier 1 — Critical Operational Events** (binary, immediate)
- `power-off` — Zero kWh for ≥ 2 consecutive half-hours during trading
- `late-opening` — Load failed to exceed threshold within 30 min of scheduled open
- `early-closing` — Load dropped to after-hours levels > 30 min before scheduled close

**Tier 2 — Discipline & Behavioural Compliance** (pattern-based)
- `shutdown` — After-hours load not below V₄ × 130% within 90 min of close
- `excess-load` — Half-hour interval exceeded V₄ baseline + threshold %
- `weekend-rogue` — Weekend/holiday after-hours load > 30% above weekday baseline
- `no-response` — Alert sent with no acknowledgement within SLA window
- `empty-response` — Alert acknowledged but no measurable kWh reduction
- `false-start` — Full trading load detected > 60 min before scheduled open

**Positive**
- `green-week` — Full week of zero triggers

---

## Known Gaps (Prototype → Production)

- [ ] Replace in-memory data with API calls (site config save, live data fetch, project updates)
- [ ] Live Data tab currently shows mock readings for sites 1–3 only; remaining 20 sites need real API integration
- [ ] `generateSiteData()` generates plausible simulated 30-min profiles — replace with actual AMI data feed
- [ ] Export button (top right) is decorative — implement PDF/CSV export
- [ ] Settings page cards are scaffolded — no actions wired up
- [ ] No authentication layer — add SSO/auth before any production deployment
- [ ] `pages-site-v2.js` is a legacy alternate layout — confirm active version and remove the other

---

## Design System

CSS custom properties (tokens) in `styles.css`:

```css
--bg-primary, --bg-card, --bg-elevated   /* surface hierarchy */
--accent                                  /* brand blue */
--green, --amber, --red, --blue, --indigo, --purple  /* semantic colours */
--text-primary, --text-secondary, --text-tertiary    /* type scale */
--border                                              /* separator */
--radius, --radius-full                               /* corner radii */
```

Dark mode supported via `data-theme="dark"` on `<html>`, toggled by the sun/moon control top right. Persisted in `localStorage('sem-theme')`.

---

## Development Notes

- All state is module-level (`let` variables) — no framework, no build
- `showPage(page, arg1, arg2)` is the single routing function in `app.js`
- Energy Manager uses a dirty-state pattern: `_smDirty[siteId]` accumulates field changes; `smSaveChanges()` merges to `getSiteConfigs()` cache
- Site data profiles are memoized in `_siteDataCache` — clear this if you update underlying FLEET data at runtime

---

## Repository

**Org:** Augos  
**Repo:** `augos-website-stuff`  
**Branch:** `feature/retail-energy-management`
