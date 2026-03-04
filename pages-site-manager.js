// ═══════════════════════════════════════════════
// SEM Retail V5 — Energy Manager (Site Configuration)
// Capture: Area (m²), Trading Hours, Region, Meter,
//          Operational Calendar, Tariff, Contacts
// Lives under Admin in the sidebar
// ═══════════════════════════════════════════════

// ── Editable site config store (mirrors FLEET.sites data + extra fields) ──
// In production this would come from an API; here it's derived from FLEET + extended.
let _siteConfigs = null;

function getSiteConfigs() {
    if (_siteConfigs) return _siteConfigs;
    _siteConfigs = FLEET.sites.map(s => ({
        id: s.id,
        name: s.name,
        region: s.region,
        area: s.area,
        hours: s.hours,
        // Per-day schedule — derived from base hours string, with realistic retail defaults
        daySchedule: (() => {
            const base = (s.hours || '08:00-17:00');
            const [baseOpen, baseClose] = base.replace('–', '-').split('-').map(t => t.trim());
            return {
                Mon: { open: baseOpen, close: baseClose, closed: false },
                Tue: { open: baseOpen, close: baseClose, closed: false },
                Wed: { open: baseOpen, close: baseClose, closed: false },
                Thu: { open: baseOpen, close: baseClose, closed: false },
                Fri: { open: baseOpen, close: baseClose, closed: false },
                // Saturdays typically open 09:00 - one hour after standard open, close one hour early
                Sat: { open: baseOpen < '09:00' ? '09:00' : baseOpen, close: baseClose > '18:00' ? '18:00' : baseClose, closed: false },
                // Sundays shorter — 10:00 to 15:00 unless base already shorter
                Sun: { open: '10:00', close: '15:00', closed: false },
            };
        })(),
        // Backwards-compat derived values (Mon hours)
        get openTime() { return this.daySchedule.Mon.open; },
        get closeTime() { return this.daySchedule.Mon.close; },
        // Extended fields (defaults, would be real in prod)
        storeType: 'Retail — Fashion',
        meterRef: `MSM-${String(s.id).padStart(4, '0')}`,
        meterType: 'Smart AMI (30-min)',
        tariffCode: 'Landis+Gyr — Time-of-Use C',
        tariffRate: 2.85,               // R/kWh blended
        demandCharge: 180,              // R/kVA/month
        timezone: 'Africa/Johannesburg',
        primaryContact: 'Store Manager',
        primaryEmail: `store${s.id}@lewisretail.co.za`,
        escalationContact: 'Regional Manager',
        tradingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        publicHolidaySchedule: 'saturday', // 'closed' | 'weekday' | 'saturday'
        baselineMethod: s.id <= 10 ? 'standard' : 'indicative',
        reportingFrequency: 'daily',
        alertSLA: 75,                   // % response within 4hr
        notes: '',
        // Status
        commissioned: true,
        hasSmartMeter: true,
        lastUpdated: '2026-02-15',
    }));
    return _siteConfigs;
}

// Active state
let _smFilter = 'all';
let _smSearch = '';
let _smSelected = null; // siteId being edited
let _smDirty = {};      // { [siteId]: { field: value } } — pending changes
let _smSaved = new Set(); // siteIds with saved changes this session
let _smTab = 'identity'; // active detail tab

// ── Installation Job Card data (per siteId) ──
// In production, fetched from the installer app API.
const INSTALLATION_JOBS = {
    // Site 1 — Boksburg
    1: {
        status: 'complete',
        type: 'Standalone Installation',
        deviceId: '3071125B00013',
        address: 'Shop 32, EastRand Mall, Boksburg, Gauteng',
        installer: { name: 'John Pinto', email: 'john@electrosol.co.za' },
        started: '2026-01-28T08:27:31Z',
        completed: '2026-01-28T08:41:40Z',
        gps: { lat: -26.184, lng: 28.168 },
        notes: 'Meter in main kitchen DB. CT orientation confirmed.',
        ctRatio: '200:5',
        recordTimestamp: '2026-01-28T08:29:05.590Z',
        voltage: { a: 228.866, b: 232.639, c: 230.909 },
        currentRaw: { a: 1.318, b: 1.328, c: 0.423 },
        current: { a: 52.706, b: 53.138, c: 16.932 },
        powerRaw: { a: 0.2969, b: 0.3036, c: 0.0963 },
        power: { a: 11.8768, b: 12.1436, c: 3.8508 },
        totalPower: 27.8713,
        frequency: 49.977,
        pf: { a: 0.986, b: 0.984, c: 0.987 },
        photos: [
            { label: 'CT Ratio', url: null },
            { label: 'Voltage Leads', url: null },
            { label: 'Meter Bottom Terminals', url: null },
            { label: 'Meter Top Terminals', url: null },
            { label: 'Antenna Placement', url: null },
            { label: 'DB Board', url: null },
        ]
    },
    // Site 2 — Sandton City
    2: {
        status: 'complete',
        type: 'Standalone Installation',
        deviceId: '3071125B00021',
        address: 'Shop 14B, Sandton City Mall, Sandton, Gauteng',
        installer: { name: 'Sarah van der Berg', email: 'sarah@electrosol.co.za' },
        started: '2026-01-15T09:12:00Z',
        completed: '2026-01-15T09:31:22Z',
        gps: { lat: -26.107, lng: 28.056 },
        notes: 'Main incomer DB in back-of-house plant room. Clear access.',
        ctRatio: '200:5',
        recordTimestamp: '2026-01-15T09:14:11.200Z',
        voltage: { a: 229.4, b: 231.2, c: 228.8 },
        currentRaw: { a: 1.542, b: 1.612, c: 1.388 },
        current: { a: 61.68, b: 64.48, c: 55.52 },
        powerRaw: { a: 0.3531, b: 0.3721, c: 0.3108 },
        power: { a: 14.124, b: 14.884, c: 12.432 },
        totalPower: 41.44,
        frequency: 50.012,
        pf: { a: 0.989, b: 0.987, c: 0.983 },
        photos: [
            { label: 'CT Ratio', url: null },
            { label: 'Voltage Leads', url: null },
            { label: 'Meter DB', url: null },
            { label: 'Antenna Placement', url: null },
        ]
    }
    // Additional sites would have their job cards populated from the installer app API
};

// ── Helper: apply pending edits ──
function smConfig(siteId) {
    const base = getSiteConfigs().find(s => s.id === siteId);
    return Object.assign({}, base, _smDirty[siteId] || {});
}

