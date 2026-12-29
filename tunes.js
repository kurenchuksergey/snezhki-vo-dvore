/* Мелодии уровней: первая для первого, вторая для второго и так далее. В лобби играет первая. Все общественное достояние, кроме трёх своих: колбасная, грустный пингвин и лезгинка сочинены для этой игры.
   Нота: E5 (ми второй октавы), F#4 (диез), B&4 (бемоль), R (пауза). После двоеточия длительность в четвертях, без него 1.
   beat: сколько четвертей в такте, up: затакт, chords: аккорд на каждый такт, tap: чем отбивать ритм.
   lead: чем играть голос ('organ' орган, без него шкатулка) */
const TUNES = [
  { name: 'Jingle Bells', by: 'Дж. Пирпонт, 1857', level: 'Первый снег', why: 'Самая узнаваемая, с неё и начинаем', bpm: 112, beat: 4, tap: 'bells',
    notes: `B4 B4 B4:2  B4 B4 B4:2  B4 D5 G4:1.5 A4:.5  B4:4  C5 C5 C5:1.5 C5:.5  C5 B4 B4 B4:.5 B4:.5  B4 A4 A4 B4  A4:2 D5:2
            B4 B4 B4:2  B4 B4 B4:2  B4 D5 G4:1.5 A4:.5  B4:4  C5 C5 C5:1.5 C5:.5  C5 B4 B4 B4:.5 B4:.5  D5 D5 C5 A4  G4:4
            D4 B4 A4 G4  D4:3 D4:.5 D4:.5  D4 B4 A4 G4  E4:4  E4 C5 B4 A4  F#4:4  D5 D5 C5 A4  B4:4
            D4 B4 A4 G4  D4:4  D4 B4 A4 G4  E4:3 E4  E4 C5 B4 A4  D5 D5 D5 D5  E5 D5 C5 A4  G4:2 D5:2`,
    chords: 'G G G G C G A D G G G G C G D G G G G C C D D G G G G C C D D G' },

  { name: 'Колбасная', by: 'сочинена для игры', level: 'Двор у дома', why: 'Бодрая бочка и бас, под неё Батон и орёт', bpm: 134, beat: 4, tap: 'disco', volume: .75,
    notes: `A3:.5 A3 C4:.5 D4 C4  A3:.5 A3 C4:.5 D4 E4  F4:.5 F4 E4:.5 D4 C4  B3:.5 B3 D4:.5 C4 B3
            E4:.5 A4:.5 R:.5 A4:.5 C5:.5 B4:.5 A4  E4:.5 A4:.5 R:.5 A4:.5 D5:.5 C5:.5 B4  F4:.5 A4:.5 C5:.5 A4:.5 E5:.5 D5:.5 C5  B4:.5 G#4:.5 E4:.5 G#4:.5 B4:2
            A3:.5 A3 C4:.5 D4 C4  A3:.5 A3 C4:.5 D4 E4  F4:.5 F4 G4:.5 F4 E4  E4:.5 E4 D4:.5 C4 A3
            C5:.5 C5:.5 E5 C5:.5 C5:.5 A4  D5:.5 D5:.5 F5 D5:.5 D5:.5 B4  E5:.5 D5:.5 C5:.5 B4:.5 C5:.5 B4:.5 G#4  A4:.5 E4:.5 G#4:.5 A4:1.5 R`,
    chords: 'Am Am F E Am Am F E Am Am F Am Am Dm E Am' },

  { name: 'Грустный пингвин', by: 'сочинена для игры', level: 'Парад снеговиков', why: 'Полный церковный орган в пустом соборе. Начинается с темы сцены с горой и лезет всё выше: он идёт, и его не остановить', bpm: 56, beat: 2, tap: '', lead: 'organ', volume: .27,
    notes: `C5 E&5  F5 E&5  C5 B&4  C5 D5  C5 E&5  G5 F5  E&5 D5  B4 C5
            G5:1.5 A&5:.5  C6 A&5  F5:1.5 A&5:.5  B5 D6  E&6:1.5 D6:.5  C6 A&5  G5 B5  C6:2
            E&6 D6:.5 C6:.5  C6 E&6  F6:1.5 E&6:.5  D6 B5  C6:.5 B5:.5 C6:.5 D6:.5  C6 A&5  G5:.5 A&5:.5 B5:.5 D6:.5  C6:2`,
    chords: 'Cm A& Fm G Cm A& Fm G Cm A& Fm G Cm A& G Cm Cm A& Fm G Cm Fm G Cm' },

  { name: 'Лезгинка для избушки', by: 'сочинена для игры', level: 'Каток', why: 'Завитушки, восточный лад, переклички с барабаном и сбивка в конце: избушке есть под что выделываться', bpm: 214, beat: 3, tap: 'drum', volume: .7,
    notes: `A4:.5 E5:.5 D#5:.25 E5:.25 C5:.5 B4:.5 A4:.5  B4:.25 C5:.25 B4:.5 G#4:.5 E4:1 E4:.5  A4:.5 E5:.5 D#5:.25 E5:.25 F5:.5 E5:.5 D5:.5  C5:.25 D5:.25 C5:.5 B4:.5 A4:1.5
            A5:.5 G#5:.25 A5:.25 F5:.5 E5:.5 D#5:.5 E5:.5  F5:.5 E5:.25 D5:.25 C5:.5 B4:.5 G#4:.5 B4:.5  A4 C5 E5  D5:.25 C5:.25 B4:.5 G#4:.5 A4:1.5
            E5:.5 E5:.5 F5:.5 G#5:1 F5:.5  E5:.5 F5:.25 E5:.25 D5:.5 E5:1.5  G#5:.5 A5:.25 G#5:.25 F5:.5 E5:.5 F5:.5 D5:.5  E5:1 B4:.5 E5:1.5
            B5:.5 A5:.25 G#5:.25 A5:.5 G#5:.5 F5:.5 G#5:.5  F5:.5 E5:.25 D5:.25 E5:.5 D5:.5 C5:.5 B4:.5  C5:.5 B4:.25 A4:.25 B4:.5 G#4:.5 A4:.5 B4:.5  E5:.5 R:.5 E5:.5 E5:1.5
            A5:.25 A5:.25 A5:.5 E5:.5 R:1.5  A4:.25 A4:.25 A4:.5 E4:.5 R:1.5  C6:.25 B5:.25 A5:.5 G#5:.5 A5:.5 E5:.5 C5:.5  D5:.25 E5:.25 F5:.5 D5:.5 B4:1.5
            A5 F5 D5  B5:.5 G#5:.5 E5:.5 D5:.5 B4:.5 G#4:.5  A4:.25 B4:.25 C5:.25 D5:.25 E5:.25 F#5:.25 G#5:.5 A5:.5 E5:.5  A5:.5 A5:.5 A5:.5 A4:1.5`,
    chords: 'Am E Am Am Dm E Am E E E Dm E E Dm E E Am Am Am Dm Dm E Am Am' },

  { name: 'О, ёлочка (O Tannenbaum)', by: 'немецкая народная, слова 1824', level: 'За гаражами', why: 'Песня про ёлку там, где Котость её роняет', bpm: 104, beat: 3, up: 1, tap: 'bells',
    notes: `C4  F4:.75 F4:.25 F4 G4  A4:.75 A4:.25 A4:1.5 A4:.5  G4:.5 A4:.5 B&4 E4  G4 F4 C4
            F4:.75 F4:.25 F4 G4  A4:.75 A4:.25 A4:1.5 A4:.5  G4:.5 A4:.5 B&4 E4  G4 F4 R:.5 C5:.5
            C5:.5 A4:.5 D5:1.5 C5:.5  C5:.5 B&4:.5 B&4:1.5 B&4:.5  B&4:.5 G4:.5 C5:1.5 B&4:.5  B&4:.5 A4:.5 A4 C4
            F4:.75 F4:.25 F4 G4  A4:.75 A4:.25 A4:1.5 A4:.5  G4:.5 A4:.5 B&4 E4  G4 F4`,
    chords: 'F F C F F F C F F B& C F F F C F' },

  { name: 'We Wish You a Merry Christmas', by: 'английская народная', level: 'Перекрёсток', why: 'Нарядная и суетливая, как перекрёсток под праздник', bpm: 150, beat: 3, up: 1, tap: 'bells',
    notes: `D4  G4 G4:.5 A4:.5 G4:.5 F#4:.5  E4 E4 E4  A4 A4:.5 B4:.5 A4:.5 G4:.5  F#4 D4 D4  B4 B4:.5 C5:.5 B4:.5 A4:.5  G4 E4 D4:.5 D4:.5  E4 A4 F#4  G4:2 D4
            G4 G4 G4  F#4:2 F#4  G4 F#4 E4  D4:2 A4  B4 A4 G4  D5 D4 D4:.5 D4:.5  E4 A4 F#4  G4:2`,
    chords: 'G C A D B Em D G G D A D G G D G' },

  { name: 'Тихая ночь', by: 'Ф. Грубер, 1818', level: 'Под фонарями', why: 'Первая ночная карта, поэтому спокойная', bpm: 104, beat: 3, tap: '',
    notes: `G4:1.5 A4:.5 G4  E4:3  G4:1.5 A4:.5 G4  E4:3  D5:2 D5  B4:3  C5:2 C5  G4:3
            A4:2 A4  C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4  E4:3  A4:2 A4  C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4  E4:3
            D5:2 D5  F5:1.5 D5:.5 B4  C5:3  E5:3  C5 G4 E4  G4:1.5 F4:.5 D4  C4:3  C4:3`,
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C' },

  { name: 'Чижик-пыжик', by: 'русская народная', level: 'Детская площадка', why: 'Детская и чуть вредная, как всё на площадке', bpm: 138, beat: 4, tap: 'bells',
    notes: `E5 C5 E5 C5  F5 E5 D5:2  G4 G4 G4 A4:.5 B4:.5  C5 C5 C5:2
            E5:.5 E5:.5 C5 E5:.5 E5:.5 C5  F5:.5 G5:.5 E5 D5:2  G4:.5 G4:.5 G4 G4 A4:.5 B4:.5  C5 E5 C5:2`,
    chords: 'C G G C C G G C' },

  { name: 'Лебединое озеро', by: 'П. Чайковский, 1876', level: 'Замёрзший пруд', why: 'Озеро, правда замёрзшее и с капибарами', bpm: 88, beat: 4, tap: '',
    notes: `F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5  F#5:1.5 D5:.5 F#5:1.5 D5:.5  F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5  B4:2.5 E5:.5 D5:.5 C#5:.5
            F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5  F#5:1.5 D5:.5 F#5:1.5 D5:.5  F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5  B4:4`,
    chords: 'Bm Bm Em Bm Bm Bm Em Bm' },

  { name: 'Щедрик', by: 'Н. Леонтович, 1916', level: 'Метель', why: 'Кружит и не отпускает, как метель', bpm: 168, beat: 3, tap: '',
    notes: `B&4 A4:.5 B&4:.5 G4  B&4 A4:.5 B&4:.5 G4  B&4 A4:.5 B&4:.5 G4  B&4 A4:.5 B&4:.5 G4
            D5 C5:.5 D5:.5 B&4  D5 C5:.5 D5:.5 B&4  D5 C5:.5 D5:.5 B&4  D5 C5:.5 D5:.5 B&4
            B&5 A5:.5 B&5:.5 G5  B&5 A5:.5 B&5:.5 G5  B&5 A5:.5 B&5:.5 G5  B&5 A5:.5 B&5:.5 G5
            B&4 A4:.5 B&4:.5 G4  B&4 A4:.5 B&4:.5 G4  B&4 A4:.5 B&4:.5 G4  G4:3`,
    chords: 'Gm F E& D Gm F E& D Gm F E& D Gm F E& Gm' },

  { name: 'Танец феи Драже', by: 'П. Чайковский, «Щелкунчик», 1892', level: 'Лабиринт', why: 'Хитрая и крадётся, как раз плутать', bpm: 76, beat: 2, tap: '',
    notes: `R:.5 G5:.25 E5:.25 G5:.5 F#5:.5  D#5:.5 E5:.5 D5:.25 D5:.25 D5:.5  C#5:.25 C#5:.25 C#5:.5 C5:.25 C5:.25 C5:.5  B4:.25 E5:.25 C5:.25 E5:.25 B4
            R:.5 G4:.25 E4:.25 G4:.5 F#4:.5  C5:.5 B4:.5 G5:.25 G5:.25 G5:.5  F#5:.25 F#5:.25 F#5:.5 E5:.25 E5:.25 E5:.5  D#5:.25 F#5:.25 E5:.25 F#5:.25 D#5`,
    chords: 'Em Em F# Em Em Em F# B' },

  { name: 'В пещере горного короля', by: 'Э. Григ, 1875', level: 'Снежная крепость', why: 'Крадётся и нарастает: финал', bpm: 132, beat: 4, tap: 'drum', volume: .85,
    notes: `B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4  F4:.5 C#4:.5 F4 E4:.5 C4:.5 E4  B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5  A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2
            F#4:.5 G#4:.5 A#4:.5 B4:.5 C#5:.5 A#4:.5 C#5  D5:.5 A#4:.5 D5 C#5:.5 A#4:.5 C#5  F#4:.5 G#4:.5 A#4:.5 B4:.5 C#5:.5 A#4:.5 C#5  D5:.5 A#4:.5 D5 C#5:2
            B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5  F5:.5 C#5:.5 F5 E5:.5 C5:.5 E5  B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:.5 B5:.5  A5:.5 F#5:.5 D5:.5 F#5:.5 B4:2`,
    chords: 'Bm Bm Bm D F# F# F# F# Bm Bm Bm Bm' }
];

/* Музыкальная шкатулка: звук музыки в игре. phrase() расписывает мелодию целиком и возвращает её длину в секундах */
const MusicBox = (() => {
  const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const semitone = s => LETTER[s[0]] + (s.includes('#') ? 1 : 0) - (s.includes('&') ? 1 : 0);
  const parse = text => text.trim().split(/\s+/).map(x => {
    const [n, len] = x.split(':');
    return { midi: n == 'R' ? null : semitone(n) + 12 * (+n.at(-1) + 1), beats: len ? +len : 1 };
  });

  // когда мелодию считают кусками, играем только ноты, которые начинаются внутри куска
  let part = null;
  const skip = t => part && (t < part[0] || t >= part[1]);

  // удар по язычку: обертоны с быстрым затуханием
  function pluck(ctx, out, midi, t, len, volume, soft) {
    if (skip(t)) return;
    const f = 440 * 2 ** ((midi - 69) / 12);
    for (const [k, a, d] of soft ? [[1, 1, .9], [2, .18, .4]] : [[1, 1, 1.1], [3, .22, .35], [5.4, .07, .12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), end = t + d + len * .25;
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, end);
      o.connect(g).connect(out); o.start(t); o.stop(end + .02);
    }
  }
  // орган: одна труба = одна волна с готовыми обертонами, поэтому сотни труб телефону по силам
  const STOPS = { full: [0, 1, .7, .42, .5, .12, .3, .05, .26, 0, .08, 0, .14], soft: [0, 1, .4, .12, .14], pedal: [0, 1, .55, .3, .2, .1, .08] }, waves = new WeakMap();
  function pipe(ctx, out, midi, t, len, volume, stop) {
    if (skip(t)) return;
    if (!waves.has(ctx)) waves.set(ctx, {});
    const bank = waves.get(ctx), wave = bank[stop] ||= ctx.createPeriodicWave(new Float32Array(STOPS[stop].length), new Float32Array(STOPS[stop]), { disableNormalization: true });
    const o = ctx.createOscillator(), g = ctx.createGain(), end = t + len, attack = Math.min(.06, len / 3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + attack); g.gain.setValueAtTime(volume, Math.max(t + attack, end - .04)); g.gain.linearRampToValueAtTime(0, end + .12);
    o.setPeriodicWave(wave); o.frequency.value = 440 * 2 ** ((midi - 69) / 12); o.detune.value = Math.random() * 8 - 4; // трубы чуть расстроены
    o.connect(g).connect(out); o.start(t); o.stop(end + .15);
  }
  // эхо пустого собора: затухающий шум на четыре секунды, верх гаснет раньше низа
  const halls = new WeakMap();
  function hall(ctx, out) {
    if (halls.has(out)) return halls.get(out);
    const n = ctx.sampleRate * 4 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const z = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += (.6 * (1 - k) ** 2 + .05) * (Math.random() * 2 - 1 - y); z[i] = y * (1 - k) ** 2.6 * Math.min(1, i / (ctx.sampleRate * .02)) } }
    const room = ctx.createGain(), echo = ctx.createConvolver(), wet = ctx.createGain(); echo.buffer = b; wet.gain.value = 1.1;
    room.connect(out); room.connect(echo).connect(wet).connect(out); halls.set(out, room); return room;
  }

  const noise = {}; // бубенец и ладошка по барабану
  function tap(ctx, out, kind, t, volume) {
    if (skip(t)) return;
    if (kind == 'drum') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(90, t + .09);
      g.gain.setValueAtTime(volume * 3, t); g.gain.exponentialRampToValueAtTime(.0001, t + .14);
      o.connect(g).connect(out); o.start(t); o.stop(t + .16); return;
    }
    if (!noise.buf || noise.rate != ctx.sampleRate) {
      const n = ctx.sampleRate * .09 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), z = b.getChannelData(0); let p = 0;
      for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; z[i] = (r - p) * Math.exp(-i / ctx.sampleRate / .018) * .5; p = r }
      noise.buf = b; noise.rate = ctx.sampleRate;
    }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = noise.buf; g.gain.value = volume; s.connect(g).connect(out); s.start(t);
  }

  function phrase(ctx, out, tune, t) { // t: когда звучит первая доля первого такта, затакт раньше
    if (tune.lead == 'organ' && !part) out = hall(ctx, out); // в записи орган сухой, эхо добавляют при проигрывании
    const q = 60 / tune.bpm, bars = tune.chords.split(' ');
    const swell = at => .55 + .45 * Math.min(1, (at - t) / (bars.length * tune.beat * q) * 1.8); // орган нарастает
    let b = -(tune.up || 0);
    for (const n of parse(tune.notes)) {
      const at = t + b * q, len = n.beats * q; b += n.beats;
      if (n.midi == null) continue;
      if (tune.lead == 'organ') for (const [up, v] of [[0, .5], [0, .3], [12, .16], [-12, .3]]) pipe(ctx, out, n.midi + up, at, len, v * swell(at), 'full'); // голос в три октавы
      else pluck(ctx, out, n.midi + 12, at, len, .55);
    }
    bars.forEach((name, i) => {
      const at = k => t + (i * tune.beat + k) * q, minor = name.endsWith('m');
      const root = 43 + (semitone(name) - 7 + 12) % 12, third = root + 12 + (minor ? 3 : 4), fifth = root + 7;
      if (tune.tap == 'drum' && tune.beat == 3) { // лезгинка: шесть восьмых, сильные доли через три
        pluck(ctx, out, root, at(0), q, .5, 1); pluck(ctx, out, fifth, at(1.5), q, .35, 1); pluck(ctx, out, third, at(1), q, .14, 1); pluck(ctx, out, third, at(2.5), q, .14, 1);
        const beat = i % 4 == 3 ? [.32, .14, .2, .28, .2, .28] : i % 2 ? [.3, 0, .12, .24, 0, .2] : [.3, 0, .12, .24, .12, .12]; // раз в четыре такта сбивка
        beat.forEach((v, k) => { if (v) tap(ctx, out, 'drum', at(k / 2), v); if (k % 3 == 2) tap(ctx, out, 'bells', at(k / 2), .22) }); return;
      }
      if (tune.lead == 'organ') { // аккорд, низкая педаль и тревожный бег шестнадцатыми наверху
        const loud = swell(at(0)), long = tune.beat * q;
        for (const [n, v] of [[root - 12, .42], [root - 24, .3]]) pipe(ctx, out, n, at(0), long, v * loud, 'pedal');
        for (const n of [root + 12, fifth, third]) pipe(ctx, out, n, at(0), long, .13 * loud, 'full');
        const run = [root + 24, third + 12, fifth + 12, third + 12];
        for (let k = 0; k < tune.beat * 4; k++) pipe(ctx, out, run[k % 4], at(k / 4), q / 4, (k % 4 ? .16 : .24) * loud, 'soft');
        return;
      }
      if (tune.tap == 'disco') { // бочка в каждую долю, бас между ними
        for (let k = 0; k < tune.beat; k++) { tap(ctx, out, 'drum', at(k), .3); tap(ctx, out, 'bells', at(k + .5), .3); pluck(ctx, out, k % 2 ? root + 12 : root, at(k + .5), q * .5, .5, 1); pluck(ctx, out, third, at(k + .5), q * .4, .14, 1); pluck(ctx, out, fifth + 12, at(k + .5), q * .4, .12, 1) }
        return;
      }
      pluck(ctx, out, root, at(0), q, .5, 1);
      for (let k = 1; k < tune.beat; k++) pluck(ctx, out, [0, fifth, root + 12, third][tune.beat == 3 ? (k == 1 ? 1 : 3) : tune.beat == 2 ? 3 : k], at(k), q, .16, 1);
      if (tune.tap == 'bells') for (let k = 0; k < tune.beat * 2; k++) tap(ctx, out, 'bells', at(k / 2), k % 2 ? .1 : .2);
      if (tune.tap == 'drum') for (let k = 0; k < tune.beat; k += 2) tap(ctx, out, 'drum', at(k), .2);
    });
    return bars.length * tune.beat * q;
  }
  /* Считает круг мелодии в готовую запись. Вживую это сотни генераторов разом: телефон не успевает, и звук хрипит.
     Режем на куски по несколько секунд, иначе и просчёт долгий. Хвосты нот за концом круга и затакт попадают на свои места в круге */
  const RATE = 32000;
  async function record(tune) {
    const q = 60 / tune.bpm, up = (tune.up || 0) * q, len = tune.chords.split(' ').length * tune.beat * q;
    const n = Math.round(len * RATE), sound = new Float32Array(n), step = 2.5, tail = tune.lead == 'organ' ? 5 : 3;
    for (let from = -up; from < len; from += step) {
      const lead = .05, ctx = new OfflineAudioContext(1, Math.ceil((lead + step + tail) * RATE), RATE), shift = lead - from; // shift: на сколько сдвинут этот кусок
      part = [lead - .001, lead + Math.min(step, len - from) - .001];
      try { phrase(ctx, ctx.destination, tune, shift) } finally { part = null }
      await new Promise(r => setTimeout(r, 40)); // передышка, чтобы не мешать игре
      const raw = (await ctx.startRendering()).getChannelData(0), first = Math.round((from - lead) * RATE);
      for (let i = 0, k = ((first % n) + n) % n; i < raw.length; i++, k = k + 1 == n ? 0 : k + 1) sound[k] += raw[i];
    }
    return { sound, rate: RATE, from: (len - up) % len };
  }
  return { phrase, parse, record, hall };
})();
