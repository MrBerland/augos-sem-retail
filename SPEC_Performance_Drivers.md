# Performance Drivers Profile — Developer Specification

> **Version:** 1.0  
> **Last Updated:** 24 Feb 2026  
> **Author:** Tim Stevens  
> **Module:** Site Detail → Performance Drivers Profile  

---

## 1. Overview

The **Performance Drivers Profile** is an 8-dimension scoring model that quantifies the operational behaviour of a retail site from its interval meter data (30-minute kWh readings). It produces:

- **8 individual vector scores** (0–100 each)
- **1 composite Site Performance Index** (weighted average, 0–100)
- **A radar (spider) chart** visualising the site's shape against a fleet average

The model is designed to answer one question: _"Is this site well-managed electrically?"_

---

## 2. Required Data Inputs

Every calculation below starts from **interval meter data** — a 48-point array of kWh values per day (one per 30-minute half-hour, `HH`).

### 2.1 Site Configuration (static)

| Field | Type | Description | Example |
|---|---|---|---|
| `hours` | `string` | Trading hours range | `"08:00–17:00"` |
| `area` | `number` | Floor area m² | `245` |
| `alerts` | `number` | Alert count (rolling 30d) | `3` |
| `response` | `number` | Alert response % (rolling 30d) | `83` |
| `closeDown` | `number` | Close-down compliance % (rolling 30d) | `88` |
| `startUp` | `number` | Start-up compliance % (rolling 30d) | `95` |

### 2.2 Derived Metrics (computed from interval data)

| Field | Type | Derivation | Unit |
|---|---|---|---|
| `tradI` | `float` | Mean kWh during trading half-hours | kWh/HH |
| `ahI` | `float` | Mean kWh during after-hours half-hours | kWh/HH |
| `tradCV` | `float` | Coefficient of Variation of trading HH values | % |
| `ahCV` | `float` | Coefficient of Variation of after-hours HH values | % |

### 2.3 Deriving `tradI`, `ahI`, `tradCV`, `ahCV` from raw interval data

```python
# Python pseudocode — adapt for your backend language

import numpy as np

def derive_metrics(hh_values: list[float], trad_start: int, trad_end: int):
    """
    hh_values: 48 floats (kWh per 30min interval, index 0 = 00:00–00:30)
    trad_start: trading start hour (e.g. 8)
    trad_end:   trading end hour (e.g. 17)
    """
    trading = []
    after_hours = []
    
    for i, kwh in enumerate(hh_values):
        hour = i / 2  # 0.0, 0.5, 1.0, ...
        if trad_start <= hour < trad_end:
            trading.append(kwh)
        else:
            after_hours.append(kwh)
    
    trad_i  = np.mean(trading)                          # Trading Intensity
    ah_i    = np.mean(after_hours)                      # After-Hours Intensity
    trad_cv = (np.std(trading) / trad_i) * 100          # Trading CV %
    ah_cv   = (np.std(after_hours) / ah_i) * 100        # After-Hours CV %
    
    return trad_i, ah_i, round(trad_cv), round(ah_cv)
```

> **Important:** These should be computed over a **rolling 30-day window** (average of 30 daily values), not a single day, to smooth out anomalies.

---

## 3. The 8 Performance Vectors

### 3.1 ⚡ Trading Intensity

| Property | Value |
|---|---|
| **Definition** | How close the site's average trading-hours power draw is to the fleet-wide benchmark (29 kWh/HH). |
| **What it measures** | Appropriate energy use during business hours. Too high = waste. Too low = possible metering issue or closed site. |
| **Raw input** | `tradI` (kWh/HH) |
| **Benchmark** | `29 kWh/HH` (configurable per client) |

**Calculation:**

```
score = max(0, round((1 - |tradI - 29| / 29) × 100))
```

```javascript
// JavaScript
const score = Math.max(0, Math.round((1 - Math.abs(site.tradI - 29) / 29) * 100));
```

**Interpretation:**
- `tradI = 29.0` → Score = **100** (perfectly on benchmark)  
- `tradI = 14.5` → Score = **50** (50% deviation)  
- `tradI = 58.0` → Score = **0** (100% deviation)

