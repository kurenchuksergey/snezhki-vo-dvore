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

  /* Открытка: настоящее фото автора (img/author.webp), поверх идёт снег, иногда мимо пролетает снежок */
  const EVERY = 3.4, FLY = .9;
  function film(a, w, h, t) {
    const { g, el } = a, u = Math.min(w, h), n = Math.floor(t / EVERY), p = (t % EVERY - (EVERY - FLY)) / FLY;
    g.clearRect(0, 0, w, h);
    if (p > 0) { // выше головы, то слева направо, то обратно
      const k = n % 2 ? 1 - p : p, back = n % 2 ? 1 : -1, x = -20 + (w + 40) * k, y = h * .1 - Math.sin(p * Math.PI) * h * .05;
      for (let i = 3; i; i--) { g.globalAlpha = .25; el(x + back * i * u * .03, y + i, u * .02, u * .02, '#fff') } g.globalAlpha = 1; el(x, y, u * .03, u * .03, '#fff');
    }
    g.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { const v = 14 + i % 5 * 8; g.beginPath(); g.arc((i * 97 + t * v) % (w + 20) - 10, (i * 53 + t * v * 1.3) % h, 1 + i % 3 * .8, 0, 7); g.fill() }
  }
  const card = () => '<h2>' + AUTHOR.title + '</h2>' + [...AUTHOR.text, ...(AUTHOR.link ? [AUTHOR.invite] : [])].map(p => '<p>' + p + '</p>').join('') + '<p class="sign">' + AUTHOR.sign + '</p>';

  return { act, card, film, verdict, ends };
})();
