// ═══════════════════════════════════════════════
// SEM Retail V5 — Alerts & Messaging (merged)
// Alert Centre + Messaging discipline funnel
// ═══════════════════════════════════════════════

let messagingTab = 'alerts'; // 'alerts' | 'messaging'

function switchMessagingTab(tab) {
    messagingTab = tab;
    document.querySelectorAll('.msg-tab').forEach(el => {
        el.classList.toggle('active', el.dataset.tab === tab);
    });
    document.querySelectorAll('.msg-panel').forEach(el => {
        el.style.display = el.dataset.panel === tab ? 'block' : 'none';
    });
}

function renderMessagingPage() {
    const ds = calcDisciplineStats();
    const alertsBySev = {
        critical: ALERTS.filter(a => a.severity === 'critical'),
        warning: ALERTS.filter(a => a.severity === 'warning'),
        info: ALERTS.filter(a => a.severity === 'info')
    };

    document.getElementById('page-messaging').innerHTML = `
        <div class="page-header">
            <h1>Alerts &amp; Messaging</h1>
            <p>Operational alert centre &amp; behavioural messaging funnel — trigger, respond, action, resolve.</p>
        </div>

        <!-- Tab bar -->
        <div class="sub-nav" style="margin-bottom:20px">
            <div class="sub-nav-item msg-tab ${messagingTab === 'alerts' ? 'active' : ''}" data-tab="alerts" onclick="switchMessagingTab('alerts')">Alert Centre <span style="margin-left:6px;font-size:9px;font-weight:700;padding:1px 6px;border-radius:8px;background:rgba(255,255,255,0.2)">${ALERTS.length}</span></div>
            <div class="sub-nav-item msg-tab ${messagingTab === 'messaging' ? 'active' : ''}" data-tab="messaging" onclick="switchMessagingTab('messaging')">Messaging Funnel</div>
        </div>

        <!-- ═══ ALERTS PANEL ═══ -->
        <div class="msg-panel" data-panel="alerts" style="display:${messagingTab === 'alerts' ? 'block' : 'none'}">

            <!-- Alert KPI strip -->
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px" class="stagger">
                ${[
            { label: 'Total Active', value: ALERTS.length, color: 'var(--text-primary)', sub: 'All priorities' },
            { label: 'Critical', value: alertsBySev.critical.length, color: 'var(--red)', sub: 'Immediate action' },
            { label: 'Unresolved', value: ALERTS.filter(a => a.status === 'pending' || a.status === 'escalated').length, color: 'var(--amber)', sub: 'Awaiting response' },
            { label: 'Response Rate', value: Math.round((ALERTS.filter(a => a.status === 'responded' || a.status === 'acknowledged').length / ALERTS.length) * 100) + '%', color: 'var(--accent)', sub: 'Responded or Ack\'d' }
        ].map(k => `<div class="kpi-card">
                    <div class="kpi-label">${k.label}</div>
                    <div class="kpi-value" style="color:${k.color}">${k.value}</div>
                    <div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">${k.sub}</div>
                </div>`).join('')}
            </div>

            <!-- Alert list — grouped by severity -->
            ${['critical', 'warning', 'info'].map(sev => {
            const sevAlerts = alertsBySev[sev];
            if (!sevAlerts.length) return '';
            const sevColor = sev === 'critical' ? 'var(--red)' : sev === 'warning' ? 'var(--amber)' : 'var(--blue)';
            const sevLabel = sev.charAt(0).toUpperCase() + sev.slice(1);
            return `<div class="card" style="margin-bottom:16px">
                    <div class="card-header">
                        <div style="display:flex;align-items:center;gap:8px">
                            <div style="width:8px;height:8px;border-radius:50%;background:${sevColor}"></div>
                            <div class="card-title" style="color:${sevColor}">${sevLabel} Alerts</div>
                            <span style="font-size:10px;font-weight:700;color:${sevColor};background:${sevColor}15;padding:1px 7px;border-radius:var(--radius-full)">${sevAlerts.length}</span>
                        </div>
                    </div>
                    <div class="card-body" style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">
                        ${sevAlerts.map(a => {
                const statusColors = { pending: 'var(--amber)', escalated: 'var(--red)', acknowledged: 'var(--blue)', responded: 'var(--green)' };
                const sc = statusColors[a.status] || 'var(--text-tertiary)';
                return `<div style="display:flex;gap:12px;padding:12px 14px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--border);border-left:3px solid ${sevColor}">
                                <div style="flex:1;min-width:0">
                                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
                                        <span style="font-size:13px;font-weight:700;color:var(--text-primary)">${a.site}</span>
                                        <span style="font-size:11px;font-weight:600;color:var(--text-secondary)">· ${a.type}</span>
                                        <span style="margin-left:auto;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${sc};background:${sc}15;padding:2px 8px;border-radius:var(--radius-full)">${a.status}</span>
                                    </div>
                                    <div style="font-size:12px;color:var(--text-secondary);line-height:1.5;margin-bottom:6px">${a.desc}</div>
                                    ${a.response ? `<div style="display:flex;align-items:flex-start;gap:6px;background:var(--accent-dim);border-left:3px solid var(--accent);border-radius:0 var(--radius-sm) var(--radius-sm) 0;padding:6px 10px;font-size:11px;color:var(--accent)">↳ ${a.response}</div>` : ''}
                                </div>
                                <div style="font-size:10px;color:var(--text-tertiary);text-align:right;white-space:nowrap;padding-top:2px;min-width:60px">${a.date}<br>${a.time}</div>
                            </div>`;
            }).join('')}
                    </div>
                </div>`;
        }).join('')}
        </div>

        <!-- ═══ MESSAGING FUNNEL PANEL ═══ -->
        <div class="msg-panel" data-panel="messaging" style="display:${messagingTab === 'messaging' ? 'block' : 'none'}">

        <!-- DISCIPLINE FUNNEL KPIs -->
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:24px" class="stagger">
            ${funnelKPI('Triggers', ds.total, '', 'var(--text-primary)', 'Total events fired (14d)')}
            ${funnelKPI('Responded', ds.responded, ds.responseRate + '%', ds.responseRate >= 60 ? 'var(--accent)' : 'var(--red)', 'Message acknowledged')}
            ${funnelKPI('Actioned', ds.actioned, ds.actionRate + '%', ds.actionRate >= 50 ? 'var(--green)' : 'var(--amber)', 'Measurable kWh change')}
            ${funnelKPI('Avg Response', ds.avgResponseH + 'h', '', 'var(--accent)', 'Time to acknowledge')}
            ${funnelKPI('Avg Recovery', ds.avgRecoveryMin + 'min', '', ds.avgRecoveryMin <= 45 ? 'var(--green)' : 'var(--amber)', 'Time to fix (when actioned)')}
            ${funnelKPI('Escalated', ds.escalated, '', 'var(--red)', 'Auto-escalated to management')}
        </div>

        <!-- FUNNEL VISUALISATION -->
        <div class="card" style="margin-bottom:20px">
            <div class="card-header"><div>
                <div class="card-title">Discipline Funnel</div>
                <div class="card-subtitle">What happens after a trigger fires? Each step narrows the count.</div>
            </div></div>
            <div class="card-body" style="padding:24px">
                ${buildFunnelBars(ds)}
            </div>
        </div>

        <!-- TWO COLUMN: TRIGGER BREAKDOWN + TIER SPLIT -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">

            <!-- Trigger Type Breakdown -->
            <div class="card">
                <div class="card-header"><div>
                    <div class="card-title">By Trigger Type</div>
                    <div class="card-subtitle">Response vs Action rate per trigger category</div>
                </div></div>
                <div class="card-body" style="padding:0">
                    <table class="data-table compact">
                        <thead><tr><th>Trigger</th><th>Tier</th><th style="text-align:center">Sent</th><th style="text-align:center">Resp'd</th><th style="text-align:center">Actioned</th><th style="text-align:right">Action %</th></tr></thead>
                        <tbody>${buildTriggerTableRows(ds)}</tbody>
                    </table>
                </div>
            </div>

            <!-- Tier Split -->
            <div class="card">
                <div class="card-header"><div>
                    <div class="card-title">Critical vs Discipline</div>
                    <div class="card-subtitle">Tier 1 (operational) vs Tier 2 (behavioural) split</div>
                </div></div>
                <div class="card-body" style="padding:20px">
                    ${buildTierSplit(ds)}
                    <div style="margin-top:24px;padding-top:16px;border-top:1px solid var(--border)">
                        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:var(--text-tertiary);margin-bottom:12px">Trigger Taxonomy</div>
                        ${buildTaxonomyList()}
                    </div>
                </div>
            </div>
        </div>

        <!-- REPEAT OFFENDERS + GREEN BOARD -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
            <!-- Repeat Offenders -->
            <div class="card" style="border-left:3px solid var(--red)">
                <div class="card-header"><div>
                    <div class="card-title" style="color:var(--red)">&#9888; Repeat Offenders</div>
                    <div class="card-subtitle">Same trigger ≥ 3x in 14 days — systemic failure, not a slip</div>
                </div></div>
                <div class="card-body" style="padding:0">
                    ${buildRepeatOffenders(ds)}
                </div>
            </div>

            <!-- Green Board -->
            <div class="card" style="border-left:3px solid var(--green)">
                <div class="card-header"><div>
                    <div class="card-title" style="color:var(--green)">&#127942; Green Board</div>
                    <div class="card-subtitle">Zero triggers this week — perfect operational discipline</div>
                </div></div>
                <div class="card-body" style="padding:16px">
                    ${buildGreenBoard(ds)}
                </div>
            </div>
        </div>

        <!-- BEHAVIOURAL TARGET SUMMARY -->
        <div class="card" style="margin-bottom:20px">
            <div class="card-header"><div>
                <div class="card-title">Behavioural Target Summary</div>
                <div class="card-subtitle">Fleet-wide compliance against operational thresholds</div>
            </div></div>
            <div class="card-body" style="padding:20px">
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:16px">
                    ${behavSummaryCard('On-Time Open', 'startUp', 85, 'Sites opening at scheduled time with trading load achieved')}
                    ${behavSummaryCard('On-Time Close', 'closeDown', 85, 'Sites shutting down equipment correctly at end of trading')}
                    ${behavSummaryCard('Shutdown Discipline', 'ahPct', 25, 'After-hours consumption as % of total — lower is better', true)}
                    ${behavSummaryCard('Alert Response', 'response', 75, 'Response rate to automated alerts — SLA target 75%')}
                </div>
            </div>
        </div>

        <!-- FULL MESSAGE LOG -->
        <div class="card">
            <div class="card-header"><div>
                <div class="card-title">Full Message Log</div>
                <div class="card-subtitle">All triggers, responses, and outcomes (14 days)</div>
            </div></div>
            <div class="card-body" style="padding:0">
                <table class="data-table">
                    <thead><tr>
                        <th>Site</th><th>Trigger</th><th>When</th><th>Responded</th><th>Actioned</th><th>Recovery</th><th>kWh Change</th><th>Escalated</th>
                    </tr></thead>
                    <tbody>${buildMessageLogRows()}</tbody>
                </table>
            </div>
        </div>

        </div><!-- end msg-panel messaging -->
    `;
}

