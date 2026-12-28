/* Поведение противников: куда идут, как прячутся, когда бросают и что умеют боссы.
   Игра зовёт ai.think(враг, dt, наши) каждый кадр. Здесь только решения, рисование и столкновения лежат в game.js.

   Поле: a вдоль линии команд (от -A до A), b вглубь. Линия врагов начинается у EB, дальний край B.

   Круг обычного врага:
     выбрал место (goal) → идёт → постоял → созрел бросок → замах → бросок → новое место или остался за стенкой
   Стенку разбили: бросает всё и бежит к ближайшей целой. */

const AI = {
  // --- укрытия ---
  hide: { usual: .62, big: .3 },   // шанс, что новое место будет за стенкой, а не в чистом поле. Боссы не прячутся
  behind: [18, 28],                // на сколько отходит за стенку
  spotGap: 17,                     // ближе к чужому месту не встаёт
  sit: [1.5, 3.5],                 // сколько сидит, когда добежал до укрытия, секунд
  rest: [.2, 1.2],                 // сколько стоит на открытом месте
  // --- бросок ---
  cooldown: [2.4, 5],              // пауза одного врага между бросками
  windup: { cover: .85, open: .5 },// замах: из-за стенки дольше, чтобы его успели поймать
  teamPause: w => Math.max(1.35, 2.9 - w * .12), // пауза на всю толпу: на первом уровне 2,8 с, к двенадцатому 1,5 с
  miss: w => Math.max(34, 82 - w * 4),           // разброс броска: к концу игры целятся вдвое точнее. Умножается на aim врага
  moveAfterThrow: .5,              // шанс сменить место после броска из-за стенки. С открытого места уходит всегда
  after: [1, 2.5],                 // если остался за стенкой, сколько ещё сидит
  // --- бег ---
  panic: 1.8,                      // сколько секунд бежит в панике без укрытия
  panicSpeed: s => Math.max(125, s * 1.5),
  marchSpeed: s => Math.max(110, s), // рывок сикс-севена
  trotSpeed: 78,                   // кот спешит к ёлке
  talk: .35,                       // шанс сказать что-нибудь при броске. Воздухан говорит всегда
  // --- боссы: секунд между приёмами ---
  boss: { first: 3, penguin: 7, kolb: 7, sucker: 7.5, six: 6.7, cat: 5, nut: 8, bigfan: 5.5 },
  // главный воздухан сдувает снежки обратно в нас: шанс, пока дует, и шанс в остальное время. Снежки снегомёта не сдувает
  gust: { blowing: .5, usual: .12, miss: 55 }
};