// ─────────────────────────────────────────────
// MAIN RENDER
// ─────────────────────────────────────────────
function renderSiteManagerPage() {
    const configs = getSiteConfigs();
    const filtered = configs.filter(c => {
        if (_smFilter !== 'all' && c.region !== _smFilter) return false;
        if (_smSearch && !c.name.toLowerCase().includes(_smSearch.toLowerCase())) return false;
        return true;
    });

    const regions = [...new Set(configs.map(c => c.region))].sort();
    const incomplete = configs.filter(c => !c.area || !c.openTime);
    const missingMeter = configs.filter(c => !c.hasSmartMeter);

    document.getElementById('page-siteManager').innerHTML = `
        <div class="page-header" style="margin-bottom:4px">
            <h1>Energy Manager</h1>
            <p>Site configuration · ${configs.length} sites · Trading hours, area, metering & contacts</p>
        </div>

        <!-- Status Bar -->
        <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:8px;padding:8px 16px;background:${incomplete.length > 0 ? 'var(--amber)15' : 'var(--green)15'};border:1px solid ${incomplete.length > 0 ? 'var(--amber)' : 'var(--green)'};border-radius:8px;font-size:12px">
                <span style="font-weight:700;color:${incomplete.length > 0 ? 'var(--amber)' : 'var(--green)'}">
                    ${incomplete.length > 0 ? `⚠ ${incomplete.length} sites need configuration` : '✓ All sites configured'}
                </span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;padding:8px 16px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;font-size:12px;color:var(--text-secondary)">
                📡 ${configs.length - missingMeter.length}/${configs.length} smart meters connected
            </div>
            <div style="display:flex;align-items:center;gap:8px;padding:8px 16px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;font-size:12px;color:var(--text-secondary)">
                🏢 ${configs.filter(c => c.area > 0).length}/${configs.length} areas confirmed
            </div>
        </div>

        <!-- Two-panel layout: list + detail editor -->
        <div style="display:grid;grid-template-columns:340px 1fr;gap:16px;align-items:start">

            <!-- LEFT: Site List Panel -->
            <div style="position:sticky;top:0">
                <!-- Search + filter -->
                <div style="margin-bottom:10px;display:flex;flex-direction:column;gap:8px">
                    <div style="position:relative">
                        <svg viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:14px;height:14px;pointer-events:none">
                            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                        </svg>
                        <input id="smSearch" type="text" placeholder="Search sites…" value="${_smSearch}"
                            onkeyup="_smSearch=this.value;renderSiteManagerPage()"
                            style="width:100%;padding:9px 12px 9px 32px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;box-sizing:border-box;outline:none">
                    </div>
                    <div style="display:flex;gap:4px;flex-wrap:wrap">
                        <button onclick="_smFilter='all';renderSiteManagerPage()" style="padding:4px 10px;font-size:11px;font-weight:600;border-radius:10px;border:1px solid ${_smFilter === 'all' ? 'var(--accent)' : 'var(--border)'};background:${_smFilter === 'all' ? 'var(--accent)' : 'var(--bg-elevated)'};color:${_smFilter === 'all' ? 'white' : 'var(--text-secondary)'};cursor:pointer">All</button>
                        ${regions.map(r => `<button onclick="_smFilter='${r}';renderSiteManagerPage()" style="padding:4px 10px;font-size:11px;font-weight:600;border-radius:10px;border:1px solid ${_smFilter === r ? 'var(--accent)' : 'var(--border)'};background:${_smFilter === r ? 'var(--accent)' : 'var(--bg-elevated)'};color:${_smFilter === r ? 'white' : 'var(--text-secondary)'};cursor:pointer">${r.replace('KwaZulu-Natal', 'KZN').replace('Northern Cape', 'N. Cape').replace('Eastern Cape', 'E. Cape').replace('Western Cape', 'W. Cape')}</button>`).join('')}
                    </div>
                </div>

                <!-- Site list -->
                <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;overflow:hidden;max-height:calc(100vh - 260px);overflow-y:auto">
                    ${filtered.map((c, i) => {
        const cfg = smConfig(c.id);
        const hasDirty = !!_smDirty[c.id] && Object.keys(_smDirty[c.id]).length > 0;
        const isSaved = _smSaved.has(c.id) && !hasDirty;
        const isSelected = _smSelected === c.id;
        const isIncomplete = !c.area || !c.openTime;
        return `<div onclick="_smSelected=${c.id};_smTab='identity';renderSiteManagerPage()"
                    style="display:flex;align-items:center;gap:12px;padding:12px 14px;cursor:pointer;border-bottom:1px solid var(--border);
                    background:${isSelected ? 'var(--accent)10' : 'transparent'};
                    border-left:3px solid ${isSelected ? 'var(--accent)' : 'transparent'};
                    transition:background 0.1s">
                    <div style="flex:1;min-width:0">
                        <div style="font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${isSelected ? 'var(--accent)' : 'var(--text-primary)'}">${c.name}</div>
                        <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px">${c.region} · ${cfg.area ? cfg.area + ' m²' : '<span style="color:var(--amber)">Missing area</span>'} · ${cfg.openTime}–${cfg.closeTime}</div>
                    </div>
                    <div style="display:flex;gap:4px;align-items:center;flex-shrink:0">
                        ${isIncomplete ? '<span style="font-size:9px;padding:2px 6px;border-radius:6px;background:var(--amber)20;color:var(--amber);font-weight:700">NEEDS DATA</span>' : ''}
                        ${hasDirty ? '<span style="font-size:9px;padding:2px 6px;border-radius:6px;background:var(--blue)20;color:var(--blue);font-weight:700">UNSAVED</span>' : ''}
                        ${isSaved ? '<span style="font-size:9px;color:var(--green);font-weight:700">✓</span>' : ''}
                    </div>
                </div>`;
    }).join('')}
                </div>
                <div style="margin-top:8px;font-size:11px;color:var(--text-tertiary);text-align:center">${filtered.length} of ${configs.length} sites shown</div>
            </div>

            <!-- RIGHT: Detail Editor Panel -->
            <div>
                ${_smSelected ? renderSiteEditor(_smSelected) : `
                <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:60px 40px;text-align:center;color:var(--text-tertiary)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:48px;height:48px;margin:0 auto 16px;opacity:0.3;display:block">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    <h3 style="font-size:15px;font-weight:600;color:var(--text-secondary);margin-bottom:8px">Select a site to configure</h3>
                    <p style="font-size:13px;line-height:1.5">Click any site in the list to view and edit its energy configuration — trading hours, floor area, metering, tariff and contacts.</p>
                </div>`}
            </div>
        </div>
    `;

    // Focus search if it was active
    if (_smSearch) {
        const el = document.getElementById('smSearch');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }
}