// ── Funnel KPI Card ──
function funnelKPI(label, value, sub, color, tooltip) {
    return '<div class="kpi-card" style="text-align:center;position:relative" title="' + tooltip + '">' +
        '<div class="kpi-label" style="font-size:10px;margin-bottom:4px">' + label + '</div>' +
        '<div style="font-size:28px;font-weight:800;color:' + color + ';line-height:1">' + value + '</div>' +
        (sub ? '<div style="font-size:11px;color:' + color + ';opacity:0.7;margin-top:4px">' + sub + '</div>' : '') +
        '</div>';
}

// ── Trigger Table Rows ──
function buildTriggerTableRows(ds) {
    var html = '';
    var keys = Object.keys(ds.byTrigger);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var t = ds.byTrigger[key];
        var meta = TRIGGER_META[key];
        var actionPct = t.responded > 0 ? Math.round(t.actioned / t.responded * 100) : 0;
        var avgRec = t.recovered > 0 ? Math.round(t.totalRecoveryMin / t.recovered) : null;
        var tierLabel = (meta && meta.tier === 'critical') ? 'CRITICAL' : 'DISCIPLINE';
        var tierBg = (meta && meta.tier === 'critical') ? 'var(--red-dim)' : 'var(--amber-dim)';
        var tierColor = (meta && meta.tier === 'critical') ? 'var(--red)' : 'var(--amber)';
        var icon = (meta && meta.icon) ? meta.icon : '•';
        var lbl = (meta && meta.label) ? meta.label : key;
        var respColor = t.responded > 0 ? 'var(--accent)' : 'var(--text-tertiary)';
        var actColor = t.actioned > 0 ? 'var(--green)' : 'var(--text-tertiary)';
        var pctColor = actionPct >= 60 ? 'var(--green)' : actionPct > 0 ? 'var(--amber)' : 'var(--text-tertiary)';
        var pctText = actionPct > 0 ? actionPct + '%' : '—';
        var recText = avgRec ? ' <span style="font-size:10px;color:var(--text-tertiary);font-weight:400">(' + avgRec + 'min)</span>' : '';

        html += '<tr>';
        html += '<td style="font-weight:600"><span style="font-size:14px;margin-right:6px">' + icon + '</span>' + lbl + '</td>';
        html += '<td><span class="badge-tag" style="background:' + tierBg + ';color:' + tierColor + ';font-size:9px">' + tierLabel + '</span></td>';
        html += '<td style="text-align:center;font-weight:700">' + t.sent + '</td>';
        html += '<td style="text-align:center;color:' + respColor + '">' + t.responded + '</td>';
        html += '<td style="text-align:center;color:' + actColor + '">' + t.actioned + '</td>';
        html += '<td style="text-align:right;font-weight:700;color:' + pctColor + '">' + pctText + recText + '</td>';
        html += '</tr>';
    }
    return html;
}

