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

/* Уровень 7. Он в ахере. Зависает с одним и тем же лицом: снежки не ранят, а копятся. Отвис: возвращает всё разом.
   Не кидал, пока завис, вернёт всего два. Потом прыгает к бойцу и срывает шапку. Попал на замахе: не сорвёт.
   Боец за стенкой: достанется стенке */
class Baboon extends Boss {
  static LEAP = .7; static MOST = 7;
  states = {
    walk: { seconds: 3.4, next: 'freeze' },
    freeze: { // завис: не верит, что это происходит
      seconds: 2.4, next: 'burst',
      enter: () => { this.kept = 0; this.say('freeze') },
      tick: () => { this.busy(); this.body.shock = this.left },
      exit: () => { this.body.shock = 0 }
    },
    burst: {
      seconds: 1.4, next: 'prowl',
      enter: () => { this.say('burst'); this.shots = Math.min(Baboon.MOST, 2 + Math.floor(this.kept)); this.game.shake(.2); this.game.buzz('medium') },
      tick: () => {
        this.busy(); this.body.act = this.left;
        const due = Math.ceil(Math.max(0, this.left - .2) / 1.2 * this.shots);
        while (this.shots > due) { this.shots--; this.throwAt(this.randomHero(), this.spread(44), this.spread(30)) }
      },
      exit: () => { this.body.act = 0 }
    },
    prowl: { seconds: 3, next: 'leap' },
    leap: {
      seconds: Baboon.LEAP, next: 'raise',
      enter: () => {
        const { inv, at } = this.game, me = this.body;
        this.prey = this.randomHero();
        if (!this.prey) { this.go('walk'); return }
        const p = inv(this.prey.x, this.prey.y), cover = this.wallBefore(this.prey);
        this.home = { x: me.x, y: me.y };
        this.spot = at(p.a, (cover ? cover.b : p.b) + 24);
        me.mark = this.spot; this.sound('toss');
      },
      tick: () => this.jump(this.home, this.spot)
    },
    raise: { // лапа над головой: последний шанс его сбить
      seconds: 1, next: 'grab',
      enter: () => { this.land(); this.say('act') },
      tick: () => { this.busy(); this.body.act = this.left },
      exit: () => { this.body.act = 0; this.body.mark = null }
    },
    grab: {
      seconds: .45, next: 'back',
      enter: () => {
        const { game, prey } = this, cover = this.wallBefore(prey);
        this.body.strike = 1; game.shake(.2); game.buzz('medium');
        game.pop(this.body.x, this.body.y - 78, 'ХВАТЬ!');
        if (cover) game.crush(cover.wall, cover.i); else { this.sound('crash'); this.daze(prey) }
      },
      tick: () => this.busy(),
      exit: () => { this.body.strike = 0 }
    },
    back: {
      seconds: Baboon.LEAP, next: 'walk',
      enter: () => { this.from = { x: this.body.x, y: this.body.y } },
      tick: () => this.jump(this.from, this.home),
      exit: () => this.land()
    }
  };

  jump(from, to) { // в полёте не достать
    const k = 1 - Math.max(0, this.left) / Baboon.LEAP;
    this.slide(from, to, k); this.busy();
    this.body.fly = Math.sin(k * Math.PI) * 46; this.body.inv = 1;
  }
  land() { this.body.fly = this.body.inv = 0 }

