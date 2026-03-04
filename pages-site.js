// ═══════════════════════════════════════════════
// SEM Retail V5 — Site Detail (Merged)
// V3's radar + sparklines + bar profile + insight
// V4's project enrolment + profiles
// ═══════════════════════════════════════════════

let currentSiteId = 1;
let thumbExpanded = false;
let selectedDays = new Set([0]);
const _siteDataCache = {}; // memoize generated profiles so charts don't re-randomise on nav

// Dismiss alert popovers when clicking outside
document.addEventListener('click', () => {
    document.querySelectorAll('.alert-popover.visible').forEach(p => p.classList.remove('visible'));
});

function showSite(id) { currentSiteId = id; selectedDays = new Set([0]); showPage('site'); }

function toggleDaySelect(idx) {
    if (selectedDays.has(idx)) {
        selectedDays.delete(idx);
        if (selectedDays.size === 0) selectedDays.add(0); // Ensure at least 1 day selected
    } else {
        selectedDays.add(idx);
    }
    renderSitePage();
}

function renderSitePage() {
    const site = FLEET.sites.find(s => s.id === currentSiteId) || FLEET.sites[0];
    if (!_siteDataCache[site.id]) _siteDataCache[site.id] = generateSiteData(site);
    const data = _siteDataCache[site.id];

    const selectedDaysArr = Array.from(selectedDays).sort((a, b) => a - b);
    const primaryDayIdx = selectedDaysArr[0]; // Reference for KPIs is always the primary/most-recent selected
    const today = data.days[primaryDayIdx];

    const gradeFor = sc => sc >= 85 ? 'A' : sc >= 70 ? 'B' : sc >= 55 ? 'C' : sc < 40 ? 'F' : 'D';
    const colorFor = sc => sc >= 85 ? 'var(--green)' : sc >= 70 ? 'var(--accent)' : sc >= 55 ? 'var(--amber)' : 'var(--red)';

    const hoursNorm = (site.hours || '08:00-17:00').replace('–', '-');
    const tradStart = parseInt(hoursNorm.split('-')[0]);
    const tradEnd = parseInt(hoursNorm.split('-')[1]);
    const totalKwh = today.reduce((a, v) => a + v, 0);
    const tradKwh = today.reduce((a, v, i) => { const hr = i / 2; return (hr >= tradStart && hr < tradEnd) ? a + v : a; }, 0);
    const ahKwh = totalKwh - tradKwh;
    const tradPct = Math.round(tradKwh / totalKwh * 100);

    // 8-dimension scores
    const dims = [
        { name: 'Trading Intensity', icon: ICONS.trading, score: Math.max(0, Math.round((1 - Math.abs(site.tradI - 29) / 29) * 100)), detail: `${site.tradI} kWh/HH` },
        { name: 'After-Hrs Intensity', icon: ICONS.afterHours, score: Math.min(100, Math.round((1.2 / Math.max(site.ahI, 0.1)) * 100)), detail: `${site.ahI} kWh/HH` },
        { name: 'Trading Consistency', icon: ICONS.trading, score: Math.max(0, Math.round(100 - site.tradCV * 2)), detail: `CV ${site.tradCV}%` },
        { name: 'After-Hrs Consistency', icon: ICONS.afterHours, score: Math.max(0, Math.round(100 - site.ahCV * 1.5)), detail: `CV ${site.ahCV}%` },
        { name: 'Start-Up Discipline', icon: ICONS.trading, score: site.startUp, detail: `${site.startUp}% on-time` },
        { name: 'Close-Down Discipline', icon: ICONS.afterHours, score: site.closeDown, detail: `${site.closeDown}% clean` },
        { name: 'Alert Volume', icon: ICONS.system, score: Math.max(0, Math.min(100, Math.round(100 - ((site.alerts - 4) / 4) * 50))), detail: `${site.alerts}/month` },
        { name: 'Alert Response', icon: ICONS.system, score: site.response, detail: `${site.response}% responded` },
    ];
    const overall = Math.round(dims.reduce((a, d) => a + d.score, 0) / dims.length);

    // Profile bars with multi-select comparison logic
    const maxVal = Math.max(...selectedDaysArr.flatMap(idx => data.days[idx]));
    const baselineVal = site.ahI;
    const compColors = ['var(--blue)', 'var(--purple)', 'var(--cyan)', 'var(--amber)', 'var(--indigo)'];

    // Map site alerts to half-hour index slots for the chart
    const siteAlerts = ALERTS.filter(a => a.site === site.name);
    const alertsByHH = {};
    siteAlerts.forEach(a => {
        const parts = a.time.split(':');
        const hh = parseInt(parts[0]);
        const mm = parseInt(parts[1]);
        const idx = hh * 2 + (mm >= 30 ? 1 : 0);
        if (!alertsByHH[idx]) alertsByHH[idx] = [];
        alertsByHH[idx].push(a);
    });

    // ── Primary day bars (clean, no comparison marks inside bars) ──
    const profileBars = today.map((v, i) => {
        const hr = i / 2;
        const isTrading = hr >= tradStart && hr < tradEnd;
        const overBaseline = !isTrading && v > baselineVal * 1.3;
        const color = overBaseline ? 'var(--red)' : isTrading ? 'var(--accent)' : 'var(--text-tertiary)';
        const opacity = overBaseline ? '0.9' : isTrading ? '0.85' : '0.22';

        // Tooltip shows all selected days at this slot
        const tipRows = selectedDaysArr.map((dayIdx, j) => {
            const dayLabel = dayIdx === 0 ? 'Today' : data.dayLabels[dayIdx];
            const dotColor = j === 0 ? color : compColors[(j - 1) % compColors.length];
            const dotStyle = j === 0
                ? `display:inline-block;width:7px;height:7px;border-radius:50%;background:${dotColor};margin-right:5px;vertical-align:middle`
                : `display:inline-block;width:10px;height:3px;border-radius:2px;background:${dotColor};margin-right:5px;vertical-align:middle`;
            return `<div style="display:flex;align-items:center;padding:2px 0">
                <span style="${dotStyle}"></span>
                <span style="flex:1;color:var(--text-secondary)">${dayLabel}</span>
                <strong style="margin-left:8px">${data.days[dayIdx][i].toFixed(2)} kWh</strong>
            </div>`;
        }).join('');

        return `<div class="profile-bar" style="height:${(v / maxVal) * 100}%;background:${color};opacity:${opacity}">
            <div class="tip" style="text-align:left;min-width:160px;padding:10px;line-height:1.6">
                <div style="font-weight:700;font-size:11px;margin-bottom:6px;border-bottom:1px solid var(--border);padding-bottom:5px;color:var(--text-primary)">${String(Math.floor(hr)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}</div>
                ${tipRows}
            </div>
        </div>`;
    }).join('');

    // ── SVG polylines for comparison days ──
    const chartW = 48; // 48 HH slots, each treated as 1 unit wide
    const compSVGLines = selectedDaysArr.slice(1).map((dayIdx, j) => {
        const col = compColors[j % compColors.length];
        const pts = data.days[dayIdx].map((v, i) => {
            const x = ((i + 0.5) / 48) * 100;
            const y = 100 - (v / maxVal) * 100;
            return `${x.toFixed(2)},${y.toFixed(2)}`;
        }).join(' ');
        const label = dayIdx === 0 ? 'Today' : data.dayLabels[dayIdx];
        return `<polyline
            points="${pts}"
            fill="none"
            stroke="${col}"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
            opacity="0.85"
            data-label="${label}"/>`;
    }).join('');

    const compSVGOverlay = selectedDaysArr.length > 1
        ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none"
                style="position:absolute;top:0;left:40px;right:0;bottom:0;width:calc(100% - 40px);height:100%;pointer-events:none;z-index:5">
            ${compSVGLines}
           </svg>`
        : '';

    // ── Alert marker pins — icon only, no vertical line ──
    const alertPinOverlays = Object.entries(alertsByHH).map(([hhIdx, alerts]) => {
        const leftPct = ((parseInt(hhIdx) + 0.5) / 48) * 100;
        const pinColor = alerts.some(a => a.severity === 'critical') ? 'var(--red)' : alerts.some(a => a.severity === 'warning') ? 'var(--amber)' : 'var(--blue)';
        const pinBg = alerts.some(a => a.severity === 'critical') ? 'var(--red-dim)' : alerts.some(a => a.severity === 'warning') ? 'var(--amber-dim)' : 'var(--blue-dim)';

        // Message-style card for each alert
        const msgCards = alerts.map(a => {
            const statusColors = { pending: 'var(--amber)', escalated: 'var(--red)', acknowledged: 'var(--blue)', responded: 'var(--green)' };
            const sCol = statusColors[a.status] || 'var(--text-tertiary)';
            const sevIcon = a.severity === 'critical' ? '🔴' : a.severity === 'warning' ? '🟡' : '🔵';
            return `<div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius-md);padding:10px 12px;margin-bottom:8px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                    <span style="font-weight:700;font-size:12px;color:var(--text-primary)">${a.type}</span>
                    <span style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;padding:2px 7px;border-radius:var(--radius-full);background:${sCol}20;color:${sCol}">${a.status}</span>
                </div>
                <div style="font-size:11px;color:var(--text-secondary);line-height:1.6;margin-bottom:8px">${a.desc}</div>
                ${a.response ? `<div style="background:var(--accent-dim);border-left:3px solid var(--accent);border-radius:0 var(--radius-sm) var(--radius-sm) 0;padding:6px 10px;font-size:11px;color:var(--accent);margin-bottom:6px">↳ ${a.response}</div>` : ''}
                <div style="display:flex;align-items:center;gap:6px;font-size:10px;color:var(--text-tertiary)">
                    <span>${a.date} · ${a.time}</span>
                </div>
            </div>`;
        }).join('');

        const hr = parseInt(hhIdx) / 2;
        const timeStr = `${String(Math.floor(hr)).padStart(2, '0')}:${parseInt(hhIdx) % 2 === 0 ? '00' : '30'}`;
        const isRightSide = leftPct > 70;

        return `<div style="position:absolute;top:6px;left:calc(40px + ${leftPct.toFixed(1)}% * (100% - 40px) / 100);transform:translateX(-50%);z-index:20;cursor:pointer"
                     onclick="event.stopPropagation();this.querySelector('.alert-popover').classList.toggle('visible')">
            <div style="width:16px;height:16px;border-radius:50%;background:${pinColor};border:2px solid var(--bg-base);display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px ${pinColor}55;font-size:8px;font-weight:900;color:white;transition:transform 0.15s"
                 onmouseenter="this.style.transform='scale(1.25)'" onmouseleave="this.style.transform='scale(1)'">${alerts.length > 1 ? alerts.length : '!'}</div>
            <div class="alert-popover" style="position:absolute;top:24px;${isRightSide ? 'right:0' : 'left:0'};min-width:260px;max-width:300px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:12px;box-shadow:var(--shadow-lg);z-index:100">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
                    <div style="width:8px;height:8px;border-radius:50%;background:${pinColor}"></div>
                    <span style="font-size:11px;font-weight:700;color:var(--text-primary)">Alert at ${timeStr}</span>
                    <span style="font-size:10px;color:var(--text-tertiary);margin-left:auto">${alerts.length} alert${alerts.length > 1 ? 's' : ''}</span>
                </div>
                ${msgCards}
            </div>
        </div>`;
    }).join('');

    const xLabels = Array.from({ length: 24 }, (_, i) => `<span>${String(i).padStart(2, '0')}</span>`).join('');
    const baselinePct = (baselineVal / maxVal) * 100;

    // Comparison legend chips
    const compLegendChips = selectedDaysArr.slice(1).map((dayIdx, j) => {
        const col = compColors[j % compColors.length];
        const label = dayIdx === 0 ? 'Today' : data.dayLabels[dayIdx];
        return `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--text-secondary)">
            <span style="display:inline-block;width:18px;height:2px;border-radius:2px;background:${col}"></span>${label}
        </span>`;
    }).join('');

    // 7-day thumbs
    const displayCount = thumbExpanded ? 28 : 7;
    const thumbs = data.days.slice(0, displayCount).map((day, idx) => buildThumb(day, data.dayLabels[idx], idx, tradStart, tradEnd, site.ahI, selectedDays.has(idx))).join('');

    // Radar
    const radarSvg = buildRadarSVG(dims, overall);

    // Project enrolment (V4)
    const enrolments = PROJECTS.filter(p => p.sites.some(ps => ps.siteId === site.id));
    const profiles = classifySite(site);

    document.getElementById('page-site').innerHTML = `
        <div class="sub-nav">
            <div class="sub-nav-item active" onclick="scrollToSec('sec-kpis',this)">KPIs</div>
            <div class="sub-nav-item" onclick="scrollToSec('sec-profile',this)">Power Profile</div>
            <div class="sub-nav-item" onclick="scrollToSec('sec-28d',this)">28-Day</div>
            <div class="sub-nav-item" onclick="scrollToSec('sec-radar',this)">Performance</div>
            <div class="sub-nav-item" onclick="scrollToSec('sec-alerts',this)">Alerts</div>
        </div>

        <div class="page-header" id="sec-kpis">
            <h1>${site.name} <span style="font-weight:400;color:var(--text-secondary);font-size:16px">· ${site.area} m² · ${site.region}</span></h1>
            <p>${FLEET.org} · Trading: ${site.hours} (Mon–Sat) · Closed Sun</p>
        </div>

        <!-- Site Profiles + Project Enrolment (V4 features) -->
        <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap">
            ${profiles.map(p => `<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;background:${p.color}15;color:${p.color};border:1px solid ${p.color}30">${p.tag}</span>`).join('')}
            ${enrolments.length > 0 ? enrolments.map(proj => `<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:600;background:var(--blue-dim);color:var(--blue);border:1px solid var(--blue)30">📐 ${proj.name}</span>`).join('') : ''}
        </div>

        <!-- TOP TILES: Doughnut + KPIs -->
        <div style="display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:14px;margin-bottom:20px" class="stagger">
            <div class="kpi-card" style="padding:16px 20px">
                <div class="doughnut-wrap">
                    ${buildDoughnut(tradPct, 50)}
                    <div class="doughnut-info">
                        <div style="font-size:10px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Daily Total</div>
                        <div class="doughnut-value">${totalKwh.toFixed(0)}<span class="kpi-unit" style="font-size:13px"> kWh</span></div>
                        <div class="doughnut-breakdown">
                            <span><span class="dot" style="background:var(--accent)"></span>Trading ${tradPct}%</span>
                            <span><span class="dot" style="background:var(--red)"></span>AH ${100 - tradPct}%</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">📐 EUI</div>
                <div class="kpi-value">${site.eui}<span class="kpi-unit">kWh/m²</span></div>
                <span class="kpi-trend ${site.trend < 0 ? 'up' : 'down'}">${site.trend < 0 ? '↓' : '↑'} ${Math.abs(site.trend)}% vs LY</span>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Close-Down</div>
                <div class="kpi-value" style="color:${colorFor(site.closeDown)}">${site.closeDown}%</div>
                <div class="score-bar mt-8"><div class="fill ${site.closeDown >= 85 ? 'green' : site.closeDown >= 70 ? 'accent' : 'red'}" style="width:${site.closeDown}%"></div></div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Start-Up</div>
                <div class="kpi-value" style="color:${colorFor(site.startUp)}">${site.startUp}%</div>
                <div class="score-bar mt-8"><div class="fill ${site.startUp >= 85 ? 'green' : site.startUp >= 70 ? 'accent' : 'amber'}" style="width:${site.startUp}%"></div></div>
            </div>
        </div>

        <!-- Power Profile -->
        <div class="card" id="sec-profile">
            <div class="card-header">
                <div>
                    <div class="card-title">Power Profile</div>
                    <div class="card-subtitle">${selectedDaysArr.length === 1 ? 'Today' : `Comparing ${selectedDaysArr.length} days`} · ${site.hours} · V₄ baseline dashed</div>
                </div>
            </div>
            <div class="card-body">
                <div class="chart-container">
                    <div class="profile-chart" style="position:relative">
                        <div class="profile-y-axis"><span>${maxVal.toFixed(1)}</span><span>${(maxVal * 0.75).toFixed(1)}</span><span>${(maxVal * 0.5).toFixed(1)}</span><span>${(maxVal * 0.25).toFixed(1)}</span><span>0</span></div>
                        ${profileBars}
                        ${compSVGOverlay}
                        <div class="baseline-line" style="bottom:${baselinePct}%"><div class="baseline-label">V₄ ${baselineVal.toFixed(1)}</div></div>
                        ${alertPinOverlays}
                    </div>
                    <div class="profile-x-axis">${xLabels}</div>
                </div>
                <div class="chart-legend mt-8" style="flex-wrap:wrap;row-gap:6px">
                    <span><i class="dot" style="background:var(--accent)"></i> Trading</span>
                    <span><i class="dot" style="background:var(--text-tertiary);opacity:0.3"></i> After hours</span>
                    <span><i class="dot" style="background:var(--red)"></i> Over baseline</span>
                    <span><i style="background:none;border-top:2px dashed var(--indigo);height:0;width:14px;vertical-align:middle;display:inline-block"></i> V₄</span>
                    ${compLegendChips}
                    ${siteAlerts.length > 0 ? `<span><span style="display:inline-flex;width:10px;height:10px;border-radius:50%;background:var(--red);border:2px solid var(--bg-base);vertical-align:middle;margin-right:3px"></span> Alert</span>` : ''}
                </div>
            </div>
        </div>


        <!-- 7/28-Day Thumbnails -->
        <div class="card mt-20" id="sec-28d">
            <div class="card-header">
                <div>
                    <div class="card-title">Previous ${thumbExpanded ? '28' : '7'} Days</div>
                    <div class="card-subtitle">Click to select/multi-select comparison days</div>
                </div>
                <div class="thumb-actions">
                    <div style="display:flex;gap:4px;border-right:1px solid var(--border);padding-right:12px;margin-right:6px">
                        <button class="thumb-btn thumb-btn-filter active" id="filter-all" onclick="filterThumbs('all')">All</button>
                        <button class="thumb-btn thumb-btn-filter" id="filter-compliant" onclick="filterThumbs('compliant')">Compliant</button>
                        <button class="thumb-btn thumb-btn-filter" id="filter-non-compliant" onclick="filterThumbs('non-compliant')">Action</button>
                    </div>
                    <button class="thumb-btn" onclick="toggleThumbExpand()" id="expandBtn">${thumbExpanded ? 'Show 7 Days' : 'Show All 28'}</button>
                </div>
            </div>
            <div class="card-body">
                <div class="thumb-grid" style="grid-template-columns:repeat(7, 1fr)">${thumbs}</div>
            </div>
        </div>

        <!-- 8-Dimension Radar + Vector Table -->
        <div class="card mt-20" id="sec-radar">
            <div class="card-header">
                <div><div class="card-title">Performance Drivers Profile</div>
                <div class="card-subtitle">8 operational vectors · Standard thematic order</div></div>
            </div>
            <div class="card-body" style="padding:24px 20px">
                <div class="radar-layout" style="align-items:center">
                    <div class="radar-chart-wrap" style="position:relative;padding:10px">
                        ${radarSvg}
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%, -50%);text-align:center;pointer-events:none;background:var(--bg-card);border:1px solid var(--border);width:80px;height:80px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:var(--shadow-lg)">
                            <div style="font-size:26px;font-weight:900;line-height:1;color:${colorFor(overall)};letter-spacing:-1px">${overall}</div>
                            <div style="font-size:8px;font-weight:700;letter-spacing:1px;color:var(--text-tertiary);margin-top:4px">INDEX</div>
                        </div>
                    </div>
                    <div>
                        <table class="data-table" style="border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-sm)">
                            <thead><tr style="background:var(--bg-input)">
                                <th style="padding-left:16px;font-size:9px">Performance Vector</th>
                                <th style="font-size:9px">Observed Value</th>
                                <th style="font-size:9px">Status</th>
                                <th style="text-align:right;font-size:9px">Score</th>
                                <th style="width:70px;padding-right:16px"></th>
                            </tr></thead>
                            <tbody>
                                ${dims.map((d, i) => {
        const isCrit = d.score < 60;
        const st = d.score >= 80 ? 'On Target' : d.score >= 60 ? 'Monitor' : 'Action';
        const dotColor = d.score >= 80 ? 'var(--green)' : d.score >= 60 ? 'var(--amber)' : 'var(--red)';
        const bgStyle = isCrit ? 'background:var(--red-dim)' : '';
        return `<tr style="${bgStyle};border-bottom:1px solid var(--border)">
                                        <td style="padding-left:16px;padding-top:10px;padding-bottom:10px;font-weight:600;display:flex;align-items:center;gap:12px;border-bottom:none">
                                            <span style="font-size:16px;display:flex">${d.icon}</span>
                                            <span style="color:var(--text-primary)">${d.name}</span>
                                        </td>
                                        <td style="color:var(--text-secondary);font-size:12px;font-weight:500;white-space:nowrap;border-bottom:none">${d.detail}</td>
                                        <td style="border-bottom:none">
                                            <span style="display:inline-flex;align-items:center;gap:6px;font-size:9px;font-weight:700;color:${dotColor};text-transform:uppercase;letter-spacing:0.5px;padding:4px 8px;background:${dotColor}15;border-radius:4px">
                                                <i style="width:5px;height:5px;border-radius:50%;background:currentColor"></i>${st}
                                            </span>
                                        </td>
                                        <td style="text-align:right;font-weight:800;font-size:16px;color:${dotColor};letter-spacing:-0.5px;border-bottom:none">${d.score}</td>
                                        <td style="padding-right:16px;border-bottom:none">
                                            <div class="score-bar" style="height:4px"><div class="fill" style="width:${d.score}%;background:${dotColor};box-shadow:0 0 8px ${dotColor}"></div></div>
                                        </td>
                                    </tr>`}).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="chart-legend mt-16" style="padding-top:16px;border-top:1px solid var(--border)">
                    <span><i class="dot" style="background:var(--accent)"></i> This Site</span>
                    <span><i class="dot" style="background:var(--text-tertiary);opacity:0.4"></i> Fleet Avg</span>
                </div>
            </div>
        </div>

        <!-- Behavioural Insight -->
        <div class="narrative mt-20">
            <strong>Insight:</strong> ${selectedDaysArr.length === 1 ? 'Today\'s' : 'The primary selected day\'s'} after-hours consumption averaged <strong>${(ahKwh / (48 - (tradEnd - tradStart) * 2)).toFixed(1)} kWh/HH</strong>
            ${ahKwh / (48 - (tradEnd - tradStart) * 2) <= baselineVal * 1.3 ? '(within baseline)' : `<span style="color:var(--red)">(${((ahKwh / (48 - (tradEnd - tradStart) * 2)) / baselineVal * 100 - 100).toFixed(0)}% above baseline)</span>`}.
            Close-down discipline is ${site.closeDown >= 90 ? 'good' : 'weak'} at ${site.closeDown}%.
            Trading intensity is ${site.tradI} kWh/HH (CV ${site.tradCV}% — Grade ${gradeFor(Math.max(0, Math.round(100 - site.tradCV * 2)))}).
        </div>

        <!-- M&V Enrolment (V4) -->
        ${enrolments.length > 0 ? `
        <div class="card mt-20">
            <div class="card-header"><div><div class="card-title">Project Enrolment</div><div class="card-subtitle">Active M&V programmes for this site</div></div></div>
            <div class="card-body" style="padding:0">
                <table class="data-table compact">
                    <thead><tr><th>Project</th><th>Type</th><th>IPMVP</th><th>Status</th><th>Estimated</th><th>Actual Avoided</th><th>Achievement</th><th>Verdict</th></tr></thead>
                    <tbody>${enrolments.map(proj => {
            const ps = proj.sites.find(x => x.siteId === site.id);
            const est = siteEstTotal(ps);
            const avoided = siteAvoided(ps);
            const achv = siteAchievement(ps);
            const v = siteVerdict(ps);
            const sm = STATUS_META[proj.status];
            return `<tr onclick="showPage('projectDetail',${proj.id})">
                            <td class="site-name">${proj.name}</td>
                            <td style="font-size:12px;color:var(--text-secondary)">${proj.type}</td>
                            <td style="font-size:11px;color:var(--text-tertiary)">${proj.ipmvpOption}</td>
                            <td><span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:${sm.color}">${sm.icon} ${sm.label}</span></td>
                            <td>${(est / 1000).toFixed(1)} MWh</td>
                            <td style="color:var(--green);font-weight:600">${avoided > 0 ? (avoided / 1000).toFixed(1) + ' MWh' : '—'}</td>
                            <td style="color:${achv >= 90 ? 'var(--green)' : achv > 0 ? 'var(--amber)' : 'var(--text-tertiary)'};font-weight:600">${achv > 0 ? achv + '%' : '—'}</td>
                            <td><span style="color:${v.color};font-weight:600">${v.icon} ${v.label}</span></td>
                        </tr>`;
        }).join('')}</tbody>
                </table>
            </div>
        </div>` : ''}

        <!-- Site Alerts -->
        <div class="card mt-20" id="sec-alerts">
            <div class="card-header"><div><div class="card-title">Recent Alerts</div><div class="card-subtitle">${site.alerts} alerts · ${site.response}% response rate</div></div></div>
            <div class="card-body">
                ${ALERTS.filter(a => a.site === site.name).length > 0 ?
            ALERTS.filter(a => a.site === site.name).map(a => `<div class="alert-item">
                        <div class="alert-dot ${a.severity}"></div>
                        <div class="alert-body">
                            <div class="alert-title">${a.type}</div>
                            <div class="alert-desc">${a.desc}</div>
                            <div class="alert-meta"><span>${a.date} · ${a.time}</span><span class="alert-badge ${a.status}">${a.status}</span>${a.response ? `<span>${a.response}</span>` : ''}</div>
                        </div>
                    </div>`).join('')
            : '<div class="narrative">No alerts for this site in the current period. ✅</div>'}
            </div>
        </div>
    `;
}

// ── Doughnut ──
function buildDoughnut(pct, size) {
    const r = size * 0.4, cx = size / 2, cy = size / 2, sw = size * 0.15;
    const circum = 2 * Math.PI * r;
    const tradArc = circum * pct / 100;
    const ahArc = circum - tradArc;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--red)" stroke-width="${sw}" stroke-dasharray="${ahArc} ${circum}" stroke-dashoffset="${-tradArc}" transform="rotate(-90 ${cx} ${cy})"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${sw}" stroke-dasharray="${tradArc} ${circum}" transform="rotate(-90 ${cx} ${cy})"/>
        <text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" fill="var(--text-primary)" font-size="11" font-weight="800">${pct}%</text>
    </svg>`;
}