// ── Taxonomy List ──
function buildTaxonomyList() {
    var html = '';
    var keys = Object.keys(TRIGGER_META);
    for (var i = 0; i < keys.length; i++) {
        var m = TRIGGER_META[keys[i]];
        if (m.tier === 'positive') continue;
        html += '<div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;font-size:11px">';
        html += '<span style="font-size:14px;flex-shrink:0;margin-top:2px;display:flex">' + m.icon + '</span>';
        html += '<div><strong style="color:var(--text-primary)">' + m.label + '</strong>';
        html += '<span style="color:var(--text-tertiary);margin-left:6px">' + m.desc + '</span></div>';
        html += '</div>';
    }
    return html;
}

// ── Repeat Offenders ──
function buildRepeatOffenders(ds) {
    if (ds.repeatOffenders.length === 0) {
        return '<div style="padding:24px;color:var(--text-tertiary);text-align:center">No repeat offenders this period. &#10003;</div>';
    }
    var html = '<table class="data-table compact"><thead><tr><th>Site</th><th>Trigger</th><th style="text-align:center">Count</th><th style="text-align:right">Response</th></tr></thead><tbody>';
    for (var i = 0; i < ds.repeatOffenders.length; i++) {
        var ro = ds.repeatOffenders[i];
        var meta = TRIGGER_META[ro.trigger];
        var icon = meta ? meta.icon : '';
        var label = meta ? meta.label : ro.trigger;
        var respColor = ro.responseRate >= 50 ? 'var(--amber)' : 'var(--red)';
        html += '<tr onclick="showSite(' + ro.siteId + ')" style="cursor:pointer">';
        html += '<td class="site-name">' + ro.siteName + '</td>';
        html += '<td style="font-size:12px">' + icon + ' ' + label + '</td>';
        html += '<td style="text-align:center;font-weight:800;color:var(--red)">' + ro.count + 'x</td>';
        html += '<td style="text-align:right;color:' + respColor + ';font-weight:600">' + ro.responseRate + '%</td>';
        html += '</tr>';
    }
    html += '</tbody></table>';
    return html;
}

