/* Все звуки синтезируются: слепленный снег = глухой удар + шорох + хруст мелких комочков */
const Sound=(()=>{
  let ac=null,mute=false;const bank={};
  const make=(d,f)=>{const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),z=b.getChannelData(0);f(z,ac.sampleRate,n);
    let m=0;for(const v of z)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)z[i]*=.9/m*Math.min(1,(n-i)/400);return b};
  // o: d длина, thump/tf громкость и частота удара, hi/lo срез шороха, body его громкость, len затухание, grains/spread/crisp хруст
  const snow=o=>make(o.d,(z,sr,n)=>{
    let y=0,ph=0;
    for(let i=0;i<n;i++){const t=i/sr,fc=o.lo+(o.hi-o.lo)*Math.exp(-t/.03),k=1-Math.exp(-6.283*fc/sr);
      y+=k*(Math.random()*2-1-y);ph+=6.283*(o.tf*(.55+.45*Math.exp(-t/.03)))/sr;
      z[i]=y*o.body*(Math.exp(-t/(o.len*.3))+.3*Math.exp(-t/o.len))*Math.min(1,t/.0015)+Math.sin(ph)*o.thump*Math.exp(-t/.045)*Math.min(1,t/.002)}
    for(let g=0;g<o.grains;g++){const s=(.008+Math.random()**1.6*o.spread)*sr|0,a=o.crisp*(.35+Math.random()*.65)*Math.exp(-s/sr/o.spread*1.3),w=(.002+Math.random()*.006)*sr,k=.25+Math.random()*.4;let q=0,p=0;
      for(let i=0;i<w*5&&s+i<n;i++){const r=Math.random()*2-1;q+=k*(r-q);const h=q-p;p+=.12*(q-p);z[s+i]+=h*a*Math.exp(-i/w)}}
  });
  const whoosh=()=>make(.2,(z,sr,n)=>{let l=0,b=0;for(let i=0;i<n;i++){const t=i/n,f=2*Math.sin(3.14*(500+900*Math.sin(3.14*t))/sr);const h=Math.random()*2-1-l-.7*b;b+=f*h;l+=f*b;z[i]=b*Math.sin(3.14*t)**2}});
  const bell=f=>make(.7,(z,sr,n)=>{for(let i=0;i<n;i++){const t=i/sr;z[i]=[[1,1,.25],[2.76,.45,.12],[5.4,.2,.06]].reduce((s,[m,a,d])=>s+a*Math.sin(6.283*f*m*t)*Math.exp(-t/d),0)*Math.min(1,t/.002)}});
  const defs={
    me:   [3,()=>snow({d:.42,thump:.9,tf:105,hi:4200,lo:350,body:2.2,len:.12,grains:22,spread:.2,crisp:1.5}),.95],
    foe:  [3,()=>snow({d:.3, thump:.5,tf:150,hi:5200,lo:500,body:2,  len:.08,grains:14,spread:.13,crisp:1.5}),.6],
    wall: [3,()=>snow({d:.26,thump:.8,tf:120,hi:1900,lo:260,body:2.4,len:.07,grains:7, spread:.1, crisp:.9}),.45],
    crash:[2,()=>snow({d:.7, thump:.8,tf:85, hi:2600,lo:300,body:2,  len:.2, grains:60,spread:.45,crisp:1.6}),.7],
    land: [2,()=>snow({d:.18,thump:.2,tf:140,hi:1600,lo:300,body:1.5,len:.05,grains:5, spread:.07,crisp:.7}),.14],
    toss: [2,whoosh,.16], gun:[2,()=>snow({d:.14,thump:1,tf:190,hi:1400,lo:300,body:.8,len:.04,grains:0,spread:.1,crisp:0}),.22],
    b1:[1,()=>bell(784),.16],b2:[1,()=>bell(988),.16],b3:[1,()=>bell(1319),.18]
  };
  const build=()=>{for(const k in defs){const[n,f]=defs[k];bank[k]=Array.from({length:n},f)}};
  function play(k,delay=0){
    if(mute||!ac||!bank[k])return;const a=bank[k],s=ac.createBufferSource(),v=ac.createGain();
    s.buffer=a[Math.random()*a.length|0];s.playbackRate.value=k[0]=='b'?1:.92+Math.random()*.16;v.gain.value=defs[k][2];s.connect(v).connect(ac.destination);s.start(ac.currentTime+delay);
  }
  /* ---------- Музыка: Jingle Bells (Дж. Пирпонт, 1857, общественное достояние), своя аранжировка для музыкальной шкатулки ----------
     ноты: полутоны от соль первой октавы и длительность в четвертях; по одному аккорду на такт */
  const N={D:-5,E:-3,F:-1,G:0,A:2,B:4,c:5,d:7,e:9};
  const tune=t=>t.trim().split(/\s+/).map(x=>[N[x[0]],+x.slice(1)]);
  const PARTS={
    chorus:[tune('B1 B1 B2 B1 B1 B2 B1 d1 G1.5 A.5 B4 c1 c1 c1.5 c.5 c1 B1 B1 B.5 B.5 B1 A1 A1 B1 A2 d2 B1 B1 B2 B1 B1 B2 B1 d1 G1.5 A.5 B4 c1 c1 c1.5 c.5 c1 B1 B1 B.5 B.5 d1 d1 c1 A1 G4'),'GGGGCGADGGGGCGDG'],
    verse:[tune('D1 B1 A1 G1 D3 D.5 D.5 D1 B1 A1 G1 E4 E1 c1 B1 A1 F4 d1 d1 c1 A1 B4 D1 B1 A1 G1 D4 D1 B1 A1 G1 E3 E1 E1 c1 B1 A1 d1 d1 d1 d1 e1 d1 c1 A1 G2 d2'),'GGGCCDDGGGGCCDDG']
  };
  const ROOT={G:-24,C:-19,A:-22,D:-17},LEVEL=.055; // LEVEL: общая громкость музыки
  let mus=null,timer=0,at=0,part=0,quiet=1;
  function note(c,out,semi,t,len,v,soft){ // удар по язычку: два обертона с быстрым затуханием
    const f=392*2**(semi/12);for(const[m,a,d]of soft?[[1,1,.9],[2,.18,.4]]:[[1,1,1.1],[3,.22,.35],[5.4,.07,.12]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d+len*.25);o.connect(g).connect(out);o.start(t);o.stop(t+d+len*.25+.02)}}
  function phrase(c,out,name,t){ // расписывает часть целиком, возвращает её длину
    const q=60/112,[mel,ch]=PARTS[name];let b=0;for(const[n,l]of mel){note(c,out,n+12,t+b*q,l*q,.55);b+=l}
    [...ch].forEach((k,i)=>{const R=ROOT[k];note(c,out,R,t+i*4*q,q,.5,1);for(const[j,s]of[[1,7],[2,12],[3,7]])note(c,out,R+12+(j==2?(k=='A'?3:4):s-12+(j==1?0:0)),t+(i*4+j)*q,q,.16,1);
      for(let j=0;j<8;j++)if(bank.jing){const s=c.createBufferSource(),g=c.createGain();s.buffer=bank.jing[0];g.gain.value=j%2?.1:.2;s.connect(g).connect(out);s.start(t+(i*4+j/2)*q)}});
    return ch.length*4*q}
  const ORDER=['chorus','verse'];
  function feed(){if(!ac||mute||ac.state!='running')return;if(at<ac.currentTime)at=ac.currentTime+.15;if(at-ac.currentTime<1.5)at+=phrase(ac,mus,ORDER[part++%ORDER.length],at)+(part%2?0:2.2)}
  const vol=()=>{if(mus)mus.gain.setTargetAtTime(mute?0:LEVEL*quiet,ac.currentTime,.25)};
  function startMusic(){if(timer)return;bank.jing=[make(.09,(z,sr,n)=>{let p=0;for(let i=0;i<n;i++){const r=Math.random()*2-1;z[i]=(r-p)*Math.exp(-i/sr/.018);p=r}})];mus=ac.createGain();mus.gain.value=0;mus.connect(ac.destination);vol();timer=setInterval(feed,400);feed()}
  // свернули игру: звук замолкает, вернулись: продолжается
  document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
  return{
    unlock(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();build()}if(ac.state!='running'&&!document.hidden)ac.resume();startMusic()}catch(e){}},
    get mute(){return mute},set mute(v){mute=v;vol()},battle(v){quiet=v?.6:1;vol()},_music:{PARTS,phrase,LEVEL},play,bank,
    // сцена с пингвином: свой орган и ветер, 13 секунд. Возвращает функцию «замолчать»
    trek(){
      if(mute||!ac||ac.state!='running')return()=>{};
      const out=ac.createGain(),t0=ac.currentTime+.05;out.gain.value=0;out.gain.linearRampToValueAtTime(.16,t0+1.2);out.gain.setValueAtTime(.16,t0+11);out.gain.linearRampToValueAtTime(0,t0+12.8);out.connect(ac.destination);
      if(mus)mus.gain.setTargetAtTime(0,ac.currentTime,.1); // фоновая мелодия ждёт
      const pipe=(semi,t,len,v)=>{const f=220*2**(semi/12),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+len-.15);g.gain.linearRampToValueAtTime(0,t+len+.2);g.connect(out);
        for(const[k,a]of[[1,1],[2,.5],[4,.22],[6,.08]]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*k*(1+k*.0006);e.gain.value=a;o.connect(e).connect(g);o.start(t);o.stop(t+len+.3)}};
      // ре минор: четыре аккорда по 1,6 с и ещё раз, сверху неспешный голос
      [[-19,-7,-4,0],[-23,-11,-7,-2],[-14,-7,-2,2],[-24,-12,-8,-3]].forEach((ch,i)=>{for(const r of[0,1])ch.forEach((n,k)=>pipe(n,t0+(i+r*4)*1.6,1.6,k?.13:.26))});
      [5,8,10,8,5,3,5,7,5,8,12,10,8,7,4,5].forEach((n,i)=>pipe(n,t0+i*.8,.8,.17));
      for(let i=0;i<32;i++)pipe([-19,-23,-14,-24][(i>>2)%4]+(i%2?12:0),t0+i*.4,.3,.2); // пульс
      const n=ac.sampleRate*3,buf=ac.createBuffer(1,n,ac.sampleRate),z=buf.getChannelData(0);for(let i=0;i<n;i++)z[i]=Math.random()*2-1;
      const w=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),deep=ac.createGain();w.buffer=buf;w.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=1.4;g.gain.value=.35;lfo.frequency.value=.21;deep.gain.value=260;lfo.connect(deep).connect(f.frequency);w.connect(f).connect(g).connect(out);w.start();lfo.start();w.stop(t0+13);lfo.stop(t0+13);
      return()=>{out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(0,ac.currentTime,.08);setTimeout(()=>out.disconnect(),500);vol()}},
    win(){play('b1');play('b2',.13);play('b3',.26)},buy(){play('b2');play('b3',.07)}
  };
})();
