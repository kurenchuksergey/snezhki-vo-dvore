{
const $=i=>document.getElementById(i), cv=$('c');
let g=cv.getContext('2d'); // иконки временно рисуют сюда же, см. icon()
const R=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand();tg?.disableVerticalSwipes?.()}catch(e){}
const buzz=k=>{try{tg?.HapticFeedback?.impactOccurred(k)}catch(e){}};
const S=()=>Save.data;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- Настройки баланса ---------- */
const CFG={
  heroHp:3, charge:1, reload:.3, minRange:90,
  arc:.22,            // высота дуги относительно дальности
  blockHp:2, blockH:21, blockPts:5,  // стенка из блоков: попаданий на блок, высота блока, очки за выбитый
  dizzy:1.7, foeDizzy:2.2,  // секунд без бросков после попадания
  wallCost:[150,300,600,1000,1500],
  gunCost:[200,350,550,800,1100], gunAmmo:[3,4,5,6,8], gunEvery:6, gunSpread:34, gunStun:.35, // снегомёт: снежков на весь бой, пауза между ними, разброс
  replay:.5,          // доля очков за уже пройденный уровень
  coverDepth:42,   // насколько близко к стенке нужно стоять, чтобы она прикрывала
  teaCost:120, crewCost:60, // новый обычный боец взамен выбывшего
  idle:[2.2,4.2], idleMiss:62, // бойцы без пальца кидают сами: раз во сколько секунд и насколько мажут
  eggPts:25, ultTime:20, // секунд на зарядку суперсилы
  iglooHp:7, iglooEvery:7, iglooPts:200, maxFoes:6, // иглу: прочность, секунд между новыми врагами, предел толпы
  types:{
    kid:  {hp:2, speed:48, aim:1, size:1,   coat:'#12958c',dark:'#0b6d70',hat:'#ffd23f',pts:50},
    fast: {hp:1, speed:92, aim:1.3, size:.88, coat:'#7a4fd0',dark:'#5533a3',hat:'#fff',   pts:70},
    big:  {hp:3, speed:30, aim:0.8, size:1.28,coat:'#2f6fd6',dark:'#1f4da3',hat:'#ff8a3c',pts:120},
    goose:{hp:1, speed:118, aim:1.7,size:.9,  coat:'#d5dcf2',dark:'#a9b3d6',hat:'#e0313c',pts:80},   // носится как угорелый
    fan:  {hp:2, speed:44, aim:2.6, size:1.05,coat:'#3b3f58',dark:'#262a40',hat:'#c9cde0',pts:60},   // воздухан: грозится и мажет
    capy: {hp:2, speed:26, aim:1, size:1.08,coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e',pts:90,calm:1}, // ничего не волнует, почти не кружится голова
    yeti: {hp:10,speed:24, aim:0.7, size:1.75,coat:'#d9e6f8',dark:'#9db4d8',hat:'#7fa8e0',pts:500,calm:1}
  }
};

/* ---------- Герои: облик + суперсила (заряжается сама, запускается кнопкой) ----------
   st: форма шапки (9 мандарин, 3 каска), null = шапки нет */
const SKINS={
  red:   {name:'Наши',cost:0,  coat:'#e0313c',dark:'#ab1c35',hat:'#fff',st:0},
  spider:{name:'Паук',   pow:'Паутина',cost:2000,coat:'#6d4f8f',dark:'#4a3466',hat:'#ffd23f',st:0},
  oil:   {name:'Нефть',   pow:'Волна',cost:3000,coat:'#2a2736',dark:'#121019',hat:'#ff8a3c',st:3},
  capy:  {name:'Капибара',pow:'Щит',cost:4000,coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e',st:9},
  dino:  {name:'Динозавр',pow:'Топот',cost:6000,coat:'#4fb06a',dark:'#2f8450',hat:'#ff8a3c',st:null},
  robot: {name:'Робот',  pow:'Очередь',cost:8000,coat:'#a5b4cb',dark:'#74839f',hat:'#5b93d6',st:null}
};
const skin=()=>SKINS[S().skin]?S().skin:'red';

/* ---------- Мир и размеры ---------- */
let sc=1,W=400,H=700,bg=null,TH=THEMES.day;
const level=()=>LEVELS[G.wave-1];
// Ось F: направление броска наших, ось L: вдоль линии команд. Точка поля = центр + a*L + b*F
let C={x:200,y:380},L={x:.93,y:-.37},F={x:-.38,y:-.925},A=118,B=200,EB=30,HB=-72,det=1;
const at=(a,b)=>({x:C.x+a*L.x+b*F.x,y:C.y+a*L.y+b*F.y});
const inv=(x,y)=>{x-=C.x;y-=C.y;return{a:(x*F.y-y*F.x)/det,b:(L.x*y-L.y*x)/det}};
const G={mode:'map',wave:1,got:0,gun:null,heroes:[],foes:[],balls:[],walls:[],igloos:[],hats:[],npc:null,plow:null,bits:[],pops:[],t:0,fire:0,shake:0,banner:0,next:0};
window.snowGame=G; // для отладки в консоли

function layout(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);
  const old=[...G.heroes,...G.foes,...G.walls,...G.igloos,...G.hats,...(G.gun?[G.gun]:[])].map(o=>{const q=inv(o.x,o.y),t=o.tx!=null&&inv(o.tx,o.ty);return[o,q.a/A,q.b/B,t&&t.a/A,t&&t.b/B]});
  cv.width=w*d;cv.height=h*d;
  sc=Math.min(w/420,h/620);W=w/sc;H=h/sc;
  const k=clamp((W/H-.65)/.6,0,1),mix=(a,b)=>a+(b-a)*k;
  F={x:mix(-.38,-.8),y:mix(-.925,-.6)};L={x:mix(.93,.84),y:mix(-.37,-.5)};det=L.x*F.y-L.y*F.x;
  A=mix(118,140);C={x:W/2,y:(H+74)/2};
  B=Math.min((W/2-16-A*L.x)/-F.x,((H-74)/2-14+A*L.y)/-F.y,290);
  EB=B*.14;HB=-B*.36;
  for(const[o,a,b,ta,tb]of old){Object.assign(o,at(a*A,b*B));if(o.tx!=null){const t=at(ta*A,tb*B);o.tx=t.x;o.ty=t.y}}
  G.balls.length=0;
  sc*=d;paintBg();
}
const depth=()=>.94;

/* ---------- Фон рисуется один раз ---------- */
// брусок в изометрии: la вдоль L, lb вдоль F, высота h
function prism(c,x,y,la,lb,h,top,face,end){
  const P=(a,b,z)=>[x+a*la/2*L.x+b*lb/2*F.x,y+a*la/2*L.y+b*lb/2*F.y-z];
  const poly=(col,...q)=>{c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1;c.lineJoin='round';c.beginPath();q.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fill();c.stroke()};
  poly(end,P(-1,-1,0),P(-1,1,0),P(-1,1,h),P(-1,-1,h));
  poly(face,P(-1,-1,0),P(1,-1,0),P(1,-1,h),P(-1,-1,h));
  poly(top,P(-1,-1,h),P(1,-1,h),P(1,1,h),P(-1,1,h));
}
function paintBg(){
  const lv=level(),T=TH=THEMES[lv.theme];document.body.style.background=T.ground;
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;
  const c=bg.getContext('2d');c.scale(sc,sc);
  let s=11+G.wave*97;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const oval=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
  c.fillStyle=T.ground;c.fillRect(0,0,W,H);
  /* рисунок на земле: рисуем в координатах поля (a вдоль L, b вдоль F) */
  const m=(EB+HB)/2,far=2500;
  c.save();c.transform(L.x,L.y,F.x,F.y,C.x,C.y);
  const box=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)},ring=(a,b,ra,rb,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(a,b,ra,rb,0,0,TAU);c.stroke()},disc=(a,b,ra,rb,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,ra,rb,0,0,TAU);c.fill()};
  const road=(p,w)=>{box(-far,p-w,far*2,w*2,T.path);box(-far,p-w-4,far*2,6,T.edge);box(-far,p+w-2,far*2,6,T.edge)};
  box(-far,B+14,far*2,far,T.far);
  const D={
    trail(){c.strokeStyle=T.path;c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(-far,-B*.9);c.bezierCurveTo(-A,-B*.9,-A*.2,m-30,A*.1,m);c.bezierCurveTo(A*.5,m+50,A,B*.4,A+500,B*.5);c.stroke()},
    path(){road(m,19)},
    rings(){for(const[q,w]of[[B*.95,16],[B*.62,12],[B*.3,10]])ring(0,m,q*.62,q,T.path,w)},
    rink(){c.fillStyle=T.edge;c.beginPath();c.roundRect(-A-34,-B-26,A*2+68,B*2+42,70);c.fill();c.fillStyle=T.ice;c.beginPath();c.roundRect(-A-24,-B-16,A*2+48,B*2+22,60);c.fill();
      box(-A-24,m-3,A*2+48,6,'#e0616a');box(-A-24,m+B*.5,A*2+48,4,'#5b93d6');box(-A-24,m-B*.42,A*2+48,4,'#5b93d6');ring(0,m,44,44,'#e0616a',3);disc(0,m,5,5,'#e0616a');
      c.lineWidth=1.6;for(let i=0;i<34;i++){const a=(r()-.5)*A*2,b=(r()-.5)*B*1.8,q=10+r()*26;c.strokeStyle='#eef8ff';c.beginPath();c.arc(a,b,q,r()*6,r()*6+1.2);c.stroke()}},
    tracks(){for(const[o,k]of[[-A*.5,.12],[A*.35,-.16]])for(const d of[-9,9]){c.strokeStyle=T.path;c.lineWidth=7;c.beginPath();c.moveTo(o+d-B*k*1.4,-B*1.5);c.quadraticCurveTo(o+d+40*k*8,0,o+d+B*k*1.4,B*1.6);c.stroke()}road(m,15)},
    cross(){box(-24,-far,48,far*2,T.path);box(-28,-far,6,far*2,T.edge);box(22,-far,6,far*2,T.edge);road(m,24);box(-22,m-22,44,44,T.path);
      for(let i=0;i<5;i++){box(-20+i*9,m+32,5,20,T.edge);box(-20+i*9,m-52,5,20,T.edge)}},
    yard(){c.fillStyle=T.path;c.beginPath();c.roundRect(-A*.8,m-46,A*1.6,92,20);c.fill();for(let i=0;i<6;i++){c.strokeStyle=T.edge;c.lineWidth=2.5;c.strokeRect(-A*.7+i*28,m-14+(i%2)*4,26,26)}ring(A*.2,B*.6,46,46,T.path,8);ring(-A*.3,-B*.62,40,40,T.path,8)},
    pond(){disc(0,m+6,A*1.02,64,T.edge);disc(0,m+6,A*.96,57,T.ice);disc(-20,m+14,A*.5,26,T.edge+'66');c.strokeStyle=T.edge;c.lineWidth=1.8;for(let i=0;i<7;i++){let a=(r()-.5)*A*1.3,b=m+(r()-.5)*60;c.beginPath();c.moveTo(a,b);for(let j=0;j<4;j++)c.lineTo(a+=(r()-.5)*34,b+=(r()-.5)*22);c.stroke()}},
    drifts(){for(let i=0;i<17;i++){const a=(r()-.5)*A*2.6,b=-B+i/17*B*2.1,w=40+r()*70;disc(a+5,b-5,w,9,T.path);disc(a,b,w,8,T.edge)}},
    fort(){ring(0,B*.62,A*1.25,B*.62,T.path,24);ring(0,B*.62,A*1.25+14,B*.62+14,T.edge,5);box(-16,m-60,32,B*.55,T.path);road(m-26,13)}
  };
  D[lv.decal]();c.restore();
  for(let i=0;i<W*H/6000;i++){const p={x:r()*W,y:r()*H},q=inv(p.x,p.y);if(Math.abs(q.b-m)<30||lv.decal=='rink')continue;
    c.strokeStyle=T.line;c.lineWidth=3;c.lineCap='round';const l=8+r()*16;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+L.x*l,p.y+L.y*l);c.stroke()}
  if(lv.decal!='rink'){c.fillStyle=T.foot;for(let k=0;k<6;k++){let p=at((r()-.5)*A*2,(r()-.5)*B*2),x=p.x,y=p.y,a=r()*TAU;
    for(let i=0;i<9;i++){x+=Math.cos(a)*12;y+=Math.sin(a)*9;a+=(r()-.5)*.5;c.beginPath();c.ellipse(x+(i%2?4:-4),y,3.2,2,0,0,TAU);c.fill()}}}

  /* предметы вокруг поля */
  const quad=(col,...q)=>{c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()};
  const tree=(x,y,h)=>{
    oval(x+h*.3,y+2,h*.4,h*.13,T.sh);c.fillStyle='#6b4256';c.fillRect(x-3,y-h*.14,6,h*.15);
    for(let i=0;i<3;i++){const w=h*(.34-.075*i),b=y-h*(.1+.25*i),t=b-h*.42;
      c.fillStyle=T.tree[0];c.beginPath();c.moveTo(x,t);c.quadraticCurveTo(x+w*.4,b-h*.1,x+w,b);c.quadraticCurveTo(x,b+h*.14,x-w,b);c.quadraticCurveTo(x-w*.4,b-h*.1,x,t);c.fill();
      c.fillStyle=T.tree[1];c.beginPath();c.moveTo(x,t);c.quadraticCurveTo(x+w*.4,b-h*.1,x+w,b);c.quadraticCurveTo(x+w*.4,b+h*.08,x+w*.15,b+h*.07);c.fill();
      c.fillStyle=lv.theme=='night'?'#dfe4ff':'#fff';c.beginPath();c.moveTo(x,t-1);c.quadraticCurveTo(x+w*.2,t+h*.14,x+w*.3,t+h*.2);c.quadraticCurveTo(x,t+h*.13,x-w*.45,t+h*.25);c.quadraticCurveTo(x-w*.2,t+h*.12,x,t-1);c.fill()}
  };
  const P={
    house:[104,p=>{const la=130,lb=96,h=92,q={x:p.x-F.x*8,y:p.y-F.y*8};oval(q.x+la*.3,q.y+lb*.3,la*.6,lb*.3,T.sh);
      prism(c,p.x,p.y,la,lb,h,'#fff',...T.wall);
      const win=(ox,oy,vx,vy,n,len)=>{for(let z=16;z<h-18;z+=25)for(let i=0;i<n;i++){const t=(i+.5)/n*len-6,x=ox+vx*t,y=oy+vy*t-z;
        quad(r()<T.lit?'#ffe27a':'#4d3a6b',[x,y],[x+vx*12,y+vy*12],[x+vx*12,y+vy*12-13],[x,y-13]);
        c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(x-vx,y-vy);c.lineTo(x+vx*13,y+vy*13);c.stroke()}};
      const k={x:p.x-la/2*L.x-lb/2*F.x,y:p.y-la/2*L.y-lb/2*F.y};win(k.x,k.y,L.x,L.y,5,la);win(k.x,k.y,F.x,F.y,3,lb);
      prism(c,p.x,p.y-h,la+7,lb+7,7,'#fff','#e4dcf8','#cbc1ec');prism(c,p.x+L.x*la*.2,p.y+L.y*la*.2-h-7,15,15,17,'#fff',...T.wall)}],
    snowman:[30,p=>{oval(p.x+16,p.y+2,26,9,T.sh);for(const[y,q]of[[-14,19],[-40,14],[-61,10]]){oval(p.x,p.y+y,q,q,'#c3b9ea');oval(p.x-1.5,p.y+y-1.5,q-1.5,q-1.5,'#fff')}
      oval(p.x,p.y-63,1.6,1.8,'#2b2350');oval(p.x+7,p.y-63,1.6,1.8,'#2b2350');c.fillStyle='#ff8a3c';c.beginPath();c.moveTo(p.x+3,p.y-61);c.lineTo(p.x+17,p.y-55);c.lineTo(p.x+3,p.y-57);c.fill();
      c.fillStyle='#e0313c';c.beginPath();c.roundRect(p.x-11,p.y-54,22,6,3);c.fill();c.fillStyle='#7a4fd0';c.beginPath();c.roundRect(p.x-9,p.y-81,18,12,3);c.fill()}],
    car:[42,(p,col)=>{oval(p.x+10,p.y+6,40,16,T.sh);for(const a of[-17,17])oval(p.x+a*L.x-F.x*12,p.y+a*L.y-F.y*12-3,6.5,7,'#2b2350');
      prism(c,p.x,p.y-5,62,28,13,col,col,'#2b2350');c.globalAlpha=.25;prism(c,p.x,p.y-5,62,28,13,'#fff',col,'#000');c.globalAlpha=1;
      prism(c,p.x-L.x*3,p.y-L.y*3-18,34,24,12,'#fff','#8fc3e0','#5e8fb5');prism(c,p.x-L.x*3,p.y-L.y*3-30,36,26,5,'#fff','#ece6fb','#cbc1ec')}],
    garage:[46,(p,col)=>{oval(p.x+16,p.y+8,46,20,T.sh);prism(c,p.x,p.y,58,46,38,'#fff',col,'#5b4568');
      const q=(u,v)=>[p.x+u*58*L.x-23*F.x,p.y+u*58*L.y-23*F.y-v];quad('#ffffff44',q(-.36,0),q(.36,0),q(.36,29),q(-.36,29));
      c.strokeStyle='#2b235044';c.lineWidth=1.5;for(const v of[8,15,22]){c.beginPath();c.moveTo(...q(-.36,v));c.lineTo(...q(.36,v));c.stroke()}prism(c,p.x,p.y-38,64,52,7,'#fff','#ece6fb','#cbc1ec')}],
    lamp:[22,p=>{const n=lv.theme=='night',x=p.x,y=p.y;if(n||lv.theme=='dusk'){const q=c.createRadialGradient(x,y,0,x,y,95);q.addColorStop(0,n?'#ffe9a099':'#ffe9a066');q.addColorStop(1,'#ffe9a000');c.save();c.translate(0,y);c.scale(1,.55);c.translate(0,-y);c.fillStyle=q;c.beginPath();c.arc(x,y,95,0,TAU);c.fill();c.restore()}
      oval(x+7,y+1,10,4,T.sh);c.strokeStyle='#3a2f63';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-72);c.stroke();c.fillStyle='#ffe27a';c.beginPath();c.roundRect(x-8,y-88,16,17,4);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(x-11,y-93,22,7,4);c.fill()}],
    slide:[48,p=>{const Q=(a,b,z)=>[p.x+a*L.x+b*F.x,p.y+a*L.y+b*F.y-z];oval(p.x+12,p.y+6,46,18,T.sh);prism(c,p.x+L.x*22,p.y+L.y*22,26,26,34,'#ffd23f','#e8a52a','#b9741f');
      quad('#e0313c',Q(9,-11,36),Q(9,11,36),Q(-42,11,3),Q(-42,-11,3));quad('#ff6b70',Q(9,-6,37),Q(9,8,37),Q(-42,8,4),Q(-42,-6,4));
      for(const[a,b]of[[11,-11],[33,-11],[11,11],[33,11]]){c.strokeStyle='#3a2f63';c.lineWidth=3;c.beginPath();c.moveTo(...Q(a,b,34));c.lineTo(...Q(a,b,62));c.stroke()}prism(c,p.x+L.x*22,p.y+L.y*22-62,34,34,8,'#fff','#12958c','#0b6d70')}],
    tower:[42,p=>{oval(p.x+16,p.y+8,40,17,T.sh);for(let k=0;k<3;k++)prism(c,p.x,p.y-k*17,46,46,16,'#fff',k%2?'#d5e4f0':'#c6d9e8','#9fb9ce');
      for(const[a,b]of[[17,17],[-17,17],[17,-17],[-17,-17]])prism(c,p.x+a*L.x+b*F.x,p.y+a*L.y+b*F.y-51,12,12,10,'#fff','#d5e4f0','#9fb9ce');
      c.strokeStyle='#3a2f63';c.lineWidth=3;c.beginPath();c.moveTo(p.x,p.y-51);c.lineTo(p.x,p.y-98);c.stroke();quad('#12958c',[p.x,p.y-98],[p.x+26,p.y-90],[p.x,p.y-80])}]
  };
  const props=lv.props.map(([k,side,off,f,col])=>{const p=side=='T'?at(A*f,B+off):at(side=='R'?A+off:-A-off,B*f);return[p,()=>P[k][1](p,col),P[k][0]]});
  if(lv.npc){const n=makeNpc(lv.npc);if(!n.walk)props.push([at(n.a(),n.b()),()=>{},n.room||34])}
  for(let i=0;i<900&&props.length<70;i++){const p={x:r()*(W+60)-30,y:r()*(H+60)},q=inv(p.x,p.y);
    if(!(q.b>B+24||(q.b>-B*.9&&(q.a>A+66||q.a<-A-74)))||(Math.abs(q.b-m)<34&&lv.decal!='rink'))continue;
    if(props.some(o=>Math.hypot(o[0].x-p.x,(o[0].y-p.y)*1.4)<(o[2]||0)+31))continue;
    const h=46+r()*30;props.push([p,()=>tree(p.x,p.y,h)])}
  props.sort((a,b)=>a[0].y-b[0].y).forEach(o=>o[1]());
}