// ── Green Board ──
function buildGreenBoard(ds) {
    if (ds.greenSites.length === 0) {
        return '<div style="color:var(--text-tertiary);text-align:center">No green awards this week.</div>';
    }
    var html = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">';
    for (var i = 0; i < ds.greenSites.length; i++) {
        var gs = ds.greenSites[i];
        html += '<div onclick="showSite(' + gs.siteId + ')" style="cursor:pointer;display:flex;align-items:center;gap:12px;padding:12px 14px;background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.15);border-radius:8px;transition:all 0.15s"';
        html += ' onmouseenter="this.style.background=\'rgba(34,197,94,0.12)\'" onmouseleave="this.style.background=\'rgba(34,197,94,0.06)\'">';
        html += '<div style="width:36px;height:36px;border-radius:50%;background:rgba(34,197,94,0.12);display:flex;align-items:center;justify-content:center;font-size:16px">&#127942;</div>';
        html += '<div>';
        html += '<div style="font-weight:700;color:var(--text-primary);font-size:13px">' + gs.name + '</div>';
        html += '<div style="font-size:11px;color:var(--green);font-weight:600">Grade ' + gs.grade + ' · Score ' + gs.score + '</div>';
        html += '</div></div>';
    }
    html += '</div>';
    return html;
}

