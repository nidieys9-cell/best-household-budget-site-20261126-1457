// Hand-drawn SVG charts. No library, no network: every chart is built from
// the figures in data.js and rendered as inline SVG.

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function niceTicks(min, max, count) {
  const span = max - min || 1;
  const step = span / count;
  const mag = 10 ** Math.floor(Math.log10(step));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const size = nice * mag;
  const start = Math.ceil(min / size) * size;
  const ticks = [];
  for (let v = start; v <= max + 1e-9; v += size) ticks.push(v);
  return ticks;
}

function fmt(v) {
  return Math.abs(v) >= 1000 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v));
}

function axes(W, H, L, R, T, B, min, max) {
  const ticks = niceTicks(min, max, 4);
  const y = (v) => T + ((H - T - B) * (max - v)) / (max - min);
  const grid = ticks
    .map(
      (t) =>
        `<line x1="${L}" y1="${y(t)}" x2="${W - R}" y2="${y(t)}" class="grid"/><text x="${L - 8}" y="${y(t) + 4}" class="tick" text-anchor="end">${fmt(t)}</text>`,
    )
    .join('');
  return { grid, y };
}

// A line chart with labelled axes, gridlines and point values.
export function lineChart(series, { height = 240 } = {}) {
  const W = 640;
  const H = height;
  const L = 56;
  const R = 14;
  const T = 16;
  const B = 34;
  const pts = series.points;
  const values = pts.map((p) => p[1]);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const pad = (max - min) * 0.12 || 1;
  min -= pad;
  max += pad;
  const { grid, y } = axes(W, H, L, R, T, B, min, max);
  const x = (i) => L + ((W - L - R) * i) / (pts.length - 1);
  const labels = pts
    .map((p, i) => `<text x="${x(i)}" y="${H - 10}" class="tick" text-anchor="middle">${p[0]}</text>`)
    .join('');
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ');
  const dots = pts
    .map(
      (p, i) =>
        `<circle cx="${x(i)}" cy="${y(p[1])}" r="4" class="dot"><title>${p[0]}: ${p[1]} ${escape(series.unit)}</title></circle>`,
    )
    .join('');
  const last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(series.title)}">
${grid}
<path d="${path}" class="line" fill="none"/>
${dots}
<text x="${W - R}" y="${y(last[1]) - 10}" class="lastval" text-anchor="end">${last[1]} (${last[0]})</text>
${labels}
</svg>
<p class="chart-unit">${escape(series.unit)} · ${escape(series.source)}</p>`;
}

// Grouped bars: two series side by side per month (income vs spending).
export function groupedBarChart(seriesA, seriesB, { height = 240 } = {}) {
  const W = 640;
  const H = height;
  const L = 56;
  const R = 14;
  const T = 16;
  const B = 34;
  const pts = seriesA.points;
  const max = Math.max(...pts.map((p) => p[1]), ...seriesB.points.map((p) => p[1])) * 1.08;
  const { grid, y } = axes(W, H, L, R, T, B, 0, max);
  const slot = (W - L - R) / pts.length;
  const bw = Math.min(22, slot * 0.34);
  const bars = pts
    .map((p, i) => {
      const cx = L + slot * i + slot / 2;
      const q = seriesB.points[i];
      const a = `<rect x="${(cx - bw - 2).toFixed(1)}" y="${y(p[1]).toFixed(1)}" width="${bw}" height="${(H - B - y(p[1])).toFixed(1)}" class="bar bar-a" rx="2"><title>${p[0]} income: ${p[1]}</title></rect>`;
      const b = `<rect x="${(cx + 2).toFixed(1)}" y="${y(q[1]).toFixed(1)}" width="${bw}" height="${(H - B - y(q[1])).toFixed(1)}" class="bar bar-b" rx="2"><title>${q[0]} spending: ${q[1]}</title></rect>`;
      return `${a}${b}<text x="${cx}" y="${H - 10}" class="tick" text-anchor="middle">${p[0]}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(seriesA.title)} vs ${escape(seriesB.title)}">
${grid}
${bars}
</svg>
<p class="chart-legend"><span class="swatch sw-a"></span> ${escape(seriesA.title)} &nbsp; <span class="swatch sw-b"></span> ${escape(seriesB.title)}</p>
<p class="chart-unit">${escape(seriesA.unit)} · ${escape(seriesA.source)}</p>`;
}

// A donut chart of shares that add to 100.
export function donutChart(items, { size = 260, centreTop = '', centreBottom = '' } = {}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 18;
  const inner = r * 0.62;
  const colors = ['#2e7d5b', '#d9930d', '#4a7ba6', '#7a5a9e', '#b0523c', '#5b8c6a', '#c2703d', '#3d6e9e', '#8a8f98'];
  let angle = -90;
  const arcs = items
    .map((it, i) => {
      const sweep = (it.share / 100) * 360;
      const a0 = (angle * Math.PI) / 180;
      const a1 = ((angle + sweep) * Math.PI) / 180;
      const large = sweep > 180 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      angle += sweep;
      return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${cx} ${cy} Z" fill="${colors[i % colors.length]}"><title>${escape(it.name)}: ${it.share}%</title></path>`;
    })
    .join('');
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#ffffff"/>`;
  const legend = items
    .map(
      (it, i) =>
        `<li><span class="swatch" style="background:${colors[i % colors.length]}"></span><span>${escape(it.name)} — <strong>${it.share}%</strong></span></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${arcs}${hole}<text x="${cx}" y="${cy - 4}" class="donut-centre" text-anchor="middle">${escape(centreTop)}</text><text x="${cx}" y="${cy + 18}" class="donut-centre-sub" text-anchor="middle">${escape(centreBottom)}</text></svg><ul class="legend">${legend}</ul></div>
<p class="chart-unit">Shares of monthly spending · ${escape(items[0].source)}</p>`;
}

// Horizontal share bars for a list of categories.
export function shareBars(items) {
  return `<ul class="sharebars">${items
    .map(
      (it) =>
        `<li><span class="share-label">${escape(it.name)}</span><span class="share-track"><span class="share-fill" style="width:${it.share}%"></span></span><span class="share-val">${it.share}%</span><span class="share-note">${escape(it.note)}</span></li>`,
    )
    .join('')}</ul>`;
}