const sfx={me:()=>Sound.play('me'),foe:()=>Sound.play('foe'),wall:()=>Sound.play('wall'),crash:()=>Sound.play('crash'),throw:()=>Sound.play('toss'),gun:()=>Sound.play('gun'),land:()=>Sound.play('land')};

/* ---------- Ход игры ---------- */
const alive=a=>a.filter(o=>o.hp>0);
// стенка = столбики блоков: 'heights' вроде '121' задаёт силуэт. col[i]: сколько блоков осталось, dmg[i]: побито у верхнего
const COLW=23;
function newWall(x,y,heights,team,hp=CFG.blockHp,bh=CFG.blockH){const col=[...heights].map(Number),n=col.length;
  return{x,y,w:n*COLW,team,n,hp,bh,col,dmg:Array(n).fill(0),hit:Array(n).fill(0)}}
// сколько блоков прикрывает бойца: 0 нет укрытия, 1 только присесть, 2 и больше стоит в полный рост
function shelter(o){
  const m=inv(o.x,o.y);let best=0;
  for(const w of G.walls){if(w.team!=o.team)continue;const e=inv(w.x,w.y),d=o.team?m.b-e.b:e.b-m.b,t=(m.a-e.a+w.w/2)/w.w;
    if(d>0&&d<=CFG.coverDepth&&t>-.06&&t<1.06&&w.col[clamp(Math.floor(t*w.n),0,w.n-1)]>0)best=Math.max(best,w.col[clamp(Math.floor(t*w.n),0,w.n-1)])}
  return best;
}
// за двумя блоками наш боец неуязвим и бросает из укрытия; за одним должен привстать для броска и открывается.
// враги привстают всегда, иначе их было бы не достать
const rising=o=>o.team?o.wind>0||o.arm>0:o.charge>.12||o.arm>0&&!(o.auto>0);
const safe=o=>{const c=shelter(o);return c>0&&(!rising(o)||!o.team&&c>1)};
// свои стенки по уровням прокачки: силуэт первой, силуэт второй, прочность блока
const MINE=[['111','',2],['111','111',2],['222','111',2],['222','222',3],['333','333',4]];
function smash(w,i,b){
  if(!b.gun)w.dmg[i]+=b.r>7?2:1; // снегомёт стенки не ломает
  w.hit[i]=.16;puff(b.x,b.y,b.z,8);sfx.wall();
  if(w.dmg[i]<w.hp)return;
  w.dmg[i]=0;w.col[i]--;
  const a=(i+.5)*w.w/w.n-w.w/2,x=w.x+a*L.x,y=w.y+a*L.y,z=(w.col[i]+.5)*w.bh,k=w.team?1:-1;
  puff(x,y,z,12);
  for(let j=0;j<5;j++)G.bits.push({x:x+R(-6,6),y:y+R(-3,3),z:z+R(-5,5),vx:F.x*k*R(30,90)+R(-30,30),vy:F.y*k*R(30,90)+R(-14,14),vz:R(50,130),r:R(4,6.5),l:R(.7,1.1),col:j%2?'#fff':'#e6dffa'});
  sfx.crash();buzz('medium');
  if(w.team)pop(x,y-z-8,'+'+earn(CFG.blockPts))
}
function setWalls(){
  const u=S().up,lv=level();G.walls=[];
  // свои стенки только купленные; где они встанут, решает карта
  if(u.wall)lv.slots.forEach(([a,back],i)=>{const m=MINE[u.wall-1],p=at(A*a,HB-back);if(m[i])G.walls.push(newWall(p.x,p.y,m[i],0,m[2]))});
  for(const[a,b,h]of lv.walls){const p=at(A*a,EB+(B-46-EB)*b);G.walls.push(newWall(p.x,p.y,h,1))}
  // снегомёт встаёт туда, где свободно
  const free=[0,-.75,.75,-.3,.3].find(a=>lv.slots.every(([s,k])=>!u.wall||k>24||Math.abs(s-a)*A>58))??0,g=at(A*free,HB+4);
  G.gun=u.gun&&G.wave>1?{x:g.x,y:g.y,cd:4,kick:0,ammo:CFG.gunAmmo[u.gun-1]}:null;
}
// сквозь целую стенку не ходят
function unstick(o){
  const m=inv(o.x,o.y);
  for(const w of G.walls){const e=inv(w.x,w.y),d=m.b-e.b,t=(m.a-e.a+w.w/2)/w.w;
    if(Math.abs(d)<13&&t>0&&t<1&&w.col[Math.floor(t*w.n)]>0){const p=at(m.a,e.b+(d<0?-13:13));o.x=p.x;o.y=p.y;return}}
}
function hero(i){return{team:0,i,...at(A*(level().slots[i>1?1:0]?.[0]??[-.6,0,.6][i])*(i==1?0:1)+(i==1?-level().slots.reduce((s,q)=>s+q[0],0)*A*.4:0),i==1?HB-78:HB-26-(level().slots[i>1?1:0]?.[1]||0)),inv:0,hp:CFG.heroHp,max:CFG.heroHp,look:{hair:['#8a4b22','#3b2a24','#e3a548'][i],hat:0},size:1.08,skin:skin(),coat:SKINS[skin()].coat,dark:SKINS[skin()].dark,hat:SKINS[skin()].hat,idle:R(1,3),step:0,stun:0,reload:0,charge:0,held:false,arm:0,down:0,flash:0}}
// у каждого своё лицо
const face=k=>({skin:any(['#ffcfae','#f6bd95','#ffe0c8','#d99a6c','#a86f48']),hair:any(['#3b2a24','#8a4b22','#e3a548','#c2452d','#6b6f86']),cut:R(0,3)|0,eyes:R(0,4)|0,brow:R(0,3)|0,nose:R(0,3)|0,extra:k=='big'?any(['beard','stache','beard']):any(['','','freckles','plaster','tooth','braces']),hat:R(0,3)|0});
function foe(k){const t=CFG.types[k];return{team:1,k,...t,look:face(k),max:t.hp,...at(R(-A,A),B+R(34,60)),tx:0,ty:0,wait:0,step:0,stun:0,arm:0,wind:0,cd:R(1.4,4),down:0,flash:0,born:R(0,1.6)}}
function goal(o){
  let p=null;o.hide=false;
  if(Math.random()<(o.k=='big'?.3:.62)){ // бежит к свободному месту за целым столбиком
    const spots=[];
    for(const w of G.walls)if(w.team){const e=inv(w.x,w.y);for(let i=0;i<w.n;i++)if(w.col[i]>0){const q=at(e.a+(i+.5)*w.w/w.n-w.w/2,e.b+R(18,28));
      if(!G.foes.some(f=>f!=o&&f.hp>0&&Math.hypot(f.tx-q.x,f.ty-q.y)<17))spots.push(q)}}
    if(spots.length){p=spots[Math.random()*spots.length|0];o.hide=true}
  }
  p=p||at(R(-A,A),o.k=='fast'?R(EB-26,B):R(EB+22,B));o.tx=clamp(p.x,14,W-14);o.ty=p.y}