---

### 3.2 🌙 After-Hours Intensity

| Property | Value |
|---|---|
| **Definition** | How low the site's after-hours baseload is. Lower = better. |
| **What it measures** | Equipment left on unnecessarily overnight and weekends. The biggest cost saving opportunity in retail. |
| **Raw input** | `ahI` (kWh/HH) |
| **Ideal** | As close to 0 as possible |

**Calculation:**

```
score = min(100, round((1.2 / max(ahI, 0.1)) × 100))
```

```javascript
// JavaScript
const score = Math.min(100, Math.round((1.2 / Math.max(site.ahI, 0.1)) * 100));
```

**Interpretation:**
- `ahI = 0.5` → Score = **100** (capped) — extremely clean  
- `ahI = 1.2` → Score = **100** — on threshold  
- `ahI = 2.4` → Score = **50** — significant overnight load  
- `ahI = 5.0` → Score = **24** — severe waste  

> **Note:** The `1.2` numerator represents a "clean" baseload threshold. Adjust per client based on equipment that must remain on (refrigeration, security, etc).

---

### 3.3 📊 Trading Consistency

| Property | Value |
|---|---|
| **Definition** | How stable/predictable the power profile is during trading hours. |
| **What it measures** | Operational scheduling discipline. A well-run store should have a repeatable daily load shape. High CV = erratic operations. |
| **Raw input** | `tradCV` (%) — Coefficient of Variation |
| **Ideal** | CV ≤ 10% |

**Calculation:**

```
score = max(0, round(100 - tradCV × 2))
```

```javascript
// JavaScript
const score = Math.max(0, Math.round(100 - site.tradCV * 2));
```

**Interpretation:**
- `tradCV = 5%` → Score = **90** — very consistent  
- `tradCV = 12%` → Score = **76** — acceptable  
- `tradCV = 30%` → Score = **40** — erratic  
- `tradCV ≥ 50%` → Score = **0** — completely unstable  

> **The CV multiplier (2)** means every 1% increase in CV costs 2 score points.

---

### 3.4 ⏰ After-Hours Consistency

| Property | Value |
|---|---|
| **Definition** | How stable the after-hours baseload is night to night. |
| **What it measures** | Whether after-hours equipment run states are consistent. Spikes indicate rogue loads being switched on randomly after trading. |
| **Raw input** | `ahCV` (%) — Coefficient of Variation |
| **Ideal** | CV ≤ 15% |

**Calculation:**

```
score = max(0, round(100 - ahCV × 1.5))
```

```javascript
// JavaScript
const score = Math.max(0, Math.round(100 - site.ahCV * 1.5));
```

**Interpretation:**
- `ahCV = 10%` → Score = **85** — consistent overnight  
- `ahCV = 28%` → Score = **58** — moderate variability  
- `ahCV = 50%` → Score = **25** — high variability (investigate)  

> **The multiplier is 1.5** (softer than trading) because some overnight variability is expected from HVAC cycling.

---

### 3.5 ☀️ Start-Up Discipline

| Property | Value |
|---|---|
| **Definition** | How often the site correctly ramps up within the expected window at the start of trading. |
| **What it measures** | Whether staff arrive and activate equipment on schedule or are late/early. |
| **Raw input** | `startUp` (%) — pre-computed compliance metric |
| **Ideal** | ≥ 90% |

**Calculation:**

```
score = startUp   (direct pass-through)
```

```javascript
// JavaScript
const score = site.startUp;
```

**How `startUp` is computed (backend):**

```
Over last 30 trading days:
  For each day:
    Check if kWh at (tradStart - 1 HH) < threshold
    AND kWh at (tradStart + 1 HH) > threshold
    → If both true: day is compliant
    
startUp = (compliant_days / total_trading_days) × 100
```

> The **threshold** is typically the mid-point between `ahI` and `tradI`.

---

### 3.6 🔒 Close-Down Discipline

| Property | Value |
|---|---|
| **Definition** | How often the site correctly powers down at the end of trading hours. |
| **What it measures** | Whether equipment is switched off promptly after close of business. A site that drifts 2+ hours after close is burning cash. |
| **Raw input** | `closeDown` (%) — pre-computed compliance metric |
| **Ideal** | ≥ 90% |

