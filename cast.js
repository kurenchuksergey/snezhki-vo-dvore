// Герои с собственным телом. Кто записан в SKINS (game.js), тот в игре, остальные кандидаты: видны только в characters.html.
// draw(a, m, t): a инструменты рисования, m настроение, t время. Начало координат между ступнями
const CAST = {
  nut: { h: 82, name: 'Щелкунчик', role: 'Босс', act: 'Щёлк',
    draw({ g, el, rr, line, poly, arc, eyes, INK }, m, t, { bald, spit = 1 } = {}) {
      const open = m == 'act' ? 6 + Math.abs(Math.sin(t * 9)) * 5 : m == 'ouch' ? 5 : 0;
      rr(-9, -12, 8, 12, 2, '#fff'); rr(1, -12, 8, 12, 2, '#fff'); rr(-10, -5, 9, 6, 2, INK); rr(1, -5, 9, 6, 2, INK);
      line(6.5, '#c22a3d', [-12, -28], [-19, -15]); line(6.5, '#c22a3d', [12, -28], [19, -15]); el(-19, -13, 3.6, 3.6, '#fff'); el(19, -13, 3.6, 3.6, '#fff');
      rr(-13, -33, 26, 23, 4, '#e0313c'); rr(5, -33, 8, 23, 4, '#b8232f'); line(3, '#fff', [-11, -32], [10, -12]); line(3, '#fff', [11, -32], [-10, -12]); rr(-13, -14, 26, 4, 0, INK); rr(-3, -15, 6, 6, 1, '#ffc21f');
      for (const d of [-1, 1]) { rr(d * 13 - 5, -34, 10, 4.5, 2, '#ffc21f') }
      rr(-12, -58, 24, 25, 5, '#f7cfa8'); poly('#fff', [-12, -37 + open * .4], [12, -37 + open * .4], [6, -25 + open], [-6, -25 + open]);
      rr(-8.5, -42, 17, 5 + open, 1, '#5a1626'); rr(-8, -42, 16, 3.6, .6, '#fff'); rr(-8, -40.5 + open, 16, 3.6, .6, '#fff'); for (let i = -1; i < 2; i++) { line(.8, '#b9b4c9', [i * 4, -42], [i * 4, -38.6]); line(.8, '#b9b4c9', [i * 4, -40.2 + open], [i * 4, -37 + open]) }
      line(3, '#fff', [-10, -45], [-4, -46.5], [0, -44.5], [4, -46.5], [10, -45]); el(-8.5, -46.5, 2.6, 1.7, '#ff9a8d'); el(8.5, -46.5, 2.6, 1.7, '#ff9a8d');
      eyes(m == 'act' ? 'angry' : m, [-5, 5], -51.5, 1.7, INK, 1);
      if (bald) { g.fillStyle = '#5a3a28'; g.beginPath(); g.arc(0, -56, 12.4, Math.PI, 0); g.fill(); for (let i = 0; i < 5; i++) line(3, '#5a3a28', [-8 + i * 4, -64], [-11 + i * 5.4, -71]) } else { rr(-11.5, -78, 23, 23, 3, '#2b2350'); rr(-13, -59, 26, 4.5, 2, '#ffc21f'); rr(-3.5, -73, 7, 9, 2, '#ffc21f'); el(0, -80, 4, 5, '#e0313c'); }
      if (m == 'act' && spit) { el(-24, -40, 6, 6, '#b9b0e4'); el(-24, -40, 5, 5, '#fff'); line(2, '#fff', [-34, -40], [-44, -40]); line(2, '#fff', [-33, -45], [-41, -47]) }
    } },
  yaga: { h: 66, name: 'Баба-яга', act: 'Летит в ступе',
    draw({ g, el, rr, line, poly, eyes, mouth, INK }, m, t) {
      const fly = 7 + Math.sin(t * 2.4) * 2.5, sw = m == 'act' ? Math.sin(t * 9) * .7 : Math.sin(t * 1.4) * .06; g.translate(0, -fly);
      g.save(); g.translate(17, -26); g.rotate(sw + .28); line(3.4, '#8a5a3c', [0, -34], [0, 22]); poly('#d9a13f', [-3, 18], [3, 18], [9, 38], [-9, 38]); for (let i = -2; i < 3; i++) line(1.2, '#a8751f', [i * 1.3, 21], [i * 3.4, 37]); line(2.6, '#e0313c', [-4, 21], [4, 21]); g.restore();
      line(7, '#5d4a7a', [-11, -30], [-20, -23]); line(7, '#5d4a7a', [11, -30], [17, -26]); el(-21, -22, 3.6, 3.6, '#d9b48f'); el(18, -26, 3.6, 3.6, '#d9b48f');
      rr(-13, -36, 26, 18, 8, '#5d4a7a');
      poly('#8a5a3c', [-20, -24], [20, -24], [14, 0], [-14, 0]); poly('#6b4330', [8, -24], [20, -24], [14, 0], [6, 0]); el(0, -24, 20, 4.5, '#54334a'); rr(-13, -34, 26, 10.5, 6, '#5d4a7a'); line(2.4, '#d9a13f', [-19, -18], [19, -18]); line(2.4, '#d9a13f', [-15.5, -5], [15.5, -5]);
      el(0, -45, 11.5, 11, '#e2bd97'); poly('#b9b4c9', [-11, -47], [-15, -33], [-8, -37]); poly('#b9b4c9', [11, -47], [15, -33], [8, -37]);
      eyes(m == 'act' ? 'angry' : m, [-4.8, 4.8], -47, 1.6, INK, 1, '#8d879f'); poly('#cf9f78', [-2.5, -46], [2.5, -46], [5, -38.5], [1, -37.5]); el(4.6, -39.8, 1.1, 1.1, '#8c5a3c'); mouth(m == 'act' ? 'laugh' : m, -1, -35.8, .85); if (m != 'ouch') rr(-3, -36.4, 1.8, 2.6, .4, '#fff');
      g.fillStyle = '#e0313c'; g.beginPath(); g.moveTo(-13.5, -42); g.quadraticCurveTo(-14, -60, 0, -60); g.quadraticCurveTo(14, -60, 13.5, -42); g.quadraticCurveTo(9, -53, 0, -53); g.quadraticCurveTo(-9, -53, -13.5, -42); g.fill(); for (const [x, y] of [[-9, -52], [-3, -57], [4, -57], [10, -51]]) el(x, y, 1.6, 1.6, '#fff'); poly('#e0313c', [-2, -61], [-8, -67], [0, -64], [8, -67], [2, -61])
    } },
  dragon: { h: 74, name: 'Змей Горыныч', role: 'Герой. Три головы дышат огнём: плавят все стенки врагов и бьют по иглу', act: 'Огонь',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t) {
      const C = '#5aa64a', D = '#3c7a35', Y = '#f4d47a', w = Math.sin(t * 2);
      g.strokeStyle = D; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, -6); g.quadraticCurveTo(30, 0, 33, -13 + w * 2); g.stroke(); poly('#e0503c', [29, -13 + w * 2], [40, -15 + w * 2], [33, -23 + w * 2]);
      for (const d of [-1, 1]) { const f = Math.sin(t * (m == 'act' ? 9 : 2)) * 4; poly(D, [d * 11, -28], [d * 32, -44 + f], [d * 28, -31 + f * .6], [d * 24, -26 + f * .4], [d * 19, -21]) }
      el(-8, -3, 8, 4.5, D); el(8, -3, 8, 4.5, D); el(0, -17, 16, 16, C); el(0, -14, 10, 12, Y); for (let i = 0; i < 3; i++) line(1.6, '#d9b04f', [-8, -20 + i * 6], [8, -20 + i * 6]);
      [[-19, -48, -.5], [19, -48, .5], [0, -60, 0]].forEach(([x, y, k], i) => { const s = Math.sin(t * 2 + i * 2) * 1.8, X = x + s, H = [X, y]; g.strokeStyle = C; g.lineWidth = 9; g.beginPath(); g.moveTo(k * 14, -27); g.quadraticCurveTo(k * 34, -34, X, y + 6); g.stroke();
        for (const d of [-1, 1]) poly(Y, [X + d * 4, y - 8], [X + d * 9, y - 16], [X + d * 8.5, y - 5]); el(X, y, 10.5, 9.5, C); el(X, y + 4.5, 8, 5.2, '#7cc267'); for (const d of [-1, 1]) el(X + d * 2.6, y + 2.6, .9, .9, D);
        const M = m == 'act' ? 'angry' : m == 'idle' && i == 1 ? 'laugh' : m; eyes(M, [X - 4.4, X + 4.4], y - 2.5, 1.5, INK, 1);
        if (m == 'act') { const f = 1 + Math.sin(t * 20 + i) * .15; poly('#ff8a3c', [X - 5, y + 6], [X + 5, y + 6], [X + 9 * f, y + 21], [X, y + 28 * f], [X - 9 * f, y + 21]); poly('#ffd23f', [X - 3, y + 7], [X + 3, y + 7], [X + 4, y + 16], [X, y + 20 * f], [X - 4, y + 16]) } else mouth(m == 'idle' ? (i == 2 ? 'sad' : 'idle') : m, X, y + 7, .7) }); g.lineCap = 'butt'
    } },
  koschei: { h: 70, name: 'Кощей', act: 'Лечится',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK, TAU }, m, t) {
      const up = m == 'act' ? Math.abs(Math.sin(t * 3)) * 7 : 0; if (m == 'act') { for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t; line(2.6, '#8fe07a', [Math.cos(a) * 26, -30 + Math.sin(a) * 30], [Math.cos(a) * 33, -30 + Math.sin(a) * 37]) } } g.translate(0, -up);
      const w = Math.sin(t * 2) * 1.5; poly('#2f3a52', [-11, -34], [11, -34], [20 + w, -3], [12, -7], [6 + w, -1], [0, -6], [-6 + w, -1], [-12, -7], [-20 + w, -3]); rr(-6, -7, 4.5, 8, 1.5, '#d9d4c2'); rr(2, -7, 4.5, 8, 1.5, '#d9d4c2');
      rr(-9, -33, 18, 23, 4, '#495a7d'); for (let i = 0; i < 3; i++) line(2, '#e9e4d2', [-6, -29 + i * 4.5], [6, -29 + i * 4.5]); line(2, '#e9e4d2', [0, -31], [0, -17]); rr(-10, -15, 20, 4, 1, '#ffc21f');
      line(4.6, '#495a7d', [-10, -31], [-18, -21], [-14, -13]); line(4.6, '#495a7d', [10, -31], [18, -23]); el(-13.5, -12, 3, 3, '#e9e4d2'); el(19, -23, 3, 3, '#e9e4d2');
      g.save(); g.translate(24, -29); g.rotate(Math.sin(t * 3) * .08); el(0, 0, 7, 9, '#8fb9a0'); el(0, 0, 6, 8, '#e8f7e4'); line(1.6, '#3c7a35', [0, -5], [0, 5]); el(-2, -3, 1.4, 2, '#fff'); g.restore();
      el(0, -46, 10.5, 11.5, '#e2e6c9'); rr(-7, -40, 14, 8, 4, '#e2e6c9'); poly('#c9cfab', [-9, -44], [-5, -38], [-6, -44]); poly('#c9cfab', [9, -44], [5, -38], [6, -44]); eyes(m == 'act' ? 'angry' : m, [-4.4, 4.4], -47, 1.6, INK, 1, '#7d8a5d'); poly('#b9bf98', [-1.6, -43], [1.6, -43], [0, -40]); mouth(m == 'act' ? 'laugh' : m, 0, -36, .8);
      poly('#ffc21f', [-11, -54], [-13, -68], [-7, -60], [-4, -72], [0, -61], [4, -72], [7, -60], [13, -68], [11, -54]); el(0, -57, 2.2, 2.2, '#e0313c')
    } },
  queen: { h: 74, name: 'Снежная королева', role: 'Герой. Замораживает всех врагов на 4 секунды', act: 'Заморозка',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK, TAU }, m, t) {
      poly('#7fb8e6', [-9, -33], [9, -33], [21, 0], [-21, 0]); poly('#5c97cf', [4, -33], [9, -33], [21, 0], [9, 0]); for (let i = -2; i < 3; i++) poly('#e9f7ff', [i * 8.4 - 4.2, 0], [i * 8.4 + 4.2, 0], [i * 8.4, -9]); rr(-9.5, -36, 19, 12, 5, '#a9d8f5'); line(2.2, '#fff', [-8, -24], [8, -24]);
      for (const d of [-1, 1]) line(5, '#a9d8f5', [d * 9, -32], [d * 17, m == 'act' ? -42 : -22]); el(-17, m == 'act' ? -44 : -20, 3, 3, '#dff0fb');
      const y = m == 'act' ? -46 : -24; line(2.4, '#5c97cf', [18, y + 22], [18, y - 20]); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + (m == 'act' ? t * 3 : 0); line(2.2, '#fff', [18, y - 24], [18 + Math.cos(a) * 8, y - 24 + Math.sin(a) * 8]) } el(18, y - 24, 3, 3, '#43b9f0'); el(18, y + 1, 3, 3, '#dff0fb');
      poly('#f3f8ff', [-12, -50], [-15, -26], [-7, -31]); poly('#f3f8ff', [12, -50], [15, -26], [7, -31]); el(0, -46, 11, 11, '#dfeaf8'); g.fillStyle = '#f3f8ff'; g.beginPath(); g.arc(0, -48, 12, Math.PI * .98, TAU + .06); g.quadraticCurveTo(4, -53, 0, -56); g.quadraticCurveTo(-4, -53, -12, -47); g.fill();
      eyes(m == 'idle' ? 'idle' : m == 'act' ? 'angry' : m, [-4.6, 4.6], -45.5, 1.6, '#24527f', 1, '#8fb0d6'); for (const d of [-1, 1]) { el(d * 7.2, -41.5, 2.2, 1.4, '#9fc4ee'); if (m == 'idle') line(1.2, '#24527f', [d * 7, -47], [d * 9.5, -48.5]) } mouth(m, 0, -38.6, .72, '#3f6fae');
      for (const [x, h] of [[-9, 9], [-4.5, 14], [0, 19], [4.5, 14], [9, 9]]) poly(x ? '#a9e0fb' : '#dff4ff', [x - 2.8, -56], [x + 2.8, -56], [x * 1.15, -56 - h]);
      if (m == 'act') for (let i = 0; i < 9; i++) { const k = (t * .8 + i / 9) % 1, a = i * 2.4; g.globalAlpha = 1 - k; el(Math.cos(a) * (18 + k * 26), -34 + Math.sin(a) * (16 + k * 24), 2.6, 2.6, '#fff') } g.globalAlpha = 1
    } },
  krampus: { h: 70, name: 'Крампус', act: 'Достаёт уголь',
    draw({ g, el, rr, line, poly, eyes, mouth, INK }, m, t) {
      const B = '#5b3d33', D = '#402a24', b = m == 'act' ? Math.sin(t * 13) * 2.5 : 0; g.save(); g.translate(b, 0); el(21, -20, 15, 17, '#a8804f'); el(19, -21, 13, 15, '#c79a63'); poly('#c79a63', [15, -34], [27, -34], [31, -42], [11, -42]); line(2.6, '#8a5a3c', [13, -35], [28, -35]); rr(15, -24, 8, 8, 1, '#e0503c'); if (m == 'act') { el(20, -44, 6, 6, '#f6bd95'); el(17.8, -45, 1, 1.5, INK); el(22.2, -45, 1, 1.5, INK); el(20, -41.5, 1.6, 2, '#7a1f3a'); g.fillStyle = '#12958c'; g.beginPath(); g.arc(20, -46, 6.4, Math.PI, 0); g.fill() } g.restore();
      for (const d of [-1, 1]) { rr(d * 6 - 4, -12, 8, 10, 3, D); poly(INK, [d * 6 - 5, 0], [d * 6 - 3, -5], [d * 6 + 3, -5], [d * 6 + 5, 0]) } el(0, -21, 14, 15, B); for (let i = 0; i < 6; i++) line(2, D, [-8 + i % 3 * 7, -28 + (i / 3 | 0) * 9], [-6 + i % 3 * 7, -23 + (i / 3 | 0) * 9]);
      line(7, B, [-12, -28], [-21, -17]); line(7, B, [12, -28], [16, -34]); el(-22, -15, 4, 4, D); el(15, -36, 4, 4, D); for (let i = 0; i < 4; i++) { el(-22, -10 + i * 4.2, 1.8, 2.5, '#8f9cb5') } el(-22, 8, 4.5, 3.6, '#ffc21f');
      el(0, -44, 12, 11.5, B); el(0, -41, 9, 8, '#a8674f'); eyes(m == 'act' ? 'angry' : m, [-4.6, 4.6], -45, 1.7, INK, 1, D); el(0, -41, 2.6, 2, '#e0503c'); mouth(m == 'idle' ? 'laugh' : m == 'act' ? 'laugh' : m, 0, -36.5, .95); if (m == 'idle' || m == 'act') { rr(-3, -38, 1.6, 2.4, .4, '#fff'); poly('#e0313c', [-1, -35.5], [2.5, -35.5], [3, -29 + Math.sin(t * 5)], [0, -28 + Math.sin(t * 5)]) }
      for (const d of [-1, 1]) { g.strokeStyle = '#d9c7a4'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 8, -53); g.bezierCurveTo(d * 13, -66, d * 23, -60, d * 19, -72); g.stroke(); g.lineCap = 'butt'; for (const [x, y] of [[11, -58.5], [15.5, -62], [19, -65]]) line(1.2, '#a8936b', [d * x - 2, y - 1], [d * x + 2, y + 1.4]); poly(B, [d * 11, -46], [d * 19, -50], [d * 12, -40]) }
    } },
  mouse: { h: 72, name: 'Мышиный король', act: 'Зовёт мышей',
    draw({ g, el, rr, line, poly, eyes, mouth, INK }, m, t) {
      const C = '#8d8aa3', D = '#6b6884', w = Math.sin(t * 2) * 3; g.strokeStyle = '#e8a6b4'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, -5); g.bezierCurveTo(30, 4, 24, -16, 37, -14 + w); g.stroke(); g.lineCap = 'butt';
      poly('#c22a3d', [-10, -34], [10, -34], [19, -2], [-19, -2]); poly('#961c2d', [4, -34], [10, -34], [19, -2], [9, -2]); for (let i = 0; i < 8; i++) el(-17 + i * 5, -2, 3.4, 3.6, i % 2 ? '#fff' : '#efe9f7'); el(-1, -18, 9, 13, C); rr(-10, -14, 18, 4, 1, '#ffc21f'); el(-6, 1, 6, 3, '#e8a6b4'); el(6, 1, 6, 3, '#e8a6b4');
      line(5.5, C, [-10, -30], [-20, -22]); line(5.5, C, [10, -30], [19, m == 'act' ? -40 : -22]); el(-21, -21, 3.2, 3.2, '#e8a6b4'); const s = m == 'act' ? -42 : -22; el(20, s, 3.2, 3.2, '#e8a6b4'); line(3, '#dfe6f3', [21, s - 2], [28, s - 24]); line(3, '#ffc21f', [16, s - 4], [25, s - 1]);
      for (const d of [-1, 1]) { el(d * 13, -57, 9, 9.5, C); el(d * 13, -56.5, 6, 6.5, '#e8a6b4') } el(0, -46, 13, 12, C); el(0, -40, 7.5, 5.8, '#c9c6da'); eyes(m == 'act' ? 'angry' : m, [-5, 5], -48, 1.7, INK, 1, D); el(0, -43.5, 2.6, 2, '#e0506a'); if (m == 'act') el(0, -37.5, 2, 2.4, '#7a1f3a'); else mouth(m, 0, -38, .7); if (m != 'ouch') { rr(-2, -38.4, 1.9, 3.6, .4, '#fff'); rr(.2, -38.4, 1.9, 3.6, .4, '#fff') } for (const d of [-1, 1]) for (const y of [-42, -39]) line(.9, '#fff', [d * 7, y], [d * 17, y - 1 + (y + 40)]);
      poly('#ffc21f', [-10, -56], [-12, -69], [-6, -62], [0, -72], [6, -62], [12, -69], [10, -56]); for (const x of [-12, 0, 12]) el(x, x ? -70 : -73, 2, 2, '#e0313c');
      if (m == 'act') for (const [x, k] of [[-32, 0], [-41, 1.5], [34, 3]]) { const h = Math.abs(Math.sin(t * 8 + k)) * 5; el(x, -5 - h, 7, 5.5, D); el(x - 5, -9 - h, 3, 3, '#e8a6b4'); el(x - 6.5, -5.5 - h, 1, 1.2, INK); line(1.8, '#e8a6b4', [x + 6, -4 - h], [x + 13, -7 - h]) }
    } },
  ham: { h: 62, name: 'Хомяк с пушкой', act: 'Целится',
    draw({ g, el, rr, line, poly, eyes, mouth, INK }, m, t) {
      const C = '#e8a75a', D = '#c98439', W = '#fff3df', act = m == 'act', k = act ? Math.sin(t * 30) * .8 : 0;
      for (const d of [-1, 1]) el(d * 8, -1, 7, 4, '#f3b6a2');
      el(0, -18, 18, 18, C); el(0, -14, 12.5, 14, W); for (const d of [-1, 1]) { el(d * 12, -45, 6, 6, D); el(d * 12, -44.5, 3.4, 3.4, '#f3b6c2') }
      el(0, -35, 17, 13.5, C); poly(W, [-3, -48], [3, -48], [5, -36], [-5, -36]); for (const d of [-1, 1]) el(d * 9.5, -30, 8.5, 7, W); el(0, -31, 6, 5, W);
      eyes(act ? 'angry' : m, [-6.4, 6.4], -37.5, 2.1, INK, 1, D); if (m == 'idle' || act) for (const d of [-1, 1]) line(2.6, D, [d * 3, -41], [d * 11, -44]); el(0, -34, 1.9, 1.5, '#e0506a');
      if (act) { rr(-4, -31, 8, 3.4, 1.4, '#5a1626'); rr(-2.2, -31, 2, 2.2, .3, '#fff'); rr(.2, -31, 2, 2.2, .3, '#fff') } else mouth(m, 0, -29, .7);
      for (const d of [-1, 1]) for (const y of [-32, -29.5]) line(.9, D, [d * 12, y], [d * 21, y - 1 + (y + 31)]);
      line(3, INK, [-13, -26], [12, -8]); // ремень
      g.save(); g.translate(-13 + k, -17); g.rotate(act ? -.06 : .32); // крошечная лапа, огромная пушка
      rr(-30, -7, 32, 14, 4, '#5b7fc0'); rr(-30, -7, 32, 5, 3, '#86a5dc'); rr(-36, -9, 9, 18, 3, '#3b5488'); el(-36, 0, 3, 7, INK); el(-36, 0, 1.8, 5, act ? '#fff' : '#cfe0fb'); rr(-12, 5, 5, 9, 2, '#3b5488'); el(-12, -11, 7, 7, '#fff'); el(-12, -11, 5.4, 5.4, '#dfe9fb'); g.restore();
      el(-14, -14, 4, 3.6, D); el(11, -17, 4, 3.6, D)
    } },
  // второй вид Батона Колбаскина: пока только в листе персонажей, для сравнения
  kolb2: { h: 70, name: 'Батон Колбаскин, вариант 2', act: 'Орёт имя',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t) {
      const act = m == 'act', P = '#f0a3a0', S = '#c4453f', S2 = '#96302f', w = Math.sin(t * 2.2), sh = act ? Math.sin(t * 40) * 1.2 : 0; g.translate(sh, 0);
      for (const d of [-1, 1]) { rr(d * 7 - 3.5, -11, 7, 10, 2, '#3a3f63'); rr(d * 8 - 7, -4, 13, 5, 2.4, '#fff'); rr(d * 8 - 7, -1.5, 13, 2.5, 1, '#e0313c') }
      // батон уходит назад, спереди срез с лицом
      g.save(); g.translate(5, -33); g.rotate(-.12); rr(-14, -23, 40, 46, 21, S2); rr(-16, -23, 36, 46, 21, S); for (const x of [6, 14]) { g.strokeStyle = '#f3e3c8'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, 0, 6, 22, 0, -1.5, 1.5); g.stroke() } poly('#f3e3c8', [24, -4], [35, -11 + w], [33, -1], [36, 7 - w], [24, 4]); el(25, 0, 3, 5, '#d9c19a'); g.restore();
      line(5.5, S, [15, -24], act ? [27, -40] : [23, -14]); el(act ? 28 : 23.5, act ? -42 : -12, 4, 4, P);
      el(-5, -35, 24, 25, '#f7e3cf'); el(-5, -35, 22, 23, P); for (const [x, y, r] of [[-20, -44, 2], [-14, -53, 1.6], [6, -51, 2.2], [11, -40, 1.7], [-22, -30, 1.7], [9, -22, 2], [-15, -18, 1.6]]) el(x, y, r, r * .9, '#fbd9cf');
      // бумажная лента с именем
      eyes(act ? 'fear' : m, [-13, 3], act ? -45 : -41, act ? 2.2 : 2.5, INK, 1, S2);
      if (act) { el(-5, -28, 12.5, 13, '#5a1626'); el(-5, -21.5, 7.5, 5, '#ff7a86'); rr(-12, -39, 14, 4, 1.6, '#fff'); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(2.6, '#ffc21f', [-5 + d * (27 + i * 2), -48 + i * 12], [-5 + d * (34 + i * 3), -51 + i * 14]) }
      else { mouth(m, -5, -30, 1.5); for (const d of [-1, 1]) el(-5 + d * 14, -33, 3.6, 2.4, '#e8807f') }
      line(5.5, S, [-23, -24], act ? [-31, -40] : [-27, -14]); el(act ? -32 : -27.5, act ? -42 : -12, 4, 4, P);
      if (!act) { g.save(); g.translate(-5, -15); g.rotate(-.05); rr(-17, -6, 34, 11.5, 2, '#fff'); rr(-17, -6, 34, 3, 1, '#2f6fd6'); g.fillStyle = INK; g.font = '700 7.5px Rubik,sans-serif'; g.textAlign = 'center'; g.fillText('БАТОН', 0, 3.6); g.restore() }
      // кепка набок
      g.save(); g.translate(-5, -57); g.rotate(.22); g.fillStyle = '#2f6fd6'; g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-13, -13, 1, -13); g.quadraticCurveTo(14, -13, 14, 2); g.fill(); rr(8, -1, 17, 4, 2, '#1f4da3'); el(0, -13, 2.2, 1.6, '#1f4da3'); g.restore()
    } }
};
