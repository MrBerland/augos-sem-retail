// ═══════════════════════════════════════════════
// SEM Retail V5 — CEO Scorecard
// ═══════════════════════════════════════════════

function renderCEOPage() {
    const p = calcPortfolioStats();
    const s = FLEET.sites;
    const gradeColor = sc => sc >= 85 ? 'var(--green)' : sc >= 70 ? 'var(--accent)' : sc >= 55 ? 'var(--amber)' : 'var(--red)';

    const alertsByStatus = {
        pending: ALERTS.filter(a => a.status === 'pending'),
        acknowledged: ALERTS.filter(a => a.status === 'acknowledged'),
        responded: ALERTS.filter(a => a.status === 'responded'),
        escalated: ALERTS.filter(a => a.status === 'escalated')
    };
    // Response rate = (responded + acknowledged) / total — both represent a human has engaged
    const alertResponseRate = Math.round((alertsByStatus.responded.length + alertsByStatus.acknowledged.length) / ALERTS.length * 100);

    // Messaging-derived response rate (from MESSAGES, not static site field)
    const msgAlerts = MESSAGES.filter(m => m.trigger !== 'green-week');
    const msgResponseRate = Math.round(msgAlerts.filter(m => m.responded).length / msgAlerts.length * 100);

    const regions = calcRegionStats();
    const projStats = calcProjectStats();

    // Site profile distribution
    const profileCounts = {};
    const profileSites = {};
    s.forEach(site => {
        classifySite(site).forEach(pf => {
            profileCounts[pf.tag] = (profileCounts[pf.tag] || 0) + 1;
            if (!profileSites[pf.tag]) profileSites[pf.tag] = [];
            profileSites[pf.tag].push({ ...site, _profileColor: pf.color });
        });
    });

    // Bottom performers — sorted by score ascending
    const worstSites = [...s].sort((a, b) => a.score - b.score).slice(0, 5);

    // Completed + Reporting M&V projects
    const doneProjects = PROJECTS.filter(p => p.status === 'reporting' || p.status === 'complete');
    const plannedProjects = PROJECTS.filter(p => p.status === 'scheduled' || p.status === 'baseline');
    const totalDeployedCapex = doneProjects.reduce((a, p) => a + p.capex, 0);
    const totalPlannedCapex = plannedProjects.reduce((a, p) => a + p.capex, 0);
    const totalVerifiedMwh = doneProjects.reduce((a, proj) => {
        return a + proj.sites.reduce((b, ps) => b + siteAvoided(ps) / 1000, 0);
    }, 0);
    const totalPotentialMwh = plannedProjects.reduce((a, proj) => {
        return a + proj.sites.reduce((b, ps) => b + (ps.estTradingKwh + ps.estNonTradingKwh) / 1000, 0);
    }, 0);
    // Simple ROI: verifiedMwh × avg tariff (R1.65/kWh) vs capex
    const tariff = 1.65;
    const annualSavingsR = totalVerifiedMwh * 1000 * tariff;
    const simplePaybackYrs = totalDeployedCapex > 0 && annualSavingsR > 0 ? (totalDeployedCapex / annualSavingsR).toFixed(1) : '—';
    const roiPct = totalDeployedCapex > 0 ? Math.round((annualSavingsR / totalDeployedCapex) * 100) : 0;

    document.getElementById('page-ceo').innerHTML = `
        <div class="page-header">
            <h1>CEO Scorecard</h1>
            <p>${FLEET.org} · ${p.siteCount} sites · ${p.totalArea.toLocaleString()} m² · 21 Feb 2026</p>
        </div>

        <!-- Row 1: 4 Headline KPIs + Executive Narrative -->
        <div style="display:grid;grid-template-columns:280px 1fr;gap:20px;margin-bottom:20px;align-items:stretch">

            <!-- Health ring -->
            <div class="kpi-card" style="display:flex;align-items:center;justify-content:center;padding:20px;flex-direction:column;gap:8px">
                <svg width="120" height="120" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg-input)" stroke-width="8"/>
                    <circle cx="60" cy="60" r="50" fill="none" stroke="${gradeColor(p.avgScore)}" stroke-width="8"
                        stroke-dasharray="${p.avgScore * 3.14} 314" stroke-linecap="round" transform="rotate(-90 60 60)"
                        style="filter:drop-shadow(0 0 8px ${gradeColor(p.avgScore)})"/>
                    <text x="60" y="55" text-anchor="middle" fill="var(--text-primary)" font-size="30" font-weight="900">${p.avgScore}</text>
                    <text x="60" y="72" text-anchor="middle" fill="var(--text-tertiary)" font-size="10">Portfolio Score</text>
                </svg>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%">
                    <div style="text-align:center;padding:6px;background:var(--green)12;border-radius:var(--radius-sm);border:1px solid var(--green)20">
                        <div style="font-size:16px;font-weight:800;color:var(--green)">${p.topPerformers}</div>
                        <div style="font-size:9px;color:var(--text-tertiary);text-transform:uppercase">Grade A/B</div>
                    </div>
                    <div style="text-align:center;padding:6px;background:var(--red)12;border-radius:var(--radius-sm);border:1px solid var(--red)20">
                        <div style="font-size:16px;font-weight:800;color:var(--red)">${p.atRisk}</div>
                        <div style="font-size:9px;color:var(--text-tertiary);text-transform:uppercase">Grade D/F</div>
                    </div>
                </div>
            </div>

            <!-- 4 KPI tiles + narrative -->
            <div style="display:flex;flex-direction:column;gap:12px">
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
                    ${[
            { label: 'Energy vs LY', value: (p.avgTrend > 0 ? '+' : '') + p.avgTrend + '%', color: p.avgTrend <= 0 ? 'var(--green)' : 'var(--red)', sub: p.totalMwh.toFixed(0) + ' MWh MTD', barPct: Math.min(100, 50 + Math.abs(p.avgTrend) * 3), good: p.avgTrend <= 0 },
            { label: 'After-Hours Waste', value: p.avgAhPct + '%', color: p.avgAhPct > 25 ? 'var(--amber)' : 'var(--green)', sub: 'Target < 25%', barPct: p.avgAhPct, good: p.avgAhPct <= 25 },
            { label: 'Alert Response', value: msgResponseRate + '%', color: msgResponseRate >= 75 ? 'var(--green)' : 'var(--red)', sub: 'SLA target 75%', barPct: msgResponseRate, good: msgResponseRate >= 75 },
            { label: 'Scope 2 MTD', value: p.totalCo2.toFixed(0) + ' t', color: 'var(--blue)', sub: 'tCO₂e from grid', barPct: 65, good: null }
        ].map(k => `<div class="kpi-card">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
                            <div style="font-size:11px;font-weight:600;color:var(--text-secondary)">${k.label}</div>
                            <div style="font-size:20px;font-weight:900;color:${k.color};line-height:1">${k.value}</div>
                        </div>
                        <div style="height:3px;background:var(--bg-input);border-radius:2px;overflow:hidden;margin-bottom:5px">
                            <div style="height:100%;width:${k.barPct}%;background:${k.color};border-radius:2px;opacity:0.7"></div>
                        </div>
                        <div style="font-size:10px;color:var(--text-tertiary)">${k.sub}</div>
                    </div>`).join('')}
                </div>
                <div class="narrative" style="flex:1;font-size:13px;line-height:1.75;padding:16px 20px">
                    Portfolio consumption is <em>${Math.abs(p.avgTrend)}% ${p.avgTrend < 0 ? 'below' : 'above'}</em> the same period last year across ${p.siteCount} active sites.
                    Average after-hours load of <em>${p.avgAhPct}%</em> is ${p.avgAhPct <= 25 ? 'within' : '<strong style="color:var(--amber)">above</strong>'} the 25% target — top 5 waste sites account for the majority of overnight exposure.
                    <strong>${p.atRisk} sites</strong> are scoring D or below and require immediate operational intervention.
                    Alert response rate is <strong style="color:${msgResponseRate >= 75 ? 'var(--green)' : 'var(--red)'}">${msgResponseRate}%</strong> against the 75% SLA — ${msgResponseRate >= 75 ? 'within target' : '<strong style="color:var(--red)">below target</strong>'}.
                    M&amp;V programme has verified <em>${totalVerifiedMwh.toFixed(1)} MWh</em> of savings, implying a ${simplePaybackYrs}yr simple payback on R${(totalDeployedCapex / 1000).toFixed(0)}k deployed.
                    Worst performing sites: ${worstSites.slice(0, 3).map(x => `<strong>${x.name}</strong>`).join(', ')}.
                </div>
            </div>
        </div>

        <!-- Row 2: Scatter + Alert Culture -->
        <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:20px;margin-bottom:20px">
            <div class="card">
                <div class="card-header"><div><div class="card-title">Site Performance Map</div><div class="card-subtitle">Trading Compliance vs Overnight Discipline · bubble = kWh</div></div></div>
                <div class="card-body" style="padding:16px">${buildCompactScatter(s)}</div>
            </div>
            <div class="card">
                <div class="card-header">
                    <div><div class="card-title">Alert &amp; Response Culture</div><div class="card-subtitle">Portfolio-wide · ${ALERTS.length} active alerts</div></div>
                    <button onclick="showPage('messaging')" style="font-size:10px;font-weight:600;color:var(--accent);padding:4px 10px;border:1px solid var(--accent);border-radius:var(--radius-sm);cursor:pointer;background:transparent;font-family:inherit">View All →</button>
                </div>
                <div class="card-body" style="padding:16px 20px">
                    <!-- 3 stat pills -->
                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:14px">
                        ${[
            { label: 'Unresolved', value: alertsByStatus.pending.length + alertsByStatus.escalated.length, color: 'var(--red)' },
            { label: 'Escalated', value: alertsByStatus.escalated.length, color: alertsByStatus.escalated.length > 0 ? 'var(--red)' : 'var(--green)' },
            { label: 'Responded', value: alertResponseRate + '%', color: alertResponseRate >= 75 ? 'var(--accent)' : 'var(--amber)' }
        ].map(st => `<div style="text-align:center;padding:10px 8px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border)">
                            <div style="font-size:22px;font-weight:900;color:${st.color};letter-spacing:-1px;line-height:1">${st.value}</div>
                            <div style="font-size:9px;font-weight:600;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;margin-top:3px">${st.label}</div>
                        </div>`).join('')}
                    </div>
                    <!-- Response pipeline bar -->
                    <div style="margin-bottom:14px">
                        <div style="display:flex;height:10px;border-radius:5px;overflow:hidden;gap:2px;margin-bottom:4px">
                            <div style="flex:${alertsByStatus.responded.length};background:var(--green);opacity:0.85" title="Responded"></div>
                            <div style="flex:${alertsByStatus.acknowledged.length};background:var(--blue);opacity:0.85" title="Acknowledged"></div>
                            <div style="flex:${alertsByStatus.pending.length};background:var(--amber);opacity:0.85" title="Pending"></div>
                            <div style="flex:${alertsByStatus.escalated.length};background:var(--red);opacity:0.85" title="Escalated"></div>
                        </div>
                        <div style="display:flex;gap:10px;font-size:9px;color:var(--text-tertiary);font-weight:500">
                            <span><span style="color:var(--green)">●</span> Responded ${alertsByStatus.responded.length}</span>
                            <span><span style="color:var(--blue)">●</span> Ack ${alertsByStatus.acknowledged.length}</span>
                            <span><span style="color:var(--amber)">●</span> Pending ${alertsByStatus.pending.length}</span>
                            <span><span style="color:var(--red)">●</span> Esc ${alertsByStatus.escalated.length}</span>
                        </div>
                    </div>
                    <!-- Top 3 unresolved -->
                    <div style="font-size:9px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px">Requires Immediate Action</div>
                    <div style="display:flex;flex-direction:column;gap:5px">
                        ${ALERTS.filter(a => a.status === 'pending' || a.status === 'escalated').slice(0, 3).map(a => {
            const sc = a.severity === 'critical' ? 'var(--red)' : 'var(--amber)';
            return `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-elevated);border-radius:var(--radius-md);border-left:3px solid ${sc};border:1px solid var(--border);border-left:3px solid ${sc}">
                            <div style="flex:1;min-width:0">
                                <div style="font-size:11px;font-weight:700;color:var(--text-primary)">${a.site}</div>
                                <div style="font-size:10px;color:var(--text-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${a.type}</div>
                            </div>
                            <div style="font-size:9px;font-weight:700;color:${sc};background:${sc}15;padding:1px 6px;border-radius:var(--radius-full);white-space:nowrap">${a.status === 'escalated' ? '⬆ Escalated' : '⏳ Pending'}</div>
                        </div>`;
        }).join('')}
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 3: M&V Investment Report + Worst Performing Sites -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">

            <!-- M&V Investment: Done vs Planned -->
            <div class="card">
                <div class="card-header" style="padding:16px 20px">
                    <div><div class="card-title">M&amp;V Programme</div><div class="card-subtitle">Investments made · Returns verified · Pipeline potential</div></div>
                    <button onclick="showPage('projects')" style="font-size:10px;font-weight:600;color:var(--accent);padding:4px 10px;border:1px solid var(--accent);border-radius:var(--radius-sm);cursor:pointer;background:transparent;font-family:inherit">Detail →</button>
                </div>
                <div class="card-body" style="padding:14px 20px">
                    <!-- Done vs Planned split -->
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
                        <div style="padding:12px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border);border-left:3px solid var(--green)">
                            <div style="font-size:9px;font-weight:700;color:var(--green);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:6px">✓ Deployed &amp; Reporting</div>
                            <div style="font-size:20px;font-weight:900;color:var(--text-primary)">R${(totalDeployedCapex / 1000).toFixed(0)}k</div>
                            <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${doneProjects.length} projects · ${doneProjects.reduce((a, p) => a + p.sites.length, 0)} sites</div>
                            <div style="margin-top:8px;font-size:12px;font-weight:700;color:var(--green)">${totalVerifiedMwh.toFixed(1)} MWh <span style="font-size:10px;font-weight:500;color:var(--text-tertiary)">verified savings</span></div>
                            <div style="font-size:11px;color:var(--accent);margin-top:2px">R${(annualSavingsR / 1000).toFixed(0)}k p.a. · ${simplePaybackYrs}yr payback · ${roiPct}% ROI</div>
                        </div>
                        <div style="padding:12px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border);border-left:3px solid var(--blue)">
                            <div style="font-size:9px;font-weight:700;color:var(--blue);text-transform:uppercase;letter-spacing:0.6px;margin-bottom:6px">○ Scheduled &amp; Baseline</div>
                            <div style="font-size:20px;font-weight:900;color:var(--text-primary)">R${(totalPlannedCapex / 1000).toFixed(0)}k</div>
                            <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${plannedProjects.length} projects · ${plannedProjects.reduce((a, p) => a + p.sites.length, 0)} sites</div>
                            <div style="margin-top:8px;font-size:12px;font-weight:700;color:var(--blue)">${totalPotentialMwh.toFixed(1)} MWh <span style="font-size:10px;font-weight:500;color:var(--text-tertiary)">estimated potential</span></div>
                            <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px">R${((totalPotentialMwh * 1000 * tariff) / 1000).toFixed(0)}k p.a. projected · est. ${(totalPlannedCapex / (totalPotentialMwh * 1000 * tariff)).toFixed(1)}yr payback</div>
                        </div>
                    </div>
                    <!-- Per-project achievement rows -->
                    <div style="font-size:9px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px">Project Performance</div>
                    <div style="display:flex;flex-direction:column;gap:5px">
                        ${PROJECTS.map(proj => {
            const sm = STATUS_META[proj.status];
            const mv = getProjMethod(proj);
            const achv = projAchievement(proj);
            const isActive = proj.status === 'reporting' || proj.status === 'complete';
            const achvColor = !isActive ? 'var(--text-tertiary)' : achv >= 90 ? 'var(--green)' : achv >= 70 ? 'var(--accent)' : 'var(--red)';
            return `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border)">
                            <div style="flex:1;min-width:0">
                                <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                                    <span style="font-size:11px;font-weight:700;color:var(--text-primary)">${proj.name}</span>
                                    <span style="font-size:8px;font-weight:700;color:${mv.color};background:${mv.color}15;padding:1px 5px;border-radius:var(--radius-full)">${mv.label}</span>
                                </div>
                                ${isActive ? `<div style="height:3px;background:var(--bg-input);border-radius:2px;overflow:hidden">
                                    <div style="height:100%;width:${Math.min(100, achv)}%;background:${achvColor};border-radius:2px"></div>
                                </div>` : `<div style="font-size:9px;color:var(--text-tertiary)">${sm.label} · baseline from ${proj.baselinePeriod.split(' to ')[0] || 'TBD'}</div>`}
                            </div>
                            <div style="text-align:right;min-width:48px">
                                <div style="font-size:11px;font-weight:800;color:${achvColor}">${isActive ? achv + '%' : '—'}</div>
                                <div style="font-size:9px;color:var(--text-tertiary)">${sm.label}</div>
                            </div>
                        </div>`;
        }).join('')}
                    </div>
                </div>
            </div>

            <!-- Worst Performing Sites -->
            <div class="card">
                <div class="card-header" style="padding:16px 20px">
                    <div><div class="card-title">Worst Performing Sites</div><div class="card-subtitle">Lowest scores — highest intervention priority</div></div>
                    <button onclick="showPage('portfolio')" style="font-size:10px;font-weight:600;color:var(--accent);padding:4px 10px;border:1px solid var(--accent);border-radius:var(--radius-sm);cursor:pointer;background:transparent;font-family:inherit">All Sites →</button>
                </div>
                <div class="card-body" style="padding:14px 20px">
                    <div style="display:flex;flex-direction:column;gap:8px">
                        ${worstSites.map((x, i) => {
            const profiles = classifySite(x);
            const sc = x.score >= 70 ? 'var(--accent)' : x.score >= 55 ? 'var(--amber)' : 'var(--red)';
            const msgData = MESSAGES.filter(m => m.siteId === x.id && m.trigger !== 'green-week');
            const siteRespRate = msgData.length > 0 ? Math.round(msgData.filter(m => m.responded).length / msgData.length * 100) : x.response;
            return `<div onclick="showSite(${x.id})" style="cursor:pointer;padding:12px 14px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border);border-left:3px solid ${sc};transition:background 0.15s" onmouseenter="this.style.background='var(--bg-input)'" onmouseleave="this.style.background='var(--bg-elevated)'">
                            <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">
                                <span style="font-size:12px;font-weight:800;color:${sc};min-width:18px">${i + 1}.</span>
                                <span style="font-size:13px;font-weight:700;color:var(--text-primary);flex:1">${x.name}</span>
                                <span style="font-size:15px;font-weight:900;color:${sc}">${x.score}</span>
                                <span style="font-size:9px;color:var(--text-tertiary)">/100</span>
                            </div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:5px">
                                ${profiles.slice(0, 3).map(pf => `<span style="font-size:9px;font-weight:600;color:${pf.color};background:${pf.color}12;padding:1px 6px;border-radius:var(--radius-full)">${pf.tag}</span>`).join('')}
                            </div>
                            <div style="display:flex;gap:14px;font-size:10px;color:var(--text-tertiary)">
                                <span>AH ${x.ahPct}% <span style="color:${x.ahPct > 35 ? 'var(--red)' : 'var(--amber)'}">${x.ahPct > 35 ? '▲' : ''}</span></span>
                                <span>EUI ${x.eui} kWh/m²</span>
                                <span>YoY ${x.trend > 0 ? '+' : ''}${x.trend}% <span style="color:${x.trend > 0 ? 'var(--red)' : 'var(--green)'}">${x.trend > 0 ? '▲' : '▼'}</span></span>
                                <span>Response <span style="color:${siteRespRate < 60 ? 'var(--red)' : 'var(--accent)'}">${siteRespRate}%</span></span>
                            </div>
                        </div>`;
        }).join('')}
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 4: Site Profile Distribution (interactive) + Regional -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px">
            <div class="card">
                <div class="card-header"><div><div class="card-title">Site Profile Distribution</div><div class="card-subtitle">Click a tag to see affected sites · Capital vs Behavioural</div></div></div>
                <div class="card-body" style="padding:16px 20px">
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px" id="profileTagStrip">
                        ${Object.entries(profileCounts).sort((a, b) => b[1] - a[1]).map(([tag, count]) => {
            const isGood = tag === 'Compliant';
            const isRed = tag.includes('High') || tag.includes('Low') || tag.includes('Poor');
            const color = isGood ? 'var(--green)' : isRed ? 'var(--red)' : 'var(--amber)';
            return `<span onclick="toggleProfileTag('${tag.replace(/'/g, "\\'")}')" id="ptag-${tag.replace(/\s+/g, '-')}"
                                style="display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;
                                  cursor:pointer;background:${color}15;color:${color};border:1px solid ${color}30;transition:all 0.15s">
                            <span style="font-size:13px;font-weight:800">${count}</span> ${tag}
                        </span>`;
        }).join('')}
                    </div>
                    <div id="profileSiteList" style="display:none;flex-direction:column;gap:5px;max-height:260px;overflow-y:auto"></div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:8px">Capital targets: <span style="color:var(--blue);font-weight:600">infrastructure investment</span> · Behavioural targets: <span style="color:var(--amber);font-weight:600">people &amp; process</span></div>
                </div>
            </div>
            <div class="card">
                <div class="card-header"><div><div class="card-title">Regional Performance</div><div class="card-subtitle">${regions.length} regions · ranked by avg score</div></div></div>
                <div class="card-body" style="padding:0">
                    <table class="data-table compact">
                        <thead><tr><th>Region</th><th>Sites</th><th style="text-align:right">MWh</th><th style="text-align:center">Avg Score</th><th>AH%</th><th>Performance</th></tr></thead>
                        <tbody>${regions.map(r => `<tr>
                            <td class="site-name">${r.name}</td>
                            <td>${r.count}</td>
                            <td style="text-align:right">${r.mwh.toFixed(0)}</td>
                            <td style="text-align:center;color:${r.avgScore >= 75 ? 'var(--green)' : r.avgScore >= 60 ? 'var(--accent)' : 'var(--amber)'};font-weight:700">${r.avgScore}</td>
                            <td style="color:${r.avgAhPct > 30 ? 'var(--red)' : r.avgAhPct > 22 ? 'var(--amber)' : 'var(--green)'}">${r.avgAhPct}%</td>
                            <td class="bar-cell"><div class="score-bar"><div class="fill ${r.avgScore >= 75 ? 'green' : r.avgScore >= 60 ? 'accent' : 'amber'}" style="width:${r.avgScore}%"></div></div></td>
                        </tr>`).join('')}</tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    // Store profile data for the interactive tag toggle
    window._profileSites = JSON.parse(JSON.stringify(
        Object.fromEntries(
            Object.entries(profileSites).map(([tag, sites]) => [
                tag,
                sites.map(s => ({
                    id: s.id, name: s.name, score: s.score, grade: s.grade,
                    ahPct: s.ahPct, eui: s.eui, trend: s.trend, response: s.response,
                    color: s._profileColor
                }))
            ])
        )
    ));
}


// ── Profile tag toggle ──
function toggleProfileTag(tag) {
    const el = document.getElementById('profileSiteList');
    const strip = document.getElementById('profileTagStrip');
    const tagId = 'ptag-' + tag.replace(/\s+/g, '-');
    const tagEl = document.getElementById(tagId);
    const sites = (window._profileSites || {})[tag] || [];

    const isOpen = el.style.display === 'flex' && el.dataset.activeTag === tag;
    el.style.display = 'none';
    strip.querySelectorAll('span').forEach(sp => sp.style.fontWeight = '600');

    if (!isOpen && sites.length) {
        el.dataset.activeTag = tag;
        el.style.display = 'flex';
        el.innerHTML = sites.sort((a, b) => a.score - b.score).map(s => {
            const sc = s.score >= 85 ? 'var(--green)' : s.score >= 70 ? 'var(--accent)' : s.score >= 55 ? 'var(--amber)' : 'var(--red)';
            return `<div onclick="showSite(${s.id})" style="cursor:pointer;display:flex;align-items:center;gap:10px;padding:7px 10px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border);border-left:3px solid ${s.color || sc}">
                <span style="flex:1;font-size:12px;font-weight:600;color:var(--text-primary)">${s.name}</span>
                <span style="font-size:10px;color:var(--text-tertiary)">AH ${s.ahPct}%</span>
                <span style="font-size:11px;font-weight:800;color:${sc}">${s.score}</span>
                <span style="font-size:10px;color:var(--accent)">→</span>
            </div>`;
        }).join('');
        if (tagEl) tagEl.style.fontWeight = '900';
    }
}

// ── Compact SVG Scatter — 4-quadrant Trading vs Overnight ──
function buildCompactScatter(sites) {
    const w = 360, h = 280, pad = 36;
    const cw = w - pad * 2, ch = h - pad * 2;

    const mapped = sites.map(s => ({
        x: Math.max(30, 100 - s.tradCV),
        y: Math.max(30, 100 - s.ahPct),
        r: Math.max(5, Math.min(16, s.mwh / 4)),
        name: s.name,
        score: s.score,
        color: s.score >= 75 ? 'var(--green)' : s.score >= 55 ? 'var(--amber)' : 'var(--red)'
    }));

    const sx = v => pad + ((v - 30) / 70) * cw;
    const sy = v => pad + ((100 - v) / 70) * ch;
    const tx = sx(75), ty = sy(75);

    let svg = `<svg width="100%" viewBox="0 0 ${w} ${h + 24}" style="overflow:visible">`;

    // Quadrant fills
    svg += `<rect x="${pad}" y="${pad}" width="${tx - pad}" height="${ty - pad}" fill="var(--amber)" opacity="0.04" rx="4" />`;
    svg += `<rect x="${tx}" y="${pad}" width="${w - pad - tx}" height="${ty - pad}" fill="var(--green)" opacity="0.05" rx="4" />`;
    svg += `<rect x="${pad}" y="${ty}" width="${tx - pad}" height="${h - pad - ty}" fill="var(--red)" opacity="0.04" rx="4" />`;
    svg += `<rect x="${tx}" y="${ty}" width="${w - pad - tx}" height="${h - pad - ty}" fill="var(--red)" opacity="0.02" rx="4" />`;

    // Quadrant labels
    svg += `<text x="${(pad + tx) / 2}" y="${pad + 14}" text-anchor="middle" fill="var(--amber)" font-size="7" font-weight="700" opacity="0.8">TRADING RISK</text>`;
    svg += `<text x="${(tx + w - pad) / 2}" y="${pad + 14}" text-anchor="middle" fill="var(--green)" font-size="7" font-weight="700" opacity="0.8">BEST PRACTICE</text>`;
    svg += `<text x="${(pad + tx) / 2}" y="${h - pad - 6}" text-anchor="middle" fill="var(--red)" font-size="7" font-weight="700" opacity="0.8">PRIORITY</text>`;
    svg += `<text x="${(tx + w - pad) / 2}" y="${h - pad - 6}" text-anchor="middle" fill="var(--red)" font-size="7" font-weight="700" opacity="0.5">OVERNIGHT RISK</text>`;

    // Threshold lines
    svg += `<line x1="${tx}" y1="${pad}" x2="${tx}" y2="${h - pad}" stroke="var(--border-hover)" stroke-dasharray="3 3" />`;
    svg += `<line x1="${pad}" y1="${ty}" x2="${w - pad}" y2="${ty}" stroke="var(--border-hover)" stroke-dasharray="3 3" />`;

    // Ticks
    [40, 60, 80, 100].forEach(v => {
        svg += `<text x="${sx(v)}" y="${h - pad + 14}" text-anchor="middle" fill="var(--text-tertiary)" font-size="8">${v}%</text>`;
        svg += `<text x="${pad - 6}" y="${sy(v) + 3}" text-anchor="end" fill="var(--text-tertiary)" font-size="8">${v}%</text>`;
    });

    // Axis labels
    svg += `<text x="${w / 2}" y="${h - 2}" text-anchor="middle" fill="var(--text-tertiary)" font-size="8">Trading Compliance →</text>`;
    svg += `<text x="6" y="${h / 2}" text-anchor="middle" fill="var(--text-tertiary)" font-size="8" transform="rotate(-90 6 ${h / 2})">Overnight →</text>`;

    // Bubbles
    mapped.forEach(b => {
        const bx = sx(b.x), by = sy(b.y);
        svg += `<g class="scatter-dot" onmouseenter="showScatterTip(event,this)" onmouseleave="hideScatterTip(this)" style="cursor:pointer">`;
        svg += `<circle cx="${bx}" cy="${by}" r="${b.r}" fill="${b.color}" opacity="0.7" stroke="var(--bg-base)" stroke-width="0.5" />`;
        if (b.r > 8) svg += `<text x="${bx}" y="${by + 3}" text-anchor="middle" fill="white" font-size="6" font-weight="700" pointer-events="none">${b.name.substring(0, 3)}</text>`;
        svg += `<foreignObject x="${bx - 80}" y="${by - 62}" width="160" height="56" pointer-events="none" class="svg-tip" style="opacity:0;transition:opacity 0.15s">`;
        svg += `<div xmlns="http://www.w3.org/1999/xhtml" style="background:var(--bg-base);border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:10px;color:var(--text-primary);white-space:nowrap;text-align:center;box-shadow:var(--shadow-lg)">`;
        svg += `<div style="font-weight:700;font-size:11px">${b.name}</div>`;
        svg += `<div style="color:var(--text-tertiary)">Score ${b.score} · Trading ${b.x.toFixed(0)}% · AH ${(100 - b.y).toFixed(0)}%</div>`;
        svg += `</div></foreignObject>`;
        svg += `</g>`;
    });

    // Legend
    svg += `<circle cx="${pad}" cy="${h + 12}" r="4" fill="var(--green)" /><text x="${pad + 8}" y="${h + 15}" fill="var(--text-tertiary)" font-size="8">On target</text>`;
    svg += `<circle cx="${pad + 65}" cy="${h + 12}" r="4" fill="var(--amber)" /><text x="${pad + 73}" y="${h + 15}" fill="var(--text-tertiary)" font-size="8">Watch</text>`;
    svg += `<circle cx="${pad + 115}" cy="${h + 12}" r="4" fill="var(--red)" /><text x="${pad + 123}" y="${h + 15}" fill="var(--text-tertiary)" font-size="8">Action</text>`;

    svg += `</svg>`;
    return svg;
}

// ── CEO Summary Card (Behavioural Target Style) ──
function ceoSummaryCard(title, value, valueColor, desc, barPct, barColor, subText) {
    let html = '<div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:16px;box-shadow:var(--shadow-sm);transition:transform 0.2s">';
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">';
    html += '<div style="font-size:13px;font-weight:700;color:var(--text-primary)">' + title + '</div>';
    html += '<div style="font-size:20px;font-weight:800;color:' + valueColor + '">' + value + '</div>';
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--text-secondary);margin-bottom:12px;line-height:1.4;height:30px">' + desc + '</div>';

    if (barPct !== null) {
        html += '<div style="height:4px;background:var(--border-hover);border-radius:2px;overflow:hidden;margin-bottom:8px">';
        html += '<div style="height:100%;width:' + barPct + '%;background:' + barColor + ';border-radius:2px"></div>';
        html += '</div>';
    } else {
        html += '<div style="height:12px"></div>';
    }

    html += '<div style="font-size:10px;color:var(--text-tertiary);font-weight:500">' + subText + '</div>';
    html += '</div>';
    return html;
}


// ── Portfolio Page ──
function renderPortfolioPage() {
    const p = calcPortfolioStats();
    const s = FLEET.sites;
    const gradeColor = g => ({ A: 'grade-a', B: 'grade-b', C: 'grade-c', D: 'grade-d', F: 'grade-f' }[g] || 'grade-c');

    document.getElementById('page-portfolio').innerHTML = `
        <div class="page-header"><h1>Portfolio Overview</h1><p>${p.siteCount} sites across ${calcRegionStats().length} regions · ${p.totalArea.toLocaleString()} m²</p></div>
        <div class="kpi-grid cols-4 stagger mb-16">
            <div class="kpi-card"><div class="kpi-label">🏬 Total Sites</div><div class="kpi-value">${p.siteCount}</div></div>
            <div class="kpi-card"><div class="kpi-label">📊 Avg Score</div><div class="kpi-value">${p.avgScore}<span class="kpi-unit">/100</span></div></div>
            <div class="kpi-card"><div class="kpi-label">⚡ Total Energy</div><div class="kpi-value">${p.totalMwh.toFixed(0)}<span class="kpi-unit">MWh</span></div></div>
            <div class="kpi-card"><div class="kpi-label">🌙 Avg Waste</div><div class="kpi-value" style="color:${p.avgAhPct > 25 ? 'var(--amber)' : 'var(--green)'}">${p.avgAhPct}%</div></div>
        </div>
        <div class="card">
            <div class="card-header"><div><div class="card-title">All Sites — Ranked by Score</div><div class="card-subtitle">Click any row to view site detail</div></div></div>
            <div class="card-body" style="padding:0">
                <table class="data-table">
                    <thead><tr><th>Site</th><th>Region</th><th>Area</th><th>Score</th><th>Grade</th><th>EUI</th><th>After-Hrs</th><th>YoY</th><th>CO₂e</th><th>Performance</th></tr></thead>
                    <tbody>${[...s].sort((a, b) => b.score - a.score).map(x => `<tr onclick="showSite(${x.id})">
                        <td class="site-name">${x.name}</td>
                        <td class="text-secondary">${x.region}</td>
                        <td>${x.area} m²</td>
                        <td style="color:${x.score >= 85 ? 'var(--green)' : x.score >= 70 ? 'var(--accent)' : x.score >= 55 ? 'var(--amber)' : 'var(--red)'}">${x.score}</td>
                        <td><span class="grade ${gradeColor(x.grade)}">${x.grade}</span></td>
                        <td>${x.eui}</td>
                        <td style="color:${x.ahPct > 35 ? 'var(--red)' : x.ahPct > 25 ? 'var(--amber)' : 'var(--green)'}">${x.ahPct}%</td>
                        <td style="color:${x.trend < 0 ? 'var(--green)' : 'var(--red)'}">${x.trend > 0 ? '+' : ''}${x.trend}%</td>
                        <td>${x.co2}t</td>
                        <td class="bar-cell"><div class="score-bar"><div class="fill ${x.score >= 85 ? 'green' : x.score >= 70 ? 'accent' : x.score >= 55 ? 'amber' : 'red'}" style="width:${x.score}%"></div></div></td>
                    </tr>`).join('')}</tbody>
                </table>
            </div>
        </div>
    `;
}