**Calculation:**

```
score = closeDown   (direct pass-through)
```

```javascript
// JavaScript
const score = site.closeDown;
```

**How `closeDown` is computed (backend):**

```
Over last 30 trading days:
  For each day:
    Check if kWh at (tradEnd + 2 HH) < (ahI × 1.3)
    → If true: day had a clean close-down
    
closeDown = (clean_days / total_trading_days) × 100
```

> The **1.3× ahI threshold** allows a 30% buffer above overnight baseline for cooling fan-out, security systems cycling, etc.

---

### 3.7 🔔 Alert Volume

| Property | Value |
|---|---|
| **Definition** | Number of system-generated alerts in the rolling 30-day window. Fewer = better. |
| **What it measures** | Overall site health. A well-managed site triggers fewer alerts for after-hours spikes, baseline breaches, and anomalies. |
| **Raw input** | `alerts` (count/month) |
| **Benchmark** | 4 alerts/month is "normal" for a retail site |

**Calculation:**

```
score = clamp(0, 100, round(100 - ((alerts - 4) / 4) × 50))
```

```javascript
// JavaScript
const score = Math.max(0, Math.min(100, Math.round(100 - ((site.alerts - 4) / 4) * 50)));
```

**Interpretation:**
- `0 alerts` → Score = **100** (capped) — perfectly clean  
- `4 alerts` → Score = **100** — on benchmark  
- `8 alerts` → Score = **50** — double the expected rate  
- `12 alerts` → Score = **0** — critical issue  

> The formula centres on 4 as the neutral point. Every 4 additional alerts costs 50 points.

---

### 3.8 💬 Alert Response

| Property | Value |
|---|---|
| **Definition** | The percentage of alerts that received a response (ack/respond/resolve) within the SLA window. |
| **What it measures** | Staff engagement with the energy management system. Non-response = zero behavioural change. |
| **Raw input** | `response` (%) — pre-computed |
| **Ideal** | ≥ 75% (KPI target) |

**Calculation:**

```
score = response   (direct pass-through)
```

```javascript
// JavaScript
const score = site.response;
```

> This is a direct pass-through because the response percentage IS the score.

---

## 4. Composite Site Performance Index

The **overall site index** is the **equal-weighted average** of all 8 vector scores:

```javascript
const overall = Math.round(dims.reduce((a, d) => a + d.score, 0) / dims.length);
```

### 4.1 Grading Scale

| Score Range | Grade | Colour | Status Label |
|---|---|---|---|
| 85–100 | **A** | `#22c55e` (green) | On Target |
| 70–84 | **B** | `#00d1ff` (accent/blue) | On Target |
| 55–69 | **C** | `#f59e0b` (amber) | Monitor |
| 40–54 | **D** | `#ef4444` (red) | Critical |
| 0–39 | **F** | `#ef4444` (red) | Critical |

```javascript
// Grading function
function gradeFor(score) {
    if (score >= 85) return 'A';
    if (score >= 70) return 'B';
    if (score >= 55) return 'C';
    if (score >= 40) return 'D';
    return 'F';
}

// Colour mapping
function colorFor(score) {
    if (score >= 85) return 'var(--green)';   // #22c55e
    if (score >= 70) return 'var(--accent)';  // #00d1ff
    if (score >= 55) return 'var(--amber)';   // #f59e0b
    return 'var(--red)';                       // #ef4444
}

// Status labelling
function statusFor(score) {
    if (score >= 80) return 'On Target';
    if (score >= 60) return 'Monitor';
    return 'Critical';
}
```

---

## 5. Radar (Spider) Chart — Implementation

The radar is a **pure SVG** chart with no external dependencies. It overlays two polygons:

1. **Fleet Average** (dashed, faint grey) — benchmark
2. **This Site** (solid, accent colour) — observed performance

### 5.1 Full Radar Builder (Production Code)

