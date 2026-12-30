/* Боссы. Один босс: один класс, внутри его состояния в том порядке, в каком они сменяются.

   Состояние:
     seconds  сколько длится
     next     что дальше
     enter()  один раз при входе
     tick()   каждый кадр
     exit()   один раз при выходе

   Пока босс оглушён, время его состояния стоит. Ходит и кидает снежки босс как обычный враг, это общий код в ai.js.
   Поля this.body (blow, yell, paw, act, full, swat, strike, mark, flex, shock) читает рисовалка в game.js: по ним видно, что босс сейчас делает. */

class Boss {
  state = 'walk';

  constructor(body, game) {
    this.body = body;   // враг на поле: место, жизни, скорость
    this.game = game;   // мир игры
    this.left = 3;      // первый приём через три секунды, у каждого босса
  }

  update(dt) {
    this.left -= dt;
    this.states[this.state].tick?.();
    if (this.left <= 0) this.go(this.states[this.state].next);
  }

  go(name) {
    this.states[this.state].exit?.();
    this.state = name;
    this.left = this.states[name].seconds;
    this.states[name].enter?.();
  }

  // что босс может переопределить
  choosePlace() { return null }         // куда идти. null: случайная точка
  onSnowballNear(ball) { return false } // снежок подлетел вплотную. true: босс его перехватил
  onSnowballHit(ball) { return false }  // снежок попал. true: урона нет
  onStun() {}                           // оглушили
  onDamage() {}                         // потерял жизнь

  // чем пользуются приёмы
  say(when) { this.game.talk(this.body, when, true) }
  sound(name) { this.game.Sound.play(name) }
  heroes() { return this.game.alive(this.game.G.heroes) }
  randomHero() { return this.game.any(this.heroes()) }
  throwAt(hero, dx = 0, dy = 0) { if (hero) this.game.toss(this.body, hero.x + dx, hero.y + dy) }
  spread(n) { return this.game.R(-n, n) }

  // наша стенка перед бойцом: { wall, i: столбик, b: где стоит }. Нет целой: undefined
  wallBefore(hero) {
    const { G, inv } = this.game, me = inv(hero.x, hero.y);
    for (const wall of G.walls) if (!wall.team) {
      const c = inv(wall.x, wall.y), i = Math.floor((me.a - c.a + wall.w / 2) / wall.w * wall.n);
      if (c.b > me.b && wall.col[i] > 0) return { wall, i, b: c.b };
    }
  }
  // едет или летит по прямой: k от 0 до 1
  slide(from, to, k) { this.body.x = from.x + (to.x - from.x) * k; this.body.y = from.y + (to.y - from.y) * k }
  // пока занят приёмом, сам не ходит и не кидает
  busy() { this.body.wait = .3; this.body.wind = 0; this.body.cd = Math.max(this.body.cd, 1) }
  // кружится голова и слетает шапка, жизнь цела
  daze(hero) {
    if (hero.hp <= 0 || hero.inv > 0) return;
    this.game.hatOff(hero, this.body);
    Object.assign(hero, { stun: this.game.CFG.dizzy, inv: .9, charge: 0, ouch: .5 });
  }
}

/* Уровень 1. Дует пропеллером и сдувает снежки обратно в нас */
class BigFan extends Boss {
  states = {
    walk: {
      seconds: 3.3, next: 'blow',
      enter: () => { if (this.rest) this.left = this.rest; this.rest = 0 } // после порыва доходит то, что оставалось до приёма
    },
    blow: {
      seconds: 2.2, next: 'walk',
      enter: () => { this.say('act'); this.sound('toss') },
      tick: () => { this.body.blow = this.left },
      exit: () => { this.body.blow = 0; this.throwAt(this.randomHero(), this.spread(70), this.spread(40)) } // выдохся и кидает сам
    },
    gust: { // короткий порыв, когда отбил снежок на ходу
      seconds: .45, next: 'walk',
      tick: () => { this.body.blow = this.left },
      exit: () => { this.body.blow = 0 }
    }
  };
  returnWhileBlowing = .5; // шанс, что снежок полетит обратно. Остальные ветер просто гасит
  returnOnTheMove = .12;

  onSnowballNear(ball) {
    if (this.state == 'walk') return false;
    if (Math.random() < this.returnWhileBlowing) this.sendBack(ball);
    return true;
  }
  onSnowballHit(ball) {
    if (ball.gun || Math.random() >= this.returnOnTheMove) return false; // снегомёт так не отбить
    this.sendBack(ball);
    this.rest = this.left;
    this.go('gust');
    return true;
  }
  sendBack(ball) { if (!ball.gun) this.throwAt(this.randomHero(), this.spread(55), this.spread(38)) }
}