// ─────────────────────────────────────────────
// SITE EDITOR PANEL
// ─────────────────────────────────────────────
function renderSiteEditor(siteId) {
    const cfg = smConfig(siteId);
    const hasDirty = !!_smDirty[siteId] && Object.keys(_smDirty[siteId]).length > 0;
    const isSaved = _smSaved.has(siteId) && !hasDirty;

    const tabs = [
        { key: 'identity', label: '🏢 Identity' },
        { key: 'schedule', label: '🕐 Schedule' },
        { key: 'metering', label: '📡 Metering' },
        { key: 'contacts', label: '👤 Contacts' },
        { key: 'livedata', label: '📶 Live Data' },
        { key: 'jobcard', label: '🔧 Job Card' },
    ];

    return `
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;overflow:hidden">
            <!-- Editor header -->
            <div style="padding:20px 24px 0;border-bottom:1px solid var(--border)">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
                    <div>
                        <h2 style="margin:0;font-size:18px;font-weight:800">${cfg.name}</h2>
                        <div style="font-size:12px;color:var(--text-tertiary);margin-top:3px">${cfg.region} · ID: ${cfg.id} · Last updated: ${cfg.lastUpdated}</div>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center">
                        ${hasDirty ? `
                        <button onclick="smDiscardChanges(${siteId})" style="padding:7px 14px;border-radius:8px;border:1px solid var(--border);background:var(--bg-elevated);color:var(--text-secondary);font-size:12px;font-weight:600;cursor:pointer">Discard</button>
                        <button onclick="smSaveChanges(${siteId})" style="padding:7px 16px;border-radius:8px;border:none;background:var(--accent);color:white;font-size:12px;font-weight:700;cursor:pointer">Save Changes</button>
                        ` : isSaved ? `
                        <span style="font-size:12px;color:var(--green);font-weight:700">✓ Saved</span>
                        ` : `
                        <span style="font-size:12px;color:var(--text-tertiary)">No changes</span>
                        `}
                    </div>
                </div>
                <!-- Tabs -->
                <div style="display:flex;gap:0">
                    ${tabs.map(t => `
                    <button onclick="_smTab='${t.key}';renderSiteManagerPage()"
                        style="padding:8px 18px;font-size:12px;font-weight:600;border:none;border-bottom:2px solid ${_smTab === t.key ? 'var(--accent)' : 'transparent'};background:transparent;color:${_smTab === t.key ? 'var(--accent)' : 'var(--text-secondary)'};cursor:pointer;white-space:nowrap;transition:all 0.15s">
                        ${t.label}
                    </button>`).join('')}
                </div>
            </div>

            <!-- Tab content -->
            <div style="padding:24px">
                ${_smTab === 'identity' ? renderTabIdentity(cfg, siteId) : ''}
                ${_smTab === 'schedule' ? renderTabSchedule(cfg, siteId) : ''}
                ${_smTab === 'metering' ? renderTabMetering(cfg, siteId) : ''}
                ${_smTab === 'contacts' ? renderTabContacts(cfg, siteId) : ''}
                ${_smTab === 'livedata' ? renderTabLiveData(siteId) : ''}
                ${_smTab === 'jobcard' ? renderTabJobCard(siteId) : ''}
            </div>
        </div>
    `;
}

// ─────────────────────────────────────────────
// TAB: Identity (Name, Region, Area, Store Type)
// ─────────────────────────────────────────────
function renderTabIdentity(cfg, siteId) {
    return `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
            ${smField('Site Name', 'name', cfg.name, siteId, 'text', 'The official site name as it appears in reports')}
            ${smField('Region', 'region', cfg.region, siteId, 'select', 'Geographic region for grouping and reporting',
        ['Gauteng', 'KwaZulu-Natal', 'Western Cape', 'Eastern Cape', 'Northern Cape', 'Free State', 'Limpopo', 'Mpumalanga'])}
            ${smField('Store Type', 'storeType', cfg.storeType, siteId, 'select', 'Used to benchmark EUI against similar stores',
            ['Retail — Fashion', 'Retail — Furniture', 'Retail — Electronics', 'Retail — Grocery', 'Retail — Mixed', 'Warehouse', 'Distribution Centre'])}
            ${smNumberField('Floor Area (m²)', 'area', cfg.area, siteId, 1, 50000, 1,
                'Gross leasable area used to calculate EUI (kWh/m²). Critical for benchmarking.')}
        </div>

        <!-- Area preview -->
        ${cfg.area > 0 ? `
        <div style="margin-top:20px;padding:16px 20px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;display:flex;gap:24px">
            <div>
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">Current EUI</div>
                <div style="font-size:20px;font-weight:800;color:${cfg.eui >= 7 ? 'var(--red)' : cfg.eui >= 6 ? 'var(--amber)' : 'var(--green)'}">
                    ${(FLEET.sites.find(s => s.id === siteId)?.eui || '—')} <span style="font-size:12px;font-weight:500;color:var(--text-secondary)">kWh/m²/month</span>
                </div>
            </div>
            <div>
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">m² Grade</div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary)">${cfg.area < 150 ? 'Small' : cfg.area < 250 ? 'Medium' : cfg.area < 350 ? 'Large' : 'XL'}</div>
            </div>
            <div>
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">Monthly MWh</div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary)">${FLEET.sites.find(s => s.id === siteId)?.mwh?.toFixed(1) || '—'} <span style="font-size:12px;color:var(--text-secondary)">MWh</span></div>
            </div>
        </div>
        ` : `
        <div style="margin-top:20px;padding:14px 18px;background:var(--amber)08;border:1px solid var(--amber);border-radius:8px;font-size:13px;color:var(--text-secondary);line-height:1.5">
            ⚠️ <strong>Floor area is required</strong> — EUI (kWh/m²) cannot be calculated without it. This metric is used in benchmarking, scoring, and all M&V calculations.
        </div>
        `}
    `;
}