// w: доступ к миру игры. field() отдаёт размеры поля, они меняются при повороте экрана
function makeAI(w) {
  const { G, CFG, R, any, clamp, at, inv, field, alive, toss, talk } = w;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* ---------- Укрытия ---------- */

  // сколько блоков прикрывает бойца: 0 открыт, 1 только присесть, 2 и больше стоит в полный рост
  function shelter(o) {
    const me = inv(o.x, o.y);
    let best = 0;
    for (const wall of G.walls) {
      if (wall.team != o.team) continue;
      const c = inv(wall.x, wall.y);
      const back = o.team ? me.b - c.b : c.b - me.b;          // насколько он позади стенки
      const along = (me.a - c.a + wall.w / 2) / wall.w;       // напротив какого места стоит, 0..1
      if (back <= 0 || back > CFG.coverDepth || along < -.06 || along > 1.06) continue;
      best = Math.max(best, wall.col[clamp(Math.floor(along * wall.n), 0, wall.n - 1)]);
    }
    return best;
  }

  // привстал ли для броска
  const rising = o => o.team ? o.wind > 0 || o.arm > 0 : o.charge > .12 || o.arm > 0 && !(o.auto > 0);
  // можно ли в него попасть. Враг привстаёт на замахе всегда, иначе его было бы не достать.
  // Наш за двумя блоками в безопасности, даже когда бросает
  const safe = o => { const c = shelter(o); return c > 0 && (!rising(o) || !o.team && c > 1) };

  // сквозь целую стенку не ходят
  function unstick(o) {
    const me = inv(o.x, o.y);
    for (const wall of G.walls) {
      const c = inv(wall.x, wall.y), d = me.b - c.b, along = (me.a - c.a + wall.w / 2) / wall.w;
      if (Math.abs(d) < 13 && along > 0 && along < 1 && wall.col[Math.floor(along * wall.n)] > 0) {
        const p = at(me.a, c.b + (d < 0 ? -13 : 13));
        o.x = p.x; o.y = p.y;
        return;
      }
    }
  }

  // свободные места за целыми столбиками вражеских стенок
  function hideouts(o) {
    const spots = [];
    for (const wall of G.walls) if (wall.team) {
      const c = inv(wall.x, wall.y);
      for (let i = 0; i < wall.n; i++) if (wall.col[i] > 0) {
        const p = at(c.a + (i + .5) * wall.w / wall.n - wall.w / 2, c.b + R(...AI.behind));
        const taken = G.foes.some(f => f != o && f.hp > 0 && Math.hypot(f.tx - p.x, f.ty - p.y) < AI.spotGap);
        if (!taken) spots.push(p);
      }
    }
    return spots;
  }

  /* ---------- Куда идти ---------- */

  function goal(o, fleeing) {
    const { A, B, EB, W } = field();
    let p = null;
    o.hide = false;
    if (o.k == 'penguin') { // ходит от края к краю и никого не замечает
      o.side = -(o.side || 1);
      p = at(A * .8 * o.side, EB + (B - EB) * (o.side > 0 ? .75 : .3));
      o.tx = clamp(p.x, 20, W - 20); o.ty = p.y;
      return;
    }
    if (fleeing || !o.boss && Math.random() < (AI.hide[o.k] ?? AI.hide.usual)) {
      const spots = hideouts(o);
      if (spots.length) {
        p = fleeing ? spots.reduce((best, q) => dist(q, o) < dist(best, o) ? q : best) : any(spots);
        o.hide = true;
      }
    }
    // за стенкой мест нет или не захотел: случайная точка. Шустрый может выскочить вперёд своей линии
    p = p || at(R(-A, A), R(EB + (o.k == 'fast' ? -26 : 22), B));
    o.tx = clamp(p.x, 14, W - 14); o.ty = p.y;
  }

  function walk(o, dt) {
    const dx = o.tx - o.x, dy = o.ty - o.y, l = Math.hypot(dx, dy);
    if (l < 4) { // пришёл
      o.march = 0;
      if (o.hide && shelter(o)) { o.wait = R(...AI.sit); o.hide = false }
      else { if (!o.wait) goal(o); o.wait = R(...AI.rest) }
      return;
    }
    const speed = o.march ? AI.marchSpeed(o.speed) : o.trot ? AI.trotSpeed : o.panic > 0 ? AI.panicSpeed(o.speed) : o.speed;
    o.x += dx / l * speed * dt; o.y += dy / l * speed * dt;
    o.step += dt * (6 + o.speed / 14); o.go = 1;
    const b = inv(o.x, o.y).b;
    unstick(o);
    if (Math.abs(inv(o.x, o.y).b - b) > 2 && Math.random() < dt * 3) goal(o); // упёрся в стенку, передумал
  }

  /* ---------- Бросок ---------- */

  function shoot(o, targets) {
    const { L, F, H } = field(), t = any(targets);
    if (t) {
      const e = AI.miss(G.wave) * o.aim;
      for (let j = 0; j < (o.shots || 1); j++) {
        const a = R(-e, e) + (j ? (j - 1.5) * 110 : 0), b = R(-e, e * .7) - 8;
        toss(o, t.x + a * L.x + b * F.x, Math.min(H - 4, t.y + a * L.y + b * F.y));
      }
      if (o.k == 'fan' || Math.random() < AI.talk) talk(o, 'throw');
    }
    o.cd = R(...AI.cooldown);
    if (!shelter(o) || Math.random() < AI.moveAfterThrow) goal(o); else o.wait = R(...AI.after);
  }

  /* ---------- Один враг, один кадр ---------- */

  function think(o, dt, targets) {
    if (o.hp <= 0 || o.stun) return;
    if ((o.born -= dt) > 0) return;
    if (o.boss) bossAct(o, dt);

    // сидел на месте, а укрытие исчезло: значит, стенку разбили
    const cover = shelter(o) > 0;
    if (o.cover && !cover && !o.boss && (o.wait > 0 || o.wind > 0)) {
      o.wait = o.wind = 0; o.panic = AI.panic;
      goal(o, true); talk(o, 'flee', 1);
    }
    o.cover = cover; o.panic = Math.max(0, (o.panic || 0) - dt);

    if (o.wind > 0) { // замах
      if ((o.wind -= dt) <= 0) { o.wind = 0; shoot(o, targets) }
      o.go = 0;
      return;
    }
    o.cd -= dt;
    if (o.cd <= 0 && G.fire <= 0 && targets.length && inv(o.x, o.y).b < field().B + 6) { // готов бросать, и толпа давно не кидала
      o.wind = shelter(o) ? AI.windup.cover : AI.windup.open;
      G.fire = AI.teamPause(G.wave);
      return;
    }
    if (o.wait > 0) { o.wait -= dt; o.go = 0; return }
    walk(o, dt);
  }

  /* ---------- Приёмы боссов ---------- */

  const MOVES = {
    // пингвин просто идёт к горе
    penguin(o) { talk(o, 'act', 1) },

    // Батон: спрашивает, как его зовут, через секунду орёт сам (см. yell)
    kolb(o) { o.yell = 1.6; talk(o, 'ask', 1) },

    // пухосос втягивает снежки и одну нашу шапку, потом выплёвывает веером (см. spit)
    sucker(o) {
      o.blow = 2.2; o.spit = 1; o.full = 4;
      talk(o, 'act', 1); w.Sound.play('toss');
      const h = alive(G.heroes).find(h => !h.bald && !(h.inv > 0));
      if (h) w.hatOff(h, o);
    },

    // сикс-севен рывком меняет место
    six(o) { talk(o, 'act', 1); goal(o); o.wait = 0; o.march = 1 },

    // котость идёт к ёлке и роняет её на случайного нашего
    cat(o) {
      const { A } = field(), e = G.xmas;
      o.bt = .2;
      if (e.t != null) return; // ёлка ещё падает или встаёт
      const p = at(e.a + 16, e.b + 34);
      o.trot = 1; o.tx = p.x; o.ty = p.y; o.wait = 0;
      if (dist(o, p) >= 16 && !(o.stuck > 7)) { o.stuck = (o.stuck || 0) + .2; return }
      o.bt = AI.boss.cat; o.stuck = o.trot = 0; o.paw = 1.2; o.wait = 1.6;
      talk(o, 'act', 1);
      const h = any(alive(G.heroes));
      if (h) { const d = dist(h, e) || 1; e.vx = (h.x - e.x) / d * w.XH; e.vy = (h.y - e.y) / d * w.XH; e.t = 0; e.hit = 0 }
    },

    // щелкунчик открывает рот и ловит снежки (см. catchBalls)
    nut(o) { o.snap = 2.6; o.ate = 0; talk(o, 'act', 1) },

    // главный воздухан дует: снежки его не берут и летят обратно (см. blowBack). Выдохся и сразу кидает сам
    bigfan(o) { o.blow = 2.2; o.after = 1; talk(o, 'act', 1); w.Sound.play('toss') }
  };

  function yell(o, dt) {
    const was = o.yell;
    o.yell -= dt;
    if (!(was > .7 && o.yell <= .7)) return;
    talk(o, 'act', 1); w.shake(.3); w.Sound.play('toss'); w.buzz('medium');
    for (const h of alive(G.heroes)) if (!(h.inv > 0) && !shelter(h)) { // кто не за стенкой, у того кружится голова
      h.stun = CFG.dizzy; h.inv = .6; h.charge = 0; h.ouch = .4;
    }
  }

  function spit(o) {
    const { L } = field(), t = any(alive(G.heroes));
    o.spit = 0;
    if (t) for (let j = 0; j < 4; j++) { const a = (j - 1.5) * 62 + R(-14, 14); toss(o, t.x + a * L.x, t.y + a * L.y) }
    o.full = 0;
  }

  function bossAct(o, dt) {
    for (const k of ['blow', 'bang', 'paw']) o[k] = Math.max(0, (o[k] || 0) - dt);
    if (o.yell > 0) yell(o, dt);
    if (o.spit && !o.blow) spit(o);
    if (o.after && !o.blow) { o.after = 0; shoot(o, alive(G.heroes)) }
    o.bt = (o.bt ?? AI.boss.first) - dt;
    if (o.bt > 0 || !MOVES[o.k]) return;
    o.bt = AI.boss[o.k];
    MOVES[o.k](o);
  }

  // снежок долетел до главного воздухана: сдул или нет
  function blowBack(o, b) {
    if (o.k != 'bigfan' || b.gun || Math.random() >= (o.blow > 0 ? AI.gust.blowing : AI.gust.usual)) return false;
    const t = any(alive(G.heroes)), e = AI.gust.miss;
    if (!t) return false;
    toss(o, t.x + R(-e, e), t.y + R(-e, e) * .7);
    o.arm = 0; o.blow = Math.max(o.blow || 0, .45); // пропеллер заметно крутанулся
    return true;
  }

  // пока рот открыт, щелкунчик ловит снежки и плюёт обратно. Три штуки, и он объелся: рот закрыт, можно бить
  function catchBalls(dt) {
    for (const o of alive(G.foes)) if (o.k == 'nut') {
      o.act = Math.max(0, (o.act || 0) - dt);
      o.snap = o.stun ? 0 : Math.max(0, (o.snap || 0) - dt);
      if (!o.snap) continue;
      for (const b of G.balls) if (!b.team && !b.dead && b.p > .5 && dist(b, o) < 46) {
        b.dead = 1; o.act = .35;
        if ((o.ate = (o.ate || 0) + 1) > 2) { o.snap = 0; talk(o, 'full', 1) }
        w.puff(b.x, b.y, b.z, 5); w.thud();
        const t = any(alive(G.heroes));
        if (t) { toss(o, t.x + R(-52, 52), t.y + R(-40, 40)); o.arm = 0 }
      }
    }
  }

  return { shelter, rising, safe, unstick, goal, think, catchBalls, blowBack };
}
