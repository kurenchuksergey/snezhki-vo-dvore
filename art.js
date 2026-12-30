/* Рисованные персонажи и фон лобби. Свет всегда слева сверху. Каждая форма получает тень с правого нижнего края, блик с левого верхнего,
   фактуру материала внутри и контур. Начало координат между ступнями, рост персонажа около 120 */
const Art = (() => {
const INK = '#241d47', TAU = Math.PI * 2;
let g = null; // холст, на котором сейчас рисуем
let OPT = {}; // облик: back со спины, bald без шапки, hat своя шапка поверх, coat, skin, hair, beard
let LAYER = 4; // для показа по слоям: 1 силуэт, 2 свет и тень, 3 фактура, 4 контур и лицо

/* ---------- Инструменты ---------- */
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') };
const dark = (c, k = .34) => mix(c, '#2a1650', k), lite = (c, k = .36) => mix(c, '#fff6e2', k);
const path = d => d instanceof Path2D ? d : new Path2D(d);
const oval = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, TAU); return p };
const box = (x, y, w, h, r = 4) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p };
// полоска вдоль края: всё, что внутри формы, но вне её сдвинутой копии
function rim(p, dx, dy, c, a = 1) { const q = new Path2D(); q.rect(-2000, -2000, 4000, 4000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -dx, -dy])); g.save(); g.globalAlpha *= a; g.fillStyle = c; g.fill(q, 'evenodd'); g.restore() }
function form(d, c, o = {}) {
  const p = path(d); g.save(); g.fillStyle = c; g.fill(p); g.clip(p);
  if (o.under) o.under();
  if (LAYER > 1) rim(p, o.s ?? 5, (o.s ?? 5) * .7, o.sh || dark(c)); if (LAYER > 1) rim(p, -(o.h ?? 2), -(o.h ?? 2) * .9, o.hi || lite(c), .85);
  if (o.tex && LAYER > 2) o.tex(); g.restore();
  if (o.line !== 0 && LAYER > 3) { g.strokeStyle = o.ink || INK; g.lineWidth = o.line || 2; g.lineJoin = 'round'; g.stroke(p) }
}
function stroke(c, w, d, cap = 'round') { if (c == INK && LAYER < 4) return; g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(path(d)) }
const dot = (x, y, a, c, b = a) => { g.fillStyle = c; g.fill(oval(x, y, a, b)) };
const flat = (c, d) => { g.fillStyle = c; g.fill(path(d)) };
// рука, нога, шея: толстая линия с контуром, тенью и бликом
function limb(d, w, c, tex) {
  stroke(INK, w + 4, d); stroke(c, w, d);
  g.save(); g.translate(w * .2, w * .16); stroke(dark(c), w * .56, d); g.restore(); stroke(c, w * .55, d); g.save(); g.translate(-w * .2, -w * .18); stroke(lite(c), w * .16, d); g.restore(); if (tex) tex();
}
// мех: гряда комков с тенью снизу
function fur(pts, r, c = '#ffffff') { if (LAYER > 3) for (const [x, y] of pts) dot(x, y, r + 1.6, INK); for (const [x, y] of pts) dot(x, y, r, dark(c, .2)); for (const [x, y] of pts) dot(x - r * .16, y - r * .2, r * .84, c) }
const row = (x1, y1, x2, y2, n, bend = 0) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * bend + (i % 2 ? .8 : -.6)] });
// лохматый овал
function shaggy(x, y, a, b, n = 26, amp = 2.6) { const p = new Path2D(); for (let i = 0; i <= n; i++) { const t = i / n * TAU, u = (i - .5) / n * TAU, k = 1 + amp / a; if (i) p.quadraticCurveTo(x + Math.cos(u + .06) * a * k, y + Math.sin(u + .06) * b * k, x + Math.cos(t) * a, y + Math.sin(t) * b); else p.moveTo(x + a, y) } p.closePath(); return p }
// шерстинки внутри формы
function hairs(x, y, a, b, n, c, len = 5) { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const t = r() * TAU, k = Math.sqrt(r()), X = x + Math.cos(t) * a * k, Y = y + Math.sin(t) * b * k; stroke(c, .9, `M${X} ${Y}q${1 + r() * 1.5} ${len * .6} ${(X - x) / a * 3} ${len}`) } }
function knit(x, y, w, h, c) { for (let j = 0; j * 4.2 < h; j++)for (let i = 0; i * 4.4 < w; i++) { const X = x + i * 4.4 + (j % 2) * 2.2, Y = y + j * 4.2; stroke(c, 1, `M${X - 1.6} ${Y - 1.4}L${X} ${Y + 1.2}L${X + 1.6} ${Y - 1.4}`) } }
const shadow = (a = 34, b = 8, x = 9) => { const q = g.createRadialGradient(x, 2, 2, x, 2, a); q.addColorStop(0, '#5a4d9e99'); q.addColorStop(1, '#5a4d9e00'); g.save(); g.translate(0, 2); g.scale(1, b / a); g.translate(0, -2); g.fillStyle = q; g.fill(oval(x, 2, a)); g.restore() };
function star(x, y, r, c) { flat(c, `M${x} ${y - r}q${r * .12} ${r * .88} ${r} ${r}q${-r * .88} ${r * .12} ${-r} ${r}q${-r * .12} ${-r * .88} ${-r} ${-r}q${r * .88} ${-r * .12} ${r} ${-r}z`) }
function ball(x, y, r) { form(oval(x, y, r), '#ffffff', { s: r * .5, sh: '#b9b4ea', h: 0, line: 1.8 }); dot(x - r * .3, y - r * .35, r * .22, '#e9f3ff') }