// ─────────────────────────────────────────────
// TAB: Schedule — per-day trading hours
// ─────────────────────────────────────────────
function renderTabSchedule(cfg, siteId) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayNames = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
    const sched = cfg.daySchedule || {};

    // Build stats: total trading days, total hours/week
    const openDays = days.filter(d => !sched[d]?.closed);
    const totalHrsPerWeek = openDays.reduce((acc, d) => {
        const oh = parseInt(sched[d]?.open?.split(':')[0] || 8);
        const ch = parseInt(sched[d]?.close?.split(':')[0] || 17);
        return acc + Math.max(0, ch - oh);
    }, 0);

    return `
        <!-- Per-day schedule grid -->
        <div style="margin-bottom:20px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary)">Weekly Trading Schedule</div>
                <div style="display:flex;gap:6px">
                    <button onclick="smCopyToWeekdays(${siteId},'Mon')" style="padding:4px 10px;font-size:10px;font-weight:600;border-radius:6px;border:1px solid var(--border);background:var(--bg-elevated);color:var(--text-secondary);cursor:pointer" title="Copy Monday hours to Tue–Fri">Copy Mon→ Weekdays</button>
                    <button onclick="smCopyToAll(${siteId},'Mon')" style="padding:4px 10px;font-size:10px;font-weight:600;border-radius:6px;border:1px solid var(--border);background:var(--bg-elevated);color:var(--text-secondary);cursor:pointer" title="Copy Monday hours to all 7 days">Copy Mon→ All</button>
                </div>
            </div>

            <!-- Day rows -->
            <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;overflow:hidden">
                <!-- Header row -->
                <div style="display:grid;grid-template-columns:100px 1fr 1fr 110px;gap:0;padding:8px 14px;background:var(--bg-elevated);border-bottom:1px solid var(--border)">
                    <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary)">Day</div>
                    <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary)">Opens</div>
                    <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary)">Closes</div>
                    <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);text-align:center">Status</div>
                </div>

                ${days.map((d, i) => {
        const ds = sched[d] || { open: '08:00', close: '17:00', closed: false };
        const isClosed = ds.closed;
        const isWeekend = d === 'Sat' || d === 'Sun';
        const oh = parseInt(ds.open?.split(':')[0] || 8);
        const ch = parseInt(ds.close?.split(':')[0] || 17);
        const tradingHrs = Math.max(0, ch - oh);
        const pctOpen = (oh / 24) * 100;
        const pctBar = ((ch - oh) / 24) * 100;
        const isLast = i === days.length - 1;

        return `
                    <div style="border-bottom:${isLast ? 'none' : '1px solid var(--border)'}">
                        <div style="display:grid;grid-template-columns:100px 1fr 1fr 110px;gap:0;padding:10px 14px;align-items:center;
                            background:${isClosed ? 'var(--bg-base)' : 'transparent'};opacity:${isClosed ? 0.7 : 1}">
                            <div>
                                <div style="font-size:12px;font-weight:700;color:${isWeekend ? 'var(--accent)' : 'var(--text-primary)'}">${d}</div>
                                <div style="font-size:9px;color:var(--text-tertiary);margin-top:1px">${dayNames[d]}</div>
                            </div>
                            <div style="padding-right:12px">
                                <input type="time" value="${ds.open}" ${isClosed ? 'disabled' : ''}
                                    onchange="smSetDayField(${siteId},'${d}','open',this.value)"
                                    style="padding:6px 8px;border:1px solid ${isClosed ? 'var(--border)' : 'var(--border)'};border-radius:6px;
                                    background:${isClosed ? 'var(--bg-elevated)' : 'var(--bg-elevated)'};color:${isClosed ? 'var(--text-tertiary)' : 'var(--text-primary)'};
                                    font-size:12px;font-weight:600;width:100%;box-sizing:border-box;outline:none;cursor:${isClosed ? 'not-allowed' : 'pointer'}"
                                    onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                            </div>
                            <div style="padding-right:12px">
                                <input type="time" value="${ds.close}" ${isClosed ? 'disabled' : ''}
                                    onchange="smSetDayField(${siteId},'${d}','close',this.value)"
                                    style="padding:6px 8px;border:1px solid var(--border);border-radius:6px;
                                    background:var(--bg-elevated);color:${isClosed ? 'var(--text-tertiary)' : 'var(--text-primary)'};
                                    font-size:12px;font-weight:600;width:100%;box-sizing:border-box;outline:none;cursor:${isClosed ? 'not-allowed' : 'pointer'}"
                                    onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                            </div>
                            <div style="display:flex;align-items:center;justify-content:center">
                                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:11px;font-weight:600;color:${isClosed ? 'var(--red)' : 'var(--green)'}">
                                    <div onclick="smToggleDayClosed(${siteId},'${d}')"
                                        style="width:34px;height:18px;border-radius:9px;background:${isClosed ? 'var(--red)' : 'var(--green)'};
                                        position:relative;cursor:pointer;transition:background 0.2s;flex-shrink:0">
                                        <div style="position:absolute;top:2px;left:${isClosed ? '2px' : '16px'};width:14px;height:14px;border-radius:7px;
                                            background:white;transition:left 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>
                                    </div>
                                    ${isClosed ? 'Closed' : `${tradingHrs}h`}
                                </label>
                            </div>
                        </div>
                        <!-- Micro timeline bar -->
                        ${!isClosed ? `
                        <div style="height:4px;background:var(--bg-elevated);margin:0 14px 8px;border-radius:2px;position:relative;overflow:hidden">
                            <div style="position:absolute;left:${pctOpen}%;width:${pctBar}%;height:100%;background:${isWeekend ? 'var(--accent)' : 'var(--green)'};opacity:0.6;border-radius:2px"></div>
                        </div>` : `<div style="height:12px"></div>`}
                    </div>`;
    }).join('')}
            </div>
        </div>

        <!-- Summary strip -->
        <div style="display:flex;gap:16px;margin-bottom:20px;padding:12px 16px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px">
            <div style="text-align:center">
                <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:3px">Open Days</div>
                <div style="font-size:18px;font-weight:800;color:var(--text-primary)">${openDays.length} <span style="font-size:11px;font-weight:400;color:var(--text-secondary)">/ 7</span></div>
            </div>
            <div style="width:1px;background:var(--border)"></div>
            <div style="text-align:center">
                <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:3px">Trading Hours / Week</div>
                <div style="font-size:18px;font-weight:800;color:var(--text-primary)">${totalHrsPerWeek} <span style="font-size:11px;font-weight:400;color:var(--text-secondary)">hrs</span></div>
            </div>
            <div style="width:1px;background:var(--border)"></div>
            <div style="text-align:center">
                <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:3px">After-Hours Monitored</div>
                <div style="font-size:18px;font-weight:800;color:var(--accent)">${168 - totalHrsPerWeek} <span style="font-size:11px;font-weight:400;color:var(--text-secondary)">hrs / wk</span></div>
            </div>
            <div style="width:1px;background:var(--border)"></div>
            <div style="flex:1">
                <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:6px">Weekly window (Mon–Sun)</div>
                <div style="height:16px;background:var(--bg-base);border-radius:4px;position:relative;overflow:hidden;border:1px solid var(--border)">
                    ${days.map((d, i) => {
        const ds2 = sched[d] || { open: '08:00', close: '17:00', closed: false };
        if (ds2.closed) return '';
        const dayPct = (i / 7) * 100;
        const dayW = (1 / 7) * 100;
        const oh2 = parseInt(ds2.open?.split(':')[0] || 8);
        const ch2 = parseInt(ds2.close?.split(':')[0] || 17);
        const barLeft = dayPct + (oh2 / 24) * dayW;
        const barWidth = ((ch2 - oh2) / 24) * dayW;
        const isWknd = d === 'Sat' || d === 'Sun';
        return `<div style="position:absolute;left:${barLeft.toFixed(2)}%;width:${barWidth.toFixed(2)}%;height:100%;background:${isWknd ? 'var(--accent)' : 'var(--green)'};opacity:0.5"></div>`;
    }).join('')}
                    ${days.map((_, i) => `<div style="position:absolute;left:${(i / 7) * 100}%;width:1px;height:100%;background:var(--border)"></div>`).join('')}
                </div>
                <div style="display:flex;justify-content:space-between;margin-top:3px;font-size:8px;color:var(--text-tertiary)">
                    ${days.map(d => `<span>${d}</span>`).join('')}
                </div>
            </div>
        </div>

        <!-- Public holidays + timezone -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
            ${smSelectField('Public Holiday Hours', 'publicHolidaySchedule', cfg.publicHolidaySchedule || 'saturday', siteId,
        'Which day schedule applies on public holidays', [
        { value: 'weekday', label: 'Same as weekday (Mon)' },
        { value: 'saturday', label: 'Same as Saturday' },
        { value: 'sunday', label: 'Same as Sunday' },
        { value: 'closed', label: 'Closed on public holidays' },
    ])}
            ${smField('Timezone', 'timezone', cfg.timezone, siteId, 'select', 'IANA timezone for interval alignment',
        ['Africa/Johannesburg', 'Africa/Cairo', 'Africa/Nairobi', 'Africa/Lagos', 'UTC'])}
        </div>
    `;
}

