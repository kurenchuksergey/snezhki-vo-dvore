/* Боссы. Один босс: один класс, внутри его состояния в том порядке, в каком они сменяются.

   Состояние:
     seconds  сколько длится
     next     что дальше
     enter()  один раз при входе
     tick()   каждый кадр
     exit()   один раз при выходе

   Пока босс оглушён, время его состояния стоит. Ходит и кидает снежки босс как обычный враг, это общий код в ai.js.
   Поля this.body (blow, yell, snap, paw, act, full) читает рисовалка в game.js: по ним видно, что босс сейчас делает. */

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

  // чем пользуются приёмы
  say(when) { this.game.talk(this.body, when, true) }
  sound(name) { this.game.Sound.play(name) }
  heroes() { return this.game.alive(this.game.G.heroes) }
  randomHero() { return this.game.any(this.heroes()) }
  throwAt(hero, dx = 0, dy = 0) { if (hero) this.game.toss(this.body, hero.x + dx, hero.y + dy) }
  spread(n) { return this.game.R(-n, n) }
}

/* Уровень 2. Дует пропеллером и сдувает снежки обратно в нас */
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

/* Уровень 4. Втягивает снежки и чью-то шапку, потом выплёвывает всё веером */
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

/* Уровень 6. Ходит от края к краю и никого не замечает. Приёма нет, только философия */
class Penguin extends Boss {
  side = -1;
  states = {
    walk: { seconds: 7, next: 'walk', exit: () => this.say('act') }
  };

  choosePlace() {
    this.side = -this.side;
    return this.side > 0 ? { a: .8, b: .75 } : { a: -.8, b: .3 }; // a: -1..1 вдоль линии, b: 0..1 вглубь
  }
}

/* Уровень 8. Кричит и рывком меняет место. Кидает сразу по два снежка: shots в CFG */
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

/* Уровень 10. Бежит к ёлке и роняет её на случайного нашего */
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

/* Уровень 11. Спрашивает, как его зовут, и орёт ответ. Кто не за стенкой, у того кружится голова */
class Sausage extends Boss {
  states = {
    walk: { seconds: 5.4, next: 'ask' },
    ask: { // набирает воздух: есть время спрятаться
      seconds: .9, next: 'shout',
      enter: () => this.say('ask'),
      tick: () => { this.body.yell = .7 + this.left }
    },
    shout: {
      seconds: .7, next: 'walk',
      enter: () => {
        this.say('act'); this.sound('toss'); this.game.shake(.3); this.game.buzz('medium');
        for (const h of this.heroes()) if (!(h.inv > 0) && !this.game.shelter(h)) Object.assign(h, { stun: this.game.CFG.dizzy, inv: .6, charge: 0, ouch: .4 });
      },
      tick: () => { this.body.yell = this.left },
      exit: () => { this.body.yell = 0 }
    }
  };
}

/* Уровень 12. Открывает рот, ловит снежки и плюёт обратно. Поймал три: объелся, можно бить */
class Nutcracker extends Boss {
  states = {
    walk: { seconds: 5.4, next: 'mouth' },
    mouth: {
      seconds: 2.6, next: 'walk',
      enter: () => { this.eaten = 0; this.say('act') },
      tick: () => { this.body.snap = this.left },
      exit: () => { this.body.snap = this.body.act = 0 }
    }
  };

  onSnowballNear() {
    if (this.state != 'mouth') return false;
    this.body.act = 1;
    this.throwAt(this.randomHero(), this.spread(52), this.spread(40));
    if (++this.eaten == 3) { this.go('walk'); this.say('full') }
    return true;
  }
  onStun() { if (this.state == 'mouth') this.go('walk') }
}

const BOSS_CLASS = { bigfan: BigFan, sucker: Vacuum, penguin: Penguin, six: SixSeven, cat: Cat, kolb: Sausage, nut: Nutcracker };
