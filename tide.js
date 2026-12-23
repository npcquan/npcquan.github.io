// Interactive tidal-corrosion plot in the style of the COMSOL graphics window.
// Data: assets/tide-data.js (13 saved time steps exported from COMSOL).
{
  const D = window.TIDE, root = document.getElementById('tide');
  const cv = root.querySelector('canvas'), g = cv.getContext('2d');
  const range = root.querySelector('input[type=range]'), play = root.querySelector('.play'), read = root.querySelector('.read');
  const lut = D.lut.match(/../g).map(h => parseInt(h, 16)); // COMSOL "Rainbow", 256 steps
  const frames = {}, BLACK = '#000', RATE = '#b03f0c', GREY = '#6f7f84';
  let mode = 'film', step = 0, timer = 0, hover = null, geo;

  const load = k => new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0);
      const d = q.getImageData(0, 0, im.width, im.height), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const v = a[i] * 3; a[i] = lut[v]; a[i + 1] = lut[v + 1]; a[i + 2] = lut[v + 2]; }
      q.putImageData(d, 0, 0); frames[k] = c; ok();
    };
    im.src = D.img[k];
  });
  const at = (k, y) => { const a = D.cr[k], i = Math.max(1, a.findIndex(p => p[0] >= y)); const [y0, c0] = a[i - 1], [y1, c1] = a[i]; return c0 + (c1 - c0) * (y - y0) / (y1 - y0); };

  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, r = devicePixelRatio || 1;
    if (!w || !frames[mode]) return;
    cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    const small = w < 480; g.font = `${small ? 12 : 13}px "DejaVu Sans", Verdana, Geneva, sans-serif`; g.textBaseline = 'middle';
    const text = (s, x, y, al = 'left') => { g.textAlign = al; g.fillStyle = BLACK; g.fillText(s, x, y); };
    const top = 40, bot = h - 34, fx = small ? 34 : 48, fw = Math.round((bot - top) / 18); // same 0.5 : 9 proportions as the COMSOL geometry
    const title = small ? 'O₂ (mol/m³)' : 'O₂ concentration (mol/m³)';
    const bx = fx + fw + (small ? 14 : 26), bw = small ? 7 : 9, cx = Math.max(bx + bw + (small ? 44 : 58), fx + g.measureText(title).width + 24), cw = w - cx - 14;
    const Y = v => bot - (v - D.ymin) / (D.ymax - D.ymin) * (bot - top), X = v => cx + v / 1.4 * cw;
    geo = { inv: p => D.ymin + (bot - p) / (bot - top) * (D.ymax - D.ymin) };
    // concentration field
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(frames[mode], step * D.cols, 0, D.cols, D.rows, fx, top, fw, bot - top);
    g.strokeStyle = BLACK; g.lineWidth = 1; g.strokeRect(fx + .5, top + .5, fw - 1, bot - top - 1);
    // colour bar
    for (let i = 0; i < 256; i++) { g.fillStyle = `rgb(${lut[i * 3]},${lut[i * 3 + 1]},${lut[i * 3 + 2]})`; g.fillRect(bx, bot - (i + 1) / 256 * (bot - top), bw, (bot - top) / 256 + 1); }
    g.strokeRect(bx + .5, top + .5, bw - 1, bot - top - 1);
    for (const v of [0, .05, .1, .15, .2, .25]) { const y = bot - v / D.cmax * (bot - top); text(String(v), bx + bw + 5, y); }
    // profile frame
    g.strokeStyle = BLACK; g.strokeRect(cx + .5, top + .5, cw, bot - top - 1);
    for (const v of [-4, -2, 0, 2, 4]) { text(String(v), fx - 6, Y(v), 'right'); g.beginPath(); g.moveTo(cx, Y(v)); g.lineTo(cx + 5, Y(v)); g.stroke(); }
    for (const v of [0, .5, 1]) { text(String(v), X(v), bot + 13, 'center'); g.beginPath(); g.moveTo(X(v), bot); g.lineTo(X(v), bot - 5); g.stroke(); }
    // high and low water
    g.setLineDash([2, 3]); g.lineWidth = 1.4;
    for (const v of [0, 3.5]) { g.beginPath(); g.moveTo(fx, Y(v)); g.lineTo(fx + fw, Y(v)); g.moveTo(cx, Y(v)); g.lineTo(cx + cw, Y(v)); g.stroke(); }
    g.setLineDash([]); text('High water', cx + cw - 5, Y(3.5) - 11, 'right'); text('Low water', cx + cw - 5, Y(0) + 12, 'right');
    const line = (k, col, lw) => { g.beginPath(); D.cr[k].forEach(([y, c], i) => i ? g.lineTo(X(c), Y(y)) : g.moveTo(X(c), Y(y))); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
    if (mode === 'film') { line('m3', GREY, 1.6); line('m5', RATE, 2.6); } else line('m3', RATE, 2.6);
    // current water level
    const wy = Y(D.water[step]); g.fillStyle = BLACK; g.beginPath(); g.moveTo(fx - 1, wy); g.lineTo(fx - 9, wy - 5); g.lineTo(fx - 9, wy + 5); g.fill();
    text(`Time=${step * 2} h`, fx, 12); text(title, fx, 28);
    text(small ? 'Corrosion rate' : 'Corrosion rate, cycle average', cx, 12); text('(mm/year)', cx, 28);
    text('m', fx - 6, 28, 'right'); text('0.5 mm', fx + fw / 2, bot + 13, 'center');
    if (hover !== null) {
      const k = mode === 'film' ? 'm5' : 'm3', c = at(k, hover);
      g.fillStyle = RATE; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(c), Y(hover), 6, 0, 7); g.fill(); g.stroke();
      read.textContent = `${hover.toFixed(1)} m: ${c.toFixed(2)} mm/year`;
    } else read.textContent = `Hour ${step * 2} of 24, water ${D.water[step].toFixed(1)} m above low water`;
    range.setAttribute('aria-valuetext', `hour ${step * 2}`);
  }
  const set = i => { step = i; range.value = i; draw(); };
  const run = on => { clearInterval(timer); timer = on ? setInterval(() => set((step + 1) % 13), 900) : 0; play.textContent = on ? 'Pause' : 'Play'; };
  play.onclick = () => run(!timer);
  range.oninput = () => { run(false); set(+range.value); };
  root.querySelectorAll('input[name=film]').forEach(e => e.onchange = () => { mode = e.value; draw(); });
  const move = e => { const y = geo?.inv(e.offsetY); hover = y >= D.ymin && y <= 4 ? y : null; draw(); };
  cv.onpointermove = move; cv.onpointerdown = move; cv.onpointerleave = () => { hover = null; draw(); };
  const ro = new ResizeObserver(draw); ro.observe(cv);
  Promise.all([load('film'), load('base')]).then(() => { banner(D, frames.film); set(6); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) run(true); });
}

