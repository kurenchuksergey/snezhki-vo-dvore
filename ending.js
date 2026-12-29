/* Конец игры после 12 уровня: «Акт о расстреле» с твоей статистикой, за ним открытка от автора.
   Здесь только содержание. Окна открывает game.js (openAct, openAuthor), цифры копит count() там же */
const Ending = (() => {
  // род и число: ends(5, 'раз', 'раза', 'раз') → 'раз'
  const ends = (n, one, two, many) => { const d = n % 10, h = n % 100; return h > 10 && h < 15 ? many : d == 1 ? one : d > 1 && d < 5 ? two : many };
  const nice = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  const clock = sec => { const m = Math.round(sec / 60), h = Math.floor(m / 60); return m < 1 ? 'меньше минуты' : (h ? h + ' ч ' : '') + (m % 60 ? m % 60 + ' мин' : '') };

  function verdict({ out = 0, down = 0 }) {
    if (!down) return 'Ни разу не расстрелян. Подозрительно';
    if (out > down * 10) return 'Опасен. Снег не выдавать';
    if (out > down * 3) return 'Виновен. Исправлению не подлежит';
    return 'Потерпевший. Выдать варежки и пожалеть';
  }

  /* n: счётчики из сохранения. info: { hats, allHats, victim: { name, pic, times } } */
  function act(n, info, now = new Date()) {
    const { out = 0, down = 0, shots = 0, hits = 0, domes = 0, walls = 0, sec = 0 } = n, line = (label, value, joke) => '<li><span>' + label + '</span><b>' + value + '</b><small>' + joke + '</small></li>';
    const missed = Math.max(0, shots - hits), v = info.victim;
    return '<h2>Акт о расстреле</h2><p class="what">от ' + now.toLocaleDateString('ru-RU') + '. Приведён в исполнение снежками</p>'
      + '<div class="score"><p><b>' + nice(out) + '</b>' + ends(out, 'персонажа', 'персонажей', 'персонажей') + ' расстреляли вы</p><p><b>' + nice(down) + '</b>' + ends(down, 'раз', 'раза', 'раз') + ' расстреляли вас</p></div><ul>'
      + line('Выпущено снежков', nice(shots), missed ? ends(missed, 'Мимо ушёл ', 'Мимо ушли ', 'Мимо ушло ') + nice(missed) + '. Считать предупредительными' : 'Все в цель. Не верим')
      + (v ? '<li class="victim"><img src="' + v.pic + '" alt=""><span>Чаще всех попадался</span><b>' + v.name + '</b><small>' + nice(v.times) + ' ' + ends(v.times, 'раз', 'раза', 'раз') + '. Просит больше так не делать</small></li>' : '')
      + line('Снесено', nice(domes) + ' иглу', 'И ' + nice(walls) + ' ' + ends(walls, 'блок', 'блока', 'блоков') + ' стен. Без разрешения администрации')
      + line('Изъято шапок', info.hats + ' из ' + info.allHats, 'Головы не изымались')
      + line('Проведено на морозе', clock(sec), 'Мама звала домой')
      + '</ul><p class="verdict">' + verdict(n) + '</p><span class="stamp">Расстрелян</span>';
  }

  /* Открытка: автор сидит на камне в горах, закрыв глаза. Снежки летят мимо, на каждый он приоткрывает один глаз */
  const EVERY = 3.4, FLY = .9;
  function film(a, w, h, t) {
    const { g, el, poly, shade } = a, u = Math.min(w, h * 1.1), y0 = h * .7, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#161a4c'); q.addColorStop(1, '#7a66b8'); g.fillStyle = q; g.fillRect(0, 0, w, h); shade('#b9b4e6');
    for (let i = 0; i < 34; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + i)); el((i * 83) % w, (i * 47) % (h * .5), 1.2, 1.2, '#fff') } g.globalAlpha = 1; el(w * .86, h * .16, u * .06, u * .06, '#fff0bf');
    for (const [x, r, k] of [[.06, .5, .42], [.3, .42, .34], [.95, .56, .46], [.7, .42, .36]]) { const X = w * x, R = u * r, H = u * k; poly('#4b478c', [X - R, y0 + 4], [X, y0 - H], [X + R, y0 + 4]); poly('#3d397a', [X, y0 - H], [X + R, y0 + 4], [X + R * .2, y0 + 4]); poly('#eef0ff', [X, y0 - H], [X + R * .3, y0 - H * .7], [X + R * .12, y0 - H * .74], [X, y0 - H * .62], [X - R * .13, y0 - H * .75], [X - R * .3, y0 - H * .7]) }
    for (const [x, s] of [[.05, .3], [.17, .2], [.86, .22], [.97, .32]]) for (const [y, r] of [[0, .3], [.2, .23], [.38, .15]]) poly('#1f6d63', [w * x - u * r * s, y0 + 8 - u * y * s], [w * x + u * r * s, y0 + 8 - u * y * s], [w * x, y0 + 8 - u * (y + .3) * s]);
    el(w / 2, h * 1.06, w * .95, h * .38, '#eef0ff');
    const n = Math.floor(t / EVERY), p = (t % EVERY - (EVERY - FLY)) / FLY, near = t % EVERY > EVERY - FLY || n && t % EVERY < .5;
    // снежок: чётные позади автора, нечётные перед ним, всегда мимо
    const ball = front => { if (p < 0 || n % 2 != front) return; const X = -20 + (w + 40) * p, Y = h * (front ? .2 : .34) - Math.sin(p * Math.PI) * h * .1; for (let i = 3; i; i--) { g.globalAlpha = .16; el(X - i * u * .03, Y + i, u * .02, u * .02, '#fff') } g.globalAlpha = 1; el(X, Y, u * .03, u * .03, '#fff') };
    ball(0); const s = h * .8 / 132; g.save(); g.translate(w / 2, h * .9); g.scale(s, s); g.scale(1 - Math.sin(t * 2.2) * .006, 1 + Math.sin(t * 2.2) * .008); const P = Art.SPR; g.drawImage(Art.sprite('author', near ? 'peek' : 'idle', {}, 4), -P.x, -P.y, P.w, P.h); g.restore(); ball(1);
    g.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { const v = 14 + i % 5 * 8; g.beginPath(); g.arc((i * 97 + t * v) % (w + 20) - 10, (i * 53 + t * v * 1.3) % h, 1 + i % 3 * .8, 0, 7); g.fill() }
  }
  const card = () => '<h2>' + AUTHOR.title + '</h2>' + AUTHOR.text.map(p => '<p>' + p + '</p>').join('') + '<p class="sign">' + AUTHOR.sign + '</p>';

  return { act, card, film, verdict, ends };
})();
