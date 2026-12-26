const $ = s => document.querySelector(s);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const make = (tag, attrs = {}, parent) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent?.append(el);
  return el;
};

/* ---------- Header ---------- */
const root = document.documentElement;
const syncTheme = () => {
  const next = root.classList.contains('night') ? 'Day' : 'Night';
  $('#theme span').textContent = next;
  $('#theme').setAttribute('aria-label', next + ' theme');
};
syncTheme();
$('#theme').onclick = () => {
  root.classList.toggle('night');
  syncTheme();
  try { localStorage.swiftView = root.classList.contains('night') ? 'night' : 'day'; } catch {}
};
const menu = open => { $('#links').classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); };
$('#menu').onclick = () => menu(!$('#links').classList.contains('open'));
$('#links').onclick = () => menu(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#links').classList.contains('open')) { menu(false); $('#menu').focus(); }
});

/* ---------- River: the page travels downstream as you scroll ---------- */
const stream = $('#stream'), scene = $('.scene'), drop = $('#drop');
const wide = matchMedia('(min-width:1001px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const stops = [{ el: $('#hero') }, ...[...document.querySelectorAll('[data-stop]')].map(el => ({ el }))];
const tabs = [...document.querySelectorAll('nav a')];
let drawn = false;
// Tracing the river is slow, so phones, which don't show the stops, never do it.
function trace() {
  drawn = true;
  const length = stream.getTotalLength();
  const samples = Array.from({ length: 501 }, (_, i) => ({ at: i / 500 * length, p: stream.getPointAtLength(i / 500 * length) }));
  const nearest = y => samples.reduce((a, b) => Math.abs(b.p.y - y) < Math.abs(a.p.y - y) ? b : a);
  Object.assign(stops[0], nearest(80));
  stops.slice(1).forEach(stop => {
  const el = stop.el, s = nearest(+el.dataset.y), a = document.createElement('a');
  a.href = '#' + el.id;
  a.innerHTML = `<span>${el.dataset.stop}</span><i></i>`;
  a.style.left = s.p.x / 2.67 + '%';
  a.style.top = s.p.y / 8 + '%';
  if (s.p.x < 118) a.className = 'right';
  $('#stops').append(a);
  Object.assign(stop, s, { link: a });
  });
}
let tops = [], size = {}, queued = false;
function measure() {
  size = { w: scene.offsetWidth, h: scene.offsetHeight, view: innerHeight - $('.bar').offsetHeight };
  tops = stops.map(s => s.el.getBoundingClientRect().top + scrollY - innerHeight * .4);
  tops[0] = 0;
  const end = root.scrollHeight - innerHeight;
  tops = tops.map(t => Math.min(t, end));
  draw();
}
function draw() {
  queued = false;
  let i = 0;
  while (i < tops.length - 1 && scrollY >= tops[i + 1]) i++;
  const id = stops[i].el.id, here = '#' + (id === 'check' || id === 'files' ? 'area' : id);
  tabs.forEach(a => a.getAttribute('href') === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (!wide.matches) return;
  if (!drawn) trace();
  const next = stops[i + 1];
  const t = next && !calm.matches ? Math.max(0, Math.min(1, (scrollY - tops[i]) / Math.max(1, tops[i + 1] - tops[i]))) : 0;
  const at = next ? stops[i].at + (next.at - stops[i].at) * t : stops[i].at;
  const p = stream.getPointAtLength(at), y = p.y / 800 * size.h;
  const top = i === 0 && t === 0 ? 0 : Math.max(0, Math.min(size.h - size.view, y - size.view * .5));
  scene.style.transform = `translateY(${-top}px)`;
  drop.style.transform = `translate(${p.x / 267 * size.w}px,${y}px)`;
  stops.forEach((s, k) => s.link && (k === i ? s.link.setAttribute('aria-current', 'true') : s.link.removeAttribute('aria-current')));
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
addEventListener('scroll', queue, { passive: true });
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);

/* ---------- Boundary tool ---------- */
const W = 35.6, E = 39.2, S = 10.6, N = 13.1, VW = 1000, VH = 709;
const X = lon => (lon - W) / (E - W) * VW, Y = lat => (N - lat) / (N - S) * VH;
const grids = {
  merra: { dx: .625, dy: .5, off: 0, name: 'MERRA-2 or GEOS-IT' },
  imerg: { dx: .1, dy: .1, off: .05, name: 'IMERG Final' }
};
const start = [[36.78, 11.68], [36.98, 12.28], [37.28, 12.72], [37.68, 12.74], [38.02, 12.42], [38.22, 11.86], [38.08, 11.42], [37.6, 11.13], [37.08, 10.95], [36.83, 11.22]];
let ring = start.map(p => [...p]), grid = 'merra';

// Area of the boundary inside one cell (clip to each edge, then shoelace).
function overlap(poly, w, s, e, n) {
  for (const [axis, limit, sign] of [[0, w, 1], [0, e, -1], [1, s, 1], [1, n, -1]]) {
    const out = [];
    poly.forEach((b, i) => {
      const a = poly[(i || poly.length) - 1], da = (a[axis] - limit) * sign, db = (b[axis] - limit) * sign;
      if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      if (db >= 0) out.push(b);
    });
    poly = out;
    if (!poly.length) return 0;
  }
  return Math.abs(poly.reduce((sum, p, i) => { const q = poly[(i + 1) % poly.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
}
function inside(poly, x, y) {
  let hit = false;
  poly.forEach((a, i) => { const b = poly[(i || poly.length) - 1]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; });
  return hit;
}
function crosses(poly) {
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), n = poly.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (!i && j === n - 1) continue;
    const a = poly[i], b = poly[i + 1], c = poly[j], d = poly[(j + 1) % n];
    if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) return true;
  }
  return false;
}
function select(poly, g) {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), cells = [];
  const first = (v, d) => Math.round((v - g.off) / d) - 1, last = (v, d) => Math.round((v - g.off) / d) + 1;
  for (let j = first(Math.min(...ys), g.dy); j <= last(Math.max(...ys), g.dy); j++)
    for (let i = first(Math.min(...xs), g.dx); i <= last(Math.max(...xs), g.dx); i++) {
      const lon = i * g.dx + g.off, lat = j * g.dy + g.off;
      const part = overlap(poly, lon - g.dx / 2, lat - g.dy / 2, lon + g.dx / 2, lat + g.dy / 2) / (g.dx * g.dy);
      if (part > 1e-9) cells.push({ lon, lat, part, centre: inside(poly, lon, lat) });
    }
  return cells;
}
window.swiftSelect = (poly, name) => select(poly, grids[name]); // used by the parity check

const box = (c, g) => `M${X(c.lon - g.dx / 2).toFixed(1)} ${Y(c.lat + g.dy / 2).toFixed(1)}h${(g.dx / (E - W) * VW).toFixed(2)}v${(g.dy / (N - S) * VH).toFixed(2)}h-${(g.dx / (E - W) * VW).toFixed(2)}z`;
const bins = [.16, .28, .4, .52].map(o => make('path', { 'fill-opacity': o, 'stroke-opacity': .7 }, $('#cells')));
const knobs = start.map((_, i) => {
  const g = make('g', { tabindex: 0, role: 'button', 'aria-label': `Corner ${i + 1} of ${start.length}. Use the arrow keys to move it.` }, $('#handles'));
  make('circle', { class: 'hit' }, g); make('circle', { class: 'knob' }, g);
  return g;
});
$('#lake').setAttribute('d', geo.lake); $('#flow').setAttribute('d', geo.rivers);

// The station list, numbered from the south-west corner like SWIFT's own.
let listed = [], every = false;
function list() {
  const digits = grid === 'imerg' ? 2 : 3, short = 5, more = listed.length > short;
  $('#celllist').innerHTML = listed.slice(0, every ? undefined : short).map((c, i) => `<tr><th scope="row">Grid${String(i + 1).padStart(4, '0')}</th><td>${c.lat.toFixed(digits)}</td><td>${c.lon.toFixed(digits)}</td><td>${(c.part * 100).toFixed(1)}%</td></tr>`).join('');
  $('#allcells').hidden = !more;
  $('#allcells').textContent = every ? 'Show fewer' : `Show all ${listed.length}`;
  $('#allcells').setAttribute('aria-expanded', every);
}
$('#allcells').onclick = () => { every = !every; list(); };

let speak;
function render() {
  const g = grids[grid], bad = crosses(ring), cells = bad ? [] : select(ring, g), out = cells.filter(c => !c.centre).length;
  $('#basin').setAttribute('d', 'M' + ring.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L') + 'Z');
  bins.forEach((b, k) => b.setAttribute('d', cells.filter(c => Math.min(3, Math.floor(c.part * 4)) === k).map(c => box(c, g)).join('')));
  $('#centres').innerHTML = cells.map(c => `<circle class="${c.centre ? '' : 'out'}" cx="${X(c.lon).toFixed(1)}" cy="${Y(c.lat).toFixed(1)}" r="${grid === 'imerg' ? 1.8 : 5.5}"/>`).join('');
  knobs.forEach((k, i) => k.setAttribute('transform', `translate(${X(ring[i][0])} ${Y(ring[i][1])})`));
  $('#mapkey').textContent = bad ? '' : 'Darker cells have more of their area inside the boundary. ' + (grid === 'imerg' ? 'Dots mark cell centres.' : 'A solid dot is a cell centre inside the boundary; a hollow dot is one outside.');
  const text = bad ? 'This boundary crosses itself. Move a corner back to continue. SWIFT asks for a valid outline too.'
    : `<strong>${cells.length} ${cells.length === 1 ? 'cell' : 'cells'}</strong> from ${g.name}. ` + (out ? `${out} ${out === 1 ? 'has its' : 'have their'} centre outside the boundary, so a centre-only selection would miss ${out === 1 ? 'it' : 'them'}.` : 'Every centre falls inside the boundary.');
  listed = cells;
  list();
  clearTimeout(speak);
  $('#readout').setAttribute('aria-live', 'off');
  $('#readout').innerHTML = text;
  speak = setTimeout(() => { $('#readout').setAttribute('aria-live', 'polite'); $('#readout').innerHTML = text; }, 500);
}
function mesh() {
  const g = grids[grid]; let d = '';
  for (let x = Math.ceil((W - g.off) / g.dx - .5) * g.dx + g.off + g.dx / 2 - g.dx; x < E; x += g.dx) if (x > W) d += `M${X(x).toFixed(1)} 0V${VH}`;
  for (let y = Math.ceil((S - g.off) / g.dy - .5) * g.dy + g.off + g.dy / 2 - g.dy; y < N; y += g.dy) if (y > S) d += `M0 ${Y(y).toFixed(1)}H${VW}`;
  $('#mesh').setAttribute('d', d);
}
const clampLon = v => Math.max(W + .05, Math.min(E - .05, v)), clampLat = v => Math.max(S + .05, Math.min(N - .05, v));
const locate = e => { const r = $('#map').getBoundingClientRect(); return [W + (e.clientX - r.left) / r.width * (E - W), N - (e.clientY - r.top) / r.height * (N - S)]; };
let frame;
const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };
knobs.forEach((k, i) => {
  let off = [0, 0]; // keep the corner where it was gripped, so it doesn't jump
  k.onpointerdown = e => { const at = locate(e); off = [ring[i][0] - at[0], ring[i][1] - at[1]]; k.setPointerCapture(e.pointerId); e.preventDefault(); k.focus({ preventScroll: true }); };
  k.onpointermove = e => { if (k.hasPointerCapture(e.pointerId)) { const [x, y] = locate(e); ring[i] = [clampLon(x + off[0]), clampLat(y + off[1])]; soon(); } };
  k.onkeydown = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d) { e.preventDefault(); ring[i] = [clampLon(ring[i][0] + d[0] * .05), clampLat(ring[i][1] + d[1] * .05)]; render(); }
  };
});
let grab;
$('#basin').onpointerdown = e => { if (e.pointerType === 'touch') return; grab = { at: locate(e), ring: ring.map(p => [...p]) }; $('#basin').setPointerCapture(e.pointerId); e.preventDefault(); };
$('#basin').onpointermove = e => {
  if (!grab) return;
  const now = locate(e), lons = grab.ring.map(p => p[0]), lats = grab.ring.map(p => p[1]);
  const dx = Math.max(W + .05 - Math.min(...lons), Math.min(E - .05 - Math.max(...lons), now[0] - grab.at[0]));
  const dy = Math.max(S + .05 - Math.min(...lats), Math.min(N - .05 - Math.max(...lats), now[1] - grab.at[1]));
  ring = grab.ring.map(p => [p[0] + dx, p[1] + dy]); soon();
};
$('#basin').onpointerup = $('#basin').onpointercancel = $('#basin').onlostpointercapture = () => grab = null;
document.querySelectorAll('[name=grid]').forEach(r => { r.onchange = () => { grid = r.value; mesh(); render(); }; if (r.checked) grid = r.value; });
$('#reset').onclick = () => { ring = start.map(p => [...p]); render(); };
new ResizeObserver(([e]) => {
  const unit = VW / Math.max(1, e.contentRect.width); // keep corners finger-sized at any width
  knobs.forEach(k => { k.children[0].setAttribute('r', 22 * unit); k.children[1].setAttribute('r', 7 * unit); });
}).observe($('#map'));
mesh(); render();