// Page banner: the same saved oxygen fields, one strip for every two hours of the tide.
function banner(D, field) {
  const cv = document.getElementById('banner'); if (!cv) return;
  const g = cv.getContext('2d'), W12 = D.water, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const level = t => { const i = Math.min(11, Math.floor(t)), f = t - i, p = k => W12[Math.max(0, Math.min(12, k))]; // smooth curve through the saved levels
    const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  let pos = still ? 12.5 : 0, t0 = 0;
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, r = devicePixelRatio || 1; if (!w) return;
    cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const top = w < 620 ? 104 : 78, u = (h - top) / 5.6, Y = v => top + (4 - v) * u, m = Math.max(26, w * .035), X = t => m + t / 12 * (w - 2 * m), sw = Math.max(9, 9 * u / 18);
    let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#04141d'); q.addColorStop(1, '#0a4656'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const path = () => { g.beginPath(); g.moveTo(0, Y(W12[0])); for (let t = 0; t <= 12; t += .1) g.lineTo(X(t), Y(level(t))); g.lineTo(w, Y(W12[12])); };
    path(); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); q = g.createLinearGradient(0, Y(3.5), 0, h); q.addColorStop(0, '#2a92ab99'); q.addColorStop(1, '#0a465633'); g.fillStyle = q; g.fill();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const y0 = (D.ymax - 4) / (D.ymax - D.ymin) * D.rows, y1 = (D.ymax + 1.6) / (D.ymax - D.ymin) * D.rows;
    for (let i = 0; i < 13; i++) {
      const near = Math.max(0, 1 - Math.abs(pos - i)); g.globalAlpha = still || pos > 12 ? 1 : .62 + .38 * near;
      g.drawImage(field, i * D.cols, y0, D.cols, y1 - y0, X(i) - sw / 2, Y(4), sw, Y(-1.6) - Y(4));
      g.globalAlpha = 1; g.strokeStyle = near > .5 ? '#fff' : '#ffffff66'; g.lineWidth = 1; g.strokeRect(X(i) - sw / 2 + .5, Y(4) + .5, sw - 1, h);
    }
    const levels = (v, name, dy) => { // high and low water
      g.setLineDash([7, 5]); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(w, Y(v)); g.stroke(); g.setLineDash([]);
      const x = X(0) + sw / 2 + 8; g.font = `600 ${w < 620 ? 13 : 15}px "Source Sans 3", system-ui, sans-serif`; g.textBaseline = 'middle';
      const tw = g.measureText(name).width; g.fillStyle = '#04141dcc'; g.fillRect(x - 5, Y(v) + dy - 10, tw + 10, 20); g.fillStyle = '#fff'; g.fillText(name, x, Y(v) + dy + 1); };
    levels(3.5, 'High water', 15); levels(0, 'Low water', w < 620 ? -15 : 15);
    path(); g.strokeStyle = '#d9f1ee'; g.lineWidth = 1.6; g.stroke();
    if (pos <= 12) { g.fillStyle = '#ff9a55'; g.beginPath(); g.arc(X(pos), Y(level(pos)), 5.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
  }
  const tick = t => { t0 ||= t; pos = (t - t0) / 1300; draw(); if (pos <= 12) requestAnimationFrame(tick); }; // one pass, then it rests
  new ResizeObserver(draw).observe(cv); still ? draw() : requestAnimationFrame(tick);
}