// ── Message Log Rows ──
function buildMessageLogRows() {
    var msgs = MESSAGES.filter(function (m) { return m.trigger !== 'green-week'; }).sort(function (a, b) { return b.id - a.id; });
    var html = '';
    for (var i = 0; i < msgs.length; i++) {
        var m = msgs[i];
        var site = FLEET.sites.find(function (s) { return s.id === m.siteId; });
        var meta = TRIGGER_META[m.trigger];
        var siteName = site ? site.name : '—';
        var triggerIcon = meta ? meta.icon : '';
        var triggerLabel = meta ? meta.label : m.trigger;
        var tierBg = (meta && meta.tier === 'critical') ? 'var(--red-dim)' : 'var(--amber-dim)';
        var tierColor = (meta && meta.tier === 'critical') ? 'var(--red)' : 'var(--amber)';

        // kWh delta
        var kwhDelta = null;
        if (m.kwhBefore !== null && m.kwhAfter !== null && m.kwhBefore > 0) {
            kwhDelta = Math.round((1 - m.kwhAfter / m.kwhBefore) * 100);
        }

        html += '<tr>';
        html += '<td><strong style="cursor:pointer" onclick="showSite(' + m.siteId + ')">' + siteName + '</strong></td>';
        html += '<td><span class="badge-tag" style="background:' + tierBg + ';color:' + tierColor + '">' + triggerIcon + ' ' + triggerLabel + '</span></td>';
        html += '<td style="font-size:12px;color:var(--text-secondary);white-space:nowrap">' + m.sentDate + ' ' + m.sentTime + '</td>';

        // Responded
        if (m.responded) {
            html += '<td><span style="color:var(--accent)">&#10003; ' + m.responseTime + 'h</span></td>';
        } else {
            html += '<td><span style="color:var(--red)">&#10007; No</span></td>';
        }

        // Actioned
        if (m.actioned) {
            html += '<td><span style="color:var(--green)">&#10003; Yes</span></td>';
        } else if (m.responded) {
            html += '<td><span style="color:var(--amber)">&#10007; Empty</span></td>';
        } else {
            html += '<td><span style="color:var(--text-tertiary)">—</span></td>';
        }

        // Recovery
        var recColor = 'var(--text-tertiary)';
        if (m.recoveryMin) {
            recColor = m.recoveryMin <= 30 ? 'var(--green)' : 'var(--amber)';
        }
        html += '<td style="font-weight:600;color:' + recColor + '">' + (m.recoveryMin ? m.recoveryMin + 'min' : '—') + '</td>';

        // kWh change
        if (kwhDelta !== null && kwhDelta > 0) {
            var dColor = kwhDelta > 15 ? 'var(--green)' : 'var(--text-secondary)';
            var dWeight = kwhDelta > 15 ? '700' : '400';
            html += '<td style="color:' + dColor + ';font-weight:' + dWeight + '">&#8595;' + kwhDelta + '%</td>';
        } else if (kwhDelta !== null) {
            html += '<td style="color:var(--text-tertiary)">&#8594; 0%</td>';
        } else {
            html += '<td style="color:var(--text-tertiary)">—</td>';
        }

        // Escalated
        if (m.escalatedTo) {
            html += '<td><span style="color:var(--red);font-weight:600;font-size:11px">&#11014; ' + m.escalatedTo + '</span></td>';
        } else {
            html += '<td><span style="color:var(--text-tertiary)">—</span></td>';
        }

        html += '</tr>';
    }
    return html;
}

