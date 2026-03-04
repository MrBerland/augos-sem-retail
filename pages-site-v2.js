// ═══════════════════════════════════════════════
// SEM Retail V5 — Site Detail V2 (Enhanced)
// Adds: Discipline History, Cost Impact, Actions
// ═══════════════════════════════════════════════

var currentSiteV2Id = 1;

function showSiteV2(id) { currentSiteV2Id = id; showPage('siteV2'); }

function renderSiteV2Page() {
    var site = FLEET.sites.find(function (s) { return s.id === currentSiteV2Id; }) || FLEET.sites[0];
    var data = generateSiteData(site);
    var today = data.days[0];
    var disc = calcSiteDiscipline(site.id);

    var tradStart = parseInt(site.hours.split('–')[0]);
    var tradEnd = parseInt(site.hours.split('–')[1]);
    var totalKwh = today.reduce(function (a, v) { return a + v; }, 0);
    var tradKwh = today.reduce(function (a, v, i) { var hr = i / 2; return (hr >= tradStart && hr < tradEnd) ? a + v : a; }, 0);
    var ahKwh = totalKwh - tradKwh;
    var tradPct = Math.round(tradKwh / totalKwh * 100);

    // Tariff assumption: R2.15/kWh average
    var tariff = 2.15;
    var ahHours = 24 - (tradEnd - tradStart);
    var avgAhKwhPerHH = ahKwh / (ahHours * 2);
    var baselineAhKwh = site.ahI * ahHours * 2;
    var wasteKwhDay = Math.max(0, ahKwh - baselineAhKwh);
    var wasteCostMonth = wasteKwhDay * 30 * tariff;
    var potentialSavingsMonth = wasteCostMonth;

    // Grade helpers
    var colorFor = function (sc) { return sc >= 85 ? 'var(--green)' : sc >= 70 ? 'var(--accent)' : sc >= 55 ? 'var(--amber)' : 'var(--red)'; };
    var gradeFor = function (sc) { return sc >= 85 ? 'A' : sc >= 70 ? 'B' : sc >= 55 ? 'C' : sc < 40 ? 'F' : 'D'; };

    // 8-dimension scores (same as V1)
    var dims = [
        { name: 'Trading Intensity', icon: '⚡', score: Math.max(0, Math.round((1 - Math.abs(site.tradI - 29) / 29) * 100)), detail: site.tradI + ' kWh/HH' },
        { name: 'After-Hrs Intensity', icon: '🌙', score: Math.min(100, Math.round((1.2 / Math.max(site.ahI, 0.1)) * 100)), detail: site.ahI + ' kWh/HH' },
        { name: 'Trading Consistency', icon: '📊', score: Math.max(0, Math.round(100 - site.tradCV * 2)), detail: 'CV ' + site.tradCV + '%' },
        { name: 'After-Hrs Consistency', icon: '⏰', score: Math.max(0, Math.round(100 - site.ahCV * 1.5)), detail: 'CV ' + site.ahCV + '%' },
        { name: 'Start-Up Discipline', icon: '☀️', score: site.startUp, detail: site.startUp + '% on-time' },
        { name: 'Close-Down Discipline', icon: '🔒', score: site.closeDown, detail: site.closeDown + '% clean' },
        { name: 'Alert Volume', icon: '🔔', score: Math.max(0, Math.min(100, Math.round(100 - ((site.alerts - 4) / 4) * 50))), detail: site.alerts + '/month' },
        { name: 'Alert Response', icon: '💬', score: site.response, detail: site.response + '% responded' },
    ];
    var overall = Math.round(dims.reduce(function (a, d) { return a + d.score; }, 0) / dims.length);

    // Power profile bars
    var maxVal = Math.max.apply(null, today);
    var baselineVal = site.ahI;
    var profileBarsHtml = '';
    for (var i = 0; i < today.length; i++) {
        var v = today[i];
        var hr = i / 2;
        var isTrading = hr >= tradStart && hr < tradEnd;
        var overBaseline = !isTrading && v > baselineVal * 1.3;
        var barColor = overBaseline ? 'var(--red)' : isTrading ? 'var(--accent)' : 'var(--text-tertiary)';
        var barOpacity = overBaseline ? '0.8' : isTrading ? '0.85' : '0.25';
        var timeLabel = String(Math.floor(hr)).padStart(2, '0') + ':' + (i % 2 === 0 ? '00' : '30');
        profileBarsHtml += '<div class="profile-bar" style="height:' + ((v / maxVal) * 100) + '%;background:' + barColor + ';opacity:' + barOpacity + '"><div class="tip">' + timeLabel + ' · ' + v.toFixed(2) + ' kWh</div></div>';
    }
    var xLabelsHtml = '';
    for (var h = 0; h < 24; h++) { xLabelsHtml += '<span>' + String(h).padStart(2, '0') + '</span>'; }
    var baselinePct = (baselineVal / maxVal) * 100;

    // Project enrolment
    var enrolments = PROJECTS.filter(function (p) { return p.sites.some(function (ps) { return ps.siteId === site.id; }); });
    var profiles = classifySite(site);

    // 7-day thumbs
    var thumbsHtml = '';
    var thumbCount = 7;
    for (var t = 0; t < thumbCount; t++) {
        thumbsHtml += buildThumb(data.days[t], data.dayLabels[t], t, tradStart, tradEnd, site.ahI);
    }

    // Radar
    var radarSvg = buildRadarSVG(dims, overall);

    // Actionable recommendations
    var actions = buildActionableRecs(site, dims, disc, wasteCostMonth);

    // Build page
    var html = '';

    // ── SUB-NAV ──
    html += '<div class="sub-nav">';
    html += '<div class="sub-nav-item active" onclick="scrollToSec(\'sv2-kpis\',this)">Overview</div>';
    html += '<div class="sub-nav-item" onclick="scrollToSec(\'sv2-profile\',this)">Power Profile</div>';
    html += '<div class="sub-nav-item" onclick="scrollToSec(\'sv2-discipline\',this)">Discipline</div>';
    html += '<div class="sub-nav-item" onclick="scrollToSec(\'sv2-radar\',this)">Performance</div>';
    html += '<div class="sub-nav-item" onclick="scrollToSec(\'sv2-actions\',this)">Actions</div>';
    html += '</div>';

    // ── HEADER ──
    html += '<div class="page-header" id="sv2-kpis">';
    html += '<h1>' + site.name + ' <span style="font-weight:400;color:var(--text-secondary);font-size:16px">&middot; ' + site.area + ' m&sup2; &middot; ' + site.region + '</span></h1>';
    html += '<p>' + FLEET.org + ' &middot; Trading: ' + site.hours + ' (Mon&ndash;Sat) &middot; Closed Sun</p>';
    html += '</div>';

    // ── STATUS STRIP ──
    html += '<div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">';
    // Discipline status badge
    if (disc.isGreen) {
        html += '<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;background:rgba(34,197,94,0.12);color:var(--green);border:1px solid rgba(34,197,94,0.25)">&#127942; Green Week — Zero Triggers</span>';
    } else if (disc.isRepeatOffender) {
        var roMeta = TRIGGER_META[disc.repeatTrigger];
        html += '<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:20px;font-size:11px;font-weight:700;background:rgba(239,68,68,0.12);color:var(--red);border:1px solid rgba(239,68,68,0.25)">&#9888; Repeat Offender — ' + (roMeta ? roMeta.label : disc.repeatTrigger) + '</span>';
    }
    // Profile tags
    for (var pi = 0; pi < profiles.length; pi++) {
        var p = profiles[pi];
        html += '<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;background:' + p.color + '15;color:' + p.color + ';border:1px solid ' + p.color + '30">' + p.tag + '</span>';
    }
    // Project badges
    for (var ei = 0; ei < enrolments.length; ei++) {
        html += '<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;background:var(--blue-dim);color:var(--blue);border:1px solid var(--blue)30">&#128208; ' + enrolments[ei].name + '</span>';
    }
    html += '</div>';

    // ── TOP KPI ROW: Score Ring + Energy + Discipline + Cost ──
    html += '<div style="display:grid;grid-template-columns:160px 1fr 1fr 1fr 1fr;gap:14px;margin-bottom:20px" class="stagger">';

    // Score ring
    html += '<div class="kpi-card" style="display:flex;align-items:center;justify-content:center;padding:16px">';
    html += '<div style="text-align:center">';
    html += '<svg width="90" height="90" viewBox="0 0 90 90">';
    html += '<circle cx="45" cy="45" r="36" fill="none" stroke="var(--bg-input)" stroke-width="6"/>';
    html += '<circle cx="45" cy="45" r="36" fill="none" stroke="' + colorFor(site.score) + '" stroke-width="6" stroke-dasharray="' + (site.score * 2.26) + ' 226" stroke-linecap="round" transform="rotate(-90 45 45)" style="filter:drop-shadow(0 0 6px ' + colorFor(site.score) + ')"/>';
    html += '<text x="45" y="42" text-anchor="middle" fill="var(--text-primary)" font-size="22" font-weight="900">' + site.score + '</text>';
    html += '<text x="45" y="55" text-anchor="middle" fill="var(--text-tertiary)" font-size="8">Grade ' + site.grade + '</text>';
    html += '</svg>';
    html += '</div></div>';

    // Daily total + split
    html += '<div class="kpi-card">';
    html += '<div class="kpi-label">' + buildDoughnut(tradPct, 36) + ' Daily Total</div>';
    html += '<div class="kpi-value">' + totalKwh.toFixed(0) + '<span class="kpi-unit">kWh</span></div>';
    html += '<div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">Trading ' + tradPct + '% · After-hrs ' + (100 - tradPct) + '%</div>';
    html += '</div>';

    // EUI + trend
    html += '<div class="kpi-card">';
    html += '<div class="kpi-label">&#128208; EUI</div>';
    html += '<div class="kpi-value">' + site.eui + '<span class="kpi-unit">kWh/m&sup2;</span></div>';
    html += '<span class="kpi-trend ' + (site.trend < 0 ? 'up' : 'down') + '">' + (site.trend < 0 ? '&#8595;' : '&#8593;') + ' ' + Math.abs(site.trend) + '% vs LY</span>';
    html += '</div>';

    // Discipline summary
    var discColor = disc.responseRate >= 75 ? 'var(--green)' : disc.responseRate >= 50 ? 'var(--amber)' : 'var(--red)';
    html += '<div class="kpi-card">';
    html += '<div class="kpi-label">&#128276; Discipline (14d)</div>';
    html += '<div class="kpi-value" style="color:' + discColor + '">' + disc.total + '<span class="kpi-unit" style="font-size:11px"> triggers</span></div>';
    html += '<div style="display:flex;gap:12px;font-size:10px;margin-top:4px">';
    html += '<span style="color:var(--text-secondary)">Resp ' + disc.responseRate + '%</span>';
    html += '<span style="color:var(--text-secondary)">Action ' + disc.actionRate + '%</span>';
    if (disc.avgRecoveryMin) html += '<span style="color:var(--text-secondary)">Rec ' + disc.avgRecoveryMin + 'min</span>';
    html += '</div></div>';

    // Cost impact
    html += '<div class="kpi-card">';
    html += '<div class="kpi-label">&#128176; AH Waste Cost</div>';
    if (wasteCostMonth > 100) {
        html += '<div class="kpi-value" style="color:var(--red)">R' + Math.round(wasteCostMonth).toLocaleString() + '<span class="kpi-unit">/mo</span></div>';
        html += '<div style="font-size:10px;color:var(--green);font-weight:600;margin-top:4px">Saveable: R' + Math.round(potentialSavingsMonth).toLocaleString() + '/mo</div>';
    } else {
        html += '<div class="kpi-value" style="color:var(--green)">Minimal</div>';
        html += '<div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">AH load within baseline</div>';
    }
    html += '</div>';
    html += '</div>';

    // ── POWER PROFILE ──
    html += '<div class="card" id="sv2-profile">';
    html += '<div class="card-header"><div><div class="card-title">Power Profile</div><div class="card-subtitle">Today &middot; ' + site.hours + ' &middot; V&#8324; baseline dashed</div></div></div>';
    html += '<div class="card-body">';
    html += '<div class="chart-container"><div class="profile-chart">';
    html += '<div class="profile-y-axis"><span>' + maxVal.toFixed(1) + '</span><span>' + (maxVal * 0.75).toFixed(1) + '</span><span>' + (maxVal * 0.5).toFixed(1) + '</span><span>' + (maxVal * 0.25).toFixed(1) + '</span><span>0</span></div>';
    html += profileBarsHtml;
    html += '<div class="baseline-line" style="bottom:' + baselinePct + '%"><div class="baseline-label">V&#8324; ' + baselineVal.toFixed(1) + '</div></div>';
    html += '</div><div class="profile-x-axis">' + xLabelsHtml + '</div></div>';
    html += '<div class="chart-legend mt-8"><span><i class="dot" style="background:var(--accent)"></i> Trading</span><span><i class="dot" style="background:var(--text-tertiary);opacity:0.3"></i> After hours</span><span><i class="dot" style="background:var(--red)"></i> Over baseline</span><span><i style="background:none;border-top:2px dashed var(--indigo);height:0;width:14px;vertical-align:middle"></i> V&#8324;</span></div>';
    html += '</div></div>';

    // ── 7-DAY THUMBS ──
    html += '<div class="card mt-20">';
    html += '<div class="card-header"><div><div class="card-title">Previous 7 Days</div><div class="card-subtitle">Daily compliance at a glance</div></div></div>';
    html += '<div class="card-body"><div class="thumb-grid" style="grid-template-columns:repeat(7, 1fr)">' + thumbsHtml + '</div></div>';
    html += '</div>';

    // ── DISCIPLINE HISTORY ──
    html += '<div class="card mt-20" id="sv2-discipline">';
    html += '<div class="card-header"><div><div class="card-title">Discipline History</div><div class="card-subtitle">Trigger &rarr; Response &rarr; Action funnel for this site (14 days)</div></div></div>';
    html += '<div class="card-body" style="padding:20px">';

    if (disc.total === 0) {
        html += '<div style="text-align:center;padding:20px;color:var(--green);font-weight:600">&#10003; Zero triggers in this period. Excellent discipline.</div>';
    } else {
        // Mini funnel for this site
        html += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">';
        html += buildSiteFunnelKPI('Triggers', disc.total, '', disc.total <= 2 ? 'var(--green)' : disc.total <= 5 ? 'var(--amber)' : 'var(--red)');
        html += buildSiteFunnelKPI('Responded', disc.responded, disc.responseRate + '%', disc.responseRate >= 75 ? 'var(--green)' : disc.responseRate >= 50 ? 'var(--amber)' : 'var(--red)');
        html += buildSiteFunnelKPI('Actioned', disc.actioned, disc.actionRate + '%', disc.actionRate >= 60 ? 'var(--green)' : disc.actionRate > 0 ? 'var(--amber)' : 'var(--red)');
        html += buildSiteFunnelKPI('Avg Recovery', disc.avgRecoveryMin ? disc.avgRecoveryMin + 'min' : '—', '', disc.avgRecoveryMin && disc.avgRecoveryMin <= 30 ? 'var(--green)' : 'var(--amber)');
        html += '</div>';

        // Trigger type breakdown
        html += '<div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">';
        var trigKeys = Object.keys(disc.byTrigger);
        for (var ti = 0; ti < trigKeys.length; ti++) {
            var tk = trigKeys[ti];
            var tm = TRIGGER_META[tk];
            var tc = disc.byTrigger[tk];
            html += '<span style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:600;background:' + (tm ? tm.color : 'var(--amber)') + '12;color:' + (tm ? tm.color : 'var(--amber)') + ';border:1px solid ' + (tm ? tm.color : 'var(--amber)') + '25">' + (tm ? tm.icon : '') + ' ' + (tm ? tm.label : tk) + ' &times;' + tc + '</span>';
        }
        html += '</div>';

        // Recent messages table
        html += '<table class="data-table compact">';
        html += '<thead><tr><th>Trigger</th><th>When</th><th>Responded</th><th>Actioned</th><th>Recovery</th><th>kWh Change</th></tr></thead>';
        html += '<tbody>';
        for (var mi = 0; mi < disc.recentMessages.length; mi++) {
            var m = disc.recentMessages[mi];
            var meta = TRIGGER_META[m.trigger];
            var kwhDelta = (m.kwhBefore > 0) ? Math.round((1 - m.kwhAfter / m.kwhBefore) * 100) : null;
            html += '<tr>';
            html += '<td style="font-weight:600"><span style="margin-right:4px">' + (meta ? meta.icon : '') + '</span>' + (meta ? meta.label : m.trigger) + '</td>';
            html += '<td style="font-size:12px;color:var(--text-secondary)">' + m.sentDate + ' ' + m.sentTime + '</td>';
            if (m.responded) {
                html += '<td><span style="color:var(--accent)">&#10003; ' + m.responseTime + 'h</span></td>';
            } else {
                html += '<td><span style="color:var(--red)">&#10007; No</span></td>';
            }
            if (m.actioned) {
                html += '<td><span style="color:var(--green)">&#10003; Yes</span></td>';
            } else if (m.responded) {
                html += '<td><span style="color:var(--amber)">&#10007; Empty</span></td>';
            } else {
                html += '<td style="color:var(--text-tertiary)">&mdash;</td>';
            }
            html += '<td style="font-weight:600;color:' + (m.recoveryMin ? (m.recoveryMin <= 30 ? 'var(--green)' : 'var(--amber)') : 'var(--text-tertiary)') + '">' + (m.recoveryMin ? m.recoveryMin + 'min' : '&mdash;') + '</td>';
            if (kwhDelta !== null && kwhDelta > 0) {
                html += '<td style="color:' + (kwhDelta > 15 ? 'var(--green)' : 'var(--text-secondary)') + ';font-weight:' + (kwhDelta > 15 ? '700' : '400') + '">&#8595;' + kwhDelta + '%</td>';
            } else {
                html += '<td style="color:var(--text-tertiary)">&mdash;</td>';
            }
            html += '</tr>';
        }
        html += '</tbody></table>';
    }
    html += '</div></div>';

    // ── RADAR + VECTOR TABLE ──
    html += '<div class="card mt-20" id="sv2-radar">';
    html += '<div class="card-header"><div><div class="card-title">Performance Drivers Profile</div>';
    html += '<div class="card-subtitle">8 operational vectors &middot; Composite index: <strong style="color:' + colorFor(overall) + '">' + overall + ' (' + gradeFor(overall) + ')</strong></div></div></div>';
    html += '<div class="card-body" style="padding:24px 20px">';
    html += '<div class="radar-layout" style="align-items:center">';
    html += '<div class="radar-chart-wrap" style="position:relative;padding:10px">';
    html += radarSvg;
    html += '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%, -50%);text-align:center;pointer-events:none;background:var(--bg-card);border:1px solid var(--border);width:80px;height:80px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:var(--shadow-lg)">';
    html += '<div style="font-size:26px;font-weight:900;line-height:1;color:' + colorFor(overall) + ';letter-spacing:-1px">' + overall + '</div>';
    html += '<div style="font-size:8px;font-weight:700;letter-spacing:1px;color:var(--text-tertiary);margin-top:4px">INDEX</div>';
    html += '</div></div>';

    // Vector table
    html += '<div><table class="data-table" style="border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-sm)">';
    html += '<thead><tr style="background:var(--bg-input)"><th style="padding-left:16px;font-size:9px">Performance Vector</th><th style="font-size:9px">Observed</th><th style="font-size:9px">Status</th><th style="text-align:right;font-size:9px">Score</th><th style="width:70px;padding-right:16px"></th></tr></thead>';
    html += '<tbody>';
    for (var di = 0; di < dims.length; di++) {
        var d = dims[di];
        var isCrit = d.score < 60;
        var st = d.score >= 80 ? 'On Target' : d.score >= 60 ? 'Monitor' : 'Critical';
        var dotColor = d.score >= 80 ? 'var(--green)' : d.score >= 60 ? 'var(--amber)' : 'var(--red)';
        var bgStyle = isCrit ? 'background:var(--red-dim)' : '';
        html += '<tr style="' + bgStyle + ';border-bottom:1px solid var(--border)">';
        html += '<td style="padding-left:16px;padding-top:10px;padding-bottom:10px;font-weight:600;display:flex;align-items:center;gap:12px;border-bottom:none">';
        html += '<span style="font-size:16px">' + d.icon + '</span><span style="color:var(--text-primary)">' + d.name + '</span></td>';
        html += '<td style="color:var(--text-secondary);font-size:12px;font-weight:500;white-space:nowrap;border-bottom:none">' + d.detail + '</td>';
        html += '<td style="border-bottom:none"><span style="display:inline-flex;align-items:center;gap:6px;font-size:9px;font-weight:700;color:' + dotColor + ';text-transform:uppercase;letter-spacing:0.5px;padding:4px 8px;background:' + dotColor + '15;border-radius:4px"><i style="width:5px;height:5px;border-radius:50%;background:currentColor"></i>' + st + '</span></td>';
        html += '<td style="text-align:right;font-weight:800;font-size:16px;color:' + dotColor + ';letter-spacing:-0.5px;border-bottom:none">' + d.score + '</td>';
        html += '<td style="padding-right:16px;border-bottom:none"><div class="score-bar" style="height:4px"><div class="fill" style="width:' + d.score + '%;background:' + dotColor + ';box-shadow:0 0 8px ' + dotColor + '"></div></div></td>';
        html += '</tr>';
    }
    html += '</tbody></table></div></div>';
    html += '<div class="chart-legend mt-16" style="padding-top:16px;border-top:1px solid var(--border)"><span><i class="dot" style="background:var(--accent)"></i> This Site</span><span><i class="dot" style="background:var(--text-tertiary);opacity:0.4"></i> Fleet Avg</span></div>';
    html += '</div></div>';

    // ── ACTIONABLE RECOMMENDATIONS ──
    html += '<div class="card mt-20" id="sv2-actions">';
    html += '<div class="card-header"><div><div class="card-title">Recommended Actions</div>';
    html += '<div class="card-subtitle">Prioritised by estimated impact — what to fix first</div></div></div>';
    html += '<div class="card-body" style="padding:16px">' + actions + '</div>';
    html += '</div>';

    // ── PROJECT ENROLMENT ──
    if (enrolments.length > 0) {
        html += '<div class="card mt-20">';
        html += '<div class="card-header"><div><div class="card-title">Project Enrolment</div><div class="card-subtitle">Active M&amp;V programmes for this site</div></div></div>';
        html += '<div class="card-body" style="padding:0"><table class="data-table compact">';
        html += '<thead><tr><th>Project</th><th>Type</th><th>IPMVP</th><th>Status</th><th>Estimated</th><th>Actual Avoided</th><th>Achievement</th><th>Verdict</th></tr></thead>';
        html += '<tbody>';
        for (var ej = 0; ej < enrolments.length; ej++) {
            var proj = enrolments[ej];
            var ps = proj.sites.find(function (x) { return x.siteId === site.id; });
            var est = siteEstTotal(ps);
            var avoided = siteAvoided(ps);
            var achv = siteAchievement(ps);
            var verd = siteVerdict(ps);
            var sm = STATUS_META[proj.status];
            html += '<tr>';
            html += '<td class="site-name">' + proj.name + '</td>';
            html += '<td style="font-size:12px;color:var(--text-secondary)">' + proj.type + '</td>';
            html += '<td style="font-size:11px;color:var(--text-tertiary)">' + proj.ipmvpOption + '</td>';
            html += '<td><span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:' + sm.color + '">' + sm.icon + ' ' + sm.label + '</span></td>';
            html += '<td>' + (est / 1000).toFixed(1) + ' MWh</td>';
            html += '<td style="color:var(--green);font-weight:600">' + (avoided > 0 ? (avoided / 1000).toFixed(1) + ' MWh' : '&mdash;') + '</td>';
            html += '<td style="color:' + (achv >= 90 ? 'var(--green)' : achv > 0 ? 'var(--amber)' : 'var(--text-tertiary)') + ';font-weight:600">' + (achv > 0 ? achv + '%' : '&mdash;') + '</td>';
            html += '<td><span style="color:' + verd.color + ';font-weight:600">' + verd.icon + ' ' + verd.label + '</span></td>';
            html += '</tr>';
        }
        html += '</tbody></table></div></div>';
    }

    // ── ALERTS ──
    var siteAlerts = ALERTS.filter(function (a) { return a.site === site.name; });
    html += '<div class="card mt-20">';
    html += '<div class="card-header"><div><div class="card-title">Recent Alerts</div><div class="card-subtitle">' + site.alerts + ' alerts &middot; ' + site.response + '% response rate</div></div></div>';
    html += '<div class="card-body">';
    if (siteAlerts.length > 0) {
        for (var ai = 0; ai < siteAlerts.length; ai++) {
            var a = siteAlerts[ai];
            html += '<div class="alert-item"><div class="alert-dot ' + a.severity + '"></div><div class="alert-body">';
            html += '<div class="alert-title">' + a.type + '</div>';
            html += '<div class="alert-desc">' + a.desc + '</div>';
            html += '<div class="alert-meta"><span>' + a.date + ' &middot; ' + a.time + '</span><span class="alert-badge ' + a.status + '">' + a.status + '</span>';
            if (a.response) html += '<span>' + a.response + '</span>';
            html += '</div></div></div>';
        }
    } else {
        html += '<div class="narrative">No alerts for this site in the current period. &#9989;</div>';
    }
    html += '</div></div>';

    document.getElementById('page-siteV2').innerHTML = html;
}

