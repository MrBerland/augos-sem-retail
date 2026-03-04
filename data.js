// ═══════════════════════════════════════════════
// SEM Retail V5 — Data Layer (Merged)
// Original fleet + V4 Projects, Messaging, Profiles
// ═══════════════════════════════════════════════

const FLEET = {
    org: 'Lewis Stores', country: 'ZA', currency: 'ZAR', gef: 1.06,
    sites: [
        { id: 1, name: 'Boksburg', region: 'Gauteng', area: 245, hours: '08:00–17:00', score: 79, grade: 'B', eui: 5.8, ahPct: 24, mwh: 42.7, trend: -3.2, co2: 45.3, alerts: 3, response: 83, closeDown: 88, startUp: 95, tradCV: 12, ahCV: 28, tradI: 29.4, ahI: 1.8, fci: 102 },
        { id: 2, name: 'Sandton City', region: 'Gauteng', area: 310, hours: '09:00–18:00', score: 91, grade: 'A', eui: 5.2, ahPct: 18, mwh: 48.3, trend: -5.1, co2: 51.2, alerts: 1, response: 100, closeDown: 96, startUp: 100, tradCV: 8, ahCV: 14, tradI: 31.2, ahI: 1.1, fci: 94 },
        { id: 3, name: 'Rosebank', region: 'Gauteng', area: 195, hours: '09:00–17:30', score: 85, grade: 'B', eui: 5.5, ahPct: 21, mwh: 32.2, trend: -2.8, co2: 34.1, alerts: 2, response: 100, closeDown: 92, startUp: 96, tradCV: 10, ahCV: 19, tradI: 28.8, ahI: 1.3, fci: 97 },
        { id: 4, name: 'Menlyn', region: 'Gauteng', area: 280, hours: '09:00–18:00', score: 72, grade: 'C', eui: 6.1, ahPct: 29, mwh: 51.2, trend: 1.4, co2: 54.3, alerts: 5, response: 60, closeDown: 78, startUp: 88, tradCV: 18, ahCV: 38, tradI: 27.1, ahI: 2.4, fci: 108 },
        { id: 5, name: 'Centurion', region: 'Gauteng', area: 220, hours: '08:00–17:00', score: 68, grade: 'C', eui: 6.4, ahPct: 31, mwh: 42.2, trend: 2.1, co2: 44.7, alerts: 6, response: 50, closeDown: 72, startUp: 85, tradCV: 22, ahCV: 44, tradI: 26.3, ahI: 2.7, fci: 112 },
        { id: 6, name: 'Gateway', region: 'KwaZulu-Natal', area: 340, hours: '09:00–19:00', score: 88, grade: 'B', eui: 5.1, ahPct: 19, mwh: 52.0, trend: -4.3, co2: 55.1, alerts: 2, response: 100, closeDown: 94, startUp: 98, tradCV: 9, ahCV: 16, tradI: 30.5, ahI: 1.2, fci: 93 },
        { id: 7, name: 'Pavilion', region: 'KwaZulu-Natal', area: 260, hours: '09:00–18:00', score: 74, grade: 'C', eui: 5.9, ahPct: 27, mwh: 46.0, trend: 0.8, co2: 48.8, alerts: 4, response: 75, closeDown: 80, startUp: 90, tradCV: 16, ahCV: 34, tradI: 27.8, ahI: 2.2, fci: 105 },
        { id: 8, name: 'Ballito', region: 'KwaZulu-Natal', area: 180, hours: '08:00–17:00', score: 82, grade: 'B', eui: 5.4, ahPct: 22, mwh: 29.2, trend: -3.5, co2: 30.9, alerts: 2, response: 100, closeDown: 90, startUp: 94, tradCV: 11, ahCV: 20, tradI: 29.1, ahI: 1.4, fci: 96 },
        { id: 9, name: 'Canal Walk', region: 'Western Cape', area: 350, hours: '09:00–19:00', score: 93, grade: 'A', eui: 4.8, ahPct: 16, mwh: 50.4, trend: -6.2, co2: 53.4, alerts: 1, response: 100, closeDown: 98, startUp: 100, tradCV: 7, ahCV: 11, tradI: 32.1, ahI: 0.9, fci: 89 },
        { id: 10, name: 'V&A Waterfront', region: 'Western Cape', area: 290, hours: '09:00–20:00', score: 90, grade: 'A', eui: 5.0, ahPct: 17, mwh: 43.5, trend: -4.8, co2: 46.1, alerts: 1, response: 100, closeDown: 96, startUp: 100, tradCV: 8, ahCV: 13, tradI: 31.8, ahI: 1.0, fci: 91 },
        { id: 11, name: 'Tygervalley', region: 'Western Cape', area: 230, hours: '09:00–18:00', score: 77, grade: 'B', eui: 5.7, ahPct: 25, mwh: 39.3, trend: -1.2, co2: 41.7, alerts: 3, response: 67, closeDown: 84, startUp: 92, tradCV: 14, ahCV: 26, tradI: 28.4, ahI: 1.7, fci: 100 },
        { id: 12, name: 'Bloemfontein', region: 'Free State', area: 200, hours: '08:00–17:00', score: 58, grade: 'D', eui: 7.2, ahPct: 38, mwh: 43.2, trend: 4.3, co2: 45.8, alerts: 8, response: 38, closeDown: 62, startUp: 78, tradCV: 28, ahCV: 58, tradI: 24.5, ahI: 3.8, fci: 125 },
        { id: 13, name: 'Welkom', region: 'Free State', area: 165, hours: '08:00–17:00', score: 52, grade: 'D', eui: 7.8, ahPct: 41, mwh: 38.6, trend: 5.1, co2: 40.9, alerts: 9, response: 33, closeDown: 56, startUp: 72, tradCV: 32, ahCV: 64, tradI: 23.1, ahI: 4.2, fci: 134 },
        { id: 14, name: 'Kimberley', region: 'Northern Cape', area: 175, hours: '08:00–17:00', score: 61, grade: 'C', eui: 6.9, ahPct: 35, mwh: 36.2, trend: 3.2, co2: 38.4, alerts: 7, response: 43, closeDown: 66, startUp: 80, tradCV: 24, ahCV: 48, tradI: 25.2, ahI: 3.3, fci: 118 },
        { id: 15, name: 'Upington', region: 'Northern Cape', area: 150, hours: '08:00–17:00', score: 88, grade: 'B', eui: 5.3, ahPct: 20, mwh: 23.9, trend: -4.1, co2: 25.3, alerts: 1, response: 100, closeDown: 94, startUp: 96, tradCV: 9, ahCV: 15, tradI: 30.2, ahI: 1.2, fci: 95 },
        { id: 16, name: 'Polokwane', region: 'Limpopo', area: 210, hours: '08:00–17:00', score: 55, grade: 'D', eui: 7.5, ahPct: 39, mwh: 47.3, trend: 4.8, co2: 50.1, alerts: 10, response: 30, closeDown: 58, startUp: 74, tradCV: 30, ahCV: 62, tradI: 23.8, ahI: 4.0, fci: 130 },
        { id: 17, name: 'Tzaneen', region: 'Limpopo', area: 155, hours: '08:00–17:00', score: 64, grade: 'C', eui: 6.6, ahPct: 33, mwh: 30.7, trend: 2.4, co2: 32.5, alerts: 5, response: 60, closeDown: 70, startUp: 82, tradCV: 20, ahCV: 40, tradI: 26.0, ahI: 2.9, fci: 114 },
        { id: 18, name: 'Nelspruit', region: 'Mpumalanga', area: 225, hours: '08:00–17:00', score: 71, grade: 'C', eui: 6.2, ahPct: 30, mwh: 41.9, trend: 0.5, co2: 44.4, alerts: 4, response: 75, closeDown: 76, startUp: 88, tradCV: 17, ahCV: 36, tradI: 27.4, ahI: 2.3, fci: 107 },
        { id: 19, name: 'Witbank', region: 'Mpumalanga', area: 190, hours: '08:00–17:00', score: 48, grade: 'D', eui: 8.1, ahPct: 43, mwh: 46.2, trend: 6.2, co2: 49.0, alerts: 11, response: 27, closeDown: 50, startUp: 68, tradCV: 35, ahCV: 70, tradI: 22.4, ahI: 4.8, fci: 140 },
        { id: 20, name: 'East London', region: 'Eastern Cape', area: 205, hours: '08:00–17:00', score: 76, grade: 'B', eui: 5.8, ahPct: 26, mwh: 35.7, trend: -1.8, co2: 37.8, alerts: 3, response: 67, closeDown: 82, startUp: 90, tradCV: 15, ahCV: 30, tradI: 28.0, ahI: 2.0, fci: 102 },
        { id: 21, name: 'Port Elizabeth', region: 'Eastern Cape', area: 240, hours: '08:00–17:00', score: 80, grade: 'B', eui: 5.5, ahPct: 23, mwh: 39.6, trend: -2.5, co2: 42.0, alerts: 2, response: 100, closeDown: 86, startUp: 94, tradCV: 13, ahCV: 22, tradI: 29.0, ahI: 1.5, fci: 98 },
        { id: 22, name: 'Mthatha', region: 'Eastern Cape', area: 140, hours: '08:00–17:00', score: 44, grade: 'D', eui: 8.4, ahPct: 45, mwh: 35.3, trend: 7.1, co2: 37.4, alerts: 12, response: 25, closeDown: 46, startUp: 64, tradCV: 38, ahCV: 74, tradI: 21.8, ahI: 5.1, fci: 145 },
        { id: 23, name: 'Kakamas', region: 'Northern Cape', area: 130, hours: '08:00–17:00', score: 42, grade: 'D', eui: 8.6, ahPct: 46, mwh: 33.5, trend: 7.8, co2: 35.5, alerts: 13, response: 23, closeDown: 44, startUp: 62, tradCV: 40, ahCV: 76, tradI: 21.2, ahI: 5.4, fci: 148 }
    ]
};

