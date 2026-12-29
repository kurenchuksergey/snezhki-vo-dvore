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
  const flakes = ({ g }, w, h, t, n = 40, c = '#fff') => { g.fillStyle = c; for (let i = 0; i < n; i++) { const v = 14 + i % 5 * 8; g.beginPath(); g.arc((i * 97 + t * v) % (w + 20) - 10, (i * 53 + t * v * 1.3) % h, 1 + i % 3 * .8, 0, 7); g.fill() } };

  return {
    // пингвин и гора: рисунок и звук старые, живут в game.js и sound.js
    penguin: { sec: 12.9, alt: 'Пингвин идёт к горе', film: (a, w, h, t) => a.trek(w, h, t) },

    // озадаченный павиан: новости всё хуже, а лицо одно
    babun: {
      sec: 10, alt: 'Павиану сообщают плохие новости, одну хуже другой, а он застыл с одним лицом',
      tune: { bpm: 84, beat: 4, tap: '', volume: 1, notes: 'E4:.5 R:1.5 E4:.5 R:1.5 E4:.5 R:1.5 F4:.5 R:1.5 E4:.5 R:.5 E4:.5 R:.5 F4:.5 R:.5 F#4:.5 R:.5 G4:3 R', chords: 'Am Am Am' },
      film(a, w, h, t) {
        const { g, el, rr, line } = a, u = Math.min(w, h * .62), k = from(t, 3.4, 9); a.shade('#4d5e8066'); fill(a, w, h, '#8fa7c9', '#c9d5ea');
        const z = 1 + k * 1.25, cx = w / 2, cy = h * .5; g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx + k * u * .05, -cy + k * u * .12); // наезд на морду
        for (let i = 0; i < 3; i++) { const x = w * (.03 + i * .33), W = w * .28; rr(x, h * .14, W, h * .26, 3, '#6d84a8'); rr(x + 4, h * .14 + 4, W - 8, h * .26 - 8, 2, '#dfeaff'); for (let j = 0; j < 6; j++) line(1.4, '#a9bddb', [x + 5, h * (.17 + j * .037)], [x + W - 5, h * (.17 + j * .037)]) }
        rr(-w, h * .7, w * 3, h, 0, '#7486a6'); who(a, 'babun', cx, h * .5 + u * .43, u / 82, t < 3.6 ? { mood: 'idle' } : { shock: 1 });
        rr(cx - u * .75, h * .5 + u * .3, u * 1.5, u * .12, 6, '#a56a35'); rr(cx - u * .75, h * .5 + u * .3, u * 1.5, u * .03, 4, '#cf925a'); rr(cx + u * .2, h * .5 + u * .2, u * .26, u * .16, 5, '#39415f'); el(cx + u * .33, h * .5 + u * .28, u * .018, u * .018, '#aab4d6'); g.restore();
        const q = g.createRadialGradient(cx, cy, u * .25, cx, cy, Math.max(w, h) * .62); q.addColorStop(0, '#1c174000'); q.addColorStop(1, '#1c1740'); g.globalAlpha = k * .75; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
        const bad = (s, from, to) => word(a, s, w / 2, h * .1, u * .075, seen(t, from, to), { max: w * .92 });
        bad('— Ты дал сыну телефон на пять минут', .3, 2.9); bad('— Он взял ипотеку', 3.1, 6); bad('— На тридцать лет', 6.6, 10);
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
        const text = { max: w * .9, font: 'Rubik,sans-serif' }; word(a, '«Работа не волк.', w / 2, h * .8, u * .075, seen(t, 2.6, 11, .5), text); word(a, 'Никто не волк.', w / 2, h * .8 + u * .105, u * .075, seen(t, 3.8, 11, .5), text); word(a, 'Только волк — волк»', w / 2, h * .8 + u * .21, u * .08, seen(t, 5.2, 11, .5), { ...text, c: '#ffd23f' });
        if (t > 7.1 && !hit) { const q = (t - 7.1) / .5; el(w * (1.05 - .5 * q), h * (.3 + .13 * q) - Math.sin(q * 3) * u * .1, u * .03, u * .03, '#fff') }
        if (hit) { const q = t - 7.6; for (let i = 0; i < 12; i++) { const b = i * .52; g.globalAlpha = clamp(1 - q); el(w / 2 + Math.cos(b) * q * u * .45, h * .43 + Math.sin(b) * q * u * .4 + q * q * u * .3, u * .02, u * .02, '#fff') } g.globalAlpha = 1; word(a, 'АУФ', w / 2, h * .14, u * .17 * (1 + Math.max(0, .3 - q)), seen(t, 7.9, 11), { c: '#ffd23f' }) }
        flakes(a, w, h, t, 30, '#ffffffaa');
      }
    },

    // альтушка для скуфа: альтушки кончились, есть бабушка
    skuf: {
      sec: 12, alt: 'Скуф подал заявление на альтушку. Кот в окне говорит, что альтушки кончились, и к Скуфу приходит бабушка',
      tune: { bpm: 112, beat: 3, tap: '', volume: 1, notes: 'E5 C5 A4 D5 B4 G4 C5 A4 F4 B4:3 E5 C5 A4 D5 E5 F5 E5 B4 G#4 A4:3 A5 E5 C5 G5 D5 B4 F5 E5 D5 E5:3', chords: 'Am G F E Am Dm E Am Am G Dm E' },
      film(a, w, h, t) {
        const { g, el, rr, line, poly } = a, u = Math.min(w, h * .62), floor = h * .68;
        if (t > 2.8 && t < 6.4) { // окно № 1
          fill(a, w, h, '#6fa08f', '#6fa08f', '#4f7d6e'); const H = h * .74, z = 1.12 + from(t, 4.6, 6.2) * .16; g.save(); g.translate(w / 2, H); g.scale(z, z); g.translate(-w / 2, -H); a.clerk(w, H, t); g.restore(); rr(0, H - 2, w, h, 0, '#8a5a3c'); rr(0, H - 2, w, 6, 0, '#a9713f');
          say(a, 'Альтушки кончились', w / 2, h * .19, u * .078, seen(t, 3, 4.6, .12), w * .84); say(a, 'Есть бабушка', w / 2, h * .19, u * .09, seen(t, 4.7, 6.4, .12), w * .84); return;
        }
        const door = from(t, 6.7, 7.2), came = from(t, 7.2, 8.6); a.shade('#2a1a2a66'); fill(a, w, h, '#4a3b63', '#6b5176');
        for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) el(w * (i + (j % 2) * .5) / 11, h * (.04 + j * .1), 2.4, 3.4, '#7d6189'); rr(-5, floor, w + 10, h, 0, '#5a3b35'); el(w * .42, h * .82, u * .55, u * .13, '#8a3f52'); el(w * .42, h * .82, u * .46, u * .1, '#b3566a');
        // дверь: за ней свет
        const dx = Math.min(w * .64, w / 2 + u * .5), dw = u * .3, dh = u * .84; rr(dx - 6, floor - dh - 6, dw + 12, dh + 8, 3, '#3a2430'); rr(dx, floor - dh, dw, dh, 1, door > 0 ? '#ffe9a8' : '#3a2430'); g.globalAlpha = door * .35; poly('#ffe9a8', [dx, floor], [dx + dw, floor], [dx + dw * .6, h], [dx - dw * 1.6, h]); g.globalAlpha = 1; rr(dx, floor - dh, dw * (1 - door * .82), dh, 2, '#96603f'); el(dx + dw * (1 - door * .82) - 8, floor - dh * .48, 3.4, 3.4, '#ffc83a');
        const sx = w / 2 - u * .19, sy = floor + u * .17; who(a, 'skuf', sx, sy, u / 92, { mood: t < 6.4 ? 'laugh' : t < 9 ? 'fear' : t < 10.6 ? 'ouch' : 'sad' });
        g.globalAlpha = .1 + .05 * Math.sin(t * 13); g.fillStyle = '#8fd4ff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; // мигает телевизор
        const x1 = sx + u * .43, x0 = dx + dw * .5, gx = x0 + (x1 - x0) * came, walk = came > 0 && came < 1 ? Math.abs(Math.sin(t * 9)) * u * .02 : 0; if (came > 0) who(a, 'granny', gx, floor + 4 + (sy - floor) * came - walk, u / 104 * (.8 + .2 * came), { mood: t < 8.8 ? 'idle' : 'laugh' });
        // уведомление сверху
        const n = seen(t, .5, 2.9, .35), W = Math.min(w * .88, u * 1.05), H = u * .24, X = (w - W) / 2, Y = h * .07 - (1 - n) * u * .4; if (n > 0) { rr(X, Y, W, H, 14, '#ffffff'); rr(X + H * .2, Y + H * .2, H * .6, H * .6, 10, '#2f6fd6'); line(H * .09, '#fff', [X + H * .36, Y + H * .5], [X + H * .47, Y + H * .62], [X + H * .66, Y + H * .37]); g.textAlign = 'left'; g.fillStyle = '#241b4a'; g.font = '700 ' + u * .054 + 'px Rubik,sans-serif'; g.fillText('Заявка на альтушку', X + H, Y + H * .44); g.fillStyle = '#6b5f92'; g.font = u * .048 + 'px Rubik,sans-serif'; g.fillText('Пройдите к окну № 1', X + H, Y + H * .76); g.textAlign = 'center' }
        say(a, 'Двигайся, наркоман', x1, sy - u * .66, u * .07, seen(t, 8.8, 10.5, .12), w * .7); say(a, 'И пульт дай', x1, sy - u * .66, u * .07, seen(t, 10.6, 12.2, .12), w * .7);
      }
    }
  };
})();