// ── Thumb Builder ──
function buildThumb(day, label, idx, tradStart, tradEnd, ahBaseline, isSelected) {
    const maxV = Math.max(...day);
    const bars = day.filter((_, i) => i % 2 === 0).map((v, i) => {
        const hr = i;
        const isTrading = hr >= tradStart && hr < tradEnd;
        const overBase = !isTrading && v > ahBaseline * 1.3;
        const color = overBase ? 'var(--red)' : isTrading ? 'var(--accent)' : 'var(--text-tertiary)';
        const opacity = overBase ? '0.8' : isTrading ? '0.7' : '0.2';
        return `<div class="tb" style="height:${(v / maxV) * 100}%;background:${color};opacity:${opacity}"></div>`;
    }).join('');

    const isToday = idx === 0;
    // Day compliance check
    const ahAvg = day.reduce((a, v, i) => {
        const hr = i / 2;
        return !(hr >= tradStart && hr < tradEnd) ? a + v : a;
    }, 0) / (48 - (tradEnd - tradStart) * 2);
    const isCompliant = ahAvg <= ahBaseline * 1.3;

    return `<div class="thumb-card ${isSelected ? 'selected' : ''} ${isCompliant ? 'compliant' : 'non-compliant'}" data-idx="${idx}" data-compliant="${isCompliant}" onclick="toggleDaySelect(${idx})">
        <div class="thumb-label">
            <span>${isToday ? 'Today' : label}</span>
            <div class="thumb-flag" style="background:${isCompliant ? 'var(--green)' : 'var(--red)'}"></div>
        </div>
        <div class="thumb-bars">${bars}</div>
    </div>`;
}