// ── Alert Data (from V3) ──
const ALERTS = [
    { id: 1, site: 'Witbank', type: 'Close-Down Failure', severity: 'critical', desc: 'After-hours consumption 4.8 kWh/HH — 2.0× above V₄ baseline. HVAC and lighting still active at 19:30.', time: '18:42', date: '21 Feb', status: 'pending', response: null },
    { id: 2, site: 'Kakamas', type: 'Sustained Over-Baseline', severity: 'critical', desc: 'Day 5 of sustained consumption 18% above V₄. Cumulative excess: 89 kWh.', time: '06:00', date: '21 Feb', status: 'escalated', response: 'Regional Manager notified' },
    { id: 3, site: 'Mthatha', type: 'Close-Down Failure', severity: 'warning', desc: 'After-hours consumption 3.2 kWh/HH — 1.5× above baseline. Refrigeration compressor cycling abnormally.', time: '20:15', date: '20 Feb', status: 'acknowledged', response: 'Store manager investigating' },
    { id: 4, site: 'Bloemfontein', type: 'After-Hours Excess', severity: 'warning', desc: 'Consumption 2.9 kWh/HH — 38% above V₄ after-hours baseline. Second occurrence this week.', time: '22:30', date: '20 Feb', status: 'responded', response: 'HVAC timer reset by M. Dlamini' },
    { id: 5, site: 'Polokwane', type: 'Close-Down Failure', severity: 'critical', desc: 'No consumption drop detected 2 hours post-close. All systems appear to be running at full trading load.', time: '19:00', date: '20 Feb', status: 'pending', response: null },
    { id: 6, site: 'Centurion', type: 'Profile Anomaly', severity: 'info', desc: 'Consumption shape deviates 34% from expected Wednesday profile during intervals HH28–HH33.', time: '14:00', date: '20 Feb', status: 'responded', response: 'Planned maintenance confirmed' },
    { id: 7, site: 'Welkom', type: 'After-Hours Excess', severity: 'warning', desc: 'Sunday consumption 3.1 kWh/HH — store should be closed. Possible security lighting override.', time: '03:00', date: '19 Feb', status: 'acknowledged', response: 'Security reviewing CCTV' },
    { id: 8, site: 'Menlyn', type: 'Data Quality', severity: 'info', desc: '4 consecutive intervals missing (12:00–14:00). Gap-filled with profile estimation.', time: '14:30', date: '19 Feb', status: 'responded', response: 'Auto-resolved — meter reconnected' },
];

