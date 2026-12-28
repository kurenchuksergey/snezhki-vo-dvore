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
  son: { h: 74, name: 'Сын маминой подруги', role: 'Босс', act: 'Летит на вертолёте',
    draw({ g, el, rr, line, poly, arc, eyes, mouth, INK }, m, t, { bald } = {}) {
      const act = m == 'act', SHIRT = '#fff', VEST = '#2f6fd6', DARK = '#1f4da3', SKIN = '#ffdcc2', HAIR = '#8a5a2c';
      if (act) { // самодельный вертолёт: ранец, мачта и винт
        rr(-15, -34, 30, 22, 5, '#8d93ad'); rr(-15, -34, 30, 6, 3, '#b9c3d6'); line(3.4, '#5b6285', [12, -30], [16, -78]);
        const k = Math.cos(t * 26) * 34; line(4, '#5b6285', [16 - k, -79], [16 + k, -79]); el(16, -79, 3.4, 3.4, '#e0313c');
        for (let i = 0; i < 3; i++) line(1.8, '#ffffffcc', [-26 + i * 9, 3 + i % 2 * 4], [-26 + i * 9, 10 + i % 2 * 4]);
      }
      // брюки со стрелками и начищенные туфли
      for (const d of [-1, 1]) { rr(d * 5 - 4, -13, 8, 12, 2, '#3b3f58'); line(1, '#5b6285', [d * 5, -12], [d * 5, -3]); rr(d * 6 - 6, -4, 11, 5, 2.4, INK); el(d * 6 - 3, -2.6, 2, .9, '#fff') }
      // рубашка, жилетка ромбами, бабочка
      line(7, SHIRT, [-11, -30], act ? [-22, -38] : [-19, -19]); line(7, SHIRT, [11, -30], act ? [22, -38] : [19, -22]);
      el(act ? -23 : -20, act ? -40 : -17, 3.9, 3.9, SKIN); el(act ? 23 : 20, act ? -40 : -21, 3.9, 3.9, SKIN);
      rr(-12, -35, 24, 25, 7, VEST); poly(SHIRT, [-7, -35], [7, -35], [0, -24]);
      for (const x of [-7, 0, 7]) { poly(DARK, [x, -22], [x + 3.4, -17], [x, -12], [x - 3.4, -17]); el(x, -17, .9, .9, '#ffc21f') }
      poly('#e0313c', [0, -33], [-7, -37], [-7, -29]); poly('#e0313c', [0, -33], [7, -37], [7, -29]); el(0, -33, 1.8, 1.8, '#b8232f');
      // медали: за всё
      for (const [x, y] of [[-9, -25], [-4.5, -23.5], [9, -25]]) { line(2.4, '#e0313c', [x, y - 5], [x, y]); el(x, y + 1.5, 2.9, 2.9, '#e09a00'); el(x, y + 1.3, 2.1, 2.1, '#ffc21f') }
      if (!act) { // кубок
        g.save(); g.translate(21, -27); arc(-5.5, -4, 3, 1.5, 4.8, 1.8, '#e09a00'); arc(5.5, -4, 3, -1.7, 1.6, 1.8, '#e09a00'); poly('#ffc21f', [-6, -9], [6, -9], [3.4, 0], [-3.4, 0]); rr(-1.2, 0, 2.4, 4, 0, '#e09a00'); rr(-4, 3.4, 8, 2.8, 1, '#8a5a3c'); g.restore();
      }
      // голова: пробор, очки, румянец отличника
      el(0, -46, 11.5, 11.5, SKIN); for (const d of [-1, 1]) { el(d * 11, -45, 2.4, 3.2, SKIN); el(d * 7, -41, 2.6, 1.7, '#ff9a8d') }
      g.fillStyle = HAIR; g.beginPath(); g.moveTo(-12, -46); g.quadraticCurveTo(-13, -60, 0, -59); g.quadraticCurveTo(13, -60, 12, -46); g.quadraticCurveTo(10, -53, 5, -54); g.quadraticCurveTo(-3, -51, -5, -55); g.quadraticCurveTo(-9, -53, -12, -46); g.fill();
      eyes(act ? 'laugh' : m, [-4.8, 4.8], -46.5, 1.7, INK, 1, HAIR);
      for (const d of [-1, 1]) arc(d * 4.9, -46.5, 4.4, 0, 6.3, 1.7, INK); line(1.7, INK, [-.6, -46.8], [.6, -46.8]); line(1.6, '#ffffffcc', [-6.4, -48.4], [-4.6, -49.6]);
      if (m == 'idle' || m == 'angry') { g.strokeStyle = '#8c2540'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-3, -39.4); g.quadraticCurveTo(1, -37, 4, -40.6); g.stroke() } else mouth(act ? 'laugh' : m, 0, -39.6, .8); // самодовольная ухмылка
      if (!bald) { // шапка отличника
        rr(-10.5, -60, 21, 7, 2, '#2b2350'); poly('#1d1736', [0, -56.5], [-18, -62.5], [0, -68.5], [18, -62.5]); poly('#3a2f63', [0, -58.5], [-17, -63.5], [0, -68.5], [17, -63.5]);
        line(1.6, '#ffc21f', [0, -63.5], [13, -61], [13.5, -52 + Math.sin(t * 3)]); el(13.5, -51 + Math.sin(t * 3), 1.9, 2.8, '#ffc21f');
      }
    } }
};