// ── Funnel Bar Visualisation ──
function buildFunnelBars(ds) {
    var maxW = 100;
    var trigW = maxW;
    var respW = ds.total > 0 ? (ds.responded / ds.total * maxW) : 0;
    var actW = ds.total > 0 ? (ds.actioned / ds.total * maxW) : 0;
    var resolvedCount = MESSAGES.filter(function (m) { return m.recoveryMin !== null; }).length;
    var resW = ds.total > 0 ? (resolvedCount / ds.total * maxW) : 0;

    var steps = [
        { label: '&#9312; Triggered', count: ds.total, width: trigW, color: 'var(--text-secondary)', desc: 'Event detected' },
        { label: '&#9313; Responded', count: ds.responded, width: respW, color: 'var(--accent)', desc: 'Acknowledged by staff' },
        { label: '&#9314; Actioned', count: ds.actioned, width: actW, color: 'var(--green)', desc: 'kWh reduction observed' },
        { label: '&#9315; Resolved', count: resolvedCount, width: resW, color: 'var(--green)', desc: 'Returned to baseline' },
    ];

    var html = '<div style="display:flex;flex-direction:column;gap:12px">';
    for (var i = 0; i < steps.length; i++) {
        var s = steps[i];
        var dropOff = i > 0 ? Math.round((1 - s.count / steps[0].count) * 100) : 0;
        var dropLabel = i > 0 ? '&#8595; ' + dropOff + '% lost' : s.desc;
        var dropColor = i > 0 ? 'var(--red)' : 'var(--text-tertiary)';

        html += '<div style="display:grid;grid-template-columns:140px 1fr 60px 90px;align-items:center;gap:12px">';
        html += '<div style="font-size:12px;font-weight:600;color:var(--text-secondary)">' + s.label + '</div>';
        html += '<div style="position:relative;height:28px;background:var(--bg-elevated);border-radius:6px;overflow:hidden">';
        html += '<div style="position:absolute;top:0;left:0;height:100%;width:' + s.width + '%;background:' + s.color + ';opacity:0.3;border-radius:6px"></div>';
        html += '</div>';
        html += '<div style="font-size:18px;font-weight:800;color:' + s.color + ';text-align:right">' + s.count + '</div>';
        html += '<div style="font-size:10px;color:' + dropColor + ';text-align:right">' + dropLabel + '</div>';
        html += '</div>';
    }
    html += '</div>';
    return html;
}

// ── Tier Split Doughnut ──
function buildTierSplit(ds) {
    var total = ds.criticals + ds.disciplines;
    var critPct = total > 0 ? Math.round(ds.criticals / total * 100) : 0;
    var discPct = 100 - critPct;
    var r = 40, cx = 55, cy = 55, sw = 18;
    var circum = 2 * Math.PI * r;
    var critArc = circum * critPct / 100;
    var discArc = circum - critArc;

    var html = '<div style="display:flex;align-items:center;gap:28px">';
    html += '<svg width="110" height="110" viewBox="0 0 110 110">';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--amber)" stroke-width="' + sw + '" stroke-dasharray="' + discArc + ' ' + circum + '" stroke-dashoffset="' + (-critArc) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--red)" stroke-width="' + sw + '" stroke-dasharray="' + critArc + ' ' + circum + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    html += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" dominant-baseline="middle" fill="var(--text-primary)" font-size="16" font-weight="800">' + total + '</text>';
    html += '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" dominant-baseline="middle" fill="var(--text-tertiary)" font-size="8" font-weight="600">TOTAL</text>';
    html += '</svg>';
    html += '<div style="display:flex;flex-direction:column;gap:12px">';
    html += '<div><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><div style="width:10px;height:10px;border-radius:2px;background:var(--red)"></div><span style="font-size:12px;font-weight:600;color:var(--text-primary)">Critical Operations</span></div>';
    html += '<div style="font-size:11px;color:var(--text-secondary);margin-left:18px">' + ds.criticals + ' events (' + critPct + '%) — Power OFF, Late Open, Early Close</div></div>';
    html += '<div><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><div style="width:10px;height:10px;border-radius:2px;background:var(--amber)"></div><span style="font-size:12px;font-weight:600;color:var(--text-primary)">Discipline &amp; Behavioural</span></div>';
    html += '<div style="font-size:11px;color:var(--text-secondary);margin-left:18px">' + ds.disciplines + ' events (' + discPct + '%) — Shutdown, Excess Load, Rogue, Response</div></div>';
    html += '</div></div>';
    return html;
}

// ── Behavioural Summary Card ──
function behavSummaryCard(title, metric, threshold, desc, inverted) {
    var good = FLEET.sites.filter(function (s) { return inverted ? s[metric] <= threshold : s[metric] >= threshold; }).length;
    var total = FLEET.sites.length;
    var pct = Math.round(good / total * 100);
    var color = pct >= 60 ? 'var(--accent)' : pct >= 40 ? 'var(--amber)' : 'var(--red)';
    var html = '<div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:16px">';
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">';
    html += '<div style="font-size:13px;font-weight:600">' + title + '</div>';
    html += '<div style="font-size:22px;font-weight:800;color:' + color + '">' + pct + '%</div>';
    html += '</div>';
    html += '<div style="font-size:10px;color:var(--text-tertiary);margin-bottom:8px;line-height:1.4">' + desc + '</div>';
    html += '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%;background:' + color + '"></div></div>';
    html += '<div style="font-size:10px;color:var(--text-secondary);margin-top:6px">' + good + ' of ' + total + ' sites within threshold</div>';
    html += '</div>';
    return html;
}