/* Уровень 2. Втягивает снежки и чью-то шапку, потом выплёвывает всё веером */
class Vacuum extends Boss {
  states = {
    walk: { seconds: 5.3, next: 'suck' },
    suck: {
      seconds: 2.2, next: 'walk',
      enter: () => {
        this.say('act'); this.sound('toss');
        this.body.full = 4;
        const hero = this.heroes().find(h => !h.bald && !(h.inv > 0));
        if (hero) this.game.hatOff(hero, this.body);
      },
      tick: () => { this.body.blow = this.left },
      exit: () => {
        this.body.blow = 0; this.body.full = 0;
        const hero = this.randomHero(), { L } = this.game.field(); // L: направление вдоль линии команд
        for (const step of [-1.5, -.5, .5, 1.5]) { const d = step * 62 + this.spread(14); this.throwAt(hero, d * L.x, d * L.y) }
      }
    }
  };

  onSnowballNear() { return this.state == 'suck' }
}

/* Уровень 3. Идёт через всё поле к своей горе. По дороге спрашивает «But why?», и боец задумывается.
   Не выбили, пока шёл: скрылся в лесу */
class Penguin extends Boss {
  static LEGS = 13;  // за сколько переходов от края к краю доберётся до леса
  static THINK = 2.4; // сколько секунд боец думает над вопросом
  leg = 0;
  states = {
    walk: { seconds: 5, next: 'ask' },
    ask: { // остановился и смотрит: успей попасть, и вопрос сорвётся
      seconds: 1.5, next: 'walk',
      enter: () => {
        this.fighter = this.randomHero();
        this.body.wait = 1.6;
        this.say('act'); this.sound('b1');
        if (this.fighter) this.game.pop(this.fighter.x, this.fighter.y - 74, '?');
      },
      exit: () => { if (!this.interrupted) this.makeThink(this.fighter); this.interrupted = false }
    }
  };

  onStun() {
    if (this.state != 'ask') return;
    this.interrupted = true;
    this.go('walk');
  }

  makeThink(hero) {
    if (!hero || hero.hp <= 0 || hero.inv > 0) return;
    Object.assign(hero, { stun: Penguin.THINK, charge: 0, thinks: Penguin.THINK });
    this.game.say(hero, nextLine(LINES.penguin, 'think'), true);
  }

  // змейкой от края к краю, каждый раз чуть дальше от нас
  choosePlace() {
    const { body, spot } = this;
    const moved = this.from ? Math.hypot(body.x - this.from.x, body.y - this.from.y) : 99;
    const arrived = !spot || Math.hypot(body.x - body.tx, body.y - body.ty) < 5;
    this.from = { x: body.x, y: body.y };
    if (!arrived && moved > 12) return spot; // бросил снежок по дороге: идёт туда же. Упёрся в стенку: сворачивает
    if (++this.leg > Penguin.LEGS) { this.leave(); return spot }
    if (this.leg == Penguin.LEGS - 1) this.say('last');
    return this.spot = { a: this.leg % 2 ? .75 : -.75, b: .1 + this.leg / Penguin.LEGS };
  }

  leave() { this.game.walkAway(this.body) }
}

/* Уровень 4. Кричит и рывком меняет место. Кидает сразу по два снежка: shots в CFG */
class SixSeven extends Boss {
  states = {
    walk: { seconds: 5.5, next: 'dash' },
    dash: {
      seconds: 1.2, next: 'walk',
      enter: () => { this.say('act'); this.game.newPlace(this.body); this.body.wait = 0; this.body.dash = true },
      exit: () => { this.body.dash = false }
    }
  };
}

/* Уровень 5. Бежит к ёлке и роняет её на случайного нашего */
class Cat extends Boss {
  states = {
    walk: { seconds: 5, next: 'toTree' },
    toTree: {
      seconds: 7, next: 'push', // не дошёл за семь секунд: толкает издалека
      tick: () => {
        const tree = this.game.G.xmas;
        if (tree.t != null) { this.left = 7; return } // ёлка ещё лежит или встаёт
        const spot = this.game.at(tree.a + 16, tree.b + 34);
        Object.assign(this.body, { tx: spot.x, ty: spot.y, wait: 0, hurry: true });
        if (Math.hypot(this.body.x - spot.x, this.body.y - spot.y) < 16) this.left = 0;
      },
      exit: () => { this.body.hurry = false }
    },
    push: {
      seconds: 1.2, next: 'walk',
      enter: () => { this.say('act'); this.body.wait = 1.6; this.dropTree(this.randomHero()) },
      tick: () => { this.body.paw = this.left },
      exit: () => { this.body.paw = 0 }
    }
  };

