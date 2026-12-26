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
  return{
    unlock(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();build()}if(ac.state!='running')ac.resume()}catch(e){}},
    get mute(){return mute},set mute(v){mute=v},play,bank,
    win(){play('b1');play('b2',.13);play('b3',.26)},buy(){play('b2');play('b3',.07)}
  };
})();