// ─────────────────────────────────────────────
// TAB: Metering (Meter ref, type, tariff)
// ─────────────────────────────────────────────
function renderTabMetering(cfg, siteId) {
    return `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smField('Meter Reference', 'meterRef', cfg.meterRef, siteId, 'text', 'Utility meter number or AMI device ID')}
            ${smField('Meter Type', 'meterType', cfg.meterType, siteId, 'select', 'Determines available data resolution',
        ['Smart AMI (30-min)', 'Smart AMI (60-min)', 'Pulse Logger (30-min)', 'Manual Read (Monthly)', 'Sub-metered (15-min)', 'Virtual / Estimated'])}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smField('Tariff Code', 'tariffCode', cfg.tariffCode, siteId, 'text', 'Utility tariff schedule reference')}
            ${smNumberField('Blended Tariff Rate (R/kWh)', 'tariffRate', cfg.tariffRate, siteId, 0.5, 10, 0.01,
            'Used for financial calculations — cost avoidance, payback, ROI')}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smNumberField('Demand Charge (R/kVA/month)', 'demandCharge', cfg.demandCharge, siteId, 0, 1000, 1,
                'Maximum demand component of the tariff')}
            ${smSelectField('Smart Meter Connected', 'hasSmartMeter', cfg.hasSmartMeter ? 'true' : 'false', siteId,
                    'Confirms live 30-min interval data is available', [
                    { value: 'true', label: '✓ Connected — live data' },
                    { value: 'false', label: '✗ Not connected — manual / estimated' }
                ])}
        </div>

        <!-- M&V method -->
        <div style="margin-top:4px">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:10px">Default M&V Baseline Method</div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">
                ${['indicative', 'standard', 'enhanced', 'gold'].map(key => {
                    const mv = MV_METHODS[key];
                    const isActive = cfg.baselineMethod === key;
                    return `<label onclick="smSetField(${siteId},'baselineMethod','${key}');renderSiteManagerPage()"
                    style="display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:8px;border:1px solid ${isActive ? mv.color : 'var(--border)'};background:${isActive ? mv.color + '10' : 'var(--bg-elevated)'};cursor:pointer;transition:all 0.15s">
                    <div style="display:flex;align-items:center;gap:8px">
                        <input type="radio" name="mvMethod_${siteId}" ${isActive ? 'checked' : ''} style="accent-color:${mv.color}">
                        <span style="font-size:12px;font-weight:700;color:${mv.color}">${mv.label}</span>
                    </div>
                    <div style="font-size:9px;color:var(--text-tertiary)">${mv.weeks} baseline · ±${({ gold: 2, enhanced: 5, standard: 10, indicative: 20 }[key])}%</div>
                </label>`;
                }).join('')}
            </div>
            <div style="font-size:11px;color:var(--text-tertiary);margin-top:8px;line-height:1.5">
                ${MV_METHODS[cfg.baselineMethod]?.desc || ''}
            </div>
        </div>
    `;
}

// ─────────────────────────────────────────────
// TAB: Contacts (Primary, Escalation, SLA)
// ─────────────────────────────────────────────
function renderTabContacts(cfg, siteId) {
    return `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smField('Primary Contact Role', 'primaryContact', cfg.primaryContact, siteId, 'text', 'Who receives alerts at this site')}
            ${smField('Primary Email', 'primaryEmail', cfg.primaryEmail, siteId, 'email', 'Alert notifications and reports are sent here')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smField('Escalation Contact', 'escalationContact', cfg.escalationContact, siteId, 'text', 'Escalation recipient if SLA is breached')}
            ${smNumberField('Alert SLA Target (%)', 'alertSLA', cfg.alertSLA, siteId, 0, 100, 5,
        'Target response rate for alerts at this site. Portfolio default is 75%.')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            ${smSelectField('Reporting Frequency', 'reportingFrequency', cfg.reportingFrequency, siteId,
            'How often scheduled energy reports are generated', [
            { value: 'daily', label: 'Daily digest' },
            { value: 'weekly', label: 'Weekly summary' },
            { value: 'monthly', label: 'Monthly report only' },
        ])}
        </div>

        <!-- Notes -->
        <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">Site Notes</div>
            <div style="font-size:11px;color:var(--text-tertiary);margin-bottom:6px">Known constraints, maintenance issues, or contextual information</div>
            <textarea id="smNotes_${siteId}" onchange="smSetField(${siteId},'notes',this.value)"
                placeholder="e.g. Undergoing refrigeration upgrade until April 2026. Metering suspended during works period."
                style="width:100%;min-height:100px;padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;line-height:1.5;resize:vertical;box-sizing:border-box;outline:none;font-family:inherit">${cfg.notes}</textarea>
        </div>
    `;
}