  dropTree(hero) {
    if (!hero) return;
    const { G, treeHeight } = this.game, tree = G.xmas, dx = hero.x - tree.x, dy = hero.y - tree.y, d = Math.hypot(dx, dy) || 1;
    Object.assign(tree, { vx: dx / d * treeHeight, vy: dy / d * treeHeight, t: 0, hit: 0 }); // дальше падает сама, xmasStep в game.js
  }
}

/* Уровень 6. Просят ID, а он орёт своё имя. Первый крик безобидный, это предупреждение.
   Переспросят, и он орёт ещё громче: кто не за стенкой, у того кружится голова */
class Sausage extends Boss {
  states = {
    walk: { seconds: 5, next: 'askId' },
    askId: { seconds: 1.1, next: 'name', enter: () => { this.fighter = this.randomHero(); this.fighterSays('ask') } },
    name: {
      seconds: 1.2, next: 'who',
      enter: () => { this.say('act'); this.sound('toss') },
      tick: () => { this.body.yell = Math.min(.7, this.left); this.body.soft = true },
      exit: () => { this.body.yell = 0; this.body.soft = false }
    },
    who: { // раздувается, набирая воздух: время спрятаться
      seconds: 1.1, next: 'louder',
      enter: () => this.fighterSays('who'),
      tick: () => { this.body.yell = .75 + this.left * .75 }
    },
    louder: {
      seconds: .7, next: 'walk',
      enter: () => {
        this.say('act'); this.sound('toss'); this.game.shake(.3); this.game.buzz('medium');
        for (const h of this.heroes()) if (!(h.inv > 0) && !this.game.shelter(h)) Object.assign(h, { stun: this.game.CFG.dizzy, inv: .6, charge: 0, ouch: .4 });
      },
      tick: () => { this.body.yell = this.left },
      exit: () => { this.body.yell = 0 }
    }
  };

  fighterSays(when) {
    const hero = this.fighter?.hp > 0 ? this.fighter : this.randomHero();
    if (hero) this.game.say(hero, nextLine(LINES.kolb, when), true);
  }
}

/* Уровень 7. Паника: носится туда-сюда и швыряет всё подряд. Потом до него доходит, и он застывает: вот тут его и бей.
   Чем меньше жизней, тем громче паника */
class Baboon extends Boss {
  static DASH = .5; // секунд на одну перебежку
  states = {
    walk: { seconds: 3, next: 'panic' },
    panic: {
      seconds: 2.8, next: 'freeze',
      enter: () => { this.say('burst'); this.game.buzz('medium'); this.run = 0; this.shots = this.left; this.pace = 2.8 / (5 + this.body.max - this.body.hp) },
      tick: () => {
        this.busy(); this.body.act = this.left;
        if (this.run <= 0) { // новая перебежка
          const { A, B, EB } = this.game.field(), me = this.body;
          this.from = { x: me.x, y: me.y }; this.side = -(this.side || (Math.random() < .5 ? -1 : 1));
          this.to = this.game.at(this.side * A * this.game.R(.35, .9), this.game.R(EB + 14, B - 24)); this.run = 1;
        }
        this.run = Math.max(0, this.run - this.dt / Baboon.DASH);
        this.slide(this.from, this.to, 1 - this.run); this.body.fly = Math.abs(Math.sin(this.run * Math.PI * 2)) * 7;
        if (this.left <= this.shots) { this.shots -= this.pace; this.throwAt(this.randomHero(), this.spread(56), this.spread(38)) }
      },
      exit: () => { this.body.act = this.body.fly = 0 }
    },
    freeze: { // дошло: стоит столбом
      seconds: 2.8, next: 'walk',
      enter: () => this.say('freeze'),
      tick: () => { this.busy(); this.body.shock = this.left },
      exit: () => { this.body.shock = 0 }
    }
  };

  update(dt) { this.dt = dt; super.update(dt) }
  onStun() { this.body.fly = 0; if (this.state == 'panic') this.run = 0 }
}