// обычные бойцы не возвращаются после потери, их докупают; премиум-герои постоянные
const crewSize=()=>skin()=='red'?clamp(S().team,1,3):3;
const crewSlots=()=>[[],[0],[0,2],[0,1,2]][crewSize()];
const crewIcons=n=>'<span class="crew" role="img" aria-label="Бойцов: '+n+' из 3">'+[0,1,2].map(i=>'<img src="'+icon('skin-'+skin())+'" alt="" class="'+(i<n?'':'gone')+'">').join('')+'</span>';
// враги идут волнами: толпа выходит из леса строем; следующая волна, когда от прошлой почти никого не осталось
const kinds=l=>[...new Set(l.waves.flatMap(w=>Object.keys(w)))];
function nextRush(){
  const all=level().waves,w=all[G.rush++],list=Object.entries(w).flatMap(([k,n])=>Array(n).fill(k)).sort(()=>Math.random()-.5),n=list.length;
  list.forEach((k,i)=>{const o=foe(k),p=at(A*((i+.5)/n*1.7-.85)+R(-8,8),B+26+i%2*22);o.x=p.x;o.y=p.y;o.born=0;o.march=1;o.cd=R(2.2,5);goal(o);G.foes.push(o)});
  G.fire=Math.max(G.fire,2);
  if(G.rush>1){G.banner=1.6;Sound.win();buzz('medium')}
  hud();
}
function startLevel(n){
  G.wave=n;G.mode='play';G.calm=0;const lv=level(),d=S();G.got=0;G.mult=d.st[n-1]?CFG.replay:1;
  layout();G.heroes=crewSlots().map(hero);G.balls=[];G.foes=[];G.bits=[];G.pops=[];G.hats=[];G.say=null;G.talk=1.5;G.banner=2;G.ult=.5;G.fx=null;G.volley=0;G.fire=1.6;G.next=0;held.clear();
  if(d.tea){for(const h of G.heroes)h.hp=h.max=CFG.heroHp+1;d.tea=0;Save.put()}
  setWalls();
  G.igloos=(lv.igloos||[]).map(([a,b,stock],i)=>({...at(A*a,EB+(B-40-EB)*b),hp:CFG.iglooHp,max:CFG.iglooHp,stock,cd:3+i*2.5,hit:0}));
  G.plow=lv.plow?{a:-A*2.6,dir:1,wait:4,x:-99,y:-99}:null;
  G.npc=lv.npc?{...makeNpc(lv.npc),t:0}:null;
  G.rush=0;nextRush();
  hud();G.mode='play';$('ov').hidden=true;$('map').hidden=true;$('hud').hidden=false;
  const p=skin();$('ult').hidden=p=='red';if(p!='red'){$('ult').innerHTML=img('pow-'+p);$('ult').setAttribute('aria-label','Суперсила: '+SKINS[p].pow);ultUI()}
}
function hud(){$('wv').textContent=G.wave;$('rush').innerHTML=G.mode=='map'?'':level().waves.map((_,i)=>'<i class="'+(i<G.rush?'on':'')+'"></i>').join('');$('rush').setAttribute('aria-label','Волна '+G.rush+' из '+level().waves.length);$('sc').textContent=S().coins}
function earn(n){n=Math.ceil(n*G.mult);G.got+=n;S().coins+=n;hud();return n}
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.500 9.500l6.600-.9z"/></svg>';
// звёзды дробные: n от 0 до 3, последняя закрашена частично
const stars=n=>'<span class="stars" role="img" aria-label="Звёзд: '+String(Math.round(n*10)/10).replace('.',',')+' из 3">'+[0,1,2].map(i=>{const f=clamp(n-i,0,1);return'<i>'+STAR+(f>.01?'<u style="width:'+(f>.99?100:(10+f*80).toFixed(0))+'%">'+STAR+'</u>':'')+'</i>'}).join('')+'</span>';
let onGo=null,onAlt=null;
// иконки рисует сама игра, поэтому они совпадают с тем, что на поле
const icons={};
function icon(k){
  if(icons[k])return icons[k];
  const c=document.createElement('canvas'),keep=[g,TH];c.width=c.height=168;g=c.getContext('2d');TH=THEMES.day;g.scale(168/64,168/64);
  const o=CFG.types[k],sk=k.startsWith('skin-')&&k.slice(5);
  if(k=='wall'){const w=newWall(30,48,'121',1);w.w*=1;g.translate(32,40);g.scale(.74,.74);g.translate(-30,-42);wall(w)}
  else if(k=='gun'){g.translate(32,50);g.scale(.82,.82);gun({x:2,y:0,kick:0})}
  else if(k=='tea'){el(31,54,20,5,TH.sh);rr(14,28,30,26,8,'#e0313c');rr(35,28,9,26,6,'#b31f35');g.strokeStyle='#e0313c';g.lineWidth=5;g.beginPath();g.arc(46,39,7,-1.5,1.5);g.stroke();el(29,29,15,4.5,'#fff');el(29,29.5,12.5,3.2,'#a9592b');for(const x of[23,33])line(3,'#b9b4e6',[x,22],[x+3,17],[x,12],[x+3,7]);heart(29,42,.9,'#fff')}
  else if(k=='pow-spider'){el(32,32,27,27,'#6d4f8f');web(32,32,24,'#fff',2.6)}
  else if(k=='pow-oil'){el(32,32,27,27,'#ff8a3c');g.fillStyle='#1d1b26';g.beginPath();g.moveTo(33,10);g.bezierCurveTo(39,24,48,28,48,38);g.bezierCurveTo(48,56,16,56,16,38);g.bezierCurveTo(16,28,27,24,33,10);g.fill();arc(32,38,10,2.3,3.9,3,'#7a4fd0')}
  else if(k=='pow-capy'){el(32,32,27,27,'#ffb84a');g.fillStyle='#fff';g.beginPath();g.moveTo(32,12);g.lineTo(49,18);g.quadraticCurveTo(50,42,32,53);g.quadraticCurveTo(14,42,15,18);g.fill();heart(32,31,1.25,'#e0313c')}
  else if(k=='pow-dino'){el(32,32,27,27,'#4fb06a');el(32,41,12,9,'#fff');for(const[x,y]of[[18,29],[27,20],[38,20],[47,29]])el(x,y,5,6.5,'#fff')}
  else if(k=='pow-robot'){el(32,32,27,27,'#5b7fc0');for(const[x,y,q]of[[20,42,5],[29,31,6.5],[41,21,8]]){el(x,y,q,q,'#fff');line(3,'#bcd3f5',[x-q-2,y+q+1],[x-q-8,y+q+7])}}
  else if(k=='igloo'){g.translate(32,44);g.scale(.74,.74);igloo({x:0,y:0,hit:0,hp:1,max:1,stock:1})}
  else if(k=='plow'){g.translate(30,38);g.scale(.56,.56);plow({x:0,y:0,dir:1})}
  else if(k=='ice'){el(32,40,26,14,'#fff');el(32,40,23,11.500,'#a9d8f2');line(2,'#fff',[20,38],[30,34],[38,40],[46,37]);line(6,'#e0313c',[24,14],[26,28],[42,30]);line(2.5,'#5b6285',[20,35],[46,35])}
  else if(k=='wind'){line(4,INK,[14,56],[14,12]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(14,12);g.quadraticCurveTo(34,8,54,20);g.lineTo(52,28);g.quadraticCurveTo(34,30,14,30);g.fill();rr(26,11,7,18,1,'#fff')}
  else if(k=='lose'){g.translate(32,58);g.scale(1.02,1.02);folk(0,0,{mood:'sad',coat:'#e0313c',dark:'#ab1c35',hat:'#fff',hatless:1,look:{skin:'#ffcfae',hair:'#8a4b22',cut:1,eyes:0,brow:1,nose:1,extra:'',hat:0}})}
  else if(sk){g.translate(32,59);man({...hero(1),bald:0,skin:sk,...SKINS[sk],size:1.02,x:0,y:0,npc:1,duck:0,held:false})}
  else if(o){const s=(k=='big'?.9:1.05);g.translate(32,59);g.scale(s,s);man({team:1,npc:1,k,...o,size:1,max:o.hp,x:0,y:0,wait:0,step:0,stun:0,arm:0,wind:0,flash:0,down:0,born:0,duck:0,look:{skin:'#ffcfae',hair:'#8a4b22',cut:0,eyes:0,brow:1,nose:1,extra:k=='big'?'beard':'',hat:0}})}
  [g,TH]=keep;return icons[k]=c.toDataURL();
}
const heart=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-14,-1,-7,-10,0,-4);g.bezierCurveTo(7,-10,14,-1,0,8);g.fill();g.restore()};
const img=(k,alt)=>'<img src="'+icon(k)+'" alt="'+(alt||'')+'">';
const I={ // контурные значки кнопок
  play:'<svg viewBox="0 0 24 24" class="fill"><path d="M7 4.500v15l12.500-7.500z"/></svg>',
  map:'<svg viewBox="0 0 24 24"><path d="M12 2.500 7 9.500h2.500L5 15.500h3L4 20.500h16l-4-5h3l-4.500-6H17zM12 20.500v2.500"/></svg>',
  shop:'<svg viewBox="0 0 24 24"><path d="M3 4h3l2.500 11h9.500l2.500-8H7M9.500 19.500v.1M17 19.500v.1"/></svg>',
  again:'<svg viewBox="0 0 24 24"><path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600L4 9M4 4v5h5"/></svg>',
  no:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  yes:'<svg viewBox="0 0 24 24"><path d="M4.500 12.500 10 18 20 6.500"/></svg>',
  egg:'<svg viewBox="0 0 24 24"><path d="M12 3c4 0 7 6 7 10.500a7 7 0 0 1-14 0C5 9 8 3 12 3zM5.500 12l3-2 3.500 2 3.500-2 3 2"/></svg>',
  coin:'<svg viewBox="0 0 24 24" class="coin"><ellipse cx="12" cy="18" rx="9" ry="4"/><ellipse cx="12" cy="14" rx="9" ry="4"/><ellipse cx="12" cy="10" rx="9" ry="4"/><ellipse cx="12" cy="6.500" rx="9" ry="4"/></svg>',
  hp:'<svg viewBox="0 0 24 24" class="hpi"><path d="M12 20.500C-3 11 6 1.500 12 7.500 18 1.500 27 11 12 20.500z"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" class="bolt"><path d="M13.500 2.500 5 13.500h6l-1.500 8 9-11.500h-6.500z"/></svg>',
  aim:'<svg viewBox="0 0 24 24" class="aim"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>',
  book:'<svg viewBox="0 0 48 48" class="stall"><path d="M10 6h26a3 3 0 0 1 3 3v33H13a5 5 0 0 1-5-5V8a2 2 0 0 1 2-2z" fill="#43b9f0"/><path d="M8 37a5 5 0 0 1 5-5h26v10H13a5 5 0 0 1-5-5z" fill="#fff"/><path d="M19 15a5 5 0 1 1 7 4.500c-1.600.8-2.300 1.500-2.300 3.500"/><path d="M23.700 27.300v.1"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M14.500 5 7.500 12l7 7"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3M5.500 11h13v9h-13z"/></svg>',
  stall:'<svg viewBox="0 0 48 48" class="stall"><path d="M8 22h32v20H8z" fill="#fff"/><path d="M14 28h12v14H14z" fill="#8a5a3c"/><path d="M30 28h6v7h-6z" fill="#8fd0ee"/><path d="M9 7h30l5 13H4z" fill="#fff"/><path d="M9 7h6l-3 13H4zM21 7h6l1.500 13h-9zM33 7h6l5 13h-8z" fill="#e0313c" stroke="none"/><path d="M9 7h30l5 13a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z"/></svg>'
};
function card(top,go,onG,alt,onA,withShop){
  $('txt').innerHTML=top;const b=(e,[k,label])=>{e.innerHTML=I[k];e.setAttribute('aria-label',label)};
  b($('go'),go);$('alt').hidden=!alt;if(alt)b($('alt'),alt);onGo=onG;onAlt=onA;$('buy').hidden=!withShop;$('ov').hidden=false;badge();
}
// красная точка на ларьке: на что-то уже хватает
function badge(){const d=S(),c=d.coins,u=d.up,w=CFG.wallCost[u.wall],q=CFG.gunCost[u.gun],on=w<=c||q<=c||(d.team<3&&skin()=='red'&&CFG.crewCost<=c)||Object.entries(SKINS).some(([k,s])=>s.cost&&s.cost<=c&&!d.own.includes(k));
  for(const e of document.querySelectorAll('.stallbtn'))e.classList.toggle('dot',!!on)}
