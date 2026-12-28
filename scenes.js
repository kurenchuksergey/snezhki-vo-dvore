/* Заставки после победы над боссом: ключ босса, длина, подписи, мелодия и рисунок кадра.
   film(a, w, h, t): a — кисти игры (см. TOOLS и G.api.paint в game.js), t — секунды от начала.
   Только известные мемы, свои сюжеты не выдумываем (SPEC.md, раздел 10а) */
const SCENES = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => { k = clamp(k); return k * k * (3 - 2 * k) };
  // от 0 до 1 между двумя моментами
  const from = (t, a, b) => ease((t - a) / (b - a));
  // видно с a до b, с мягким появлением
  const seen = (t, a, b, soft = .3) => clamp(Math.min((t - a) / soft, (b - t) / soft));

  const fill = ({ g }, w, h, ...stops) => { const q = g.createLinearGradient(0, 0, 0, h); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1 || 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h) };
  // персонаж игры: ноги в точке (x, y), s — во сколько раз крупнее обычного
  function who({ g, man, dummy, depth }, k, x, y, s, props = {}) {
    g.save(); g.translate(x, y); g.scale(s * (props.flip ? -1 : 1) / depth(0), s / depth(0)); man({ ...dummy(k), ...props, look: { ...dummy(k).look, ...props.look } }); g.restore();
  }
  // надпись: ужимается, если не влезает
  function word({ g }, text, x, y, size, alpha, { c = '#fff', edge = '#1c1740', max = 1e9, font = '"Dela Gothic One",Rubik,sans-serif' } = {}) {
    if (alpha <= 0) return; g.save(); g.globalAlpha = clamp(alpha); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = size + 'px ' + font;
    const wide = g.measureText(text).width; if (wide > max) { size *= max / wide; g.font = size + 'px ' + font }
    if (edge) { g.lineWidth = size * .28; g.strokeStyle = edge; g.strokeText(text, x, y) } g.fillStyle = c; g.fillText(text, x, y); g.restore();
  }
  // облачко с репликой
  function say(a, text, x, y, size, alpha, max) {
    if (alpha <= 0) return; const { g, rr, poly } = a; g.save(); g.globalAlpha = clamp(alpha); g.font = '700 ' + size + 'px Rubik,system-ui,sans-serif';
    let wide = g.measureText(text).width; if (wide > max) { size *= max / wide; g.font = '700 ' + size + 'px Rubik,system-ui,sans-serif'; wide = max }
    const W = wide + size * 1.4, H = size * 2, m = g.canvas.width / g.getTransform().a - W / 2 - 8; x = Math.max(W / 2 + 8, Math.min(m, x)); rr(x - W / 2 - 3, y - H - 3, W + 6, H + 6, H * .42, '#241b4a'); poly('#241b4a', [x - size * .6, y], [x + size * .6, y], [x, y + size * .9]); rr(x - W / 2, y - H, W, H, H * .36, '#fff'); poly('#fff', [x - size * .36, y - 3], [x + size * .36, y - 3], [x, y + size * .5]);
    g.textAlign = 'center'; g.fillStyle = '#241b4a'; g.fillText(text, x, y - H * .32); g.restore();
  }
  // альтушка: взрослая девушка, ростом выше сидящего Скуфа. Волосы в два цвета, чёрное пальто, ботинки на платформе
  function altGirl({ g, el, rr, line, poly, arc }, x, y, s, t, step) {
    const K = '#2b2540', L = '#463d63', P = '#ff5fa8', S = '#f6d3c4', I = '#241b4a', w = Math.sin(t * 8) * 3 * step; g.save(); g.translate(x, y); g.scale(s, s); el(6, 1, 22, 5, '#2a1a2a66');
    for (const d of [-1, 1]) { line(8.5, '#6b6488', [d * 6, -58], [d * 6 + d * w * .3, -16]); for (const q of [-46, -34, -24]) line(1.2, K, [d * 6 - 4, q], [d * 6 + 4, q + 2]); rr(d * 7 - 7, -20 - Math.max(0, d * w), 13, 16, 3, K); rr(d * 7 - 8, -6 - Math.max(0, d * w), 16, 6, 2, '#15122a'); line(1.4, '#cfc8ee', [d * 7 - 4, -14 - Math.max(0, d * w)], [d * 7 + 3, -14 - Math.max(0, d * w)]) }
    // волосы сзади, пальто
    poly(P, [-13, -122], [0, -132], [-1, -84], [-17, -82]); poly(I, [13, -122], [0, -132], [1, -84], [17, -82]);
    poly(K, [-13, -102], [13, -102], [20, -40], [-20, -40]); poly(L, [-3, -102], [3, -102], [6, -40], [-6, -40]); rr(-15, -74, 30, 5, 2, '#15122a'); rr(-4, -75, 8, 7, 1.5, '#cfc8ee'); for (const d of [-1, 1]) poly('#15122a', [d * 2, -100], [d * 12, -102], [d * 8, -86]);
    for (const d of [-1, 1]) { line(8, K, [d * 14, -98], [d * 21, -76]); line(8, K, [d * 21, -76], [d * 13, -62]) } // руки в карманах
    // шея с чокером, лицо
    line(6, S, [0, -104], [0, -112]); line(2.4, '#15122a', [-3.6, -107], [3.6, -107]); el(0, -108.5 + 3, 1.3, 1.3, '#ffc83a'); el(0, -120, 9.4, 11, S); poly(P, [-10.4, -118], [-9, -131], [0, -134], [1, -123], [-5, -122]); poly(I, [10.4, -118], [9, -131], [0, -134], [-1, -123], [5, -122]);
    for (const d of [-1, 1]) { el(d * 4, -119, 1.5, 1.7, I); line(1.8, I, [d * 1.8, -120.8], [d * 6.8, -121.8]); line(1, I, [d * 6, -121.4], [d * 8, -123]) } line(1.5, '#b03a62', [-2.6, -113.4], [2.8, -113.8]); el(2.4, -115.6, .8, .8, '#cfc8ee'); // скучающий взгляд, пирсинг
    g.restore();
  }
  const flakes = ({ g }, w, h, t, n = 40, c = '#fff') => { g.fillStyle = c; for (let i = 0; i < n; i++) { const v = 14 + i % 5 * 8; g.beginPath(); g.arc((i * 97 + t * v) % (w + 20) - 10, (i * 53 + t * v * 1.3) % h, 1 + i % 3 * .8, 0, 7); g.fill() } };

  return {
    // пингвин и гора: рисунок и звук старые, живут в game.js и sound.js
    penguin: { sec: 12.9, alt: 'Пингвин идёт к горе', film: (a, w, h, t) => a.trek(w, h, t) },

    // учитель пишет пример, ответ 67, класс больше не остановить
    six: {
      sec: 9, alt: 'На доске пример с ответом 67, и весь класс кричит «шесть-севен»',
      tune: { bpm: 150, beat: 4, tap: 'disco', volume: .8, notes: 'R:8 A4:.5 A4:.5 C5 A4:.5 A4:.5 D5 A4:.5 A4:.5 E5 D5:.5 C5:.5 A4 A4:.5 A4:.5 C5 A4:.5 A4:.5 D5 E5:.5 E5:.5 G5 E5 R', chords: 'Am Am Am C Am C' },
      film(a, w, h, t) {
        const { g, rr, line } = a, u = Math.min(w, h * .62), wild = t > 4.6, floor = h * .66; a.shade('#7a4d3666'); fill(a, w, h, '#f7e3c4', '#efd2ab');
        rr(-5, floor, w + 10, h, 0, '#b9855a'); for (let i = 0; i < 9; i++) line(1.5, '#a06f47', [w * i / 8, floor], [w * (i / 8 * 1.6 - .3), h]);
        const bw = Math.min(w * .86, u * 1.15), bh = u * .56, bx = (w - bw) / 2, by = floor - u * .3 - bh; rr(bx - 9, by - 9, bw + 18, bh + 18, 6, '#8a5a3c'); rr(bx, by, bw, bh, 2, '#2f6b56');
        const chalk = { c: '#f4fff8', edge: null, font: 'Rubik,sans-serif' }; g.save(); g.beginPath(); g.rect(bx, by, bw * from(t, .4, 1.8), bh); g.clip(); word(a, '60 + 7 =', bx + bw * .37, by + bh * .56, u * .14, 1, chalk); g.restore();
        word(a, '67', bx + bw * .83, by + bh * .56, u * (wild ? .17 + Math.sin(t * 18) * .012 : .15), from(t, 2.6, 2.8), { ...chalk, c: wild ? '#ffd23f' : '#f4fff8' });
        who(a, 'granny', bx + bw * .88, floor - u * .03, u / 165, { mood: wild ? 'ouch' : t < 2.8 ? 'idle' : 'fear' });
        const kids = [['kid', 'pom', .14, .8], ['kid', 'rooster', .38, .84], ['six', null, .62, .81], ['fast', 'ushanka', .86, .85], ['kid', 'beret', .24, .98], ['fast', 'nest', .5, 1.01], ['big', 'pom', .77, .99]];
        kids.forEach(([k, hat, x, y], i) => { const hop = wild ? Math.abs(Math.sin(t * 9 + i * 1.3)) * u * .05 : 0; who(a, k, w * x, h * Math.min(y, .985) - hop, u / 185, { mood: wild ? 'laugh' : t > 2.8 ? 'fear' : 'idle', i, ...(hat ? { look: { hat, skin: ['#ffcfae', '#d99a6c', '#ffe0c8'][i % 3] } } : {}) }) });
        word(a, '…', w / 2, h * .16, u * .2, seen(t, 3.1, 4.5));
        if (wild) { const s = Math.sin(t * 7) * u * .035; word(a, 'ШЕСТЬ', w * .3, h * .15 + s, u * .13, seen(t, 4.6, 9), { max: w * .4, c: '#ffd23f' }); word(a, 'СЕВЕН!', w * .71, h * .15 - s, u * .13, seen(t, 4.6, 9), { max: w * .4, c: '#ff7ac0' }) }
        say(a, 'Проститутки…', bx + bw * .74, floor - u * .5, u * .05, seen(t, 6.4, 8.8), w * .5);
      }
    },

    // озадаченный павиан: хочется сказать всё, а приходится улыбаться
    babun: {
      sec: 10, alt: 'Павиан слушает начальство и всё шире улыбается',
      tune: { bpm: 84, beat: 4, tap: '', volume: 1, notes: 'E4:.5 R:1.5 E4:.5 R:1.5 E4:.5 R:1.5 F4:.5 R:1.5 E4:.5 R:.5 E4:.5 R:.5 F4:.5 R:.5 F#4:.5 R:.5 G4:3 R', chords: 'Am Am Am' },
      film(a, w, h, t) {
        const { g, el, rr, line } = a, u = Math.min(w, h * .62), k = from(t, 2.6, 8); a.shade('#4d5e8066'); fill(a, w, h, '#8fa7c9', '#c9d5ea');
        const z = 1 + k * 1.9, cx = w / 2, cy = h * .5; g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy - k * u * .02);
        for (let i = 0; i < 3; i++) { const x = w * (.03 + i * .33), W = w * .28; rr(x, h * .14, W, h * .26, 3, '#6d84a8'); rr(x + 4, h * .14 + 4, W - 8, h * .26 - 8, 2, '#dfeaff'); for (let j = 0; j < 6; j++) line(1.4, '#a9bddb', [x + 5, h * (.17 + j * .037)], [x + W - 5, h * (.17 + j * .037)]) }
        rr(-w, h * .7, w * 3, h, 0, '#7486a6'); who(a, 'babun', cx, h * .5 + u * .43, u / 82, t < 1.2 ? { mood: 'idle' } : t < 2.4 ? { mood: 'sad' } : { grin: 1 });
        rr(cx - u * .75, h * .5 + u * .3, u * 1.5, u * .12, 6, '#a56a35'); rr(cx - u * .75, h * .5 + u * .3, u * 1.5, u * .03, 4, '#cf925a'); rr(cx + u * .2, h * .5 + u * .2, u * .26, u * .16, 5, '#39415f'); el(cx + u * .33, h * .5 + u * .28, u * .018, u * .018, '#aab4d6'); g.restore();
        const q = g.createRadialGradient(cx, cy, u * .25, cx, cy, Math.max(w, h) * .62); q.addColorStop(0, '#1c174000'); q.addColorStop(1, '#1c1740'); g.globalAlpha = k * .75; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
        word(a, '— Отличная идея!', w / 2, h * .1, u * .075, seen(t, .3, 2), { max: w * .9 }); word(a, '— Вот сам и сделай. К завтра', w / 2, h * .1, u * .075, seen(t, 2.1, 5.4), { max: w * .9 });
        word(a, 'Всё нормально', w / 2, h * .91, u * .1, seen(t, 7.2, 10), { max: w * .9 });
      }
    },

    // волк с цитатой: луна, скала, мудрость ни о чём
    wolf: {
      sec: 11, alt: 'Волк на скале под луной, рядом мудрая цитата, потом в него прилетает снежок',
      tune: { bpm: 92, beat: 4, tap: 'disco', volume: .8, notes: 'A4:1.5 C5:.5 E5 D5 C5:1.5 B4:.5 A4 E4 F4:1.5 A4:.5 C5 B4 A4:1.5 G#4:.5 E4 R A4 R:7', chords: 'Am Am F E Am Am' },
      film(a, w, h, t) {
        const { g, el, poly, line } = a, u = Math.min(w, h * .62), hit = t > 7.6; a.shade('#0e0d2acc'); fill(a, w, h, '#0b0f2e', '#2a2f6b', '#5a4a90');
        for (let i = 0; i < 60; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + i)); el((i * 83) % w, (i * 47) % (h * .6), 1 + i % 3 * .4, 1 + i % 3 * .4, '#fff') } g.globalAlpha = 1;
        const mx = w * .5, my = h * .42, r = u * .36; g.globalAlpha = .18; el(mx, my, r * 1.25, r * 1.25, '#fff3c4'); g.globalAlpha = 1; el(mx, my, r, r, '#fff0bf'); for (const [x, y, q] of [[-.4, -.35, .15], [.45, -.1, .2], [-.1, .5, .12], [.25, -.6, .1]]) el(mx + x * r, my + y * r, q * r, q * r, '#ecd693');
        poly('#1b1a45', [-9, h], [-9, h * .8], [w * .16, h * .74], [w * .3, h * .66], [w * .7, h * .655], [w * .82, h * .75], [w + 9, h * .82], [w + 9, h]); poly('#2d2b66', [w * .3, h * .66], [w * .7, h * .655], [w * .62, h * .7], [w * .4, h * .71]);
        who(a, 'wolf', w / 2, h * .675, u / 105 * (1 + from(t, 0, 7) * .12), hit ? { mood: 'ouch', bald: 1 } : t > 1 && t < 3 ? { act: 1 } : { mood: 'idle' });
        const text = { max: w * .9, font: 'Rubik,sans-serif' }; word(a, '«Не каждый, кто упал в сугроб, упал.', w / 2, h * .81, u * .062, seen(t, 3, 11, .6), text); word(a, 'Но каждый, кто в сугробе, лежит»', w / 2, h * .81 + u * .09, u * .062, seen(t, 4.2, 11, .6), text); word(a, '— волк', w * .74, h * .81 + u * .19, u * .055, seen(t, 5.6, 11, .5), { ...text, c: '#ffd23f' });
        if (t > 7.1 && !hit) { const q = (t - 7.1) / .5; el(w * (1.05 - .5 * q), h * (.3 + .13 * q) - Math.sin(q * 3) * u * .1, u * .03, u * .03, '#fff') }
        if (hit) { const q = t - 7.6; for (let i = 0; i < 12; i++) { const b = i * .52; g.globalAlpha = clamp(1 - q); el(w / 2 + Math.cos(b) * q * u * .45, h * .43 + Math.sin(b) * q * u * .4 + q * q * u * .3, u * .02, u * .02, '#fff') } g.globalAlpha = 1; word(a, 'АУФ', w / 2, h * .14, u * .17 * (1 + Math.max(0, .3 - q)), seen(t, 7.9, 11), { c: '#ffd23f' }) }
        flakes(a, w, h, t, 30, '#ffffffaa');
      }
    },

    // альтушка для скуфа: заявка одобрена
    skuf: {
      sec: 12, alt: 'Скуфу приходит уведомление: альтушка одобрена. Она приходит и просит пульт',
      tune: { bpm: 112, beat: 3, tap: '', volume: 1, notes: 'E5 C5 A4 D5 B4 G4 C5 A4 F4 B4:3 E5 C5 A4 D5 E5 F5 E5 B4 G#4 A4:3 A5 E5 C5 G5 D5 B4 F5 E5 D5 E5:3', chords: 'Am G F E Am Dm E Am Am G Dm E' },
      film(a, w, h, t) {
        const { g, el, rr, line, poly } = a, u = Math.min(w, h * .62), floor = h * .68, door = from(t, 4.6, 5.4), came = from(t, 5.4, 7.6), sat = t > 8.6; a.shade('#2a1a2a66'); fill(a, w, h, '#4a3b63', '#6b5176');
        for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) el(w * (i + (j % 2) * .5) / 11, h * (.04 + j * .1), 2.4, 3.4, '#7d6189'); rr(-5, floor, w + 10, h, 0, '#5a3b35'); el(w * .42, h * .82, u * .55, u * .13, '#8a3f52'); el(w * .42, h * .82, u * .46, u * .1, '#b3566a');
        // дверь: за ней свет
        const dx = Math.min(w * .64, w / 2 + u * .5), dw = u * .3, dh = u * .84; rr(dx - 6, floor - dh - 6, dw + 12, dh + 8, 3, '#3a2430'); rr(dx, floor - dh, dw, dh, 1, door > 0 ? '#ffe9a8' : '#3a2430'); g.globalAlpha = door * .35; poly('#ffe9a8', [dx, floor], [dx + dw, floor], [dx + dw * .6, h], [dx - dw * 1.6, h]); g.globalAlpha = 1; rr(dx, floor - dh, dw * (1 - door * .82), dh, 2, '#96603f'); el(dx + dw * (1 - door * .82) - 8, floor - dh * .48, 3.4, 3.4, '#ffc83a');
        const sx = w * .34, sy = floor + u * .17; who(a, 'skuf', sx, sy, u / 92, { mood: t < 3 ? 'idle' : t < 5.4 ? 'fear' : sat ? 'sad' : 'laugh' });
        g.globalAlpha = .1 + .05 * Math.sin(t * 13); g.fillStyle = '#8fd4ff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; // мигает телевизор
        const ax = dx + dw * .5 + (sx + u * .42 - dx - dw * .5) * came; if (came > 0) altGirl(a, ax, floor + 4 + (sy - floor) * came, u / 172, t, came < 1 ? 1 : 0);
        // уведомление сверху
        const n = seen(t, 1.2, 5, .35), W = Math.min(w * .88, u * 1.05), H = u * .24, X = (w - W) / 2, Y = h * .07 - (1 - n) * u * .4; if (n > 0) { rr(X, Y, W, H, 14, '#ffffff'); rr(X + H * .2, Y + H * .2, H * .6, H * .6, 10, '#2f6fd6'); line(H * .09, '#fff', [X + H * .36, Y + H * .5], [X + H * .47, Y + H * .62], [X + H * .66, Y + H * .37]); g.textAlign = 'left'; g.fillStyle = '#241b4a'; g.font = '700 ' + u * .056 + 'px Rubik,sans-serif'; g.fillText('Заявление одобрено', X + H, Y + H * .44); g.fillStyle = '#6b5f92'; g.font = u * .048 + 'px Rubik,sans-serif'; g.fillText('Ваша альтушка в пути', X + H, Y + H * .76); g.textAlign = 'center' }
        say(a, t < 10.2 ? 'Пульт дай' : 'И подвинься', ax, sy - u * .86, u * .065, seen(t, 8.4, 10.2, .15) || seen(t, 10.2, 12, .15), w * .5);
      }
    },

    // финал: чёрно-белый эдит, потом все вместе под ёлкой
    chad: {
      sec: 17, alt: 'Чёрно-белый Гигаснеговик отвечает «Да», потом все боссы и бойцы встречают Новый год',
      tune: { bpm: 126, beat: 4, tap: 'disco', volume: .85, notes: 'A3:.5 A3:.5 R:.5 C4:.5 R:.5 A3:.5 G3 A3:.5 A3:.5 R:.5 C4:.5 R:.5 D4:.5 E4 F4:.5 F4:.5 R:.5 E4:.5 R:.5 D4:.5 C4 E4:4 A4:.5 E5:.5 D5:.5 E5:.5 C5 A4 C5 D5 E5:2 E5:.5 E5:.5 E5 E5:.5 E5:.5 E5 E5:.5 G5:.5 C5:.5 D5:.5 E5:2 G5 E5 C5 E5 D5 B4 C5:2', chords: 'Am Am F E Am Am C C C' },
      film(a, w, h, t) {
        const { g, el, rr, line, poly } = a, u = Math.min(w, h * .62), CUT = 8.6;
        if (t < CUT) {
          a.shade('#00000088'); const q = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.max(w, h) * .6); q.addColorStop(0, '#8a8a92'); q.addColorStop(1, '#0c0c10'); g.fillStyle = q; g.fillRect(0, 0, w, h);
          const beat = Math.max(0, 1 - (t * 2.1 % 1) * 3) * .03, z = u / 92 * (1 + from(t, 0, CUT) * .3 + (t > 3.6 ? beat : 0)); who(a, 'chad', w / 2, h * .5 + u * .46 * (1 + from(t, 0, CUT) * .22), z, t > 3.6 && t < 6 ? { flex: 1 } : { mood: 'idle' });
          const s = w * (from(t, .8, 2.6) * 2.2 - .6) + (t > 5.6 ? w * (from(t, 5.8, 7.4) * 2.2 - 2.2) : 0); g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .7; poly('#ffffff', [s, 0], [s + w * .22, 0], [s - w * .1, h], [s - w * .32, h]); g.restore();
          g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.restore();
          rr(0, 0, w, h * .1, 0, '#000'); rr(0, h * .9, w, h * .1, 0, '#000'); const T = { max: w * .88, font: 'Rubik,sans-serif' };
          word(a, '— Тебя закидали снежками. Обидно?', w / 2, h * .16, u * .062, seen(t, .8, 3.3), T); word(a, 'Нет.', w / 2, h * .85, u * .14, seen(t, 2, 3.4, .1), { edge: '#000' });
          word(a, '— А ведь ты растаешь весной', w / 2, h * .16, u * .062, seen(t, 3.7, 5.9), T); word(a, 'Да.', w / 2, h * .85, u * .14, seen(t, 4.8, 6, .1), { edge: '#000' });
          word(a, '— И придёшь снова?', w / 2, h * .16, u * .062, seen(t, 6.2, 8.5), T); word(a, 'Да.', w / 2, h * .85, u * .2, seen(t, 7.2, CUT, .08), { edge: '#000' });
          if (t < .5) { g.globalAlpha = 1 - t * 2; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 } return;
        }
        a.shade('#b9b4e6'); const q = t - CUT; fill(a, w, h, '#161a4c', '#4a3d8f', '#c98ab0');
        for (let i = 0; i < 5; i++) { const at = i * 1.1 % 3.3 + .2, p = (q + 3.3 - at) % 3.3 / 1.5; if (q < at || p > 1) continue; const X = w * [.18, .8, .5, .3, .7][i], Y = h * [.18, .14, .1, .3, .27][i], c = ['#ffd23f', '#ff5f7a', '#7dffb0', '#7fd0ff', '#ff9ae0'][i]; g.globalAlpha = 1 - p; for (let j = 0; j < 18; j++) { const b = j * .349, r = ease(Math.min(1, p * 1.4)) * u * .24; el(X + Math.cos(b) * r, Y + Math.sin(b) * r + p * p * u * .08, u * .011, u * .011, c); line(1.6, c, [X + Math.cos(b) * r * .7, Y + Math.sin(b) * r * .7], [X + Math.cos(b) * r, Y + Math.sin(b) * r]) } } g.globalAlpha = 1;
        const gy = h * .6; el(w / 2, gy + h * .32, w * 1.1, h * .42, '#eef0ff'); const tx = w / 2, th = u * .62; rr(tx - u * .03, gy - u * .06, u * .06, u * .1, 2, '#7a4326');
        for (const [y, r] of [[0, .3], [.17, .24], [.33, .17]]) poly('#1f7a5c', [tx - u * r, gy - u * (y + .02)], [tx + u * r, gy - u * (y + .02)], [tx, gy - u * (y + .3)]); for (let i = 0; i < 14; i++) { const y = .03 + i * .04, r = .25 * (1 - y / .66); el(tx + Math.sin(i * 2.4) * u * r, gy - u * y - u * .02, u * .013, u * .013, Math.sin(t * 5 + i) > 0 ? ['#ffd23f', '#ff5f7a', '#7fd0ff'][i % 3] : '#ffffff88') } word(a, '★', tx, gy - th + u * .04, u * .13, 1, { c: '#ffd23f', edge: '#8a5a10', font: 'system-ui,sans-serif' });
        const row = (list, y, s, d) => list.forEach((k, i) => who(a, k, w * (.5 + (i - (list.length - 1) / 2) * d), h * y - Math.abs(Math.sin(t * 6 + i * 1.7)) * u * .025, s, { mood: k == 'babun' && q < 5 ? 'grin' : 'laugh', i }));
        const s = u / 260; row(['skuf', 'wolf', 'chad', 'granny'], .7, s, .25); row(['cat', 'penguin', 'babun', 'kolb', 'son'], .8, s, .2); row(['six', 'sucker', 'bigfan'], .985, s, .37);
        [-1, 0, 1].forEach((i, n) => { g.save(); const x = w * (.5 + i * .17), y = h * .885 - Math.abs(Math.sin(t * 7 + n)) * u * .04; g.translate(x, y); g.scale(s * 1.1 / a.depth(0), s * 1.1 / a.depth(0)); a.man({ ...a.hero(n), x: 0, y: 0, npc: 1, size: 1, mood: 'laugh' }); g.restore() });
        flakes(a, w, h, t, 60); const p = from(q, .3, .9); word(a, 'С Новым годом!', w / 2, h * .11, u * .14 * (.6 + .4 * p), Math.min(p, seen(t, CUT, 17.2)), { max: w * .92, c: '#ffd23f', edge: '#7a1f3a' });
        if (q < .35) { g.globalAlpha = 1 - q / .35; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 }
      }
    }
  };
})();