```javascript
/**
 * Build an 8-axis radar chart as an SVG string.
 * 
 * @param {Array} dims - Array of 8 dimension objects: { name, score, icon }
 * @param {number} overall - Composite index score (0-100)
 * @returns {string} SVG markup
 */
function buildRadarSVG(dims, overall) {
    const cx = 150, cy = 150;  // Centre point
    const r = 110;              // Max radius
    const n = dims.length;      // Number of axes (8)
    const angleStep = (2 * Math.PI) / n;
    
    // Fleet average scores (one per axis, same order as dims)
    // These should come from your fleet aggregation, hardcoded below for reference:
    const fleetAvg = [72, 65, 70, 55, 85, 78, 70, 68];

    let svg = `<svg width="100%" viewBox="-10 -10 320 320" 
                    style="max-height:300px;overflow:visible">`;

    // ── Grid rings at 25%, 50%, 75%, 100% ──
    [0.25, 0.5, 0.75, 1.0].forEach(frac => {
        const ring = dims.map((_, i) => {
            const a = i * angleStep - Math.PI / 2;
            return `${cx + r * frac * Math.cos(a)},${cy + r * frac * Math.sin(a)}`;
        }).join(' ');
        svg += `<polygon points="${ring}" fill="none" 
                 stroke="var(--chart-grid)" stroke-width="1"/>`;
    });

    // ── Axis spokes + labels ──
    dims.forEach((d, i) => {
        const a = i * angleStep - Math.PI / 2;
        
        // Spoke line
        svg += `<line x1="${cx}" y1="${cy}" 
                      x2="${cx + r * Math.cos(a)}" y2="${cy + r * Math.sin(a)}" 
                      stroke="var(--chart-grid)" stroke-width="1"/>`;
        
        // Axis label (abbreviated)
        const lx = cx + (r + 18) * Math.cos(a);
        const ly = cy + (r + 18) * Math.sin(a);
        svg += `<text x="${lx}" y="${ly}" text-anchor="middle" 
                 dominant-baseline="middle" fill="var(--text-tertiary)" 
                 font-size="8">${d.name.split(' ')[0]}</text>`;
        
        // Score value label (colour-coded)
        const sx = cx + (r + 32) * Math.cos(a);
        const sy = cy + (r + 32) * Math.sin(a);
        const col = d.score >= 85 ? 'var(--green)' 
                  : d.score >= 70 ? 'var(--accent)' 
                  : d.score >= 55 ? 'var(--amber)' 
                  : 'var(--red)';
        svg += `<text x="${sx}" y="${sy}" text-anchor="middle" 
                 dominant-baseline="middle" fill="${col}" 
                 font-size="11" font-weight="800">${d.score}</text>`;
    });

    // ── Fleet Average polygon (dashed, 5% opacity fill) ──
    const fleetPts = fleetAvg.map((v, i) => {
        const a = i * angleStep - Math.PI / 2;
        return `${cx + r * (v / 100) * Math.cos(a)},${cy + r * (v / 100) * Math.sin(a)}`;
    }).join(' ');
    svg += `<polygon points="${fleetPts}" 
             fill="var(--text-tertiary)" fill-opacity="0.05" 
             stroke="var(--text-tertiary)" stroke-width="1.5" 
             stroke-dasharray="4 3" stroke-opacity="0.4"/>`;

    // ── Site polygon (solid, 12% opacity fill) ──
    const sitePts = dims.map((d, i) => {
        const a = i * angleStep - Math.PI / 2;
        return `${cx + r * (d.score / 100) * Math.cos(a)},${cy + r * (d.score / 100) * Math.sin(a)}`;
    }).join(' ');
    svg += `<polygon points="${sitePts}" 
             fill="var(--accent)" fill-opacity="0.12" 
             stroke="var(--accent)" stroke-width="2"/>`;

    // ── Data point dots ──
    dims.forEach((d, i) => {
        const a = i * angleStep - Math.PI / 2;
        const px = cx + r * (d.score / 100) * Math.cos(a);
        const py = cy + r * (d.score / 100) * Math.sin(a);
        svg += `<circle cx="${px}" cy="${py}" r="4" 
                 fill="var(--accent)" stroke="var(--bg-card)" stroke-width="2"/>`;
    });

    svg += `</svg>`;
    return svg;
}
```