// ─────────────────────────────────────────────
// TAB: Installation Job Card
// ─────────────────────────────────────────────
function renderTabJobCard(siteId) {
    const job = INSTALLATION_JOBS[siteId];
    if (!job) {
        return `
        <div style="text-align:center;padding:48px 24px;color:var(--text-tertiary)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:44px;height:44px;margin:0 auto 16px;opacity:0.3;display:block">
                <rect x="2" y="3" width="20" height="18" rx="2"/>
                <path d="M8 7h8M8 11h8M8 15h5"/>
                <path d="M17 17l2 2 4-4" opacity="0"/>
            </svg>
            <div style="font-size:14px;font-weight:600;color:var(--text-secondary);margin-bottom:8px">No job card recorded</div>
            <div style="font-size:12px;line-height:1.6">Installation data is pushed automatically from the<br>Augos Installer App once commissioning is complete.</div>
        </div>`;
    }

    // Duration
    const startMs = new Date(job.started).getTime();
    const endMs = new Date(job.completed).getTime();
    const durMin = Math.round((endMs - startMs) / 60000);
    const startFmt = new Date(job.started).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
    const endFmt = new Date(job.completed).toLocaleString('en-ZA', { timeStyle: 'short' });
    const tsUtcFmt = new Date(job.recordTimestamp).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'medium' });
    const gpsUrl = `https://maps.google.com/?q=${job.gps.lat},${job.gps.lng}`;

    // Phase validation helper — pass if voltage 207–253V, PF > 0.95, freq 49.5–50.5Hz
    const vPass = v => v >= 207 && v <= 253;
    const iPass = i => i > 0;
    const pPass = p => p > 0;
    const pfPass = p => p >= 0.95;
    const fPass = f => f >= 49.5 && f <= 50.5;

    // Phase colours
    const PA = 'var(--red)', PB = 'var(--amber)', PC = 'var(--blue)';

    function phaseRow(label, colA, colB, colC, unit, passA, passB, passC) {
        return `
        <div style="display:grid;grid-template-columns:90px 1fr 1fr 1fr;gap:0;border-bottom:1px solid var(--border)">
            <div style="padding:9px 12px;font-size:11px;color:var(--text-tertiary);font-weight:600;border-right:1px solid var(--border)">${label}</div>
            ${[[colA, passA, PA], [colB, passB, PB], [colC, passC, PC]].map(([val, pass, col]) => `
            <div style="padding:9px 12px;text-align:right;border-right:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
                <span style="font-size:11px;color:${col};font-weight:700">${typeof val === 'number' ? val.toFixed(3) : val} <span style="font-size:9px;font-weight:400;color:var(--text-tertiary)">${unit}</span></span>
                <span style="font-size:11px;margin-left:6px">${pass ? '<span style="color:var(--green)">✓</span>' : '<span style="color:var(--red)">✗</span>'}</span>
            </div>`).join('')}
        </div>`;
    }

    // Photo placeholder SVG (since no actual URLs available in demo)
    function photoPlaceholder(label, idx) {
        const icons = ['🔌', '⚡', '🔧', '🔩', '📡', '🛠️'];
        const colors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];
        return `
        <div style="display:flex;flex-direction:column;gap:8px">
            <div style="aspect-ratio:4/3;border-radius:8px;overflow:hidden;border:1px solid var(--border);background:var(--bg-input);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer" onclick="smOpenPhoto(${idx})">
                <div style="font-size:28px;opacity:0.4">${icons[idx % icons.length]}</div>
                <div style="font-size:10px;color:var(--text-tertiary);font-weight:600;text-align:center;padding:0 8px">Photo from installer app<br><span style="color:var(--accent)">Click to view</span></div>
            </div>
            <div style="font-size:11px;font-weight:600;color:var(--text-secondary);text-align:center">${label}</div>
        </div>`;
    }

    return `
        <!-- Status Banner -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;padding:14px 20px;border-radius:10px;background:var(--green)10;border:1px solid var(--green)">
            <div style="display:flex;align-items:center;gap:12px">
                <div style="width:36px;height:36px;border-radius:50%;background:var(--green)20;display:flex;align-items:center;justify-content:center;font-size:18px">✅</div>
                <div>
                    <div style="font-size:14px;font-weight:800;color:var(--green)">Installation Complete</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">${job.type} · Device <span style="font-family:monospace;font-size:11px;color:var(--text-primary)">${job.deviceId}</span></div>
                </div>
            </div>
            <div style="text-align:right">
                <div style="font-size:11px;color:var(--text-tertiary)">Duration</div>
                <div style="font-size:18px;font-weight:800;color:var(--text-primary)">${durMin} min</div>
            </div>
        </div>

        <!-- 3-column info strip -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">
            <!-- Installation Details -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:10px">📋 Installation Details</div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    ${[
            ['Type', job.type],
            ['Device ID', `<span style="font-family:monospace;font-size:11px">${job.deviceId}</span>`],
            ['Address', job.address],
        ].map(([k, v]) => `
                    <div style="display:flex;justify-content:space-between;gap:8px;font-size:11px">
                        <span style="color:var(--text-tertiary);white-space:nowrap;flex-shrink:0">${k}</span>
                        <span style="color:var(--text-primary);text-align:right">${v}</span>
                    </div>`).join('')}
                </div>
            </div>
            <!-- Installer Info -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:10px">👤 Installer</div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    ${[
            ['Name', job.installer.name],
            ['Email', `<a href="mailto:${job.installer.email}" style="color:var(--accent);font-size:11px">${job.installer.email}</a>`],
            ['Started', startFmt],
            ['Completed', endFmt],
        ].map(([k, v]) => `
                    <div style="display:flex;justify-content:space-between;gap:8px;font-size:11px">
                        <span style="color:var(--text-tertiary);white-space:nowrap;flex-shrink:0">${k}</span>
                        <span style="color:var(--text-primary);text-align:right">${v}</span>
                    </div>`).join('')}
                </div>
            </div>
            <!-- Location + Notes -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:14px 16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:10px">📍 Location</div>
                <div style="font-size:11px;color:var(--text-primary);margin-bottom:6px;font-family:monospace">${job.gps.lat.toFixed(6)}, ${job.gps.lng.toFixed(6)}</div>
                <a href="${gpsUrl}" target="_blank" style="font-size:11px;color:var(--accent);font-weight:600;text-decoration:none">📍 View on Google Maps →</a>
                ${job.notes ? `
                <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:6px">📝 Notes</div>
                    <div style="font-size:11px;color:var(--text-secondary);line-height:1.5;font-style:italic">${job.notes}</div>
                </div>` : ''}
            </div>
        </div>

        <!-- Meter Validation -->
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-bottom:20px">
            <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
                <div>
                    <div style="font-size:13px;font-weight:700;color:var(--text-primary)">⚡ Meter Validation</div>
                    <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px">Record timestamp: ${tsUtcFmt} UTC · CT Ratio: ${job.ctRatio}</div>
                </div>
                <div style="display:flex;gap:12px;align-items:center">
                    <div style="text-align:center">
                        <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:2px">Total Power</div>
                        <div style="font-size:20px;font-weight:900;color:var(--accent)">${job.totalPower.toFixed(2)} <span style="font-size:11px;font-weight:500;color:var(--text-secondary)">kW</span></div>
                    </div>
                    <div style="text-align:center">
                        <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:2px">Frequency</div>
                        <div style="font-size:20px;font-weight:900;color:${fPass(job.frequency) ? 'var(--green)' : 'var(--red)'}">${job.frequency.toFixed(3)} <span style="font-size:11px;font-weight:500;color:var(--text-secondary)">Hz</span></div>
                    </div>
                </div>
            </div>

            <!-- Phase header -->
            <div style="display:grid;grid-template-columns:90px 1fr 1fr 1fr;border-bottom:1px solid var(--border)">
                <div style="padding:8px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);border-right:1px solid var(--border);">Parameter</div>
                ${[['Phase A', PA], ['Phase B', PB], ['Phase C', PC]].map(([label, col]) =>
            `<div style="padding:8px 12px;text-align:center;border-right:1px solid var(--border)"><span style="font-size:11px;font-weight:700;color:${col}">${label}</span></div>`
        ).join('')}
            </div>

            <!-- Rows: Voltage, Current (CT Applied), Current (Raw), Power (CT Applied), Power (Raw), PF -->
            <div style="font-size:11px">
                <div style="padding:6px 12px;background:var(--bg-elevated);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border)">Voltages (Phase–Neutral)</div>
                ${phaseRow('Voltage', job.voltage.a, job.voltage.b, job.voltage.c, 'V', vPass(job.voltage.a), vPass(job.voltage.b), vPass(job.voltage.c))}

                <div style="padding:6px 12px;background:var(--bg-elevated);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border);border-top:1px solid var(--border)">Currents (CT Ratio Applied)</div>
                ${phaseRow('Current', job.current.a, job.current.b, job.current.c, 'A', iPass(job.current.a), iPass(job.current.b), iPass(job.current.c))}
                <div style="padding:6px 12px;background:var(--bg-base);font-size:9px;font-weight:700;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border)">Raw (CT Secondary)</div>
                ${phaseRow('Raw', job.currentRaw.a, job.currentRaw.b, job.currentRaw.c, 'A', iPass(job.currentRaw.a), iPass(job.currentRaw.b), iPass(job.currentRaw.c))}

                <div style="padding:6px 12px;background:var(--bg-elevated);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border);border-top:1px solid var(--border)">Active Power (CT Ratio Applied)</div>
                ${phaseRow('Power', job.power.a, job.power.b, job.power.c, 'kW', pPass(job.power.a), pPass(job.power.b), pPass(job.power.c))}
                <div style="padding:6px 12px;background:var(--bg-base);font-size:9px;font-weight:700;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border)">Raw (CT Secondary)</div>
                ${phaseRow('Raw', job.powerRaw.a, job.powerRaw.b, job.powerRaw.c, 'kW', pPass(job.powerRaw.a), pPass(job.powerRaw.b), pPass(job.powerRaw.c))}

                <div style="padding:6px 12px;background:var(--bg-elevated);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);border-bottom:1px solid var(--border);border-top:1px solid var(--border)">Power Factor</div>
                ${phaseRow('PF', job.pf.a, job.pf.b, job.pf.c, '', pfPass(job.pf.a), pfPass(job.pf.b), pfPass(job.pf.c))}
            </div>
        </div>

        <!-- Photos full-width -->
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;overflow:hidden">
            <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
                <div>
                    <div style="font-size:12px;font-weight:700;color:var(--text-primary)">📷 Installation Photos</div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${job.photos.length} photos captured by ${job.installer.name}</div>
                </div>
                <div style="padding:6px 12px;border-radius:6px;background:var(--green)10;border:1px solid var(--green)">
                    <span style="font-size:11px;font-weight:800;color:var(--green)">✅ All ${['V', 'V', 'V', 'A', 'A', 'A', 'kW', 'kW', 'kW', 'PF', 'PF', 'PF', 'Hz'].length} checks passed</span>
                </div>
            </div>
            <div style="padding:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
                ${job.photos.map((p, i) => photoPlaceholder(p.label, i)).join('')}
            </div>
        </div>
    `;
}