// ── Projects (M&V IPMVP-style) — Unified Workflow ──
// Lifecycle: scheduled → baseline → inprogress → reporting → complete
const PROJECTS = [
    {
        id: 1, name: 'Lighting Retrofit Programme', status: 'reporting', type: 'Lighting',
        baselinePeriod: '2025-08-01 to 2025-10-31', reportingPeriod: '2025-11-01 to present',
        baselineLockedDate: '2025-10-31', reportingStartDate: '2025-11-01',
        ipmvpOption: 'Option C — Whole Building', adjustmentMethod: 'Weather-normalised regression',
        capex: 74000,
        sites: [
            { siteId: 1, implDate: '2025-11-15', cost: 12000, region: 'Gauteng', estTradingKwh: 1200, estNonTradingKwh: 600, baselineTradKwh: 10200, baselineNonTradKwh: 4000, reportingTradKwh: 9100, reportingNonTradKwh: 3000, cumulativeActual: [350, 780, 1200, 1650, 2100], cumulativeExpected: [360, 720, 1080, 1440, 1800] },
            { siteId: 2, implDate: '2025-11-20', cost: 15000, region: 'Gauteng', estTradingKwh: 1500, estNonTradingKwh: 700, baselineTradKwh: 11800, baselineNonTradKwh: 4300, reportingTradKwh: 10400, reportingNonTradKwh: 3300, cumulativeActual: [420, 900, 1450, 1920, 2400], cumulativeExpected: [440, 880, 1320, 1760, 2200] },
            { siteId: 3, implDate: '2025-12-01', cost: 9000, region: 'Gauteng', estTradingKwh: 900, estNonTradingKwh: 500, baselineTradKwh: 7800, baselineNonTradKwh: 2900, reportingTradKwh: 6950, reportingNonTradKwh: 2500, cumulativeActual: [280, 580, 890, 1150, 1350], cumulativeExpected: [280, 560, 840, 1120, 1400] },
            { siteId: 6, implDate: '2026-01-10', cost: 18000, region: 'KwaZulu-Natal', estTradingKwh: 1900, estNonTradingKwh: 900, baselineTradKwh: 12600, baselineNonTradKwh: 4700, reportingTradKwh: 10800, reportingNonTradKwh: 3850, cumulativeActual: [650, 1400, 2650], cumulativeExpected: [700, 1400, 2100] },
            { siteId: 9, implDate: '2026-01-20', cost: 20000, region: 'Western Cape', estTradingKwh: 2200, estNonTradingKwh: 1000, baselineTradKwh: 12200, baselineNonTradKwh: 4600, reportingTradKwh: 10100, reportingNonTradKwh: 3600, cumulativeActual: [800, 1600, 3100], cumulativeExpected: [800, 1600, 2400] },
        ]
    },
    {
        id: 2, name: 'HVAC Optimisation', status: 'reporting', type: 'HVAC',
        baselinePeriod: '2025-09-01 to 2025-11-30', reportingPeriod: '2025-12-01 to present',
        baselineLockedDate: '2025-11-30', reportingStartDate: '2025-12-01',
        ipmvpOption: 'Option B — Retrofit Isolation', adjustmentMethod: 'Degree-day regression',
        capex: 41000,
        sites: [
            { siteId: 4, implDate: '2025-12-05', cost: 22000, region: 'Gauteng', estTradingKwh: 1400, estNonTradingKwh: 2100, baselineTradKwh: 12400, baselineNonTradKwh: 4700, reportingTradKwh: 11100, reportingNonTradKwh: 2800, cumulativeActual: [800, 1800, 3200], cumulativeExpected: [875, 1750, 2625] },
            { siteId: 7, implDate: '2026-01-05', cost: 19000, region: 'KwaZulu-Natal', estTradingKwh: 1100, estNonTradingKwh: 1800, baselineTradKwh: 11200, baselineNonTradKwh: 4100, reportingTradKwh: 10200, reportingNonTradKwh: 2500, cumulativeActual: [650, 1400, 2600], cumulativeExpected: [725, 1450, 2175] },
        ]
    },
    {
        id: 3, name: 'After-Hours Load Control', status: 'baseline', type: 'Controls',
        baselinePeriod: '2026-01-15 to 2026-04-15', reportingPeriod: 'Pending',
        baselineLockedDate: null, reportingStartDate: null,
        ipmvpOption: 'Option C — Whole Building', adjustmentMethod: 'Pending baseline lock',
        capex: 25000,
        sites: [
            { siteId: 12, implDate: 'Pending', cost: 8000, region: 'Free State', estTradingKwh: 1200, estNonTradingKwh: 3000, baselineTradKwh: 0, baselineNonTradKwh: 0, reportingTradKwh: 0, reportingNonTradKwh: 0, cumulativeActual: [], cumulativeExpected: [700, 1400, 2100, 2800, 3500, 4200] },
            { siteId: 13, implDate: 'Pending', cost: 7500, region: 'Free State', estTradingKwh: 1000, estNonTradingKwh: 2800, baselineTradKwh: 0, baselineNonTradKwh: 0, reportingTradKwh: 0, reportingNonTradKwh: 0, cumulativeActual: [], cumulativeExpected: [633, 1267, 1900, 2533, 3167, 3800] },
            { siteId: 16, implDate: 'Pending', cost: 9500, region: 'Limpopo', estTradingKwh: 1500, estNonTradingKwh: 3300, baselineTradKwh: 0, baselineNonTradKwh: 0, reportingTradKwh: 0, reportingNonTradKwh: 0, cumulativeActual: [], cumulativeExpected: [800, 1600, 2400, 3200, 4000, 4800] },
        ]
    },
    {
        id: 4, name: 'BMS Integration Pilot', status: 'scheduled', type: 'Automation',
        baselinePeriod: 'Pending', reportingPeriod: 'Pending',
        baselineLockedDate: null, reportingStartDate: null,
        ipmvpOption: 'Option C — Whole Building', adjustmentMethod: 'To be determined',
        capex: 63000,
        sites: [
            { siteId: 19, implDate: 'Pending', cost: 35000, region: 'Mpumalanga', estTradingKwh: 3200, estNonTradingKwh: 5800, baselineTradKwh: 0, baselineNonTradKwh: 0, reportingTradKwh: 0, reportingNonTradKwh: 0, cumulativeActual: [], cumulativeExpected: [1500, 3000, 4500, 6000, 7500, 9000] },
            { siteId: 22, implDate: 'Pending', cost: 28000, region: 'Eastern Cape', estTradingKwh: 2800, estNonTradingKwh: 4200, baselineTradKwh: 0, baselineNonTradKwh: 0, reportingTradKwh: 0, reportingNonTradKwh: 0, cumulativeActual: [], cumulativeExpected: [1167, 2333, 3500, 4667, 5833, 7000] },
        ]
    },
    {
        id: 5, name: 'Refrigeration Upgrade', status: 'complete', type: 'Refrigeration',
        baselinePeriod: '2025-03-01 to 2025-05-31', reportingPeriod: '2025-06-01 to 2025-11-30',
        baselineLockedDate: '2025-05-31', reportingStartDate: '2025-06-01',
        ipmvpOption: 'Option B — Retrofit Isolation', adjustmentMethod: 'Temperature-normalised regression',
        capex: 47000,
        sites: [
            { siteId: 10, implDate: '2025-06-01', cost: 25000, region: 'Western Cape', estTradingKwh: 1800, estNonTradingKwh: 2400, baselineTradKwh: 14500, baselineNonTradKwh: 5200, reportingTradKwh: 12900, reportingNonTradKwh: 2900, cumulativeActual: [650, 1350, 2100, 2900, 3650, 4200], cumulativeExpected: [700, 1400, 2100, 2800, 3500, 4200] },
            { siteId: 11, implDate: '2025-06-15', cost: 22000, region: 'Western Cape', estTradingKwh: 1500, estNonTradingKwh: 2000, baselineTradKwh: 12800, baselineNonTradKwh: 4600, reportingTradKwh: 11400, reportingNonTradKwh: 2700, cumulativeActual: [580, 1200, 1850, 2500, 3100, 3300], cumulativeExpected: [583, 1167, 1750, 2333, 2917, 3500] },
        ]
    }
];