// ── Mini Funnel KPI ──
function buildSiteFunnelKPI(label, value, sub, color) {
    var h = '<div style="text-align:center;padding:12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px">';
    h += '<div style="font-size:10px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">' + label + '</div>';
    h += '<div style="font-size:24px;font-weight:800;color:' + color + ';line-height:1">' + value + '</div>';
    if (sub) h += '<div style="font-size:11px;color:' + color + ';opacity:0.7;margin-top:4px">' + sub + '</div>';
    h += '</div>';
    return h;
}

// ── Actionable Recommendations ──
function buildActionableRecs(site, dims, disc, wasteCost) {
    var recs = [];

    // Shutdown discipline
    if (site.closeDown < 80) {
        recs.push({
            priority: 'high',
            icon: '&#128274;',
            title: 'Fix shutdown procedure',
            desc: 'Close-down discipline at ' + site.closeDown + '% (target: 85%). ' + site.ahPct + '% of total consumption is after-hours. Ensure HVAC, lighting, and non-essential loads are switched off at close.',
            impact: wasteCost > 0 ? 'est. R' + Math.round(wasteCost * 0.6).toLocaleString() + '/mo savings' : 'Reduce after-hours waste'
        });
    }

    // Alert response
    if (site.response < 60) {
        recs.push({
            priority: 'high',
            icon: '&#128172;',
            title: 'Improve alert response rate',
            desc: 'Response rate at ' + site.response + '% — well below the 75% SLA. ' + disc.total + ' triggers fired in 14d with only ' + disc.responded + ' acknowledged. Escalation is automatic.',
            impact: 'Prevent auto-escalation to management'
        });
    }

    // Start-up discipline
    if (site.startUp < 80) {
        recs.push({
            priority: 'medium',
            icon: '&#9728;',
            title: 'Address late store opening',
            desc: 'Start-up discipline at ' + site.startUp + '%. Trading load is not reaching expected levels within 30 minutes of scheduled open (' + site.hours.split('–')[0] + ').',
            impact: 'Reduce lost trading capacity'
        });
    }

    // Weekend rogue load
    if (disc.byTrigger['weekend-rogue']) {
        recs.push({
            priority: 'medium',
            icon: '&#128197;',
            title: 'Investigate weekend rogue load',
            desc: disc.byTrigger['weekend-rogue'] + ' weekend rogue load event(s) detected. The store is closed but consumption exceeds weekday after-hours baseline by > 30%.',
            impact: 'Eliminate unnecessary weekend energy'
        });
    }

    // High EUI
    if (site.eui >= 7) {
        recs.push({
            priority: 'medium',
            icon: '&#128200;',
            title: 'Reduce energy use intensity',
            desc: 'EUI at ' + site.eui + ' kWh/m² — above the 6.0 benchmark. Consider HVAC scheduling review, insulation audit, or equipment replacement.',
            impact: 'Lower baseline consumption'
        });
    }

    // Trading variability
    if (site.tradCV >= 20) {
        recs.push({
            priority: 'low',
            icon: '&#128202;',
            title: 'Stabilise trading-period consumption',
            desc: 'Trading variability CV at ' + site.tradCV + '% (target: < 15%). Inconsistent daily profiles suggest ad-hoc equipment usage or unreliable scheduling.',
            impact: 'Improve predictability'
        });
    }

    // If compliant
    if (recs.length === 0) {
        return '<div style="text-align:center;padding:24px;color:var(--green);font-weight:600;font-size:14px">&#10003; No critical actions required. This site is performing well across all vectors.</div>';
    }

    var html = '<div style="display:flex;flex-direction:column;gap:12px">';
    for (var ri = 0; ri < recs.length; ri++) {
        var r = recs[ri];
        var prColor = r.priority === 'high' ? 'var(--red)' : r.priority === 'medium' ? 'var(--amber)' : 'var(--text-secondary)';
        var prLabel = r.priority === 'high' ? 'HIGH' : r.priority === 'medium' ? 'MEDIUM' : 'LOW';
        html += '<div style="display:flex;gap:14px;padding:14px 16px;background:var(--bg-elevated);border:1px solid var(--border);border-left:4px solid ' + prColor + ';border-radius:8px">';
        html += '<div style="font-size:20px;flex-shrink:0;margin-top:2px">' + r.icon + '</div>';
        html += '<div style="flex:1">';
        html += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">';
        html += '<span style="font-size:13px;font-weight:700;color:var(--text-primary)">' + r.title + '</span>';
        html += '<span style="font-size:8px;font-weight:700;padding:2px 6px;border-radius:3px;background:' + prColor + '15;color:' + prColor + ';letter-spacing:0.5px">' + prLabel + '</span>';
        html += '</div>';
        html += '<div style="font-size:11px;color:var(--text-secondary);line-height:1.5;margin-bottom:6px">' + r.desc + '</div>';
        html += '<div style="font-size:10px;font-weight:600;color:var(--green)">&#8594; ' + r.impact + '</div>';
        html += '</div></div>';
    }
    html += '</div>';
    return html;
}