/* Уровень 8. Кидает валенки: один валенок сносит блок стенки с одного раза */
class Granny extends Boss {
  states = {
    walk: { seconds: 5, next: 'boots' },
    boots: {
      seconds: 1.1, next: 'walk',
      enter: () => { this.say('act'); this.body.wait = 1.2 },
      tick: () => { this.body.act = this.left },
      exit: () => {
        this.body.act = 0;
        const { G, any } = this.game, walls = G.walls.filter(w => !w.team && w.col.some(h => h > 0));
        for (let i = 0; i < 3; i++) { // два валенка летят в стенки, третий в бойца
          const target = walls.length && i < 2 ? any(walls) : this.randomHero();
          if (!target) continue;
          this.throwAt(target, this.spread(16), this.spread(6));
          G.balls.at(-1).boot = true;
        }
      }
    }
  };
}

/* Уровень 9. Облетает на личном вертолёте наших бойцов, одного за другим, и над каждым роняет снежок.
   Снежок падает полсекунды: успел отбежать, пока вертолёт подлетает, значит цел. В полёте его не достать */
class MomsFriendSon extends Boss {
  states = {
    walk: { seconds: 6, next: 'flight' },
    flight: {
      seconds: 3.4, next: 'walk',
      enter: () => {
        this.say('act'); this.sound('toss');
        const { game, body } = this, { A, B } = game.field(), side = Math.random() < .5 ? -1 : 1, start = { x: body.x, y: body.y };
        this.targets = this.heroes().sort((p, q) => (game.inv(p.x, p.y).a - game.inv(q.x, q.y).a) * side); // облетает с одного края к другому
        const row = this.targets.map(h => ({ x: h.x, y: h.y }));
        this.path = this.curve([start, game.at(-A * side, -B * .3), ...row, game.at(A * side, -B * .3), start]);
        this.drop = 0;
      },
      tick: () => {
        const k = 1 - Math.max(0, this.left) / 3.4, me = this.body, { inv } = this.game;
        const i = Math.min(this.path.length - 1.001, k * (this.path.length - 1)), n = Math.floor(i), p = this.path[n], q = this.path[n + 1];
        me.x = p.x + (q.x - p.x) * (i - n); me.y = p.y + (q.y - p.y) * (i - n);
        me.fly = Math.min(1, k * 6, (1 - k) * 6) * 34; me.act = 1; me.inv = 1; me.wait = .2; me.wind = 0;
        const target = this.targets.find(h => h.hp > 0 && Math.hypot(h.x - me.x, h.y - me.y) < 34);
        if (target) { // над бойцом: снежок точно в него
          this.targets.splice(this.targets.indexOf(target), 1);
          this.release(target.x + this.spread(7), target.y + this.spread(5));
          this.drop = k + .1;
        } else if (inv(me.x, me.y).b < -20 && k > this.drop) { // между бойцами сыплет куда попало
          this.drop = k + .1;
          this.release(me.x + this.spread(34), me.y + this.spread(20));
        }
      },
      exit: () => { this.body.fly = this.body.act = this.body.inv = 0 }
    }
  };

  release(x, y) { this.game.toss(this.body, x, y); this.game.G.balls.at(-1).dur = .5 }

