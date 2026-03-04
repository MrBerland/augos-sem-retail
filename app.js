// ═══════════════════════════════════════════════
// SEM Retail V5 — App Controller
// Extended with Projects, Messaging, ProjectDetail, ProjectSite
// ═══════════════════════════════════════════════

const PAGE_NAMES = {
    ceo: 'CEO Scorecard',
    portfolio: 'Portfolio',
    site: 'Site Detail',
    carbon: 'Carbon & ESG',
    alerts: 'Alerts & Messaging',
    messaging: 'Alerts & Messaging',
    projects: 'Projects & M&V',
    projectDetail: 'Project Detail',
    projectSite: 'M&V Report',
    users: 'Users',
    siteManager: 'Energy Manager',
    settings: 'Settings'
};

let currentPage = 'ceo';
let _projId = null, _siteIdForProj = null;

function showPage(page, arg1, arg2) {
    currentPage = page;
    if (arg1 !== undefined) _projId = arg1;
    if (arg2 !== undefined) _siteIdForProj = arg2;

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const navPages = ['ceo', 'portfolio', 'site', 'carbon', 'messaging', 'projects', 'users', 'siteManager', 'settings'];
    const resolvedPage = (page === 'projectDetail' || page === 'projectSite') ? 'projects'
        : (page === 'alerts' || page === 'messaging') ? 'messaging'
            : page;
    const navIdx = navPages.indexOf(resolvedPage);
    const items = document.querySelectorAll('.nav-item');
    if (items[navIdx]) items[navIdx].classList.add('active');

    // Update breadcrumb
    document.getElementById('breadcrumbPage').textContent = PAGE_NAMES[page] || page;

    // Hide all pages, show selected
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.classList.add('active');

    // Scroll to top
    document.getElementById('contentArea').scrollTop = 0;

    // Render
    switch (page) {
        case 'ceo': renderCEOPage(); break;
        case 'portfolio': renderPortfolioPage(); break;
        case 'site': renderSitePage(); break;
        case 'carbon': renderCarbonPage(); break;
        case 'alerts': // fall-through — Alert Centre merged into Messaging
        case 'messaging': renderMessagingPage(); break;
        case 'projects': renderProjectsPage(); break;
        case 'projectDetail': renderProjectDetail(_projId); break;
        case 'projectSite': renderProjectSite(_projId, _siteIdForProj); break;
        case 'users': renderUsersPage(); break;
        case 'siteManager': renderSiteManagerPage(); break;
        case 'settings': renderSettingsPage(); break;
    }
}

// Theme toggle
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? '' : 'dark';
    if (next) {
        html.setAttribute('data-theme', 'dark');
    } else {
        html.removeAttribute('data-theme');
    }
    localStorage.setItem('sem-theme', next || 'light');
}

// Chart Tooltip System
function showScatterTip(evt, g) {
    const tip = g.querySelector('.svg-tip');
    if (tip) tip.style.opacity = '1';
}
function hideScatterTip(g) {
    const tip = g.querySelector('.svg-tip');
    if (tip) tip.style.opacity = '0';
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('sem-theme');
    if (saved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    showPage('ceo');
});
