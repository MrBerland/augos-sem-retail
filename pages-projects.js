// ═══════════════════════════════════════════════
// SEM Retail V5 — Projects & M&V (Unified)
// Lifecycle: Scheduled → Baseline → In Progress → Reporting → Complete
// Per-site M&V method selector · Best-available default
// ═══════════════════════════════════════════════

let projFilter = 'all';
// Per-site method overrides: { [siteId]: methodKey }
const siteMethodOverrides = {};

// ── Best-available M&V method for a project-site pair ──
function bestAvailableMethod(proj, ps) {
    const opt = (proj.ipmvpOption || '').toLowerCase();
    if (opt.includes('option a')) return 'gold';
    if (opt.includes('option b')) return 'enhanced';
    // Option C: if reporting has started and baseline is locked → Standard
    if (proj.baselineLockedDate && ps.cumulativeActual && ps.cumulativeActual.length > 0) return 'standard';
    // Only baseline data so far → Indicative
    return 'indicative';
}

// Available method options per project (ordered from least to most rigorous)
const METHOD_ORDER = ['indicative', 'standard', 'enhanced', 'gold'];

// ── Method-aware avoided energy (applies confidence scaling by tier) ──
// Note: actual avoidance is the same — what changes is the confidence bounds shown
function methodConfidenceBounds(avoided, methodKey) {
    const pct = { indicative: 0.20, standard: 0.10, enhanced: 0.05, gold: 0.02 }[methodKey] || 0.10;
    return { low: avoided * (1 - pct), high: avoided * (1 + pct), pct };
}

