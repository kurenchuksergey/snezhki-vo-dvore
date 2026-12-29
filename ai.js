/* Поведение противников: куда идут, как прячутся и когда бросают. Общее для всех, приёмы боссов в bosses.js.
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
  cooldown: [2.2, 4.7],             // пауза одного врага между бросками
  bossCooldown: [4.2, 6.9],          // у босса дольше: он очереди не ждёт и ещё пользуется приёмом
  windup: { cover: .85, open: .5 },// замах: из-за стенки дольше, чтобы его успели поймать
  teamPause: w => Math.max(1.9, 3.8 - w * .19), // пауза на всю толпу: на первом уровне 3,6 с, с десятого 1,9 с
  miss: w => Math.max(36, 80 - w * 4.7),         // разброс броска: к десятому уровню целятся вдвое точнее. Умножается на aim врага
  moveAfterThrow: .5,              // шанс сменить место после броска из-за стенки. С открытого места уходит всегда
  after: [1, 2.5],                 // если остался за стенкой, сколько ещё сидит
  // --- бег ---
  panic: 1.8,                      // сколько секунд бежит в панике без укрытия
  panicSpeed: s => Math.max(125, s * 1.5),
  dashSpeed: s => Math.max(110, s), // рывок сикс-севена
  hurrySpeed: 78,                  // кот спешит к ёлке
  talk: .35                        // шанс сказать что-нибудь при броске. Воздухан говорит всегда
};

// game: доступ к миру игры. field() отдаёт размеры поля, они меняются при повороте экрана
function makeAI(game) {
  const { G, CFG, R, any, clamp, at, inv, field, alive, toss, talk } = game;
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
    const own = o.brain?.choosePlace();
    if (own) {
      p = at(A * own.a, EB + (B - EB) * own.b);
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
      o.dash = false;
      if (o.hide && shelter(o)) { o.wait = R(...AI.sit); o.hide = false }
      else { goal(o); o.wait = R(...AI.rest) } // постоит и пойдёт на новое место
      return;
    }
    const speed = o.dash ? AI.dashSpeed(o.speed) : o.hurry ? AI.hurrySpeed : o.panic > 0 ? AI.panicSpeed(o.speed) : o.speed;
    o.x += dx / l * speed * dt; o.y += dy / l * speed * dt;
    o.step += dt * (6 + o.speed / 14); o.go = 1;
    const b = inv(o.x, o.y).b;
    unstick(o);
    if (Math.abs(inv(o.x, o.y).b - b) > 2 && Math.random() < dt * 3) goal(o); // упёрся в стенку, передумал
  }

  /* ---------- Бросок ---------- */

  const pace = () => LEVELS[G.wave - 1].pace || 1; // на трудных уровнях бросают чаще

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
    o.cd = R(...(o.boss ? AI.bossCooldown : AI.cooldown)) * pace();
    if (!shelter(o) || Math.random() < AI.moveAfterThrow) goal(o); else o.wait = R(...AI.after);
  }

  /* ---------- Один враг, один кадр ---------- */

  function think(o, dt, targets) {
    if (o.hp <= 0) return;
    if (o.stun) { o.brain?.onStun(); return }
    if ((o.born -= dt) > 0) return;
    o.brain?.update(dt);

    // сидел на месте, а укрытие исчезло: значит, стенку разбили
    const cover = shelter(o) > 0;
    if (o.cover && !cover && !o.boss && (o.wait > 0 || o.wind > 0)) {
      o.wait = o.wind = 0; o.panic = AI.panic;
      goal(o, true); talk(o, 'flee', true);
    }
    o.cover = cover; o.panic = Math.max(0, (o.panic || 0) - dt);

    if (o.wind > 0) { // замах
      if ((o.wind -= dt) <= 0) { o.wind = 0; shoot(o, targets) }
      o.go = 0;
      return;
    }
    o.cd -= dt;
    if (o.cd <= 0 && (o.boss || G.fire <= 0) && targets.length && inv(o.x, o.y).b < field().B + 6) { // готов бросать, и толпа давно не кидала. Босс очереди не ждёт
      o.wind = shelter(o) ? AI.windup.cover : AI.windup.open;
      G.fire = AI.teamPause(G.wave) * pace();
      return;
    }
    if (o.wait > 0) { o.wait -= dt; o.go = 0; return }
    walk(o, dt);
  }

  return { shelter, rising, safe, unstick, goal, think };
}