/* ---------- Rainfall record ---------- */
const days = robit.map((_, i) => new Date(Date.UTC(1990, 0, 1 + i)));
for (let y = 1990; y <= 2013; y++) $('#year').add(new Option(y, y));
const longest = (values, test) => { let run = 0, best = 0; values.forEach(v => { run = test(v) ? run + 1 : 0; best = Math.max(best, run); }); return best; };
let shown = { from: 0, values: robit };
function rainfall() {
  const year = +$('#year').value, from = year ? days.findIndex(d => d.getUTCFullYear() === year) : 0;
  const values = year ? robit.slice(from, from + (year % 4 ? 365 : 366)) : robit;
  shown = { from, values };
  const L = 44, R = 740, x = i => L + (i + .5) / values.length * (R - L), step = Math.max(...values) > 60 ? 40 : 20, top = Math.ceil(Math.max(...values) / step) * step, y = v => 230 - v / top * 190;
  let s = '<text x="44" y="22">mm per day</text>';
  for (let v = 0; v <= top; v += step) s += `<path class="grid" d="M${L} ${y(v)}H${R}"/><text x="36" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  if (year) months.forEach((m, i) => s += `<text x="${x((Date.UTC(year, i, 15) - days[from]) / 864e5)}" y="256" text-anchor="middle">${m}</text>`);
  else for (let k = 1990; k <= 2010; k += 5) s += `<text x="${x((Date.UTC(k, 6, 1) - days[0]) / 864e5)}" y="256" text-anchor="middle">${k}</text>`;
  s += `<path class="bars" stroke-width="${year ? 1.5 : .7}" d="${values.map((v, i) => v ? `M${x(i).toFixed(2)} 230V${y(v).toFixed(1)}` : '').join('')}"/><path class="cursor" d=""/>`;
  $('#rain').innerHTML = `<svg viewBox="0 0 750 268" role="img" aria-label="Daily rainfall at Robit, ${year || '1990 to 2013'}. The totals are listed below the chart.">${s}</svg>`;
  $('#rainday').textContent = 'Point at the chart to read a day.';
  const total = values.reduce((a, b) => a + b, 0), peak = Math.max(...values);
  $('#rainstats').innerHTML = [['Total rainfall', total.toLocaleString('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mm'], ['Wet days', values.filter(v => v >= 1).length.toLocaleString('en')], ['Wettest day', peak.toFixed(1) + ' mm'], ['Longest dry spell', longest(values, v => v < 1) + ' days']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
}
$('#rain').onpointermove = $('#rain').onpointerdown = e => {
  const r = $('#rain svg').getBoundingClientRect(), at = ((e.clientX - r.left) / r.width * 750 - 44) / 696, n = shown.values.length;
  const i = Math.max(0, Math.min(n - 1, Math.floor(at * n))), px = 44 + (i + .5) / n * 696;
  $('#rain .cursor').setAttribute('d', `M${px} 40V230`);
  $('#rainday').textContent = `${days[shown.from + i].toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}: ${shown.values[i].toFixed(1)} mm`;
};
$('#year').onchange = rainfall;

/* ---------- File viewer ---------- */
Object.entries(files).forEach(([name, [note, text]], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name;
  b.onclick = () => {
    [...$('#filelist').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#filenote').textContent = note; $('#filetext').textContent = text;
  };
  $('#filelist').append(b);
  if (!i) b.click();
});

/* ---------- Validation chart ---------- */
const units = { tmp_max_ave: '°C', tmp_min_ave: '°C', pcp_ave: 'mm', slr_ave: 'MJ/m² per day', wnd_ave: 'm/s' };
function plot() {
  const key = $('#stat').value, [pub, own] = spain[$('#site').value][key], unit = units[key];
  const low = Math.min(...pub), high = Math.max(...pub), step = [.5, 1, 2, 5, 10, 20, 25, 50].find(s => (Math.ceil(high / s) - Math.floor(low / s)) <= 6) || 50;
  const a = key === 'pcp_ave' ? 0 : Math.floor(low / step) * step, b = Math.ceil(high / step) * step;
  const px = i => 62 + i * 60, py = v => 270 - (v - a) / (b - a) * 210;
  let s = '';
  for (let v = a; v <= b + 1e-9; v += step) s += `<path class="grid" d="M44 ${py(v)}H740"/><text x="36" y="${py(v) + 5}" text-anchor="end">${+v.toFixed(1)}</text>`;
  months.forEach((m, i) => s += `<text x="${px(i)}" y="300" text-anchor="middle">${m}</text>`);
  s += `<text x="44" y="24">${unit}</text><path class="pub" d="M250 19h34"/><text class="key" x="294" y="24">Published value</text><circle class="swift" cx="490" cy="19" r="6"/><text class="key" x="506" y="24">SWIFT 2.1</text>`;
  s += `<path class="pub" d="M${pub.map((v, i) => px(i) + ' ' + py(v)).join('L')}"/>`;
  own.forEach((v, i) => s += `<circle class="swift" cx="${px(i)}" cy="${py(v)}" r="6"><title>${months[i]}: published ${pub[i]}, SWIFT ${v} ${unit}</title></circle>`);
  const name = $('#stat').selectedOptions[0].text;
  $('#plot').innerHTML = `<svg viewBox="0 0 750 312" role="img" aria-label="${name} by month. SWIFT’s 12 points sit on the published line.">${s}</svg>`;
  const gap = Math.max(...pub.map((v, i) => Math.abs(v - own[i])));
  $('#plotnote').textContent = `Largest difference in any month here: ${gap < .001 ? 'less than 0.001' : gap.toFixed(3)} ${unit}.`;
}
$('#stat').onchange = $('#site').onchange = plot;
plot();
rainfall();

/* ---------- Citation ---------- */
const cite = {
  text: 'Antony Kishoare J (2026). SWIFT: SWAT+ Input File Tool (v2.1.0) [Software]. Zenodo. https://doi.org/10.5281/zenodo.19425949',
  bib: `@software{swift2026v21,
  year = {2026},
  version = {2.1.0},
  author = {{Antony Kishoare J}},
  title = {{SWIFT: SWAT+ Input File Tool}},
  publisher = {Zenodo},
  doi = {10.5281/zenodo.19425949},
  url = {https://doi.org/10.5281/zenodo.19425949}
}`
};
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  try { await navigator.clipboard.writeText(cite[b.dataset.copy]); $('#copied').textContent = b.dataset.copy === 'bib' ? 'BibTeX copied' : 'Citation copied'; }
  catch { getSelection().selectAllChildren($('#citation')); $('#copied').textContent = 'Your browser blocked copying. The citation is selected, so press Ctrl+C.'; }
});
measure();

/* ---------- Links to sections of the previous site still land in the right place ---------- */
const moved = { workflow: 'area', features: 'check', demo: 'files', methods: 'evidence', validation: 'evidence', docs: 'start', about: 'cite' };
const forward = () => { const id = moved[location.hash.slice(1)]; if (id) location.replace('#' + id); };
addEventListener('hashchange', forward);
forward();