// ═══════════════════════════════════════════════
// Trigger Taxonomy & Messaging Data
// ═══════════════════════════════════════════════

const ICONS = {
    // Structural Dots
    trading: `<svg width="10" height="10" viewBox="0 0 10 10" style="vertical-align:middle;margin-top:-2px"><circle cx="5" cy="5" r="4" fill="var(--accent)"/></svg>`,
    afterHours: `<svg width="10" height="10" viewBox="0 0 10 10" style="vertical-align:middle;margin-top:-2px"><circle cx="5" cy="5" r="4" fill="var(--text-tertiary)"/></svg>`,
    system: `<svg width="10" height="10" viewBox="0 0 10 10" style="vertical-align:middle;margin-top:-2px"><circle cx="5" cy="5" r="3.5" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5"/></svg>`,
    criticalEvent: `<svg width="10" height="10" viewBox="0 0 10 10" style="vertical-align:middle;margin-top:-2px"><circle cx="5" cy="5" r="4" fill="var(--red)"/></svg>`,
    positiveEvent: `<svg width="10" height="10" viewBox="0 0 10 10" style="vertical-align:middle;margin-top:-2px"><circle cx="5" cy="5" r="4" fill="var(--green)"/></svg>`,
};

const TRIGGER_META = {
    // Tier 1: Critical Operational Events (immediate, binary)
    'power-off': { label: 'Power OFF', tier: 'critical', icon: ICONS.criticalEvent, color: 'var(--red)', desc: 'Zero kWh for ≥ 2 consecutive HH during trading' },
    'late-opening': { label: 'Late Store Opening', tier: 'critical', icon: ICONS.criticalEvent, color: 'var(--red)', desc: 'Load failed to exceed threshold within 30min of scheduled open' },
    'early-closing': { label: 'Early Store Closing', tier: 'critical', icon: ICONS.criticalEvent, color: 'var(--amber)', desc: 'Load dropped to AH levels > 30min before scheduled close' },

    // Tier 2: Discipline & Behavioural Compliance (pattern-based)
    'shutdown': { label: 'Shutdown Breach', tier: 'discipline', icon: ICONS.afterHours, color: 'var(--amber)', desc: 'AH load not below V₄ × 130% within 90min of close' },
    'excess-load': { label: 'Excess Load Breach', tier: 'discipline', icon: ICONS.trading, color: 'var(--amber)', desc: 'HH interval exceeded V₄ baseline + X%' },
    'weekend-rogue': { label: 'Weekend Rogue Load', tier: 'discipline', icon: ICONS.afterHours, color: 'var(--amber)', desc: 'Weekend/holiday AH load > 30% above weekday baseline' },
    'no-response': { label: 'No Response', tier: 'discipline', icon: ICONS.system, color: 'var(--red)', desc: 'Alert sent with no acknowledgement within SLA window' },
    'empty-response': { label: 'Empty Response', tier: 'discipline', icon: ICONS.system, color: 'var(--red)', desc: 'Alert acknowledged but no measurable kWh reduction' },
    'false-start': { label: 'Pre-Trading Waste', tier: 'discipline', icon: ICONS.trading, color: 'var(--amber)', desc: 'Full trading load detected > 60min before open' },

    // Positive
    'green-week': { label: '✓ Green Week', tier: 'positive', icon: ICONS.positiveEvent, color: 'var(--green)', desc: 'Full week of zero triggers — perfect compliance' },
};