/* ---------- Лицо: одно на всех, меняются цвет и размер ---------- */
function eye(x, y, r, mood, side, o) {
  if (LAYER < 4 || OPT.back) return;
  if (mood == 'ko') return stroke(INK, 2.6, `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`);
  if (mood == 'dizzy') { dot(x, y, r * 1.1, '#fff'); let d = `M${x} ${y}`; for (let a = 0; a < 11; a += .5) d += `L${x + Math.cos(a) * a * r * .1} ${y + Math.sin(a) * a * r * .1}`; return stroke(INK, 1.7, d) }
  if (mood == 'ouch') return stroke(INK, 2.6, `M${x + side * r} ${y - r * .9}L${x - side * r * .8} ${y}L${x + side * r} ${y + r * .9}`);
  if (mood == 'laugh') return stroke(INK, 2.8, `M${x - r} ${y + r * .4}Q${x} ${y - r * 1.2} ${x + r} ${y + r * .4}`);
  const lid = mood == 'angry' ? .34 : o.lid || 0, w = oval(x, y, r, r * 1.16); g.save(); g.fillStyle = '#fff'; g.fill(w); g.clip(w);
  dot(x, y - r * 1.1, r * 1.3, '#c9c4ea', r * .55);
  const q = g.createLinearGradient(0, y - r * .6, 0, y + r); q.addColorStop(0, dark(o.iris, .5)); q.addColorStop(1, lite(o.iris, .3)); g.fillStyle = q; g.fill(oval(x - r * .12, y + r * .1, r * .72, r * .84));
  if (o.slit) g.fillStyle = INK, g.fill(oval(x - r * .12, y + r * .1, r * .16, r * .7)); else dot(x - r * .12, y + r * .1, r * .4, INK, r * .48);
  dot(x - r * .4, y - r * .32, r * .25, '#fff'); dot(x + r * .18, y + r * .48, r * .13, '#ffffffcc');
  if (lid) { g.fillStyle = o.skin; g.fillRect(x - r * 2, y - r * 2, r * 4, r * (.86 + lid * 1.5)) } g.restore();
  const Y = lid ? y - r * 1.14 + r * lid * 1.5 : y - r * 1.05; stroke(INK, 2.2, `M${x - r * 1.05} ${lid ? Y : y - r * .35}Q${x} ${lid ? Y - .6 : Y - r * .25} ${x + r * 1.05} ${lid ? Y : y - r * .35}`); stroke(o.crease || dark(o.skin, .22), 1.1, `M${x - r * .7} ${y + r * 1.35}q${r * .7} ${r * .3} ${r * 1.4} 0`);
}
function brows(x, y, gap, r, mood, c, w = 3) { if (OPT.back) return; if (['fear', 'sad', 'dizzy', 'ko'].includes(mood)) mood = 'ouch'; for (const s of [-1, 1]) { const k = mood == 'angry' ? 3.4 : mood == 'ouch' ? -2.4 : -.6, a = x + s * (gap - r), b = x + s * (gap + r); stroke(c, w, `M${a} ${y + k}Q${x + s * gap} ${y - 2.2} ${b} ${y - k * .5}`) } }
function mouth(x, y, r, mood) {
  if (OPT.back) return; if (mood == 'sad') return stroke(INK, 2.1, `M${x - r * .7} ${y + 2}Q${x} ${y - r * .5} ${x + r * .7} ${y + 2}`); if (['fear', 'dizzy', 'ko'].includes(mood)) mood = 'ouch';
  if (mood == 'laugh' || mood == 'angry') { const d = mood == 'laugh' ? `M${x - r} ${y - 1}Q${x} ${y + 1} ${x + r} ${y - 1}Q${x + r * .7} ${y + r * 1.3} ${x} ${y + r * 1.25}Q${x - r * .7} ${y + r * 1.3} ${x - r} ${y - 1}z` : `M${x - r * .8} ${y + 1}Q${x} ${y - r * .7} ${x + r * .8} ${y + 1}L${x + r * .6} ${y + r * .6}Q${x} ${y + r * .2} ${x - r * .6} ${y + r * .6}z`; const p = path(d); g.save(); g.fillStyle = '#5a1633'; g.fill(p); g.clip(p); g.fillStyle = '#fff'; g.fillRect(x - r, y - r, r * 2, mood == 'laugh' ? r * 1.25 : r * .95); if (mood == 'laugh') dot(x, y + r * 1.35, r * .6, '#ff7a8a', r * .5); g.restore(); return stroke(INK, 1.8, p) }
  if (mood == 'ouch') { form(oval(x, y + 2, r * .5, r * .6), '#5a1633', { line: 1.8, h: 0 }); return }
  stroke(INK, 2.1, `M${x - r * .7} ${y}Q${x + r * .1} ${y + r * .75} ${x + r * .85} ${y - r * .25}`); stroke(INK, 1.4, `M${x + r * .75} ${y - r * .5}q${r * .3} ${r * .2} ${r * .1} ${r * .5}`);
}
const blush = (x, y, gap, c = '#ff7d7d') => { if (OPT.back) return; for (const s of [-1, 1]) { const q = g.createRadialGradient(x + s * gap, y, 0, x + s * gap, y, 7); q.addColorStop(0, c + 'aa'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fill(oval(x + s * gap, y, 7, 5)) } };

const bob = t => Math.sin(t * 2.2) * 1.2;
const mitten = (x, y, c, s = 1) => { form(oval(x + s * 5.5, y - 3, 3.6, 4.6, s * .5), c, { s: 2, h: 1 }); form(oval(x, y, 7, 7.6), c, { s: 3, h: 1.6, tex: () => knit(x - 7, y - 6, 14, 14, dark(c, .22)) }) };

/* ---------- Персонажи ---------- */
const ART = {
  ded: { name: 'Дед у ёлки', note: 'Стоит в лобби. Ушанка с торчащим ухом, седые усы и брови, ватник, валенки. Спокоен, возмущается (angry) и смягчается (laugh).',
    draw(m, t) {
      shadow(38, 9); const b = bob(t) * .5, up = m == 'angry', C = '#56607a', CD = dark(C, .4), S = '#f3c09a', W = '#eceaf4', fu = '#8a6a52';
      for (const s of [-1, 1]) { form(box(s * 11 - 8, -34, 16, 18, 4), '#3d3a52', { s: 4 }); form(`M${s * 11 - 9} -22h18v14q5 2 4 9h-24q-3 -10 2 -12z`, '#a39db2', { s: 4, tex: () => hairs(s * 11, -9, 12, 10, 14, '#7d778f', 3) }) }
      const hand = (x, y) => form(oval(x, y, 6.2, 6), S, { s: 3, sh: '#dc9a78' });
      if (up) { limb('M-23 -60Q-40 -62 -43 -80', 13, C); hand(-44, -87) } else { limb('M-23 -60Q-36 -50 -33 -38', 13, C); hand(-33, -33) }
      form('M-25 -68Q-34 -46 -31 -24Q0 -14 31 -24Q34 -46 25 -68Q0 -78 -25 -68Z', C, { s: 10, tex: () => { for (const x of [-22, -12, 12, 22]) stroke(CD, 1.5, `M${x * .8} -70Q${x * 1.1} -46 ${x * 1.2} -22`) } });
      stroke(INK, 2.2, 'M0 -70V-20'); for (const y of [-56, -43, -30]) form(oval(5.5, y, 2.7, 2.7), '#d8c39a', { s: 1.2, line: 1.4 }); form(box(12, -42, 12, 9, 2), dark(C, .14), { s: 2, line: 1.5 });
      if (up) { limb('M23 -60Q40 -62 43 -80', 13, C); hand(44, -87) } else { limb('M23 -60Q36 -50 33 -38', 13, C); hand(33, -33) }
      g.save(); g.translate(0, b); if (up) g.rotate(Math.sin(t * 9) * .03);
      form('M-19 -72Q0 -60 19 -72Q24 -62 14 -58Q0 -52 -14 -58Q-24 -62 -19 -72Z', '#d99a2b', { s: 3, tex: () => knit(-20, -72, 40, 14, '#a86f18') });
      form('M-22 -96Q-23 -74 -11 -69Q0 -65 11 -69Q23 -74 22 -96Q18 -110 0 -110Q-18 -110 -22 -96Z', S, { s: 6, sh: '#dc9a78' });
      for (const s of [-1, 1]) { eye(s * 8.5, -89, 4.2, m, s, { iris: '#6f86a8', skin: '#e9b18b', lid: up ? 0 : .16 }); stroke('#c98a66', 1.1, `M${s * 15} -89l${s * 4} -1.4M${s * 15} -86.500l${s * 4} 1`) }
      for (const s of [-1, 1]) stroke(INK, 6.4, `M${s * 3.6} ${up ? -95 : -98}Q${s * 9} -101 ${s * 15} ${up ? -100 : -96}`), stroke(W, 4, `M${s * 3.6} ${up ? -95 : -98}Q${s * 9} -101 ${s * 15} ${up ? -100 : -96}`);
      if (up) form(oval(0, -71.5, 6.4, 5.4), '#5a1633', { line: 1.8, h: 0, under: () => dot(0, -67.5, 4, '#ff7a8a', 2.4) }); else if (m == 'laugh') mouth(0, -72.5, 5.5, 'laugh');
      form('M0 -80Q-8 -84 -17 -76Q-21 -72 -18 -70Q-8 -72 0 -75.500Q8 -72 18 -70Q21 -72 17 -76Q8 -84 0 -80Z', W, { s: 3, sh: '#b4aed0', tex: () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stroke('#c6c0de', 1, `M${s * (3 + i * 3.6)} -79q${s * 2} 3 ${s * 2} 6`) } });
      form(oval(0, -83, 5, 4.2), '#f0a184', { s: 2, h: 1.2, line: 1.6 });
      // ушанка: одно ухо висит, другое торчит
      form('M-22 -104Q-32 -98 -31 -82Q-29 -76 -23 -78Q-20 -90 -19 -102Z', fu, { s: 4, tex: () => hairs(-26, -90, 6, 12, 14, lite(fu, .2), 4) }); form('M20 -108Q34 -110 41 -119Q46 -112 38 -103Q30 -97 21 -99Z', fu, { s: 4, tex: () => hairs(32, -108, 9, 6, 12, lite(fu, .2), 3) });
      form('M-24 -108Q-25 -132 0 -133Q25 -132 24 -108Z', '#4a5169', { s: 7, tex: () => stroke('#363c52', 1.5, 'M0 -133V-110') }); form('M-26 -118Q0 -126 26 -118Q29 -106 25 -101Q0 -108 -25 -101Q-29 -106 -26 -118Z', fu, { s: 5, tex: () => hairs(0, -111, 24, 7, 34, lite(fu, .22), 4) });
      g.restore();
    } },
  red: { name: 'Наш боец', note: 'Стёганый пуховик, вязаная шапка с петлями, меховая опушка, варежки. Видны веснушки и пар изо рта.',
    draw(m, t) {
      shadow(); const up = m == 'angry', b = bob(t);
      for (const s of [-1, 1]) { form(box(s * 11 - 8, -32, 16, 20, 5), '#3b3a78', { tex: () => stroke('#59599e', 1.2, `M${s * 11 - 3} -30v16`) }); form(`M${s * 12 - 9} -17h17q2 6 1 12q0 5-5 5h-13q-6 0-6-5q0-4 6-5z`, '#8d8799', { tex: () => { hairs(s * 12, -9, 12, 8, 14, '#6f697e', 3); stroke('#3f3a55', 3, `M${s * 12 - 15} -1.6h24`) } }) }
      limb(up ? 'M-23 -61Q-40 -70 -40 -88' : `M-23 -60Q-36 -52 -33 ${-40 + b * .4}`, 13, '#d42f3c', () => stroke('#a31d38', 1.4, up ? 'M-35 -77l9-5' : 'M-37 -50l11 1'));
      form('M-25 -68Q-33 -50 -28 -30Q0 -20 28 -30Q33 -50 25 -68Q0 -79 -25 -68Z', '#e23542', { s: 9, tex: () => { for (const y of [-60, -49, -38]) { stroke('#b3203a', 2, `M-34 ${y - 2}Q0 ${y + 9} 34 ${y - 2}`); stroke('#ff7a76', 1.3, `M-34 ${y + .4}Q-14 ${y + 8} 4 ${y + 8.5}`) } for (const x of [-17, 17]) for (const y of [-55, -44, -33]) stroke('#c0263c', 1.2, `M${x} ${y}q1 4 0 7`) } });
      if (!OPT.back) fur([[0, -66], [.6, -59], [-.4, -52], [.4, -45], [0, -38]], 4.2, '#fff8f0'); form('M-29 -44Q0 -34 29 -44L29 -37Q0 -27 -29 -37Z', '#3a2f55', { s: 2, h: 1 }); if (!OPT.back) { form(box(-7, -44, 14, 12, 3), '#ffc83a', { s: 3 }); stroke('#8a5a10', 1.6, box(-3.4, -40.6, 6.8, 5.2, 1)) } fur(row(-28, -28, 28, -28, 11, 5), 5, '#fff8f0');
      limb(up ? 'M23 -61Q35 -54 30 -44' : `M23 -60Q36 -52 32 ${-42 - b * .4}`, 13, '#d42f3c', () => stroke('#a31d38', 1.4, 'M26 -50l11 -2'));
      fur(row(26, -42, 37, -40, 4), 3.6, '#fff8f0'); mitten(32, -33 - b * .4, '#2c9a7c', -1);
      if (up) { fur(row(-46, -88, -34, -90, 4), 3.6, '#fff8f0'); mitten(-40, -98, '#2c9a7c'); ball(-41, -113, 10) } else { fur(row(-39, -39, -28, -40, 4), 3.6, '#fff8f0'); mitten(-34, -31 + b * .4, '#2c9a7c') }
      g.save(); g.translate(0, b * .6);
      // шарф, голова
      form('M10 -69Q22 -62 20 -44L10 -43Q11 -58 4 -66Z', '#2c9a7c', { s: 3, tex: () => { stroke('#fff8f0', 3.4, 'M6 -55l16 -2'); stroke('#fff8f0', 3.4, 'M8 -48l14 -1') } }); for (const x of [11, 14, 17]) stroke('#2c9a7c', 1.8, `M${x + 1} -43v5`);
      for (const s of [-1, 1]) form(oval(s * 24, -92, 4.6, 6), '#f3b48b', { s: 2 });
      form('M-24 -96Q-25 -74 -10 -69Q0 -66 10 -69Q25 -74 24 -96Q22 -114 0 -114Q-22 -114 -24 -96Z', '#ffd0a8', { s: 6, sh: '#eba77e' });
      const scarf = () => form('M-22 -73Q0 -60 22 -73Q24 -66 18 -62Q0 -54 -18 -62Q-24 -66 -22 -73Z', '#2c9a7c', { s: 4, tex: () => { knit(-22, -72, 44, 14, '#1f7a63'); for (const x of [-12, 2, 15]) stroke('#fff8f0', 3.4, `M${x} -72l-2 14`) } });
      if (!OPT.back) scarf();
      const hair = OPT.hair || '#8f4a24';
      if (OPT.back) form('M-24.500 -98Q-26 -76 -15 -70Q0 -65 15 -70Q26 -76 24.500 -98Q20 -113 0 -113Q-20 -113 -24.500 -98Z', hair, { s: 6, tex: () => { for (let i = 0; i < 11; i++) stroke(lite(hair, .2), 1.3, `M${-20 + i * 4} -104q${(i - 5) * .5} 16 ${(i - 5) * .3} 30`) } });
      else form('M-25 -99Q-23 -90 -18 -94Q-15 -88 -9 -95Q-3 -90 2 -96Q9 -91 13 -97Q19 -92 25 -99Q22 -112 0 -112Q-22 -112 -25 -99Z', hair, { s: 3, line: 1.6, tex: () => { for (let i = 0; i < 8; i++) stroke(lite(hair, .22), 1.2, `M${-20 + i * 6} -106q-2 6 -1 10`) } });
      if (OPT.back) scarf();
      blush(0, -80, 15); if (!OPT.back) for (const [x, y] of [[-13, -81], [-10, -78.5], [-15.5, -78], [12, -81], [15, -78.5], [9.5, -78]]) dot(x, y, .9, '#d98a5c');
      for (const s of [-1, 1]) eye(s * 9, -87, 5.2, m, s, { iris: '#4a8fd6', skin: '#f3b48b' }); brows(0, -97, 9, 4.6, m, '#6d3517'); if (!OPT.back) form(oval(-.6, -80.5, 3.2, 2.5), '#f7a37d', { s: 1.6, h: .8, line: 0 }); if (!OPT.back) stroke('#c9744c', 1.3, 'M-2.6 -79q2 1.8 4.4 .2'); mouth(0, -75, 6.4, m);
      // шапка
      if (OPT.bald) form('M-25 -100Q-26 -120 -4 -121Q-2 -127 4 -122Q25 -120 25 -100Q14 -108 0 -108Q-14 -108 -25 -100Z', hair, { s: 5, tex: () => { for (let i = 0; i < 9; i++) stroke(lite(hair, .22), 1.3, `M${-18 + i * 4.500} -119q-1 8 0 14`) } });
      else { form('M-25 -106Q-26 -136 2 -137Q22 -136 33 -120Q38 -113 34 -108Q27 -112 25 -106Z', '#e23542', { s: 7, tex: () => { knit(-26, -134, 62, 32, '#b3203a'); stroke('#fff8f0', 3, 'M-27 -119Q0 -128 30 -117'); for (let i = 0; i < 6; i++) star(-20 + i * 9, -120.5 - Math.sin(i / 5 * 3) * 3, 2.4, '#e23542') } });
      fur(row(-24, -104, 24, -104, 9, -3), 5.6, '#fff8f0'); fur([[34, -108], [38, -102], [31, -102], [35, -97]], 5, '#fff8f0') } g.restore();
      if (m == 'idle' && !OPT.back) { const q = t * .5 % 1; g.save(); g.globalAlpha = (1 - q) * .7; dot(-14 - q * 16, -73 - q * 5, 3 + q * 5, '#fff'); dot(-20 - q * 18, -76 - q * 6, 2 + q * 4, '#fff'); g.restore() }
    } },

  queen: { name: 'Снежная королева', note: 'Платье из ледяных граней, меховой воротник, коса, корона из кристаллов. Лёд просвечивает.',
    draw(m, t) {
      shadow(40); const b = bob(t), up = m == 'angry';
      form(`M-20 -70Q-44 -38 -46 -2Q0 8 46 -2Q44 -38 20 -70Z`, '#4f78c9', { s: 10, tex: () => { for (const x of [-34, -18, 18, 34]) stroke('#3a5cab', 2, `M${x * .4} -66Q${x} -30 ${x * 1.2} 4`) } });
      const facets = [['M-14 -48L-34 0L-14 2L-4 -46Z', '#a9dcf7'], ['M-4 -46L-14 2L12 3L5 -46Z', '#d8f2ff'], ['M5 -46L12 3L34 0L15 -48Z', '#86c3ec']]; form('M-15 -50L-36 0Q0 8 36 0L15 -50Z', '#a9dcf7', { s: 0, h: 0 }); for (const [d, c] of facets) flat(c, d); stroke('#ffffffcc', 1.4, 'M-14 -48L-34 0M-4 -46L-14 2M5 -46L12 3M15 -48L34 0'); stroke(INK, 2, 'M-15 -50L-36 0Q0 8 36 0L15 -50Z');
      for (const [x, y, r] of [[-20, -14, 5], [2, -24, 4], [2, -7, 6], [22, -12, 4.4]]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; stroke('#ffffffdd', 1.3, `M${x - Math.cos(a) * r} ${y - Math.sin(a) * r}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`) }
      fur(row(-34, 1, 34, 1, 14, 5), 4.4, '#ffffff');
      limb(up ? 'M-17 -64Q-32 -72 -36 -92' : `M-17 -64Q-30 -54 -24 -44`, 9, '#7fb6ea'); form(oval(up ? -37 : -22, up ? -97 : -41, 4.6, 5), '#e3ecff', { s: 2, sh: '#a9b9ec' }); if (up) { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t; stroke('#ffffff', 2.4, `M-37 -112L${-37 + Math.cos(a) * 11} ${-112 + Math.sin(a) * 11}`) } dot(-37, -112, 3.6, '#bfe9ff') }
      form('M-15 -70Q0 -76 15 -70L13 -47Q0 -42 -13 -47Z', '#6aa5e6', { s: 6, tex: () => { flat('#a9dcf7', 'M-5 -72L5 -72L0 -46Z'); stroke('#d8f2ff', 1.3, 'M-12 -64L12 -54M12 -64L-12 -54') } }); star(0, -60, 5, '#ffffff');
      stroke(INK, 6, 'M34 -104L30 0'); stroke('#b8d4f2', 3, 'M34 -104L30 0'); limb('M17 -64Q32 -60 32 -52', 9, '#7fb6ea'); form(oval(32.4, -50, 4.8, 5), '#e3ecff', { s: 2, sh: '#a9b9ec' });
      form('M35 -136L43 -118L35 -102L27 -118Z', '#bfe9ff', { s: 4, sh: '#6aa5e6', tex: () => stroke('#ffffff', 1.4, 'M35 -136L35 -102M27 -118L43 -118') }); g.save(); g.globalAlpha = .35 + Math.sin(t * 3) * .12; dot(35, -118, 17, '#9fe0ff'); g.restore();
      g.save(); g.translate(0, b * .6); fur(row(-20, -70, 20, -70, 9, 6), 6, '#ffffff');
      form('M-26 -98Q-28 -70 -20 -66L-14 -76L14 -76L20 -66Q28 -70 26 -98Z', '#dfe8ff', { s: 5, sh: '#a9b4e4' });
      form('M-19 -98Q-20 -80 -8 -74Q0 -70 8 -74Q20 -80 19 -98Q16 -112 0 -112Q-16 -112 -19 -98Z', '#e6ecff', { s: 5, sh: '#aab6ea' }); blush(0, -84, 12, '#8aa2ff');
      form('M-22 -96Q-20 -116 0 -117Q20 -116 22 -96Q14 -100 10 -108Q2 -100 -10 -101Q-18 -100 -22 -96Z', '#f3f6ff', { s: 4, sh: '#b4bfec', tex: () => { for (let i = 0; i < 7; i++) stroke('#c5cdf2', 1.2, `M${-16 + i * 5.4} -114q-2 6 -5 13`) } });
      // коса
      for (let i = 0; i < 6; i++) form(oval(-23 + Math.sin(i * .5 + t) * 1.4, -74 + i * 8.4, 6 - i * .45, 5.4), '#f3f6ff', { s: 2.6, sh: '#b4bfec', line: 1.8, tex: () => stroke('#c5cdf2', 1.2, `M-27 ${-76 + i * 8.4}q5 3 8 0`) }); form(oval(-23, -23, 3.4, 5), '#f3f6ff', { s: 2 }); stroke('#4f78c9', 3, 'M-27 -28h8');
      for (const s of [-1, 1]) { eye(s * 8, -91, 4.7, m, s, { iris: '#38a0e8', skin: '#cfd8fa', lid: .1 }); if (m != 'ouch' && m != 'laugh') stroke(INK, 1.8, `M${s * 12.4} -93l${s * 3.4} -2.6M${s * 12} -90.6l${s * 3.2} -.6`) } brows(0, -100, 8, 4.4, m == 'idle' ? 'angry' : m, '#8fa0dc', 2.2); stroke('#8fa0dc', 1.4, 'M-1.4 -84.6q1.4 1.6 3 0');
      if (m == 'idle') { flat('#c23a6a', 'M-4 -79Q-1.4 -81 0 -79.6Q1.4 -81 4.6 -79.4Q1 -75.6 -4 -79Z'); stroke(INK, 1.1, 'M-4 -79Q0 -78 4.8 -79.6') } else mouth(0, -80, 4.8, m);
      const cr = [[-14, 14], [-7, 22], [0, 30], [7, 22], [14, 14]]; for (const [x, h] of cr) form(`M${x - 4.4} -109L${x * 1.16} ${-110 - h}L${x + 4.4} -109Z`, '#a5e0ff', { s: 3, sh: '#5f9fe4', tex: () => stroke('#ffffff', 1.1, `M${x - 1} -109L${x * 1.16} ${-110 - h}`) }); form('M-19 -112Q0 -119 19 -112L18 -105Q0 -112 -18 -105Z', '#d7e4fb', { s: 2 }); dot(0, -112.4, 3, INK); dot(0, -112.4, 2.1, '#ff5a8a'); g.restore();
      for (let i = 0; i < 6; i++) { const a = t * .7 + i, y = (t * 9 + i * 23) % 120; g.save(); g.globalAlpha = .8 * Math.sin(y / 120 * Math.PI); star(Math.sin(a) * 46, -y, 3.4, '#ffffff'); g.restore() }
    } },

  dragon: { name: 'Змей Горыныч', note: 'Чешуя, перепончатые крылья, брюшные пластины. У каждой головы свой характер.',
    draw(m, t) {
      shadow(46, 9); const b = bob(t), C = '#4f9c4a', D = '#2f7040', flap = Math.sin(t * 3) * 5;
      for (const s of [-1, 1]) form(`M${s * 14} -52Q${s * 36} ${-92 - flap} ${s * 64} ${-80 - flap}Q${s * 55} -66 ${s * 58} -52Q${s * 47} -56 ${s * 44} -42Q${s * 34} -50 ${s * 16} -34Z`, '#e0803a', { s: 6, tex: () => { for (const [x, y] of [[62, -80 - flap], [57, -53], [44, -43]]) stroke('#a8501f', 2.2, `M${s * 14} -52L${s * x} ${y}`) } });
      form('M18 -14Q46 -14 52 -30Q58 -44 48 -48Q60 -24 44 -8Q30 4 14 -2Z', C, { s: 5 }); form('M42 -47L52 -58L56 -42Z', '#e0803a', { s: 2 });
      for (const s of [-1, 1]) { form(`M${s * 14 - 11} -20q11 -6 22 0l3 14q0 6-6 6h-16q-7 0-6-6z`, C, { s: 5 }); for (const x of [-7, 0, 7]) form(`M${s * 14 + x - 3} -1q3 -7 6 0z`, '#fff3d6', { s: 1, line: 1.5 }) }
      form('M-27 -16Q-36 -44 -17 -58Q0 -66 17 -58Q36 -44 27 -16Q0 -4 -27 -16Z', C, { s: 9, tex: () => { for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) stroke(D, 1.2, `M${-34 + i * 8 + j % 2 * 4} ${-58 + j * 7}q4 5 8 0`) } });
      form('M-15 -14Q-20 -40 -9 -53Q0 -58 9 -53Q20 -40 15 -14Q0 -7 -15 -14Z', '#f0d58a', { s: 5, line: 1.6, tex: () => { for (const y of [-46, -38, -30, -22, -14]) stroke('#c79a4b', 1.8, `M-20 ${y}q20 6 40 0`) } });
      const neck = (d, x, y, r, md, sc, ir) => {
        limb(d, 14 * sc, C, () => { }); g.save(); g.translate(x, y + b); g.rotate(r); g.scale(sc, sc);
        for (const s of [-1, 1]) form(`M${s * 7} -13Q${s * 12} -24 ${s * 20} -26Q${s * 18} -16 ${s * 13} -8Z`, '#f5e2b8', { s: 3, tex: () => { stroke('#c79a4b', 1.3, `M${s * 10} -16l${s * 5} 2M${s * 13} -21l${s * 4} 2`) } });
        for (const s of [-1, 1]) form(`M${s * 14} -5L${s * 27} -9L${s * 22} 0L${s * 26} 6L${s * 13} 6Z`, '#e0803a', { s: 2 });
        form('M-17 -4Q-17 -17 0 -18Q17 -17 17 -4Q20 4 16 10Q10 18 0 18Q-10 18 -16 10Q-20 4 -17 -4Z', C, { s: 6, tex: () => { for (const [q, w] of [[-9, -12], [0, -14], [9, -12]]) dot(q, w, 2, D) } }); form('M-13 6Q0 -1 13 6Q15 13 8 16Q0 18 -8 16Q-15 13 -13 6Z', '#6fbb62', { s: 3, line: 0 });
        for (const s of [-1, 1]) { dot(s * 4.6, 5.4, 1.7, INK, 1.3); eye(s * 7.6, -4, 4.8, md, s, { iris: ir, skin: D, slit: 1, lid: .05 }) } brows(0, -12, 7.6, 4.4, md, D, 3);
        if (md == 'idle' || md == 'ouch') stroke(INK, 2, 'M-9 11.6Q0 15 9 11'); else mouth(0, 9.6, 7, md); for (const s of [-1, 1]) form(`M${s * 6 - 1.8} 11.6l1.8 4.4l1.8 -4.4z`, '#ffffff', { s: 1, h: 0, line: 1.2 }); g.restore()
      };
      neck('M-12 -54Q-34 -58 -34 -82', -36, -92, -.18, m == 'idle' ? 'laugh' : m, .82, '#e0a020'); neck('M12 -54Q34 -58 34 -82', 36, -92, .18, m == 'idle' ? 'angry' : m, .82, '#d8462e'); neck('M0 -56Q-3 -74 0 -92', 0, -106, 0, m, 1.02, '#8ad03c');
      form('M-13 -64Q0 -56 13 -64L12 -56Q0 -48 -12 -56Z', '#e23542', { s: 3, tex: () => { for (const x of [-8, 0, 8]) stroke('#fff8f0', 3, `M${x} -64l-1 12`) } });
      if (m == 'angry') for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; g.save(); g.globalAlpha = 1 - q; form(oval(-4 - q * 28, -92 + q * 26, 4 + q * 9), i % 2 ? '#ff7a2a' : '#ffc83a', { line: 0, s: 3 }); g.restore() }
    } },

  capy: { name: 'Капибара', note: 'Густая шерсть, вязаный свитер, мандарин на голове. Полуприкрытые глаза: ей и так хорошо.',
    draw(m, t) {
      shadow(42, 9); const b = bob(t) * .7, C = '#a8703f', D = '#7a4b27';
      for (const s of [-1, 1]) { form(box(s * 15 - 9, -16, 18, 17, 7), D, { s: 4, tex: () => hairs(s * 15, -10, 9, 8, 14, '#5e381c', 4) }); for (const x of [-5, 0, 5]) stroke(INK, 1.6, `M${s * 15 + x} -3v4`) }
      form(shaggy(0, -42, 34, 33, 34, 3), C, { s: 10, tex: () => hairs(0, -36, 33, 30, 70, D, 6) });
      form('M-32 -58Q-38 -36 -30 -18Q0 -8 30 -18Q38 -36 32 -58Q0 -66 -32 -58Z', '#2f6f9e', { s: 9, tex: () => { knit(-38, -62, 78, 50, '#21567f'); stroke('#fff8f0', 6, 'M-40 -44Q0 -34 40 -44'); stroke('#e23542', 2.4, 'M-40 -51Q0 -41 40 -51M-40 -37Q0 -27 40 -37'); for (let i = 0; i < 8; i++) { const x = -31 + i * 9; stroke('#2f6f9e', 1.8, `M${x} ${-38 - Math.abs(x) * .08}l3 -4l3 4l3 -4`) } } }); fur([], 1);
      for (const s of [-1, 1]) { limb(s < 0 && m == 'angry' ? 'M-30 -52Q-44 -58 -44 -76' : `M${s * 30} -52Q${s * 40} -42 ${s * 26} -34`, 12, '#2f6f9e'); const x = s < 0 && m == 'angry' ? -44 : s * 24, y = s < 0 && m == 'angry' ? -80 : -33; form(oval(x, y, 6, 5.4), D, { s: 2 }) } if (m == 'angry') ball(-45, -94, 10);
      g.save(); g.translate(0, b);
      for (const s of [-1, 1]) { form(oval(s * 17, -113, 5, 5.6, s * .3), C, { s: 2 }); dot(s * 17, -112, 2.4, '#5e381c', 3) }
      form('M-23 -106Q-20 -116 0 -116Q20 -116 23 -106Q27 -88 24 -72Q18 -62 0 -62Q-18 -62 -24 -72Q-27 -88 -23 -106Z', C, { s: 7, tex: () => hairs(0, -92, 24, 24, 60, D, 6) });
      if (!OPT.back) { form('M-20 -90Q-24 -70 -15 -63Q0 -57 15 -63Q24 -70 20 -90Q11 -98 0 -98Q-11 -98 -20 -90Z', '#bd8752', { s: 6, line: 1.7, tex: () => hairs(0, -72, 18, 10, 24, '#9a673a', 3) }); form('M-14 -94Q0 -101 14 -94Q14 -84 5 -83Q0 -85 -5 -83Q-14 -84 -14 -94Z', '#4a2c1c', { s: 3 }); for (const s of [-1, 1]) dot(s * 7.4, -89, 2.6, '#160a0c', 1.8); dot(-6, -95.4, 3.4, '#8a6350', 1.1);
      stroke(INK, 1.9, 'M0 -84v9'); if (m == 'idle' || m == 'ouch') stroke(INK, 2, 'M-9 -71.4Q-4 -70 0 -75Q4 -70 10 -72.4'); else mouth(0, -74, 7, m); if (m == 'laugh') form(box(-3, -75, 6, 5, 1), '#fff3d6', { s: 1, line: 1.2 }); for (const s of [-1, 1]) for (const y of [-78, -74.6]) stroke('#5e381c', 1, `M${s * 14} ${y}l${s * 12} ${(y + 76) * .7}`); }
      for (const s of [-1, 1]) eye(s * 17, -101, 4, m, s, { iris: '#5a3420', skin: C, lid: m == 'idle' ? .42 : 0, crease: D });
      g.save(); g.translate(0, -5);
      if (!OPT.bald && OPT.hat == null) { form(oval(0, -118, 11.5, 10), '#ff952a', { s: 5, sh: '#d9601a', tex: () => { for (const [x, y] of [[-5, -119], [-1, -115], [4, -121], [6, -115], [-7, -114], [1, -123]]) dot(x, y, .8, '#d9701e') } }); dot(-4, -122, 2.6, '#ffd59a', 1.6); stroke('#5c3a1c', 2.4, 'M0 -127q0 -4 2 -6'); form('M1 -129Q8 -140 18 -134Q12 -126 1 -129Z', '#4fae52', { s: 2, tex: () => stroke('#2f7040', 1, 'M2 -129.6Q9 -133 16 -134') }); } g.restore();
      for (let i = 0; i < 2; i++) { const q = (t * .35 + i / 2) % 1; g.save(); g.globalAlpha = (1 - q) * .6; stroke('#ffffff', 3, `M${-10 + i * 20} ${-128 - q * 16}q5 -5 0 -10q-5 -5 0 -10`); g.restore() } g.restore();
    } },

  dino: { name: 'Динозавр', note: 'Полосатая шкура с крапом, гребень, зубы и когти. Ушанка завязана криво: лапки короткие.',
    draw(m, t) {
      shadow(44, 9, 12); const b = bob(t), C = '#46ae72', D = '#237a57', B = '#dcefb0';
      form('M14 -34Q44 -34 58 -8Q62 2 54 1Q38 -12 12 -8Z', C, { s: 6, tex: () => { for (const x of [28, 38, 47]) stroke(D, 3.4, `M${x} -36q-6 14 -2 26`) } }); for (const [x, y] of [[26, -33], [37, -28], [47, -19]]) form(`M${x - 5} ${y + 3}L${x + 4} ${y - 9}L${x + 6} ${y + 5}Z`, '#ff8b3d', { s: 2 });
      for (const s of [-1, 1]) { form(`M${s * 13 - 11} -30Q${s * 13} -38 ${s * 13 + 11} -30L${s * 13 + 9} -8Q${s * 13 + 14} 1 ${s * 13 + 4} 1H${s * 13 - 14}Q${s * 13 - 19} -4 ${s * 13 - 9} -9Z`, C, { s: 6, tex: () => stroke(D, 3, `M${s * 13 + 10} -24q-6 2 -9 0`) }); for (const x of [-12, -6, 0]) form(`M${s * 13 + x - 3} 1q1 -7 5.4 0z`, '#fff8e8', { s: 1, line: 1.4 }) }
      form('M-22 -66Q-34 -40 -24 -18Q0 -8 24 -18Q34 -40 22 -66Q0 -76 -22 -66Z', C, { s: 9, tex: () => { for (const y of [-58, -46, -34]) { stroke(D, 4, `M34 ${y}q-10 6 -14 0`); stroke(D, 4, `M-34 ${y}q8 6 11 1`) } for (const [x, y] of [[21, -52], [-23, -40], [24, -28]]) dot(x, y, 1.6, '#7ed39c') } }); if (OPT.back) for (const y of [-58, -44, -30]) form(`M-6 ${y + 6}L0 ${y - 9}L6 ${y + 6}Z`, '#ff8b3d', { s: 2 }); else form('M-14 -64Q-21 -40 -14 -16Q0 -10 14 -16Q21 -40 14 -64Z', B, { s: 5, line: 1.5, tex: () => { for (const y of [-54, -45, -36, -27, -18]) stroke('#aecb7a', 1.8, `M-20 ${y}q20 5 40 0`) } });
      for (const s of [-1, 1]) { const u = s < 0 && m == 'angry'; limb(u ? 'M-20 -54Q-38 -54 -43 -66' : `M${s * 20} -54Q${s * 30} -50 ${s * 24} -43`, 8, C); for (const k of [-2.6, 1.6]) form(u ? `M${-45 + k} -68l1.6 -6l2.4 5z` : `M${s * 22 + k - 1} -42l1 6l2.6 -5z`, '#fff8e8', { s: 1, line: 1.2 }) } if (m == 'angry') ball(-47, -83, 9);
      g.save(); g.translate(0, b * .8); form('M-20 -72Q0 -62 20 -72L21 -63Q0 -52 -21 -63Z', '#ffc83a', { s: 3, tex: () => { for (const x of [-14, -4, 7, 17]) stroke('#e0503c', 3.4, `M${x} -72l-2 14`) } }); form('M-14 -62L-18 -42L-8 -41L-6 -59Z', '#ffc83a', { s: 3, tex: () => { stroke('#e0503c', 3, 'M-20 -52l14 1'); stroke('#e0503c', 3, 'M-20 -46l14 1') } });
      form('M-27 -98Q-28 -118 0 -119Q27 -118 26 -98Q31 -88 25 -78Q14 -68 0 -68Q-16 -68 -28 -77Q-34 -88 -27 -98Z', C, { s: 8, tex: () => { for (const [x, y] of [[-20, -106], [18, -108], [22, -98]]) dot(x, y, 2.2, D); stroke(D, 4, 'M30 -90q-10 3 -11 -4') } }); if (!OPT.back) form('M-27 -84Q-10 -93 14 -87Q23 -82 18 -76Q8 -69 -4 -70Q-22 -71 -28 -78Z', '#6fcb8f', { s: 4, line: 0 });
      if (!OPT.back) for (const x of [-14, -6]) dot(x, -86, 1.9, INK, 1.4); if (!OPT.back) { // зубы растут прямо из линии рта: точка на кривой и наклон по ней
        const open = m == 'laugh' || m == 'angry', [A, B, C2] = open ? [[-20, -82], [-4, -77], [13, -83]] : [[-25, -78], [-7, -70], [16, -80]];
        const at = k => [0, 1].map(q => (1 - k) ** 2 * A[q] + 2 * k * (1 - k) * B[q] + k * k * C2[q]);
        if (open) form(`M${A}Q${B} ${C2}Q11 -67 -3 -66Q-17 -67 ${A}Z`, '#5a1633', { s: 0, h: 0, tex: () => dot(-3, -65, 9, '#ff7a8a', 6) });
        for (const k of open ? [.12, .3, .48, .66, .84] : [.16, .34, .52, .7, .86]) { const [x, y] = at(k), [x2, y2] = at(k + .05), r = Math.atan2(y2 - y, x2 - x); g.save(); g.translate(x, y); g.rotate(r); form('M-2.7 0L0 5.4L2.7 0Z', '#ffffff', { s: 1, h: 0, line: 1.3 }); g.restore() }
        stroke(INK, 2.4, `M${A}Q${B} ${C2}`); stroke(INK, 1.6, `M${C2[0] - 1} ${C2[1] - 2.6}q3 1.4 2 4.6`);
      }
      for (const s of [-1, 1]) eye(s * 11, -97, 6, m, s, { iris: '#ff9a2e', skin: C, slit: 0, crease: D }); brows(0, -108, 11, 5, m, D, 3.4); blush(0, -88, 21);
      form('M-28 -108Q-26 -134 0 -134Q26 -134 28 -108Q14 -114 0 -114Q-14 -114 -28 -108Z', '#6f4a36', { s: 6, tex: () => { stroke('#54331f', 1.4, 'M0 -134v20M-14 -131q-4 8 -5 20M14 -131q4 8 5 20') } }); for (const s of [-1, 1]) { fur([[s * 27, -108], [s * 30, -101], [s * 31, -93], [s * 29, -86]], 5.4, '#c9a27c'); stroke('#3a2430', 1.8, `M${s * 29} -82Q${s * 22} -72 ${s * 10} -66`) } fur(row(-22, -114, 22, -114, 8, -2), 6, '#c9a27c'); if (OPT.back) form('M-23 -106Q-27 -78 -14 -75Q0 -72 14 -75Q27 -78 23 -106Z', '#7a5236', { s: 6, tex: () => hairs(0, -90, 20, 14, 46, '#9c7048', 7) }); if (!OPT.back) { star(0, -115, 7, '#e23542'); dot(0, -115, 1.6, '#ffc83a') } g.restore();
    } },

  robot: { name: 'Робот', note: 'Крашеный металл с потёртостями, заклёпки, экран с пикселями, снегомёт вместо руки. На голове сугроб.',
    draw(m, t) {
      shadow(38, 9); const b = bob(t) * .7, C = '#b9c4da', D = '#7c89aa', up = m == 'angry';
      for (const s of [-1, 1]) { limb(`M${s * 12} -32v18`, 7, D, () => { for (const y of [-28, -23, -18]) stroke('#525e80', 1.6, `M${s * 12 - 4} ${y}h8`) }); form(`M${s * 13 - 12} 1Q${s * 13 - 12} -13 ${s * 13} -14Q${s * 13 + 12} -13 ${s * 13 + 12} 1Z`, '#e0503c', { s: 4, tex: () => stroke('#ffffff', 2.4, `M${s * 13 - 14} -4h28`) }) }
      form(box(-25, -70, 50, 42, 9), C, { s: 8, tex: () => { stroke('#93a0c0', 1.4, 'M-25 -38h50'); stroke('#ffc83a', 5, 'M-26 -33h52', 'butt'); for (let x = -26; x < 28; x += 10) stroke(INK, 4, `M${x} -30l5 -6`, 'butt'); stroke('#a0593a', 1.6, 'M16 -66l5 3l-2 3M-21 -44l3 2'); g.globalAlpha = .5; dot(20, -42, 4, '#a0593a', 2.4); g.globalAlpha = 1 } }); for (const [x, y] of [[-20, -65], [20, -65], [-20, -42], [20, -42]]) { dot(x, y, 2.2, INK); dot(x - .4, y - .4, 1.5, '#e8eefa') }
      if (OPT.back) { form(box(-15, -65, 30, 24, 5), '#7f9cdc', { s: 4, tex: () => { for (const y of [-59, -54, -49]) stroke('#3b5488', 2.4, `M-10 ${y}h20`) } }); dot(9, -61, 2, '#6fe08a') } else { form(box(-14, -64, 28, 20, 4), '#1f2444', { s: 0, h: 0 }); { const k = 1 + Math.max(0, Math.sin(t * 5)) * .14; g.save(); g.translate(-3, -54); g.scale(k, k); flat('#ff5a6a', 'M0 6Q-10 -1 -5 -5.6Q-1.6 -7 0 -3.4Q1.6 -7 5 -5.6Q10 -1 0 6Z'); g.restore(); for (let i = 0; i < 3; i++) dot(9.5, -59 + i * 5, 1.7, ['#6fe08a', '#ffc83a', '#ff5a6a'][i]); flat('#ffffff22', 'M-14 -64h12l-8 20h-4z') } }
      limb(`M25 -62Q38 -58 35 -44`, 8, D, () => { for (const [x, y] of [[31, -59], [35, -54], [36, -48]]) stroke('#525e80', 1.6, `M${x - 4} ${y + 1}l8 -2`) }); form('M29 -42a7 7 0 1 0 12 0l-3 5h-6z', '#e0503c', { s: 2 });
      limb(up ? 'M-25 -62Q-36 -66 -40 -74' : 'M-25 -62Q-36 -58 -37 -48', 8, D); g.save(); g.translate(up ? -42 : -38, up ? -78 : -44); g.rotate(up ? -.7 : .35); form(box(-8, -8, 16, 20, 4), '#5f7ec0', { s: 4 }); form(box(-12, -26, 24, 20, 5), '#7f9cdc', { s: 6, tex: () => stroke('#ffc83a', 3, 'M-14 -12h28') }); form(oval(0, -26, 12, 4.6), '#1f2444', { s: 0, h: 0 }); dot(0, -27, 7, '#ffffff', 3.4); g.restore(); if (up) ball(-62, -110, 9);
      g.save(); g.translate(0, b); limb('M0 -74v4', 12, D); form('M-19 -76Q0 -68 19 -76L20 -68Q0 -59 -20 -68Z', '#e23542', { s: 3, tex: () => { knit(-20, -76, 40, 16, '#b3203a') } }); form('M8 -68L16 -52L6 -49L1 -65Z', '#e23542', { s: 3, tex: () => stroke('#fff8f0', 3, 'M4 -57l12 -4') });
      for (const s of [-1, 1]) { form(box(s * 27 - 4, -100, 8, 14, 3), '#e0503c', { s: 3 }) } form(box(-26, -114, 52, 38, 11), C, { s: 8, tex: () => { stroke('#93a0c0', 1.4, 'M-26 -83h52'); stroke('#a0593a', 1.4, 'M18 -112l3 4M-22 -80l4 1') } });
      if (OPT.back) { for (const y of [-104, -98, -92]) stroke('#525e80', 3, `M-12 ${y}h24`); for (const x of [-20, 20]) dot(x, -88, 2, '#525e80') } else { form(box(-20, -108, 40, 25, 7), '#16213c', { s: 0, h: 0 }); g.save(); g.clip(box(-20, -108, 40, 25, 7)); const Q = g.createRadialGradient(0, -96, 2, 0, -96, 24); Q.addColorStop(0, '#2f6f8e'); Q.addColorStop(1, '#16213c00'); g.fillStyle = Q; g.fillRect(-20, -108, 40, 25);
      const px = (x, y, a) => a.forEach((r, j) => [...r].forEach((k, i) => { if (k == '#') { g.fillStyle = '#7ff0ff'; g.fillRect(x + i * 2.6, y + j * 2.6, 2.3, 2.3) } })); const E = { idle: ['.##.', '####', '####', '.##.'], angry: ['#...', '###.', '####', '.##.'], laugh: ['.##.', '#..#', '#..#', '....'], ouch: ['#..#', '.##.', '.##.', '#..#'] }[m] || ['#..#', '.##.', '.##.', '#..#']; px(-15, -104, E); px(4.6, -104, m == 'angry' ? E.map(r => [...r].reverse().join('')) : E); px(-6.5, -91.6, m == 'laugh' ? ['#####', '.###.'] : m == 'idle' ? ['#...#', '.###.'] : m == 'angry' ? ['#####', '#.#.#'] : ['.###.', '#...#']); flat('#ffffff1e', 'M-20 -108h15l-11 25h-4z'); for (let y = -108; y < -82; y += 2.6) stroke('#00000026', .8, `M-20 ${y}h40`); g.restore(); }
      stroke(INK, 4.4, 'M10 -114L13 -130'); stroke(D, 2, 'M10 -114L13 -130'); g.save(); g.globalAlpha = .35 + Math.sin(t * 6) * .25; dot(13, -132, 9, '#ff5a6a'); g.restore(); form(oval(13, -132, 4.4), '#ff5a6a', { s: 2 });
      form('M-27 -108Q-28 -116 -20 -117Q-16 -124 -7 -121Q-1 -125 4 -119Q8 -116 5 -112Q0 -106 -4 -111Q-9 -105 -13 -110Q-20 -104 -27 -108Z', '#ffffff', { s: 3, sh: '#bcc6ee', h: 0 }); g.restore();
    } },

  kid: { name: 'Пацан с района', foe: 1, note: 'Чёрный дутик с мехом, кепка-восьмиклинка в рубчик, спортивки, в руке кулёк семечек из газеты.',
    draw(m, t) {
      shadow(); const b = bob(t), up = m == 'angry', C = OPT.coat || '#3a4468', CD = dark(C, .42), CL = lite(C, .36), S = OPT.skin || '#ffcfa6', SD = dark(S, .16), H = OPT.hair || '#8f5a34';
      for (const s of [-1, 1]) { form(box(s * 11 - 8, -36, 16, 28, 5), (OPT.pants || '#20756f'), { s: 4, tex: () => { stroke('#ffffff', 2, `M${s * 16.4} -38v32`); stroke('#175650', 1.4, `M${s * 9} -16q4 2 6 -1M${s * 8} -26q3 2 5 0`) } }); form(`M${s * 12 - 13} 1Q${s * 12 - 15} -8 ${s * 12 - 5} -10H${s * 12 + 8}Q${s * 12 + 11} -4 ${s * 12 + 9} 1Z`, '#2a2745', { s: 3, tex: () => { stroke('#ffffff', 2.4, `M${s * 12 - 16} .4h27`); stroke('#8d86b5', 1.2, `M${s * 12 - 7} -7l5 2M${s * 12 - 9} -4.6l5 2`) } }) }
      form('M-27 -66Q-36 -48 -28 -28Q0 -20 28 -28Q36 -48 27 -66Q0 -78 -27 -66Z', C, { s: 10, sh: CD, hi: CL, tex: () => { for (const y of [-58, -47, -36]) { stroke(CD, 2.2, `M-36 ${y}Q0 ${y + 9} 36 ${y}`); stroke(CL, 1.2, `M-36 ${y + 2.4}Q-12 ${y + 9.6} 0 ${y + 10}`) } } }); stroke(INK, 3.4, 'M0 -70v46'); stroke('#c9d0e6', 1.6, 'M0 -70v46', 'butt'); form(box(-1.8, -50, 4, 7, 1.4), '#ffc83a', { s: 1, line: 1.3 }); stroke(CD, 1.8, 'M-22 -38l11 4M22 -38l-11 4');
      limb(up ? 'M-25 -60Q-40 -68 -40 -84' : `M-25 -60Q-40 -48 -26 -38`, 14, C, () => stroke(CD, 1.6, up ? 'M-38 -72l9 -6' : 'M-39 -51l11 0')); if (up) { form(oval(-40, -94, 6.6, 7), S, { s: 3 }); ball(-41, -110, 10) } limb('M25 -60Q40 -48 26 -38', 14, C, () => stroke(CD, 1.6, 'M39 -51l-11 0'));
      if (!up && !OPT.plain) { // держит газетный кулёк, семечки горкой
        for (const [x, y, r] of [[-38, -57, 1.2], [-32, -59.5, -.7], [-26, -60, .9], [-20, -57.5, -1.1], [-35, -55, -.3], [-29, -56.5, 1.5], [-23, -56, .4]]) { g.save(); g.translate(x, y); g.rotate(r); form('M0 -5Q3.8 -.6 0 4Q-3.8 -.6 0 -5Z', '#2b2530', { s: 1, h: 0, line: 1.1, tex: () => stroke('#f3ead8', 1.1, 'M-1.2 -4v7M1.2 -4v7') }); g.restore() }
        form('M-43 -55Q-29 -49 -15 -55L-27 -22Z', '#f3ead8', { s: 5, sh: '#c9b89a', tex: () => { for (const y of [-49, -45.4, -41.8, -38.2, -34.6]) stroke('#8d8799', 1.1, `M${-41 + (y + 49) * .42} ${y}H-30M-28 ${y}H-18`); stroke('#c9b89a', 1.3, 'M-32 -53L-27 -22') } });
        form(oval(-22, -36, 6.4, 5.6, -.4), S, { s: 3 }); for (const y of [-39, -36, -33]) stroke('#c98a66', 1.1, `M-28 ${y}q3 -1 5 0`);
      }
      g.save(); g.translate(0, b * .6); for (const s of [-1, 1]) form(oval(s * 23, -90, 5, 6.4), SD, { s: 2, tex: () => stroke('#d98a5c', 1.4, `M${s * 23} -93q${s * 2} 3 0 6`) }); form('M-23 -96Q-24 -76 -12 -69Q0 -64 12 -69Q24 -76 23 -96Q20 -112 0 -112Q-20 -112 -23 -96Z', S, { s: 6, sh: SD });
      flat(H, 'M-23 -98Q-22 -88 -20 -86L-17 -98ZM23 -98Q22 -88 20 -86L17 -98Z'); blush(0, -80, 14); for (const s of [-1, 1]) eye(s * 8.6, -88, 4.9, m, s, { iris: '#5f7a48', skin: SD, lid: .16 }); brows(0, -97, 8.6, 5, m == 'idle' ? 'angry' : m, dark(H, .4), 3.4); form(oval(-.6, -80.6, 3.8, 3), '#f79c78', { s: 1.6, h: .8, line: 0 }); stroke('#c26a45', 1.3, 'M-3 -79q2.4 2 5 .2'); mouth(0, -74.6, 6, m); form('M-19 -78l8 -3l1.4 3.6l-8 3z', '#f3dcc0', { s: 1, line: 1.2 }); stroke('#d0a987', 1, 'M-15.6 -79l1.6 3.4');
      fur(row(-21, -68, 21, -68, 9, 5), 6, '#a8794f');
      if (OPT.beard) form('M-22 -88Q-26 -66 -10 -58Q0 -52 10 -58Q26 -66 22 -88Q17 -80 8 -81Q0 -84 -8 -81Q-17 -80 -22 -88Z', H, { s: 5, tex: () => hairs(0, -68, 18, 12, 40, lite(H, .2), 6) }), mouth(0, -73, 5, m == 'idle' ? 'laugh' : m);
      if (OPT.bald || OPT.hat != null) form('M-23.500 -97Q-24 -116 0 -116Q24 -116 23.500 -97Q12 -106 0 -105Q-12 -106 -23.500 -97Z', H, { s: 5, tex: () => { for (let i = 0; i < 9; i++) stroke(lite(H, .22), 1.3, `M${-18 + i * 4.500} -114q-1 6 0 12`) } });
      else { form('M-26 -104Q-34 -120 -8 -125Q24 -128 29 -112Q30 -104 22 -103Q0 -109 -26 -104Z', '#6a6f86', { s: 6, tex: () => { for (let i = 0; i < 16; i++) stroke(i % 2 ? '#565b72' : '#7f849c', 1, `M${-34 + i * 4.4} -100L${-30 + i * 4.4} -130`); stroke('#4a4f66', 1.6, 'M0 -126Q-14 -116 -18 -103M0 -126Q4 -114 2 -105M0 -126Q18 -118 21 -103') } }); form('M-29 -104Q-10 -111 12 -106Q6 -99 -10 -98Q-26 -98 -29 -104Z', '#555a72', { s: 2 }); dot(0, -126, 3, INK); dot(-.4, -126.4, 2, '#7f849c') } g.restore();
    } },

  wolf: { name: 'Волк с цитатами', foe: 1, note: 'Шерсть прядями, кожа с бликами и молниями, шрам, прищур.',
    draw(m, t) {
      shadow(40, 9); const b = bob(t), F = '#8e96b3', D = '#565d80', L = '#e4e8f6', J = '#2e2a3d', up = m == 'angry', w = Math.sin(t * 2) * 4;
      form(`M16 -26Q46 -22 48 ${-50 + w}Q50 ${-60 + w} 44 ${-66 + w}Q60 ${-62 + w} 58 -38Q54 -12 18 -12Z`, F, { s: 7, tex: () => hairs(46, -40, 16, 26, 26, D, 7) }); form(`M44 ${-66 + w}Q58 ${-62 + w} 57 ${-48 + w}L52 ${-52 + w}L50 ${-46 + w}L47 ${-53 + w}Z`, L, { s: 2, line: 1.4 });
      for (const s of [-1, 1]) { form(box(s * 12 - 9, -36, 18, 26, 5), '#3f5688', { s: 5, tex: () => { stroke('#6b84ba', 1.3, `M${s * 12 - 5} -34v20`); stroke('#2c3f6b', 1.4, `M${s * 12 - 6} -22q5 3 11 0`); flat('#8fa6d6', `M${s * 12 - 5} -30h8v5h-8z`) } }); form(`M${s * 13 - 14} 1Q${s * 13 - 14} -9 ${s * 13 - 6} -14H${s * 13 + 8}L${s * 13 + 10} 1Z`, '#272338', { s: 3, tex: () => { stroke('#8d86b5', 1.3, `M${s * 13 - 7} -11h9M${s * 13 - 8} -7.6h9`); stroke('#56506e', 3, `M${s * 13 - 16} -.4h28`) } }) }
      form('M-28 -72Q-36 -50 -29 -30Q0 -22 29 -30Q36 -50 28 -72Q0 -82 -28 -72Z', J, { s: 9, sh: '#171428', hi: '#8d86a8', tex: () => { flat(L, 'M-10 -80L10 -80L2 -48L-3 -48Z'); hairs(0, -72, 8, 10, 14, '#a9b1cc', 5); stroke('#7a7296', 3.2, 'M-22 -64Q-29 -50 -24 -36'); stroke('#5b546f', 1.4, 'M10 -46l12 -2M-20 -44l9 1') } });
      form('M-9 -80L-24 -72L-14 -54L-3 -48Z', '#45405a', { s: 3 }); form('M9 -80L24 -72L14 -54L2 -48Z', '#3a3550', { s: 3 }); stroke(INK, 3.6, 'M-1 -48L-5 -28'); stroke('#d7dcee', 1.8, 'M-1 -48L-5 -28', 'butt'); for (const [x, y] of [[-18, -68], [18, -68]]) { dot(x, y, 2, INK); dot(x - .4, y - .4, 1.3, '#e8ecf8') }
      if (up) { limb('M-26 -64Q-42 -70 -42 -88', 14, J, () => stroke('#7a7296', 1.8, 'M-41 -74q2 -8 1 -12')); form(oval(-42, -98, 7.6, 8), F, { s: 3 }); ball(-43, -115, 10); limb('M26 -64Q40 -54 30 -40', 14, J); form(oval(28, -36, 7, 6.6), F, { s: 3 }) }
      else { limb('M-27 -64Q-40 -48 -20 -44L6 -46', 13, J, () => stroke('#7a7296', 1.8, 'M-32 -56q-2 6 6 8')); form(oval(11, -47, 7, 6), F, { s: 3 }); limb('M27 -64Q41 -46 20 -40L-6 -38', 13, '#3a3550', () => stroke('#7a7296', 1.8, 'M33 -56q1 6 -4 10')); form(oval(-11, -38, 7, 6), F, { s: 3 }) }
      const howl = m == 'act'; g.save(); g.translate(0, b * .6); if (howl) { g.translate(0, -74); g.rotate(-.42); g.translate(0, 74); m = 'laugh' }
      for (const s of [-1, 1]) { form(`M${s * 6} -112L${s * 20} -143L${s * 29} -104Z`, F, { s: 4 }); form(`M${s * 12} -112L${s * 20} -132L${s * 24} -107Z`, '#e79aac', { s: 3, line: 0 }) }
      form('M-24 -112Q-31 -98 -40 -94L-32 -90L-38 -81L-27 -82L-28 -73L-16 -76Q0 -66 16 -76L28 -73L27 -82L38 -81L32 -90L40 -94Q31 -98 24 -112Q0 -126 -24 -112Z', F, { s: 7, tex: () => { hairs(-26, -92, 10, 12, 14, D, 6); hairs(26, -92, 10, 12, 14, D, 6); flat(D, 'M-7 -122L7 -122L0 -98Z') } });
      form('M-19 -88Q-11 -98 0 -94Q11 -98 19 -88Q20 -76 8 -72Q0 -69 -8 -72Q-20 -76 -19 -88Z', L, { s: 5, sh: '#aab2d2', line: 0 }); form('M-7 -93Q0 -97 7 -93Q6 -85 0 -84Q-6 -85 -7 -93Z', '#241d3a', { s: 2 }); dot(-2.4, -92.6, 2.2, '#9a93b8', 1.1); stroke(INK, 2, 'M0 -84v4');
      if (m == 'idle') { stroke(INK, 2.4, 'M-11 -76.4Q-4 -81 0 -80Q6 -80 12 -75.4'); form('M7 -78l1.6 4.4l2.2 -3z', '#ffffff', { s: 0, h: 0, line: 1 }) } else mouth(0, -79, 8, m); for (const [x, y] of [[-12, -83], [-9, -79.6], [-14, -79], [12, -83], [9.6, -80], [15, -79.6]]) dot(x, y, .9, '#7b83a5');
      for (const s of [-1, 1]) { eye(s * 11, -101, 5, m, s, { iris: '#ffc21f', skin: F, lid: m == 'idle' ? .4 : 0, crease: D }) } brows(0, -108.4, 11, 7, m == 'ouch' ? m : 'angry', INK, 4); stroke('#f6c9cf', 2.4, 'M17 -115L22 -90'); stroke('#d98a98', 1, 'M15 -108l6 -2M17 -100l6 -2');
      if (howl) for (const q of [10, 20, 30]) stroke('#ffffff', 3, `M${-14 - q * .5} ${-62 - q * .2}Q${-14 - q} ${-74} ${-14 - q * .5} ${-86 + q * .2}`);
      if (!OPT.bald) { form('M-28 -113Q-32 -129 -4 -132Q26 -133 29 -118Q28 -111 20 -112Q-4 -118 -28 -113Z', J, { s: 5, hi: '#9a93b8', tex: () => stroke('#1b1729', 1.6, 'M0 -132Q-14 -124 -18 -112M0 -132Q18 -126 20 -112') }); form('M-31 -112Q-10 -120 10 -114Q2 -107 -12 -106Q-28 -106 -31 -112Z', '#45405a', { s: 2 }) } g.restore();
    } },

  babun: { name: 'Озадаченный павиан', foe: 1, note: 'Офисная рубашка, галстук, пропуск на ленте и кружка. Длинная морда вполоборота, взгляд искоса, крупные зубы и седая грива. Выражение одно на все случаи: он в ахере.',
    draw(m, t) {
      shadow(38, 9); const b = bob(t) * .6, F = '#a39577', FD = '#6f6350', S = '#c79a94', SD = '#97696d', W = '#f2f3fb', shock = m == 'shock', up = m == 'angry';
      // хвост, лапы, брюки
      stroke(INK, 9, 'M20 -34Q46 -30 42 -58Q40 -70 48 -74'); stroke(F, 5.4, 'M20 -34Q46 -30 42 -58Q40 -70 48 -74'); form(shaggy(48, -77, 5, 6, 9, 2), FD, { s: 2 });
      for (const s of [-1, 1]) { form(`M${s * 3} -36L${s * 22} -36L${s * 20} -5L${s * 6} -5Z`, '#4a5378', { s: 5, tex: () => stroke('#343b5c', 1.3, `M${s * 13} -34V-6`) }); form(`M${s * 13 - 11} -1Q${s * 13 - 12} -10 ${s * 13} -10Q${s * 13 + 12} -10 ${s * 13 + 11} -1Q${s * 13} 4 ${s * 13 - 11} -1Z`, S, { s: 3, sh: SD }); for (const k of [-4, 0, 4]) stroke(SD, 1.4, `M${s * 13 + k} -2v3`) }
      // руки за корпусом
      const paw = (x, y, a = 6.4) => form(oval(x, y, a, a), S, { s: 3, sh: SD });
      const arm = (d, d2) => { limb(d, 13, W); limb(d2, 9, F, () => {}) };
      if (shock) { // завис: руки повисли, кружка выпала
        arm('M-20 -64Q-35 -56 -36 -46', 'M-36 -46L-34 -34'); paw(-34, -30); arm('M20 -64Q35 -56 36 -46', 'M36 -46L34 -34'); paw(34, -30);
        flat('#8a5a3c', oval(-34, 3, 15, 4)); g.save(); g.translate(-39, -3); g.rotate(-1.4); form(box(-7, -7, 14, 14, 2.5), '#ffffff', { s: 4 }); g.restore();
      }
      else { if (up) { arm('M-20 -64Q-38 -70 -40 -84', 'M-40 -84L-39 -97'); ball(-39, -114, 11); paw(-39, -101) } else { arm('M-20 -64Q-35 -56 -37 -46', 'M-37 -46L-32 -36'); form(box(-43, -46, 14, 15, 2.5), '#ffffff', { s: 4 }); stroke(INK, 5.4, 'M-43 -42q-6 0 -6 4t6 4'); stroke('#fff', 2.2, 'M-43 -42q-6 0 -6 4t6 4'); g.fillStyle = '#e23542'; g.font = '700 6px Rubik,system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('ОК', -36, -36); paw(-31, -35) }
        arm('M20 -64Q35 -56 36 -46', 'M36 -46L34 -34'); paw(34, -30) }
      // рубашка, галстук, пропуск
      form('M-23 -68Q-28 -50 -24 -31Q0 -25 24 -31Q28 -50 23 -68Q0 -76 -23 -68Z', W, { s: 8, sh: '#b9bfde', tex: () => { stroke('#c9cee6', 1.2, 'M-6 -68V-28M6 -68V-28'); stroke('#aab1d4', 1.3, 'M-22 -44q6 3 8 8M22 -44q-6 3 -8 8') } });
      form('M-4.500 -68H4.500L3 -61L7.500 -40L0 -32L-7.500 -40L-3 -61Z', '#e23542', { s: 3, tex: () => { for (const y of [-56, -48, -40]) stroke('#a3182a', 2, `M-9 ${y + 4}L9 ${y - 3}`) } });
      stroke('#3a9be8', 2.2, 'M-15 -70Q-13 -56 14 -50M15 -70L14 -50'); form(box(8.500, -50, 12, 14, 2), '#ffffff', { s: 2, tex: () => { flat('#3a9be8', 'M8 -50h13v4h-13z'); dot(14.500, -42.500, 2.200, F) } });
      // голова в три четверти: длинная морда смотрит влево, взгляд искоса
      g.save(); g.translate(3, b);
      const E = m == 'ko' || m == 'dizzy' ? m : 'idle', GOLD = '#c79a4e', GREY = '#b9b3a6', GD = '#7d776c', SK = '#c98f78', SKD = '#8f5a52', SKL = '#e6b7a0';
      form(shaggy(8, -98, 33, 31, 36, 4.4), GREY, { s: 10, sh: GD, tex: () => { hairs(-10, -118, 24, 14, 90, GOLD, 10); hairs(-8, -120, 22, 12, 60, '#e2bd72', 9); hairs(18, -94, 24, 28, 130, '#e4dfd3', 12); hairs(24, -88, 18, 26, 60, GD, 11) } });
      form(oval(27, -106, 5, 8, .25), SK, { s: 2.500, sh: SKD }); stroke(SKD, 1.800, 'M26 -111q3 5 1 9');
      // рот: q — насколько открыт, back — где уголок, up — насколько он поднят
      const q = 5, back = 0, lift = 3, cy = -80 - lift; // лицо не меняется: он в ахере, что бы ни случилось
      // лоб, щека, морда, подбородок
      form(`M-17 -113Q-4 -119 9 -112Q17 -104 15 -90Q14 -76 4 -69Q-6 ${-63 + q * .7} -19 ${-65 + q * .8}Q-28 ${-67 + q} -28 ${-76 + q}L-34 -84Q-39 -88 -38 -94Q-36 -99 -28 -99Q-23 -100 -20 -105Z`, SK, { s: 7, sh: SKD, hi: SKL, tex: () => {
        const p = g.createLinearGradient(-30, -96, 6, -80); p.addColorStop(0, '#5e4a4e00'); p.addColorStop(.5, '#5e4a4eaa'); p.addColorStop(1, '#5e4a4e00'); g.fillStyle = p; g.fill(path('M-26 -98Q-12 -101 -4 -92Q0 -86 4 -84L-6 -84Q-20 -92 -26 -98Z')); // тень вдоль морды
        for (const [x, y, l] of [[-22, -99, 5], [-19, -101, 5], [-16, -100, 5], [-13, -98, 4]]) stroke(SKD, 1.200, `M${x} ${y}q2 ${l * .5} 1 ${l}`); // складки на переносице
        stroke(SKD, 1.300, 'M7 -98Q12 -92 10 -84M4 -95Q8 -91 7 -86'); hairs(-14, -66 + q * .7, 14, 5, 60, '#8a5a34', 5); hairs(-14, -67 + q * .7, 13, 4, 30, '#d8a066', 4);
      } });
      // губы, пасть, зубы
      const lipY = -84, m1 = `M-33 ${lipY + 1}Q-16 ${lipY - 1 - lift * .1} ${back} ${cy}`, jaw = `Q${-10} ${cy + 4 + q * 1.300} -27 ${-78 + q}Q-31 ${-80 + q * .6} -33 ${lipY + 1}Z`;
      form(m1 + jaw, '#4a1528', { s: 0, h: 0, line: 2.200, tex: () => { if (q > 7) dot(-14, -76 + q, 9, '#e0708a', 4) } });
      stroke('#d98a86', 3, `M${back - 2} ${cy + 2.500}Q-10 ${cy + 5 + q * 1.250} -26 ${-77.500 + q}`); stroke(INK, 1.300, `M${back} ${cy}Q-10 ${cy + 7.500 + q * 1.300} -27 ${-75.500 + q}`);
      const on = k => { const u = 1 - k; return [u * u * -33 + 2 * u * k * -16 + k * k * back, u * u * (lipY + 1) + 2 * u * k * (lipY - 1 - lift * .1) + k * k * cy] }; // точка на верхней губе
      [[.03, 5, 5.500], [.2, 6.400, 7.600], [.39, 5.600, 6.600], [.56, 4.600, 4.600], [.78, 4.200, 5]].forEach(([k, w, l], n) => { const [x, y] = on(k), L = l * (q < 4 ? .7 : 1); form(`M${x} ${y - .6}H${x + w}L${x + w * .86} ${y + L}Q${x + w * .5} ${y + L + 1.200} ${x + w * .12} ${y + L}Z`, n == 1 ? '#fff8e4' : '#f3e2bd', { s: 1.500, h: .8, sh: '#cda876', line: 1.300 }) });
      stroke(SKD, 3.400, m1); stroke(SKL, 1.200, `M-32 ${lipY - 1.500}Q-16 ${lipY - 3.500 - lift * .1} ${back - 2} ${cy - 2}`); if (lift > 2) stroke(SKD, 1.700, `M${back + 2} ${cy - 5}q4 4 1 9`);
      form(shaggy(12, -78, 9, 9, 13, 3), GREY, { s: 4, sh: GD, line: 0, tex: () => hairs(12, -78, 9, 9, 40, '#ece7db', 8) }); // седая щека
      // нос на самом конце
      form('M-40 -94Q-41 -101 -33 -102Q-24 -103 -23 -97Q-23 -92 -29 -91Q-38 -89 -40 -94Z', '#8d6a63', { s: 3, h: 2, sh: '#5a3f42' }); dot(-30, -94.500, 3, INK, 1.800); dot(-38, -94.500, 1.200, INK, 1.600);
      // глаза: дальний меньше, мешки под глазами, тяжёлая бровь одной полосой
      for (const [x, k] of [[-15.500, .8], [-1, 1]]) {
        const y = -104.500;
        if (E != 'idle') eye(x, y, 3.800 * k, E, x < -9 ? -1 : 1, { iris: '#b06a1e', skin: SK });
        else { const w = oval(x, y, 5.200 * k, 2.500 * k); g.save(); g.fillStyle = '#efe2c4'; g.fill(w); g.clip(w); dot(x - 1.700 * k, y - .2, 2.700 * k, '#b06a1e'); dot(x - 1.900 * k, y - .2, 1.500 * k, INK); dot(x - 2.500 * k, y - 1, .7, '#fff'); g.restore(); stroke(INK, 2.200, `M${x - 5.800 * k} ${y - .4}Q${x} ${y - 2.900 * k} ${x + 6 * k} ${y + .2}`); stroke(INK, 1.200, `M${x - 5 * k} ${y + 1}Q${x} ${y + 3.100 * k} ${x + 5 * k} ${y + 1}`) }
        stroke(SKL, 2, `M${x - 4.500 * k} ${y + 4.600 * k}Q${x + .5} ${y + 7.600 * k} ${x + 5.500 * k} ${y + 4.200 * k}`); stroke(SKD, 1.100, `M${x - 5 * k} ${y + 6 * k}Q${x + .5} ${y + 9.400 * k} ${x + 6.500 * k} ${y + 5.200 * k}`);
      }
      const tilt = 0; form(`M-23 ${-108 - tilt * .4}Q-15 -114 -8 ${-109.500 + tilt}Q0 -115 9 ${-109 - tilt}Q8 ${-105.500 - tilt} 0 ${-108.500 + tilt * .4}Q-8 ${-105 + tilt} -15 ${-107.500 + tilt * .4}Q-20 -105 -23 ${-108 - tilt * .4}Z`, SK, { s: 2.500, h: 1.500, sh: SKD, line: 1.900 });
      if (!OPT.bald) { form('M-14 -129Q4 -112 25 -129Q28 -133 24 -135Q6 -124 -10 -133Q-16 -133 -14 -129Z', '#ffd23f', { s: 3, sh: '#d99a1e' }); form(box(22, -139, 6, 6, 1.500), '#7a5a24', { s: 1, line: 1.600 }) }
      g.restore();
    } },
  moroz: { name: 'Дед Мороз', foe: 1, note: 'Уже отметил. Шапка набок, в бороде мандаринка, на шее гирлянда.',
    draw(m, t) {
      const act = m == 'act', up = m == 'angry', down = m == 'ko' || m == 'dizzy', b = bob(t) * .7; if (act) m = 'laugh';
      const C = '#2f62d6', CD = '#1d3f9c', S = '#f3bd97', SD = '#d98f6f', W = '#f6f5fc', WD = '#b7b1d8', R = '#d8323f', SK = '#a8324a', G = '#ffc83a';
      shadow(52, 11);
      // подарок: коробка с бантом
      const gift = (x, y, r, w, c, c2) => { g.save(); g.translate(x, y); g.rotate(r); form(box(-w / 2, -w / 2, w, w, 2), c, { s: 3, line: 1.8 }); stroke(c2, w * .2, `M0 ${-w / 2 + 1}V${w / 2 - 1}`, 'butt'); stroke(c2, w * .2, `M${-w / 2 + 1} 0H${w / 2 - 1}`, 'butt'); for (const s of [-1, 1]) form(oval(s * w * .22, -w * .6, w * .24, w * .15, s * -.5), c2, { s: 1, line: 1.4 }); g.restore() };
      const mit = (x, y, s) => { form(oval(x + s * 6, y - 3, 3.8, 5, s * .5), R, { s: 2, h: 1 }); form(oval(x, y, 8, 8.4), R, { s: 3, tex: () => knit(x - 8, y - 7, 16, 16, dark(R, .22)) }) };
      const cuff = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); fur(row(-7, 0, 7, 0, 4), 4.4, W); g.restore() };
      const sack = (x, y, r, k = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k);
        gift(-10, -31, -.3, 17, '#43b06a', '#fff6e2'); gift(8, -33, .25, 15, '#ffb52e', R);
        form('M-15 -24Q-40 -8 -34 18Q-28 34 0 34Q28 34 34 18Q40 -8 15 -24Q0 -18 -15 -24Z', SK, { s: 9, tex: () => { for (const [q, w] of [[-14, -20], [0, 0], [14, 20]]) stroke(dark(SK, .3), 1.6, `M${q * .7} -20Q${w} 4 ${w * .8} 32`) } });
        form(box(4, 2, 15, 14, 2), '#e8b04a', { s: 2, line: 1.6 }); stroke('#7a3a1c', 1.4, 'M6 0v3M11 0v3M16 0v3M6 15v3M11 15v3M16 15v3');
        form('M-18 -27Q0 -19 18 -27Q19 -20 15 -17Q0 -11 -15 -17Q-19 -20 -18 -27Z', '#c8465c', { s: 2 }); g.restore() };
      if (!act) sack(-44, -48, -.22, 1.02);
      // валенки
      for (const s of [-1, 1]) form(`M${s * 15 - 9} -20h18v13q7 1 6 8q0 3 -4 3h-23q-4 -8 3 -24z`, '#d9d5ea', { s: 4, tex: () => { hairs(s * 15, -8, 12, 9, 12, '#aaa4c6', 3); star(s * 15, -10, 4, '#8fb4ff') } });
      // шуба
      form('M-27 -80Q-48 -46 -45 -14Q0 0 45 -14Q48 -46 27 -80Q0 -88 -27 -80Z', C, { s: 13, tex: () => { for (const [x, y, r] of [[-28, -36, 7], [28, -34, 7], [-20, -58, 5], [22, -58, 5], [-34, -20, 4], [36, -20, 4]]) { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3; stroke('#bcd3ff', 1.7, `M${x - Math.cos(a) * r} ${y - Math.sin(a) * r}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`) } dot(x, y, 1.6, '#fff') } } });
      fur(Array.from({ length: 9 }, (_, i) => [2 + Math.sin(i * .5) * 2.5, -74 + i * 7.4]), 6, W); fur(row(-43, -13, 43, -13, 15, 7), 6, W);
      // кушак, один конец выбился
      form('M-39 -47Q0 -33 39 -47L41 -37Q0 -23 -41 -37Z', R, { s: 3, tex: () => { for (let i = -4; i < 5; i++) stroke(G, 1.4, `M${i * 9 - 2} ${-40 + (16 - i * i) * .45}l3 3l3 -3`) } }); form('M12 -34Q22 -26 17 -10L26 -8Q31 -26 20 -37Z', R, { s: 2, tex: () => stroke(G, 1.6, 'M17 -13l9 2') }); form(oval(14, -36, 5.6, 5), R, { s: 2 });
      // руки
      if (act) { const k = Math.sin(t * 16) * 1.5; for (const s of [-1, 1]) { limb(`M${s * 26} -70Q${s * 47} -84 ${s * 38} -112`, 16, C); cuff(s * 38, -114, 0); } sack(k, -150, Math.PI, .92); for (const s of [-1, 1]) mit(s * 32 + k, -124, -s);
        gift(-52, -96, -.5, 15, '#43b06a', '#fff6e2'); gift(56, -72, .7, 16, '#ffb52e', R); gift(-60, -40, .4, 14, R, '#fff6e2'); for (const [x, y] of [[52, -112], [-44, -66], [66, -44]]) star(x, y, 5, '#fff') }
      else {
        limb('M-26 -70Q-44 -72 -36 -84', 15, C); cuff(-35, -86, -.5); mit(-34, -93, 1);
        const staff = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); stroke(INK, 8, 'M0 46Q-4 6 2 -58'); stroke('#bfe0ff', 4.6, 'M0 46Q-4 6 2 -58'); stroke('#fff', 1.4, 'M-1.4 44Q-5 6 .6 -56'); for (let i = 0; i < 3; i++) stroke('#5f93e8', 1.8, `M-3.500 ${30 - i * 26}l6 -4`); const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 6.5 : 14; p.lineTo(3 + Math.cos(a) * q, -70 + Math.sin(a) * q) } p.closePath(); form(p, G, { s: 3 }); g.restore() };
        if (up) { limb('M26 -70Q48 -74 48 -96', 15, C); staff(50, -106, .32 + Math.sin(t * 8) * .06); cuff(48, -98, 0); mit(49, -106, -1) }
        else { staff(54, -50, down ? .34 : .13); limb('M26 -70Q44 -66 51 -54', 15, C); cuff(50, -56, -.9); mit(54, -49, -1) }
      }
      g.save(); g.translate(0, b); g.rotate(act ? -.05 : down ? .16 : .07);
      // гирлянда на шее
      stroke(INK, 2.6, 'M-25 -80Q-14 -50 8 -52Q24 -56 26 -80'); stroke('#3c8f55', 1.4, 'M-25 -80Q-14 -50 8 -52Q24 -56 26 -80'); 
      // голова
      if (OPT.bald) for (const [x, r] of [[-7, -.5], [0, 0], [7, .5]]) stroke(WD, 2.2, `M${x} -128q${r * 6} -8 ${r * 16} -11`);
      for (const s of [-1, 1]) form(oval(s * 23, -100, 4.5, 6), S, { s: 2, sh: SD });
      form('M-23 -104Q-25 -82 -13 -76Q0 -71 13 -76Q25 -82 23 -104Q20 -127 0 -127Q-20 -127 -23 -104Z', S, { s: 7, sh: SD });
      blush(0, -91, 14, '#ff4d5a'); blush(0, -91, 13, '#ff4d5a');
      // борода
      g.save(); g.translate(0, -86);
      form('M-23 -10Q-34 10 -25 28Q-22 40 -13 38Q-8 50 2 47Q12 52 16 40Q27 40 27 24Q33 6 24 -11Q14 0 0 -3Q-14 0 -23 -10Z', W, { s: 8, sh: WD, tex: () => { for (const [x, y, q] of [[-18, 6, -4], [-10, 10, -2], [-2, 12, 0], [7, 10, 2], [16, 5, 4], [-14, 24, -2], [-4, 28, 0], [6, 28, 1], [16, 22, 3]]) stroke('#cdc8e4', 1.5, `M${x} ${y}q${q} 7 ${q * .4} 13`) } });
      form(oval(12, 26, 6, 5.6), '#ff952a', { s: 2, line: 1.6 }); stroke('#3c8f55', 2.2, 'M12 20.500l3 -3'); // мандаринка застряла
      g.restore();
      for (const [x, y, c] of [[-23, -73, '#ffc83a'], [-17, -61, '#4ec3ff'], [27, -72, '#ff5d6c']]) form(oval(x, y, 3.2, 4), c, { s: 1, line: 1.4 });
      if (m == 'idle') { stroke(INK, 2.2, 'M-4 -77Q3 -73 10 -78') } else mouth(3, -78, m == 'laugh' ? 8 : 7, m);
      form('M3 -88Q-6 -93 -16 -85Q-21 -80 -17 -78Q-6 -78 3 -83Q12 -77 23 -76Q27 -78 22 -83Q13 -92 3 -88Z', W, { s: 3, sh: WD });
      // глаза: один уже спит
      const asleep = m == 'idle'; for (const s of [-1, 1]) eye(s * 9, -102, 5, m, s, { iris: '#4a7fd0', skin: '#eab08c', lid: asleep ? (s < 0 ? .52 : .14) : 0 });
      for (const s of [-1, 1]) { const y = s < 0 ? -110 : -114, z = m == 'angry' ? 4 : 0, d = `M${s * 4} ${y + z}Q${s * 10} ${y - 4} ${s * 17} ${y + 1}`; stroke(INK, 7, d); stroke(W, 4.4, d) }
      form(oval(1, -93, 7, 6.2), '#f0444a', { s: 2.5, h: 1.6, sh: '#b8243a', line: 1.8 }); dot(-1.5, -95.500, 1.8, '#ffd2cf');
      // шапка набекрень
      if (!OPT.bald) { g.save(); g.translate(2, -115); g.rotate(-.2); form('M-25 0Q-27 -30 -6 -37Q18 -40 25 -12L26 2Z', C, { s: 8, tex: () => { stroke(CD, 1.6, 'M-4 -37Q-10 -18 -8 0M6 -38Q12 -20 11 0'); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3; stroke('#fff', 1.8, `M${1 - Math.cos(a) * 7} ${-19 - Math.sin(a) * 7}L${1 + Math.cos(a) * 7} ${-19 + Math.sin(a) * 7}`) } } }); fur(row(-25, 1, 27, 1, 9, -5), 7, W); form(oval(-4, -39, 6.5, 6), W, { s: 2, sh: WD }); g.restore() }
      g.restore();
      if (m == 'idle') for (const [x, y, r] of [[34, -118, 3], [41, -128, 4.4]]) { g.save(); g.globalAlpha = .8; form(oval(x, y, r), '#ffffff', { s: 1, line: 1.3 }); g.restore() } // икает
    } },
  granny: { name: 'Бабушка с лавочки', foe: 1, note: 'Пуховый платок с узором, стёганое пальто, очки с бликом, авоська с мандаринами. Каждая морщина на месте.',
    draw(m, t) {
      shadow(42, 9); const b = bob(t) * .6, C = '#4f8473', D = '#305a50', S = '#f3c6a2', up = m == 'angry' || m == 'act'; if (m == 'act') m = 'angry';
      const boot = (x, y, r, k = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); form('M-7 -24H7V-9Q16 -8 17 -2Q17 3 12 3H-5Q-8 3 -8 -2Z', '#8f8aa0', { s: 4, tex: () => { hairs(0, -10, 14, 14, 16, '#6d687f', 3); stroke('#3f3a55', 4, 'M-10 2.4h30') } }); form(box(-8.4, -26, 16.8, 5.4, 2.4), '#b6b1c6', { s: 2 }); g.restore() };
      boot(-14, -3, 0, .82); boot(9, -3, 0, .82);
      form('M-22 -70Q-42 -40 -36 -14Q0 -2 36 -14Q42 -40 22 -70Q0 -78 -22 -70Z', C, { s: 11, tex: () => { for (let i = -5; i < 9; i++) { stroke(D, 1.4, `M${i * 12 - 50} -80L${i * 12 + 14} 0`); stroke(D, 1.4, `M${i * 12 + 10} -80L${i * 12 - 54} 0`) } } }); stroke(INK, 2.4, 'M0 -72V-7'); for (const y of [-56, -42, -28]) { form(oval(6, y, 3, 3), '#ffc83a', { s: 1.4, line: 1.5 }) } fur(row(-34, -13, 34, -13, 13, 6), 4.6, '#d9c9b6');
      limb('M-24 -62Q-40 -52 -38 -40', 13, C); form(oval(-38, -34, 6, 6), S, { s: 3 }); stroke(INK, 2, 'M-41 -31Q-50 -20 -48 -6M-35 -31Q-26 -20 -28 -6'); form(box(-46, -22, 10, 19, 2), '#ffffff', { s: 3, tex: () => { flat('#43a4e0', 'M-46 -16h10v6h-10z'); stroke('#e23542', 1.4, 'M-44 -6h6') } }); for (const [x, y] of [[-32, -9], [-36, -3], [-27, -2]]) form(oval(x, y, 5, 4.8), '#ff952a', { s: 2, line: 1.4 }); for (let i = 0; i < 5; i++) { stroke('#e23542cc', 1.2, `M${-50 + i * 5} -18L${-42 + i * 5} 2`); stroke('#e23542cc', 1.2, `M${-26 - i * 5} -18L${-32 - i * 5} 2`) }
      if (up) { limb('M24 -62Q42 -70 42 -88', 13, C); form(oval(42, -96, 6.4, 6.6), S, { s: 3 }); boot(42, -100, .5 + Math.sin(t * 8) * .12, 1.15) } else { limb('M24 -62Q40 -54 38 -44', 13, C); stroke(INK, 6.4, 'M41 -40V2'); stroke('#a56a35', 3.4, 'M41 -40V2'); stroke(INK, 6.4, 'M41 -42Q42 -50 34 -49'); stroke('#a56a35', 3.4, 'M41 -42Q42 -50 34 -49'); form(oval(39, -40, 6.2, 5.6), S, { s: 3 }) }
      g.save(); g.translate(0, b); const K = '#c4b0ea', K2 = '#8d74c9';
      form('M-13 -72L13 -72L24 -44L8 -52L0 -40L-8 -52L-24 -44Z', K, { s: 5, tex: () => { stroke(K2, 1.6, 'M-20 -48L-4 -70M20 -48L4 -70'); for (const [x, y] of [[-14, -54], [14, -54], [0, -48]]) { dot(x, y, 2.6, '#e0506a'); dot(x, y, 1, '#ffc83a') } } });
      if (OPT.bald) { form(oval(0, -118, 10, 9), '#ece9f5', { s: 4, sh: '#b4aed0' }); form(oval(0, -96, 23, 21), '#ece9f5', { s: 5, sh: '#b4aed0' }) } else form(shaggy(0, -93, 29, 28, 40, 1.8), K, { s: 7, sh: K2, tex: () => { for (let r = 0; r < 3; r++) stroke('#ab93dc', 1.2, oval(0, -91, 21 + r * 3, 21 + r * 3)); for (let i = 0; i < 11; i++) { const a = Math.PI * (.92 + i * .116), x = Math.cos(a) * 24.6, y = -92 + Math.sin(a) * 24; for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.256) * 2.3, y + Math.sin(k * 1.256) * 2.3, 1.5, i % 2 ? '#ffffff' : '#e0506a'); dot(x, y, 1.5, '#ffc83a') } } });
      form('M-19 -96Q-20 -78 -10 -73Q0 -68 10 -73Q20 -78 19 -96Q16 -109 0 -109Q-16 -109 -19 -96Z', S, { s: 5, sh: '#dc9a78' }); form('M-19 -95Q-18 -110 0 -110Q18 -110 19 -95Q13 -103 4 -103Q-1 -105 -4 -102Q-14 -103 -19 -95Z', '#ece9f5', { s: 3, sh: '#b4aed0', line: 1.5, tex: () => { for (let i = 0; i < 7; i++) stroke('#c6c0de', 1, `M${-14 + i * 4.6} -109q-3 4 -3 8`) } });
      blush(0, -82, 13); for (const s of [-1, 1]) { stroke('#c98a66', 1.1, `M${s * 15} -91l${s * 3.4} -1.6M${s * 15} -89l${s * 3.6} .2M${s * 15} -87l${s * 3} 1.6`); stroke('#c98a66', 1.2, `M${s * 5} -81Q${s * 9} -78 ${s * 8} -73`) } stroke('#c98a66', 1, 'M-7 -100q7 -2 14 0');
      for (const s of [-1, 1]) eye(s * 8.4, -90, 4.4, m, s, { iris: '#6a7fb0', skin: '#e6ae8a', lid: .12 }); brows(0, -97.6, 8.4, 4.6, m == 'idle' ? 'angry' : m, '#b4aed0', 2.8); for (const s of [-1, 1]) { stroke(INK, 3.4, oval(s * 8.4, -90, 7.4, 7)); stroke('#a24a8f', 1.8, oval(s * 8.4, -90, 7.4, 7)); g.save(); g.globalAlpha = .3; flat('#ffffff', `M${s * 8.4 - 5} -92l4 -4l3 0l-7 8z`); g.restore() } stroke('#a24a8f', 2, 'M-1.4 -91q1.4 -1.4 2.8 0');
      form(oval(0, -83.4, 4, 3.5), '#eba482', { s: 2, h: 1, line: 0 }); stroke('#c26a45', 1.3, 'M-3.4 -82q3.4 2.8 6.8 0'); if (m == 'idle') stroke(INK, 2, 'M-6 -76Q0 -79 6 -75.6'); else mouth(0, -77.4, 6, m); g.restore();
    } }
};
function paint(ctx, k, m = 'idle', t = 0) { const was = g; g = ctx; g.save(); try { ART[k].draw(m, t) } finally { g.restore(); g = was; OPT = {} } }