const got=()=>'<div class="got">+'+G.got+I.coin+'</div>';
function pause(){if(G.mode!='play')return;G.mode='pause';drop();card('',['play','Продолжить'],()=>{G.mode='play';$('ov').hidden=true},['map','На карту'],openMap)}
// звёзды = доля оставшегося здоровья отряда; лишняя жизнь от чая прощает одно попадание
const rate=()=>3*G.heroes.reduce((a,h)=>a+clamp(h.hp,0,CFG.heroHp),0)/(G.heroes.length*CFG.heroHp);
// почему столько звёзд: каждый боец и его оставшиеся жизни
const report=()=>'<div class="report">'+G.heroes.map(h=>'<div role="img" aria-label="Жизни: '+Math.max(0,h.hp)+' из '+h.max+'"><img src="'+icon('skin-'+h.skin)+'" alt="" class="'+(h.hp>0?'':'gone')+'"><span>'+Array.from({length:h.max},(_,i)=>'<i class="'+(i<h.hp?'on':'')+'">'+I.hp+'</i>').join('')+'</span></div>').join('')+'</div>';
function win(){
  const d=S(),n=rate(),i=G.wave-1,last=G.wave==LEVELS.length;
  d.st[i]=Math.max(d.st[i]||0,n);d.lv=Math.max(d.lv,Math.min(LEVELS.length,G.wave+1));Save.put();G.mode='shop';$('ult').hidden=true;drop();
  card(stars(n)+report()+got(),last?['map','На карту']:['play','Следующий уровень'],last?openMap:()=>startLevel(G.wave+1),last?null:['map','На карту'],openMap,1);
}
// обычный отряд выбит целиком: забег окончен, снова первый уровень и трое новых бойцов.
// монеты, покупки, пасхалки и открытые страницы вики остаются
function endRun(){const d=S();d.seen=Math.max(d.seen,d.lv);d.lv=1;d.st=[];d.team=3;pick=1;Save.put()}
function lose(){
  const over=skin()=='red',n=G.wave;G.mode='over';$('ult').hidden=true;drop();if(over)endRun();else Save.put();
  const sad='<div class="lose">'+img('lose','Поражение')+'</div>';
  if(over)card('<h2 class="end">Игра окончена</h2>'+sad+'<div class="got"><svg viewBox="0 0 24 24"><path d="M6 21V4h12l-3 4.500 3 4.500H6"/></svg>'+n+'<s></s>+'+G.got+I.coin+'</div>',['again','Начать сначала'],openMap,null,null,0);
  else card(sad+got(),['again','Ещё раз'],()=>startLevel(G.wave),['map','На карту'],openMap,1);
  try{tg?.HapticFeedback?.notificationOccurred('error')}catch(e){}
}
/* ---------- Магазин: отдельный экран, на каждой картинке видно, что даёт покупка ---------- */
const scenes={};
function scene(k){
  if(scenes[k])return scenes[k];
  const c=document.createElement('canvas'),keep=[g,TH];c.width=480;c.height=300;g=c.getContext('2d');TH=THEMES.day;g.scale(3,3);
  const me=(x,y,o)=>man({...hero(1),bald:0,stun:0,skin:'red',...SKINS.red,size:1,x,y,npc:1,held:false,...o}),
    bad=(x,y,o)=>folk(x,y,{coat:'#12958c',dark:'#0b6d70',...o}),
    ball=(x,y,q=5)=>{el(x,y,q+1,q+1,'#8f83c9');el(x-.4,y-.5,q,q,'#fff')},
    fly=(x,y,dx,dy,q)=>{for(let i=1;i<4;i++)line(2.4,['#b9b0e4','#cfc8ee','#e2ddf6'][i-1],[x+dx*(i*9),y+dy*(i*9)],[x+dx*(i*9+5),y+dy*(i*9+5)]);ball(x,y,q)},
    boom=(x,y)=>{for(let i=0;i<9;i++){const a=i*TAU/9;el(x+Math.cos(a)*(9+i%3*3),y+Math.sin(a)*(8+i%2*4),3.4,3.4,'#c0b6ea');el(x+Math.cos(a)*(9+i%3*3)-.5,y+Math.sin(a)*(8+i%2*4)-.5,2.7,2.7,'#fff')}},
    H=(x,y,o)=>me(x,y,{skin:k,...SKINS[k],...o});
  if(k.startsWith('wall')){const m=MINE[k[4]-1];g.translate(6,m[0]=='333'?26:10);g.scale(.72,.72);if(m[1])wall({...newWall(132,58,m[1],0)});if(m[1])me(168,82,{duck:m[1]=='111'?1:0});wall({...newWall(58,84,m[0],0)});me(96,108,{duck:m[0]=='111'?1:0})}
  else if(k=='gun'){g.save();g.translate(112,88);g.scale(1.15,1.15);gun({x:0,y:0,kick:0});g.restore();fly(76,42,.6,.55);bad(40,72,{mood:'ouch',hatless:1});boom(47,38)}
  else if(k=='tea'){me(52,88);g.save();g.translate(72,30);g.scale(1.05,1.05);el(31,54,20,5,TH.sh);rr(14,28,30,26,8,'#e0313c');g.strokeStyle='#e0313c';g.lineWidth=5;g.beginPath();g.arc(46,39,7,-1.5,1.5);g.stroke();el(29,29,15,4.5,'#fff');el(29,29.5,12.5,3.2,'#a9592b');for(const x of[23,33])line(3,'#b9b4e6',[x,22],[x+3,17],[x,12],[x+3,7]);g.restore();heart(50,20,1.5,'#e0313c');line(3.4,INK,[27,20],[35,20]);line(3.4,INK,[31,16],[31,24])}
  else if(k=='crew'){me(38,86);me(80,92);g.globalAlpha=.3;me(122,86);g.globalAlpha=1;el(134,34,13,13,'#12958c');line(4.500,'#fff',[127,34],[141,34]);line(4.500,'#fff',[134,27],[134,41])}
  else if(k=='red'){me(40,86);me(80,92,{held:0});me(120,86)}
  else if(k=='spider'){H(116,92,{size:1.25});for(const[x,y]of[[34,62],[66,84]]){bad(x,y,{mood:'fear'});web(x,y-26,25,'#8f7fc4',3);web(x,y-26,25,'#fff',1.8)}line(1.8,'#b9b0e4',[96,58],[82,56]);line(1.8,'#b9b0e4',[96,64],[56,40])}
  else if(k=='oil'){H(122,92,{size:1.25});g.fillStyle='#1d1b26';g.beginPath();g.moveTo(104,94);g.bezierCurveTo(84,92,86,54,62,46);g.bezierCurveTo(74,58,64,64,56,62);g.bezierCurveTo(66,76,54,82,46,80);g.bezierCurveTo(56,92,76,98,104,94);g.fill();arc(78,78,14,3.3,4.6,3,'#7a4fd0');arc(78,78,9,3.3,4.5,3,'#2fb5c9');
    for(const[x,y,a,q]of[[26,72,-.4,15],[40,40,.5,13],[18,42,.2,11],[48,64,.9,9]]){g.save();g.translate(x,y);g.rotate(a);rr(-q/2-1,-q/2-1,q+2,q+2,2,'#bfb3e6');rr(-q/2,-q/2,q-2,q-2,2,'#fff');g.restore()}}
  else if(k=='capy'){H(80,92,{size:1.25});arc(80,60,37,0,TAU,4,'#ffb84a');g.globalAlpha=.18;el(80,60,37,37,'#ffb84a');g.globalAlpha=1;ball(30,34);boom(43,42);ball(134,40);boom(120,46);heart(128,78,1.2,'#e0313c');heart(31,76,1.2,'#e0313c')}
  else if(k=='dino'){for(let i=0;i<3;i++){g.strokeStyle='#4fb06a';g.lineWidth=3.5-i*.6;g.beginPath();g.ellipse(112,92,22+i*22,9+i*8,0,Math.PI*.7,Math.PI*1.5);g.stroke()}H(118,90,{size:1.35});bad(30,58,{down:.2,hatless:1});bad(62,46,{mood:'ouch',hatless:1})}
  else if(k=='robot'){H(122,92,{size:1.25});for(const[x,y,q]of[[92,56,6],[72,44,5.5],[78,70,6],[54,58,5]])fly(x,y,.75,.35,q);bad(26,66,{mood:'fear'})}
  [g,TH]=keep;return scenes[k]=c.toDataURL();
}
let shopBack=null;
function openShop(back){shopBack=back;$('store').hidden=false;$('list').scrollTop=0;shop()}
function shop(){
  const d=S(),u=d.up,cur=skin(),pips=n=>'<span class="pips">'+[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span>';
  const price=(id,c,label)=>'<button id="'+id+'" class="price"'+(c>d.coins?' disabled':'')+' aria-label="'+label+', цена '+c+'">'+(c>d.coins?I.lock:'')+c+I.coin+'</button>';
  const item=(k,name,mid,btn,cls='')=>'<article class="'+cls+'"><img src="'+scene(k)+'" alt=""><div><h3>'+name+'</h3>'+mid+btn+'</div></article>';
  const done='<span class="done">'+I.yes+'</span>',w=CFG.wallCost[u.wall],q=CFG.gunCost[u.gun];
  const wl='wall'+Math.min(5,u.wall+1);
  let h=item('crew','Боец','<span class="pips">'+[0,1,2].map(i=>'<i class="'+(i<d.team?'on':'')+'"></i>').join('')+'</span>',d.team<3?price('buy-crew',CFG.crewCost,'Новый боец'):done)+item(wl,'Стенка',pips(u.wall),w?price('buy-wall',w,'Стенка'):done)+item('gun','Пушка',pips(u.gun)+'<span class="ammo" role="img" aria-label="Снежков на бой: '+CFG.gunAmmo[Math.min(4,u.gun)]+'">'+'<i></i>'.repeat(CFG.gunAmmo[Math.min(4,u.gun)])+'</span>',q?price('buy-gun',q,'Пушка'):done)+item('tea','Чай','<span class="once">на 1 бой</span>',d.tea?done:price('buy-tea',CFG.teaCost,'Чай, плюс жизнь'));
  h+='<h2>Герои</h2>';
  for(const k in SKINS){const v=SKINS[k],own=!v.cost||d.own.includes(k);if(k=='red'&&!d.own.length)continue;
    h+=item(k,v.name,v.pow?'<span class="pow"><img src="'+icon('pow-'+k)+'" alt="">'+v.pow+'</span>':'',k==cur?done:own?'<button id="wear-'+k+'" class="price wear" aria-label="Выбрать: '+v.name+'">'+I.play+'</button>':price('skin-'+k,v.cost,v.name),k==cur?'cur':'')}
  $('list').innerHTML=h;$('cash').textContent=d.coins;
  const paid=()=>{Save.put();Sound.buy();hud();shop()},on=(id,c,f)=>{const e=$(id);if(e)e.onclick=()=>{if(d.coins<c)return;d.coins-=c;f();paid()}};
  on('buy-crew',CFG.crewCost,()=>d.team=Math.min(3,d.team+1));on('buy-wall',w,()=>u.wall++);on('buy-gun',q,()=>u.gun++);on('buy-tea',CFG.teaCost,()=>d.tea=1);
  for(const k in SKINS){on('skin-'+k,SKINS[k].cost,()=>{d.own.push(k);d.skin=k});on('wear-'+k,0,()=>d.skin=k)}
}
/* ---------- Вики: числа берутся прямо из CFG ---------- */
const WIKI={kid:['Дворовый','Кидает как умеет'],fast:['Шустрый','Бегает, но мажет'],big:['Здоровяк','Крошит стенки'],goose:['Гусь','Поймай, если сможешь'],fan:['Воздухан','Обещает, но не попадает'],capy:['Капибара','Почти не кружится голова'],yeti:['Йети','Кидает по три снежка'],igloo:['Иглу','Выпускает врагов'],plow:['Снегосос','Глотает снежки']};
const firstSeen=k=>LEVELS.findIndex(l=>kinds(l).includes(k)||k=='igloo'&&l.igloos||k=='plow'&&l.plow)+1;
function openWiki(){
  const five=(v,steps)=>1+steps.filter(x=>v>=x).length,dots=n=>[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('');
  const row=(ic,label,n,max)=>'<p role="img" aria-label="'+label+': '+n+(max?' из '+max:'')+'">'+ic+(max?'<span class="pips">'+dots(n)+'</span>':'<b>'+n+'</b>')+'</p>';
  // награда, а не цена: плюс и зелёная плашка, вся сумма за врага вместе с попаданиями
  const prize=n=>'<p class="prize" role="img" aria-label="Награда за победу: '+n+'"><b>+'+n+'</b>'+I.coin+'</p>';
  $('wlist').innerHTML=Object.entries(WIKI).sort((a,b)=>firstSeen(a[0])-firstSeen(b[0])).map(([k,[name,trait]])=>{
    const seen=firstSeen(k)<=Math.max(S().lv,S().seen),t=CFG.types[k];
    if(!seen)return'<article class="foe dark"><img src="'+icon(k)+'" alt="Ещё не встречался"><div><h3>?</h3><span class="lv">'+I.lock+firstSeen(k)+'</span></div></article>';
    const st=t?row(I.hp,'Жизни',t.hp)+row(I.bolt,'Скорость',five(t.speed,[28,40,60,100]),5)+row(I.aim,'Меткость',five(-t.aim,[-2,-1.5,-1.1,-.75]),5)+prize(t.pts+10*t.hp)
      :k=='igloo'?row(I.hp,'Прочность',CFG.iglooHp)+prize(CFG.iglooPts):'';
    return'<article class="foe"><img src="'+icon(k)+'" alt=""><div><h3>'+name+'</h3><span class="trait">'+trait+'</span><div class="stats">'+st+'</div></div></article>'}).join('');
  $('wiki').hidden=false;$('wlist').scrollTop=0;
}
function egg(n){
  const d=S(),i=G.wave-1;G.say={o:n,t:n.say,l:3,npc:1};G.talk=3;
  if(!d.eg[i]){d.eg[i]=1;d.coins+=CFG.eggPts;Save.put();hud();const p=npcAt(n);pop(p.x,p.y-20,'+'+CFG.eggPts);Sound.buy()}
}

/* ---------- Карта уровней ---------- */
// уровни висят на ёлке лампочками: гирлянда идёт снизу вверх, туда-обратно
const BULBS=[[16,87],[39,91],[62,91],[84,86],[74,68],[50,72],[27,67],[33,49],[51,53],[68,48],[59,31],[42,29]];
const HUE=['#ff4d57','#ffc21f','#43b9f0','#ff7ac0'];
let pick=1;
function openMap(){
  if(S().team<1)endRun(); // вышли или закрыли игру сразу после потери последнего
  $('ult').hidden=true;G.mode='map';drop();$('ov').hidden=true;$('store').hidden=true;$('wiki').hidden=true;$('hud').hidden=true;$('map').hidden=false;pick=clamp(pick,1,S().lv);drawMap();
}
function drawMap(sure){
  const d=S(),pts=BULBS.slice(0,LEVELS.length);
  // плавный провод через все лампочки, провисает между ними
  const wire=q=>q.map((p,i)=>{if(!i)return'M'+p;const o=q[i-1],turn=Math.abs(p[1]-o[1])>12,x=(o[0]+p[0])/2;return turn&&i<q.length-1?'C'+[o[0]+(o[0]>50?9:-9),o[1]-5,p[0]+(p[0]>50?14:-14),p[1]+6,p[0],p[1]]:'Q'+[x,(o[1]+p[1])/2+4,p[0],p[1]]}).join('');
  $('trail').innerHTML='<path class="base" d="'+wire([...pts,[50,9]])+'"/><path class="done" d="'+wire(pts.slice(0,d.lv))+'"/>';
  $('top').classList.toggle('on',(d.st[LEVELS.length-1]||0)>0);
  $('nodes').innerHTML=LEVELS.map((l,i)=>{const n=i+1,p=pts[i],lock=n>d.lv,st=d.st[i]||0;
    return'<button id="lv'+n+'" class="'+(n==pick?'cur ':'')+(lock?'lock':st?'lit':'next')+'" style="left:'+p[0]+'%;top:'+p[1]+'%;--c:'+HUE[i%4]+'"'+(lock?' disabled':'')+' aria-label="Уровень '+n+', '+l.name+(lock?', закрыт':'')+'"><b>'+n+'</b>'+(st?stars(st):'')+'</button>'}).join('');
  LEVELS.forEach((_,i)=>$('lv'+(i+1)).onclick=()=>{pick=i+1;drawMap()});
  const l=LEVELS[pick-1],sh=$('sheet');$('purse').textContent=d.coins;
  if(sure){sh.innerHTML='<p class="ask">Начать заново?</p><div class="row"><button id="no" aria-label="Нет, оставить прогресс">'+I.no+'</button><button id="yes" class="warn" aria-label="Да, стереть прогресс">'+I.yes+'</button></div>';
    $('no').onclick=()=>drawMap();$('yes').onclick=()=>{Save.reset();pick=1;hud();drawMap()};return}
  const extra=[l.ice&&'ice',l.igloos&&'igloo',l.plow&&'plow',l.wind&&'wind'].filter(Boolean),NAME={kid:'обычные',fast:'шустрые',big:'здоровяки',goose:'гуси',fan:'воздуханы',capy:'капибары',yeti:'йети',ice:'лёд',igloo:'иглу',plow:'снегосос',wind:'ветер'};
  sh.innerHTML='<div class="who" aria-label="'+l.name+'">'+crewIcons(crewSize())+'<u></u>'+kinds(l).map(k=>'<span>'+img(k,NAME[k])+'</span>').join('')+extra.map(k=>'<span class="ex">'+img(k,NAME[k])+'</span>').join('')+(d.eg[pick-1]?'<em role="img" aria-label="Пасхалка найдена">'+I.egg+'</em>':'')+'</div>'
    +'<div class="acts"><button id="toshop" class="stallbtn" aria-label="Магазин">'+I.stall+'</button><button id="towiki" class="stallbtn" aria-label="Вики: противники">'+I.book+'</button><button id="play" class="main" aria-label="Играть уровень '+pick+'">'+I.play+'<span>'+pick+'</span></button></div>';
  $('play').onclick=()=>startLevel(pick);
  $('toshop').onclick=()=>openShop(drawMap);$('towiki').onclick=openWiki;badge();$('towiki').classList.remove('dot');
}
function drop(){for(const h of held.values()){h.o.held=false;h.o.charge=0}held.clear()}

// замах растёт до максимума, откатывается назад и снова растёт, пока держишь палец
const power=h=>{const t=h.charge/CFG.charge%2;return t>1?2-t:t};
function range(h){return CFG.minRange+(B+12-inv(h.x,h.y).b-CFG.minRange)*power(h)}
const aim=h=>{const d=range(h);return[h.x+F.x*d,h.y+F.y*d]};
function toss(o,tx,ty,gun=0){
  if(G.wind){const k=G.wind*Math.hypot(tx-o.x,ty-o.y)/300;tx+=L.x*k;ty+=L.y*k}
  const d=Math.hypot(tx-o.x,ty-o.y);
  G.balls.push({x:o.x,y:o.y,sx:o.x,sy:o.y,tx,ty,z:26,p:0,d,dur:.3+d/(o.team?400:520),team:o.team,r:gun?4.5:o.k=='yeti'?11:o.k=='big'?8:5.5,dmg:1,gun});
  o.arm=.25;gun?sfx.gun():sfx.throw();
}
function puff(x,y,z,n,col='#fff'){for(let i=0;i<n;i++)G.bits.push({x,y,z,vx:R(-75,75),vy:R(-26,26),vz:R(20,130),r:R(1.6,4.2),l:R(.35,.75),col})}
function pop(x,y,t){G.pops.push({x,y,t,l:.9})}
function hurt(o,b){
  o.hp-=b.dmg;o.flash=.14;o.wind=0;puff(b.x,b.y,b.z,14);o.team?sfx.foe():sfx.me();o.charge=0;o.ouch=.55;o.laugh=0;hatOff(o,b);
  if(o.team){const n=earn(o.hp<=0?10+o.pts:10);if(o.hp<=0)pop(o.x,o.y-58,'+'+n);o.stun=Math.max(o.stun,b.gun?CFG.gunStun:o.calm?.45:CFG.foeDizzy);if(!o.calm&&Math.random()<.3)say(o,any(LINES.hit));buzz('light')}
  else{if(o.hp<=0&&o.skin=='red'){S().team=Math.max(0,S().team-1);Save.put()}o.stun=CFG.dizzy;o.inv=.9;G.shake=calm?0:.22;for(const f of alive(G.foes))if(!f.stun&&!f.calm&&Math.random()<.7)f.laugh=R(.9,1.6);const w=any(alive(G.foes).filter(f=>f.laugh));if(w)say(w,any(LINES.win));buzz('heavy')}
  if(o.hp<=0){o.down=.001;for(const[k,h]of held)if(h.o==o)held.delete(k);o.held=false}
  hud();
}

/* ---------- Иглу, снегосос, ветер, шапки, реплики ---------- */
function say(o,t,force){if(!force&&(G.talk>0||calmTalk))return;G.talk=2.2;G.say={o,t,l:1.9}}
const calmTalk=false,any=a=>a[Math.random()*a.length|0];
const LINES={hit:['Ай!','За шиворот!','Шапка!','Я маме скажу','Да ты шуешь!'],win:['Ха!','Попался!','Изи','Сикс-севен!'],fan:['Щас как дам!','Завтра точно попаду','У меня всё схвачено'],capy:['Можно. А зачем?','Ну снег. Ну и что'],goose:['ГА!'],yeti:['Р-р-р!','Кто топтал мой снег?'],plow:['Осторожно, засосёт']};
const POWER={
  spider(){for(const o of alive(G.foes)){o.stun=Math.max(o.stun,4);o.web=4;o.wind=0}},
  oil(){for(const w of G.walls)if(w.team)w.col.forEach((c,i)=>{if(c){w.dmg[i]=w.hp;const p=inv(w.x,w.y),q=at(p.a+(i+.5)*COLW-w.w/2,p.b);smash(w,i,{x:q.x,y:q.y,z:c*w.bh,r:5})}});for(const o of alive(G.foes))o.stun=Math.max(o.stun,1.6)},
  capy(){for(const h of alive(G.heroes)){h.hp=Math.min(h.max,h.hp+1);h.stun=0;h.inv=h.guard=6;pop(h.x,h.y-70,'+1')}},
  dino(){G.shake=calm?0:.6;for(const o of alive(G.foes))hurt(o,{dmg:1,x:o.x,y:o.y,z:34});for(const i of G.igloos)for(let j=0;j<3&&i.hp>0;j++)hitIgloo(i,{x:i.x+R(-15,15),y:i.y,z:R(15,35)});sfx.crash()},
  robot(){G.volley=14}
};
function ult(){if(G.mode!='play'||G.ult<1||skin()=='red')return;G.ult=0;G.fx={k:skin(),t:0};POWER[skin()]();Sound.win();buzz('heavy');ultUI()}
function ultUI(){const b=$('ult');b.style.setProperty('--k',(G.ult*360|0)+'deg');b.classList.toggle('ready',G.ult>=1)}
function world(dt){
  if(skin()!='red'&&G.ult<1){G.ult=Math.min(1,G.ult+dt/CFG.ultTime);ultUI()}
  if(G.fx&&(G.fx.t+=dt)>1.1)G.fx=null;
  for(const o of G.foes)o.web=o.stun?Math.max(0,(o.web||0)-dt):0;
  for(const h of G.heroes)h.guard=Math.max(0,(h.guard||0)-dt);
  if(G.volley>0&&(G.vcd=(G.vcd||0)-dt)<=0){G.vcd=.16;G.volley--;const a=alive(G.foes).filter(o=>!(o.born>0)),t=any(a.filter(o=>!safe(o)))||any(G.igloos.filter(i=>i.hp>0))||any(a),h=any(alive(G.heroes));if(t&&h)toss(h,t.x+R(-9,9)+F.x*8,t.y+R(-9,9)+F.y*8)}
  G.talk=Math.max(0,(G.talk||0)-dt);
  G.wind=level().wind?Math.sin(G.t*.45)*34:0;
  for(const o of G.foes){o.laugh=Math.max(0,(o.laugh||0)-dt);o.ouch=Math.max(0,(o.ouch||0)-dt);
    o.fear=G.balls.some(b=>!b.team&&b.p>.35&&Math.hypot(b.tx-o.x,b.ty-o.y)<44)}
  for(const h of G.hats){if(h.rest)continue;h.vz-=300*dt;h.z+=h.vz*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;if(h.z<=0){h.z=0;if(h.vz<-50){h.vz*=-.3;h.vx*=.4;h.vy*=.4;h.vr*=.3}else{h.rest=1;h.rot=R(-.35,.35)}}}
  // иглу выпускает подкрепление
  for(const i of G.igloos){i.hit=Math.max(0,i.hit-dt);if(i.hp<=0||!i.stock)continue;
    if((i.cd-=dt)<=0){i.cd=CFG.iglooEvery;if(alive(G.foes).length<CFG.maxFoes){i.stock--;i.pop=.5;const o=foe(Math.random()<.3?'fast':'kid');o.born=0;o.x=i.x-F.x*20;o.y=i.y-F.y*20;goal(o);G.foes.push(o)}}
    i.pop=Math.max(0,(i.pop||0)-dt)}
  // снегосос ездит по дороге между командами и глотает снежки
  const q=G.plow;if(q){q.a+=q.dir*62*dt;const e=A*2.6;if(Math.abs(q.a)>e){q.wait-=dt;q.a=e*Math.sign(q.a);if(q.wait<=0){q.dir=-Math.sign(q.a);q.wait=4}}const p=at(q.a,(EB+HB)/2);q.x=p.x;q.y=p.y}
  if(G.npc)G.npc.t+=dt;
}
function hatOff(o,b){if(o.bald||!o.team&&SKINS[o.skin].st==null||o.k=='fan'||o.k=='yeti')return;o.bald=1;const k=o.team?1:-1;
  G.hats.push({o,x:o.x,y:o.y,z:44*o.size,vx:F.x*k*R(20,55)+R(-35,35),vy:F.y*k*R(20,45),vz:R(90,140),rot:0,vr:R(-9,9),s:o.size*depth(o.y),coat:o.coat,hat:o.hat,st:o.team?o.k=='capy'?9:o.look.hat:SKINS[o.skin].st})}
function hitIgloo(i,b){
  i.hp--;i.hit=.18;puff(b.x,b.y,b.z,9);sfx.wall();if(i.hp>0){if(i.hp%4==0)for(let j=0;j<4;j++)chunk(i.x+R(-20,20),i.y,R(10,34));return}
  sfx.crash();sfx.crash();buzz('heavy');for(let j=0;j<22;j++)chunk(i.x+R(-26,26),i.y+R(-10,10),R(4,40));pop(i.x,i.y-50,'+'+earn(CFG.iglooPts));
}
const chunk=(x,y,z)=>G.bits.push({x,y,z,vx:R(-80,80),vy:R(-40,40),vz:R(60,170),r:R(4,7),l:R(.7,1.2),col:any(['#fff','#e6dffa'])});

function runGun(dt){
  const q=G.gun,sp=CFG.gunSpread,t=alive(G.foes).filter(o=>!(o.born>0)&&inv(o.x,o.y).b<B+8);if(!q||!q.ammo)return;q.kick=Math.max(0,q.kick-dt);q.cd-=dt;
  if(q.cd>0||!t.length)return;
  const o=any(t.filter(o=>!safe(o)))||any(t);
  toss({x:q.x+F.x*16,y:q.y+F.y*16,team:0},o.x+R(-sp,sp)+F.x*10,o.y+R(-sp,sp)+F.y*10,1);q.kick=.1;q.cd=CFG.gunEvery;q.ammo--;
}
function step(dt){
  G.t+=dt;G.banner=Math.max(0,G.banner-dt);G.shake=Math.max(0,G.shake-dt);G.fire-=dt;
  for(const o of [...G.heroes,...G.foes]){o.flash=Math.max(0,o.flash-dt);o.arm=Math.max(0,o.arm-dt);o.stun=Math.max(0,o.stun-dt);if(o.down)o.down+=dt}
  // наши
  for(const h of G.heroes){if(h.hp<=0)continue;h.reload=Math.max(0,h.reload-dt);h.inv=Math.max(0,h.inv-dt);h.go=0;
    if(h.held)h.idle=R(...CFG.idle);
    else if(!h.stun&&(h.idle-=dt)<=0){ // без присмотра кидает наугад
      h.idle=R(...CFG.idle);const t=any([...alive(G.foes).filter(o=>!(o.born>0)&&inv(o.x,o.y).b<B+6),...G.igloos.filter(i=>i.hp>0)]),e=CFG.idleMiss;
      if(t){const a=R(-e,e),b=R(-e,e);toss(h,t.x+a*L.x+b*F.x,t.y+a*L.y+b*F.y);h.auto=.3}}
    h.auto=Math.max(0,(h.auto||0)-dt);
    if(level().ice){ // на льду бойца несёт по инерции
      const on=h.held,dx=on?h.mx-h.x:0,dy=on?h.my-h.y:0,l=Math.hypot(dx,dy)||1,v=Math.min(l*4,h.stun?60:230),k=Math.min(1,dt*(on?4.5:1.5));
      h.vx=(h.vx||0)+(dx/l*v-(h.vx||0))*k;h.vy=(h.vy||0)+(dy/l*v-(h.vy||0))*k;
      const q=inv(h.x+h.vx*dt,h.y+h.vy*dt),p=at(clamp(q.a,-A,A),clamp(q.b,-B,HB-16));h.x=p.x;h.y=p.y;h.go=Math.hypot(h.vx,h.vy)>12?1:0;h.step+=h.go*dt*7;unstick(h);
      if(on&&!h.reload&&!h.stun)h.charge+=dt;continue}
    if(!h.held)continue;
    const dx=h.mx-h.x,dy=h.my-h.y,l=Math.hypot(dx,dy),v=(h.stun?60:230)*dt; // с кружащейся головой только бредёт
    if(l>1){const k=Math.min(1,v/l);h.x+=dx*k;h.y+=dy*k;if(l>3){h.step+=dt*13;h.go=1}unstick(h)}
    if(!h.reload&&!h.stun)h.charge+=dt}
  runGun(dt);world(dt);
  // толпа
  const targets=alive(G.heroes);
  for(const o of G.foes){
    if(o.hp<=0||o.stun)continue;
    if((o.born-=dt)>0)continue;
    if(o.wind>0){if((o.wind-=dt)<=0){
        const t=targets[Math.random()*targets.length|0];o.wind=0;
        if(t){const e=Math.max(34,82-G.wave*4)*o.aim;for(let j=0;j<(o.k=='yeti'?3:1);j++){const a=R(-e,e)+(j?(j-1.5)*110:0),b=R(-e,e*.7)-8;toss(o,t.x+a*L.x+b*F.x,Math.min(H-4,t.y+a*L.y+b*F.y))}
          if(o.k=='fan')say(o,any(LINES.fan));else if(LINES[o.k]&&Math.random()<.35)say(o,any(LINES[o.k]))}
        o.cd=R(2.4,5);if(!shelter(o)||Math.random()<.5)goal(o);else o.wait=R(1,2.5)}
      o.go=0;continue}
    o.cd-=dt;
    if(o.cd<=0&&G.fire<=0&&targets.length&&inv(o.x,o.y).b<B+6){o.wind=shelter(o)?.85:.5;G.fire=Math.max(1.35,2.9-G.wave*.12);continue}
    if(o.wait>0){o.wait-=dt;o.go=0;continue}
    const dx=o.tx-o.x,dy=o.ty-o.y,l=Math.hypot(dx,dy);
    if(l<4)o.march=0;if(l<4){if(o.hide&&shelter(o)){o.wait=R(1.5,3.5);o.hide=false}else{if(!o.wait)goal(o);o.wait=R(.2,1.2)}}else{const v=(o.march?Math.max(70,o.speed):o.speed)*dt;o.x+=dx/l*v;o.y+=dy/l*v;o.step+=dt*(6+o.speed/14);o.go=1;const a=inv(o.x,o.y).b;unstick(o);if(o.go&&Math.abs(inv(o.x,o.y).b-a)>2&&Math.random()<dt*3)goal(o)}
  }
  // снежки
  for(const b of G.balls){
    const pb=inv(b.x,b.y).b;b.p=Math.min(1,b.p+dt/b.dur);const p=b.p;
    b.x=b.sx+(b.tx-b.sx)*p;b.y=b.sy+(b.ty-b.sy)*p;b.z=26*(1-p)+4*CFG.arc*b.d*p*(1-p);
    const q=inv(b.x,b.y);
    for(const w of G.walls){if(w.team==b.team||b.dead)continue;
      const e=inv(w.x,w.y);
      if((pb-e.b)*(q.b-e.b)>0||Math.abs(q.a-e.a)>w.w/2+3)continue;
      const c=clamp(Math.floor((q.a-e.a+w.w/2)/w.w*w.n),0,w.n-1);
      if(w.col[c]&&b.z<w.col[c]*w.bh+3){b.dead=1;smash(w,c,b)}}
    if(!b.dead&&!b.team)for(const i of G.igloos)if(i.hp>0&&!b.dead){const e=inv(i.x,i.y);if(Math.abs(q.a-e.a)<29&&Math.abs(q.b-e.b)<15&&b.z<40){b.dead=1;hitIgloo(i,b)}}
    if(!b.dead&&G.plow){const e=inv(G.plow.x,G.plow.y);if(Math.abs(q.a-e.a)<40&&Math.abs(q.b-e.b)<14&&b.z<44){b.dead=1;puff(b.x,b.y,b.z,10);sfx.wall();G.plow.full=.4}}
    if(!b.dead)for(const o of b.team?G.heroes:G.foes){if(o.hp<=0||o.inv>0||safe(o))continue;
      const s=o.size*depth(o.y);
      const m=inv(o.x,o.y);
      if(Math.abs(q.a-m.a)<14*s+b.r*.6&&Math.abs(q.b-m.b)<9&&b.z<42*s){b.dead=1;hurt(o,b);break}}
    if(!b.dead&&p>=1){b.dead=1;puff(b.x,b.y,0,6);sfx.land()}
  }
  G.balls=G.balls.filter(b=>!b.dead);
  for(const w of G.walls)w.hit=w.hit.map(v=>Math.max(0,v-dt));
  for(const b of G.bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=Math.max(0,b.z+b.vz*dt);b.vz-=420*dt}
  G.bits=G.bits.filter(b=>b.l>0);
  for(const p of G.pops){p.l-=dt;p.y-=26*dt}G.pops=G.pops.filter(p=>p.l>0);if(G.say&&(G.say.l-=dt)<=0)G.say=null;
  G.foes=G.foes.filter(o=>o.down<1.5);
  if(!alive(G.heroes).length){if((G.next+=dt)>1)lose()}
  else if(G.rush<level().waves.length){if(alive(G.foes).length<2&&(G.calm=(G.calm||0)+dt)>.8){G.calm=0;nextRush()}}
  else if(!alive(G.foes).length&&!G.igloos.some(i=>i.hp>0)){if(!G.next){Sound.win();earn(G.wave*25)}if((G.next+=dt)>1.2)win()}
}


/* ---------- Рисование ---------- */
const el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const line=(w,c,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.lineCap='butt'};
const arc=(x,y,r,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,a,b);g.stroke();g.lineCap='butt'};
const INK='#2b2350';
// шапка: начало координат в центре головы
function hatShape(st,coat,hat){
  if(st==3){g.fillStyle=hat;g.beginPath();g.arc(0,-6,11,Math.PI,0);g.fill();rr(-14,-8,28,4,2,hat);rr(-2.5,-18,5,11,2,'#ffc08a');return} // каска
  if(st==9){el(0,-12,6,5.5,hat);el(-1.5,-14,2,1.4,'#ffc27a');line(1.6,'#2f8a4a',[0,-17],[3,-20]);return} // мандарин
  if(st==1){rr(-13,-9,6,16,3,'#6b4a35');rr(7,-9,6,16,3,'#6b4a35');g.fillStyle=coat;g.beginPath();g.arc(0,-3,11.5,Math.PI,0);g.fill();rr(-12.5,-9,25,8,3.5,'#8a6246');return} // ушанка
  g.fillStyle=coat;g.beginPath();
  if(st==2){g.moveTo(-11.2,-2);g.quadraticCurveTo(-8,-20,15,-19);g.quadraticCurveTo(12,-10,11.2,-2);g.fill();el(15,-18,3.6,3.6,hat)} // колпак
  else{g.arc(0,-2,11.2,Math.PI,0);g.fill();el(0,-14,4,4,hat)}
  rr(-12.2,-5,24.4,5.5,2.7,hat);
}
function flyingHat(h){g.save();el(h.x+3,h.y+1,9*h.s,4*h.s,TH.sh);g.translate(h.x,h.y-h.z-2);g.scale(h.s,h.s);g.rotate(h.rot);hatShape(h.st,h.coat,h.hat);g.restore()}
// лица: настроение решает, что рисовать
function mood(o){return o.down?'ko':o.ouch>0?'ouch':o.stun?'dizzy':o.fear?'fear':o.wind>0?'angry':o.laugh>0?'laugh':o.hp==1&&o.max>1?'sad':'idle'}
function humanFace(o){
  const k=o.look,m=o.mood||mood(o),eye=(x)=>{
    if(m=='ko'){line(1.8,INK,[x-2,-40],[x+2,-36]);line(1.8,INK,[x+2,-40],[x-2,-36])}
    else if(m=='ouch'){const d=x<0?1:-1;line(1.8,INK,[x-2*d,-40.5],[x+1.8*d,-38],[x-2*d,-35.5])}
    else if(m=='dizzy'){g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();for(let a=0;a<9;a+=.5){const q=a*.36,t=a+G.t*8;g.lineTo(x+Math.cos(t)*q,-38+Math.sin(t)*q)}g.stroke()}
    else if(m=='laugh')arc(x,-36.6,2.5,Math.PI,TAU,1.8,INK);
    else if(m=='fear'){el(x,-38.5,3.6,4,'#fff');el(x,-38,1.3,1.5,INK)}
    else if(k.eyes==1){el(x,-38,2.9,3.1,'#fff');el(x+.6,-37.6,1.5,1.8,INK)}
    else if(k.eyes==2){el(x,-37.6,1.8,1.7,INK);rr(x-2.8,-41,5.6,3,1.2,k.skin)}
    else el(x,-38,1.6,2.1,INK)};
  if(k.extra=='beard'){g.fillStyle=k.hair;g.beginPath();g.arc(0,-36,10.2,.1,Math.PI-.1);g.fill();el(0,-35,5.5,3.4,k.skin)}
  eye(-4);eye(4);
  if(k.eyes==3&&m!='ouch'){for(const x of[-4,4]){g.strokeStyle='#4a3f78';g.lineWidth=1.3;g.beginPath();g.arc(x,-38,3.6,0,TAU);g.stroke()}line(1.2,'#4a3f78',[-.5,-38],[.5,-38])}
  // брови
  const t=m=='angry'?-1.7:m=='fear'||m=='sad'||m=='ouch'?1.6:0;if(m!='ko'&&(t||k.brow))for(const d of[-1,1])line(k.brow==2?2.2:1.5,k.hair,[d*6.6,-42.6+t*.9],[d*2,-42.6-t*.9]);
  el(-7.4,-34.5,2.3,1.5,'#ff8f8388');el(7.2,-34.5,2.3,1.5,'#ff8f8388');
  if(k.nose==1)el(.6,-36,1.5,1.2,'#e8806f');if(k.nose==2)el(.6,-36,2.3,1.8,'#f0998a');
  if(k.extra=='freckles')for(const[x,y]of[[-6,-36.5],[-4.4,-35.2],[5,-36.5],[6.6,-35.6]])el(x,y,.6,.6,'#b5643c');
  if(k.extra=='plaster'){g.save();g.translate(6,-41);g.rotate(.6);rr(-3,-1.2,6,2.4,1,'#ffe9c9');g.restore()}
  // рот
  if(m=='ouch')el(0,-31.8,3.2,3.6,'#7a1f3a'),el(0,-30.2,2,1.4,'#ff7f8f');
  else if(m=='fear')el(0,-32.5,1.8,1.5,'#7a1f3a');
  else if(m=='dizzy')line(1.6,'#7a1f3a',[-4,-32],[-2,-33.3],[0,-32],[2,-33.3],[4,-32]);
  else if(m=='ko'){line(1.6,'#7a1f3a',[-3,-32.5],[3,-32.5]);el(2,-31,1.6,2.2,'#ff7f8f')}
  else if(m=='laugh'){g.fillStyle='#7a1f3a';g.beginPath();g.arc(0,-34,4.4,0,Math.PI);g.fill();el(0,-31.2,2.2,1.2,'#ff7f8f');rr(-3,-34,6,1.4,.4,'#fff')}
  else if(m=='angry'){rr(-3.6,-34.4,7.2,3.4,1.2,'#fff');line(1,'#7a1f3a',[-3.6,-32.7],[3.6,-32.7]);g.strokeStyle='#7a1f3a';g.lineWidth=1.1;g.strokeRect(-3.6,-34.4,7.2,3.4)}
  else if(m=='sad')arc(0,-30.6,3,Math.PI+.4,TAU-.4,1.6,'#8c2540');
  else{arc(0,-35,3,.3,2.8,1.6,'#8c2540');if(k.extra=='tooth')rr(-.4,-32.4,2,2,.4,'#fff');if(k.extra=='braces')line(1,'#9fb6d8',[-2,-32.6],[2,-32.6])}
  if(m=='sad'||m=='ouch'&&o.hp<2){const q=(G.t*1.6+o.look.eyes*.2)%1;el(-6.5,-35+q*7,1.2,1.8,'#7cc7f2');el(6.500,-34.500+((q+.5)%1)*7,1.2,1.8,'#7cc7f2')}
  if(k.extra=='stache')line(2.6,k.hair,[-4.5,-33.4],[0,-34.8],[4.5,-33.4]);
  if(m=='ouch'){el(-3,-41,4.5,3.4,'#fff');el(5,-36,3,2.6,'#fff');el(1,-44,3.5,2.6,'#fff')} // снег на лице
}
function heads(o){
  const m=mood(o);
  if(o.k=='goose'){line(7,'#fff',[0,-26],[1,-40]);el(2,-44,7.500,6.500,'#fff');el(4,-45.5,1.4,m=='fear'?2.2:1.5,INK);const op=m=='laugh'||m=='ouch'||o.wind>0?2.2:.5;
    g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(8,-46-op);g.lineTo(17,-43-op*.6);g.lineTo(8,-42-op*.4);g.moveTo(8,-41.500+op);g.lineTo(15,-41+op);g.lineTo(8,-39+op);g.fill();
    if(o.stun||o.down)line(1.6,INK,[2,-47],[6,-44]);if(!o.bald){g.save();g.translate(1,-43);g.scale(.62,.62);hatShape(0,o.hat,'#fff');g.restore()}return}
  if(o.k=='fan'){ // воздухан
    line(4,'#8d93ad',[0,-26],[0,-34]);el(0,-43,14.5,14.5,'#8d93ad');el(0,-43,12.6,12.6,'#eef1fb');const sp=o.stun?1.5:o.down?0:16;
    for(let i=0;i<3;i++){g.save();g.translate(0,-43);g.rotate(G.t*sp+i*TAU/3);g.fillStyle='#6fc3d8';g.beginPath();g.ellipse(0,-6,4,6,.5,0,TAU);g.fill();g.restore()}
    for(let i=1;i<3;i++)arc(0,-43,i*5,0,TAU,.8,'#8d93adaa');el(0,-43,4.6,4.6,o.coat);el(-1.6,-43.6,.8,1,'#fff');el(1.6,-43.6,.8,1,'#fff');if(m=='ouch')el(0,-41,1.2,1.2,'#fff');return}
  if(o.k=='capy'){el(-8,-48,3,3,o.dark);el(7,-49,3,3,o.dark);rr(-11,-49,22,20,8,o.coat);rr(-4,-42,17,14,6,'#94602f');el(4,-39,1.4,1,INK);el(9,-39,1.4,1,INK);line(1.3,INK,[3,-33],[10,-33]);
    for(const x of[-5,5])line(1.8,INK,[x-2,-44],[x+2,-44]);if(!o.bald){g.save();g.translate(0,-39);hatShape(9,'',o.hat);g.restore()}return}
  if(o.k=='yeti'){for(let i=0;i<9;i++){const a=Math.PI*(.95+i/8*1.1);el(Math.cos(a)*10,-40+Math.sin(a)*10,4.5,4.5,o.coat)}el(0,-39,11.5,11.5,o.coat);rr(-8,-44,16,14,6,o.hat);
    const a=m=='angry'||o.rage;for(const x of[-3.5,3.5]){el(x,-39,2.4,2.4,'#fff');el(x+.4,-38.7,1.2,1.4,INK);line(2.2,INK,[x-(x<0?2.6:-2.6),-42.5-(a?1:0)],[x+(x<0?2.2:-2.2),-41.500+(a?1:0)])}
    if(m=='ouch')el(0,-33,3,2.6,'#26345c');else{rr(-4.5,-35,9,3.6,1.2,'#26345c');rr(-3.4,-35,2,2.4,.4,'#fff');rr(1.6,-35,2,2.4,.4,'#fff')}return}
  el(0,-39,10.5,10.5,o.look.skin);
  if(o.bald||o.hatless){g.fillStyle=o.look.hair;const c=o.look.cut;g.beginPath();g.arc(0,-40,11,Math.PI*1.02,TAU-.06);if(c==0){g.quadraticCurveTo(4,-47,-10,-41)}else if(c==1){for(let i=0;i<5;i++)g.lineTo(9-i*4.5,i%2?-45:-41)}g.fill();if(c==1)for(let i=0;i<4;i++)line(3,o.look.hair,[-7+i*4.6,-48],[-8+i*5.2,-54]);if(c==2){el(-10,-37,3.4,6,o.look.hair);el(10,-37,3.4,6,o.look.hair)}}
  g.save();g.translate(3.2,.6);humanFace(o);g.restore();
  if(!o.bald&&!o.hatless){g.save();g.translate(0,-39);hatShape(o.look.hat,o.coat,o.hat);g.restore()}
}
// облики со спины: что позади тела, на куртке и вместо головы
function skinBack(o,ch){
  const w=Math.sin(G.t*6+o.x)*(o.go?3:1);
  if(o.skin=='spider')for(const d of[-1,1])for(let i=0;i<3;i++)line(3,o.dark,[d*9,-24+i*5],[d*(19+i),-31+i*8+(i%2?w:-w)],[d*(23+i),-17+i*7+(i%2?w:-w)]);
  if(o.skin=='dino'){g.fillStyle=o.dark;g.beginPath();g.moveTo(-2,-14);g.quadraticCurveTo(14,-6,24,-3+w);g.quadraticCurveTo(12,2,-4,-5);g.fill()}
  if(o.skin=='oil')for(const[x,h]of[[-9,5],[-2,8],[6,4]])el(x,-5+Math.abs(Math.sin(G.t*1.5+x))*h,2.4,3.4,o.dark);
}
function skinCoat(o){
  if(o.skin=='spider'){el(1,-18,8,10,o.dark);for(let i=0;i<6;i++)line(1.4,'#8f6fb5',[-10+i*4,-25+i%2*7],[-11+i*4,-21+i%2*7]);line(2,'#ffd23f',[-2,-22],[4,-14]);line(2,'#ffd23f',[4,-22],[-2,-14])}
  if(o.skin=='oil'){arc(-3,-18,8,2.6,4.2,2,'#7a4fd0');arc(-3,-18,5.5,2.6,4.1,2,'#2fb5c9');arc(-3,-18,3.2,2.6,4,1.8,'#ffc21f')}
  if(o.skin=='dino')for(let i=0;i<3;i++){g.fillStyle=o.hat;g.beginPath();g.moveTo(-3,-28+i*7);g.lineTo(7,-25+i*7);g.lineTo(-3,-21+i*7);g.fill()}
  if(o.skin=='robot'){rr(-6,-27,13,15,2.5,o.dark);for(let i=0;i<3;i++)el(-2.5+i*3.6,-23,1.3,1.3,(G.t*3+i|0)%3?'#54617c':['#ff5a5f','#ffd23f','#5fe0cf'][i]);line(1.5,'#54617c',[-3,-18],[4,-18]);line(1.5,'#54617c',[-3,-15],[4,-15])}
}
function skinHead(o){
  const k=SKINS[o.skin],off=o.stun||o.down,eye=(x,y,q=1.3)=>off?line(1.5,INK,[x-1.4,y-1.4],[x+1.2,y+1.2]):el(x,y,q,q*1.5,INK);
  if(o.skin=='red'){el(0,-39,10.5,10.5,'#ffcfae');
    if(o.bald){g.fillStyle=o.look.hair;g.beginPath();g.roundRect(-8,-50,20,21,9);g.fill();line(3,o.look.hair,[0,-49],[-3,-54]);line(3,o.look.hair,[4,-49],[5,-54])}else rr(-6,-46,17.5,15,7,o.dark);
    eye(-9.5,-37.5);el(-8,-34,2.2,1.5,'#ff9a8d')}
  if(o.skin=='spider'){for(let i=0;i<11;i++){const a=i/11*TAU;line(2.6,o.coat,[Math.cos(a)*9,-39+Math.sin(a)*9],[Math.cos(a)*13,-39+Math.sin(a)*13])}el(0,-39,11,11,o.coat);el(3,-38,7,8,o.dark);
    for(const[x,y,q]of[[-9.5,-40,2.7],[-6,-43.5,1.9],[-8.5,-35,1.8]]){el(x,y,q,q,'#fff');off?el(x,y,q*.4,q*.4,'#e0313c'):el(x-.5,y,q*.5,q*.6,INK)}}
  if(o.skin=='oil'){g.fillStyle=o.coat;g.beginPath();g.moveTo(2,-58);g.bezierCurveTo(6,-50,12,-46,12,-39);g.bezierCurveTo(12,-24,-12,-24,-12,-39);g.bezierCurveTo(-12,-46,-4,-50,2,-58);g.fill();arc(1,-39,8,-.6,.9,2.4,'#5a5470');el(-9,-38.5,2,2.6,'#ffc21f');eye(-9.6,-38.5,.8)}
  if(o.skin=='capy'){rr(-11,-49,22,20,8,o.coat);rr(-15,-41,9,11,4,'#94602f');el(-6,-49,3,3,o.dark);el(8,-49,3,3,o.dark);line(1.8,INK,[-10.5,-43.5],[-7,-43.5]);el(-13.5,-39,1.2,.9,INK)}
  if(o.skin=='dino'){rr(-10,-50,21,21,9,o.coat);rr(-17,-42,13,11,5,o.coat);for(let i=0;i<3;i++){g.fillStyle=o.hat;g.beginPath();g.moveTo(1+i*4,-50+i*5);g.lineTo(9+i*3.5,-55+i*7);g.lineTo(7+i*3,-44+i*5);g.fill()}eye(-8,-43);el(-15,-39.5,.9,.9,INK);line(1.3,o.dark,[-16,-34.5],[-9,-34.5]);el(3,-38,5,6,o.dark)}
  if(o.skin=='robot'){line(2,'#54617c',[1,-49],[1,-57]);el(1,-58,2.6,2.6,G.t*2%1<.5?'#ff5a5f':'#a93450');rr(-11,-50,22,20,4,o.coat);rr(2,-48,8,16,3,o.dark);rr(-14,-43,4,7,1.5,'#54617c');off?line(1.6,'#ff5a5f',[-9,-42],[-6,-39]):rr(-9.5,-43,3.6,4.6,1,'#5fe0cf');line(1.4,'#54617c',[-9.5,-34.5],[-5,-34.5])}
  if(!o.bald&&k.st!=null){g.save();g.translate(0,o.skin=='capy'?-39:-39);hatShape(k.st,o.coat,o.hat);g.restore()}
}
function man(o){
  if(o.born>0)return;
  const s=o.size*depth(o.y),back=!o.team,cov=!o.npc&&!o.down&&safe(o),low=cov&&shelter(o)<2;
  o.duck=(o.duck||0)+((low?1:0)-(o.duck||0))*.25;
  g.save();g.translate(o.x,o.y);g.scale(s,s*(1-.32*o.duck));
  if(back&&o.held){g.strokeStyle='#e0313c';g.lineWidth=2.5;g.beginPath();g.ellipse(0,1,21,8,0,0,TAU);g.stroke()}
  el(8,1,18,7,TH.sh);
  if(o.down){ // садится в сугроб
    g.globalAlpha=o.team?clamp((1.5-o.down)*2,0,1):1;
    const f=Math.min(1,o.down*5);g.translate(0,-4*f);g.rotate((o.team?-1:1)*1.25*f);
  }
  const hop=o.go||o.laugh>0?Math.abs(Math.sin(o.go?o.step:G.t*13))*2.5:Math.sin(G.t*2.4+o.x)*.5, lg=o.go?Math.sin(o.step)*4:0,legs=o.k=='goose'?'#ff8a3c':o.k=='capy'||o.k=='yeti'?o.dark:o.bare?o.look.skin:'#3a2f63';
  rr(-8,-9+Math.max(0,lg)*-.6,7,10,3,legs);rr(1,-9+Math.min(0,lg)*.6,7,10,3,legs=='#3a2f63'?INK:legs);
  if(o.bare){rr(-9,-13,9,7,2,'#3f7fc4');rr(0,-13,9,7,2,'#2f64a0');rr(-9,-2,8,4,2,INK);rr(1,-2,8,4,2,INK)}
  if(o.stun&&!o.down){g.rotate(Math.sin(G.t*7)*.13);g.translate(Math.sin(G.t*48)*2.2,-hop)}else g.translate(0,-hop);
  const ch=back?power(o):0, up=back?o.held&&o.charge>0:o.wind>0, sd=back?1:-1;
  if(back)skinBack(o,ch);
  rr(sd>0?-15:9,-27,6.5,15,3.2,o.dark);
  // куртка; у здоровяка пухан
  const w=o.k=='big'?14:12;
  g.save();g.beginPath();g.roundRect(-w,-31,w*2,25,9);g.fillStyle=o.coat;g.fill();g.clip();
  g.fillStyle=o.dark;g.beginPath();g.ellipse(w+1,-14,9,22,.2,0,TAU);g.fill();
  if(o.k=='capy'||o.k=='yeti'){if(o.k=='yeti')el(-1,-14,7,8,'#fff')}else if(o.k!='goose'&&(!back||o.skin=='red'))for(const y of[-22,-14]){g.strokeStyle=o.dark;g.lineWidth=1.4;g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y+3,w,y);g.stroke()}
  if(o.k=='fan'){g.fillStyle='#fff';g.beginPath();g.moveTo(-5,-31);g.lineTo(5,-31);g.lineTo(0,-18);g.fill();line(3,'#e0313c',[0,-29],[0,-19])}
  g.restore();
  if(back)skinCoat(o);
  if(o.num){g.font='16px "Dela Gothic One",Rubik,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(o.num,0,-12)}
  if(back){
    skinHead(o);
  }else heads(o);
  {const c=back&&o.skin!='red'?'#e0313c':o.hat;if(o.k!='capy'&&o.k!='yeti'&&o.k!='fan')rr(-10,-31,20,5.5,2.7,c);
  if(back)rr(2,-29,5.5,12,2.5,c)} // красный шарф: своих видно в любом облике
  // бросающая рука
  g.save();g.translate(sd*11,-25);
  const a=up?sd*(back?-(1.9+ch*.9):-2.5):o.arm?sd*-(o.arm*8):o.lift?o.lift:0;g.rotate(a);
  rr(-3.4,-1,7,16,3.4,o.coat);el(0,15,4,4,o.k=='capy'||o.k=='yeti'||back&&o.skin!='red'?o.dark:o.hat);
  if(up){const q=o.k=='yeti'?8:o.k=='big'?7.5:5.5;el(0,20,q+1,q+1,'#b9b0e4');el(0,20,q,q,'#fff')}
  g.restore();
  if(o.flash){g.globalAlpha=.6;el(0,-30,17,19,'#fff')}
  g.restore();
  if(o.npc)return;
  if(o.web>0)web(o.x,o.y-26*s,21*s,'#fff');
  if(o.guard>0){g.globalAlpha=.5+.3*Math.sin(G.t*8);arc(o.x,o.y-26*s,30*s,0,TAU,4,'#ffb84a');g.globalAlpha=.16;el(o.x,o.y-26*s,30*s,30*s,'#ffb84a');g.globalAlpha=1}
  if(o.stun&&!o.down&&!o.calm)for(let i=0;i<3;i++){const a=G.t*5+i*TAU/3,x=o.x+Math.cos(a)*15*s,y=o.y-59*s+Math.sin(a)*5; // звёздочки
    g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let k=0;k<10;k++){const q=k%2?2.2:5;g.lineTo(Math.cos(k*TAU/10)*q,Math.sin(k*TAU/10)*q)}g.closePath();g.lineWidth=2.5;g.lineJoin='round';g.strokeStyle=INK;g.stroke();g.fillStyle='#ffd23f';g.fill();g.restore()}
  // жизни
  if(!o.down&&(back||o.hp<o.max)){const n=o.max,y=o.y-(o.stun?71:64-17*o.duck)*s;
    if(n>6){bar(o.x,y,o.hp/n);return}
    if(back&&cov){const X=o.x-(n+1)/2*8-3;g.fillStyle=INK;g.beginPath();g.moveTo(X-6,y-6);g.lineTo(X+6,y-6);g.lineTo(X+6,y+1);g.quadraticCurveTo(X+5,y+6,X,y+9);g.quadraticCurveTo(X-5,y+6,X-6,y+1);g.fill();line(2.2,low?'#ffc21f':'#5fe0cf',[X-3,y+.5],[X-.5,y+3.5],[X+3.2,y-2.5])}
    for(let i=0;i<n;i++){const x=o.x+(i-(n-1)/2)*8;el(x,y,3.6,3.6,INK);el(x,y,2.4,2.4,i<o.hp?(back?'#ff5a5f':'#5fe0cf'):'#fff')}}
}
function web(x,y,q,c,w=1.8){for(let i=0;i<8;i++){const a=i*TAU/8;line(w,c,[x,y],[x+Math.cos(a)*q,y+Math.sin(a)*q])}for(const k of[.38,.68,.98]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=8;i++){const a=i*TAU/8,b=a-TAU/16,X=x+Math.cos(a)*q*k,Y=y+Math.sin(a)*q*k;i?g.quadraticCurveTo(x+Math.cos(b)*q*k*.78,y+Math.sin(b)*q*k*.78,X,Y):g.moveTo(X,Y)}g.stroke()}}
// вспышка суперсилы поверх поля
function powerFx(f){
  const p=at(0,B*.55),k=f.t/1.1;g.globalAlpha=1-k;
  if(f.k=='spider')web(p.x,p.y,60+k*190,'#fff',4);
  if(f.k=='oil'){const q=at(0,HB+k*(B-HB));g.globalAlpha=Math.min(1,(1-k)*2);g.save();g.translate(q.x,q.y);g.transform(L.x,L.y,F.x,F.y,0,0);g.fillStyle='#1d1b26';g.beginPath();g.moveTo(-W,-46);for(let i=-8;i<=8;i++)g.quadraticCurveTo(i*50-25,40+Math.sin(i*2+G.t*9)*14,i*50,18);g.lineTo(W,-46);g.fill();g.restore()}
  if(f.k=='capy'||f.k=='robot'){const q=at(0,HB-40);arc(q.x,q.y,20+k*150,0,TAU,8,f.k=='capy'?'#ffb84a':'#5fe0cf')}
  if(f.k=='dino')for(let i=0;i<3;i++){g.strokeStyle='#4fb06a';g.lineWidth=9;g.beginPath();g.ellipse(p.x,p.y,Math.max(1,k*260-i*45),Math.max(1,k*170-i*30),0,0,TAU);g.stroke()}
  g.globalAlpha=1;
}
const bar=(x,y,k)=>{rr(x-24,y-4,48,8,4,INK);rr(x-22,y-2,44,4,2,'#fff');rr(x-22,y-2,44*k,4,2,'#5fe0cf')};
// иглу из снежных кубов
function igloo(i){
  const k=i.hit?Math.sin(i.hit*60)*2:0,x=i.x+k,y=i.y;
  g.fillStyle=TH.sh;g.beginPath();g.ellipse(x+12,y+4,44,17,-.2,0,TAU);g.fill();
  if(i.hp<=0){for(const[a,b,c]of[[-20,2,11],[14,5,13],[0,-3,15],[-6,8,9]]){el(x+a,y+b,c,c*.55,'#cfc6ee');el(x+a-1,y+b-3,c,c*.5,'#fff')}return}
  g.save();g.beginPath();g.moveTo(x-36,y);g.bezierCurveTo(x-36,y-52,x+36,y-52,x+36,y);g.quadraticCurveTo(x,y+18,x-36,y);g.closePath();g.fillStyle='#fff';g.fill();g.clip();
  g.fillStyle='#dcd4f6';g.beginPath();g.ellipse(x+32,y-8,24,46,.35,0,TAU);g.fill();
  g.strokeStyle='#bfb3e6';g.lineWidth=1.8;
  for(let r=0;r<4;r++){const yy=y-r*10.500+6,rx=37-r*r*2.2;g.beginPath();g.ellipse(x,yy-10,rx,9,0,0,Math.PI);g.stroke();for(let c=0;c<7;c++){const a=Math.PI*(c+(r%2?.5:0))/6,X=x+Math.cos(a)*rx,Y=yy-10+Math.sin(a)*9;g.beginPath();g.moveTo(X,Y);g.lineTo(X*.97+x*.03,Y-10);g.stroke()}}
  const d=1-i.hp/i.max;for(let j=0;j<3;j++)if(d>.2+j*.25)el(x+[-18,20,-4][j],y-[22,18,33][j],7,6,'#8577bd'),el(x+[-18,20,-4][j]+1,y-[22,18,33][j]+1.5,5,4,'#54468c');
  g.restore();
  // вход
  const e=i.pop>0?2:0;g.fillStyle='#e8e1fb';g.beginPath();g.ellipse(x+7,y+4,15,21+e,0,Math.PI,0);g.lineTo(x+22,y+9);g.lineTo(x-8,y+9);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x+7,y+4,15,21,0,Math.PI,0);g.ellipse(x+7,y+4,11,16,0,0,Math.PI,true);g.fill();
  g.fillStyle='#3a2f63';g.beginPath();g.ellipse(x+7,y+5,10.5,15.5,0,Math.PI,0);g.lineTo(x+17.5,y+9);g.lineTo(x-3.5,y+9);g.fill();
  if(i.stock){const b=G.t*1.3%4<.15?.2:1;el(x+3.5,y-1,1.8,2.2*b,'#ffe27a');el(x+10.500,y-1,1.8,2.2*b,'#ffe27a')}
  if(i.hp<i.max)bar(x,y-56,i.hp/i.max);
}
function plow(q){ // снегосос
  const x=q.x,y=q.y,d=q.dir;g.fillStyle=TH.sh;g.beginPath();g.ellipse(x+8,y+8,48,17,-.35,0,TAU);g.fill();
  for(const a of[-22,22])el(x+a*L.x-F.x*13,y+a*L.y-F.y*13-2,7.5,8,INK);
  prism(g,x,y-5,70,26,18,'#5fa8ff','#2f6fd6','#1f4da3');prism(g,x+L.x*20*d,y+L.y*20*d-23,24,24,16,'#5fa8ff','#a9dcf5','#6fb0d8');
  const X=x-L.x*16*d,Y=y-L.y*16*d-24,k=1+(q.full>0?.2:0)+Math.sin(G.t*20)*.03;q.full=Math.max(0,(q.full||0)-.016);el(X,Y-9,17*k,13*k,'#cfc6ee');el(X-1.5,Y-11,16*k,12*k,'#fff'); // мешок со снегом
  const hx=x+L.x*46*d,hy=y+L.y*46*d;line(9,'#2b2350',[x+L.x*34*d,y+L.y*34*d-14],[hx,hy-4]);el(hx,hy,12,6,'#e0313c');
  for(let i=0;i<4;i++){const t=(G.t*2+i/4)%1;el(hx+L.x*d*(1-t)*26+Math.sin(i*9)*8*(1-t),hy+L.y*d*(1-t)*26-3,2.4,2.4,'#fff')}
}
// значок новой волны: толпа голов и номер
function horde(x,y){for(const[a,b,q]of[[-52,4,15],[52,4,15],[-28,-4,18],[28,-4,18],[0,2,22]]){el(x+a,y+b,q+3,q+3,'#fff');el(x+a,y+b,q,q,'#e0313c');for(const d of[-1,1]){line(q*.16,'#fff',[x+a+d*q*.62,y+b-q*.38],[x+a+d*q*.2,y+b-q*.12]);el(x+a+d*q*.36,y+b+q*.12,q*.15,q*.17,'#fff')}line(q*.14,'#fff',[x+a-q*.35,y+b+q*.55],[x+a+q*.35,y+b+q*.55])}}
function windsock(){const k=G.wind/34,x=W/2,y=104,c='#2b2350';line(3,c,[x,y+20],[x,y-12]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(x,y-12);const e=k*44;g.quadraticCurveTo(x+e*.5,y-14+Math.sin(G.t*9)*3,x+e,y-6+(1-Math.abs(k))*14+Math.sin(G.t*9+1)*3);g.lineTo(x,y+3);g.fill()}
function bubble(){
  const b=G.say;if(!b)return;const n=b.npc,p=n?npcAt(b.o):b.o;if(!n&&(b.o.hp<=0&&b.o.down>.9)){return}
  g.font='700 14px Rubik,system-ui,sans-serif';g.textAlign='center';const w=g.measureText(b.t).width+20,h=26,py=p.y-(n?b.o.top||66:72*(b.o.size||1)),x=clamp(p.x,w/2+6,W-w/2-6),y=Math.max(76,py-h/2);
  g.globalAlpha=clamp(b.l*4,0,1);rr(x-w/2-2,y-h/2-2,w+4,h+4,13,INK);g.fillStyle=INK;g.beginPath();g.moveTo(p.x-7,y+h/2);g.lineTo(p.x+7,y+h/2);g.lineTo(p.x,y+h/2+10);g.fill();rr(x-w/2,y-h/2,w,h,11,'#fff');g.fillStyle='#fff';g.beginPath();g.moveTo(p.x-4,y+h/2-1);g.lineTo(p.x+4,y+h/2-1);g.lineTo(p.x,y+h/2+6);g.fill();
  g.fillStyle=INK;g.fillText(b.t,x,y+5);g.globalAlpha=1;
}
/* ---------- Пасхалки: неигровые персонажи живут своей жизнью ----------
   a, b: где стоит (функции, чтобы пережить поворот экрана), at(t): смещение, draw(x,y,t) */
const folk=(x,y,o)=>man({team:1,npc:1,hp:3,max:3,x,y,size:1,wait:0,step:0,stun:0,arm:0,wind:0,flash:0,down:0,born:0,duck:0,look:{skin:'#ffcfae',hair:'#6b6f86',cut:2,eyes:0,brow:0,nose:1,extra:'',hat:0},coat:'#ff8a3c',dark:'#c9601d',hat:'#ffd23f',...o});
const steam=(x,y,t,n=4,c='#ffffff')=>{for(let i=0;i<n;i++){const q=(t*.45+i/n)%1;g.globalAlpha=(1-q)*.55;el(x+Math.sin(q*7+i*2)*6,y-q*42,4+q*8,4+q*7,c)}g.globalAlpha=1};
const low=(f,off)=>({a:()=>A*f,b:()=>-B-off}); // перед полем, ближе к зрителю
const NPC={
  goose:{...low(.35,22),say:'Га! Работаем',mid:14,top:44,off:t=>[Math.sin(t*.35)*60,0],draw(x,y,t){const d=Math.cos(t*.35)<0?-1:1,b=Math.sin(t*9);g.save();el(x+4,y,15,5,TH.sh);g.translate(x,y);g.scale(d,1);g.rotate(b*.06);line(2.5,'#ff8a3c',[-3,-8],[-3+b*3,0]);line(2.5,'#ff8a3c',[4,-8],[4-b*3,0]);el(0,-15,15,9.5,'#cfd3ea');el(-1,-16.500,14,8.500,'#fff');el(-3,-16,8,4.5,'#e3e6f5');line(6,'#fff',[10,-19],[13,-34]);el(14,-36,5,4.5,'#fff');el(16,-37,1.1,1.3,INK);g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(18,-38);g.lineTo(26,-35.5);g.lineTo(18,-34);g.fill();rr(8.500,-30,8,4,2,'#e0313c');g.restore();
    if(Math.sin(t*.9)>.75){g.save();g.translate(x+d*30,y-38);line(2.5,'#8b90ab',[0,0],[d*9,-7]);el(0,0,2,2,'#8b90ab');g.restore()}}},
  sweeper:{...low(.5,20),say:'Убрал. Снова выпал',draw(x,y,t){const q=t*.55%1,s=q<.5?q*2:2-q*2;el(x-34,y+1,17+q*5,7+q*4,TH.sh);el(x-35,y-4-q*4,17+q*4,8+q*5,'#fff');folk(x,y,{lift:-.5-s*.5});const X=x-12-s*14,Y=y-3-(q<.5?0:s*12);line(3,'#8a5a3c',[x-4,y-26],[X,Y]);rr(X-9,Y-3,14,7,2,'#5b93d6');if(q>.5)el(X-3,Y-5,6,4,'#fff');for(let i=0;i<7;i++){const p=(t*.4+i/7)%1;el(x-46+i*9,y-70+p*68,1.6,1.6,TH.sh)}}},
  dab:{...low(.3,20),say:'Мой 2016-й',top:88,mid:34,draw(x,y,t){const k=clamp(Math.sin(t*1.1)*3,0,1);el(x+14,y+2,25,9,TH.sh);g.save();g.translate(x,y);g.rotate(k*-.08);for(const[Y,q]of[[-14,19],[-40,14]]){el(0,Y,q,q,'#c3b9ea');el(-1.5,Y-1.5,q-1.5,q-1.5,'#fff')}
    g.save();g.translate(-7*k,-61+7*k);g.rotate(-.55*k);el(0,0,10.500,10.500,'#c3b9ea');el(-1,-1,9.500,9.500,'#fff');rr(-8,-5,17,5,2,INK);rr(-10,-15,20,4,2,'#e0313c');rr(-7,-22,14,9,3,'#e0313c');g.restore();
    line(4,'#6b4256',[-11,-44],[-26,-44+(-18)*k+10*(1-k)]);line(4,'#6b4256',[-26,-34-18*k],[-14-4*k,-50-6*k]);line(4,'#6b4256',[11,-44],[34,-30-32*k]);g.restore()}},
  skater:{...low(.45,16),say:'Тройной тулуп!',off:t=>[Math.sin(t*.5)*34,0],draw(x,y,t){const s=t%6,sp=s>3.4&&s<5.4,j=sp?Math.sin((s-3.4)/2*Math.PI)*34:0,c=sp?Math.cos(t*22):1;el(x+3,y+1,14,5,TH.sh);g.save();g.translate(x,y-j);g.scale(Math.abs(c)<.2?.2:c,1);g.translate(-x,-y+j);folk(x,y-j,{coat:'#8a5a3c',dark:'#6b4329',hat:'#e0313c',lift:sp?-2.6:-.9,look:{skin:'#ffe0c8',hair:'#dfe2ee',cut:2,eyes:3,brow:0,nose:2,extra:'',hat:1}});line(2,'#8d93ad',[x-9,y-j+2],[x+10,y-j+2]);g.restore()}},
  grill:{...low(.4,20),say:'Да не холодно мне',room:44,draw(x,y,t){folk(x,y,{bare:1,hatless:1,coat:'#fff',dark:'#d9dcec',hat:'#fff',lift:-1.1+Math.sin(t*3)*.18,mood:'idle',look:{skin:'#f6bd95',hair:'#3b2a24',cut:0,eyes:2,brow:2,nose:2,extra:'stache',hat:0}});el(x-28,y+2,20,6,TH.sh);line(2.5,INK,[x-38,y],[x-36,y-13]);line(2.5,INK,[x-18,y],[x-20,y-13]);rr(x-42,y-20,28,8,2,'#3a2f63');for(let i=0;i<4;i++){el(x-38+i*7,y-20,2,1.4+Math.sin(t*9+i),'#ff8a3c')}for(let i=0;i<3;i++){line(1.6,'#8d93ad',[x-40+i*9,y-19],[x-36+i*9,y-28]);el(x-37+i*9,y-25,3,2.4,'#8c4a2f')}steam(x-29,y-28,t,5,'#c9bcd6')}},
  plow:{a:()=>0,b:()=>(EB+HB)/2,walk:1,say:'Пухосос, зимняя смена',top:58,mid:14,pos:()=>({x:G.plow?.x??-99,y:G.plow?.y??-99}),draw(){}},
  cat:{...low(.42,18),say:'Наташ, оно само',mid:14,top:44,room:46,draw(x,y,t){el(x-18,y+3,34,8,TH.sh);g.save();g.translate(x-46,y-6);g.rotate(1.5);for(let i=0;i<3;i++){g.fillStyle=i%2?'#1c5a50':'#1d6b5f';g.beginPath();g.moveTo(0,-54+i*14);g.lineTo(9+i*4,-34+i*14);g.lineTo(-9-i*4,-34+i*14);g.fill()}for(const[a,b,c]of[[-4,-34,'#e0313c'],[5,-26,'#ffd23f'],[-6,-16,'#7a4fd0'],[7,-12,'#e0313c']])el(a,b,2.6,2.6,c);el(0,-55,3.5,3.5,'#ffd23f');g.restore();
    el(x-4,y+6,3.4,3.4,'#e0313c');el(x+36,y+5,3,3,'#ffd23f');const w=Math.sin(t*2)*6;line(4,'#ff9f4a',[x+27,y-4],[x+36,y-10],[x+34+w*.5,y-20]);el(x+18,y-8,11,9.5,'#ff9f4a');el(x+13,y-22,8.500,7.500,'#ff9f4a');for(const d of[-1,1]){g.fillStyle='#ff9f4a';g.beginPath();g.moveTo(x+13+d*7.500,y-24);g.lineTo(x+13+d*7,y-34);g.lineTo(x+13+d*1.5,y-28);g.fill()}const bl=t%4<.15?.2:1,lk=Math.sin(t*.8)*1.2;for(const d of[-3,3]){el(x+13+d,y-22.5,2.2,2.5*bl,'#fff');el(x+13+d+lk*.6,y-22.3,1,1.7*bl,INK)}el(x+13,y-19,1.2,.9,'#d9553f');line(1.5,'#d97b2b',[x+16,y-16],[x+22,y-13])}},
  kids67:{...low(.3,20),say:'Сикс-севен!',room:42,draw(x,y,t){const b=Math.sin(t*5)*.7,k={size:.92,hatless:1,mood:'laugh'};folk(x-17,y,{...k,num:'6',coat:'#e0506a',dark:'#a93450',lift:-1.5+b,look:{skin:'#ffcfae',hair:'#e3a548',cut:1,eyes:0,brow:0,nose:0,extra:'',hat:0}});folk(x+17,y+3,{...k,num:'7',coat:'#2f8fd6',dark:'#1f66a3',lift:-1.5-b,look:{skin:'#d99a6c',hair:'#3b2a24',cut:0,eyes:0,brow:0,nose:0,extra:'',hat:0}})}},
  bath:{...low(.3,24),say:'Можно. А зачем?',mid:14,top:44,room:46,draw(x,y,t){el(x,y,40,17,TH.edge);el(x,y+1,35,14,'#3f6fae');el(x,y+2,33,12,'#5b9ad6');const b=Math.sin(t*1.3);g.strokeStyle='#a9d4f5';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y+3,20+(t*6%12),7+(t*2%4),0,0,TAU);g.stroke();g.save();g.beginPath();g.rect(x-40,y-60,80,64);g.clip();g.translate(x,y+22+b);heads({k:'capy',coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e'});g.restore();el(x,y+4,14,3.4,'#a9d4f588');steam(x-16,y-8,t);steam(x+18,y-6,t+1.3)}},
  penguin:{a:()=>-A-34,b:()=>-B*.9,walk:1,say:'Там гора',mid:14,top:42,pos(n){const q=n.t%46/46;return at(-A-34+Math.sin(n.t*.4)*3,-B*.95+q*B*2)},draw(x,y,t){const w=Math.sin(t*7);g.save();el(x+4,y,10,4,TH.sh);g.translate(x,y);g.rotate(w*.1);el(-4,-1,4,2,'#ff8a3c');el(4,-1+w*.5,4,2,'#ff8a3c');el(0,-14,10,13.500,INK);el(-6,-11,3.4,9,'#fff');line(4,'#1c1638',[8.5,-19],[11,-8-w]);el(-1,-28,7,6.5,INK);el(-5,-27,2.5,3,'#fff');g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(-6,-29);g.lineTo(-12,-28);g.lineTo(-6,-26);g.fill();g.restore();for(let i=1;i<7;i++){const X=x-F.x*i*11,Y=y-F.y*i*11;el(X+(i%2?3:-3),Y,2,1.3,TH.foot)}}},
  courier:{...low(.4,20),say:'Я у подъезда. Тут лабиринт',off:t=>[Math.round(Math.sin(t*.4)*1.4)*16,0],draw(x,y,t){const d=Math.sin(t*1.2);prism(g,x+9,y-16,20,17,22,'#7fe0a8','#35b878','#23895a');folk(x,y,{coat:'#35b878',dark:'#23895a',hat:'#2b2350',lift:-1.7,mood:d>.5?'fear':'sad',look:{skin:'#f6bd95',hair:'#3b2a24',cut:0,eyes:1,brow:1,nose:0,extra:'freckles',hat:0}});rr(x-27,y-30,7,12,2,INK);rr(x-26,y-29,5,9,1,'#9fe6ff');if(d>.2){g.font='700 18px Rubik,sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('?',x+22,y-52)}}},
  ufo:{...low(.4,30),say:'Мы за морковкой',mid:50,top:122,room:44,draw(x,y,t){const c=t%9,k=clamp((c-2)/4.5,0,1),Y=y-92+Math.sin(t*2)*3;if(c>1.2&&c<7.5){g.globalAlpha=.4;g.fillStyle='#ffe27a';g.beginPath();g.moveTo(x-12,Y+6);g.lineTo(x+12,Y+6);g.lineTo(x+30,y+3);g.lineTo(x-30,y+3);g.fill();g.globalAlpha=1}el(x+2,y+1,20,7,TH.sh);
    if(k<1){const s=1-k*.75,h=y-k*78;g.save();g.translate(x,h);g.rotate(Math.sin(t*6)*.2*k);g.scale(s,s);el(0,-12,14,14,'#c3b9ea');el(-1,-13,13,13,'#fff');el(0,-32,9.500,9.500,'#c3b9ea');el(-1,-33,8.500,8.500,'#fff');el(-3,-34,1.2,1.5,INK);el(3,-34,1.2,1.5,INK);g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(0,-32);g.lineTo(11,-29);g.lineTo(0,-29);g.fill();el(0,-27,2,1.6*k+.3,INK);g.restore()}
    el(x,Y-7,14,12,'#9fe6ff');el(x,Y-6,5,6,'#5fc26a');el(x-2,Y-8,1.2,1.8,INK);el(x+2,Y-8,1.2,1.8,INK);el(x,Y+1,31,9,'#6b6f96');el(x,Y-1,31,8,'#b3b8d6');for(let i=0;i<5;i++)el(x-22+i*11,Y+1+(2-Math.abs(i-2))*1.3,2.4,2,(t*4+i|0)%2?'#ffd23f':'#e0313c')}}
};
const makeNpc=k=>({...NPC[k]});
const npcAt=n=>{if(n.pos)return n.pos(n);const p=at(n.a(),n.b()),[x,y]=n.off?n.off(n.t):[0,0];return{x:clamp(p.x+x,40,W-34),y:Math.min(H-16,p.y+y)}};
const npcDraw=n=>{const p=npcAt(n);n.draw(p.x,p.y,n.t)};
function wall(w){
  const T=20,mine=!w.team&&S().up.wall>4,top='#fff',face=mine?'#cfe6fb':'#e3dbf9',end=mine?'#a5c6ec':'#bfb3e6';
  for(let i=w.n-1;i>=0;){ // соседние столбики одной высоты = одна плита; от дальних к ближним
    let j=i;while(j>0&&w.col[j-1]==w.col[i]&&!w.hit[j-1]&&!w.hit[i])j--;
    const k=w.hit[i]?Math.sin(w.hit[i]*60)*2.2:0,a=((i+j+1)/2)*COLW-w.w/2,la=(i-j+1)*COLW,x=w.x+a*L.x+k,y=w.y+a*L.y,h=w.col[i]*w.bh;
    g.fillStyle=TH.sh;g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>g.lineTo(x+(h?9:2)+p*la/2*L.x+q*T/2*F.x,y+4+p*la/2*L.y+q*T/2*F.y));g.fill();
    if(h)prism(g,x,y,la-1,T,h,top,face,end);
    else for(let c=j;c<=i;c++){const b=(c+.5)*COLW-w.w/2;el(w.x+b*L.x-3,w.y+b*L.y+1,9,5,'#fff');el(w.x+b*L.x+5,w.y+b*L.y+4,5,3.5,'#f1edfd')}
    for(let c=j;c<=i;c++)if(w.col[c]&&w.dmg[c]){ // трещины
      const b=(c+.5)*COLW-w.w/2,X=w.x+b*L.x+k-T/2*F.x,Y=w.y+b*L.y-T/2*F.y-(w.col[c]-1)*w.bh,f=w.dmg[c]/w.hp,P=(u,v)=>[X+u*COLW*L.x,Y+u*COLW*L.y-v*w.bh];
      line(1.8,'#8577bd',P(-.05,.95),P(.08,.66),P(-.1,.45),P(.04,.12));if(f>.34)line(1.8,'#8577bd',P(.08,.66),P(.3,.5),P(.36,.28));if(f>.6)line(1.8,'#8577bd',P(-.1,.45),P(-.34,.58),P(-.4,.8))}
    i=j-1;
  }
  if(!w.team){ // красный флажок: эта стенка твоя
    const c=w.col.reduce((b,h,i)=>h>w.col[b]?i:b,w.n>>1);if(w.col[c]){const b=(c+.5)*COLW-w.w/2,x=w.x+b*L.x,y=w.y+b*L.y-w.col[c]*w.bh;
      line(2.4,INK,[x,y],[x,y-19]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(x,y-20);g.quadraticCurveTo(x+7,y-22+Math.sin(G.t*4+x)*1.5,x+14,y-15);g.quadraticCurveTo(x+6,y-14,x,y-10);g.fill()}
  }
}
function gun(q){
  const x=q.x-F.x*q.kick*50,y=q.y-F.y*q.kick*50;
  el(x+8,y+5,24,10,TH.sh);prism(g,x,y,26,30,8,'#8a5a3c','#6b4256','#54334a');
  prism(g,x,y-8,20,22,15,'#ffd23f','#e8a52a','#b9741f');
  el(x-F.x*4,y-26-F.y*4,11,7,'#bfb3e6');el(x-F.x*4,y-29-F.y*4,10,6.5,'#fff');
  g.lineCap='round';const ax=x+F.x*8,ay=y+F.y*8-19;
  g.strokeStyle='#2b2350';g.lineWidth=13;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+F.x*18,ay+F.y*18-7);g.stroke();
  g.strokeStyle='#5b4a92';g.lineWidth=6;g.beginPath();g.moveTo(ax-1.5,ay);g.lineTo(ax+F.x*16-1.5,ay+F.y*16-7);g.stroke();
  g.lineCap='butt';
  if(q.ammo!=null)for(let k=0;k<q.ammo;k++){const X=q.x+(k-(q.ammo-1)/2)*8;el(X,q.y+16,3.8,3.8,INK);el(X,q.y+16,2.7,2.7,'#fff')}
}
const mark=(x,y,r,c,a)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,r,r*.55,0,0,TAU);g.stroke();g.globalAlpha=1};
function draw(){
  g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);
  const j=G.shake?G.shake*16:0;g.setTransform(sc,0,0,sc,R(-j,j)*sc,R(-j,j)*sc);
  const marks=[];
  for(const h of G.heroes)if(h.held&&h.charge>.06){const[x,y]=aim(h);
    g.strokeStyle='#e0313c';g.globalAlpha=.35;g.lineWidth=2;g.setLineDash([3,8]);g.beginPath();g.moveTo(h.x+F.x*22,h.y+F.y*22);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    marks.push([x,y])}
  for(const b of G.balls){if(b.team)mark(b.tx,b.ty,18-8*b.p,TH.mark,.25+.5*b.p);el(b.x,b.y,b.r,b.r*.45,TH.ball)}
  const far=o=>{const q=inv(o.x,o.y);return q.b+q.a*.15};
  const ball=b=>{el(b.x,b.y-b.z,b.r+1.2,b.r+1.2,'#8f83c9');el(b.x-.4,b.y-b.z-.5,b.r,b.r,'#fff')};
  if(G.npc)G.npc.under?.();
  const all=[...G.walls.map(w=>[far(w),wall,w]),...G.heroes.map(o=>[far(o),man,o]),...G.foes.map(o=>[far(o),man,o]),...G.balls.map(b=>[far(b),ball,b])];
  if(G.gun)all.push([far(G.gun),gun,G.gun]);
  for(const i of G.igloos)all.push([far(i),igloo,i]);for(const h of G.hats)all.push([far(h),flyingHat,h]);
  if(G.plow)all.push([far(G.plow),plow,G.plow]);if(G.npc)all.push([far(npcAt(G.npc)),npcDraw,G.npc]);
  all.sort((a,b)=>b[0]-a[0]);
  for(const[,f,o]of all)f(o);
  for(const[x,y]of marks){mark(x,y,13,'#e0313c',1);el(x,y,3,1.8,'#e0313c')} // поверх толпы, чтобы метка не терялась
  for(const b of G.bits){g.globalAlpha=clamp(b.l*3,0,1);el(b.x,b.y-b.z,b.r+.8,b.r+.8,'#c0b6ea');el(b.x,b.y-b.z,b.r,b.r,b.col)}g.globalAlpha=1;
  if(TH==THEMES.storm&&!calm){g.fillStyle='#fff';for(let i=0;i<70;i++){const v=60+i%5*26,x=(i*97.3+G.t*v*1.3)%(W+40)-20,y=(i*53.9+G.t*v)%(H+20)-10;g.beginPath();g.arc(x,y,1.2+i%3*.8,0,TAU);g.fill()}}
  g.textAlign='center';g.lineJoin='round';
  const label=(t,x,y,s,c)=>{g.font=s+'px "Dela Gothic One",Rubik,sans-serif';g.lineWidth=s*.28;g.strokeStyle='#fff';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
  if(G.fx)powerFx(G.fx);if(G.wind)windsock();bubble();
  for(const p of G.pops){g.globalAlpha=clamp(p.l*3,0,1);label(p.t,p.x,p.y,16,'#e0313c')}g.globalAlpha=1;
  if(G.mode=='play'){
    if(G.banner>0){g.globalAlpha=clamp(G.banner*3,0,1);G.rush>1?horde(W/2,C.y-6):label(G.wave,W/2,C.y+16,64,'#e0313c');g.globalAlpha=1}
  }
}

/* ---------- Управление: несколько пальцев сразу ---------- */
const held=new Map(),K=()=>innerWidth/W;
cv.addEventListener('pointerdown',e=>{
  if(G.mode!='play')return;const x=e.clientX/K(),y=e.clientY/K();let best=null,bd=95;
  for(const h of alive(G.heroes)){if(h.held)continue;const d=Math.hypot(h.x-x,h.y-24-y);if(d<bd){bd=d;best=h}}
  if(G.npc){const n=G.npc,p=npcAt(n),d=Math.hypot(p.x-x,p.y-(n.mid||24)-y);if(d<36&&d<bd){egg(n);return}}
  if(!best)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  best.held=true;best.charge=0;best.mx=best.x;best.my=best.y;held.set(e.pointerId,{o:best,dx:best.x-x,dy:best.y-y});
});
cv.addEventListener('pointermove',e=>{const h=held.get(e.pointerId);if(!h)return;
  const q=inv(e.clientX/K()+h.dx,e.clientY/K()+h.dy),p=at(clamp(q.a,-A,A),clamp(q.b,-B,HB-16));h.o.mx=p.x;h.o.my=p.y});
const release=(e,cancel)=>{const h=held.get(e.pointerId);if(!h)return;held.delete(e.pointerId);const o=h.o;o.held=false;o.go=0;
  if(!cancel&&G.mode=='play'&&o.hp>0&&!o.stun&&o.charge>.06){toss(o,...aim(o));o.reload=CFG.reload}o.charge=0};
cv.addEventListener('pointerup',e=>release(e));cv.addEventListener('pointercancel',e=>release(e,1));
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',Sound.unlock,true);addEventListener('keydown',Sound.unlock,true);
$('go').onclick=()=>onGo&&onGo();$('alt').onclick=()=>onAlt&&onAlt();
$('pau').onclick=pause;$('ult').onclick=ult;$('coins').onclick=()=>openShop(drawMap);$('reset').onclick=()=>drawMap(true);$('buy').onclick=()=>openShop(badge);$('back').onclick=()=>{$('store').hidden=true;shopBack?.()};
$('wback').onclick=()=>{$('wiki').hidden=true};
for(const[id,k]of[['back','back'],['wback','back'],['buy','stall'],['reset','again']])$(id).innerHTML=I[k];
Sound.mute=store.get('snow.mute')==='1';
const ms=()=>document.querySelectorAll('.snd').forEach(b=>{b.classList.toggle('off',Sound.mute);b.setAttribute('aria-pressed',!Sound.mute)});
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{Sound.mute=!Sound.mute;store.set('snow.mute',Sound.mute?1:0);ms()});ms();
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
addEventListener('keydown',e=>{if(e.code=='Space'&&G.mode=='play'){e.preventDefault();ult()}if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('resize',layout);

/* ---------- Запуск ---------- */
G.api={step,draw,toss,range,startLevel,aim,inv,at,safe,shelter,openMap,egg,mk:foe,SK:SKINS,ult,win}; // для тестов
let last=0;
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;
  if(G.mode=='play')step(dt);
  if(G.mode!='map')draw();requestAnimationFrame(loop)}
function boot(d){
  if(S().team<1)endRun();
  layout();pick=S().lv;hud();
  if(d?.lvl&&d.lvl<=S().lv){startLevel(d.lvl);pause()}else openMap();
  Save.sync(()=>{hud();if(G.mode=='map'){pick=S().lv;drawMap()}});
  requestAnimationFrame(loop);
}
const hot=window.claude?.hot; // есть только при просмотре в Claude
hot?.snapshot?.(()=>G.mode=='play'||G.mode=='pause'?{lvl:G.wave}:{});
hot?.ready?hot.ready(boot):boot(hot?.data);
}