  // плавная линия через все точки, шаги одинаковой длины: летит ровно, без рывков
  curve(dots) {
    const get = i => dots[Math.max(0, Math.min(dots.length - 1, i))], fine = [];
    for (let i = 0; i < dots.length - 1; i++) for (let j = 0; j < 20; j++) {
      const t = j / 20, [o, p, q, r] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      const mix = c => .5 * (2 * p[c] + (q[c] - o[c]) * t + (2 * o[c] - 5 * p[c] + 4 * q[c] - r[c]) * t * t + (3 * p[c] - o[c] - 3 * q[c] + r[c]) * t * t * t);
      fine.push({ x: mix('x'), y: mix('y') });
    }
    fine.push(dots.at(-1));
    const long = [0];
    for (let i = 1; i < fine.length; i++) long.push(long[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
    const out = [];
    for (let s = 0, i = 1; s <= 60; s++) {
      const need = long.at(-1) * s / 60;
      while (i < fine.length - 1 && long[i] < need) i++;
      const t = (need - long[i - 1]) / (long[i] - long[i - 1] || 1), p = fine[i - 1], q = fine[i];
      out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    }
    return out;
  }
}

/* Уровень 10. Скажет цитату, наберёт воздуха и завоет: метель сносит наши снежки, а его летят ровно.
   Попал, пока набирает воздух: воя не будет */
class Wolf extends Boss {
  static GALE = 80;  // сила ветра на вое. Обычная метель 34
  states = {
    walk: { seconds: 5.5, next: 'breathe' },
    breathe: {
      seconds: 1.2, next: 'howl',
      enter: () => { this.say('act'); this.body.wait = 1.3 }
    },
    howl: {
      seconds: 3.4, next: 'walk',
      enter: () => {
        this.sound('toss'); this.game.shake(.15);
        this.body.wait = 1.6;
        this.game.G.howl = Wolf.GALE * (Math.random() < .5 ? -1 : 1);
      },
      tick: () => { this.body.act = this.left > 1.8 ? 1 : 0 }, // воет, потом ходит, а метель ещё метёт
      exit: () => { this.game.G.howl = 0; this.body.act = 0 }
    }
  };

  onStun() { if (this.state != 'walk') this.go('walk') }
}

/* Уровень 11. Лежит на диване и лениво отмахивается тапком. Попали: злится и едет на диване прямо на бойца.
   Чужие и свои стенки по дороге теряют по блоку, наша стенка диван останавливает. Попал, пока он разгоняется: никуда не поедет */
class Skuf extends Boss {
  static RIDE = 1.1;
  states = {
    walk: { seconds: 5, next: 'lazy' },
    lazy: {
      seconds: 2.2, next: 'walk',
      enter: () => { if (this.angry) { this.go('rev'); return } this.say('throw'); this.body.wait = 2 },
      tick: () => { this.body.swat = this.left },
      exit: () => { this.body.swat = 0; this.angry = !this.angry } // спокойно отлежался: в следующий раз всё равно поедет
    },
    rev: { // раскраснелся, диван трясётся, место наезда видно
      seconds: 1.3, next: 'ride',
      enter: () => {
        const prey = this.randomHero();
        this.angry = false;
        if (!prey) { this.go('walk'); return }
        const { inv, at } = this.game, p = inv(prey.x, prey.y);
        this.say('act'); this.body.mark = { x: prey.x, y: prey.y };
        this.home = { x: this.body.x, y: this.body.y }; this.end = at(p.a, p.b - 6);
      },
      tick: () => { this.busy(); this.body.act = this.left }
    },
    ride: {
      seconds: Skuf.RIDE, next: 'back',
      enter: () => { this.sound('toss'); this.hitWalls = new Set(); this.crashed = false },
      tick: () => {
        const { inv, G } = this.game, before = inv(this.body.x, this.body.y).b, k = 1 - Math.max(0, this.left) / Skuf.RIDE;
        this.busy(); this.body.act = 1;
        this.slide(this.home, this.end, k * k); // разгоняется
        const me = inv(this.body.x, this.body.y);
        for (const wall of G.walls) {
          const c = inv(wall.x, wall.y), i = Math.floor((me.a - c.a + wall.w / 2) / wall.w * wall.n), front = wall.team ? 0 : 16;
          if (this.hitWalls.has(wall) || !(wall.col[i] > 0) || before - front < c.b || me.b - front > c.b) continue;
          this.hitWalls.add(wall); this.game.crush(wall, i);
          if (!wall.team) { this.crash(); return }
        }
        for (const h of this.heroes()) if (Math.hypot(h.x - this.body.x, h.y - this.body.y) < 30) this.daze(h);
      },
      exit: () => { this.body.act = 0; this.body.mark = null; this.game.shake(.25); this.game.buzz('heavy'); this.sound('crash') }
    },
    back: { // отползает не спеша: удобно бить
      seconds: 2, next: 'walk',
      enter: () => { this.from = { x: this.body.x, y: this.body.y } },
      tick: () => { this.busy(); this.slide(this.from, this.home, 1 - Math.max(0, this.left) / 2) }
    }
  };

  crash() { this.left = 0; this.body.ouch = .5 }
  onSnowballNear() { return this.state == 'lazy' } // тапок
  onSnowballHit() { if (this.state == 'walk') this.angry = true; return false }
  onStun() {
    if (this.state != 'rev') return;
    this.body.act = 0; this.body.mark = null; this.go('walk');
  }
}

/* Уровень 12, финал. Осадная башня: сам не прыгает, стоит и швыряет глыбы залпом и ещё одну вдогонку. Гора мышц: снежок в грудь ему только в рост, он отвечает «Да».
   Больно в голову (бросай чуть дальше него), а когда позирует с закрытыми глазами, то куда угодно */
class GigaSnowman extends Boss {
  static SMALL = 1.25; static HUGE = 1.9;
  states = {
    walk: { seconds: 2.6, next: 'flex' },
    flex: {
      seconds: 2.2, next: 'prowl',
      enter: () => this.say('flex'),
      tick: () => { this.busy(); this.body.flex = this.left },
      exit: () => { this.body.flex = 0 }
    },
    prowl: { seconds: 2, next: 'lift' },
    lift: { // поднял глыбу над головой. Попал в голову: выронил
      seconds: 1.1, next: 'rest',
      enter: () => this.say('throw'),
      tick: () => { this.busy(); this.body.act = this.left; if (this.left <= 0) this.hurl() },
      exit: () => { this.body.act = 0 }
    },
    rest: { seconds: 1.3, next: 'again' },
    again: { // и ещё одну вдогонку
      seconds: 1.1, next: 'stalk',
      tick: () => { this.busy(); this.body.act = this.left; if (this.left <= 0) this.hurl(1) },
      exit: () => { this.body.act = 0 }
    },
    stalk: { seconds: 2.4, next: 'walk' }
  };

  // на половине жизней злится: всё делает быстрее
  go(name) {
    super.go(name);
    if (this.state == name && this.body.hp <= this.body.max / 2) this.left *= .7;
  }
  // чем больше вырос, тем больше глыб
  hurl(limit = 9) {
    if (!this.heroes().length) return; // все уже лежат
    const count = Math.min(limit, 2 + Math.floor((this.body.size - GigaSnowman.SMALL) / .3));
    for (let i = 0; i < count; i++) {
      this.throwAt(this.randomHero(), this.spread(i ? 60 : 14), this.spread(i ? 40 : 10));
      Object.assign(this.game.G.balls.at(-1), { r: 14, big: 1 }); // глыба сносит целый блок
    }
    this.game.shake(.15);
  }
  onSnowballHit(ball) {
    const { body } = this, head = ball.z > 23 * body.size * this.game.depth(body.y);
    if (head || body.flex > 0) return false;
    if (ball.gun) return true;
    body.size = Math.min(GigaSnowman.HUGE, body.size + .09);
    this.say('act'); this.sound('land');
    return true;
  }
  onDamage() { this.body.size = Math.max(GigaSnowman.SMALL, this.body.size - .22) }
  onStun() {
    if (this.state == 'lift' || this.state == 'again') this.go('stalk');
  }
}

/* Дед Мороз. Уже отметил. Поднимает мешок над головой и вытряхивает: по двору катятся подарки, красные взрываются, в зелёных монеты.
   Попал, пока мешок над головой: подарки не выкатятся */
class DedMoroz extends Boss {
  states = {
    walk: { seconds: 3.4, next: 'lift' },
    lift: {
      seconds: 1.1, next: 'spill',
      enter: () => { this.say('act'); this.sound('toss') },
      tick: () => { this.busy(); this.body.act = this.left },
      exit: () => { this.body.act = 0 }
    },
    spill: {
      seconds: 1.2, next: 'walk',
      enter: () => {
        const angry = this.body.hp <= this.body.max / 2;
        this.bag = (angry ? [1, 0, 1, 1, 0, 1] : [1, 0, 1, 0, 1]);
      },
      tick: () => {
        this.busy(); this.body.act = 1;
        while (this.bag.length && this.left < 1.1 - (this.sent || 0) * .2) { this.sent = (this.sent || 0) + 1; this.roll(this.bag.shift()) }
      },
      exit: () => { this.body.act = 0; this.sent = 0 }
    }
  };
  // красный катится к бойцу, зелёный куда придётся
  roll(bomb) {
    const { body, game } = this, { A } = game.field(), hero = this.randomHero(); if (!hero) return;
    const to = bomb ? { x: hero.x + this.spread(26), y: hero.y } : game.at(this.spread(A * .9), -70), d = Math.hypot(to.x - body.x, to.y - body.y) || 1;
    game.gift({ x: body.x, y: body.y + 4, dx: (to.x - body.x) / d, dy: (to.y - body.y) / d, v: bomb ? 105 : 80, t: 0, hop: 0, bomb });
    this.sound('land');
  }
  onStun() { if (this.state == 'lift') this.go('walk') }
}

const BOSS_CLASS = { moroz: DedMoroz, bigfan: BigFan, sucker: Vacuum, penguin: Penguin, six: SixSeven, cat: Cat, kolb: Sausage, babun: Baboon, granny: Granny, son: MomsFriendSon, wolf: Wolf, skuf: Skuf, chad: GigaSnowman };