function smOpenPhoto(idx) {
    alert(`Photo ${idx + 1}: In production, this links to the full-resolution image hosted in the Augos installer app.`);
}

// ─────────────────────────────────────────────
// TAB: Live Data
// ─────────────────────────────────────────────
const LIVE_DATA = {
    1: { rssi: -68, ts: '2026-03-04T05:58:12Z', v: { a: 229.1, b: 231.8, c: 230.2 }, i: { a: 48.3, b: 51.2, c: 14.1 }, pf: { a: 0.983, b: 0.981, c: 0.979 }, freq: 49.981, totalKw: 27.14, dailyKwh: 94.2, todayPeak: 31.8, uptime: 99.7 },
    2: { rssi: -74, ts: '2026-03-04T05:57:44Z', v: { a: 230.4, b: 229.8, c: 231.1 }, i: { a: 58.1, b: 62.4, c: 55.9 }, pf: { a: 0.988, b: 0.985, c: 0.982 }, freq: 50.003, totalKw: 40.22, dailyKwh: 142.6, todayPeak: 44.1, uptime: 98.9 },
    3: { rssi: -81, ts: '2026-03-04T05:45:01Z', v: { a: 228.7, b: 230.5, c: 229.9 }, i: { a: 34.2, b: 36.1, c: 33.8 }, pf: { a: 0.971, b: 0.969, c: 0.974 }, freq: 49.994, totalKw: 23.61, dailyKwh: 81.3, todayPeak: 26.9, uptime: 97.1 },
};

function renderTabLiveData(siteId) {
    const site = FLEET.sites.find(s => s.id === siteId);
    const live = LIVE_DATA[siteId];

    if (!live) {
        return `
        <div style="text-align:center;padding:48px 24px;color:var(--text-tertiary)">
            <div style="font-size:36px;margin-bottom:16px;opacity:0.3">📶</div>
            <div style="font-size:14px;font-weight:600;color:var(--text-secondary);margin-bottom:8px">No live data available</div>
            <div style="font-size:12px;line-height:1.6">Live readings are pushed every 30 minutes once the meter<br>is commissioned and connected to the Augos platform.</div>
        </div>`;
    }

    // Time since last reading
    const nowMs = Date.now();
    const lastMs = new Date(live.ts).getTime();
    const ageMin = Math.round((nowMs - lastMs) / 60000);
    const ageFmt = ageMin < 60 ? `${ageMin} min ago` : `${Math.floor(ageMin / 60)}h ${ageMin % 60}m ago`;
    const isStale = ageMin > 60;

    // Signal strength (RSSI -> bars 0-4)
    const rssi = live.rssi;
    const bars = rssi >= -65 ? 4 : rssi >= -75 ? 3 : rssi >= -85 ? 2 : 1;
    const sigLabel = ['Poor', 'Weak', 'Fair', 'Good', 'Excellent'][bars];
    const sigColor = bars >= 4 ? 'var(--green)' : bars >= 3 ? 'var(--accent)' : bars >= 2 ? 'var(--amber)' : 'var(--red)';

    // Phase helpers
    const PA = 'var(--red)', PB = 'var(--amber)', PC = 'var(--blue)';
    const phases = ['a', 'b', 'c'];
    const phaseLabels = ['Phase A', 'Phase B', 'Phase C'];
    const phaseColors = [PA, PB, PC];

    function signalBars(filled) {
        return [1, 2, 3, 4].map(b => `
        <div style="width:5px;height:${b * 4 + 4}px;border-radius:1px;
            background:${b <= filled ? sigColor : 'var(--border)'};
            align-self:flex-end"></div>`).join('');
    }

    function liveKpi(label, value, unit, color = 'var(--text-primary)') {
        return `
        <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:14px 16px;text-align:center">
            <div style="font-size:10px;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">${label}</div>
            <div style="font-size:22px;font-weight:900;color:${color}">${value}<span style="font-size:11px;font-weight:400;color:var(--text-secondary);margin-left:3px">${unit}</span></div>
        </div>`;
    }

    return `
        <!-- Connection status bar -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;padding:12px 18px;border-radius:10px;
            background:${isStale ? 'var(--amber)08' : 'var(--green)08'};border:1px solid ${isStale ? 'var(--amber)' : 'var(--green)'}">
            <div style="display:flex;align-items:center;gap:16px">
                <!-- Signal bars -->
                <div style="display:flex;align-items:flex-end;gap:2px;height:24px">
                    ${signalBars(bars)}
                </div>
                <div>
                    <div style="font-size:13px;font-weight:800;color:${sigColor}">${sigLabel} Signal</div>
                    <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;font-family:monospace">${rssi} dBm · Device ${INSTALLATION_JOBS[siteId]?.deviceId || 'Unknown'}</div>
                </div>
            </div>
            <div style="text-align:right">
                <div style="font-size:11px;color:var(--text-tertiary)">Last reading</div>
                <div style="font-size:13px;font-weight:700;color:${isStale ? 'var(--amber)' : 'var(--text-primary)'}">${ageFmt}</div>
                <div style="font-size:10px;color:var(--text-tertiary);font-family:monospace">${new Date(live.ts).toLocaleString('en-ZA', { dateStyle: 'short', timeStyle: 'short' })}</div>
            </div>
            <div style="text-align:center">
                <div style="font-size:10px;color:var(--text-tertiary)">Uptime (30d)</div>
                <div style="font-size:18px;font-weight:800;color:${live.uptime >= 99 ? 'var(--green)' : live.uptime >= 95 ? 'var(--accent)' : 'var(--amber)'}">${live.uptime}%</div>
            </div>
        </div>

        <!-- Summary KPIs -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">
            ${liveKpi('Total Active Power', live.totalKw.toFixed(2), 'kW', 'var(--accent)')}
            ${liveKpi('Grid Frequency', live.freq.toFixed(3), 'Hz', Math.abs(live.freq - 50) < 0.2 ? 'var(--green)' : 'var(--amber)')}
            ${liveKpi('Today kWh', live.dailyKwh.toFixed(1), 'kWh')}
            ${liveKpi("Today's Peak", live.todayPeak.toFixed(1), 'kW', 'var(--text-primary)')}
        </div>

        <!-- Per-phase panels -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px">
            ${phases.map((p, pi) => {
        const col = phaseColors[pi];
        const vVal = live.v[p];
        const iVal = live.i[p];
        const pfVal = live.pf[p];
        const kwVal = (vVal * iVal * pfVal / 1000).toFixed(2);
        const vOk = vVal >= 207 && vVal <= 253;
        const pfOk = pfVal >= 0.95;
        return `
                <div style="background:var(--bg-card);border:1px solid ${col}40;border-radius:10px;overflow:hidden">
                    <div style="padding:10px 14px;border-bottom:1px solid var(--border);background:${col}08">
                        <span style="font-size:12px;font-weight:800;color:${col}">${phaseLabels[pi]}</span>
                    </div>
                    <div style="padding:14px;display:flex;flex-direction:column;gap:10px">
                        ${[['Voltage', vVal.toFixed(1), 'V', vOk],
            ['Current', iVal.toFixed(1), 'A', true],
            ['Active Power', kwVal, 'kW', true],
            ['Power Factor', pfVal.toFixed(3), '', pfOk]
            ].map(([lbl, val, unit, ok]) => `
                        <div style="display:flex;justify-content:space-between;align-items:center">
                            <span style="font-size:11px;color:var(--text-tertiary)">${lbl}</span>
                            <span style="font-size:14px;font-weight:700;color:${ok ? col : 'var(--amber)'}">${val}<span style="font-size:10px;font-weight:400;color:var(--text-tertiary);margin-left:2px">${unit}</span></span>
                        </div>`).join('')}
                        <!-- Voltage bar -->
                        <div>
                            <div style="font-size:9px;color:var(--text-tertiary);margin-bottom:3px">Voltage band (207–253V)</div>
                            <div style="height:6px;background:var(--bg-elevated);border-radius:3px;position:relative;overflow:hidden">
                                <div style="position:absolute;left:0;width:100%;height:100%;background:var(--border)"></div>
                                <div style="position:absolute;left:${((vVal - 207) / 46 * 100).toFixed(1)}%;width:4px;height:100%;background:${col};border-radius:2px"></div>
                                <div style="position:absolute;left:0;width:${((230 - 207) / 46 * 100).toFixed(1)}%;height:100%;background:${col};opacity:0.15"></div>
                            </div>
                        </div>
                    </div>
                </div>`;
    }).join('')}
        </div>

        <!-- Note -->
        <div style="padding:12px 16px;border-radius:8px;background:var(--bg-elevated);border:1px solid var(--border);font-size:11px;color:var(--text-tertiary);line-height:1.6">
            📡 Live readings are sourced from 30-minute interval data via the Augos platform. Values shown are from the most recent completed interval.
            Signal strength reflects the cellular/RF link between the meter and the Augos gateway at time of last transmission.
        </div>
    `;
}