### 5.2 Centre Index Badge (HTML overlay)

The composite index is displayed as a floating badge centred on the radar:

```html
<div style="position: relative">
    <!-- Radar SVG goes here -->
    ${radarSvg}
    
    <!-- Centred index badge -->
    <div style="
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        background: var(--bg-card);
        border: 1px solid var(--border);
        width: 80px; height: 80px;
        border-radius: 50%;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        box-shadow: var(--shadow-lg);
    ">
        <div style="
            font-size: 26px; font-weight: 900; line-height: 1;
            color: ${colorFor(overall)};
        ">${overall}</div>
        <div style="
            font-size: 8px; font-weight: 700;
            letter-spacing: 1px; color: var(--text-tertiary);
            margin-top: 4px;
        ">INDEX</div>
    </div>
</div>
```

---

## 6. Dimension Table (paired with chart)

The table sits beside the radar and provides the raw values:

| Column | Source | Format |
|---|---|---|
| Performance Vector | `dim.icon + dim.name` | "⚡ Trading Intensity" |
| Observed Value | `dim.detail` | "29.4 kWh/HH" |
| Status | Derived from score | "On Target" / "Monitor" / "Critical" |
| Score | `dim.score` | Integer 0–100 |
| Bar | Score as width % | Coloured progress bar |

### Row highlight rule

```javascript
// Highlight critical rows with a red background tint
const isCritical = dim.score < 60;
const rowBackground = isCritical ? 'background: var(--red-dim)' : '';
```

---

## 7. Complete Working Example

Below is a **self-contained example** that computes all 8 scores from a site object and renders both the table and radar:

```javascript
// ── Input: Site Object ──
const site = {
    name: 'Boksburg',
    hours: '08:00–17:00',
    tradI: 29.4,   // kWh per half-hour (trading)
    ahI: 1.8,      // kWh per half-hour (after-hours)
    tradCV: 12,    // Coefficient of Variation % (trading)
    ahCV: 28,      // Coefficient of Variation % (after-hours)
    startUp: 95,   // % compliance
    closeDown: 88, // % compliance
    alerts: 3,     // count per month
    response: 83   // % responded
};

// ── Step 1: Calculate all 8 dimension scores ──
const BENCHMARK_TRAD_I = 29; // kWh/HH — fleet benchmark (configurable)
const CLEAN_AH_THRESHOLD = 1.2; // kWh/HH — "clean" after-hours level

const dims = [
    {
        name: 'Trading Intensity',
        icon: '⚡',
        score: Math.max(0, Math.round((1 - Math.abs(site.tradI - BENCHMARK_TRAD_I) / BENCHMARK_TRAD_I) * 100)),
        detail: `${site.tradI} kWh/HH`
    },
    {
        name: 'After-Hrs Intensity',
        icon: '🌙',
        score: Math.min(100, Math.round((CLEAN_AH_THRESHOLD / Math.max(site.ahI, 0.1)) * 100)),
        detail: `${site.ahI} kWh/HH`
    },
    {
        name: 'Trading Consistency',
        icon: '📊',
        score: Math.max(0, Math.round(100 - site.tradCV * 2)),
        detail: `CV ${site.tradCV}%`
    },
    {
        name: 'After-Hrs Consistency',
        icon: '⏰',
        score: Math.max(0, Math.round(100 - site.ahCV * 1.5)),
        detail: `CV ${site.ahCV}%`
    },
    {
        name: 'Start-Up Discipline',
        icon: '☀️',
        score: site.startUp,
        detail: `${site.startUp}% on-time`
    },
    {
        name: 'Close-Down Discipline',
        icon: '🔒',
        score: site.closeDown,
        detail: `${site.closeDown}% clean`
    },
    {
        name: 'Alert Volume',
        icon: '🔔',
        score: Math.max(0, Math.min(100, Math.round(100 - ((site.alerts - 4) / 4) * 50))),
        detail: `${site.alerts}/month`
    },
    {
        name: 'Alert Response',
        icon: '💬',
        score: site.response,
        detail: `${site.response}% responded`
    }
];

// ── Step 2: Calculate composite index ──
const overall = Math.round(dims.reduce((a, d) => a + d.score, 0) / dims.length);

console.log(`Site: ${site.name}`);
console.log(`Overall Index: ${overall}`);
dims.forEach(d => console.log(`  ${d.icon} ${d.name}: ${d.score} (${d.detail})`));

// ── Step 3: Render radar chart ──
const radarSvg = buildRadarSVG(dims, overall);
document.getElementById('radar-container').innerHTML = radarSvg;
```

