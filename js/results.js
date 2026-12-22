// Results chart: mACE (gap 1) per model, plotted x100 (= % of depth, since ACE is normalized by depth), raw vs + IPS, one panel per benchmark.
// Numbers are the paper's Table 1 (inside the predicted dynamic mask; accuracy after per-video scale-and-shift).
// Hover, focus or tap a model: a popup above its bars gives mACE and AbsRel, raw -> IPS. The card below is static
// (AbsRel change for all models), so nothing in the page flow changes on hover. No fetch: works from file://.
(function () {
  const MODELS = ['VGGT-Ω', 'DA3-Nested', 'MegaSaM'];
  const DATA = {
    sintel: {
      name: 'MPI Sintel', clips: 22, ticks: [0, 2, 4, 6],
      rows: {
        'VGGT-Ω':     { raw: [0.0365, 0.0705, 98.47, 0.01549], ips: [0.0351, 0.0704, 98.45, 0.01188], d: ['−3.9%', '−0.2%', '−0.03', '−23.3%'] },
        'DA3-Nested': { raw: [0.1282, 0.1812, 87.47, 0.03140], ips: [0.1272, 0.1802, 87.85, 0.02315], d: ['−0.7%', '−0.6%', '+0.38', '−26.3%'] },
        'MegaSaM':    { raw: [0.1448, 0.2015, 83.69, 0.05147], ips: [0.1416, 0.1986, 84.08, 0.03683], d: ['−2.2%', '−1.4%', '+0.39', '−28.4%'] },
      },
    },
    dr: {
      name: 'Dynamic Replica', clips: 29, ticks: [0, 0.5, 1, 1.5, 2],
      rows: {
        'VGGT-Ω':     { raw: [0.0428, 0.0659, 98.13, 0.01285], ips: [0.0423, 0.0657, 98.14, 0.00993], d: ['−1.2%', '−0.4%', '+0.01', '−22.7%'] },
        'DA3-Nested': { raw: [0.0676, 0.0940, 95.78, 0.01801], ips: [0.0666, 0.0929, 95.86, 0.01171], d: ['−1.5%', '−1.2%', '+0.08', '−35.0%'] },
        'MegaSaM':    { raw: [0.0724, 0.1002, 94.52, 0.01577], ips: [0.0709, 0.0980, 94.77, 0.01238], d: ['−2.1%', '−2.2%', '+0.24', '−21.5%'] },
      },
    },
  };
  const NS = 'http://www.w3.org/2000/svg';
  const W = 520, H = 330, M = { l: 64, r: 16, t: 34, b: 52 };
  const BAR = 24, GAP = 2;

  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const text = (parent, x, y, s, cls, anchor) => {
    const t = el('text', { x, y, class: cls, 'text-anchor': anchor || 'middle' }, parent);
    t.textContent = s;
    return t;
  };
  // Column with a 4 px rounded data end and a square base.
  const column = (x, y0, y1, w) => {
    const r = Math.min(4, (y0 - y1) / 2);
    return `M${x},${y0}V${y1 + r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + r}V${y0}Z`;
  };

  const card = document.getElementById('results-card');
  const S = 100;                                   // display scale of mACE: % of depth
  const fmtTick = v => String(v);
  let pinned = null;

  // Static card: AbsRel change for every model and benchmark (the full table is in "All numbers").
  function fillCard() {
    const h = document.createElement('p');
    h.className = 'results-card-title';
    h.textContent = 'AbsRel change with IPS (lower is better)';
    const table = document.createElement('table');
    table.className = 'results-card-table';
    table.innerHTML = '<thead><tr><th></th>' + MODELS.map(() => '<th></th>').join('') + '</tr></thead>';
    const head = table.tHead.rows[0];
    MODELS.forEach((m, i) => { head.cells[i + 1].textContent = m; });
    const body = document.createElement('tbody');
    ['sintel', 'dr'].forEach(k => {
      const tr = document.createElement('tr');
      const th = document.createElement('th'); th.scope = 'row'; th.textContent = DATA[k].name; tr.appendChild(th);
      MODELS.forEach(m => { const td = document.createElement('td'); td.textContent = DATA[k].rows[m].d[0]; tr.appendChild(td); });
      body.appendChild(tr);
    });
    table.appendChild(body);
    card.replaceChildren(h, table);
  }

  // Popup above the hovered pair: values lead, names follow.
  const tip = document.createElement('div');
  tip.className = 'results-tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  let active = null;

  function line(name, a, b, d) {
    const row = document.createElement('div'); row.className = 'results-tip-row';
    const k = document.createElement('span'); k.className = 'results-tip-name'; k.textContent = name;
    const v = document.createElement('span'); v.className = 'results-tip-value'; v.textContent = `${a} → ${b}`;
    const c = document.createElement('b'); c.textContent = d;
    row.append(k, v, c);
    return row;
  }

  function showTip(g) {
    if (active && active !== g) active.classList.remove('is-active');
    active = g; g.classList.add('is-active');
    const ds = DATA[g.dataset.key], row = ds.rows[g.dataset.model];
    const title = document.createElement('div'); title.className = 'results-tip-title';
    title.textContent = `${g.dataset.model} · ${ds.name}`;
    tip.replaceChildren(title, line('mACE ×100', (S * row.raw[3]).toFixed(2), (S * row.ips[3]).toFixed(2), row.d[3]),
                        line('AbsRel', row.raw[0].toFixed(4), row.ips[0].toFixed(4), row.d[0]));
    tip.hidden = false;
    const box = root.getBoundingClientRect(), top = g.querySelector('.results-value').getBoundingClientRect();
    const cx = top.left + top.width / 2 - box.left, w = tip.offsetWidth;
    tip.style.left = `${Math.max(0, Math.min(box.width - w, cx - w / 2))}px`;
    tip.style.top = `${top.top - box.top - tip.offsetHeight - 8}px`;
  }

  function hideTip() {
    if (active) active.classList.remove('is-active');
    active = null; pinned = null; tip.hidden = true;
  }

  function panel(key) {
    const ds = DATA[key];
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'results-svg', role: 'group', 'aria-label': `mACE on ${ds.name}` });
    const top = ds.ticks[ds.ticks.length - 1];
    const y = v => M.t + (1 - v / top) * (H - M.t - M.b);
    text(svg, M.l - 52, 18, `${ds.name}`, 'results-panel-title', 'start');
    text(svg, W - M.r, 18, 'mACE ×100 (% of depth) ↓', 'results-axis-title', 'end');
    ds.ticks.forEach(v => {
      el('line', { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v), class: v === 0 ? 'results-baseline' : 'results-grid' }, svg);
      text(svg, M.l - 8, y(v) + 4, fmtTick(v), 'results-tick', 'end');
    });
    const band = (W - M.l - M.r) / MODELS.length;
    MODELS.forEach((model, i) => {
      const row = ds.rows[model], cx = M.l + band * (i + 0.5);
      const g = el('g', { class: 'results-group', tabindex: 0, 'data-key': key, 'data-model': model,
        'aria-label': `${model} on ${ds.name}: mACE ×100 ${(S * row.raw[3]).toFixed(2)} raw, ${(S * row.ips[3]).toFixed(2)} with IPS (${row.d[3]}); AbsRel ${row.d[0]}.` }, svg);
      el('rect', { x: cx - band / 2 + 6, y: M.t - 6, width: band - 12, height: H - M.t - M.b + 6, rx: 8, class: 'results-hit' }, g);
      const x0 = cx - BAR - GAP / 2, x1 = cx + GAP / 2;
      el('path', { d: column(x0, y(0), y(S * row.raw[3]), BAR), class: 'results-bar-raw' }, g);
      el('path', { d: column(x1, y(0), y(S * row.ips[3]), BAR), class: 'results-bar-ips' }, g);
      text(g, cx, y(S * Math.max(row.raw[3], row.ips[3])) - 8, row.d[3], 'results-value');
      text(g, cx, H - M.b + 22, model, 'results-model');
      g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(g); });
      g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && pinned !== g) hideTip(); });
      g.addEventListener('focus', () => showTip(g));
      g.addEventListener('blur', () => { if (pinned !== g) hideTip(); });
      g.addEventListener('click', e => {           // touch: tap toggles; mouse: click pins
        e.stopPropagation();
        if (pinned === g) hideTip(); else { showTip(g); pinned = g; }
      });
    });
    return svg;
  }

  const root = document.getElementById('results-chart');
  if (!root || !card) return;
  ['sintel', 'dr'].forEach(k => root.appendChild(panel(k)));
  root.appendChild(tip);
  document.addEventListener('click', () => { if (pinned) hideTip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  window.addEventListener('resize', () => { if (active) showTip(active); });
  fillCard();
})();