// ─────────────────────────────────────────────
// FIELD BUILDERS
// ─────────────────────────────────────────────

function smField(label, field, value, siteId, type = 'text', hint = '', options = []) {
    if (type === 'select') {
        return smSelectField(label, field, value, siteId, hint, options.map(o => ({ value: o, label: o })));
    }
    return `
        <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px">${label}</div>
            ${hint ? `<div style="font-size:11px;color:var(--text-tertiary);margin-bottom:6px">${hint}</div>` : ''}
            <input type="${type}" value="${value || ''}"
                onchange="smSetField(${siteId},'${field}',this.value)"
                style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;box-sizing:border-box;outline:none;transition:border-color 0.15s"
                onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
        </div>`;
}

function smNumberField(label, field, value, siteId, min, max, step, hint = '') {
    return `
        <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px">${label}</div>
            ${hint ? `<div style="font-size:11px;color:var(--text-tertiary);margin-bottom:6px">${hint}</div>` : ''}
            <input type="number" value="${value || ''}" min="${min}" max="${max}" step="${step}"
                onchange="smSetField(${siteId},'${field}',parseFloat(this.value)||0)"
                style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;box-sizing:border-box;outline:none;transition:border-color 0.15s"
                onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
        </div>`;
}

function smTimeField(label, field, value, siteId, hint = '') {
    return `
        <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px">${label}</div>
            ${hint ? `<div style="font-size:11px;color:var(--text-tertiary);margin-bottom:6px">${hint}</div>` : ''}
            <input type="time" value="${value || '08:00'}"
                onchange="smSetField(${siteId},'${field}',this.value);renderSiteManagerPage()"
                style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;box-sizing:border-box;outline:none;transition:border-color 0.15s"
                onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
        </div>`;
}

function smSelectField(label, field, value, siteId, hint = '', options = []) {
    return `
        <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px">${label}</div>
            ${hint ? `<div style="font-size:11px;color:var(--text-tertiary);margin-bottom:6px">${hint}</div>` : ''}
            <select onchange="smSetField(${siteId},'${field}',this.value)"
                style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated);color:var(--text-primary);font-size:13px;box-sizing:border-box;outline:none;cursor:pointer">
                ${options.map(o => `<option value="${o.value}" ${o.value === String(value) ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
        </div>`;
}

// ─────────────────────────────────────────────
// STATE MUTATIONS
// ─────────────────────────────────────────────
function smSetField(siteId, field, value) {
    if (!_smDirty[siteId]) _smDirty[siteId] = {};
    _smDirty[siteId][field] = value;
    _smSaved.delete(siteId);
    renderSiteManagerPage();
}

function smToggleDay(siteId, day) {
    const cfg = smConfig(siteId);
    let days = [...(cfg.tradingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])];
    if (days.includes(day)) {
        days = days.filter(d => d !== day);
    } else {
        days.push(day);
    }
    smSetField(siteId, 'tradingDays', days);
}

function smSetDayField(siteId, day, field, value) {
    const cfg = smConfig(siteId);
    const sched = JSON.parse(JSON.stringify(cfg.daySchedule || {}));
    if (!sched[day]) sched[day] = { open: '08:00', close: '17:00', closed: false };
    sched[day][field] = value;
    smSetField(siteId, 'daySchedule', sched);
}

function smToggleDayClosed(siteId, day) {
    const cfg = smConfig(siteId);
    const sched = JSON.parse(JSON.stringify(cfg.daySchedule || {}));
    if (!sched[day]) sched[day] = { open: '08:00', close: '17:00', closed: false };
    sched[day].closed = !sched[day].closed;
    smSetField(siteId, 'daySchedule', sched);
}

function smCopyToWeekdays(siteId, fromDay) {
    const cfg = smConfig(siteId);
    const sched = JSON.parse(JSON.stringify(cfg.daySchedule || {}));
    const src = sched[fromDay] || { open: '08:00', close: '17:00', closed: false };
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(d => {
        sched[d] = { ...src, closed: sched[d]?.closed || false };
    });
    smSetField(siteId, 'daySchedule', sched);
}

function smCopyToAll(siteId, fromDay) {
    const cfg = smConfig(siteId);
    const sched = JSON.parse(JSON.stringify(cfg.daySchedule || {}));
    const src = sched[fromDay] || { open: '08:00', close: '17:00', closed: false };
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(d => {
        sched[d] = { ...src, closed: sched[d]?.closed || false };
    });
    smSetField(siteId, 'daySchedule', sched);
}

function smSaveChanges(siteId) {
    if (!_smDirty[siteId]) return;
    const cfg = getSiteConfigs().find(s => s.id === siteId);
    if (cfg) {
        // Merge daySchedule carefully (it's an object, not primitive)
        if (_smDirty[siteId].daySchedule) {
            cfg.daySchedule = _smDirty[siteId].daySchedule;
        }
        Object.assign(cfg, _smDirty[siteId]);
        cfg.lastUpdated = new Date().toISOString().slice(0, 10);
        // Sync Mon hours back to FLEET for summary display
        const site = FLEET.sites.find(s => s.id === siteId);
        if (site && cfg.daySchedule?.Mon) {
            site.hours = `${cfg.daySchedule.Mon.open}–${cfg.daySchedule.Mon.close}`;
            site.area = cfg.area || site.area;
        }
    }
    delete _smDirty[siteId];
    _smSaved.add(siteId);
    renderSiteManagerPage();
}

function smDiscardChanges(siteId) {
    delete _smDirty[siteId];
    renderSiteManagerPage();
}