**Expected output for Boksburg:**

```
Site: Boksburg
Overall Index: 83
  ⚡ Trading Intensity: 99 (29.4 kWh/HH)
  🌙 After-Hrs Intensity: 67 (1.8 kWh/HH)
  📊 Trading Consistency: 76 (CV 12%)
  ⏰ After-Hrs Consistency: 58 (CV 28%)
  ☀️ Start-Up Discipline: 95 (95% on-time)
  🔒 Close-Down Discipline: 88 (88% clean)
  🔔 Alert Volume: 100 (3/month)
  💬 Alert Response: 83 (83% responded)
```

---

## 8. Configurable Parameters

These constants should be exposed in a client settings panel:

| Parameter | Current Default | Purpose |
|---|---|---|
| `BENCHMARK_TRAD_I` | `29` kWh/HH | Fleet-wide trading intensity benchmark |
| `CLEAN_AH_THRESHOLD` | `1.2` kWh/HH | "Clean" after-hours baseload ceiling |
| `TRAD_CV_MULTIPLIER` | `2` | Score penalty per 1% trading CV |
| `AH_CV_MULTIPLIER` | `1.5` | Score penalty per 1% after-hours CV |
| `ALERT_BENCHMARK` | `4` /month | Neutral alert count |
| `ALERT_PENALTY_RATE` | `50` per 4 alerts | Score drop per benchmark-multiple |
| `AH_OVERSHOOT_BUFFER` | `1.3` (30%) | Close-down threshold multiplier |

---

## 9. API Contract (suggested)

If implementing as a REST endpoint:

```
GET /api/v1/sites/{siteId}/performance-drivers
```

**Response:**

```json
{
    "siteId": 1,
    "siteName": "Boksburg",
    "period": "2026-01-25 to 2026-02-24",
    "overallIndex": 83,
    "grade": "B",
    "dimensions": [
        {
            "key": "trading_intensity",
            "label": "Trading Intensity",
            "icon": "⚡",
            "rawValue": 29.4,
            "unit": "kWh/HH",
            "score": 99,
            "status": "on_target"
        },
        {
            "key": "after_hours_intensity",
            "label": "After-Hrs Intensity",
            "icon": "🌙",
            "rawValue": 1.8,
            "unit": "kWh/HH",
            "score": 67,
            "status": "monitor"
        }
        // ... 6 more dimensions
    ],
    "fleetAverage": [72, 65, 70, 55, 85, 78, 70, 68]
}
```

---

## 10. Edge Cases

| Scenario | Handling |
|---|---|
| `ahI = 0` | Use `max(ahI, 0.1)` to prevent division by zero |
| `tradCV > 50%` | Score floors at 0 |
| `ahCV > 67%` | Score floors at 0 |
| Site closed (no data) | Exclude from scoring for that day |
| Partial data (< 48 HH) | Flag as incomplete, do not score |
| New site (< 7 days data) | Show "Insufficient Data" instead of scores |
| Public holidays | Exclude from trading metrics, include in after-hours |

---

## 11. Thematic Axis Order

The 8 dimensions are **always displayed in this fixed order** on the radar to maintain visual consistency across all sites:

1. Trading Intensity _(top, 12 o'clock position)_
2. After-Hrs Intensity
3. Trading Consistency
4. After-Hrs Consistency
5. Start-Up Discipline
6. Close-Down Discipline
7. Alert Volume
8. Alert Response

This groups **energy metrics** (1–4) in the top half and **behavioural metrics** (5–8) in the bottom half.

---

_End of specification._