/* ---------- Готовые картинки ----------
   Рисунок подробный, поэтому каждую пару «персонаж + настроение + облик» рисуем один раз и потом копируем.
   cap(ctx): шапка из старого набора, дорисовывается сверху и получает такой же контур */
const SPR = { w: 180, h: 215, x: 90, y: 190 }, sprites = new Map();
// Память под холсты на телефоне маленькая: храним не больше LIMIT, выкидываем то, что давно не рисовали
const LIMIT = 110; let made = 0; // made: сколько всего нарисовали
function kept(id, make) {
  let c = sprites.get(id); if (c) { sprites.delete(id); sprites.set(id, c); return c }
  if (sprites.size >= LIMIT) { const [old, e] = sprites.entries().next().value; e.width = 0; sprites.delete(old) }
  // рисует процессор (willReadFrequently): сотни мелких штрихов видеочип телефона не переносит. Готовое кладём на обычный холст, его видеочип копирует быстро
  made++; const e = make(); c = document.createElement('canvas'); c.width = e.width; c.height = e.height; c.getContext('2d').drawImage(e, 0, 0); e.width = 0; sprites.set(id, c); return c;
}
const blank = q => { const e = document.createElement('canvas'); e.width = SPR.w * q; e.height = SPR.h * q; const x = e.getContext('2d', { willReadFrequently: true }); x.setTransform(q, 0, 0, q, SPR.x * q, SPR.y * q); return [e, x] };
const sprite = (k, m, opt, q) => kept([k, m, q, JSON.stringify(opt)].join('|'), () => { const [e, x] = blank(q); OPT = opt; paint(x, k, m, .7); return e });
// шапка отдельно от головы: одна картинка на все выражения лица. draw(ctx) рисует её, контур добавляем здесь
const cap = (name, q, draw) => kept(['cap', name, q].join('|'), () => {
  const [h, hx] = blank(q); draw(hx); const [o, ox] = blank(q); ox.setTransform(1, 0, 0, 1, 0, 0); ox.drawImage(h, 0, 0); ox.globalCompositeOperation = 'source-in'; ox.fillStyle = INK; ox.fillRect(0, 0, o.width, o.height);
  const [e, x] = blank(q); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 8; i++) x.drawImage(o, Math.cos(i * TAU / 8) * 2 * q, Math.sin(i * TAU / 8) * 2 * q); x.drawImage(h, 0, 0); h.width = o.width = 0; return e;
});

