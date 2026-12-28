// Герои с собственным телом. Кто записан в SKINS (game.js), тот в игре, остальные кандидаты: видны только в characters.html.
// draw(a, m, t): a инструменты рисования, m настроение, t время. Начало координат между ступнями
const CAST = {
  bonk: { h: 66, name: 'Бонк-пёс', role: 'Босс', act: 'Замахнулся',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t, { bald, strike } = {}) {
      const act = m == 'act', C = '#e39a4c', D = '#b8722e', W = '#fff1da', wag = Math.sin(t * 7) * .12;
      // хвост бубликом
      g.save(); g.translate(15, -20); g.rotate(wag); arc(3, -6, 7, -2.6, 2.3, 8, D); arc(3, -6, 7, -2.6, 2.3, 5.4, C); arc(1.6, -5, 4, -2.4, 1.2, 2, W); g.restore();
      for (const d of [-1, 1]) { rr(d * 7 - 5, -12, 10, 12, 4, C); el(d * 7.5, -1.5, 6.5, 3.4, W); for (const k of [-2, 1.5]) line(1, D, [d * 7.5 + k, -2.4], [d * 7.5 + k, .2]) }
      el(0, -20, 16.5, 15, C); el(7, -18, 9, 12, D + '55'); el(-1, -17, 10.5, 12.5, W);
      const bat = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); line(4.5, '#8a5a3c', [0, 5], [0, -12]); line(9.5, '#8a5a3c', [0, -18], [0, -35]); line(7.5, '#e8bb7c', [0, -18], [0, -35]); line(2, '#f8dcae', [-2, -19], [-2, -34]); for (const q of [-6, -2, 2]) line(1.4, '#e0313c', [-2.4, q], [2.4, q - 1.4]); el(0, 6, 3, 2, '#8a5a3c'); g.restore() };
      if (strike) { line(8, C, [-12, -27], [-21, -21]); bat(-22, -20, -1.95); el(-21.5, -20, 4.6, 4.4, W); for (const a of [-.7, 0, .7]) line(2.6, '#ffc21f', [-60 - Math.cos(a) * 2, -5 + Math.sin(a) * 10], [-68 - Math.cos(a) * 6, -5 + Math.sin(a) * 18]) }
      else if (act) { const k = Math.sin(t * 16) * .3; line(8, C, [-12, -28], [-21, -42]); bat(-22, -45, -.35 + k); el(-22, -44, 4.6, 4.4, W); g.globalAlpha *= .6; arc(-22, -45, 40, -2.2 + k, -1.5 + k, 2.4, '#fff'); g.globalAlpha = 1 }
      else { line(8, C, [-12, -28], [-19, -17]); bat(-20, -13, -.5); el(-20, -14, 4.6, 4.4, W) }
      line(8, C, [12, -28], [18, -18]); el(18.5, -16, 4.6, 4.4, W);
      rr(-12, -34, 24, 6.5, 3, '#e0313c'); el(0, -27, 3, 3, '#ffc21f'); line(1, '#8a5a10', [-1.6, -26.4], [1.6, -26.4]);
      // голова: щёки, уши, белые брови
      for (const d of [-1, 1]) { poly(C, [d * 4, -57], [d * 12.5, -70], [d * 16.5, -51]); poly('#7a4326', [d * 8, -58], [d * 12, -65.5], [d * 14.2, -54]) }
      el(0, -48, 17.5, 13.5, C); for (const d of [-1, 1]) { el(d * 10.5, -43, 8, 7.5, W); el(d * 6, -56, 3, 1.9, W) } el(0, -42, 9, 7.5, W);
      eyes(act || strike ? 'angry' : m, [-6.4, 6.4], -49.5, 1.9, INK, 1, D);
      if (m == 'idle') for (const d of [-1, 1]) line(2, D, [d * 3.6, -52.4], [d * 9.4, -52.2]); // тот самый взгляд
      el(0, -45, 3, 2.2, INK); el(-.8, -45.7, .9, .6, '#fff');
      if (['ouch', 'fear', 'dizzy', 'ko', 'laugh', 'act'].includes(m) || strike) { line(1.4, INK, [-5, -41.4], [0, -42.4], [5, -41.4]); el(0, -39, 3.6, 3, '#7a1f3a'); el(0, -37.8, 2.4, 1.8, '#ff8fa0') }
      else line(1.5, INK, [-5.4, -41.6], [-2.4, -40.2], [0, -42], [2.4, -40.2], [5.4, m == 'sad' ? -39.4 : -42]);
      if (!bald) { el(1, -63, 6, 6.5, '#e8776f'); el(-.4, -64.5, 4.4, 4.6, '#f49a90'); g.save(); g.translate(2, -63); g.rotate(-.5); rr(-5, -1.7, 10, 3.4, 1.7, '#ffe0b0'); rr(-1.7, -1.7, 3.4, 3.4, .5, '#f0c080'); g.restore() } // самого когда-то бонкнули
    } },
  skuf: { h: 66, name: 'Скуф', role: 'Босс', act: 'Едет на диване',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t, { bald, swat } = {}) {
      const act = m == 'act', S = act ? '#f08d74' : '#f3bd97', SD = act ? '#d96a55' : '#dc9b74', H = '#7a5a44', V = '#f7f5ff', shake = act ? Math.sin(t * 46) * .9 : 0;
      if (act) for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i / 4) % 1; g.globalAlpha = (1 - q) * .8; el((i % 2 ? 1 : -1) * (24 + q * 16), -1 - q * 6, 4 + q * 5, 3 + q * 4, '#fff') } g.globalAlpha = 1;
      g.save(); g.translate(shake, 0);
      // диван: спинка, ковёр в цветочек, подлокотники
      for (const d of [-1, 1]) rr(d * 25 - 3, -5, 6, 6, 2, '#4a2d1c');
      rr(-29, -45, 58, 40, 9, '#7a3f52'); rr(-29, -45, 58, 7, 5, '#97566b'); for (const [x, y] of [[-21, -34], [21, -34], [-22, -22], [23, -21]]) { for (let i = 0; i < 5; i++) el(x + Math.cos(i * 1.257) * 2.6, y + Math.sin(i * 1.257) * 2.6, 1.7, 1.7, '#e6a34f'); el(x, y, 1.4, 1.4, '#fff1c9') }
      rr(-27, -18, 54, 14, 5, '#97566b'); line(1.6, '#7a3f52', [0, -17], [0, -5]);
      // треники с лампасами, тапки
      for (const d of [-1, 1]) { line(10, '#2f4a86', [d * 6, -15], [d * 13, -12], [d * 13, -3]); line(1.4, '#fff', [d * 16.6, -11], [d * 16.6, -3]); line(1.4, '#fff', [d * 14.2, -11], [d * 14.2, -3]); if (!(swat && d < 0)) { rr(d * 14 - 7, -4, 14, 6, 3, '#4d8a6a'); el(d * 14, -4, 5, 2.4, '#6fae8b') } else el(d * 14, -1.5, 6, 3, '#fff') }
      // живот в майке
      el(0, -25, 17, 15.5, S); g.fillStyle = V; g.beginPath(); g.moveTo(-9, -41); g.quadraticCurveTo(-8, -34, -16, -31); g.quadraticCurveTo(-20, -18, -13, -13.5); g.quadraticCurveTo(0, -9, 13, -13.5); g.quadraticCurveTo(20, -18, 16, -31); g.quadraticCurveTo(8, -34, 9, -41); g.lineTo(5, -41); g.quadraticCurveTo(0, -32, -5, -41); g.fill();
      for (const x of [-10, -5, 0, 5, 10]) line(.9, '#d6d1ea', [x, -28], [x * 1.1, -13]); el(5, -20, 2.6, 1.8, '#e6a34f88'); arc(0, -17, 1.4, 0, 3.1, 1.2, '#b9b2d6');
      for (const [x, y] of [[-2, -36], [1.5, -35], [0, -38]]) line(.9, H, [x, y], [x + .8, y + 1.8]);
      // правая рука с кружкой кваса
      line(7.5, S, [15, -33], [23, -25]); rr(20, -30, 9, 11, 2, '#c9813a'); rr(20, -32, 9, 4, 2, '#fff'); arc(29, -24.500, 3, -1.5, 1.5, 1.8, '#e8e4f5'); el(22, -24, 3.8, 3.8, S);
      // левая: пульт, тапок или кулак
      if (swat) { const k = Math.sin(t * 13) * .45; line(7.5, S, [-15, -33], [-25, -43]); g.save(); g.translate(-26, -45); g.rotate(-.4 + k); rr(-4.500, -18, 9, 18, 4.5, '#4d8a6a'); rr(-3, -9, 6, 7, 2, '#6fae8b'); g.restore(); el(-26, -44, 4, 4, S) }
      else if (act) { line(7.5, S, [-15, -33], [-24, -46]); el(-24.5, -49, 4.8, 4.8, S); for (const x of [-27, -24.5, -22]) line(1, SD, [x, -52], [x, -49.5]) }
      else { line(7.5, S, [-15, -33], [-22, -23]); rr(-26, -30, 5, 11, 1.6, INK); el(-23.5, -28, 1.1, 1.1, '#e0313c'); for (const y of [-25.5, -23]) el(-23.5, y, .9, .9, '#cfd6e8'); el(-22.5, -20.5, 3.8, 3.8, S) }
      // голова: лысина, щетина, усы
      for (const d of [-1, 1]) { el(d * 12, -51, 2.8, 3.8, S); el(d * 11, -54, 3.4, 5, H) } el(0, -52, 12, 12.500, S); el(0, -45.5, 9.5, 6.500, SD); el(-4, -60, 3.6, 2, '#ffffff99');
      if (!bald) for (let i = 0; i < 4; i++) { g.strokeStyle = H; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11.5, -56 - i * 1.200); g.quadraticCurveTo(-3 + i, -69 - i, 10.5, -58.500 - i * 1.200); g.stroke() }
      else for (const [a, b] of [[-3, -7], [0, 0], [3, 7]]) line(1.2, H, [a, -64], [b, -70]);
      eyes(act ? 'angry' : m, [-4.6, 4.6], -52.5, 1.6, INK, 1, H); if (m == 'idle' || swat) for (const d of [-1, 1]) { line(2.2, S, [d * 2.6, -54.2], [d * 6.8, -54]); line(1.8, H, [d * 2.4, -57], [d * 7.4, -56.4]); arc(d * 4.6, -51.2, 2.4, .4, 2.7, .9, SD) } // сонные веки
      el(0, -48.8, 3, 2.4, SD); for (const d of [-1, 1]) line(3.2, H, [d * .8, -45.8], [d * 5.4, -45]); mouth(act ? 'ouch' : m, 0, -42.4, .62);
      if (act) for (const d of [-1, 1]) { const q = (t * 2 + (d > 0 ? .5 : 0)) % 1; g.globalAlpha = 1 - q; el(d * (15 + q * 5), -60 - q * 9, 3 + q * 2, 3 + q * 2, '#fff') } g.globalAlpha = 1;
      g.restore();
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
  chad: { h: 76, name: 'Гигаснеговик', role: 'Босс', act: 'Поднял глыбу',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t, { bald, flex } = {}) {
      const act = m == 'act', S = '#dfe8fb', D = '#8fa3d6', L = '#ffffff', b = Math.sin(t * 2.4) * .8;
      // ноги-комья и таз
      for (const d of [-1, 1]) { el(d * 9, -6, 9, 7, D); el(d * 9 - 1, -7, 8, 6, S) }
      poly(D, [-11, -14], [11, -14], [9, -26], [-9, -26]); el(0, -17, 12, 7, S);
      // торс клином
      g.save(); g.translate(0, -b * .5);
      poly(D, [-9, -20], [9, -20], [23, -47], [-23, -47]); poly(S, [-9, -20], [6, -20], [19, -47], [-22, -47]);
      for (const d of [-1, 1]) { el(d * 9.5, -43, 10.5, 8, D); el(d * 9.5 - .8, -44, 9.8, 7.2, L) } line(1.4, D, [0, -49], [0, -21]);
      for (const y of [-33, -28, -23]) for (const d of [-1, 1]) { el(d * 3.8, y, 3.5, 2.4, D); el(d * 3.8 - .3, y - .5, 3, 1.9, L) }
      for (const y of [-38, -47]) el(0, y, 1.5, 1.5, INK);
      // руки: шар на шар
      const ball = (x, y, r) => { el(x, y, r, r, D); el(x - r * .12, y - r * .14, r * .87, r * .85, S); el(x - r * .3, y - r * .4, r * .35, r * .25, L) };
      if (act) { for (const d of [-1, 1]) { ball(d * 22, -52, 8); ball(d * 20, -66, 6.5); ball(d * 14, -77, 5) } const k = Math.sin(t * 20) * .7; el(k, -93, 20, 17, D); el(k - 1, -94, 18.5, 15.5, L); poly(S, [k - 10, -96], [k - 2, -102], [k + 5, -92], [k - 4, -87]); poly(S, [k + 7, -99], [k + 12, -94], [k + 6, -90]) }
      else if (flex) { const k = Math.abs(Math.sin(t * 5)) * 1.6; for (const d of [-1, 1]) { ball(d * 24, -48, 9 + k); ball(d * 34, -54, 6.5); ball(d * 29, -66, 5.5) } }
      else for (const d of [-1, 1]) { ball(d * 24, -43, 8.5); ball(d * 28, -31, 6.5); ball(d * 25, -21, 5) }
      // голова: подбородок шире лба
      g.translate(0, -49); g.scale(1.2, 1.16); g.translate(0, 50);
      poly(D, [-9, -72], [9, -72], [12, -60], [12.5, -53], [8.5, -48.5], [-8.5, -48.5], [-12.5, -53], [-12, -60]); poly(S, [-9, -72], [7, -72], [10, -60], [10.5, -53.5], [6.5, -50], [-8, -50], [-12, -53.5], [-11.5, -60]); line(1.3, D, [0, -53.5], [0, -51]); line(1.4, D, [-9, -57], [-6.5, -53]); line(1.4, D, [9, -57], [6.5, -53]);
      if (flex) for (const d of [-1, 1]) { line(2, INK, [d * 2.6, -63], [d * 7, -63.4]); line(2.4, INK, [d * 2, -66.6], [d * 8, -67.6]) }
      else if (m == 'idle') for (const d of [-1, 1]) { line(2.8, INK, [d * 2.6, -63.4], [d * 6.6, -63.6]); line(2.6, INK, [d * 1.8, -66], [d * 8, -67.4]) }
      else eyes(act ? 'angry' : m, [-4.8, 4.8], -63.500, 1.6, INK, 1, INK);
      if (flex) { g.globalAlpha *= .35 + .25 * Math.sin(t * 9); el(0, -60, 9, 7, '#ff8b3d'); g.globalAlpha = 1 }
      poly('#ff8b3d', [-2.4, -62], [2.4, -62], [-7, -56.800]); poly('#d96a1a', [2.4, -62], [1, -59.500], [-7, -56.800]);
      if (m == 'idle' || flex) line(1.7, INK, [-3, -54.6], [1, -54.4], [4.6, -56]); else mouth(act ? 'angry' : m, 0, -55, .75);
      if (!bald) { g.translate(0, -2.5); poly('#ffc21f', [-9.5, -69], [-6.5, -84], [7.5, -84], [10.5, -69]); poly('#e09a00', [4, -69], [3.5, -84], [7.5, -84], [10.5, -69]); rr(-11.5, -71, 23, 4, 2, '#e09a00'); el(.5, -84, 7, 1.8, '#ffe27a') }
      else for (const x of [-4, 0, 4]) line(1.5, '#7a4326', [x, -69], [x * 1.6, -75]);
      g.restore();
      if (flex) for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.257, x = Math.cos(a) * 40, y = -52 + Math.sin(a) * 26, q = 2 + Math.sin(t * 7 + i * 2) * 1.6; line(1.8, '#ffc21f', [x - q, y], [x + q, y]); line(1.8, '#ffc21f', [x, y - q * 1.4], [x, y + q * 1.4]) }
    } },
  mix: { h: 84, name: 'Сборная боссов', role: 'Босс', act: 'Едет на диване',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK, TAU }, m, t, { bald, swat, rain, form = 0, hp = 8 } = {}) {
      const act = m == 'act', S = '#dfe8fb', D = '#a9b9e0', L = '#ffffff', shake = act ? Math.sin(t * 46) : 0;
      // деталь прилетает на место по кругу, пока робот собирается
      const part = (i, on, draw) => { if (!on) return; const k = Math.min(1, Math.max(0, form * 1.5 - i * .1)), a = i * 1.3 + k * 4; g.save(); g.translate(Math.cos(a) * 95 * k, Math.sin(a) * 60 * k); g.rotate(k * 5); draw(); g.restore() };
      const cube = (x, y, w, h) => { rr(x - w / 2, y - h, w, h, 4, D); rr(x - w / 2, y - h, w * .8, h, 4, S); rr(x - w / 2, y - h, w * .8, h * .22, 3, L) };
      g.save(); g.translate(shake, 0);
      if (act) for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i / 4) % 1; g.globalAlpha = (1 - q) * .8; el((i % 2 ? 1 : -1) * (26 + q * 16), -1 - q * 6, 4 + q * 5, 3 + q * 4, '#fff') } g.globalAlpha = 1;
      if (hp > 2) part(1, 1, () => { for (const d of [-1, 1]) rr(d * 25 - 3, -5, 6, 6, 2, '#4a2d1c'); rr(-31, -36, 62, 31, 8, '#7a3f52'); rr(-31, -36, 62, 6, 4, '#97566b'); for (const [x, y] of [[-24, -25], [24, -25]]) { for (let i = 0; i < 5; i++) el(x + Math.cos(i * 1.257) * 2.4, y + Math.sin(i * 1.257) * 2.4, 1.6, 1.6, '#e6a34f') } rr(-28, -17, 56, 13, 5, '#97566b') });
      const y0 = hp > 2 ? 0 : 11; g.translate(0, y0);
      // ноги: валенки бабушки
      part(2, 1, () => { for (const d of [-1, 1]) { rr(d * 9 - 4.5, -16, 9, 14, 3, '#9a96a8'); rr(d * 9 - 6, -7, 13, 7, 3.5, '#9a96a8'); rr(d * 9 - 4.5, -16, 9, 3, 1.4, '#c4c0d0') } });
      // туловище: снежный куб, пропеллер воздухана и номер шесть-семь
      part(0, 1, () => { cube(0, -14, 36, 32); arc(0, -30, 9, 0, TAU, 2.4, '#8d93ad'); g.save(); g.translate(0, -30); g.rotate(t * (rain || act ? 14 : 3)); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); el(4.4, 0, 4, 2.2, '#ffc21f') } g.restore(); el(0, -30, 2, 2, '#e0313c'); g.font = '700 7px Rubik,system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e0313c'; g.fillText('67', -11, -17.5) });
      // шланг Пухососа вместо левой руки (на картинке справа)
      part(3, 1, () => { const w = Math.sin(t * 3) * 3; g.lineCap = 'round'; for (const [c, q] of [['#5b4a9a', 8], ['#8f7be0', 5]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(17, -38); g.quadraticCurveTo(34, -40, 30, -24 + w); g.stroke() } g.lineCap = 'butt'; poly('#5b4a9a', [26, -26 + w], [34, -26 + w], [38, -15 + w], [22, -15 + w]); el(30, -15 + w, 8, 2.2, INK) });
      // шар с ёлки котости
      part(4, 1, () => { line(1.2, INK, [13, -20], [13, -15]); el(13, -11, 4.6, 4.6, '#e0313c'); el(11.6, -12.6, 1.4, 1.2, '#fff') });
      // бита Бонк-пса
      if (hp > 4) part(5, 1, () => { const k = swat ? Math.sin(t * 15) * .7 - .3 : -.35, X = -26, Y = swat ? -44 : -34; line(7, D, [-17, -38], [X, Y]); g.save(); g.translate(X, Y); g.rotate(k); line(5, '#8a5a3c', [0, 5], [0, -12]); line(10.5, '#8a5a3c', [0, -18], [0, -38]); line(8.4, '#e8bb7c', [0, -18], [0, -38]); line(2, '#f8dcae', [-2.200, -19], [-2.200, -37]); g.restore(); el(X, Y, 5, 5, L) });
      else { line(7, D, [-17, -38], [-26, -26]); el(-26, -25, 5, 5, L) }
      // голова: куб, наушники Батона, платок бабушки, бабочка пингвина не влезла
      part(6, 1, () => { cube(0, -47, 30, 24); rr(-11.5, -66, 23, 13, 3, '#1f2444'); arc(0, -61, 17, Math.PI * 1.08, TAU - .25, 3.6, '#2b2350'); for (const d of [-1, 1]) { rr(d * 16.5 - 3.5, -66, 7, 13, 3, '#2b2350'); rr(d * 16.500 - 1.800, -63, 3.600, 7, 1.600, '#43b9f0') }
        const c = act || swat ? '#ff6a5c' : hp <= 2 ? '#8fd4ff' : '#7dffb0', e = m == 'ouch' || m == 'ko' ? 'x' : m == 'dizzy' ? 'o' : act || swat || m == 'angry' ? 'v' : '-';
        for (const d of [-1, 1]) { const x = d * 5.4, y = -61; if (e == 'x') { line(1.7, c, [x - 2, y - 2], [x + 2, y + 2]); line(1.7, c, [x + 2, y - 2], [x - 2, y + 2]) } else if (e == 'o') arc(x, y, 2.3, 0, TAU, 1.6, c); else if (e == 'v') line(2.2, c, [x - d * 2.6, y + 1], [x + d * 2.6, y - 2]); else rr(x - 1.7, y - 2.6, 3.4, 5, 1, c) }
        line(1.6, c, [-4, -55.6], [-1.3, m == 'sad' ? -57 : -54.6], [1.3, m == 'sad' ? -57 : -54.6], [4, -55.6]);
        rr(-15, -50, 30, 5.5, 2.7, '#cbbce8'); for (const x of [-10, -4, 2, 8]) el(x, -47.2, 1.2, 1.2, '#fff') });
      // уши волка
      part(7, 1, () => { for (const d of [-1, 1]) { poly('#6b6f86', [d * 6, -70], [d * 13, -80], [d * 14.5, -68]); poly('#c4c0d0', [d * 9, -71], [d * 12.5, -76.5], [d * 13, -70]) } });
      if (hp > 6) part(8, 1, () => { line(3, INK, [0, -70], [0, -84]); const k = Math.cos(t * (rain ? 34 : 20)) * 34; line(3.4, INK, [-k, -85], [k, -85]); g.globalAlpha *= .25; el(0, -85, 34, 5, '#fff'); g.globalAlpha = 1; el(0, -85, 3.4, 3, '#e0313c'); if (rain) for (let i = 0; i < 6; i++) { const q = (t * 1.8 + i / 6) % 1; el(-30 + i * 12, -78 + q * 40, 2.4, 2.4, '#fff') } });
      else if (!bald) { poly('#ffc21f', [-6, -84], [6, -84], [3, -74], [-3, -74]); rr(-4.5, -75, 9, 3.5, 1, '#7a4326') }
      g.restore();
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
  granny: { h: 64, name: 'Бабушка с лавочки', role: 'Босс', act: 'Замахивается валенком',
    draw({g,el,rr,line,poly,arc,eyes,mouth,INK},m,t,{bald}={}){const act=m=='act',w=Math.sin(t*2),C='#5f8f7a',D='#456d5c',K='#cbbce8',K2='#a996d1';
  const boot=(x,y,r,q=1)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(q,q);rr(-4.5,-15,9,15,3,'#8b8794');rr(-4.5,-5,15,7,3.5,'#8b8794');rr(-4.5,.5,15,2.5,1.2,'#4a4658');rr(-4.5,-15,9,3,1.4,'#a8a4b3');g.restore()};
  boot(-9,-1,0,.72);boot(4,-1,0,.72);
  // пуховик
  g.fillStyle=C;g.beginPath();g.moveTo(-13,-36);g.quadraticCurveTo(-23,-18,-19,-5);g.quadraticCurveTo(0,1,19,-5);g.quadraticCurveTo(23,-18,13,-36);g.fill();for(const y of[-27,-18,-10]){g.strokeStyle=D;g.lineWidth=1.8;g.beginPath();g.moveTo(-18,y);g.quadraticCurveTo(0,y+5,18,y);g.stroke()}line(2,D,[0,-34],[0,-3]);for(const y of[-22,-13])el(4,y,1.8,1.8,'#ffd23f');
  // авоська: молоко и мандарины
  line(6.5,C,[-13,-31],[-22,-20]);el(-23,-18,3.8,3.8,'#f0c39c');line(1.5,'#e0313c',[-23,-17],[-28,-9]);line(1.5,'#e0313c',[-23,-17],[-18,-9]);rr(-27,-14,6,11,1.4,'#fff');rr(-27,-11,6,3,0,'#43b9f0');el(-19,-4,3.6,3.6,'#ff8f1f');el(-24,-1,3.6,3.6,'#ff9f3a');for(let i=-1;i<2;i++){line(.9,'#e0313c',[-23+i*4-4,-10],[-23+i*4+3,2]);line(.9,'#e0313c',[-23+i*4+4,-10],[-23+i*4-3,2])}
  // рука: клюка или валенок
  if(act){line(6.5,C,[13,-31],[22,-45]);el(23,-47,3.8,3.8,'#f0c39c');boot(24,-47+Math.sin(t*9)*1.5,.5+Math.sin(t*9)*.18,1.25)}
  else{line(6.5,C,[13,-31],[21,-21]);el(22,-19,3.8,3.8,'#f0c39c');line(3,'#8a5a3c',[23,-24],[23,1]);arc(19.5,-24,3.5,Math.PI,0,3,'#8a5a3c')}
  // платок, лицо, очки
  if(bald){el(0,-59,6,5.5,'#cfcbdd');el(0,-49,12.5,11,'#e4e1ee')}else{el(0,-46,16.5,16,K2);poly(K,[-9,-34],[9,-34],[13,-22+w*.5],[0,-28],[-13,-22-w*.5]);el(0,-47,15.5,15,K)}el(0,-45,11,11.5,'#f0c39c');
  g.fillStyle='#e4e1ee';g.beginPath();g.moveTo(-10.5,-48);g.quadraticCurveTo(-8,-58,0,-56);g.quadraticCurveTo(8,-58,10.5,-48);g.quadraticCurveTo(4,-53,0,-52);g.quadraticCurveTo(-4,-53,-10.5,-48);g.fill();
  if(!bald)for(const[x,y]of[[-12,-55],[-5,-60],[5,-60],[12,-55],[-14.5,-46],[14.5,-46]]){el(x,y,1.9,1.9,'#e0506a');el(x,y,.8,.8,'#ffd23f')}
  for(const d of[-1,1]){el(d*7.5,-41,2.6,1.8,'#ec9f8b');line(.9,'#c9926c',[d*8.5,-47],[d*10.5,-48.5]);line(.9,'#c9926c',[d*8.5,-45.5],[d*10.7,-45.5])}
  eyes(act?'angry':m,[-4.8,4.8],-46,1.7,INK,1,'#a8a4b3');for(const d of[-1,1])arc(d*4.8,-46,4.5,0,6.3,1.5,'#7a4b8f');line(1.5,'#7a4b8f',[-.6,-46.5],[.6,-46.5]);el(0,-42.3,2.4,2,'#e0a27a');mouth(act?'angry':m,0,-38.2,.72)}
  },
  son: { h: 72, name: 'Сын маминой подруги', role: 'Босс', act: 'Летит на личном вертолёте',
    draw({ g, el, rr, line, poly, arc, eyes, INK }, m, t, { bald } = {}) {
      const act = m == 'act', COAT = '#c79a63', FOLD = '#a67a47', KNIT = '#2b2350', SKIN = '#f3c39c', HAIR = '#4a2d1c', shine = Math.max(0, Math.sin(t * 2.2)) ** 6;
      if (act) { // личный вертолёт: кресло, мачта, винт и лыжи
        const k = Math.cos(t * 26) * 38; line(3.6, '#5b6285', [0, -60], [0, -84]); line(4.4, '#3a2f63', [-k, -85], [k, -85]); el(0, -85, 3.6, 3.6, '#ffc21f');
        rr(-20, -32, 40, 26, 10, '#1d1736'); rr(-20, -32, 40, 7, 4, '#3a2f63'); for (const d of [-1, 1]) line(3, '#5b6285', [d * 13, -7], [d * 16, 3]); line(3.4, '#5b6285', [-24, 4], [24, 4]);
      }
      // брюки и ботинки без единой пылинки
      for (const d of [-1, 1]) { rr(d * 5 - 4, -14, 8, 13, 2, '#e9e4f3'); line(1, '#c9c2dc', [d * 5, -13], [d * 5, -3]); rr(d * 6 - 6.5, -4, 12, 5, 2.4, '#5c3320'); el(d * 6 - 3, -2.6, 2.2, .9, '#fff') }
      // водолазка, пальто нараспашку
      rr(-9, -36, 18, 25, 5, KNIT); rr(-6, -38, 12, 6, 3, '#3a2f63');
      poly(COAT, [-6, -36], [-15, -33], [-18, -8], [-7, -8]); poly(COAT, [6, -36], [15, -33], [18, -8], [7, -8]); poly(FOLD, [11, -34], [15, -33], [18, -8], [14, -8]);
      poly(FOLD, [-5, -36], [-13, -32], [-8, -22]); poly(FOLD, [5, -36], [13, -32], [8, -22]);
      // левая рука в кармане или машет; на правой часы
      if (act) { line(7.5, COAT, [-13, -31], [-23, -42]); el(-24, -45, 4, 4, SKIN) } else line(7.5, COAT, [-13, -31], [-18, -21], [-13, -14]);
      line(7.5, COAT, [13, -31], [20, -22]); el(21, -19, 4, 4, SKIN); rr(16.5, -24, 6, 3.6, 1.4, '#ffc21f'); el(19.5, -22.2, 2, 2, '#fff');
      if (!act) { // букет для мамы
        g.save(); g.translate(22, -20); g.rotate(.2); poly('#fff', [-2, 4], [-8, -13], [8, -13], [2, 4]); for (const [x, y, q] of [[-5, -15, 4], [5, -15, 4], [0, -19, 4.4], [0, -13.5, 4]]) { el(x, y, q, q, '#e0313c'); arc(x, y, q * .5, 0, 4, 1, '#ffb3bd') } line(1.6, '#ff7ac0', [-3, -2], [3, -2]); g.restore();
      }
      // лицо: скулы, подбородок, белоснежная улыбка
      poly(SKIN, [-11, -52], [11, -52], [10.5, -42], [5.5, -35.5], [-5.5, -35.5], [-10.5, -42]); el(0, -49, 11, 9, SKIN); for (const d of [-1, 1]) { el(d * 11, -46, 2.2, 3.2, SKIN); line(1, '#d99a6c', [d * 8.5, -42.5], [d * 5.5, -39.5]) }
      el(0, -36.6, 1.3, .7, '#d99a6c');
      if (bald) { // укладку сбили
        for (let i = 0; i < 9; i++) line(2.6, HAIR, [-9 + i * 2.25, -55], [-13 + i * 3.4 + i % 2 * 2, -63 - i % 3 * 3]);
        g.fillStyle = HAIR; g.beginPath(); g.arc(0, -52, 11, Math.PI, 0); g.fill();
      } else { // идеальная укладка
        g.fillStyle = HAIR; g.beginPath(); g.moveTo(-12, -47); g.quadraticCurveTo(-14, -58, -9, -61); g.quadraticCurveTo(-2, -73, 12, -66); g.quadraticCurveTo(16, -60, 12, -47); g.quadraticCurveTo(11, -54, 7, -56); g.quadraticCurveTo(-3, -54, -8, -57); g.quadraticCurveTo(-11, -53, -12, -47); g.fill();
        line(1.8, '#8a5a3c', [-6, -61], [2, -66], [9, -63]); line(1.4, '#8a5a3c', [-4, -58.5], [3, -62], [10, -59.5]);
      }
      eyes(act || m == 'idle' ? 'plain' : m, [-4.8, 4.8], -47.5, 1.6, INK, 1);
      if (act || m == 'idle' || m == 'angry') for (const d of [-1, 1]) line(1.9, HAIR, [d * 2.6, -51.4 + (d > 0 ? -1.4 : 0)], [d * 7.6, -52 + (d > 0 ? -1.4 : 0)]);
      if (m == 'ouch' || m == 'dizzy' || m == 'fear' || m == 'ko' || m == 'sad') { g.fillStyle = '#7a1f3a'; g.beginPath(); g.ellipse(0, -40, 2.8, 2.2, 0, 0, 6.3); g.fill() }
      else { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-5, -42); g.quadraticCurveTo(0, -41, 5.4, -42.6); g.quadraticCurveTo(3.5, -37.4, 0, -37.6); g.quadraticCurveTo(-4, -38, -5, -42); g.fill(); line(.9, '#8c2540', [-5, -42], [0, -41.2], [5.4, -42.6]);
        if (shine > .05) { g.globalAlpha *= shine; poly('#fff', [5, -50 + 4], [6, -42], [10, -41], [6, -40], [5, -36], [4, -40], [0, -41], [4, -42]); g.globalAlpha = 1 } }
    } },
  wolf: { h: 76, name: 'Волк с цитатами', role: 'Босс', act: 'Воет',
    draw({ g, el, rr, line, poly, arc, eyes, INK }, m, t, { bald } = {}) {
      const act = m == 'act', FUR = '#8d93ad', DARK = '#5f6685', PALE = '#d9deee', JACKET = '#2a2733', SEAM = '#45404f', wag = Math.sin(t * 2) * 3;
      if (act) for (let i = 0; i < 3; i++) { const q = (t * 1.1 + i / 3) % 1; g.globalAlpha = 1 - q; arc(-8, -74, 8 + q * 24, 3.5, 5.6, 2.6, '#fff') } g.globalAlpha = 1;
      // хвост, джинсы, берцы
      g.fillStyle = DARK; g.beginPath(); g.moveTo(9, -14); g.quadraticCurveTo(27, -14 + wag, 25, -30 + wag); g.quadraticCurveTo(34, -10 + wag, 14, -5); g.fill(); el(26, -28 + wag, 3, 4.5, PALE);
      for (const d of [-1, 1]) { rr(d * 6 - 5, -14, 10, 11, 2.5, '#3b4a72'); rr(d * 7 - 7, -5, 13, 6, 2.5, INK); line(1.2, '#8d93ad', [d * 7 - 3, -4], [d * 7 + 3, -4]) }
      // косуха
      rr(-15, -38, 30, 27, 8, JACKET); poly(PALE, [-5, -38], [5, -38], [0, -23]); line(2, '#c9cfe0', [0, -23], [-3, -12]); for (const d of [-1, 1]) { poly(SEAM, [d * 5, -38], [d * 12, -34], [d * 3, -25]); el(d * 11, -33, 1, 1, '#c9cfe0') } line(1.4, '#c9cfe0', [6, -20], [11, -21]);
      if (act || m == 'fear' || m == 'ko') for (const d of [-1, 1]) { line(8, JACKET, [d * 14, -33], [d * 20, -19]); el(d * 20.5, -16, 4.3, 4.3, FUR) }
      else { line(8, JACKET, [-14, -32], [-17, -22], [4, -21]); line(8, SEAM, [14, -32], [17, -21], [-4, -18.5]); el(6, -22, 4, 3.6, FUR); el(-7, -18, 4, 3.6, FUR) } // руки скрестил: думает
      // голова: на вое задрана вверх
      g.save(); g.translate(0, -48); if (act) g.rotate(-.5 + Math.sin(t * 20) * .03 + .95 * 0); 
      for (const d of [-1, 1]) { poly(DARK, [d * 3, -9], [d * 9, -24], [d * 13.5, -5]); poly('#e8a6b4', [d * 6, -9], [d * 9, -18], [d * 11.5, -7]) }
      for (const d of [-1, 1]) poly(FUR, [d * 9, -6], [d * 17, 1], [d * 13, 2], [d * 15, 7], [d * 6, 9]);
      el(0, -1, 13, 11.5, FUR); poly(DARK, [-4, -12], [4, -12], [0, -2]);
      for (const d of [-1, 1]) el(d * 5.6, 4, 6, 5, PALE);
      if (act) { el(-1, 6, 4.6, 5.6, '#5a1626'); poly('#fff', [-5, 2.5], [-3, 6], [-1.5, 2.5]); poly('#fff', [3, 2.5], [1.5, 6], [0, 2.5]) } else line(1.7, INK, [-6, 7.5], [-1, 6.4], [4.5, 7.8]);
      el(0, .4, 3.4, 2.5, INK); el(-1, -.4, 1, .6, '#fff');
      if (act) for (const d of [-1, 1]) arc(d * 5.4, -4, 2.4, .2, 2.9, 1.8, INK);
      else if (m == 'idle' || m == 'angry') for (const d of [-1, 1]) { el(d * 5.4, -4, 3, 1.9, '#ffe27a'); el(d * 5.4 - .6, -4, 1.3, 1.6, INK); line(2.6, INK, [d * 1.8, -5], [d * 9, -7.4]) } // прищур
      else eyes(m, [-5.4, 5.4], -4, 1.7, INK, 1, DARK);
      line(1.6, '#f1d3d8', [7.5, -9], [9.6, -.5]); for (const [x, y] of [[-8, 5], [-6, 8.4], [7, 8.6], [9, 5.4], [-3, 9.6], [3, 9.8]]) el(x, y, .7, .7, DARK); // шрам и щетина
      if (!bald) { g.fillStyle = JACKET; g.beginPath(); g.ellipse(-1, -14, 14, 5.8, -.06, 0, 6.3); g.fill(); g.fillStyle = SEAM; g.beginPath(); g.ellipse(-9, -10.8, 9.5, 2.7, -.12, 0, 6.3); g.fill(); el(0, -19.4, 1.6, 1.2, SEAM) }
      g.restore();
    } }
};