const MESSAGES = [
    // ── 21 Feb (Today) ──
    { id: 1, siteId: 22, trigger: 'power-off', sentDate: '2026-02-21', sentTime: '10:42', responded: true, responseTime: 0.3, actioned: true, recoveryMin: 18, kwhBefore: 0, kwhAfter: 24.1, escalatedTo: null },
    { id: 2, siteId: 12, trigger: 'shutdown', sentDate: '2026-02-21', sentTime: '18:35', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 4.8, kwhAfter: 4.6, escalatedTo: 'Regional Manager' },
    { id: 3, siteId: 19, trigger: 'excess-load', sentDate: '2026-02-21', sentTime: '14:15', responded: true, responseTime: 2.1, actioned: true, recoveryMin: 45, kwhBefore: 38.2, kwhAfter: 26.4, escalatedTo: null },

    // ── 20 Feb ──
    { id: 4, siteId: 23, trigger: 'late-opening', sentDate: '2026-02-20', sentTime: '08:42', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 1.2, kwhAfter: 1.2, escalatedTo: 'Regional Manager' },
    { id: 5, siteId: 16, trigger: 'shutdown', sentDate: '2026-02-20', sentTime: '17:45', responded: true, responseTime: 1.8, actioned: true, recoveryMin: 32, kwhBefore: 5.1, kwhAfter: 2.3, escalatedTo: null },
    { id: 6, siteId: 13, trigger: 'early-closing', sentDate: '2026-02-20', sentTime: '15:22', responded: true, responseTime: 4.5, actioned: false, recoveryMin: null, kwhBefore: 2.8, kwhAfter: 2.9, escalatedTo: null },
    { id: 7, siteId: 19, trigger: 'shutdown', sentDate: '2026-02-20', sentTime: '18:10', responded: true, responseTime: 3.2, actioned: false, recoveryMin: null, kwhBefore: 6.4, kwhAfter: 5.8, escalatedTo: null },

    // ── 19 Feb ──
    { id: 8, siteId: 22, trigger: 'excess-load', sentDate: '2026-02-19', sentTime: '11:30', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 42.1, kwhAfter: 41.8, escalatedTo: 'Ops Director' },
    { id: 9, siteId: 23, trigger: 'shutdown', sentDate: '2026-02-19', sentTime: '17:55', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 7.2, kwhAfter: 7.0, escalatedTo: 'Regional Manager' },
    { id: 10, siteId: 14, trigger: 'weekend-rogue', sentDate: '2026-02-19', sentTime: '03:15', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 5.8, kwhAfter: 5.8, escalatedTo: null },
    { id: 11, siteId: 4, trigger: 'excess-load', sentDate: '2026-02-19', sentTime: '13:45', responded: true, responseTime: 5.2, actioned: true, recoveryMin: 90, kwhBefore: 35.6, kwhAfter: 27.1, escalatedTo: null },

    // ── 18 Feb ──
    { id: 12, siteId: 12, trigger: 'late-opening', sentDate: '2026-02-18', sentTime: '09:12', responded: true, responseTime: 18.5, actioned: false, recoveryMin: null, kwhBefore: 1.4, kwhAfter: 1.4, escalatedTo: null },
    { id: 13, siteId: 5, trigger: 'shutdown', sentDate: '2026-02-18', sentTime: '17:42', responded: true, responseTime: 6.3, actioned: true, recoveryMin: 55, kwhBefore: 3.9, kwhAfter: 1.8, escalatedTo: null },
    { id: 14, siteId: 16, trigger: 'excess-load', sentDate: '2026-02-18', sentTime: '12:20', responded: true, responseTime: 1.5, actioned: true, recoveryMin: 25, kwhBefore: 31.4, kwhAfter: 23.8, escalatedTo: null },
    { id: 15, siteId: 22, trigger: 'shutdown', sentDate: '2026-02-18', sentTime: '18:05', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 8.4, kwhAfter: 8.1, escalatedTo: 'Regional Manager' },

    // ── 17 Feb ──
    { id: 16, siteId: 19, trigger: 'power-off', sentDate: '2026-02-17', sentTime: '09:05', responded: true, responseTime: 0.5, actioned: true, recoveryMin: 22, kwhBefore: 0, kwhAfter: 22.4, escalatedTo: null },
    { id: 17, siteId: 7, trigger: 'false-start', sentDate: '2026-02-17', sentTime: '06:15', responded: true, responseTime: 1.2, actioned: true, recoveryMin: 15, kwhBefore: 28.3, kwhAfter: 3.1, escalatedTo: null },
    { id: 18, siteId: 23, trigger: 'excess-load', sentDate: '2026-02-17', sentTime: '14:30', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 36.9, kwhAfter: 36.2, escalatedTo: null },
    { id: 19, siteId: 18, trigger: 'shutdown', sentDate: '2026-02-17', sentTime: '17:50', responded: true, responseTime: 4.8, actioned: true, recoveryMin: 40, kwhBefore: 3.8, kwhAfter: 1.6, escalatedTo: null },

    // ── 16 Feb (weekend) ──
    { id: 20, siteId: 12, trigger: 'weekend-rogue', sentDate: '2026-02-16', sentTime: '02:40', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 6.2, kwhAfter: 6.2, escalatedTo: null },
    { id: 21, siteId: 22, trigger: 'weekend-rogue', sentDate: '2026-02-16', sentTime: '01:55', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 8.1, kwhAfter: 8.0, escalatedTo: null },

    // ── 15 Feb ──
    { id: 22, siteId: 17, trigger: 'late-opening', sentDate: '2026-02-15', sentTime: '08:48', responded: true, responseTime: 2.8, actioned: true, recoveryMin: 12, kwhBefore: 2.1, kwhAfter: 26.3, escalatedTo: null },
    { id: 23, siteId: 13, trigger: 'shutdown', sentDate: '2026-02-15', sentTime: '18:20', responded: true, responseTime: 8.2, actioned: false, recoveryMin: null, kwhBefore: 5.6, kwhAfter: 5.2, escalatedTo: null },
    { id: 24, siteId: 14, trigger: 'excess-load', sentDate: '2026-02-15', sentTime: '10:50', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 33.8, kwhAfter: 33.4, escalatedTo: null },

    // ── 14 Feb ──
    { id: 25, siteId: 19, trigger: 'early-closing', sentDate: '2026-02-14', sentTime: '15:45', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 3.1, kwhAfter: 3.0, escalatedTo: null },
    { id: 26, siteId: 22, trigger: 'excess-load', sentDate: '2026-02-14', sentTime: '13:10', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 44.2, kwhAfter: 43.8, escalatedTo: 'Ops Director' },

    // ── 13 Feb ──
    { id: 27, siteId: 23, trigger: 'late-opening', sentDate: '2026-02-13', sentTime: '09:25', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 1.0, kwhAfter: 1.0, escalatedTo: 'Regional Manager' },
    { id: 28, siteId: 12, trigger: 'shutdown', sentDate: '2026-02-13', sentTime: '18:30', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 5.4, kwhAfter: 5.3, escalatedTo: null },

    // ── 12 Feb ──
    { id: 29, siteId: 16, trigger: 'false-start', sentDate: '2026-02-12', sentTime: '06:45', responded: true, responseTime: 0.8, actioned: true, recoveryMin: 10, kwhBefore: 25.8, kwhAfter: 2.4, escalatedTo: null },
    { id: 30, siteId: 5, trigger: 'excess-load', sentDate: '2026-02-12', sentTime: '15:10', responded: true, responseTime: 3.4, actioned: true, recoveryMin: 60, kwhBefore: 32.1, kwhAfter: 24.6, escalatedTo: null },

    // ── 11 Feb ──
    { id: 31, siteId: 13, trigger: 'weekend-rogue', sentDate: '2026-02-11', sentTime: '04:10', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 5.9, kwhAfter: 5.9, escalatedTo: null },
    { id: 32, siteId: 22, trigger: 'late-opening', sentDate: '2026-02-11', sentTime: '09:38', responded: false, responseTime: null, actioned: false, recoveryMin: null, kwhBefore: 0.8, kwhAfter: 0.8, escalatedTo: 'Ops Director' },

    // ── Green Week Awards (positive reinforcement) ──
    { id: 33, siteId: 2, trigger: 'green-week', sentDate: '2026-02-21', sentTime: '08:00', responded: true, responseTime: 0.1, actioned: true, recoveryMin: null, kwhBefore: null, kwhAfter: null, escalatedTo: null },
    { id: 34, siteId: 9, trigger: 'green-week', sentDate: '2026-02-21', sentTime: '08:00', responded: true, responseTime: 0.1, actioned: true, recoveryMin: null, kwhBefore: null, kwhAfter: null, escalatedTo: null },
    { id: 35, siteId: 10, trigger: 'green-week', sentDate: '2026-02-21', sentTime: '08:00', responded: true, responseTime: 0.1, actioned: true, recoveryMin: null, kwhBefore: null, kwhAfter: null, escalatedTo: null },
    { id: 36, siteId: 6, trigger: 'green-week', sentDate: '2026-02-21', sentTime: '08:00', responded: true, responseTime: 0.2, actioned: true, recoveryMin: null, kwhBefore: null, kwhAfter: null, escalatedTo: null },
    { id: 37, siteId: 15, trigger: 'green-week', sentDate: '2026-02-21', sentTime: '08:00', responded: true, responseTime: 0.1, actioned: true, recoveryMin: null, kwhBefore: null, kwhAfter: null, escalatedTo: null },
];