/* Лобби: неподвижное рисуется один раз на отдельный холст, живое (лампочки, снег, персонажи) каждый кадр */
const scene = (() => {
  const W = 390, H = 780, CX = 195;
  const COLOR = ['#ff4d5e', '#ffc83a', '#3fb8ff', '#ff7ac8'];
  const LEVEL = [[88, 470], [152, 492], [226, 490], [300, 468], [282, 388], [204, 404], [124, 386], [140, 308], [204, 318], [258, 300], [226, 232], [170, 222]];
  let seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const lin = (x, y, x1, y1, ...st) => { const q = g.createLinearGradient(x, y, x1, y1); st.forEach(([k, c]) => q.addColorStop(k, c)); return q };
  const rad = (x, y, R, ...st) => { const q = g.createRadialGradient(x, y, 0, x, y, R); st.forEach(([k, c]) => q.addColorStop(k, c)); return q };
  const glow = (x, y, R, c, a = 1) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.fillStyle = rad(x, y, R, [0, c], [.35, c + '66'], [1, c + '00']); g.fillRect(x - R, y - R, R * 2, R * 2); g.restore() };

  function sky() {
    g.fillStyle = lin(0, 0, 0, 620, [0, '#0d0f38'], [.35, '#272a72'], [.68, '#6a4a9c'], [.88, '#d3789a'], [1, '#ffc09a']); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) { // сияние
      g.save(); g.globalCompositeOperation = 'screen'; for (let x = -10; x < W; x += 5) { const y = 120 + i * 40 + Math.sin(x * .017 + i * 1.7) * 32 + Math.sin(x * .05 + i) * 8, h = 60 + Math.sin(x * .04 + i * 2) * 26; g.fillStyle = lin(0, y - h, 0, y + 14, [0, '#2ad6a000'], [.8, ['#2ad6a040', '#38b6e836', '#9a6af03a'][i]], [1, '#2ad6a000']); g.fillRect(x, y - h, 6, h + 14) } g.restore();
    }
    for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * 400, s = .4 + r() * 1.1; dot(x, y, s, '#ffffff' + ['88', 'bb', 'ff'][i % 3]); if (i % 14 == 0) star(x, y, s * 5, '#ffffffcc') }
    glow(66, 150, 120, '#ffe9b8', .55); g.fillStyle = rad(56, 138, 44, [0, '#fffbe6'], [.7, '#ffe7a8'], [1, '#e8bf78']); g.fill(oval(66, 150, 33)); g.save(); g.clip(oval(66, 150, 33)); for (const [x, y, q] of [[52, 140, 7], [76, 160, 9], [74, 136, 4], [56, 164, 5], [88, 146, 4]]) { dot(x, y, q, '#e3bd7c88'); dot(x + 1, y + 1, q * .8, '#f6d99a88') } dot(82, 158, 34, '#b98a6a22'); g.restore();
  }
  function city() {
    for (const [n, base, c, lit, a] of [[13, 520, '#5b4590', .35, 80], [9, 548, '#40306f', .5, 105]]) {
      let x = -14; for (let i = 0; i < n; i++) {
        const w = W / n * (.92 + r() * .5), h = a * (.5 + r() * .8), y = base - h; if (x > W) break;
        g.fillStyle = lin(x, 0, x + w, 0, [0, lite(c, .14)], [.62, c], [.63, dark(c, .3)], [1, dark(c, .4)]); g.fillRect(x, y, w, h + 60);
        for (let yy = y + 9; yy < base + 10; yy += 10) for (let xx = x + 5; xx < x + w - 6; xx += 8) if (r() < .8) { const on = r() < lit; g.fillStyle = on ? ['#ffd97a', '#ffb45e', '#ffe9a8'][r() * 3 | 0] : '#2b2158'; g.fillRect(xx, yy, 4, 5.4); if (on) { g.globalAlpha = .35; g.fillRect(xx - 1, yy - 1, 6, 7.4); g.globalAlpha = 1 } }
        flat('#eae4ff', `M${x - 2} ${y + 2}Q${x + w * .3} ${y - 5} ${x + w * .6} ${y - 1}T${x + w + 2} ${y + 2}V${y + 5}H${x - 2}Z`); flat('#b9acea', `M${x - 2} ${y + 3.6}H${x + w + 2}V${y + 5.4}H${x - 2}Z`);
        if (i % 3 == 1) { stroke('#2b2158', 1.2, `M${x + w * .5} ${y}v-20M${x + w * .5 - 5} ${y - 14}h10M${x + w * .5 - 3.4} ${y - 18}h6.8`); dot(x + w * .5, y - 21, 1.3, '#ff5a6a') } else { g.fillStyle = dark(c, .3); g.fillRect(x + w * .66, y - 12, 7, 12); flat('#eae4ff', `M${x + w * .66 - 1} ${y - 11}q4.5 -5 9 0z`); for (let k = 0; k < 4; k++) dot(x + w * .66 + 5 + k * 5, y - 18 - k * 8, 4 + k * 2, '#cfc4f522') }
        x += w + 1
      }
    }
    glow(CX, 560, 260, '#ff9a7a', .28);
  }
  function snow() {
    for (const [y, a, b, c, d] of [[540, 14, 60, '#b7a9ea', '#8d7fd0'], [562, 10, 80, '#dcd4fb', '#a99ae2'], [592, 7, 95, '#f6f2ff', '#c3b8f0']]) { const p = new Path2D(); p.moveTo(-5, H); for (let x = -5; x <= W + 5; x += 5) p.lineTo(x, y + Math.sin(x / b * 1.7 + y) * a + Math.sin(x / 23 + y) * 1.6); p.lineTo(W + 5, H); p.closePath(); g.fillStyle = lin(0, y - a, 0, y + 130, [0, c], [1, d]); g.fill(p); g.save(); g.clip(p); rim(p, 0, -3, '#ffffff', .9); g.restore() }
    g.fillStyle = lin(0, 600, 0, H, [0, '#ffffff00'], [1, '#8f7fd655']); g.fillRect(0, 590, W, 200);
    for (let i = 0; i < 150; i++) dot(r() * W, 600 + r() * 180, .5 + r() * .7, i % 3 ? '#ffffff' : '#a99be2');
    for (const [x0, k] of [[20, 1], [300, -1]]) for (let i = 0; i < 9; i++) { const x = x0 + i * 9 * k + (i % 2) * 5, y = 742 - i * 9; dot(x, y, 4.2, '#a598e0', 2); dot(x, y + .9, 3.4, '#cfc6f6', 1.2) }
  }
  const TIER = [[104, 214, 62], [152, 296, 96], [214, 384, 128], [282, 478, 164]];
  function tree() {
    g.fillStyle = rad(CX + 22, 548, 180, [0, '#4a3a92aa'], [1, '#4a3a9200']); g.save(); g.translate(0, 548); g.scale(1, .2); g.translate(0, -548); g.fillRect(0, 300, W, 500); g.restore();
    form(`M${CX - 17} 470L${CX - 21} 556Q${CX} 566 ${CX + 22} 556L${CX + 17} 470Z`, '#7a4a30', { s: 11, tex: () => { for (let i = 0; i < 26; i++) { const x = CX - 20 + r() * 40, y = 476 + r() * 76; stroke(i % 2 ? '#54301f' : '#a06a44', 1.3, `M${x} ${y}q${r() * 4 - 2} 7 ${r() * 3 - 1.5} ${8 + r() * 8}`) } form(oval(CX + 3, 522, 4, 5.4), '#54301f', { line: 1, s: 2 }) } }); fur(row(CX - 27, 558, CX + 28, 558, 7, 2), 6, '#ffffff');
    for (let k = 3; k >= 0; k--) {
      const [y0, y1, w] = TIER[k], n = 7 + k * 2;
      let d = `M${CX} ${y0}Q${CX - w * .34} ${y0 + (y1 - y0) * .6} ${CX - w} ${y1 - 8}`; for (let i = 0; i < n; i++) { const a = CX - w + i * 2 * w / n, b = a + 2 * w / n; d += `Q${(a + b) / 2} ${y1 + 17 - Math.abs((a + b) / 2 - CX) / w * 8} ${b} ${y1 - 8 + Math.sin((i + 1) / n * Math.PI) * 7}` } d += `Q${CX + w * .34} ${y0 + (y1 - y0) * .6} ${CX} ${y0}Z`;
      const p = path(d); stroke(INK, 5, d); g.fillStyle = lin(CX - w, 0, CX + w, 0, [0, '#1f7a5a'], [.5, '#13604e'], [1, '#0a3b40']); g.fill(p); g.save(); g.clip(p);
      for (let y = y1 + 6; y > y0; y -= 7) { // лапы хвои снизу вверх
        const u = (y - y0) / (y1 - y0), hw = w * u ** 1.25 + 5; for (let x = -hw; x <= hw; x += 7) {
          const X = CX + x + r() * 5 - 2.5, side = x / w, base = mix('#46b57c', '#0c4746', Math.max(0, Math.min(1, side * .62 + .46 + (r() - .5) * .34))), L = 9 + r() * 5;
          for (let i = -2; i <= 2; i++) stroke(i < 0 ? lite(base, .1) : base, 1.5, `M${X} ${y - 6}q${i * 1.4 + side * 3} ${L * .5} ${i * 2.9 + side * 9} ${L}`)
        }
      }
      if (k) { const Y = TIER[k - 1][1] - 6; g.fillStyle = lin(0, Y, 0, Y + 42, [0, '#04252ecc'], [1, '#04252e00']); g.fillRect(CX - 160, Y, 320, 42) } g.restore();
      // снег на лапах
      for (let i = 0; i < n; i++) { const a = CX - w + (i + .5) * 2 * w / n, y = y1 - 5 + Math.sin((i + .5) / n * Math.PI) * 7, s = w / n * (.72 + r() * .2); form(`M${a - s} ${y - 3}Q${a - s * .6} ${y - 11} ${a} ${y - 10}Q${a + s * .7} ${y - 11} ${a + s} ${y - 2}Q${a + s * .6} ${y + 6} ${a + s * .2} ${y + 3}Q${a - s * .2} ${y + 9} ${a - s * .5} ${y + 3}Q${a - s * .9} ${y + 4} ${a - s} ${y - 3}Z`, '#ffffff', { s: 3.4, sh: '#b3a8ea', h: 0, line: 1.5 }) }
      for (let i = 0; i < 5 + k * 3; i++) { const u = .3 + r() * .5, y = y0 + (y1 - y0) * u, x = CX + (r() * 2 - 1) * w * u * .8; form(`M${x - 8} ${y}Q${x - 3} ${y - 6} ${x + 4} ${y - 4}Q${x + 10} ${y - 3} ${x + 9} ${y + 1}Q${x + 2} ${y + 4} ${x - 8} ${y}Z`, '#f6f2ff', { s: 2, sh: '#b3a8ea', h: 0, line: 0 }) }
    }
  }
  const wire = () => { const p = new Path2D(), q = [...LEVEL, [CX, 128]]; q.forEach(([x, y], i) => { if (!i) return p.moveTo(x, y - 14); const [a, b] = q[i - 1]; p.quadraticCurveTo((a + x) / 2 + (Math.abs(y - b) > 40 ? (a > CX ? 26 : -26) : 0), Math.max(b, y) + 8, x, y - 14) }); return p };
  function toys() {
    stroke('#04252e', 4.4, wire()); stroke('#2f8a5c', 1.6, wire());
    for (const [x, y, k] of [[196, 180, 'cane'], [106, 346, 'candy'], [250, 352, 'cane'], [176, 356, 'mandarin'], [66, 436, 'candy'], [186, 446, 'cane'], [262, 444, 'mandarin'], [332, 446, 'candy'], [168, 268, 'mandarin'], [236, 270, 'candy']]) {
      stroke('#d9a13f', 1, `M${x} ${y - 9}v5`);
      if (k == 'cane') { stroke(INK, 6, `M${x} ${y + 12}V${y - 1}q0 -6 6 -6q5 0 5 6`); stroke('#ffffff', 3.6, `M${x} ${y + 12}V${y - 1}q0 -6 6 -6q5 0 5 6`); for (let i = 0; i < 3; i++) stroke('#e23542', 2, `M${x - 1.6} ${y + 9 - i * 5}l3.2 -2.4`, 'butt'); stroke('#e23542', 2, `M${x + 4} ${y - 8.6}l2 3.4`, 'butt') }
      if (k == 'mandarin') { form(oval(x, y + 2, 7.4, 6.8), '#ff952a', { s: 3, line: 1.5 }); flat('#4fae52', `M${x} ${y - 5}q5 -5 9 -1q-4 4 -9 1z`) }
      if (k == 'candy') { for (const s of [-1, 1]) form(`M${x + s * 5} ${y}l${s * 7} -5v10z`, '#ff7ac8', { s: 2, line: 1.4 }); form(oval(x, y, 6, 5.4), '#ffffff', { s: 2.4, line: 1.4, tex: () => { for (let i = 0; i < 3; i++) stroke('#e23542', 2, `M${x - 5 + i * 5} ${y - 6}q3 6 -1 12`) } }) }
    }
  }
  function gift(x, y, w, h, c, rib) {
    dot(x + 8, y + 2, w * .72, '#4a3a9266', 6); form(`M${x - w / 2} ${y - h + 5}L${x + w * .12} ${y - h + 9}V${y + 4}L${x - w / 2} ${y}Z`, c, { s: 0, tex: () => { for (let i = 0; i < 9; i++) star(x - w / 2 + 4 + r() * w * .6, y - h + 8 + r() * h, 2.4, '#ffffff66') } }); form(`M${x + w * .12} ${y - h + 9}L${x + w / 2} ${y - h + 3}V${y - 2}L${x + w * .12} ${y + 4}Z`, dark(c, .3), { s: 3, h: 0 });
    form(`M${x - w / 2 - 2} ${y - h + 4}L${x - w * .1} ${y - h - 2}L${x + w / 2 + 2} ${y - h + 2}L${x + w * .12} ${y - h + 9}Z`, lite(c, .16), { s: 0 }); flat(rib, `M${x - w * .26} ${y - h + 7}l${w * .13} 1.2V${y + 2.4}l${-w * .13} -1.6z`); flat(dark(rib, .25), `M${x + w * .27} ${y - h + 7}l${w * .1} -1.4V${y - .4}l${-w * .1} 2z`);
    for (const s of [-1, 1]) form(`M${x} ${y - h + 2}Q${x + s * 5} ${y - h - 12} ${x + s * 13} ${y - h - 8}Q${x + s * 13} ${y - h + 1} ${x} ${y - h + 2}Z`, rib, { s: 2, line: 1.5 }); form(oval(x, y - h + 1, 3, 2.8), rib, { s: 1, line: 1.4 });
  }
  function back() {
    seed = 11; sky(); city(); snow(); tree(); toys();
    gift(148, 590, 46, 40, '#e23542', '#fff3d6'); gift(246, 592, 44, 36, '#ffb52e', '#e23542'); gift(196, 604, 50, 34, '#3a9be8', '#fff3d6');
  }
  /* В лобби больше десяти тысяч штрихов. Рисовать их на телефоне нельзя: от этого падал Telegram целиком.
     Поэтому слои один раз нарисованы в img/lobby-*.webp страницей tools/lobby.html, игра только ставит картинки на место.
     Менял рисунок ёлки или города: открой tools/lobby.html и сохрани слои заново */
  const GIFTS = [[-62, 0, 44, 38, '#e23542', '#fff3d6'], [54, -1, 42, 34, '#ffb52e', '#e23542'], [-28, 11, 28, 22, '#3a9be8', '#fff3d6'], [88, 9, 28, 22, '#9a6ae0', '#ffc83a']];
  const LAYERS = { // x, y, w, h: какой кусок рисунка попал в картинку
    back: { x: 0, y: 0, w: W, h: H, draw() { sky(); city(); snow() } },
    tree: { x: -10, y: 60, w: 410, h: 570, draw: tree },
    gifts: { x: -110, y: -70, w: 240, h: 100, draw() { for (const p of GIFTS) gift(...p) } }
  };
  function layer(name, q) { // рисует слой, нужно только для tools/lobby.html
    const L = LAYERS[name], e = document.createElement('canvas'), was = g; e.width = L.w * q; e.height = L.h * q; g = e.getContext('2d', { willReadFrequently: true }); g.setTransform(q, 0, 0, q, -L.x * q, -L.y * q); seed = 11; L.draw(); g = was; return e;
  }
  /* img: загруженные слои, box: где на экране стоит ёлка, hz: горизонт, foot: где стоят подарки, end: низ двора, d: плотность экрана */
  function place(c, img, w, h, d, box, hz, foot, end) {
    const put = (name, x, y, sx, sy) => { const L = LAYERS[name]; c.drawImage(img[name], x + L.x * sx, y + L.y * sy, L.w * sx, L.h * sy) };
    c.setTransform(d, 0, 0, d, 0, 0); const k = Math.max(w / W, hz / 545); put('back', (w - W * k) / 2, hz - 545 * k, k, k);
    const q = c.createLinearGradient(0, hz + 40, 0, end); q.addColorStop(0, '#ffffff00'); q.addColorStop(.8, '#ffffff'); q.addColorStop(1, '#ffffff'); c.fillStyle = q; c.fillRect(0, hz + 40, w, h);
    const sx = box.width * .485 / 164, sy = box.height * .9 / (478 - 104), top = box.top + box.height * .055, mid = box.left + box.width / 2;
    put('tree', mid - CX * sx, top - 104 * sy, sx, sy); put('gifts', mid, foot, sx * .92, sx * .92);
  }
  return { layer, place };
})();

return { ART, SPR, INK, sprite, cap, made: () => made, scene, paint: (ctx, k, m, t, o = {}) => { OPT = o; paint(ctx, k, m, t) } };
})();
