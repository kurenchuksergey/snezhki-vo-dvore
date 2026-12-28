/* Мелодии уровней: первая для первого, вторая для второго и так далее. В лобби играет первая. Все общественное достояние, кроме трёх своих: колбасная, грустный пингвин и лезгинка сочинены для этой игры.
   Нота: E5 (ми второй октавы), F#4 (диез), B&4 (бемоль), R (пауза). После двоеточия длительность в четвертях, без него 1.
   beat: сколько четвертей в такте, up: затакт, chords: аккорд на каждый такт, tap: чем отбивать ритм.
   lead: чем играть голос ('organ' орган, без него шкатулка). Слог через дробь (A3:.5/ba) эту ноту поёт хор */
const TUNES = [
  { name: 'Jingle Bells', by: 'Дж. Пирпонт, 1857', level: 'Первый снег', why: 'Самая узнаваемая, с неё и начинаем', bpm: 112, beat: 4, tap: 'bells',
    notes: `B4 B4 B4:2  B4 B4 B4:2  B4 D5 G4:1.5 A4:.5  B4:4  C5 C5 C5:1.5 C5:.5  C5 B4 B4 B4:.5 B4:.5  B4 A4 A4 B4  A4:2 D5:2
            B4 B4 B4:2  B4 B4 B4:2  B4 D5 G4:1.5 A4:.5  B4:4  C5 C5 C5:1.5 C5:.5  C5 B4 B4 B4:.5 B4:.5  D5 D5 C5 A4  G4:4
            D4 B4 A4 G4  D4:3 D4:.5 D4:.5  D4 B4 A4 G4  E4:4  E4 C5 B4 A4  F#4:4  D5 D5 C5 A4  B4:4
            D4 B4 A4 G4  D4:4  D4 B4 A4 G4  E4:3 E4  E4 C5 B4 A4  D5 D5 D5 D5  E5 D5 C5 A4  G4:2 D5:2`,
    chords: 'G G G G C G A D G G G G C G D G G G G C C D D G G G G C C D D G' },

  { name: 'Колбасная', by: 'сочинена для игры', level: 'Двор у дома', why: 'Хор орёт «Ба-тон Кол-бас-кин» под бодрую бочку', bpm: 134, beat: 4, tap: 'disco', volume: .72,
    notes: `A3:.5/ba A3/ton C4:.5/kol D4/bas C4/kin  A3:.5/ba A3/ton C4:.5/kol D4/bas E4/kin  F4:.5/ba F4/ton E4:.5/kol D4/bas C4/kin  B3:.5/ba B3/ton D4:.5/kol C4/bas B3/kin
            E4:.5 A4:.5 R:.5 A4:.5 C5:.5 B4:.5 A4  E4:.5 A4:.5 R:.5 A4:.5 D5:.5 C5:.5 B4  F4:.5 A4:.5 C5:.5 A4:.5 E5:.5 D5:.5 C5  B4:.5 G#4:.5 E4:.5 G#4:.5 B4:2
            A3:.5/ba A3/ton C4:.5/kol D4/bas C4/kin  A3:.5/ba A3/ton C4:.5/kol D4/bas E4/kin  F4:.5/ba F4/ton G4:.5/kol F4/bas E4/kin  E4:.5/ba E4/ton D4:.5/kol C4/bas A3/kin
            C5:.5 C5:.5 E5 C5:.5 C5:.5 A4  D5:.5 D5:.5 F5 D5:.5 D5:.5 B4  E5:.5 D5:.5 C5:.5 B4:.5 C5:.5 B4:.5 G#4  A4:.5 E4:.5 G#4:.5 A4:1.5 R`,
    chords: 'Am Am F E Am Am F E Am Am F Am Am Dm E Am' },

  { name: 'Грустный пингвин', by: 'сочинена для игры', level: 'Парад снеговиков', why: 'Та же тема, что в сцене с горой. Он идёт, и ему грустно', bpm: 72, beat: 2, tap: '', lead: 'organ', volume: .42,
    notes: `D4 F4  G4 F4  D4 C4  D4 E4  D4 F4  A4 G4  F4 E4  C#4 D4
            A4:1.5 G4:.5  F4 D4  G4:1.5 F4:.5  E4 C#4  F4:.5 E4:.5 D4  C4 B&3  A3 C#4  D4:2`,
    chords: 'Dm B& Gm A Dm B& Gm A Dm B& Gm A Dm Gm A Dm' },

  { name: 'Лезгинка для избушки', by: 'сочинена для игры', level: 'Каток', why: 'Там танцует избушка, ей нужна своя', bpm: 210, beat: 3, tap: 'drum', volume: .7,
    notes: `A4:.5 B4:.5 C5:.5 B4:.5 A4:.5 G#4:.5  A4:.5 C5:.5 E5:.5 E5:1 E5:.5  F5:.5 E5:.5 D5:.5 E5:.5 D5:.5 C5:.5  B4:.5 D5:.5 C5:.5 B4:1 E4:.5
            A4:.5 B4:.5 C5:.5 B4:.5 A4:.5 G#4:.5  A4:.5 C5:.5 E5:.5 A5:1 G#5:.5  A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C5:.5  B4:.5 E5:.5 G#4:.5 A4:1.5
            E5:.5 E5:.5 E5:.5 F5:.5 E5:.5 D5:.5  C5:.5 D5:.5 E5:.5 C5:1 A4:.5  D5:.5 D5:.5 D5:.5 E5:.5 D5:.5 C5:.5  B4:.5 C5:.5 D5:.5 B4:1 G#4:.5
            E5:.5 E5:.5 E5:.5 F5:.5 E5:.5 D5:.5  A5:.5 G5:.5 E5:.5 C5:1 A4:.5  F5:.5 E5:.5 D5:.5 C5:.5 B4:.5 G#4:.5  A4 E5:.5 A4:1.5`,
    chords: 'Am Am Dm E Am Am Dm Am Am Am Dm E Am Am E Am' },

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

  { name: 'В пещере горного короля', by: 'Э. Григ, 1875', level: 'Снежная крепость', why: 'Крадётся и нарастает: финал из двух частей', bpm: 132, beat: 4, tap: 'drum', volume: .85,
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
    const [note, syllable] = x.split('/'), [n, len] = note.split(':');
    return { midi: n == 'R' ? null : semitone(n) + 12 * (+n.at(-1) + 1), beats: len ? +len : 1, syllable };
  });

  // удар по язычку: обертоны с быстрым затуханием
  function pluck(ctx, out, midi, t, len, volume, soft) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    for (const [k, a, d] of soft ? [[1, 1, .9], [2, .18, .4]] : [[1, 1, 1.1], [3, .22, .35], [5.4, .07, .12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), end = t + d + len * .25;
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, end);
      o.connect(g).connect(out); o.start(t); o.stop(end + .02);
    }
  }
  // орган: тянет ноту ровно, с чуть расстроенными трубами
  function pipe(ctx, out, midi, t, len, volume) {
    const f = 440 * 2 ** ((midi - 69) / 12), g = ctx.createGain(), end = t + len;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .1); g.gain.setValueAtTime(volume, Math.max(t + .1, end - .1)); g.gain.linearRampToValueAtTime(0, end + .25); g.connect(out);
    for (const [k, a] of [[1, 1], [2, .45], [4, .16], [6, .05]]) {
      const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = f * k * (1 + k * .0006); e.gain.value = a;
      o.connect(e).connect(g); o.start(t); o.stop(end + .3);
    }
  }

  // хор: пила через три полосы, как рот. Слог: согласная, гласная, хвост
  const MOUTH = { a: [760, 1250, 2600], o: [470, 850, 2500], i: [310, 2150, 2900] };
  function sing(ctx, out, midi, syllable, t, len, volume) {
    const [, start, vowel, tail] = syllable.match(/^([btk])([aoi])(.?)$/), f = 440 * 2 ** ((midi - 69) / 12);
    const mix = ctx.createGain(), from = t + (start == 'b' ? .012 : .035), end = t + Math.max(.16, len * .86) - (tail == 's' ? .07 : 0);
    mix.gain.setValueAtTime(0, from); mix.gain.linearRampToValueAtTime(volume, from + .03); mix.gain.setValueAtTime(volume * .85, Math.max(from + .03, end - .06)); mix.gain.linearRampToValueAtTime(0, end); mix.connect(out);
    const bands = MOUTH[vowel].map((hz, i) => {
      const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = [5, 8, 9][i]; g.gain.value = [2.6, 1.7, .7][i];
      if (tail == 'n' || tail == 'l') b.frequency.setTargetAtTime(i ? hz * .75 : tail == 'n' ? 270 : 380, end - .09, .025); // рот закрывается
      b.connect(g).connect(mix); return b;
    });
    for (const cents of [-14, 0, 13]) { // трое орут не совсем в ноту
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents;
      o.frequency.setValueAtTime(f * .9, from); o.frequency.linearRampToValueAtTime(f, from + .05); o.frequency.setValueAtTime(f, end - .05); o.frequency.linearRampToValueAtTime(f * .93, end);
      for (const b of bands) o.connect(b); o.start(from); o.stop(end + .02);
    }
    if (start == 'b') tap(ctx, out, 'drum', t, volume * .16); else hiss(ctx, out, t, .03, start == 'k' ? 1900 : 4200, volume * .8);
    if (tail == 's') hiss(ctx, out, end - .01, .085, 6200, volume * .55);
  }
  function hiss(ctx, out, t, len, hz, volume) { // т, к, с
    const n = ctx.sampleRate * len | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), z = b.getChannelData(0); for (let i = 0; i < n; i++) z[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 1.2; g.gain.value = volume; s.connect(f).connect(g).connect(out); s.start(t);
  }

  const noise = {}; // бубенец и ладошка по барабану
  function tap(ctx, out, kind, t, volume) {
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
    const q = 60 / tune.bpm, bars = tune.chords.split(' ');
    let b = -(tune.up || 0);
    for (const n of parse(tune.notes)) {
      const at = t + b * q, len = n.beats * q; b += n.beats;
      if (n.midi == null) continue;
      if (n.syllable) sing(ctx, out, n.midi, n.syllable, at, len, .5);
      else if (tune.lead == 'organ') pipe(ctx, out, n.midi, at, len, .42);
      else pluck(ctx, out, n.midi + 12, at, len, .55);
    }
    bars.forEach((name, i) => {
      const at = k => t + (i * tune.beat + k) * q, minor = name.endsWith('m');
      const root = 43 + (semitone(name) - 7 + 12) % 12, third = root + 12 + (minor ? 3 : 4), fifth = root + 7;
      if (tune.tap == 'drum' && tune.beat == 3) { // лезгинка: шесть восьмых, сильные доли через три
        pluck(ctx, out, root, at(0), q, .5, 1); pluck(ctx, out, fifth, at(1.5), q, .35, 1); pluck(ctx, out, third, at(1), q, .14, 1); pluck(ctx, out, third, at(2.5), q, .14, 1);
        [.3, 0, .12, .24, .12, .12].forEach((v, k) => v && tap(ctx, out, 'drum', at(k / 2), v)); return;
      }
      if (tune.lead == 'organ') { // аккорд тянется, внизу медленный пульс
        for (const [n, v] of [[root - 12, .3], [root, .2], [fifth, .13], [third, .13]]) pipe(ctx, out, n, at(0), tune.beat * q, v);
        for (let k = 0; k < tune.beat * 2; k++) pluck(ctx, out, k % 2 ? root + 12 : root, at(k / 2), q, .22, 1);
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
  return { phrase, parse };
})();