// ── Site Profile Classification (from V4) ──
function classifySite(s) {
    const profiles = [];
    if (s.ahPct >= 35) profiles.push({ tag: 'High Overnight Load', type: 'capital', color: 'var(--red)' });
    else if (s.ahCV >= 40) profiles.push({ tag: 'Variable Overnight', type: 'capital', color: 'var(--amber)' });
    if (s.tradI >= 30) profiles.push({ tag: 'High Trading Intensity', type: 'capital', color: 'var(--blue)' });
    if (s.eui >= 7) profiles.push({ tag: 'High EUI', type: 'capital', color: 'var(--red)' });
    if (s.closeDown < 75) profiles.push({ tag: 'Poor Shutdown', type: 'behav', color: 'var(--amber)' });
    if (s.startUp < 80) profiles.push({ tag: 'Late Opening', type: 'behav', color: 'var(--amber)' });
    if (s.tradCV >= 20) profiles.push({ tag: 'High Trading Variability', type: 'behav', color: 'var(--amber)' });
    if (s.response < 60) profiles.push({ tag: 'Low Msg Response', type: 'behav', color: 'var(--red)' });
    if (profiles.length === 0) profiles.push({ tag: 'Compliant', type: 'ok', color: 'var(--accent)' });
    return profiles;
}

// ── Helpers ──
function generateDayProfile(tradI, ahI, tradCV, ahCV, tradStart, tradEnd) {
    const profile = [];
    for (let hh = 0; hh < 48; hh++) {
        const hr = hh / 2;
        const isTrading = hr >= tradStart && hr < tradEnd;
        const base = isTrading ? tradI : ahI;
        const cv = isTrading ? tradCV : ahCV;
        const noise = 1 + (Math.random() - 0.5) * (cv / 100) * 0.6;
        let shape = 1;
        if (isTrading) { const mid = (tradStart + tradEnd) / 2; const dist = Math.abs(hr - mid) / ((tradEnd - tradStart) / 2); shape = 0.85 + 0.3 * (1 - dist * dist); }
        else { const hac = hr >= tradEnd ? hr - tradEnd : (hr + 24 - tradEnd); if (hac < 1.5) shape = 1 + (1.5 - hac) * 0.6; }
        profile.push(Math.max(0.1, base * noise * shape));
    }
    return profile;
}