function toggleThumbExpand() { thumbExpanded = !thumbExpanded; renderSitePage(); }

function filterThumbs(type) {
    const cards = document.querySelectorAll('.thumb-card');
    cards.forEach(c => {
        if (type === 'all') c.style.display = 'block';
        else if (type === 'compliant') c.style.display = c.dataset.compliant === 'true' ? 'block' : 'none';
        else if (type === 'non-compliant') c.style.display = c.dataset.compliant === 'false' ? 'block' : 'none';
    });

    // Update button states
    document.querySelectorAll('.thumb-btn-filter').forEach(btn => btn.classList.remove('active'));
    document.getElementById('filter-' + type).classList.add('active');
}

function scrollToSec(id, el) {
    el.parentElement.querySelectorAll('.sub-nav-item').forEach(x => x.classList.remove('active'));
    el.classList.add('active');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Radar SVG ──
function buildRadarSVG(dims, overall) {
    const cx = 150, cy = 150, r = 110, n = dims.length;
    const angleStep = (2 * Math.PI) / n;
    const fleetAvg = [72, 65, 70, 55, 85, 78, 70, 68];

    let svg = `<svg width="100%" viewBox="-10 -10 320 320" style="max-height:300px;overflow:visible">`;
    [0.25, 0.5, 0.75, 1.0].forEach(frac => {
        const ring = dims.map((_, i) => { const a = i * angleStep - Math.PI / 2; return `${cx + r * frac * Math.cos(a)},${cy + r * frac * Math.sin(a)}`; }).join(' ');
        svg += `<polygon points="${ring}" fill="none" stroke="var(--chart-grid)" stroke-width="1"/>`;
    });

    dims.forEach((d, i) => {
        const a = i * angleStep - Math.PI / 2;
        svg += `<line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(a)}" y2="${cy + r * Math.sin(a)}" stroke="var(--chart-grid)" stroke-width="1"/>`;
        const lx = cx + (r + 18) * Math.cos(a), ly = cy + (r + 18) * Math.sin(a);
        svg += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="var(--text-tertiary)" font-size="8">${d.name.split(' ')[0]}</text>`;
        const sx = cx + (r + 32) * Math.cos(a), sy = cy + (r + 32) * Math.sin(a);
        const col = d.score >= 85 ? 'var(--green)' : d.score >= 70 ? 'var(--accent)' : d.score >= 55 ? 'var(--amber)' : 'var(--red)';
        svg += `<text x="${sx}" y="${sy}" text-anchor="middle" dominant-baseline="middle" fill="${col}" font-size="11" font-weight="800">${d.score}</text>`;
    });

    // Fleet avg polygon
    const fleetPts = fleetAvg.map((v, i) => { const a = i * angleStep - Math.PI / 2; return `${cx + r * (v / 100) * Math.cos(a)},${cy + r * (v / 100) * Math.sin(a)}`; }).join(' ');
    svg += `<polygon points="${fleetPts}" fill="var(--text-tertiary)" fill-opacity="0.05" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-dasharray="4 3" stroke-opacity="0.4"/>`;

    // Site polygon
    const sitePts = dims.map((d, i) => { const a = i * angleStep - Math.PI / 2; return `${cx + r * (d.score / 100) * Math.cos(a)},${cy + r * (d.score / 100) * Math.sin(a)}`; }).join(' ');
    svg += `<polygon points="${sitePts}" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"/>`;

    // Dots
    dims.forEach((d, i) => {
        const a = i * angleStep - Math.PI / 2;
        svg += `<circle cx="${cx + r * (d.score / 100) * Math.cos(a)}" cy="${cy + r * (d.score / 100) * Math.sin(a)}" r="4" fill="var(--accent)" stroke="var(--bg-card)" stroke-width="2"/>`;
    });

    svg += `</svg>`;
    return svg;
}