  onSnowballHit(ball) {
    if (this.state != 'freeze') return false;
    this.kept += ball.gun ? .25 : 1; this.body.ouch = 0;
    this.say('freeze'); this.sound('land');
    return true;
  }
  onStun() { if (this.state == 'raise') this.go('back') }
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

/* Уровень 9. Летит на личном вертолёте над нашей половиной и сыплет снежки. В полёте не достать */
class MomsFriendSon extends Boss {
  states = {
    walk: { seconds: 6, next: 'flight' },
    flight: {
      seconds: 3.4, next: 'walk',
      enter: () => {
        this.say('act'); this.sound('toss');
        const { A, B } = this.game.field(), side = Math.random() < .5 ? -1 : 1, me = this.body;
        this.path = [{ x: me.x, y: me.y }, this.game.at(-1.3 * A * side, -B * 1.05), this.game.at(1.3 * A * side, -B * 1.05), { x: me.x, y: me.y }]; // петля над нами и обратно
        this.drop = 0;
      },
      tick: () => {
        const k = 1 - Math.max(0, this.left) / 3.4, j = 1 - k, [p, q, r, s] = this.path, me = this.body;
        const mix = c => j * j * j * p[c] + 3 * j * j * k * q[c] + 3 * j * k * k * r[c] + k * k * k * s[c];
        me.x = mix('x'); me.y = mix('y');
        me.fly = Math.min(1, k * 6, j * 6) * 34; me.act = 1; me.inv = 1; me.wait = .2; me.wind = 0;
        if (this.game.inv(me.x, me.y).b < -20 && k > this.drop) { // над нашей половиной роняет снежок под себя
          this.drop = k + .075;
          this.game.toss(me, me.x + this.spread(14), me.y + this.spread(10));
        }
      },
      exit: () => { this.body.fly = this.body.act = this.body.inv = 0 }
    }
  };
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

/* Уровень 12, финал. Гора мышц: снежок в грудь ему только в рост, он отвечает «Да».
   Больно в голову (бросай чуть дальше него), а когда позирует с закрытыми глазами, то куда угодно */
class GigaSnowman extends Boss {
  static SMALL = 1.25; static HUGE = 1.9; static LEAP = .8;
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
      seconds: 1.1, next: 'stalk',
      enter: () => this.say('throw'),
      tick: () => { this.busy(); this.body.act = this.left; if (this.left <= 0) this.hurl() },
      exit: () => { this.body.act = 0 }
    },
    stalk: { seconds: 2, next: 'aim' },
    aim: { // присмотрел место: видно, куда прыгнет
      seconds: .9, next: 'leap',
      enter: () => {
        const prey = this.randomHero(), { inv, at } = this.game;
        if (!prey) { this.go('walk'); return }
        const p = inv(prey.x, prey.y), cover = this.wallBefore(prey);
        this.home = { x: this.body.x, y: this.body.y };
        this.spot = this.body.mark = at(p.a, (cover ? cover.b : p.b) + 30);
      },
      tick: () => { this.busy(); this.body.act = this.left }
    },
    leap: { seconds: GigaSnowman.LEAP, next: 'slam', enter: () => this.sound('toss'), tick: () => this.jump(this.home, this.spot) },
    slam: { // бухнулся и застрял по пояс: бей куда угодно
      seconds: 1.5, next: 'back',
      enter: () => { this.land(); this.quake() },
      tick: () => { this.busy(); this.body.flex = this.left },
      exit: () => { this.body.flex = 0 }
    },
    back: { seconds: GigaSnowman.LEAP, next: 'walk', tick: () => this.jump(this.spot, this.home), exit: () => this.land() }
  };

  // на половине жизней злится: всё делает быстрее
  go(name) {
    super.go(name);
    if (this.state == name && this.body.hp <= this.body.max / 2 && !['leap', 'back'].includes(name)) this.left *= .7;
  }
  jump(from, to) {
    const k = 1 - Math.max(0, this.left) / GigaSnowman.LEAP;
    this.slide(from, to, k); this.busy(); this.body.act = 0;
    this.body.fly = Math.sin(k * Math.PI) * 70; this.body.inv = 1;
  }
  land() { this.body.fly = this.body.inv = 0; this.body.mark = null }
  // волна от удара: кто рядом и не за стенкой, у того кружится голова, стенка теряет блок
  quake() {
    const { game, body } = this, hit = new Set();
    game.shake(.4); game.buzz('heavy'); this.sound('crash');
    for (let i = 0; i < 16; i++) game.chunk(body.x + this.spread(40), body.y + this.spread(12), 4 + i * 2);
    for (const h of this.heroes()) {
      if (Math.hypot(h.x - body.x, h.y - body.y) > 78) continue;
      const cover = this.wallBefore(h);
      if (!cover) this.daze(h); else if (!hit.has(cover.wall)) { hit.add(cover.wall); game.crush(cover.wall, cover.i) }
    }
  }

  // чем больше вырос, тем больше глыб
  hurl() {
    if (!this.heroes().length) return; // все уже лежат
    const count = 2 + Math.floor((this.body.size - GigaSnowman.SMALL) / .3);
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
    if (this.state == 'lift') this.go('stalk');
    if (this.state == 'aim') { this.body.act = 0; this.body.mark = null; this.go('walk') }
  }
}

const BOSS_CLASS = { bigfan: BigFan, sucker: Vacuum, penguin: Penguin, six: SixSeven, cat: Cat, kolb: Sausage, babun: Baboon, granny: Granny, son: MomsFriendSon, wolf: Wolf, skuf: Skuf, chad: GigaSnowman };