function generateSiteData(site) {
    // Normalise en-dash or hyphen before splitting
    const tradStart = parseInt((site.hours || '08:00-17:00').replace('–', '-').split('-')[0]);
    const tradEnd = parseInt((site.hours || '08:00-17:00').replace('–', '-').split('-')[1]);
    const days = [], dayLabels = [];
    const now = new Date();  // Use current date, not hardcoded reference
    for (let d = 0; d < 28; d++) {
        const date = new Date(now); date.setDate(date.getDate() - d);
        dayLabels.push(date.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' }));
        if (date.getDay() === 0) days.push(generateDayProfile(site.ahI * 0.8, site.ahI * 0.7, 10, site.ahCV, 99, 99));
        else days.push(generateDayProfile(site.tradI, site.ahI, site.tradCV, site.ahCV, tradStart, tradEnd));
    }
    return { days, dayLabels };
}

function calcPortfolioStats() {
    const s = FLEET.sites;
    const totalMwh = s.reduce((a, x) => a + x.mwh, 0);
    const totalCo2 = s.reduce((a, x) => a + x.co2, 0);
    const avgScore = Math.round(s.reduce((a, x) => a + x.score, 0) / s.length);
    const avgAhPct = Math.round(s.reduce((a, x) => a + x.ahPct, 0) / s.length);
    const avgTrend = +(s.reduce((a, x) => a + x.trend, 0) / s.length).toFixed(1);
    // FIX: Grade B is the threshold, B+ doesn't exist in data — count A and B
    const topPerformers = s.filter(x => x.grade === 'A' || x.grade === 'B').length;
    // FIX: D or worse = at risk; includes grade F if they existed
    const atRisk = s.filter(x => x.grade === 'D' || x.grade === 'F').length;
    const siteCount = s.length;
    const totalArea = s.reduce((a, x) => a + x.area, 0);
    const avgEui = +(s.reduce((a, x) => a + x.eui, 0) / s.length).toFixed(1);
    const totalAlerts = s.reduce((a, x) => a + x.alerts, 0);
    const avgResponse = Math.round(s.reduce((a, x) => a + x.response, 0) / s.length);
    // FIX: Only count avoided energy from REPORTING or COMPLETE projects
    let avoided = 0;
    if (typeof PROJECTS !== 'undefined') {
        PROJECTS.forEach(proj => {
            if (proj.status === 'reporting' || proj.status === 'complete') {
                proj.sites.forEach(ps => { avoided += siteAvoided(ps) / 1000; });
            }
        });
    }
    return { totalMwh, totalCo2, avgScore, avgAhPct, avgTrend, topPerformers, atRisk, siteCount, totalArea, avgEui, totalAlerts, avgResponse, avoided };
}

// FIX: calcRegionStats now returns correct field names (count, mwh) that match CEO table usage
function calcRegionStats() {
    const regions = {};
    FLEET.sites.forEach(s => {
        if (!regions[s.region]) regions[s.region] = { name: s.region, count: 0, mwh: 0, avgScore: 0, avgAhPct: 0, _scoreSum: 0, _ahSum: 0 };
        const r = regions[s.region];
        r.count++;
        r.mwh += s.mwh;
        r._scoreSum += s.score;
        r._ahSum += s.ahPct;
    });
    return Object.values(regions).map(r => {
        r.mwh = +r.mwh.toFixed(1);
        r.avgScore = Math.round(r._scoreSum / r.count);
        r.avgAhPct = Math.round(r._ahSum / r.count);
        return r;
    }).sort((a, b) => b.avgScore - a.avgScore);
}

function calcSiteDiscipline(siteId) {
    var alerts = MESSAGES.filter(function (m) { return m.trigger !== 'green-week' && m.siteId === siteId; });
    var total = alerts.length;
    var responded = alerts.filter(function (m) { return m.responded; });
    var actioned = alerts.filter(function (m) { return m.actioned; });
    var recovered = alerts.filter(function (m) { return m.recoveryMin !== null; });
    var avgRecovery = recovered.length > 0 ? Math.round(recovered.reduce(function (a, m) { return a + m.recoveryMin; }, 0) / recovered.length) : null;
    var isGreen = MESSAGES.some(function (m) { return m.trigger === 'green-week' && m.siteId === siteId; });
    var byTrigger = {};
    alerts.forEach(function (m) { byTrigger[m.trigger] = (byTrigger[m.trigger] || 0) + 1; });
    var repeatTrigger = null;
    Object.keys(byTrigger).forEach(function (k) { if (byTrigger[k] >= 3) repeatTrigger = k; });
    return {
        total: total,
        responded: responded.length,
        responseRate: total > 0 ? Math.round(responded.length / total * 100) : 100,
        actioned: actioned.length,
        actionRate: responded.length > 0 ? Math.round(actioned.length / responded.length * 100) : 0,
        avgRecoveryMin: avgRecovery,
        isGreen: isGreen,
        isRepeatOffender: repeatTrigger !== null,
        repeatTrigger: repeatTrigger,
        recentMessages: alerts.slice(0, 5),
        byTrigger: byTrigger
    };
}

function calcProjectStats() {
    const allSites = PROJECTS.flatMap(p => p.sites);
    // FIX: Only count avoided from projects in reporting or complete status
    const activeSites = PROJECTS.filter(p => p.status === 'reporting' || p.status === 'complete').flatMap(p => p.sites);
    const totalEstKwh = allSites.reduce((a, s) => a + s.estTradingKwh + s.estNonTradingKwh, 0);
    const totalAvoidedKwh = activeSites.reduce((a, s) => a + siteAvoided(s), 0);
    const capitalSpend = PROJECTS.filter(p => p.status !== 'scheduled').reduce((a, p) => a + p.capex, 0);
    const totalCapex = PROJECTS.reduce((a, p) => a + p.capex, 0);
    const statusCounts = {};
    PROJECTS.forEach(p => { statusCounts[p.status] = (statusCounts[p.status] || 0) + 1; });
    // FIX: Achievement = actual vs expected using cumulative series final values
    let achievedKwh = 0, targetKwh = 0;
    activeSites.forEach(ps => {
        const actual = ps.cumulativeActual.length ? ps.cumulativeActual[ps.cumulativeActual.length - 1] : 0;
        const expected = ps.cumulativeExpected.length ? ps.cumulativeExpected[Math.min(ps.cumulativeActual.length - 1, ps.cumulativeExpected.length - 1)] : 0;
        achievedKwh += actual;
        targetKwh += expected;
    });
    const achievement = targetKwh > 0 ? Math.round(achievedKwh / targetKwh * 100) : 0;
    return {
        projectCount: PROJECTS.length,
        totalProjects: PROJECTS.length,
        siteCount: allSites.length,
        totalSites: allSites.length,
        capitalSpend,
        totalSpend: totalCapex,
        deployedSpend: capitalSpend,
        totalEstMwh: (totalEstKwh / 1000).toFixed(1),
        totalEstKwh,
        totalAvoidedMwh: (totalAvoidedKwh / 1000).toFixed(1),
        totalActualKwh: totalAvoidedKwh,
        achievedKwh,
        targetKwh,
        achievement,
        statusCounts,
        byStatus: statusCounts,
        reportingProjects: PROJECTS.filter(p => p.status === 'reporting' || p.status === 'complete').length,
        successCount: activeSites.filter(s => projSiteAchievement(s) >= 90).length,
        failCount: activeSites.filter(s => projSiteAchievement(s) > 0 && projSiteAchievement(s) < 70).length,
    };
}

// ── Project Helper Functions ──
function siteEstTotal(s) { return s.estTradingKwh + s.estNonTradingKwh; }
function siteBaselineTotal(s) { return s.baselineTradKwh + s.baselineNonTradKwh; }
function siteReportingTotal(s) { return s.reportingTradKwh + s.reportingNonTradKwh; }
// FIX: Guard against non-reporting sites (reporting = 0 means not started, not zero consumption)
function siteAvoided(s) {
    if (s.baselineTradKwh === 0 && s.baselineNonTradKwh === 0) return 0; // no baseline = not measurable
    return siteBaselineTotal(s) - siteReportingTotal(s);
}
function siteAvoidedTrading(s) { return s.baselineTradKwh > 0 ? s.baselineTradKwh - s.reportingTradKwh : 0; }
function siteAvoidedNonTrading(s) { return s.baselineNonTradKwh > 0 ? s.baselineNonTradKwh - s.reportingNonTradKwh : 0; }

// FIX: Achievement is cumulative actual vs cumulative expected at same time index
function projSiteAchievement(s) {
    if (!s.cumulativeActual.length || !s.cumulativeExpected.length) return 0;
    const actual = s.cumulativeActual[s.cumulativeActual.length - 1];
    const expectedIdx = Math.min(s.cumulativeActual.length - 1, s.cumulativeExpected.length - 1);
    const expected = s.cumulativeExpected[expectedIdx];
    return expected > 0 ? Math.round(actual / expected * 100) : 0;
}
// Keep legacy alias
function siteAchievement(s) { return projSiteAchievement(s); }

function siteVerdict(s) {
    const achv = siteAchievement(s);
    if (achv <= 0) return { label: 'Pending', icon: '○', color: 'var(--text-tertiary)' };
    if (achv >= 90) return { label: 'On Track', icon: '✓', color: 'var(--green)' };
    if (achv >= 70) return { label: 'Underperforming', icon: '⚠', color: 'var(--amber)' };
    return { label: 'Below Target', icon: '✗', color: 'var(--red)' };
}
function projEstTotal(p) { return p.sites.reduce((a, s) => a + siteEstTotal(s), 0); }
// FIX: projAvoided guards against non-reporting sites
function projAvoided(p) { return p.sites.reduce((a, s) => a + siteAvoided(s), 0); }
function projAchievement(p) {
    if (p.status === 'scheduled' || p.status === 'baseline') return 0;
    let actual = 0, expected = 0;
    p.sites.forEach(s => {
        if (s.cumulativeActual.length && s.cumulativeExpected.length) {
            actual += s.cumulativeActual[s.cumulativeActual.length - 1];
            const ei = Math.min(s.cumulativeActual.length - 1, s.cumulativeExpected.length - 1);
            expected += s.cumulativeExpected[ei];
        }
    });
    return expected > 0 ? Math.round(actual / expected * 100) : 0;
}
function projVerdict(p) {
    if (p.status === 'scheduled' || p.status === 'baseline') return { label: 'Pending', icon: '○', color: 'var(--text-tertiary)' };
    const achv = projAchievement(p);
    if (achv >= 90) return { label: 'On Track', icon: '✓', color: 'var(--green)' };
    if (achv >= 70) return { label: 'Underperforming', icon: '⚠', color: 'var(--amber)' };
    return { label: 'Below Target', icon: '✗', color: 'var(--red)' };
}

const STATUS_META = {
    scheduled: { label: 'Scheduled', color: 'var(--text-tertiary)', icon: '○', order: 0 },
    baseline: { label: 'Establishing Baseline', color: 'var(--blue)', icon: '◐', order: 1 },
    inprogress: { label: 'In Progress', color: 'var(--amber)', icon: '●', order: 2 },
    reporting: { label: 'Reporting', color: 'var(--accent)', icon: '◉', order: 3 },
    complete: { label: 'Complete', color: 'var(--green)', icon: '✓', order: 4 }
};

// ── M&V Method Taxonomy — from indicative to gold standard ──
// Named tiers describing measurement rigour, not just IPMVP option letters
const MV_METHODS = {
    'indicative': {
        label: 'Indicative',
        ipmvp: 'IPMVP Option C (Short-form)',
        desc: '6-week pre/post comparison. No regression adjustment. Appropriate for first-pass feasibility and quick wins. ±20% confidence.',
        confidence: 60,
        color: 'var(--text-tertiary)',
        weeks: '6w'
    },
    'standard': {
        label: 'Standard',
        ipmvp: 'IPMVP Option C — Whole Building',
        desc: '3-month locked baseline, 3-month reporting period. Weather-normalised regression. Suitable for reporting and incentive purposes. ±10% confidence.',
        confidence: 80,
        color: 'var(--accent)',
        weeks: '12w'
    },
    'enhanced': {
        label: 'Enhanced',
        ipmvp: 'IPMVP Option B — Retrofit Isolation',
        desc: 'Sub-metered end-use isolation. Metered baseline and reporting on identified equipment. Independent regression model. ±5% confidence.',
        confidence: 90,
        color: 'var(--blue)',
        weeks: '16w'
    },
    'gold': {
        label: 'Gold Standard',
        ipmvp: 'IPMVP Option A — Partially Measured',
        desc: 'Fully stipulated parameters with independent metering and verification. Third-party review required. Suitable for green finance and carbon credit claims. ±2% confidence.',
        confidence: 98,
        color: 'var(--green)',
        weeks: '24w+'
    }
};

// Assign mv_method to each project based on their ipmvpOption
// (enriches data layer without changing raw project objects)
function getProjMethod(proj) {
    const opt = (proj.ipmvpOption || '').toLowerCase();
    if (opt.includes('option a')) return MV_METHODS['gold'];
    if (opt.includes('option b')) return MV_METHODS['enhanced'];
    // Option C — check if short-form (< 3 months baseline)
    if (proj.baselineLockedDate === null) return MV_METHODS['indicative'];
    return MV_METHODS['standard'];
}

// ── Legacy compat (used by CEO page) ──
function calcMsgStats() {
    const alerts = MESSAGES.filter(m => m.trigger !== 'green-week');
    const total = alerts.length;
    const responded = alerts.filter(m => m.responded).length;
    const avgTime = alerts.filter(m => m.responded).reduce((a, m) => a + m.responseTime, 0) / (responded || 1);
    const byType = {};
    alerts.forEach(m => {
        const label = TRIGGER_META[m.trigger]?.label || m.trigger;
        if (!byType[label]) byType[label] = { sent: 0, responded: 0 };
        byType[label].sent++;
        if (m.responded) byType[label].responded++;
    });
    return { total, responded, responseRate: Math.round(responded / total * 100), avgTime: avgTime.toFixed(1), byType };
}


// ── Discipline Funnel Stats ──

// ── Discipline Funnel Stats ──
function calcDisciplineStats() {
    const alerts = MESSAGES.filter(m => m.trigger !== 'green-week');
    const greens = MESSAGES.filter(m => m.trigger === 'green-week');
    const total = alerts.length;
    const responded = alerts.filter(m => m.responded);
    const actioned = alerts.filter(m => m.actioned);
    const recovered = alerts.filter(m => m.recoveryMin !== null);
    const avgResponseH = responded.length > 0 ? responded.reduce((a, m) => a + m.responseTime, 0) / responded.length : 0;
    const avgRecoveryMin = recovered.length > 0 ? recovered.reduce((a, m) => a + m.recoveryMin, 0) / recovered.length : 0;
    const escalated = alerts.filter(m => m.escalatedTo);

    // By trigger type
    const byTrigger = {};
    alerts.forEach(m => {
        const key = m.trigger;
        if (!byTrigger[key]) byTrigger[key] = { sent: 0, responded: 0, actioned: 0, recovered: 0, totalRecoveryMin: 0 };
        byTrigger[key].sent++;
        if (m.responded) byTrigger[key].responded++;
        if (m.actioned) byTrigger[key].actioned++;
        if (m.recoveryMin !== null) { byTrigger[key].recovered++; byTrigger[key].totalRecoveryMin += m.recoveryMin; }
    });

    // By tier
    const criticals = alerts.filter(m => TRIGGER_META[m.trigger]?.tier === 'critical');
    const disciplines = alerts.filter(m => TRIGGER_META[m.trigger]?.tier === 'discipline');

    // By site — for repeat offender + site discipline scoring
    const bySite = {};
    alerts.forEach(m => {
        if (!bySite[m.siteId]) bySite[m.siteId] = { total: 0, responded: 0, actioned: 0, triggers: {} };
        bySite[m.siteId].total++;
        if (m.responded) bySite[m.siteId].responded++;
        if (m.actioned) bySite[m.siteId].actioned++;
        bySite[m.siteId].triggers[m.trigger] = (bySite[m.siteId].triggers[m.trigger] || 0) + 1;
    });

    // Repeat offenders: same trigger type ≥ 3 times in the period
    const repeatOffenders = [];
    Object.keys(bySite).forEach(siteId => {
        const site = FLEET.sites.find(s => s.id === parseInt(siteId));
        Object.keys(bySite[siteId].triggers).forEach(trigger => {
            if (bySite[siteId].triggers[trigger] >= 3) {
                repeatOffenders.push({
                    siteId: parseInt(siteId),
                    siteName: site ? site.name : '—',
                    trigger,
                    count: bySite[siteId].triggers[trigger],
                    responseRate: bySite[siteId].total > 0 ? Math.round(bySite[siteId].responded / bySite[siteId].total * 100) : 0
                });
            }
        });
    });

    // Green sites
    const greenSites = greens.map(m => {
        const site = FLEET.sites.find(s => s.id === m.siteId);
        return { siteId: m.siteId, name: site ? site.name : '—', score: site ? site.score : 0, grade: site ? site.grade : '—' };
    });

    return {
        total,
        responded: responded.length,
        responseRate: total > 0 ? Math.round(responded.length / total * 100) : 0,
        actioned: actioned.length,
        actionRate: responded.length > 0 ? Math.round(actioned.length / responded.length * 100) : 0,
        avgResponseH: avgResponseH.toFixed(1),
        avgRecoveryMin: Math.round(avgRecoveryMin),
        escalated: escalated.length,
        criticals: criticals.length,
        disciplines: disciplines.length,
        byTrigger,
        bySite,
        repeatOffenders,
        greenSites,
    };
}
