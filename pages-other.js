// ═══════════════════════════════════════════════
// SEM Retail V5 — Other Pages (Placeholder)
// Carbon, Alerts, M&V, Messages, Users, Settings
// ═══════════════════════════════════════════════

function renderCarbonPage() {
    const p = calcPortfolioStats();
    document.getElementById('page-carbon').innerHTML = `
        <div class="page-header"><h1>Carbon & ESG</h1><p>Scope 2 emissions tracking · Grid emission factor: ${FLEET.gef} kgCO₂e/kWh</p></div>
        <div class="kpi-grid cols-3 stagger">
            <div class="kpi-card" style="text-align:center;padding:24px"><div style="font-size:32px;font-weight:800">${p.totalCo2.toFixed(0)}</div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">tCO₂e this month</div><div style="font-size:11px;color:var(--text-tertiary);margin-top:8px;text-transform:uppercase">SCOPE 2 (MTD)</div></div>
            <div class="kpi-card" style="text-align:center;padding:24px"><div style="font-size:32px;font-weight:800;color:var(--green)">${p.avoided.toFixed(1)}</div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">MWh avoided</div><div style="font-size:11px;color:var(--text-tertiary);margin-top:8px;text-transform:uppercase">FROM M&V</div></div>
            <div class="kpi-card" style="text-align:center;padding:24px"><div style="font-size:32px;font-weight:800">${(p.totalCo2 / new Date().getDate() * 30 * 12).toFixed(0)}</div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">tCO₂e annualised</div><div style="font-size:11px;color:var(--text-tertiary);margin-top:8px;text-transform:uppercase">PROJECTION</div></div>
        </div>
        <div class="card mt-20"><div class="card-header"><div><div class="card-title">Site Emissions Ranking</div><div class="card-subtitle">Sorted by tCO₂e</div></div></div>
            <div class="card-body" style="padding:0">
                <table class="data-table"><thead><tr><th>Site</th><th>MWh</th><th>tCO₂e</th><th>EUI</th><th>AH%</th></tr></thead>
                <tbody>${[...FLEET.sites].sort((a, b) => b.co2 - a.co2).map(x => `<tr onclick="showSite(${x.id})"><td class="site-name">${x.name}</td><td>${x.mwh}</td><td>${x.co2}t</td><td>${x.eui}</td><td style="color:${x.ahPct > 35 ? 'var(--red)' : 'var(--text-secondary)'}">${x.ahPct}%</td></tr>`).join('')}</tbody></table>
            </div>
        </div>
    `;
}

// renderAlertsPage() removed — Alert Centre merged into Alerts & Messaging (renderMessagingPage)





function renderUsersPage() {
    const users = [
        { name: 'Tim Stevens', role: 'System Admin', email: 'tim@augos.io', color: 'var(--accent)' },
        { name: 'Sarah Ndlovu', role: 'Regional Manager', email: 's.ndlovu@lewis.co.za', color: 'var(--blue)' },
        { name: 'James van der Merwe', role: 'Energy Manager', email: 'j.vdm@lewis.co.za', color: 'var(--indigo)' },
        { name: 'Thandi Motsepe', role: 'Store Manager', email: 't.motsepe@lewis.co.za', color: 'var(--amber)' },
        { name: 'David Nkosi', role: 'Store Manager', email: 'd.nkosi@lewis.co.za', color: 'var(--purple)' },
    ];
    document.getElementById('page-users').innerHTML = `
        <div class="page-header"><h1>Users</h1><p>${users.length} active users</p></div>
        <div class="card"><div class="card-body" style="padding:0">
            ${users.map(u => `<div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-bottom:1px solid var(--border)">
                <div style="width:36px;height:36px;border-radius:50%;background:${u.color};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white">${u.name.split(' ').map(x => x[0]).join('')}</div>
                <div style="flex:1"><div style="font-size:13px;font-weight:600">${u.name}</div><div style="font-size:11px;color:var(--text-tertiary)">${u.email}</div></div>
                <span style="font-size:10px;font-weight:600;padding:3px 10px;border-radius:var(--radius-full);border:1px solid var(--border);color:var(--text-secondary)">${u.role}</span>
            </div>`).join('')}
        </div></div>
    `;
}

function renderSettingsPage() {
    const cards = [
        { icon: '🏢', name: 'Organisation', desc: 'Company details, trading hours, holiday calendar' },
        { icon: '⚡', name: 'Baselines', desc: 'V₄ baseline configuration, lock periods, adjustments' },
        { icon: '🔔', name: 'Alerts', desc: 'Notification rules, thresholds, escalation paths' },
        { icon: '📊', name: 'Reporting', desc: 'Scheduled reports, export formats, recipients' },
        { icon: '🌍', name: 'Carbon', desc: 'Grid emission factors, Scope 2 methodology' },
        { icon: '🔐', name: 'Security', desc: 'Authentication, SSO, audit log' },
    ];
    document.getElementById('page-settings').innerHTML = `
        <div class="page-header"><h1>Settings</h1><p>Platform configuration</p></div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px">
            ${cards.map(c => `<div class="card" style="cursor:pointer"><div class="card-body" style="padding:20px">
                <div style="font-size:20px;margin-bottom:10px">${c.icon}</div>
                <div style="font-size:14px;font-weight:600;margin-bottom:4px">${c.name}</div>
                <div style="font-size:12px;color:var(--text-secondary);line-height:1.5">${c.desc}</div>
            </div></div>`).join('')}
        </div>
    `;
}