// ─────────────────────────────────────────────
// LIST VIEW
// ─────────────────────────────────────────────
function renderProjectsPage() {
    const stats = calcProjectStats();
    const filtered = projFilter === 'all' ? PROJECTS : PROJECTS.filter(p => p.status === projFilter);

    document.getElementById('page-projects').innerHTML = `
        <div class="page-header">
            <h1>Projects & M&V</h1>
            <p>${stats.totalProjects} projects · ${stats.totalSites} sites enrolled · R${(stats.totalSpend / 1000).toFixed(0)}k deployed</p>
        </div>

        <!-- KPI Summary Row -->
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px;margin-bottom:20px">
            <div class="kpi-card">
                <div class="kpi-label">📋 Total Projects</div>
                <div class="kpi-value">${stats.totalProjects}</div>
                <div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap">${Object.entries(stats.byStatus).map(([st, ct]) => {
        const m = STATUS_META[st];
        return `<span style="font-size:9px;padding:2px 6px;border-radius:10px;background:${m.color}15;color:${m.color};font-weight:600">${ct} ${m.label}</span>`;
    }).join('')}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">💰 Capital Deployed</div>
                <div class="kpi-value">R${(stats.totalSpend / 1000).toFixed(0)}k</div>
                <span class="text-xs text-secondary">${stats.totalSites} site implementations</span>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">📐 Estimated Savings</div>
                <div class="kpi-value">${(stats.totalEstKwh / 1000).toFixed(1)}<span class="kpi-unit">MWh</span></div>
                <span class="text-xs text-secondary">across all projects</span>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">⚡ Actual Avoided</div>
                <div class="kpi-value" style="color:var(--accent)">${(stats.totalActualKwh / 1000).toFixed(1)}<span class="kpi-unit">MWh</span></div>
                <span class="text-xs text-secondary">from ${stats.reportingProjects} measurable projects</span>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">🏆 Achievement</div>
                <div class="kpi-value" style="color:${stats.achievement >= 90 ? 'var(--green)' : stats.achievement >= 70 ? 'var(--amber)' : 'var(--red)'}">${stats.achievement}%</div>
                <div style="font-size:10px;margin-top:4px">
                    <span style="color:var(--green)">✓ ${stats.successCount}</span> ·
                    <span style="color:var(--red)">✗ ${stats.failCount}</span>
                </div>
            </div>
        </div>

        <!-- Status Filter Pills -->
        <div style="display:flex;gap:6px;margin:0 0 16px;flex-wrap:wrap">
            ${['all', 'scheduled', 'baseline', 'inprogress', 'reporting', 'complete'].map(f => {
        const isActive = projFilter === f;
        const label = f === 'all' ? 'All' : STATUS_META[f].label;
        const count = f === 'all' ? PROJECTS.length : (stats.byStatus[f] || 0);
        return `<button onclick="projFilter='${f}';renderProjectsPage()"
                    style="padding:6px 14px;border-radius:20px;border:1px solid ${isActive ? 'var(--accent)' : 'var(--border)'};
                    background:${isActive ? 'var(--accent)' : 'var(--bg-elevated)'};color:${isActive ? 'white' : 'var(--text-secondary)'};
                    font-size:12px;font-weight:600;cursor:pointer;transition:all 0.15s">${label} <span style="opacity:0.7">(${count})</span></button>`;
    }).join('')}
        </div>

        <!-- Projects Table -->
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">All Projects — Ranked by Status</div>
                    <div class="card-subtitle">Click any row to view project detail</div>
                </div>
            </div>
            <div class="card-body" style="padding:0">
                <table class="data-table">
                    <thead><tr>
                        <th>Project</th>
                        <th>Type</th>
                        <th>M&V Method</th>
                        <th>Sites</th>
                        <th>Status</th>
                        <th>Est. Savings</th>
                        <th>Actual</th>
                        <th>Achv.</th>
                        <th>Verdict</th>
                        <th>Performance</th>
                    </tr></thead>
                    <tbody>${filtered.sort((a, b) => (STATUS_META[b.status]?.order || 0) - (STATUS_META[a.status]?.order || 0)).map(p => {
        const m = STATUS_META[p.status];
        const est = projEstTotal(p);
        const avoided = projAvoided(p);
        const achv = projAchievement(p);
        const v = projVerdict(p);
        const method = getProjMethod(p);
        const hasMeasurement = p.status === 'reporting' || p.status === 'complete';
        return `<tr onclick="showPage('projectDetail',${p.id})" style="cursor:pointer">
                            <td class="site-name">${p.name}</td>
                            <td class="text-secondary" style="font-size:12px">${p.type}</td>
                            <td><span style="font-size:10px;font-weight:700;color:${method.color};background:${method.color}15;padding:2px 8px;border-radius:10px">${method.label}</span></td>
                            <td>${p.sites.length}</td>
                            <td><span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;padding:3px 10px;border-radius:12px;background:${m.color}15;color:${m.color}">${m.icon} ${m.label}</span></td>
                            <td>${(est / 1000).toFixed(1)} MWh</td>
                            <td style="color:${hasMeasurement ? 'var(--accent)' : 'var(--text-tertiary)'}; font-weight:${hasMeasurement ? '600' : '400'}">${hasMeasurement ? (avoided / 1000).toFixed(1) + ' MWh' : '—'}</td>
                            <td style="font-weight:700;color:${achv >= 90 ? 'var(--green)' : achv >= 70 ? 'var(--amber)' : achv > 0 ? 'var(--red)' : 'var(--text-tertiary)'}">${hasMeasurement ? achv + '%' : '—'}</td>
                            <td><span style="color:${v.color};font-weight:600;font-size:12px">${v.icon} ${v.label}</span></td>
                            <td class="bar-cell"><div class="score-bar"><div class="fill ${achv >= 90 ? 'green' : achv >= 70 ? 'accent' : achv > 0 ? 'red' : ''}" style="width:${Math.min(achv, 100)}%;opacity:${hasMeasurement ? 1 : 0.2}"></div></div></td>
                        </tr>`;
    }).join('')}</tbody>
                </table>
            </div>
        </div>
    `;
}

// ═══ Project Detail ═══
function renderProjectDetail(projId) {
    const p = PROJECTS.find(x => x.id === projId);
    if (!p) return;

    const m = STATUS_META[p.status];
    const est = projEstTotal(p);
    const avoided = projAvoided(p);
    const achv = projAchievement(p);
    const v = projVerdict(p);
    const totalCost = p.sites.reduce((a, s) => a + s.cost, 0);
    const hasMeasurement = p.status === 'reporting' || p.status === 'complete';
    const method = getProjMethod(p);

    // Aggregate trading/non-trading
    const estTrad = p.sites.reduce((a, s) => a + s.estTradingKwh, 0);
    const estNonTrad = p.sites.reduce((a, s) => a + s.estNonTradingKwh, 0);
    const avoidedTrad = p.sites.reduce((a, s) => a + siteAvoidedTrading(s), 0);
    const avoidedNonTrad = p.sites.reduce((a, s) => a + siteAvoidedNonTrading(s), 0);

    // Financial metrics
    const annualSavingsKwh = avoided / (hasMeasurement ? (p.sites[0]?.cumulativeActual?.length || 1) : 1) * 12;
    const annualSavingsRand = annualSavingsKwh * 2.85; // ~R2.85/kWh retail tariff
    const simplePayback = annualSavingsRand > 0 ? (totalCost / annualSavingsRand).toFixed(1) : '—';
    const roi = totalCost > 0 ? Math.round((annualSavingsRand / totalCost) * 100) : 0;

    // Confidence bounds at current method level
    const currentProjMethodKey = method.ipmvp?.includes('Option A') ? 'gold' : method.ipmvp?.includes('Option B') ? 'enhanced' : (p.baselineLockedDate ? 'standard' : 'indicative');
    const bounds = hasMeasurement ? methodConfidenceBounds(avoided, currentProjMethodKey) : null;
    const confidencePct = { gold: 2, enhanced: 5, standard: 10, indicative: 20 }[currentProjMethodKey] || 10;

    document.getElementById('page-projectDetail').innerHTML = `
        <button class="btn btn-outline" onclick="showPage('projects')" style="margin-bottom:20px">← All Projects</button>

        <!-- Header -->
        <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px">
            <div>
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">
                    <h1 style="margin:0">${p.name}</h1>
                    <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:4px 12px;border-radius:14px;background:${m.color}15;color:${m.color}">${m.icon} ${m.label}</span>
                </div>
                <p style="color:var(--text-secondary);margin:0;font-size:13px">${p.type} · ${p.sites.length} sites · Baseline: ${p.baselinePeriod}</p>
            </div>
            <div style="text-align:right">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">M&V Method</div>
                <span style="font-size:13px;font-weight:700;color:${method.color};background:${method.color}15;padding:4px 14px;border-radius:12px;display:inline-block">${method.label}</span>
                <div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">${method.ipmvp}</div>
            </div>
        </div>

        <!-- Row 1: Financial & Savings KPIs (spacious 2×2 grid) -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px">
            <!-- Capital -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:var(--text-tertiary);margin-bottom:10px">Capital Deployed</div>
                <div style="font-size:28px;font-weight:900;color:var(--text-primary);letter-spacing:-1px;line-height:1">R${totalCost.toLocaleString()}</div>
                <div style="font-size:11px;color:var(--text-secondary);margin-top:8px">${p.sites.length} site${p.sites.length !== 1 ? 's' : ''} enrolled</div>
            </div>
            <!-- Est Savings -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:var(--text-tertiary);margin-bottom:10px">Estimated Savings</div>
                <div style="font-size:28px;font-weight:900;color:var(--text-primary);letter-spacing:-1px;line-height:1">${(est / 1000).toFixed(1)} <span style="font-size:14px;font-weight:600;color:var(--text-secondary)">MWh</span></div>
                <div style="font-size:11px;color:var(--text-tertiary);margin-top:8px">⚡ ${(estTrad / 1000).toFixed(1)} Trading · 🌙 ${(estNonTrad / 1000).toFixed(1)} Non-Trading</div>
            </div>
            <!-- Verified Avoided -->
            <div style="background:${hasMeasurement ? 'var(--accent-dim)' : 'var(--bg-elevated)'};border:1px solid ${hasMeasurement ? 'var(--accent)' : 'var(--border)'};border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:${hasMeasurement ? 'var(--accent)' : 'var(--text-tertiary)'};margin-bottom:10px">Verified Avoided</div>
                <div style="font-size:28px;font-weight:900;color:${hasMeasurement ? 'var(--accent)' : 'var(--text-tertiary)'};letter-spacing:-1px;line-height:1">${hasMeasurement ? (avoided / 1000).toFixed(1) + ' <span style="font-size:14px;font-weight:600">MWh</span>' : '—'}</div>
                ${hasMeasurement ? `
                <div style="font-size:11px;color:var(--accent);margin-top:8px;opacity:0.8">⚡ ${(avoidedTrad / 1000).toFixed(1)} · 🌙 ${(avoidedNonTrad / 1000).toFixed(1)}</div>
                ${bounds ? `<div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">${method.label} ±${Math.round(bounds.pct * 100)}% · ${(bounds.low / 1000).toFixed(1)}–${(bounds.high / 1000).toFixed(1)} MWh</div>` : ''}
                ` : `<div style="font-size:11px;color:var(--text-tertiary);margin-top:8px">Reporting not yet commenced</div>`}
            </div>
            <!-- Achievement -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:var(--text-tertiary);margin-bottom:10px">Achievement</div>
                <div style="font-size:28px;font-weight:900;color:${achv >= 90 ? 'var(--green)' : achv >= 70 ? 'var(--amber)' : achv > 0 ? 'var(--red)' : 'var(--text-tertiary)'};letter-spacing:-1px;line-height:1">${hasMeasurement ? achv + '%' : '—'}</div>
                <div style="margin-top:10px">
                    ${hasMeasurement ? `
                    <div style="height:5px;background:var(--bg-input);border-radius:3px;overflow:hidden">
                        <div style="height:100%;width:${Math.min(achv, 100)}%;background:${achv >= 90 ? 'var(--green)' : achv >= 70 ? 'var(--amber)' : 'var(--red)'};border-radius:3px;transition:width 1s ease"></div>
                    </div>
                    <div style="font-size:10px;color:${v.color};font-weight:600;margin-top:6px">${v.icon} ${v.label}</div>
                    ` : `<div style="font-size:11px;color:var(--text-tertiary)">Reporting not yet commenced</div>`}
                </div>
            </div>
        </div>

        <!-- Row 2: ROI strip (if measuring) -->
        ${hasMeasurement ? `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px">
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:16px">
                <div style="font-size:28px">💸</div>
                <div>
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">Annual Savings (est.)</div>
                    <div style="font-size:20px;font-weight:800;color:var(--green)">R${annualSavingsRand.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">@ R2.85/kWh retail tariff</div>
                </div>
            </div>
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:16px">
                <div style="font-size:28px">⏱️</div>
                <div>
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">Simple Payback</div>
                    <div style="font-size:20px;font-weight:800;color:var(--text-primary)">${simplePayback} yr</div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">Based on verified savings rate</div>
                </div>
            </div>
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:16px">
                <div style="font-size:28px">📈</div>
                <div>
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:4px">ROI (Annual)</div>
                    <div style="font-size:20px;font-weight:800;color:${roi >= 25 ? 'var(--green)' : roi >= 10 ? 'var(--accent)' : 'var(--amber)'}">${roi}%</div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">Return on capital deployed</div>
                </div>
            </div>
        </div>
        ` : ''}

        <!-- Row 3: Charts side by side -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            <div class="card">
                <div class="card-header"><div><div class="card-title">Savings Breakdown</div><div class="card-subtitle">Trading vs Non-Trading hours</div></div></div>
                <div class="card-body" style="padding:20px">
                    ${hasMeasurement ? buildTradNonTradChart(estTrad, estNonTrad, avoidedTrad, avoidedNonTrad) : '<div class="narrative" style="text-align:center;padding:40px 0;color:var(--text-tertiary)">Savings breakdown will appear once reporting begins</div>'}
                </div>
            </div>
            <div class="card">
                <div class="card-header"><div><div class="card-title">Cumulative Savings</div><div class="card-subtitle">Expected (dashed) vs Actual (solid)</div></div></div>
                <div class="card-body" style="padding:20px">
                    ${buildCumulativeChart(p)}
                </div>
            </div>
        </div>

        <!-- Row 4: M&V Method Panel -->
        <div class="card" style="margin-bottom:20px">
            <div class="card-header">
                <div>
                    <div class="card-title">M&V Method — ${method.label}</div>
                    <div class="card-subtitle">${method.ipmvp} · ±${confidencePct}% confidence interval</div>
                </div>
            </div>
            <div class="card-body" style="padding:20px">
                <!-- Method selector tabs -->
                <div style="display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap">
                    ${METHOD_ORDER.map(key => {
        const mv = MV_METHODS[key];
        const isCurrent = key === (method.ipmvp?.includes('Option A') ? 'gold' : method.ipmvp?.includes('Option B') ? 'enhanced' : method.label === 'Standard' ? 'standard' : 'indicative');
        const isAvailable = METHOD_ORDER.indexOf(key) <= METHOD_ORDER.indexOf(isCurrent ? key : 'standard');
        return `<button onclick="switchProjectMethod(${p.id},'${key}')" style="padding:6px 14px;border-radius:20px;border:1px solid ${isCurrent ? mv.color : 'var(--border)'};background:${isCurrent ? mv.color + '20' : 'var(--bg-elevated)'};color:${isCurrent ? mv.color : 'var(--text-secondary)'};font-size:11px;font-weight:${isCurrent ? '700' : '500'};cursor:pointer;transition:all 0.15s" title="${mv.desc}">${mv.label}${isCurrent ? ' ✓' : ''}</button>`;
    }).join('')}
                </div>
                <!-- Method details -->
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:16px">
                    ${METHOD_ORDER.map(key => {
        const mv = MV_METHODS[key];
        const isActive = key === (method.ipmvp?.includes('Option A') ? 'gold' : method.ipmvp?.includes('Option B') ? 'enhanced' : method.label === 'Standard' ? 'standard' : 'indicative');
        return `<div style="padding:12px;border-radius:8px;border:1px solid ${isActive ? mv.color : 'var(--border)'};background:${isActive ? mv.color + '08' : 'var(--bg-base)'};opacity:${isActive ? 1 : 0.5}">
                    <div style="font-size:11px;font-weight:700;color:${mv.color};margin-bottom:4px">${mv.label}</div>
                    <div style="font-size:9px;color:var(--text-tertiary);margin-bottom:8px">${mv.weeks} baseline</div>
                    <div style="height:4px;background:var(--bg-input);border-radius:2px;overflow:hidden;margin-bottom:6px">
                        <div style="height:100%;width:${mv.confidence}%;background:${mv.color};border-radius:2px"></div>
                    </div>
                    <div style="font-size:9px;color:var(--text-secondary)">${mv.confidence}% confidence</div>
                </div>`;
    }).join('')}
                </div>
                <div style="font-size:12px;color:var(--text-secondary);line-height:1.6;padding:12px;background:var(--bg-elevated);border-radius:8px;border:1px solid var(--border)">
                    ${method.desc}
                </div>
            </div>
        </div>

        <!-- Row 5: Sites table with per-site method selection -->
        <div class="card">
            <div class="card-header"><div><div class="card-title">Enrolled Sites</div><div class="card-subtitle">${p.sites.length} sites · Click row for site M&V report · Method defaults to best available per site</div></div></div>
            <div class="card-body" style="padding:0">
                <table class="data-table">
                    <thead><tr>
                        <th>Site</th>
                        <th>Region</th>
                        <th>Impl. Date</th>
                        <th>Cost</th>
                        <th>M&V Method</th>
                        <th>Est. (T / NT)</th>
                        <th>Actual</th>
                        <th>Achv.</th>
                        <th>Verdict</th>
                        <th>Performance</th>
                    </tr></thead>
                    <tbody>${p.sites.map(ps => {
        const site = FLEET.sites.find(s => s.id === ps.siteId);
        const sEst = siteEstTotal(ps);
        const sAvoided = siteAvoided(ps);
        const sAchv = siteAchievement(ps);
        const sv = siteVerdict(ps);
        const hasData = sAvoided > 0;
        const siteKey = `${p.id}_${ps.siteId}`;
        const defaultMethod = bestAvailableMethod(p, ps);
        const currentKey = siteMethodOverrides[siteKey] || defaultMethod;
        const mv = MV_METHODS[currentKey] || MV_METHODS['standard'];
        return `<tr>
                            <td class="site-name" onclick="showPage('projectSite',${p.id},${ps.siteId})" style="cursor:pointer">${site ? site.name : 'Site ' + ps.siteId}</td>
                            <td class="text-secondary" style="font-size:12px">${ps.region}</td>
                            <td>${ps.implDate}</td>
                            <td>R${ps.cost.toLocaleString()}</td>
                            <td>
                                <select onchange="setSiteMethod('${siteKey}',${p.id},this.value)" style="font-size:11px;padding:3px 6px;border-radius:8px;border:1px solid ${mv.color};background:${mv.color}10;color:${mv.color};font-weight:600;cursor:pointer;outline:none">
                                    ${METHOD_ORDER.map(k => `<option value="${k}" ${k === currentKey ? 'selected' : ''} ${k === defaultMethod ? '' : ''}>${MV_METHODS[k].label}${k === defaultMethod ? ' ✓' : ''}</option>`).join('')}
                                </select>
                            </td>
                            <td style="font-size:11px">${(ps.estTradingKwh / 1000).toFixed(1)} / ${(ps.estNonTradingKwh / 1000).toFixed(1)} MWh</td>
                            <td style="color:${hasData ? 'var(--accent)' : 'var(--text-tertiary)'};font-weight:${hasData ? '600' : '400'}">${hasData ? (sAvoided / 1000).toFixed(1) + ' MWh' : '—'}</td>
                            <td style="font-weight:700;color:${sAchv >= 90 ? 'var(--green)' : sAchv >= 70 ? 'var(--amber)' : sAchv > 0 ? 'var(--red)' : 'var(--text-tertiary)'}">${hasData ? sAchv + '%' : '—'}</td>
                            <td><span style="color:${sv.color};font-weight:600;font-size:12px">${sv.icon} ${sv.label}</span></td>
                            <td class="bar-cell"><div class="score-bar"><div class="fill ${sAchv >= 90 ? 'green' : sAchv >= 70 ? 'accent' : sAchv > 0 ? 'red' : ''}" style="width:${Math.min(sAchv, 100)}%;opacity:${hasData ? 1 : 0.2}"></div></div></td>
                        </tr>`;
    }).join('')}</tbody>
                </table>
            </div>
        </div>
    `;
}

// ── Method switching handlers ──
function switchProjectMethod(projId, methodKey) {
    // In a real app this would update the project's ipmvpOption
    // Here we just re-render to show the UI concept
    renderProjectDetail(projId);
}

function setSiteMethod(siteKey, projId, methodKey) {
    siteMethodOverrides[siteKey] = methodKey;
    renderProjectDetail(projId);
}

// ═══ Per-Site M&V Report ═══
function renderProjectSite(projId, siteId) {
    const p = PROJECTS.find(x => x.id === projId);
    const ps = p ? p.sites.find(s => s.siteId === siteId) : null;
    const site = FLEET.sites.find(s => s.id === siteId);
    if (!p || !ps || !site) return;

    const siteKey = `${p.id}_${ps.siteId}`;
    const defaultMethodKey = bestAvailableMethod(p, ps);
    const currentMethodKey = siteMethodOverrides[siteKey] || defaultMethodKey;
    const activeMV = MV_METHODS[currentMethodKey] || MV_METHODS['standard'];

    const estTotal = siteEstTotal(ps);
    const avoided = siteAvoided(ps);
    const avoidedT = siteAvoidedTrading(ps);
    const avoidedNT = siteAvoidedNonTrading(ps);
    const achv = siteAchievement(ps);
    const v = siteVerdict(ps);
    const costPerKwh = avoided > 0 ? (ps.cost / avoided).toFixed(2) : '—';
    const baseTotal = siteBaselineTotal(ps);
    const repTotal = siteReportingTotal(ps);
    const hasData = avoided > 0;
    const bounds = hasData ? methodConfidenceBounds(avoided, currentMethodKey) : null;

    // Annual financials
    const months = ps.cumulativeActual?.length || 1;
    const annualKwh = hasData ? (avoided / months) * 12 : 0;
    const annualRand = annualKwh * 2.85;
    const payback = annualRand > 0 ? (ps.cost / annualRand).toFixed(1) : '—';

    // Bar chart helper
    const maxBarVal = Math.max(baseTotal, repTotal, estTotal) * 1.15 || 1;
    function barChartSVG(values, labels, colors, w, h) {
        const barW = 70, gap = (w - values.length * barW) / (values.length + 1);
        let svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
        values.forEach((v, i) => {
            const barH = maxBarVal > 0 ? (v / maxBarVal) * (h - 36) : 0;
            const x = gap + i * (barW + gap);
            svg += `<rect x="${x}" y="${h - 20 - barH}" width="${barW}" height="${barH}" fill="${colors[i]}" fill-opacity="0.5" rx="4"/>`;
            svg += `<text x="${x + barW / 2}" y="${h - 25 - barH}" fill="${colors[i]}" font-size="11" text-anchor="middle" font-weight="600">${(v / 1000).toFixed(1)} MWh</text>`;
            svg += `<text x="${x + barW / 2}" y="${h - 4}" fill="var(--text-tertiary)" font-size="9" text-anchor="middle">${labels[i]}</text>`;
        });
        svg += '</svg>';
        return svg;
    }

    document.getElementById('page-projectSite').innerHTML = `
        <button class="btn btn-outline" onclick="showPage('projectDetail',${p.id})" style="margin-bottom:20px">← ${p.name}</button>

        <!-- Header -->
        <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px">
            <div>
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">
                    <h1 style="margin:0">${site.name} — M&V Report</h1>
                    <span style="color:${v.color};font-weight:700;font-size:14px">${v.icon} ${v.label}</span>
                </div>
                <p style="color:var(--text-secondary);margin:0;font-size:13px">${p.name} · ${p.ipmvpOption}</p>
            </div>
            <!-- Per-site method selector -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px;min-width:260px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:10px">M&V Method</div>
                <div style="display:flex;flex-direction:column;gap:6px">
                    ${METHOD_ORDER.map(key => {
        const mv = MV_METHODS[key];
        const isActive = key === currentMethodKey;
        const isDefault = key === defaultMethodKey;
        return `<label style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:8px 10px;border-radius:8px;border:1px solid ${isActive ? mv.color : 'transparent'};background:${isActive ? mv.color + '12' : 'transparent'};transition:all 0.15s">
                    <input type="radio" name="siteMethod_${siteId}" value="${key}" ${isActive ? 'checked' : ''} onchange="setSiteMethod('${siteKey}',${p.id},this.value);renderProjectSite(${p.id},${siteId})" style="accent-color:${mv.color}">
                    <div style="flex:1">
                        <div style="font-size:12px;font-weight:700;color:${mv.color}">${mv.label} ${isDefault ? '<span style="font-size:9px;color:var(--text-tertiary);font-weight:500">(recommended)</span>' : ''}</div>
                        <div style="font-size:10px;color:var(--text-tertiary);margin-top:1px">${mv.weeks} baseline · ±${Math.round((1 - mv.confidence / 100) * 100 * 5)}% confidence</div>
                    </div>
                    <div style="height:4px;width:40px;background:var(--bg-input);border-radius:2px;overflow:hidden">
                        <div style="height:100%;width:${mv.confidence}%;background:${mv.color};border-radius:2px"></div>
                    </div>
                </label>`;
    }).join('')}
                </div>
            </div>
        </div>

        <!-- KPI Cards row (spacious) -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px">
            <!-- Baseline -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:var(--text-tertiary);margin-bottom:10px">Adjusted Baseline</div>
                <div style="font-size:26px;font-weight:900;color:var(--text-primary);letter-spacing:-1px;line-height:1">${(baseTotal / 1000).toFixed(1)} <span style="font-size:14px;font-weight:600;color:var(--text-secondary)">MWh</span></div>
                <div style="font-size:10px;color:var(--text-tertiary);margin-top:8px">⚡ ${(ps.baselineTradKwh / 1000).toFixed(1)} Trading · 🌙 ${(ps.baselineNonTradKwh / 1000).toFixed(1)} Non-Trading</div>
            </div>
            <!-- Reporting -->
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:var(--text-tertiary);margin-bottom:10px">Reporting Period</div>
                <div style="font-size:26px;font-weight:900;color:var(--blue);letter-spacing:-1px;line-height:1">${(repTotal / 1000).toFixed(1)} <span style="font-size:14px;font-weight:600;color:var(--text-secondary)">MWh</span></div>
                <div style="font-size:10px;color:var(--text-tertiary);margin-top:8px">⚡ ${(ps.reportingTradKwh / 1000).toFixed(1)} Trading · 🌙 ${(ps.reportingNonTradKwh / 1000).toFixed(1)} Non-Trading</div>
            </div>
            <!-- Avoided -->
            <div style="background:${hasData ? 'var(--accent-dim)' : 'var(--bg-elevated)'};border:1px solid ${hasData ? 'var(--accent)' : 'var(--border)'};border-radius:10px;padding:20px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:${hasData ? 'var(--accent)' : 'var(--text-tertiary)'};margin-bottom:10px">Avoided Energy</div>
                <div style="font-size:26px;font-weight:900;color:${hasData ? 'var(--accent)' : 'var(--text-tertiary)'};letter-spacing:-1px;line-height:1">${hasData ? (avoided / 1000).toFixed(1) + ' <span style="font-size:14px;font-weight:600">MWh</span>' : '—'}</div>
                ${hasData && bounds ? `<div style="font-size:10px;color:var(--accent);margin-top:8px;opacity:0.8">${activeMV.label} ±${Math.round(bounds.pct * 100)}% → ${(bounds.low / 1000).toFixed(1)}–${(bounds.high / 1000).toFixed(1)} MWh</div>` : ''}
            </div>
        </div>

        <!-- Financial row -->
        ${hasData ? `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px">
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:6px">Site Investment</div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary)">R${ps.cost.toLocaleString()}</div>
            </div>
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:6px">Annual Return (est.)</div>
                <div style="font-size:20px;font-weight:800;color:var(--green)">R${annualRand.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:6px">Simple Payback</div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary)">${payback} yr</div>
            </div>
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:16px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-tertiary);margin-bottom:6px">Cost / kWh Saved</div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary)">R${costPerKwh}</div>
            </div>
        </div>
        ` : ''}

        <!-- Charts -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            <div class="card">
                <div class="card-header"><div><div class="card-title">Baseline vs Reporting vs Avoided</div><div class="card-subtitle">Absolute energy totals · MWh</div></div></div>
                <div class="card-body" style="padding:20px">
                    ${hasData ? barChartSVG([baseTotal, repTotal, avoided], ['Baseline', 'Reporting', 'Avoided'], ['var(--text-tertiary)', 'var(--blue)', 'var(--accent)'], 350, 180) : '<div class="narrative" style="text-align:center;padding:40px 0;color:var(--text-tertiary)">No reporting data yet</div>'}
                </div>
            </div>
            <div class="card">
                <div class="card-header"><div><div class="card-title">Trading vs Non-Trading</div><div class="card-subtitle">Where savings are occurring</div></div></div>
                <div class="card-body" style="padding:20px">
                    ${hasData ? buildTradNonTradChart(ps.estTradingKwh, ps.estNonTradingKwh, avoidedT, avoidedNT) : '<div class="narrative" style="text-align:center;padding:40px 0;color:var(--text-tertiary)">No reporting data yet</div>'}
                </div>
            </div>
        </div>

        <div class="card" style="margin-bottom:20px">
            <div class="card-header"><div><div class="card-title">Cumulative Savings</div><div class="card-subtitle">Month-by-month tracking · Expected (dashed) vs Actual (solid)</div></div></div>
            <div class="card-body" style="padding:20px">
                ${buildSiteCumulativeChart(ps)}
            </div>
        </div>

        <div style="text-align:center;margin-top:16px">
            <button class="btn btn-outline" onclick="showSite(${site.id})">View Full Site Analysis →</button>
        </div>
    `;
}

// ═══ Chart: Trading vs Non-Trading Split ═══
function buildTradNonTradChart(estT, estNT, actT, actNT) {
    const w = 380, h = 160;
    const maxVal = Math.max(estT, estNT, actT, actNT) * 1.2 || 1;
    const barW = 40, gap = 16;

    const groups = [
        { label: 'Trading Est.', val: estT, color: 'var(--text-tertiary)' },
        { label: 'Trading Act.', val: actT, color: 'var(--accent)' },
        { label: 'Non-Trading Est.', val: estNT, color: 'var(--text-tertiary)' },
        { label: 'Non-Trading Act.', val: actNT, color: 'var(--blue)' },
    ];

    const totalW = groups.length * barW + (groups.length - 1) * gap;
    const offsetX = (w - totalW) / 2;

    let svg = `<svg width="100%" viewBox="0 0 ${w} ${h + 40}">`;

    const sepX = offsetX + 2 * barW + 1.5 * gap;
    svg += `<line x1="${sepX}" y1="0" x2="${sepX}" y2="${h}" stroke="var(--border)" stroke-dasharray="3 3"/>`;

    groups.forEach((g, i) => {
        const x = offsetX + i * (barW + gap);
        const barH = (g.val / maxVal) * (h - 16);
        const isEstimate = i % 2 === 0;
        svg += `<rect x="${x}" y="${h - barH}" width="${barW}" height="${barH}" fill="${g.color}" fill-opacity="${isEstimate ? 0.2 : 0.6}" rx="3" ${isEstimate ? 'stroke="' + g.color + '" stroke-width="1" stroke-dasharray="3 2"' : ''}/>`;
        svg += `<text x="${x + barW / 2}" y="${h - barH - 5}" fill="${g.color}" font-size="10" text-anchor="middle" font-weight="600">${(g.val / 1000).toFixed(1)}</text>`;
        svg += `<text x="${x + barW / 2}" y="${h + 14}" fill="var(--text-tertiary)" font-size="8" text-anchor="middle">${g.label.split(' ')[1]}</text>`;
    });

    const midTrad = offsetX + barW + gap / 2;
    const midNonTrad = offsetX + 3 * barW + 2.5 * gap - barW;
    svg += `<text x="${midTrad}" y="${h + 30}" fill="var(--text-secondary)" font-size="10" text-anchor="middle" font-weight="600">⚡ Trading</text>`;
    svg += `<text x="${midNonTrad + barW + gap}" y="${h + 30}" fill="var(--text-secondary)" font-size="10" text-anchor="middle" font-weight="600">🌙 Non-Trading</text>`;

    svg += '</svg>';
    return svg;
}

// ═══ Chart: Cumulative Savings (project-level) ═══
function buildCumulativeChart(project) {
    const maxMonths = Math.max(...project.sites.map(s => Math.max(s.cumulativeExpected.length, s.cumulativeActual.length)));
    if (maxMonths <= 0) return '<div class="narrative" style="text-align:center;padding:40px 0;color:var(--text-tertiary)">Cumulative data not yet available</div>';

    const aggExpected = [], aggActual = [];
    for (let m = 0; m < maxMonths; m++) {
        aggExpected[m] = project.sites.reduce((a, s) => a + (s.cumulativeExpected[m] || 0), 0);
        aggActual[m] = project.sites.reduce((a, s) => a + (s.cumulativeActual[m] || 0), 0);
    }

    return renderCumulativeSVG(aggExpected, aggActual);
}

// ═══ Chart: Cumulative Savings (site-level) ═══
function buildSiteCumulativeChart(ps) {
    if (ps.cumulativeExpected.length === 0) return '<div class="narrative" style="text-align:center;padding:40px 0;color:var(--text-tertiary)">No data yet</div>';
    return renderCumulativeSVG(ps.cumulativeExpected, ps.cumulativeActual);
}

// ═══ Shared Cumulative SVG Renderer ═══
function renderCumulativeSVG(expected, actual) {
    const w = 380, h = 150, pad = 30;
    const maxVal = Math.max(...expected, ...actual) * 1.15 || 1;
    const months = expected.length;
    const stepX = months > 1 ? (w - pad * 2) / (months - 1) : 0;

    let svg = `<svg width="100%" viewBox="0 0 ${w} ${h + 20}">`;

    for (let i = 0; i <= 4; i++) {
        const y = pad + (h - pad * 2) * (1 - i / 4);
        svg += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="var(--chart-grid)" stroke-width="0.5"/>`;
        svg += `<text x="${pad - 4}" y="${y + 3}" fill="var(--text-tertiary)" font-size="8" text-anchor="end">${((maxVal * i / 4) / 1000).toFixed(1)}</text>`;
    }

    const expPts = expected.map((v, i) => `${pad + i * stepX},${pad + (h - pad * 2) * (1 - v / maxVal)}`).join(' ');
    svg += `<polyline points="${expPts}" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-dasharray="5 3"/>`;

    if (actual.length > 0) {
        const actPts = actual.map((v, i) => `${pad + i * stepX},${pad + (h - pad * 2) * (1 - v / maxVal)}`).join(' ');
        svg += `<polygon points="${pad},${pad + (h - pad * 2)} ${actPts} ${pad + (actual.length - 1) * stepX},${pad + (h - pad * 2)}" fill="var(--accent)" fill-opacity="0.08"/>`;
        svg += `<polyline points="${actPts}" fill="none" stroke="var(--accent)" stroke-width="2"/>`;

        actual.forEach((v, i) => {
            const cx = pad + i * stepX, cy = pad + (h - pad * 2) * (1 - v / maxVal);
            svg += `<circle cx="${cx}" cy="${cy}" r="3" fill="var(--accent)" stroke="var(--bg-card)" stroke-width="1.5"/>`;
        });
    }

    for (let i = 0; i < months; i++) {
        svg += `<text x="${pad + i * stepX}" y="${h + 6}" fill="var(--text-tertiary)" font-size="8" text-anchor="middle">M${i + 1}</text>`;
    }

    svg += `<line x1="${pad}" y1="${h + 16}" x2="${pad + 20}" y2="${h + 16}" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-dasharray="4 2"/>`;
    svg += `<text x="${pad + 24}" y="${h + 19}" fill="var(--text-tertiary)" font-size="8">Expected</text>`;
    svg += `<line x1="${pad + 80}" y1="${h + 16}" x2="${pad + 100}" y2="${h + 16}" stroke="var(--accent)" stroke-width="2"/>`;
    svg += `<text x="${pad + 104}" y="${h + 19}" fill="var(--accent)" font-size="8">Actual</text>`;

    svg += `<text x="4" y="${h / 2}" fill="var(--text-tertiary)" font-size="7" text-anchor="middle" transform="rotate(-90 4 ${h / 2})">MWh</text>`;

    svg += '</svg>';
    return svg;
}
