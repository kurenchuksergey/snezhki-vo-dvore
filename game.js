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
  blockHp:2, blockH:21, // стенка из блоков: попаданий на блок, высота блока
  dizzy:1.7, foeDizzy:2.2,  // секунд без бросков после попадания
  wallCost:[60,180,400], // стенка в один этаж, Pro в два этажа, вторая Pro
  gunCost:[90,220,380], gunReload:10, gunShots:[1,2,3], gunSpread:13, gunStun:.35, // снегомёт: перезарядка, снежков за выстрел по уровням, разброс
  coverDepth:42,   // насколько близко к стенке нужно стоять, чтобы она прикрывала
  stroll:92,       // шаг бойцов, когда собирают шапки
  teaCost:30, slotCost:[0,40,150], // нанять второго и третьего бойца
  heal:5, // лечение: монет за сердечко, одинаково для обычных и героев
  idle:[2.2,4.2], idleMiss:62, // бойцы без пальца кидают сами: раз во сколько секунд и насколько мажут
  ultTime:20, // секунд на зарядку суперсилы
  iglooHp:7, iglooEvery:8, iglooPair:13, // иглу: прочность и секунд между выходами, когда одно и когда их несколько (у каждого). 
  iglooTired:1.25, iglooMost:40, // каждый следующий выходит во столько раз позже, но не реже раза в 40 секунд. Пока иглу цело, враги идут
  types:{
    kid:  {hp:2, speed:48, aim:1, size:1,   coat:'#46516e',dark:'#2f3850',hat:'#ffd23f'},
    fast: {hp:1, speed:92, aim:1.3, size:.88, coat:'#7a4fd0',dark:'#5533a3',hat:'#fff'},
    big:  {hp:3, speed:30, aim:0.8, size:1.18,coat:'#2f6fd6',dark:'#1f4da3',hat:'#ff8a3c'},
    goose:{hp:1, speed:118, aim:1.7,size:.9,  coat:'#d5dcf2',dark:'#a9b3d6',hat:'#e0313c'},   // носится как угорелый
    fan:  {hp:2, speed:44, aim:2.6, size:1.05,coat:'#3b3f58',dark:'#262a40',hat:'#c9cde0'},   // воздухан: грозится и мажет
    capy: {hp:2, speed:26, aim:1, size:1.08,coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e',calm:1}, // ничего не волнует, почти не кружится голова
    puff: {hp:2, speed:34, aim:1.2,size:1.02,coat:'#ff7ac0',dark:'#d14c92',hat:'#fff'},   // надувной зазывала от магазина, первое попадание его сдувает
// боссы: base задаёт тело, приёмы в bosses.js
penguin:{boss:1,hp:5, speed:46,aim:1.5,size:1.4, coat:'#2b2f52',dark:'#1a1c38',hat:'#ff8a3c',calm:1},
    kolb:   {boss:1,hp:5, speed:34,aim:1.2,size:1.25,coat:'#c2503f',dark:'#8f3529',hat:'#2b2350',calm:1}, // каждое попадание отрезает ломтик
    sucker: {boss:1,hp:4, speed:30,aim:1.2,size:1.4, coat:'#2f7fe0',dark:'#1f5cad',hat:'#e0313c',calm:1},
    six:    {boss:1,hp:5, speed:52,aim:1.2,size:1.3, coat:'#e0506a',dark:'#a93450',hat:'#ffc21f',calm:1,shots:2},
    cat:    {boss:1,hp:5, speed:24,aim:1.1,size:1.45,coat:'#ff9f4a',dark:'#d97b2b',hat:'#ffc21f',calm:1},
    babun:  {boss:1,hp:6, speed:46,aim:1.2,size:1.22,coat:'#eef0fa',dark:'#c3c8e0',hat:'#e0313c',calm:1},
    granny: {boss:1,hp:5, speed:34,aim:1.1,size:1.2, coat:'#5f8f7a',dark:'#456d5c',hat:'#cbbce8',calm:1},
    son:    {boss:1,hp:5, speed:40,aim:1.2,size:1.15,coat:'#2f6fd6',dark:'#1f4da3',hat:'#2b2350',calm:1},
    wolf:   {boss:1,hp:5, speed:44,aim:1.1,size:1.22,coat:'#2a2733',dark:'#45404f',hat:'#2a2733',calm:1},
    moroz:  {boss:1,hp:14, speed:34,aim:1.1,size:1.25,coat:'#2f62d6',dark:'#1d3f9c',hat:'#fff',calm:1},
    skuf:   {boss:1,hp:5, speed:26,aim:1.1,size:1.2, coat:'#8a5a3c',dark:'#6a4229',hat:'#f3bd97',calm:1},
    bigfan: {boss:1,base:'fan',hp:3,speed:30,aim:1,size:1.6,coat:'#3b3f58',dark:'#262a40',hat:'#ffc21f',calm:1}
  }
};

/* ---------- Герои: облик + суперсила (заряжается сама, запускается кнопкой) ----------
   st: форма шапки (9 мандарин, 3 каска), null = шапки нет */
const SKINS={
  red:   {name:'Наши',cost:0,  coat:'#e0313c',dark:'#ab1c35',hat:'#fff',st:0},
  queen: {name:'Снежная королева',pow:'Заморозка',cost:399,coat:'#7fb8e6',dark:'#5c97cf',hat:'#fff',st:null},
  dragon:{name:'Змей Горыныч',pow:'Огонь',cost:899,coat:'#5aa64a',dark:'#3c7a35',hat:'#f4d47a',st:null},
  capy:  {name:'Капибара',pow:'Щит',cost:1099,coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e',st:9},
  dino:  {name:'Динозавр',pow:'Топот',cost:1249,coat:'#4fb06a',dark:'#2f8450',hat:'#ff8a3c',st:null},
  robot: {name:'Робот',  pow:'Очередь',cost:1399,coat:'#a5b4cb',dark:'#74839f',hat:'#5b93d6',st:null}
};

/* ---------- Мир и размеры ---------- */
let sc=1,W=400,H=700,bg=null,TH=THEMES.day;
const level=()=>LEVELS[G.wave-1];
// Ось F: направление броска наших, ось L: вдоль линии команд. Точка поля = центр + a*L + b*F
let C={x:200,y:380},L={x:.93,y:-.37},F={x:-.38,y:-.925},A=118,B=200,EB=30,HB=-72,det=1;
const at=(a,b)=>({x:C.x+a*L.x+b*F.x,y:C.y+a*L.y+b*F.y});
const inv=(x,y)=>{x-=C.x;y-=C.y;return{a:(x*F.y-y*F.x)/det,b:(L.x*y-L.y*x)/det}};
const G={mode:'map',looks:{},wave:1,gun:null,heroes:[],foes:[],balls:[],gifts:[],walls:[],igloos:[],hats:[],loot:[],fresh:[],picked:0,sweep:null,npcs:[],beds:[],bits:[],pops:[],t:0,fire:0,shake:0,banner:0,next:0};
window.snowGame=G; // для отладки в консоли

function layout(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);
  const old=[...G.heroes,...G.foes,...G.walls,...G.igloos,...G.hats,...(G.gun?[G.gun]:[])].map(o=>{const q=inv(o.x,o.y),t=o.tx!=null&&inv(o.tx,o.ty);return[o,q.a/A,q.b/B,t&&t.a/A,t&&t.b/B]});
  if(cv.width!=(w*d|0)||cv.height!=(h*d|0)){cv.width=w*d;cv.height=h*d}
  sc=Math.min(w/350,h/560);W=w/sc;H=h/sc;
  const k=clamp((W/H-.65)/.6,0,1),mix=(a,b)=>a+(b-a)*k;
  F={x:mix(-.31,-.8),y:mix(-.95,-.6)};L={x:mix(.945,.84),y:mix(-.33,-.5)};det=L.x*F.y-L.y*F.x;
  A=mix(106,140);C={x:W/2,y:(H+74)/2};
  B=Math.min((W/2-16-A*L.x)/-F.x,((H-74)/2-14+A*L.y)/-F.y,290);
  EB=B*.14;HB=-B*.36;
  for(const[o,a,b,ta,tb]of old){Object.assign(o,at(a*A,b*B));if(o.tx!=null){const t=at(ta*A,tb*B);o.tx=t.x;o.ty=t.y}}
  G.balls.length=0;
  sc*=d;paintBg();
}
const depth=()=>.94;
// всё, что стоит вокруг поля: за этим пасхалки наполовину прячутся. paintOn рисует предметы заново на другом холсте
let scenery=[],paintOn=null;
const TALL={house:[105,58],snowman:[78,20],car:[34,32],garage:[48,34],lamp:[92,12],slide:[70,32],tower:[70,28]}; // высота и полуширина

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
  let c=bg.getContext('2d');c.scale(sc,sc);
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
  const props=lv.props.map(([k,side,off,f,col])=>{const p=side=='T'?at(A*f,B+off):at(side=='R'?A+off:-A-off,B*f);return[p,()=>P[k][1](p,col),P[k][0],k]});
  for(let i=0;i<900&&props.length<70;i++){const p={x:r()*(W+60)-30,y:r()*(H+60)},q=inv(p.x,p.y);
    if(!(q.b>B+24||(q.b>-B*.9&&(q.a>A+66||q.a<-A-74)))||(Math.abs(q.b-m)<34&&lv.decal!='rink'))continue;
    if(props.some(o=>Math.hypot(o[0].x-p.x,(o[0].y-p.y)*1.4)<(o[2]||0)+31))continue;
    const h=46+r()*30;props.push([p,()=>tree(p.x,p.y,h),0,'tree',h])}
  props.sort((a,b)=>a[0].y-b[0].y).forEach(o=>o[1]());
  paintOn=(ctx,list)=>{const was=c;c=ctx;for(const o of list)o.draw();c=was};
  scenery=props.map(([p,draw,,k,h])=>({draw,x:p.x,y:p.y,k,h:h||TALL[k][0],r:h?h*.3:TALL[k][1]}));
}

const sfx={me:()=>Sound.play('me'),foe:()=>Sound.play('foe'),wall:()=>Sound.play('wall'),crash:()=>Sound.play('crash'),throw:()=>Sound.play('toss'),gun:()=>Sound.play('gun'),land:()=>Sound.play('land')};

/* ---------- Ход игры ---------- */
const alive=a=>a.filter(o=>o.hp>0);
// стенка = столбики блоков: 'heights' вроде '121' задаёт силуэт. col[i]: сколько блоков осталось, dmg[i]: побито у верхнего
const COLW=23;
function newWall(x,y,heights,team,hp=CFG.blockHp,bh=CFG.blockH){const col=[...heights].map(Number),n=col.length;
  return{x,y,w:n*COLW,team,n,hp,bh,col,dmg:Array(n).fill(0),low:col.map(h=>Array(h).fill(0)),hit:Array(n).fill(0),sink:Array(n).fill(0)}} // dmg: трещины верхнего блока в столбике, low: трещины тех, что под ним
// свои стенки по уровням прокачки: силуэт первой, силуэт второй, прочность блока
const MINE=[['111','',2],['222','',2],['222','222',3]],WALLS=[['Стенка','1 этаж: прячься'],['Стенка Pro','2 этажа: стой и кидай'],['Вторая Pro','ещё одна в 2 этажа']];
/* Снежок попал в столбик i: трескается тот блок, куда попали. Сломался верхний: столбик ниже на блок. Сломался нижний: он вылетает, а всё, что стояло на нём, опускается */
function smash(w,i,b){
  const hurt=b.boot?w.hp:b.r>7?2:1,low=w.low[i],top=w.col[i]-1,row=!w.team&&hurt>=w.hp?top:clamp(Math.floor(b.z/w.bh),0,Math.max(0,top)),under=row<top;
  under?low[row]=w.team?low[row]+hurt:Math.min(w.hp-1,low[row]+hurt):w.dmg[i]+=hurt; // наша стенка крепче: нижний блок трескается, но держит, пока на нём стоят
  w.hit[i]=.16;w.sink[i]=0;puff(b.x,b.y,b.z,8);sfx.wall();
  if((under?low[row]:w.dmg[i])<w.hp)return;
  w.col[i]--;if(w.team&&!b.boot)count('walls');
  if(under){low.splice(row,1);low.push(0);w.hit[i]=w.sink[i]=.24} // sink: сколько секунд столбик оседает
  else w.dmg[i]=w.col[i]?low[w.col[i]-1]:0;
  const a=(i+.5)*w.w/w.n-w.w/2,x=w.x+a*L.x,y=w.y+a*L.y,z=(row+.5)*w.bh,k=w.team?1:-1;
  puff(x,y,z,12);
  for(let j=0;j<5;j++)G.bits.push({x:x+R(-6,6),y:y+R(-3,3),z:z+R(-5,5),vx:F.x*k*R(30,90)+R(-30,30),vy:F.y*k*R(30,90)+R(-14,14),vz:R(50,130),r:R(4,6.5),l:R(.7,1.1),col:j%2?'#fff':'#e6dffa'});
  sfx.crash();buzz('medium');
}
function setWalls(){
  const u=S().up,lv=level();G.walls=[];
  // свои стенки только купленные; где они встанут, решает карта
  if(u.wall)lv.slots.forEach(([a,back],i)=>{const m=MINE[u.wall-1],p=at(A*a,HB-back);if(m[i])G.walls.push(newWall(p.x,p.y,m[i],0,m[2]))});
  for(const[a,b,h]of lv.walls){const p=at(A*a,EB+(B-46-EB)*b);G.walls.push(newWall(p.x,p.y,h,1))}
  // снегомёт встаёт туда, где свободно
  const near=a=>{const p=at(A*a,HB+2);return Math.min(...G.heroes.map(h=>Math.hypot(h.x-p.x,h.y-p.y)),...G.walls.filter(w=>!w.team).map(w=>Math.hypot(w.x-p.x,w.y-p.y)-w.w*.3))},free=[-.85,-.5,-.25,0,.25,.5,.85].reduce((m,a)=>near(a)>near(m)+4?a:m),g=at(A*free,HB+2);
  G.gun=u.gun&&G.wave>1?{x:g.x,y:g.y,cd:3,per:CFG.gunReload,n:CFG.gunShots[u.gun-1],left:0,kick:0,X:null,dx:F.x,dy:F.y}:null;
}
function hero(i,k='red'){const own=k!='red',hp=CFG.heroHp+(own?1:0);return{team:0,i,...at(A*(level().slots[i>1?1:0]?.[0]??[-.6,0,.6][i])*(i==1?0:1)+(i==1?-level().slots.reduce((s,q)=>s+q[0],0)*A*.4:0),i==1?HB-78:HB-26-(level().slots[i>1?1:0]?.[1]||0)),inv:0,hp,max:hp,ult:.5,look:{hair:['#8a4b22','#3b2a24','#e3a548'][i],hat:0},size:1.08,skin:k,coat:SKINS[k].coat,dark:SKINS[k].dark,hat:SKINS[k].hat,idle:R(1,3),step:0,stun:0,reload:0,charge:0,held:false,arm:0,down:0,flash:0}}
// у каждого своё лицо
const face=k=>({skin:any(['#ffcfae','#f6bd95','#ffe0c8','#d99a6c','#a86f48']),hair:any(['#3b2a24','#8a4b22','#e3a548','#c2452d','#6b6f86']),cut:R(0,3)|0,eyes:R(0,4)|0,brow:R(0,3)|0,nose:R(0,3)|0,extra:k=='big'?any(['beard','stache','beard']):any(['','','freckles','plaster','tooth','braces']),hat:hatFor(k)});
// в одном бою у каждого типа врагов два лица, отличаются они шапками: каждое новое лицо это семь новых картинок
const crowd=k=>{const a=G.looks[k]=G.looks[k]||[face(k),face(k)];return{...any(a),hat:hatFor(k)}};
const bossFace=k=>dummy(k).look;
function foe(k){const t={...CFG.types[k]};if(t.boss)t.hp+=level().boss||0;const o={team:1,k,...t,look:t.boss?bossFace(k):crowd(k),max:t.hp,...at(R(-A,A),B+R(34,60)),tx:0,ty:0,wait:0,step:0,stun:0,arm:0,wind:0,cd:R(1.4,4),down:0,flash:0,born:R(0,1.6)};if(BOSS_CLASS[k])o.brain=new BOSS_CLASS[k](o,world4ai);return o}
// Отряд (SPEC, раздел 3). Бойцы не пропадают: раны остаются между боями, лечат в магазине.
// id бойца: red0, red1, red2 или имя героя. S().wounds[id]: сколько сердечек не хватает
const kind=id=>id.startsWith('red')?'red':id, full=id=>CFG.heroHp+(kind(id)=='red'?0:1), health=id=>full(id)-Math.min(full(id),S().wounds[id]||0);
const squad=()=>S().squad.filter(k=>SKINS[k]).slice(0,3), room=()=>3-squad().length; // герои в отряде и сколько мест осталось обычным
const roster=()=>[...squad(),...Array.from({length:Math.min(S().team,room())},(_,i)=>'red'+i)]; // всегда не больше трёх
const ready=()=>roster().filter(id=>health(id)>0), lying=()=>roster().filter(id=>health(id)<=0);
const wound=h=>{const n=full(h.id)-clamp(h.hp,0,full(h.id));if(n)S().wounds[h.id]=n;else delete S().wounds[h.id];Save.put()}; // сразу при попадании: выход и перезапуск не лечат
const freeCare=id=>!ready().length&&roster().includes(id); // все лежат: одного лечим бесплатно
const healCost=id=>freeCare(id)?0:CFG.heal*Math.min(CFG.heroHp,full(id)-health(id)); // герой с четырьмя сердечками не дороже обычного бойца
const heal=id=>{const c=healCost(id),d=S();if(!d.wounds[id]||c>d.coins)return false;d.coins-=c;delete d.wounds[id];Save.put();return true};
// подлечить всех разом: сначала тех, кто на носилках, и на сколько хватит монет
function healPlan(){
  const hurt=roster().filter(id=>health(id)<full(id)).sort((a,b)=>health(a)-health(b)),total=hurt.reduce((s,id)=>s+healCost(id),0),ids=[];let cost=0;
  for(const id of hurt)if(cost+healCost(id)<=S().coins){ids.push(id);cost+=healCost(id)}
  return{hurt,ids,cost,total}}
const healAll=()=>{for(const id of healPlan().ids)heal(id)};
const hire=()=>S().team++;
const hearts=(n,max)=>'<span class="hearts" role="img" aria-label="Жизни: '+n+' из '+max+'">'+Array.from({length:max},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+I.hp+'</i>').join('')+'</span>';
const portrait=id=>icon((health(id)>0?'skin-':'bed-')+kind(id));
// лазарет: одинаковый в магазине и в окне поражения
const ward=ids=>'<div class="ward">'+ids.map(id=>{const n=health(id),c=healCost(id),poor=c>S().coins;
  return'<div class="'+(n?'':'down')+'"><img src="'+portrait(id)+'" alt="'+SKINS[kind(id)].name+'">'+hearts(n,full(id))+(n==full(id)?'<span class="ok">'+I.yes+'</span>':'<button data-heal="'+id+'" class="price'+(c?'':' free')+'"'+(poor?' disabled':'')+' aria-label="Подлечить, '+(c?'цена '+c:'бесплатно')+'">'+(c?(poor?I.lock:'')+c+I.coin:'Бесплатно')+'</button>')+'</div>'}).join('')+'</div>';
const wireWard=(box,after)=>{for(const b of box.querySelectorAll('[data-heal]'))b.onclick=()=>{if(heal(b.dataset.heal)){Sound.buy();after()}}};
const crewIcons=()=>{const a=roster(),up=ready().length;return'<span class="crew" role="img" aria-label="В строю: '+up+' из 3">'+[0,1,2].map(i=>'<img src="'+(a[i]?portrait(a[i]):icon('skin-red'))+'" alt="" class="'+(a[i]?'':'gone')+'">').join('')+'</span>'};
// враг либо стоит на поле с начала боя, либо по одному выходит из иглу. Больше они ниоткуда не берутся
const kinds=l=>[...new Set([...Object.keys(l.start),...(l.igloos||[]).flatMap(i=>i[2])])];
// бой идёт, пока есть враги на поле или цело хоть одно иглу
const domes=()=>G.igloos.filter(i=>i.hp>0), left=()=>alive(G.foes).length+domes().length;
// чем дольше стоит, тем реже выходят, но совсем не останавливается
// на финале иглу торопится, и тем сильнее, чем больше героев в отряде: rush в levels.js
const premium=()=>G.heroes.filter(h=>h.skin!='red').length, rush=()=>level().rush?.[premium()]??1;
const iglooWait=n=>rush()*Math.min(CFG.iglooMost,(domes().length>1?CFG.iglooPair:CFG.iglooEvery)*CFG.iglooTired**(n-1));
const nextUp=i=>i.out[0]||(i.extra=i.extra||any(['kid','kid','fast'])); // кто выйдет следующим
function leave(i){ // следующий в очереди выходит из двери
  const late=!i.out.length,k=nextUp(i),o=foe(k);i.out.shift();i.extra=null;if(late){o.bald=1;o.look.hat=null}
  o.born=0;o.x=i.x-F.x*20+7;o.y=i.y-F.y*20;o.cd=R(1.5,3);goal(o);G.foes.push(o);warm.add(o);i.pop=.6;i.n=(i.n||0)+1;i.cd=i.per=iglooWait(i.n);sfx.land();
  if(o.boss){G.bossIn=k;G.banner=2.4;Sound.win();buzz('medium');talk(o,'in',1)}hud();
}
function startLevel(n){
  dedHush();
  if(!ready().length)return openShop(()=>{openMap()}); // некому идти: сначала в лазарет
  G.wave=pick=n;G.looks={};G.sec=0;G.took=null;G.mode='play';Sound.battle(true);Sound.tune=(n-1)%TUNES.length;G.calm=0;const lv=level(),d=S();G.loot=[];G.fresh=[];G.picked=0;G.sweep=null;G.newBoss=G.gone=null;
  layout();{const a=ready(),pos=[[],[0],[0,2],[0,1,2]][a.length];G.heroes=a.map((id,i)=>{const h=hero(pos[i],kind(id));h.id=id;h.hp=h.from=health(id);return h});G.beds=lying()}G.balls=[];G.gifts=[];G.foes=[];G.bits=[];G.pops=[];G.howl=0;G.hats=[];G.say=null;G.talk=1.5;G.banner=2;G.fx=null;G.volley=0;G.fire=1.6;G.next=0;held.clear();
  if(d.tea){for(const h of G.heroes){h.hp++;h.max++}d.tea=0;Save.put()}
  setWalls();
  G.igloos=(lv.igloos||[]).filter(q=>premium()>=(q[3]||0)).map(([a,b,out],i)=>({...at(A*a,EB+(B-40-EB)*b),hp:lv.dome||CFG.iglooHp,max:lv.dome||CFG.iglooHp,out:[...out],cd:(5+i*2.5)*rush(),per:(5+i*2.5)*rush(),hit:0}));G.bossIn=null;
  G.xmas=kinds(lv).includes('cat')?{a:A*.4,b:4,...at(A*.4,4),t:null}:null;
  G.npcs=[eggFor(lv,n)];
  for(const k in lv.start)for(let j=0;j<lv.start[k];j++){const o=foe(k);o.born=0;goal(o);o.x=o.tx;o.y=o.ty;o.cd=R(2.5,5.5);G.foes.push(o)} // сразу на местах
  warm.q=[];[...G.heroes,...G.foes].forEach(o=>warm.add(o));
  {const o=G.foes.find(o=>o.boss);if(o){G.bossIn=o.k;G.banner=2.4;talk(o,'in',1)}} // нет иглу: босс стоит на поле с самого начала
  hud();G.mode='play';$('ov').hidden=true;$('map').hidden=true;$('lob').hidden=true;$('hud').hidden=false;
  ultBar();note('start');
}
function clock(){const t=Math.max(0,Math.ceil(level().time-(G.took??G.sec))),e=$('wv'),s=mmss(t);if(e.textContent!=s){e.textContent=s;$('clock').classList.toggle('late',!t)}}
function hud(){clock();$('rush').textContent=G.mode=='map'?'':alive(G.foes).length;$('domes').hidden=!G.igloos.length;$('domn').textContent=domes().length;$('sc').textContent=G.picked||0}
const STAR='<svg viewBox="0 0 24 24"><path class="leaf" d="M12 6.200C12.500 2.600 16 .9 20.200 1.700 19.600 5.600 15.800 7.400 12 6.200z"/><path class="peel" d="M12 5.600c5.600-.9 9.600 2.700 9.600 7.900 0 5.300-4.200 9-9.600 9s-9.600-3.700-9.600-9c0-5.200 4-8.800 9.600-7.900z"/><path class="shine" d="M6 13.200c.1-2.300 1.300-4 3.200-4.700"/></svg>';
// мандаринки дробные: n от 0 до 3, последняя закрашена частично
/* Мандаринки: каждая за своё дело, целиком. В сохранении по уровню лежит сумма: 1 победил, 2 никто не упал, 4 уложился во время.
   Дела копятся: не вышло всё за один бой, доберёшь в следующий раз */
const GOALS=[1,2,4],mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const peel=on=>'<i>'+STAR+(on?'<u style="width:100%">'+STAR+'</u>':'')+'</i>';
const stars=got=>'<span class="stars" role="img" aria-label="Мандаринок: '+GOALS.filter(b=>got&b).length+' из 3">'+GOALS.map(b=>peel(got&b)).join('')+'</span>';
const goals=(got,text)=>'<ul class="goals">'+GOALS.map((b,i)=>'<li class="'+(got&b?'':'miss')+'"><span class="stars" aria-hidden="true">'+peel(got&b)+'</span>'+text[i]+'</li>').join('')+'</ul>';
let onGo=null,onAlt=null;
// иконки рисует сама игра, поэтому они совпадают с тем, что на поле
const icons={};
/* Картинки для магазина и коллекции рисуются дорого, поэтому экран открывается сразу с пустыми местами,
   а картинки появляются по одной, не задерживая кадр. В лобби они ещё и заготавливаются заранее */
const DRAWN={icon:[k=>icon(k),k=>icons[k]],scene:[k=>scene(k),k=>scenes[k]],hat:[k=>hatPic(k),k=>pic[k]],npc:[k=>npcPic(k),k=>npcPics[k]]};
const later=(kind,k)=>{const u=DRAWN[kind][1](k);return u?'src="'+u+'"':'src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-pic="'+kind+' '+k+'"'};
function fillPics(){
  const t=performance.now();let e;
  while(performance.now()-t<7&&(e=document.querySelector('[data-pic]'))){const[kind,k]=e.dataset.pic.split(' ');e.removeAttribute('data-pic');e.src=DRAWN[kind][0](k)}
  if(document.querySelector('[data-pic]'))requestAnimationFrame(fillPics);
}
const stockUp=()=>{ // заготовка впрок: по одной картинке, только пока открыто лобби
  const all=[...Object.keys(SKINS).filter(k=>k!='red').flatMap(k=>[['scene',k],['icon','pow-'+k]]),...['crew'+roster().length,'wall'+Math.min(MINE.length,S().up.wall+1),'gun','tea','hats'].map(k=>['scene',k]),...Object.keys(HATS).map(k=>['hat',k]),...Object.keys(WIKI).map(k=>['icon',k])];
  const next=()=>{if(G.mode!='map')return stockUp.on=0;const q=all.find(([a,k])=>!DRAWN[a][1](k));if(!q){Sound.ready((pick-1)%TUNES.length);return stockUp.on=0}if($('store').hidden&&$('wiki').hidden)DRAWN[q[0]][0](q[1]);setTimeout(next,90)};
  if(!stockUp.on){stockUp.on=1;setTimeout(next,1500)}
};
function icon(k){
  if(icons[k])return icons[k];
  const c=document.createElement('canvas'),keep=[g,TH];c.width=c.height=168;g=c.getContext('2d',{willReadFrequently:true});TH=THEMES.day;g.scale(168/64,168/64);
  const o=CFG.types[k],sk=k.startsWith('skin-')&&k.slice(5);
  if(k=='wall'){const w=newWall(30,48,'121',1);w.w*=1;g.translate(32,40);g.scale(.74,.74);g.translate(-30,-42);wall(w)}
  else if(k=='gun'){g.translate(32,50);g.scale(.82,.82);gun({x:2,y:0,kick:0})}
  else if(k=='tea'){el(31,54,20,5,TH.sh);rr(14,28,30,26,8,'#e0313c');rr(35,28,9,26,6,'#b31f35');g.strokeStyle='#e0313c';g.lineWidth=5;g.beginPath();g.arc(46,39,7,-1.5,1.5);g.stroke();el(29,29,15,4.5,'#fff');el(29,29.5,12.5,3.2,'#a9592b');for(const x of[23,33])line(3,'#b9b4e6',[x,22],[x+3,17],[x,12],[x+3,7]);heart(29,42,.9,'#fff')}
  else if(k=='pow-capy'){el(32,32,27,27,'#ffb84a');g.fillStyle='#fff';g.beginPath();g.moveTo(32,12);g.lineTo(49,18);g.quadraticCurveTo(50,42,32,53);g.quadraticCurveTo(14,42,15,18);g.fill();heart(32,31,1.25,'#e0313c')}
  else if(k=='pow-dino'){el(32,32,27,27,'#4fb06a');el(32,41,12,9,'#fff');for(const[x,y]of[[18,29],[27,20],[38,20],[47,29]])el(x,y,5,6.5,'#fff')}
  else if(k=='pow-queen'){el(32,32,27,27,'#5c97cf');for(let i=0;i<6;i++){const a=i*TAU/6,x=32+Math.cos(a)*18,y=32+Math.sin(a)*18;line(3.600,'#fff',[32,32],[x,y]);for(const d of[-.6,.6])line(3,'#fff',[32+Math.cos(a)*11,32+Math.sin(a)*11],[32+Math.cos(a)*11+Math.cos(a+d)*7,32+Math.sin(a)*11+Math.sin(a+d)*7])}}
  else if(k=='pow-dragon'){el(32,32,27,27,'#3c7a35');for(const[c,q]of[['#ff5a3c',1],['#ffc21f',.6]]){g.save();g.translate(32,50);g.scale(q,q);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-24,-2,-15,-24,-4,-38);g.bezierCurveTo(-3,-28,3,-28,6,-33);g.bezierCurveTo(20,-18,18,-1,0,0);g.fill();g.restore()}}
  else if(k=='pow-robot'){el(32,32,27,27,'#5b7fc0');for(const[x,y,q]of[[20,42,5],[29,31,6.5],[41,21,8]]){el(x,y,q,q,'#fff');line(3,'#bcd3f5',[x-q-2,y+q+1],[x-q-8,y+q+7])}}
  else if(k=='igloo'){g.translate(32,44);g.scale(.74,.74);igloo({x:0,y:0,hit:0,hp:1,max:1,stock:1})}
  else if(k=='ice'){el(32,40,26,14,'#fff');el(32,40,23,11.500,'#a9d8f2');line(2,'#fff',[20,38],[30,34],[38,40],[46,37]);line(6,'#e0313c',[24,14],[26,28],[42,30]);line(2.5,'#5b6285',[20,35],[46,35])}
  else if(k=='wind'){line(4,INK,[14,56],[14,12]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(14,12);g.quadraticCurveTo(34,8,54,20);g.lineTo(52,28);g.quadraticCurveTo(34,30,14,30);g.fill();rr(26,11,7,18,1,'#fff')}
  else if(k=='lose'){g.translate(32,58);g.scale(1.02,1.02);folk(0,0,{mood:'sad',coat:'#e0313c',dark:'#ab1c35',hat:'#fff',hatless:1,look:{skin:'#ffcfae',hair:'#8a4b22',cut:1,eyes:0,brow:1,nose:1,extra:'',hat:0}})}
  else if(k.startsWith('bed-')){g.translate(33,50);g.scale(.82,.82);stretcher(0,0,k.slice(4))}
  else if(sk){g.translate(32,59);man({...hero(1),bald:0,skin:sk,...SKINS[sk],size:.9,x:0,y:0,npc:1,duck:0,held:false})}
  else if(o?.boss){g.translate(32,60);g.scale(.88,.88);man(dummy(k))}
  else if(o){const s=(k=='big'?.82:.95);g.translate(32,59);g.scale(s,s);man({team:1,npc:1,k,...o,size:1,max:o.hp,x:0,y:0,wait:0,step:0,stun:0,arm:0,wind:0,flash:0,down:0,born:0,duck:0,look:{skin:'#ffcfae',hair:'#8a4b22',cut:0,eyes:0,brow:1,nose:1,extra:k=='big'?'beard':'',hat:0}})}
  [g,TH]=keep;return icons[k]=c.toDataURL();
}
const heart=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-14,-1,-7,-10,0,-4);g.bezierCurveTo(7,-10,14,-1,0,8);g.fill();g.restore()};
const img=(k,alt)=>'<img src="'+icon(k)+'" alt="'+(alt||'')+'">';
const I={ // контурные значки кнопок
  send:'<svg viewBox="0 0 24 24"><path d="M20.500 4 3.500 11l6 2.500L12 20z M20.500 4 9.500 13.500"/></svg>',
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
  cards:'<svg viewBox="0 0 48 48" class="stall"><rect x="4" y="4" width="19" height="19" rx="4" fill="#cfe8ff"/><rect x="25" y="4" width="19" height="19" rx="4" fill="#ffe9b0"/><rect x="4" y="25" width="19" height="19" rx="4" fill="#d9f3df"/><rect x="25" y="25" width="19" height="19" rx="4" fill="#ddd7f0"/><path d="M8 16.500a5.500 6 0 0 1 11 0z" fill="#e0313c" stroke-width="1.800"/><path d="M7.500 17.500h12" stroke="#fff" stroke-width="3"/><path d="M34.500 7.500c2.400 0 4 3.400 4 6a4 4 0 0 1-8 0c0-2.600 1.600-6 4-6z" fill="#fff" stroke-width="1.800"/><path d="M9.500 33.500h.1M17.500 33.500h.1M9.500 38.500c2.500 2 5.500 2 8 0" stroke-width="2.600"/><path d="M32 32a2.700 2.700 0 1 1 3.700 2.500c-.9.400-1.200.8-1.200 1.900M34.500 40v.1" stroke-width="2.400"/></svg>',
  flag:'<svg viewBox="0 0 24 24"><path d="M6 21V4h12l-3 4.500 3 4.500H6"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M14.500 5 7.500 12l7 7"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3M5.500 11h13v9h-13z"/></svg>',
  stall:'<svg viewBox="0 0 48 48" class="stall"><path d="M8 22h32v20H8z" fill="#fff"/><path d="M14 28h12v14H14z" fill="#8a5a3c"/><path d="M30 28h6v7h-6z" fill="#8fd0ee"/><path d="M9 7h30l5 13H4z" fill="#fff"/><path d="M9 7h6l-3 13H4zM21 7h6l1.500 13h-9zM33 7h6l5 13h-8z" fill="#e0313c" stroke="none"/><path d="M9 7h30l5 13a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z"/></svg>'
};
function card(top,go,onG,alt,onA,withShop){
  $('txt').innerHTML=top;const b=(e,[k,label])=>{e.innerHTML=I[k];e.setAttribute('aria-label',label)};
  b($('go'),go);$('go').disabled=false;$('alt').hidden=!alt;if(alt)b($('alt'),alt);onGo=onG;onAlt=onA;$('buy').hidden=!withShop;$('ov').hidden=false;wireLoot();badge();
}
// красная точка на ларьке: на что-то уже хватает
function badge(){const d=S(),c=d.coins,u=d.up,w=CFG.wallCost[u.wall],q=CFG.gunCost[u.gun],on=w<=c||q<=c||(d.team<room()&&CFG.slotCost[d.team]<=c)||roster().some(id=>health(id)<full(id)&&healCost(id)<=c)||Object.entries(SKINS).some(([k,s])=>s.cost&&s.cost<=c&&!d.own.includes(k));
  for(const e of document.querySelectorAll('.stallbtn'))e.classList.toggle('dot',!!on)}
function pause(){if(G.mode!='play')return;G.mode='pause';drop();card('',['play','Продолжить'],()=>{G.mode='play';$('ov').hidden=true},['map','На карту'],()=>travel(0,openMap))}
const rate=()=>1+(G.heroes.every(h=>h.hp>0)?2:0)+((G.took??G.sec)<=level().time?4:0); // took: на какой секунде упал последний враг
// отряд после боя: у кого сколько осталось, раненые на носилках
const report=()=>'<div class="report">'+roster().map(id=>'<div><img src="'+portrait(id)+'" alt="">'+hearts(health(id),full(id))+'</div>').join('')+'</div>';
// строка в статистику: на каком уровне, за сколько секунд и с кем
// в статистику: событие и с чем игрок пришёл. В бою уровень тот, где дерётся, вне боя самый дальний открытый
function note(what,fight=true){const d=S();Stat.send(what,{level:fight?G.wave:d.lv,sec:fight?Math.round(G.took??G.sec):0,squad:squad().join(),wall:d.up.wall,gun:d.up.gun})}
function win(){
  for(const id of G.loot)own(id);
  count('sec',Math.round(G.sec));note('win');
  const d=S(),n=rate(),i=G.wave-1,last=G.wave==LEVELS.length;
  d.st[i]=(d.st[i]||0)|n;d.lv=Math.max(d.lv,Math.min(LEVELS.length,G.wave+1));pick=Math.min(LEVELS.length,G.wave+1);Save.put();G.mode='shop';$('ults').hidden=true;drop();Sound.ready((pick-1)%TUNES.length);
  card((G.newBoss?'<div class="reveal"><img src="'+icon(G.newBoss)+'" alt=""><h2>'+BOSS[G.newBoss]+'</h2></div>':'')+'<div class="sum">'+goals(n,['Победа','Никто не слёг',mmss(G.took??G.sec)+' из '+mmss(level().time)])+report()+'</div><div id="care"></div>'+lootBox()+friendButton('friend'),last?['map','На карту']:['play','Следующий уровень'],last?()=>travel(0,openMap):()=>travel(0,()=>startLevel(G.wave+1)),last?null:['map','На карту'],()=>travel(0,openMap),1);
  $('friend').onclick=()=>invite('drug');careBar();{const k=kinds(level()).find(k=>SCENES[k]);if(k)showScene(k);else if(last)openAct()} // каждый раз, и при повторной победе тоже
}
// проиграл: все на носилках, шапки остались на поле. Одного лечим бесплатно, остальных за монеты
function careBar(){ // кнопка лечения в окне итогов
  const e=$('care');if(!e)return;const p=healPlan(),ok=p.ids.length;e.hidden=!p.hurt.length;
  e.innerHTML='<button id="healall" class="price wide"'+(ok?'':' disabled')+'><small>'+(ok&&p.cost<p.total?'Подлечить, на сколько хватит':'Подлечить всех')+'</small><span>'+(ok?'':I.lock)+(ok?p.cost:p.total)+I.coin+'</span></button>';
  $('healall').onclick=()=>{healAll();Sound.buy();refreshCard()};
}
function refreshCard(){const r=$('txt').querySelector('.report');if(r)r.outerHTML=report();careBar();badge()}
function lose(){
  count('sec',Math.round(G.sec));note('lose');G.mode='over';$('ults').hidden=true;drop();Save.put();loseCard();
  try{tg?.HapticFeedback?.notificationOccurred('error')}catch(e){}
}
function loseCard(){
  const ids=roster();
  card('<div class="lose"><h2>'+(ready().length?'Готовы к бою':'Кого подлечить?')+'</h2>'+ward(ids)+'</div>'+leftBox(),['again','Ещё раз'],()=>travel(0,()=>startLevel(G.wave)),['map','На карту'],()=>travel(0,openMap),1);
  $('go').disabled=!ready().length;wireWard($('txt'),loseCard);
}
/* ---------- Магазин: отдельный экран, на каждой картинке видно, что даёт покупка ---------- */
const scenes={};
function scene(k){
  if(scenes[k])return scenes[k];
  const c=document.createElement('canvas'),keep=[g,TH];c.width=480;c.height=300;g=c.getContext('2d',{willReadFrequently:true});TH=THEMES.day;g.scale(3,3);
  const me=(x,y,o)=>man({...hero(1),bald:0,stun:0,skin:'red',...SKINS.red,size:1,x,y,npc:1,held:false,...o}),
    bad=(x,y,o)=>folk(x,y,{coat:'#12958c',dark:'#0b6d70',...o}),
    ball=(x,y,q=5)=>{el(x,y,q+1,q+1,'#8f83c9');el(x-.4,y-.5,q,q,'#fff')},
    fly=(x,y,dx,dy,q)=>{for(let i=1;i<4;i++)line(2.4,['#b9b0e4','#cfc8ee','#e2ddf6'][i-1],[x+dx*(i*9),y+dy*(i*9)],[x+dx*(i*9+5),y+dy*(i*9+5)]);ball(x,y,q)},
    boom=(x,y)=>{for(let i=0;i<9;i++){const a=i*TAU/9;el(x+Math.cos(a)*(9+i%3*3),y+Math.sin(a)*(8+i%2*4),3.4,3.4,'#c0b6ea');el(x+Math.cos(a)*(9+i%3*3)-.5,y+Math.sin(a)*(8+i%2*4)-.5,2.7,2.7,'#fff')}},
    H=(x,y,o)=>me(x,y,{skin:k,...SKINS[k],...o});
  if(k=='hats'){for(const[h,x,y,q,a]of[['tree',34,58,1.300,-.15],['tophat',112,58,1.250,.2],['cone',72,54,1.250,0],['melon',46,88,1.500,.1],['pom',84,90,1.600,-.1],['duck',122,92,1.300,.1]]){g.save();g.translate(x,y);g.scale(q,q);g.rotate(a);HATS[h].d('#12958c','#ffd23f');g.restore()}}
  else if(k.startsWith('wall')){const m=MINE[k[4]-1];g.translate(m[1]?6:26,m[1]?12:6);g.scale(m[1]?.72:.8,m[1]?.72:.8);if(m[1])wall({...newWall(132,58,m[1],0)});if(m[1])me(168,82,{duck:m[1]=='111'?1:0});wall({...newWall(58,84,m[0],0)});me(96,108,{duck:m[0]=='111'?1:0})}
  else if(k=='gun'){g.save();g.translate(112,88);g.scale(1.15,1.15);gun({x:0,y:0,kick:0});g.restore();fly(76,42,.6,.55);bad(40,72,{mood:'ouch',hatless:1});boom(47,38)}
  else if(k=='tea'){me(52,88);g.save();g.translate(72,30);g.scale(1.05,1.05);el(31,54,20,5,TH.sh);rr(14,28,30,26,8,'#e0313c');g.strokeStyle='#e0313c';g.lineWidth=5;g.beginPath();g.arc(46,39,7,-1.5,1.5);g.stroke();el(29,29,15,4.5,'#fff');el(29,29.5,12.5,3.2,'#a9592b');for(const x of[23,33])line(3,'#b9b4e6',[x,22],[x+3,17],[x,12],[x+3,7]);g.restore();heart(50,20,1.5,'#e0313c');line(3.4,INK,[27,20],[35,20]);line(3.4,INK,[31,16],[31,24])}
  else if(k.startsWith('crew')){const n=+k[4];[[38,86],[80,92],[122,86]].forEach(([x,y],i)=>{g.globalAlpha=i<n?1:.3;me(x,y)});g.globalAlpha=1;if(n<3){const x=[52,94,134][n];el(x,34,13,13,'#12958c');line(4.500,'#fff',[x-7,34],[x+7,34]);line(4.500,'#fff',[x,27],[x,41])}}
  else if(k=='red'){me(40,86);me(80,92,{held:0});me(120,86)}
  else if(k=='capy'){H(80,92,{size:1.25});arc(80,60,37,0,TAU,4,'#ffb84a');g.globalAlpha=.18;el(80,60,37,37,'#ffb84a');g.globalAlpha=1;ball(30,34);boom(43,42);ball(134,40);boom(120,46);heart(128,78,1.2,'#e0313c');heart(31,76,1.2,'#e0313c')}
  else if(k=='dino'){for(let i=0;i<3;i++){g.strokeStyle='#4fb06a';g.lineWidth=3.5-i*.6;g.beginPath();g.ellipse(112,92,22+i*22,9+i*8,0,Math.PI*.7,Math.PI*1.5);g.stroke()}H(118,90,{size:1.35});bad(30,58,{down:.2,hatless:1});bad(62,46,{mood:'ouch',hatless:1})}
  else if(k=='queen'){H(122,94,{size:1.150,mood:'act'});for(const[x,y]of[[32,68],[70,88]]){bad(x,y,{mood:'fear'});g.globalAlpha=.6;poly('#a9defa',[x-19,y+4],[x-20,y-42],[x-9,y-60],[x+11,y-58],[x+20,y-38],[x+19,y+4]);g.globalAlpha=.9;line(2.600,'#fff',[x-12,y-44],[x-13,y-22]);g.globalAlpha=1}}
  else if(k=='dragon'){for(const[x,y,a,q]of[[20,70,-.4,15],[36,38,.5,13],[14,40,.2,11]]){g.save();g.translate(x,y);g.rotate(a);rr(-q/2-1,-q/2-1,q+2,q+2,2,'#bfb3e6');rr(-q/2,-q/2,q-2,q-2,2,'#fff');g.restore()}for(let i=0;i<9;i++){const z=i/9;el(98-z*62,56+Math.sin(i*2)*z*12,5+z*11,5+z*10,['#ff8a3c','#ffc21f','#ff5a3c'][i%3])}H(118,94,{size:1.100,mood:'angry'})}
  else if(k=='robot'){H(122,92,{size:1.25});for(const[x,y,q]of[[92,56,6],[72,44,5.5],[78,70,6],[54,58,5]])fly(x,y,.75,.35,q);bad(26,66,{mood:'fear'})}
  [g,TH]=keep;return scenes[k]=c.toDataURL();
}
let shopBack=null;
function openShop(back){shopBack=back;$('store').hidden=false;$('list').scrollTop=0;shop()}
function shop(){
  const d=S(),u=d.up,pips=n=>'<span class="pips">'+[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span>';
  const price=(id,c,label)=>'<button id="'+id+'" class="price"'+(c>d.coins?' disabled':'')+' aria-label="'+label+', цена '+c+'">'+(c>d.coins?I.lock:'')+c+I.coin+'</button>';
  const item=(k,name,mid,btn,cls='')=>'<article class="'+cls+'"><img '+later('scene',k)+' alt=""><div><h3>'+name+'</h3>'+mid+btn+'</div></article>';
  const done='<span class="done">'+I.yes+'</span>',w=CFG.wallCost[u.wall],q=CFG.gunCost[u.gun];
  const steps=(names,n,id,cost)=>'<ol class="steps">'+names.map(([a,b],i)=>'<li class="'+(i<n?'have':i==n?'next':'')+'">'+(i<n?I.yes:'')+'<b>'+a+'</b><small>'+b+'</small></li>').join('')+'</ol>';
  const wl='wall'+Math.min(MINE.length,u.wall+1);
  const bag=stock();
  let h=(bag.length?item('hats','Шапки','<span class="once">×'+bag.length+'</span>','<button id="sellall" class="price sell" aria-label="Продать все шапки за '+worth(bag)+'"><small>Продать шапки</small><span>+'+worth(bag)+I.coin+'</span></button>'):'')+'<article class="care"><h3>Лазарет</h3>'+ward(roster())+'</article>'+item('crew'+roster().length,d.team<room()?'Нанять бойца':'Отряд полный','<span class="pips">'+Array.from({length:3},(_,i)=>'<i class="'+(i<roster().length?'on':'')+'"></i>').join('')+'</span>',d.team<room()?price('buy-crew',CFG.slotCost[d.team],'Новый боец'):done)+item(wl,u.wall?WALLS[u.wall-1][0]+' стоит':'Стенки нет',steps(WALLS,u.wall),w?price('buy-wall',w,WALLS[u.wall][0]):done,'tall')+item('gun',u.gun?'Снегомёт стоит':'Снегомёта нет',steps([['Снегомёт','1 снежок: потяни на врага'],['Двойной','2 снежка подряд'],['Тройной','3 снежка подряд']],u.gun),q?price('buy-gun',q,'Снегомёт'):done,'tall')+item('tea','Чай','<span class="once">на 1 бой</span>',d.tea?done:price('buy-tea',CFG.teaCost,'Чай, плюс жизнь'));
  h+='<h2>Герои</h2>';
  for(const k in SKINS){if(k=='red')continue;const v=SKINS[k],own=d.own.includes(k),on=squad().includes(k);
    h+=item(k,v.name,'<span class="pow"><img '+later('icon','pow-'+k)+' alt="">'+v.pow+'</span>'+(own?hearts(health(k),full(k)):''),own?'<button id="wear-'+k+'" class="price '+(on?'in':'wear')+'" aria-pressed="'+on+'">'+(on?I.yes+'В отряде':'Взять')+'</button>':price('skin-'+k,v.cost,v.name),on?'cur':'')}
  if(G.mode=='map')h+='<button id="reset">'+I.again+'Начать заново</button>';
  $('list').innerHTML=h;requestAnimationFrame(fillPics);if($('reset'))$('reset').onclick=()=>{$('store').hidden=true;drawMap(true)};$('cash').textContent=d.coins;
  if($('sellall'))$('sellall').onclick=()=>{sell(stock());if($('sell')){G.loot=[];$('sell').remove();$('txt').querySelector('.hats')?.classList.add('sold')}shop()};
  const paid=()=>{Save.put();Sound.buy();hud();shop()},on=(id,c,f)=>{const e=$(id);if(e)e.onclick=()=>{if(d.coins<c)return;d.coins-=c;f();paid()}};
  wireWard($('list'),()=>{hud();shop()});on('buy-crew',CFG.slotCost[d.team],hire);on('buy-wall',w,()=>u.wall++);on('buy-gun',q,()=>u.gun++);on('buy-tea',CFG.teaCost,()=>d.tea=1);
  for(const k in SKINS){const join=()=>d.squad=[...squad().slice(room()?0:1),k]; // мест три: четвёртый герой сменяет первого
    on('skin-'+k,SKINS[k].cost,()=>{d.own.push(k);join()});on('wear-'+k,0,()=>squad().includes(k)?d.squad=squad().filter(q=>q!=k):join())}
}
/* ---------- Противники: числа берутся прямо из CFG ---------- */
const WIKI={ // имя и способность для коллекции, коротко
  kid:['Пацан с района','Обычный пацан'],
  fast:['Шустрый','Быстрый и мелкий'],
  big:['Здоровяк','Ломает стенки'],
  goose:['Гусь','Самый быстрый, бросает куда попало'],
  fan:['Воздухан','Почти всегда мажет'],
  puff:['Надувала','Заходите, у нас скидки!'],
  capy:['Капибара','Ей всё равно'],
  bigfan:['Главный воздухан','Сдувает всё'],
  sucker:['Пухосос','Втягивает снежки и шапки, потом стреляет ими веером'],
  penguin:['Пингвин-нигилист','But why?'],
  six:['Сикс-севен','Шесть-севен'],
  cat:['Котость','Роняет ёлку на бойцов'],
  kolb:['Батон Колбасенко','Орёт. Прячься за стенку'],
  babun:['Озадаченный павиан','Он в ахере'],
  granny:['Бабушка с лавочки','Кидает валенки'],
  son:['Сын маминой подруги','Летает на личном вертолёте'],
  wolf:['Волк с цитатами','Воет и сдувает снежки. Ауф'],
  skuf:['Скуф','Ездит на диване'],
  moroz:['Дед Мороз','Уже отметил. Дарит что попало'],
  igloo:['Иглу','Выпускает новых врагов']
};
const firstSeen=k=>LEVELS.findIndex(l=>kinds(l).includes(k)||k=='igloo'&&l.igloos)+1;
const BHAT={penguin:'iceberg',kolb:'headset',sucker:'fluff',six:'foam',cat:'ears',bigfan:'goldprop',skuf:'skufya',babun:'banana',granny:'shawl',son:'hairdo',wolf:'alpha',moroz:'moroz'};
const FAV={fan:'prop',capy:'mandarin',goose:'nest',...BHAT};
// альбом шапок: найденные цветные, остальные силуэтами; лишние продаются поштучно
function album(){
  const d=S(),ids=Object.keys(HATS),cell=h=>{const v=HATS[h],n=d.hats[h]||0,ok=d.hf.includes(h);
    return'<article class="hat t'+v.t+(ok?'':' dark')+'"><span class="odds" aria-label="Шанс встретить: '+(NAMED.has(h)?'секрет':odds(h))+'">'+odds(h)+'</span>'+(n>1?'<b class="cnt">×'+n+'</b>':'')+'<img '+later('hat',h)+' alt="'+(ok?'':'Не найдена')+'"><h3 '+fit(v.n)+'>'+(ok?v.n:'')+'</h3>'+(n?'<button id="h-'+h+'" class="price sell" aria-label="Продать «'+v.n+'» за '+v.p+', в запасе '+n+'"><small>Продать'+(n>1?' одну':'')+'</small><span>+'+v.p+I.coin+'</span></button>':ok?'<span class="cost">'+v.p+I.coin+'</span>':'')+'</article>'};
  $('wlist').innerHTML=[1,2,3,4].map(t=>{const a=ids.filter(h=>HATS[h].t==t).sort((x,y)=>HATS[x].p-HATS[y].p);return'<section class="caste c'+t+'"><h2>'+CASTE[t].n+'<small>'+a.filter(h=>d.hf.includes(h)).length+'/'+a.length+'</small></h2><div class="album">'+a.map(cell).join('')+'</div></section>'}).join('');
  for(const h of ids){const b=$('h-'+h);if(b)b.onclick=()=>{sell([h]);album();$('purse').textContent=S().coins;badge();$('towiki')?.classList.remove('dot')}}
}
/* ---------- Коллекция: три вкладки и общий счёт ---------- */
const known=k=>BOSS[k]?S().boss.includes(k):firstSeen(k)<=Math.max(S().lv,S().seen);
// [кто, уровень, номер в сохранении]
const EGGS=[...LEVELS.map((l,i)=>[l.npc,i,i]),['ded',-1,LEVELS.length],...LEVELS.map((l,i)=>[l.npc2,i]).filter(e=>e[0]).map(([k,i],j)=>[k,i,LEVELS.length+1+j])]; // вид, уровень, место в сохранении. Дед стоит в лобби, npc2 сменщики
const eggSays=k=>k=='ded'?LINES.ded.say[1]:LINES.npc[k][0];
const found=()=>{const foes=Object.keys(WIKI),hats=Object.keys(HATS);return{
  tfoe:[foes.filter(known).length,foes.length],
  that:[hats.filter(h=>S().hf.includes(h)).length,hats.length],
  tegg:[EGGS.filter(e=>S().eg[e[2]]).length,EGGS.length]}};
const progress=()=>{const a=Object.values(found());return[a.reduce((s,q)=>s+q[0],0),a.reduce((s,q)=>s+q[1],0)]};
const meter=()=>{const[n,all]=progress();return'<span class="meter"><i style="width:'+n/all*100+'%"></i></span>'};
const fit=t=>'style="--n:'+Math.max(...t.split(/[\s-]+/).map(w=>w.length))+'"'; // самое длинное слово: по нему карточка подбирает размер букв
const PAGES={tfoe:()=>openWiki(),that:()=>album(),tegg:()=>eggPage()};
function tab(id){
  for(const[k,[n,all]]of Object.entries(found())){const b=$(k);b.classList.toggle('on',k==id);b.setAttribute('aria-selected',k==id);b.querySelector('small').textContent=n+' из '+all}
  const[n,all]=progress();$('total').innerHTML='<span>Открыто '+n+' из '+all+'</span>'+meter()+(S().st[LEVELS.length-1]?'<button id="seeact" class="see">'+I.play+'Акт о расстреле</button>':'');if($('seeact'))$('seeact').onclick=openAct;
  $('wlist').scrollTop=0;PAGES[id]();$('wiki').hidden=false;requestAnimationFrame(fillPics);
}
function eggPage(){ // ненайденные не выдаём: только пустые блоки, чтобы было видно сколько осталось
  const got=EGGS.filter(e=>S().eg[e[2]]),card=([k])=>{const t=eggSays(k);return'<article class="hat"><img '+later('npc',k)+' alt=""><q '+fit(t)+'>'+t+'</q></article>'};
  $('wlist').innerHTML='<section class="caste c5"><div class="album">'+got.map(card).join('')+'<article class="hat blank" aria-label="Не найдена"></article>'.repeat(EGGS.length-got.length)+'</div></section>';
}
// Поход к горе: сцена после победы над пингвином, её же можно пересмотреть в коллекции
function peng(x,y,q,t,front,walk=1){const w=Math.sin(t*8)*walk;g.save();el(x+q*8,y,q*15,q*4.500,'#9aa7d6');g.translate(x,y);g.rotate(w*.085);g.scale(q,q);
  el(-5,-1.500-Math.max(0,w)*2.500,5,2.600,'#ff8a3c');el(5,-1.500-Math.max(0,-w)*2.500,5,2.600,'#ff8a3c');for(const d of[-1,1]){g.save();g.translate(d*11,-27);g.rotate(-d*(.28+w*d*.16));el(0,9,3.600,11,'#171a38');g.restore()}
  el(0,-20,12.500,18.500,'#2b2f52');if(front)el(0,-17,8.500,14,'#fff');el(0,-41,8.800,8.300,'#2b2f52');
  if(front){el(0,-40,6.400,5.600,'#fff');for(const d of[-1,1]){el(d*3,-41.500,1.500,1.900,INK);rr(d*3-2.200,-44.800,4.400,2.500,1,'#2b2f52')}poly('#ff8a3c',[-2.600,-39],[2.600,-39],[0,-35])}else{line(1.400,'#474d80',[0,-30],[0,-10])}g.restore()}
function trek(w,h,t){
  const T=13;t%=T;const sky=g.createLinearGradient(0,0,0,h*.5);sky.addColorStop(0,'#6f7fd0');sky.addColorStop(.6,'#c9b7ea');sky.addColorStop(1,'#ffd9c2');g.fillStyle=sky;g.fillRect(0,0,w,h);
  const hz=h*.5,mx=w*.6,u=Math.min(w,h*1.200);el(mx+u*.3,h*.16,u*.06,u*.06,'#fff3dc');
  poly('#a9b2e2',[-10,hz],[w*.12,hz-u*.13],[w*.24,hz-u*.05],[w*.36,hz-u*.15],[w*.5,hz]);poly('#a9b2e2',[w*.7,hz],[w*.88,hz-u*.17],[w+10,hz-u*.06],[w+10,hz]);
  const P=mx,H=Math.min(u*.44,hz*.84);poly('#8391cf',[P-u*.36,hz],[P-u*.03,hz-H],[P+u*.05,hz-H*.9],[P+u*.34,hz]);poly('#6473b8',[P-u*.03,hz-H],[P+u*.05,hz-H*.9],[P+u*.34,hz],[P+u*.04,hz],[P+u*.07,hz-H*.45]);poly('#fff',[P-u*.03,hz-H],[P-u*.13,hz-H*.69],[P-u*.07,hz-H*.73],[P-u*.04,hz-H*.6],[P+u*.01,hz-H*.72],[P+u*.045,hz-H*.62]);poly('#dfe4fa',[P-u*.03,hz-H],[P+u*.05,hz-H*.9],[P+u*.14,hz-H*.64],[P+u*.09,hz-H*.68],[P+u*.045,hz-H*.62],[P+u*.01,hz-H*.72]);
  const sn=g.createLinearGradient(0,hz,0,h);sn.addColorStop(0,'#e9e4fb');sn.addColorStop(1,'#fff');g.fillStyle=sn;g.fillRect(0,hz-1,w,h-hz+1);
  for(let i=0;i<9;i++){const y=hz+(h-hz)*(.08+(i/9)**1.700);g.strokeStyle='#cfc8ee88';g.lineWidth=1+i*.35;g.beginPath();g.moveTo(w*((i*37%100)/100-.1),y);g.quadraticCurveTo(w*((i*37%100)/100+.08),y-3-i*.5,w*((i*37%100)/100+.25),y);g.stroke()}
  // путь: k от 0 (рядом) до 1 (у подножия), дорожка чуть петляет
  const way=k=>{const d=1/(1+k*9),y=hz+(h*.93-hz)*(d-.1)/.9+u*.008;return[w*.4+(mx-w*.4)*(1-(d-.1)/.9)+Math.sin(k*9)*w*.045*d,y,u/250*d]};
  const stop=t>3.200&&t<5.400,go=t<3.200?t/3.200*.13:stop?.13:.13+(Math.min(1,(t-5.400)/6))**1.250*.87;
  for(let i=1;i<70;i++){const k=(i/70)**1.700;if(k>go)break;const[x,y,q]=way(k);el(x+(i%2?5:-5)*q,y,3.600*q,1.700*q,'#b7aee0')}
  // стая стоит и смотрит вслед. Порядок от дальних к ближним, чтобы ближние заслоняли
  [[.07,.585,.5],[.2,.6,.55],[.95,.615,.6],[.13,.665,.74],[.84,.69,.84],[.09,.79,1.080],[.93,.815,1.150]].forEach(([x,y,q],i)=>peng(w*x,h*y,u/300*q,t*.25+i,i%3!=1,.25));
  const[x,y,q]=way(go);peng(x,y,q,t,stop&&t>3.500&&t<5.100,stop?.15:1);
  const word=(s,X,Y,z,a)=>{g.globalAlpha=clamp(a,0,1);g.font=z+'px "Dela Gothic One",Rubik,sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=z*.3;g.strokeStyle='#fff';g.strokeText(s,X,Y);g.fillStyle='#2b2f52';g.fillText(s,X,Y);g.globalAlpha=1};
  if(t>9.400)word('But why?',w/2,h*.8,u*.085,Math.min((t-9.400)*1.500,(T-t)*3));
  g.fillStyle='#fff';for(let i=0;i<40;i++){const v=12+i%5*7;g.beginPath();g.arc((i*97+t*v*1.500)%(w+20)-10,(i*53+t*v)%h,1+i%3*.8,0,TAU);g.fill()}
}
// заставка босса k: рисунки и мелодии в scenes.js. Закрывается нажатием
function showScene(k,then){
  const S=SCENES[k],c=document.createElement('canvas'),b=document.createElement('section');$('trek')?.remove();b.id='trek';b.dataset.scene=k;b.setAttribute('aria-label',S.alt);b.append(c);document.body.append(b);
  const t0=performance.now(),hush=S.tune?Sound.film(S.tune,S.sec):Sound.trek(),end=()=>{hush();b.remove();then?.()};b.addEventListener('skip',end); // только для проверок: игрок досматривает до конца
  (function f(n){if(!b.isConnected)return hush();const d=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight,t=(n-t0)/1000;if(t>S.sec)return end();if(c.width!=(w*d|0)||c.height!=(h*d|0)){c.width=w*d;c.height=h*d}
    const was=G.t;G.t=Math.max(0,t);G.api.paint(c.getContext('2d'),a=>{a.g.setTransform(d,0,0,d,0,0);S.film(a,w,h,Math.max(0,t))});G.t=was;requestAnimationFrame(f)})(t0);
}
// Окно №1: кот-чиновник выдаёт талон на расстрел (снежками). Монеты за явку раз в день
// талон на 1 января: ещё рано, сегодня или уже опоздал. С декабря выписывают на следующий год
const LATE=['Сударь, вы запоздали на {n}! Поспешите, сына подруги вашей матери уже расстреляли в снежки.','Сударь, где вы ходили {n}? Снеговик вас ждал и осунулся. Бегом!','Сударь, оливье доели без вас. Успейте хоть на снежки!','Сударь, все уже слеплены, обстреляны и пьют чай. Поторопитесь!','Сударь, вы опоздали на {n}. Стенку для вас подержали, но руки мёрзнут!'];
const days=n=>n+' '+(n%10==1&&n%100!=11?'день':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'дня':'дней');
function ticket(now){
  const y=now.getFullYear(),n=Math.round((new Date(y,now.getMonth(),now.getDate())-new Date(y,0,1))/864e5);
  if(now.getMonth()==11)return{year:y+1,stamp:'Выдано'};
  if(!n)return{year:y,note:'Это сегодня! Бегите, пока снег свежий.',stamp:'Сегодня'};
  return{year:y,late:n,note:LATE[(n-1)%LATE.length].replace('{n}',days(n)),stamp:'Опоздал'}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function clerk(w,h,t){ // стена, окошко, кот; печать падает раз в три секунды
  const u=Math.min(w/300,h/190);rr(0,0,w,h,0,'#6fa08f');rr(0,h*.62,w,h*.38,0,'#4f7d6e');g.save();g.translate(w/2,h);g.scale(u,u);
  rr(-82,-172,164,128,8,'#8a5a3c');rr(-74,-164,148,116,4,'#ffe9c4');for(let i=0;i<3;i++)rr(-68+i*17,-160,13,30,1,['#e0503c','#43b9f0','#ffc21f'][i]);rr(38,-158,30,24,2,'#fff');line(2,'#b9b4c9',[42,-152],[64,-152]);line(2,'#b9b4c9',[42,-146],[60,-146]);
  const n=Math.sin(t*1.200)*1.500,q=t%3,st=q<.35?q/.35:q<1?1:Math.max(0,1-(q-1)/.5),C='#8d8aa3',D='#6b6884';
  rr(-32,-92+n*.3,64,50,16,'#3d5a86');poly('#fff',[-10,-91],[10,-91],[0,-70]);poly('#e0313c',[-3,-88],[3,-88],[4,-68],[0,-62],[-4,-68]);
  for(const d of[-1,1]){poly(C,[d*26,-118+n],[d*24,-142+n],[d*8,-130+n]);poly('#e8a6b4',[d*23,-121+n],[d*22,-135+n],[d*13,-128+n])}el(0,-111+n,28,23,C);for(const x of[-7,0,7])line(3,D,[x,-133+n],[x,-125+n]);el(0,-101+n,13,9,'#dcd9e8');poly('#e8798c',[-3,-106+n],[3,-106+n],[0,-102.500+n]);arc(-3.500,-101+n,3.500,.2,2.900,1.800,INK);arc(3.500,-101+n,3.500,.2,2.900,1.800,INK);for(const d of[-1,1])for(const y of[-103,-98])line(1.200,'#fff',[d*12,y+n],[d*32,y-2+n]);
  for(const d of[-1,1]){el(d*11,-113+n,7.500,7.500,'#fff');el(d*11+Math.sin(t*.8)*2,-112+n,2.600,4.600,INK);rr(d*11-8,-122+n,16,7,2,C);arc(d*11,-113+n,8.500,0,TAU,2.200,'#5a3a28')}line(2.200,'#5a3a28',[-2.500,-113+n],[2.500,-113+n]);
  rr(-17,-146+n,34,14,5,'#5c3d2a');rr(-22,-136+n,44,8,4,'#7a5538');
  rr(-92,-50,184,14,3,'#a9713f');rr(-92,-38,184,40,0,'#8a5a3c');rr(-32,-60,40,12,1,'#fff');rr(-26,-57,22,2,0,'#b9b4c9');rr(-26,-53,16,2,0,'#b9b4c9');
  const sy=-104+st*36;line(12,'#3d5a86',[28,-80],[24,sy+4]);el(18,sy+4,7,7,C);rr(9,sy+6,8,12,2,'#5a3a28');rr(4,sy+16,18,6,1,'#c22a3d');if(q>.33&&q<.7){g.globalAlpha=1-(q-.33)/.37;for(let i=0;i<6;i++){const a=Math.PI+i*Math.PI/5;line(2.500,'#fff',[13+Math.cos(a)*14,-50+Math.sin(a)*9],[13+Math.cos(a)*22,-50+Math.sin(a)*15])}g.globalAlpha=1}
  g.font='15px "Dela Gothic One",Rubik,sans-serif';g.textAlign='center';rr(-52,-186,104,22,5,'#c22a3d');g.fillStyle='#fff';g.fillText('ОКНО № 1',0,-170);g.restore();
}
const NEED='паспорт, СНИЛС, копию ИНН и снежки';
function openTalon(){
  const d=S(),got=d.tal==today(),tk=ticket(new Date()),b=document.createElement('section');b.id='talon';b.setAttribute('aria-label','Окно номер один');
  b.innerHTML='<canvas aria-hidden="true"></canvas><div class="paper"><h2>Талон А-'+String(1000+Math.random()*9000|0)+'</h2><p class="what">на расстрел снежками</p><p><b>1 января '+tk.year+', 00:00</b></p><p>При себе иметь: '+NEED+'.</p>'+(tk.note?'<p class="'+(tk.late?'late':'small')+'">'+tk.note+'</p>':'')+'<span class="stamp">'+tk.stamp+'</span></div>'+friendButton('talfriend')+'<div class="row"><button id="tclose" class="sq" aria-label="Закрыть">'+I.back+'</button><button id="tget" class="main"'+(got?' disabled':'')+'>'+(got?'Следующий талон завтра':'Взять талон <span>+20</span>'+I.coin)+'</button></div>';
  document.body.append(b);const c=b.querySelector('canvas'),t0=performance.now();
  $('tclose').onclick=()=>b.remove();$('talfriend').onclick=()=>invite('talon');$('tget').onclick=()=>{d.tal=today();d.coins+=20;Save.put();Sound.buy();b.remove();drawMap()};
  (function f(n){if(!b.isConnected)return;const q=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!=(w*q|0)||c.height!=(h*q|0)){c.width=w*q;c.height=h*q}const keep=[g,TH];g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);if(w)clerk(w,h,calm?1.200:Math.max(0,(n-t0)/1000));[g,TH]=keep;requestAnimationFrame(f)})(t0);
}
// «Расстрелять друга»: в Telegram открывает выбор чата, в браузере обычное «Поделиться»
function inviteText(now=new Date()){const t=ticket(now);return t.late?INVITE.late:now.getMonth()==11?INVITE.before:INVITE.today}
// талон с картинкой готовит скрипт бота; не вышло за 6 секунд или Telegram старый: обычная ссылка
let inviting=false;
async function invite(mark,text=inviteText()){
  if(inviting)return;note('friend',false);
  if(!tg?.initData||!INVITE.script||!tg.isVersionAtLeast?.('8.0'))return inviteLink(mark,text);
  inviting=true;const bs=[...document.querySelectorAll('.friend')],stop=new AbortController(),t=setTimeout(()=>stop.abort(),6000);bs.forEach(b=>b.classList.add('wait'));let id;
  try{const r=await(await fetch(INVITE.script+'?talon=1',{method:'POST',body:JSON.stringify({initData:tg.initData,mark,text}),signal:stop.signal})).json();id=r.ok&&r.id}catch(e){}
  clearTimeout(t);bs.forEach(b=>b.classList.remove('wait'));inviting=false;
  try{if(id)return tg.shareMessage(id)}catch(e){}
  inviteLink(mark,text);
}
function inviteLink(mark,text){
  const url=INVITE.bot+'?start='+mark,share='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(text),site=()=>window.open(share,'_blank','noopener');
  if(tg?.initData){try{tg.openTelegramLink(share)}catch(e){site()}return}
  if(navigator.share)navigator.share({text,url}).catch(e=>{if(e.name!='AbortError')site()});else site();
}
const friendButton=id=>'<button id="'+id+'" class="friend">'+I.send+INVITE.button+'</button>';
// «Акт о расстреле»: статистика за всю игру, потом открытка автора
function sheetOver(id,label,html){$(id)?.remove();const b=document.createElement('section');b.id=id;b.className='final';b.setAttribute('aria-label',label);b.innerHTML=html;document.body.append(b);return b}
function openAct(){
  note('act',false);
  const d=S(),n=d.n,top=Object.keys(n).filter(k=>k[0]=='x'&&WIKI[k.slice(1)]).sort((a,b)=>n[b]-n[a])[0],k=top?.slice(1);
  sheetOver('act','Акт о расстреле','<div class="paper">'+Ending.act(n,{hats:Object.keys(HATS).filter(h=>d.hf.includes(h)).length,allHats:Object.keys(HATS).length,victim:k&&{name:WIKI[k][0],pic:icon(k),times:n[top]}})+'</div><div class="row">'+friendButton('actfriend')+'<button id="actgo" class="big">Дальше</button></div>');
  $('actfriend').onclick=()=>invite('akt',INVITE.act.replace('{n}',n.out||0));sfx.crash();$('actgo').onclick=()=>{$('act').remove();openAuthor()};
}
function openAuthor(){
  note('author',false);
  const open=url=>{try{if(tg?.initData)return tg.openTelegramLink(url)}catch(e){}window.open(url,'_blank','noopener')};
  const b=sheetOver('author','Открытка от автора','<div class="photo"><img src="img/author.webp" alt="Сергей, автор игры, в костюме пса из мема, в руке табличка This is fine"><canvas aria-hidden="true"></canvas></div><div class="paper">'+Ending.card()+'</div><div class="row"><button id="authok" class="sq" aria-label="К ёлке">'+I.back+'</button><button id="channel" class="big">Мой канал</button></div>'),c=b.querySelector('canvas'),t0=performance.now();
  Sound.win();$('authok').onclick=()=>b.remove();$('channel').onclick=()=>{note('channel',false);open(AUTHOR.link)};
  (function f(now){if(!b.isConnected)return;const q=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!=(w*q|0)||c.height!=(h*q|0)){c.width=w*q;c.height=h*q}if(w)G.api.paint(c.getContext('2d'),a=>{a.g.setTransform(q,0,0,q,0,0);Ending.film(a,w,h,Math.max(0,(now-t0)/1000))});requestAnimationFrame(f)})(t0);
}
function openWiki(){
  const five=(v,steps)=>1+steps.filter(x=>v>=x).length,dots=n=>[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('');
  const row=(ic,label,n,max)=>'<p role="img" aria-label="'+label+': '+n+(max?' из '+max:'')+'">'+ic+(max?'<span class="pips">'+dots(n)+'</span>':'<b>'+n+'</b>')+'</p>';
  $('wlist').innerHTML=Object.entries(WIKI).sort((a,b)=>firstSeen(a[0])-firstSeen(b[0])).map(([k,[name,trait]])=>{
    const seen=known(k),t=CFG.types[k];
    if(!seen)return'<article class="foe dark'+(BOSS[k]?' bossy':'')+'"><img '+later('icon',k)+' alt="Ещё не встречался"><div><h3>?</h3><span class="lv">'+I.lock+firstSeen(k)+'</span></div></article>';
    const st=t?row(I.hp,'Жизни',t.hp)+row(I.bolt,'Скорость',five(t.speed,[28,40,60,100]),5)+row(I.aim,'Меткость',five(-t.aim,[-2,-1.5,-1.1,-.75]),5)+(FAV[k]?'<p class="fav"><img '+later('hat',FAV[k])+' alt="Любимая шапка: '+HATS[FAV[k]].n+'"></p>':'')
      :k=='igloo'?row(I.hp,'Прочность',CFG.iglooHp)+'<p class="fav"><img '+later('hat','igloo')+' alt="Шапка: Иглу"></p>':'';
    return'<article class="foe'+(BOSS[k]?' bossy':'')+'"><img '+later('icon',k)+' alt=""><div><h3>'+name+'</h3><span class="trait">'+trait+'</span><div class="stats">'+st+'</div>'+(SCENES[k]?'<button data-film="'+k+'" class="see">'+I.play+'Заставка</button>':'')+'</div></article>'}).join('');for(const b of $('wlist').querySelectorAll('[data-film]'))b.onclick=()=>showScene(b.dataset.film);
}
// Пасхалка говорит следующую фразу. После первого нажатия остальные договаривает сама, по одной
function eggTalk(n){const a=LINES.npc[n.id]||[''];n.said=(n.said??-1)+1;n.more=(n.more??a.length)-1;n.pause=6;n.stay=9;const t=a[n.said%a.length],l=Math.max(3,.9+t.length*.062);G.say={o:n,t,l,npc:1};G.talk=l}
function egg(n){
  const d=S();if(!n.seen){n.seen=1;const p=npcAt(n);puff(p.x,p.y,8,10);sfx.land()}eggTalk(n);if(n.t-(n.fall??-9)>3)n.fall=n.t;
  if(!d.eg[n.egg]){d.eg[n.egg]=1;const p=npcAt(n);collect(n.gift||any(Object.keys(CHANCE).filter(h=>HATS[h].t==3&&!d.hf.includes(h)))||any(Object.keys(CHANCE).filter(h=>HATS[h].t==3)),p.x,p.y-30,null,1);Save.put()}
}

/* ---------- Карта уровней ---------- */
// уровни висят на ёлке лампочками: гирлянда идёт снизу вверх, туда-обратно
const BULBS=[[16,87],[39,91],[62,91],[84,86],[74,68],[50,72],[27,67],[31,49],[51,53],[69,49],[60,31],[42,29]];
const HUE=['#ff4d57','#ffc21f','#43b9f0','#ff7ac0'];
let pick=1;
function openMap(){
  G.loot=[];
  $('ults').hidden=true;G.mode='map';Sound.battle(false);Sound.tune=0;drop();$('ov').hidden=true;$('store').hidden=true;$('wiki').hidden=true;$('hud').hidden=true;$('map').hidden=false;$('lob').hidden=false;stockUp();pick=clamp(pick,1,S().lv);drawMap();LB.stale=1;LB.wear=null;
}
function drawMap(sure){
  const d=S(),pts=BULBS.slice(0,LEVELS.length);
  // плавный провод через все лампочки, провисает между ними
  const wire=q=>q.map((p,i)=>{if(!i)return'M'+p;const o=q[i-1],turn=Math.abs(p[1]-o[1])>12,x=(o[0]+p[0])/2;return turn&&i<q.length-1?'C'+[o[0]+(o[0]>50?9:-9),o[1]-5,p[0]+(p[0]>50?14:-14),p[1]+6,p[0],p[1]]:'Q'+[x,(o[1]+p[1])/2+4,p[0],p[1]]}).join('');
  $('trail').innerHTML='<path class="base" d="'+wire([...pts,[50,9]])+'"/><path class="done" d="'+wire(pts.slice(0,d.lv))+'"/>';
  $('top').classList.toggle('on',(d.st[LEVELS.length-1]||0)>0);
  $('nodes').innerHTML=LEVELS.map((l,i)=>{const n=i+1,p=pts[i],lock=n>d.lv,st=d.st[i]||0;
    return'<button id="lv'+n+'" class="'+(n==pick?'cur ':'')+(lock?'lock':st?'lit':'next')+'" style="left:'+p[0]+'%;top:'+p[1]+'%;--c:'+HUE[i%4]+'"'+(lock?' disabled':'')+' aria-label="Уровень '+n+', '+l.name+(lock?', закрыт':'')+'"><b>'+n+'</b>'+(st?stars(st):'')+'</button>'}).join('');
  const go=n=>{pick=n;drawMap();if(LB.bg)crew()};
  LEVELS.forEach((_,i)=>$('lv'+(i+1)).onclick=()=>go(i+1));
  const l=LEVELS[pick-1],sh=$('sheet');$('purse').textContent=d.coins;$('totalon').classList.toggle('got',d.tal==today());
  if(sure){LB.stale=1;sh.innerHTML='<p class="ask">Начать заново?</p><div class="row"><button id="no" aria-label="Нет, оставить прогресс">'+I.no+'</button><button id="yes" class="warn" aria-label="Да, стереть прогресс">'+I.yes+'</button></div>';
    $('no').onclick=()=>{drawMap();LB.stale=1};$('yes').onclick=()=>{Save.reset();pick=1;hud();drawMap()};return}
  const extra=[l.ice&&'ice',l.igloos&&'igloo',l.wind&&'wind'].filter(Boolean),NAME={kid:'пацаны',fast:'шустрые',big:'здоровяки',goose:'гуси',fan:'воздуханы',puff:'надувалы',capy:'капибары',ice:'лёд',igloo:'иглу',wind:'ветер'};
  sh.innerHTML='<div class="who" aria-label="'+l.name+'">'+crewIcons()+'<u></u>'+kinds(l).map(k=>'<span class="'+(BOSS[k]&&!d.boss.includes(k)?'dark':'')+'">'+img(k,BOSS[k]?'босс':NAME[k])+'</span>').join('')+extra.map(k=>'<span class="ex">'+img(k,NAME[k])+'</span>').join('')+'</div>'
    +'<div class="acts"><button id="toshop" class="stallbtn" aria-label="Магазин">'+I.stall+'</button><button id="towiki" class="stallbtn" aria-label="Коллекция: открыто '+progress().join(' из ')+'">'+I.cards+meter()+'</button><button id="play" class="main" aria-label="Играть уровень '+pick+'">'+I.play+'<span>'+pick+'</span></button></div>';
  $('play').onclick=()=>{const b=$('lv'+pick).getBoundingClientRect();travel([b.left+b.width/2,b.top+b.height/2],()=>startLevel(pick))};
  $('toshop').onclick=()=>openShop(()=>{drawMap();crew()});$('towiki').onclick=()=>tab('that');if(!ready().length)$('play').onclick=$('toshop').onclick;badge();$('towiki').classList.remove('dot');
}
function drop(){for(const h of held.values()){if(h.gun){h.gun.held=false;continue}h.o.held=false;h.o.charge=0}held.clear()}

// замах растёт до максимума, откатывается назад и снова растёт, пока держишь палец
const power=h=>{const t=h.charge/CFG.charge%2;return t>1?2-t:t};
function range(h){return CFG.minRange+(B+12-inv(h.x,h.y).b-CFG.minRange)*power(h)}
const aim=h=>{const d=range(h);return[h.x+F.x*d,h.y+F.y*d]};
// счётчики для «Акта о расстреле» (ending.js), сохраняются вместе с прогрессом
function count(k,n=1){const c=S().n;c[k]=(c[k]||0)+n}
function toss(o,tx,ty,gun=0){
  if(!o.team&&!gun)count('shots');
  if(G.wind&&!(o.team&&G.howl)){const k=G.wind*Math.hypot(tx-o.x,ty-o.y)/300;tx+=L.x*k;ty+=L.y*k}
  const d=Math.hypot(tx-o.x,ty-o.y);
  G.balls.push({x:o.x,y:o.y,sx:o.x,sy:o.y,tx,ty,z:26,p:0,d,dur:.3+d/(o.team?400:520),team:o.team,r:gun?4.5:o.boss&&o.k!='sucker'?8:o.k=='big'?8:5.5,dmg:1,gun});
  o.arm=.25;gun?sfx.gun():sfx.throw();
}
function puff(x,y,z,n,col='#fff'){for(let i=0;i<n;i++)G.bits.push({x,y,z,vx:R(-75,75),vy:R(-26,26),vz:R(20,130),r:R(1.6,4.2),l:R(.35,.75),col})}
function pop(x,y,t){G.pops.push({x,y,t,l:.9})}
function hurt(o,b){
  if(o.team&&!b.gun)count('hits');if(o.hp>0&&o.hp<=b.dmg){if(o.team){count('out');count('x'+o.k)}else count('down')}
  o.hp-=b.dmg;o.flash=.14;if(!o.boss)o.wind=0;puff(b.x,b.y,b.z,14);o.team?sfx.foe():sfx.me();o.charge=0;o.ouch=.55;o.laugh=0;hatOff(o,b);o.brain?.onDamage();if(o.k=='kolb')for(let i=0;i<4;i++)G.bits.push({x:o.x,y:o.y,z:44,vx:R(-90,90),vy:R(-40,40),vz:R(60,150),r:R(4,6),l:1.200,col:i%2?'#f2a08f':'#c2503f'});
  if(o.team){if(o.hp<=0){if(o.look.hat)collect(o.look.hat,o.x,o.y-50,o);if(o.boss&&!S().boss.includes(o.k)){S().boss.push(o.k);G.newBoss=o.k}o.bald=1}
    else if(o.k=='puff'){o.speed=95;o.go=1;Sound.play('toss');talk(o,'hit',1)}
    o.stun=Math.max(o.stun,b.gun?CFG.gunStun:o.calm?.45:CFG.foeDizzy);if(o.boss)talk(o,o.hp<=0?'ko':o.hp==1?'last':'hit',1);else if(!o.calm&&o.k!='puff'&&Math.random()<.3)talk(o,'hit');buzz('light')}
  else{o.stun=CFG.dizzy;o.inv=.9;G.shake=calm?0:.22;for(const f of alive(G.foes))if(!f.stun&&!f.calm&&Math.random()<.7)f.laugh=R(.9,1.6);const w=any(alive(G.foes).filter(f=>f.laugh));const b0=alive(G.foes).find(f=>f.boss&&!f.stun);if(Math.random()<.4)talk(o,'hit');else if(b0||w)talk(b0||w,'win');buzz('heavy')}
  if(!o.team)wound(o);
  if(o.hp<=0){o.down=.001;for(const[k,h]of held)if(h.o==o)held.delete(k);o.held=false}
  hud();
}

/* ---------- Иглу, ветер, шапки, реплики ---------- */
function say(o,t,force){if(!force&&(G.talk>0||calmTalk))return;const l=Math.max(1.9,.9+t.length*.062);G.talk=l+.3;G.say={o,t,l}} // длинную фразу держим дольше
const calmTalk=false,any=a=>a[Math.random()*a.length|0];
// фраза на случай из lines.js: сперва своя, иначе общая для всех врагов
const talk=(o,when,force)=>{const t=nextLine(LINES[o.team?o.k:o.skin],when)||(o.team&&!o.boss&&nextLine(LINES.any,when));if(t)say(o,t,force)};
const POWER={
  capy(){for(const h of alive(G.heroes)){h.hp=Math.min(h.max,h.hp+1);wound(h);h.stun=0;h.inv=h.guard=6;pop(h.x,h.y-70,'+1')}},
  dino(){G.shake=calm?0:.6;for(const o of alive(G.foes))hurt(o,{dmg:1,x:o.x,y:o.y,z:34});for(const i of G.igloos)for(let j=0;j<3&&i.hp>0;j++)hitIgloo(i,{x:i.x+R(-15,15),y:i.y,z:R(15,35)});sfx.crash()},
  robot(h){G.volley=14;G.shooter=h},
  queen(){for(const o of alive(G.foes))if(!(o.born>0)){o.stun=Math.max(o.stun,4);o.ice=4;o.wind=0}},
  dragon(){for(const w of G.walls)if(w.team)w.col.forEach((c,i)=>{if(c){const p=inv(w.x,w.y),q=at(p.a+(i+.5)*COLW-w.w/2,p.b);if(w.col[i]){w.dmg[i]=w.hp;smash(w,i,{x:q.x,y:q.y,z:c*w.bh,r:5})}}});
    for(const i of G.igloos)for(let j=0;j<2&&i.hp>0;j++)hitIgloo(i,{x:i.x+R(-15,15),y:i.y,z:24});for(const o of alive(G.foes))o.stun=Math.max(o.stun,1.6)}
};
function heroActs(dt){
  for(const o of G.foes)o.ice=o.stun?Math.max(0,(o.ice||0)-dt):0;
  for(const h of G.heroes)h.act=Math.max(0,(h.act||0)-dt);
}
function ult(h){if(G.mode!='play'||G.sweep||!h||h.hp<=0||h.ult<1)return;h.ult=0;h.act=1.2;G.fx={k:h.skin,t:0,x:h.x,y:h.y};POWER[h.skin](h);talk(h,'act',1);Sound.win();buzz('heavy');ultUI()}
const stars3=()=>G.heroes.filter(h=>POWER[h.skin]);
function ultBar(){const a=stars3(),u=$('ults');u.hidden=!a.length;u.innerHTML=a.map((h,i)=>'<button id="ult'+i+'" class="ult" aria-label="'+SKINS[h.skin].name+': '+SKINS[h.skin].pow+'">'+img('pow-'+h.skin)+'</button>').join('');a.forEach((h,i)=>$('ult'+i).onclick=()=>ult(h));ultUI()}
function ultUI(){stars3().forEach((h,i)=>{const b=$('ult'+i);if(!b)return;b.style.setProperty('--k',(h.ult*360|0)+'deg');b.classList.toggle('ready',h.ult>=1&&h.hp>0);b.classList.toggle('dead',h.hp<=0)})}
function world(dt){
  if(!G.sweep&&stars3().length){for(const h of stars3())if(h.hp>0)h.ult=Math.min(1,h.ult+dt/(level().ult||CFG.ultTime));ultUI()}
  if(G.fx&&(G.fx.t+=dt)>1.1)G.fx=null;
  for(const h of G.heroes)h.guard=Math.max(0,(h.guard||0)-dt);
  if(G.volley>0&&(G.vcd=(G.vcd||0)-dt)<=0){G.vcd=.16;G.volley--;const a=alive(G.foes).filter(o=>!(o.born>0)),t=any(a.filter(o=>!safe(o)))||any(G.igloos.filter(i=>i.hp>0))||any(a),h=G.shooter?.hp>0?G.shooter:any(alive(G.heroes));if(t&&h)toss(h,t.x+R(-9,9)+F.x*8,t.y+R(-9,9)+F.y*8)}
  if(G.xmas)xmasStep(G.xmas,dt);
  heroActs(dt);
  G.talk=Math.max(0,(G.talk||0)-dt);
  G.wind=G.howl||(level().wind?Math.sin(G.t*.45)*34:0); // волк воет: ветер на его стороне
  for(const o of G.foes){o.laugh=Math.max(0,(o.laugh||0)-dt);o.ouch=Math.max(0,(o.ouch||0)-dt);
    o.fear=G.balls.some(b=>!b.team&&b.p>.35&&Math.hypot(b.tx-o.x,b.ty-o.y)<44)}
  hatsFly(dt);
  // из иглу выходят по одному; если на поле пусто, ждать не заставляют
  for(const i of G.igloos){i.hit=Math.max(0,i.hit-dt);i.pop=Math.max(0,(i.pop||0)-dt);if(i.hp<=0)continue;
    const n=alive(G.foes).length;if(!n&&i.out.length)i.cd=Math.min(i.cd,1.2);const was=i.cd;i.cd-=dt;if(was>1&&i.cd<=1)sfx.wall();if(i.cd<=0)leave(i)}
  npcStep(dt);
}
function hatOff(o,b){if(o.bald||!o.team&&SKINS[o.skin].st==null)return;o.bald=1;const k=o.team?1:-1;
  G.hats.push({o,x:o.x,y:o.y,z:44*o.size,vx:F.x*k*R(20,55)+R(-35,35),vy:F.y*k*R(20,45),vz:R(90,140),rot:0,vr:R(-9,9),s:o.size*depth(o.y),coat:o.coat,hat:o.hat,st:o.team?o.look.hat:SKINS[o.skin].st})}
function hitIgloo(i,b){
  i.hp--;i.hit=.18;puff(b.x,b.y,b.z,9);sfx.wall();if(i.hp>0){if(i.hp%4==0)for(let j=0;j<4;j++)chunk(i.x+R(-20,20),i.y,R(10,34));return}
  count('domes');sfx.crash();sfx.crash();buzz('heavy');for(let j=0;j<22;j++)chunk(i.x+R(-26,26),i.y+R(-10,10),R(4,40));collect('igloo',i.x,i.y-40);
  const boss=i.out.find(k=>CFG.types[k].boss);i.out=boss?[boss]:[];if(boss)leave(i);hud(); // разбил: остальные уже не выйдут, но босс вылезет злой
 
}
const chunk=(x,y,z)=>G.bits.push({x,y,z,vx:R(-80,80),vy:R(-40,40),vz:R(60,170),r:R(4,7),l:R(.7,1.2),col:any(['#fff','#e6dffa'])});

const BOSS={penguin:'Пингвин-нигилист',kolb:'Батон Колбасенко',sucker:'Пухосос',six:'Сикс-севен',cat:'Котость',bigfan:'Главный воздухан',skuf:'Скуф',babun:'Озадаченный павиан',granny:'Бабушка с лавочки',son:'Сын маминой подруги',wolf:'Волк с цитатами',moroz:'Дед Мороз',moroz:'Дед Мороз'};
// ёлка на уровне котости: 1,3 с качается и показывает тенью, куда упадёт, потом падает, лежит и встаёт сама
const XH=112;
function xmasStep(e,dt){
  if(e.t==null)return;const was=e.t;e.t+=dt;
  if(was<1.65&&e.t>=1.65){ // упала: кружит бойцов под собой (жизни не отнимает) и сбивает по блоку со стенок
    sfx.crash();buzz('heavy');G.shake=calm?0:.25;for(let i=1;i<7;i++)puff(e.x+e.vx*i/6,e.y+e.vy*i/6,4,7);
    for(let i=0;i<9;i++)G.bits.push({x:e.x+e.vx*R(.3,1),y:e.y+e.vy*R(.3,1),z:8,vx:R(-70,70),vy:R(-40,40),vz:R(70,150),r:3.200,l:1.300,col:['#e0313c','#ffd23f','#43b9f0'][i%3]});
    for(const h of alive(G.heroes))if(!(h.inv>0)&&xmasHit(e,h.x,h.y,20)){h.stun=CFG.dizzy;h.inv=.9;h.charge=0;h.ouch=.55;hatOff(h,h)}
    for(const w of G.walls)if(!w.team)for(let c=0;c<w.n;c++){const a=(c+.5)*w.w/w.n-w.w/2,x=w.x+a*L.x,y=w.y+a*L.y;if(w.col[c]>0&&xmasHit(e,x,y,15)){w.dmg[c]=w.hp;smash(w,c,{x,y,z:w.col[c]*w.bh,r:5})}}
  }
  if(e.t>3.9)e.t=null;
}
function xmasHit(e,x,y,q){const k=clamp(((x-e.x)*e.vx+(y-e.y)*e.vy)/(XH*XH),0,1.050);return Math.hypot(x-e.x-e.vx*k,y-e.y-e.vy*k)<q}
const xmasLean=e=>e.t==null?0:e.t<1.3?0:e.t<1.65?((e.t-1.3)/.35)**2:e.t<3.2?1:Math.max(0,1-(e.t-3.2)/.6); // 0 стоит, 1 лежит
function xmasMark(e){if(e.t==null||e.t>1.65)return;const k=Math.min(1,e.t/.5),n=[-e.vy/XH,e.vx/XH],X=e.x+e.vx*k,Y=e.y+e.vy*k;g.save();g.globalAlpha=.42+.16*Math.sin(e.t*16);poly('#e0313c',[e.x+n[0]*21,e.y+n[1]*21],[X,Y],[e.x-n[0]*21,e.y-n[1]*21]);g.restore()}
function xmas(e){
  const k=xmasLean(e),th=k*Math.PI/2,wob=e.t!=null&&e.t<1.3?Math.sin(e.t*17)*.05*(1+e.t*2):Math.sin(G.t*1.300)*.012,X=(e.vx||0)*Math.sin(th),Y=(e.vy||0)*Math.sin(th)-XH*Math.cos(th),q=Math.max(.34,Math.hypot(X,Y)/XH);
  el(e.x+6,e.y+2,24,9,TH.sh);g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(X,-Y)+wob);g.scale(XH/96,q);
  rr(-4,-14,8,15,2,'#6b4256');for(let i=0;i<4;i++){const y=-10-i*19,w=29-i*5.500,h=31-i*1.500;poly('#0f4a40',[-w-1,y+1],[0,y-h],[w+1,y+1]);poly('#1f8064',[-w,y],[0,y-h],[3,y]);poly('#16664f',[3,y],[0,y-h],[w,y]);for(const d of[-1,0,1])el(d*w*.62,y-.500,w*.3,2.600,'#fff')}
  [[-14,-17,'#e0313c'],[10,-15,'#ffd23f'],[-2,-24,'#43b9f0'],[13,-33,'#e0313c'],[-10,-36,'#ffd23f'],[4,-44,'#ff7ac0'],[-7,-55,'#43b9f0'],[7,-60,'#e0313c'],[-2,-72,'#ffd23f']].forEach(([x,y,c],i)=>{el(x,y,3.600,3.600,c);el(x-1,y-1.200,1,1,'#fff');if((G.t*2+i|0)%3==0){g.globalAlpha=.35;el(x,y,6,6,c);g.globalAlpha=1}});
  g.fillStyle='#ffc21f';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,z=i%2?3.600:8.500;g.lineTo(Math.cos(a)*z,-97+Math.sin(a)*z)}g.fill();g.restore();
}
/* Подарки Деда Мороза катятся по двору. Красный с фитилём (bomb) взрывается снегом: у бойца, у нашей стенки или когда догорит.
   Боец за стенкой (со щитком) цел, удар принимает стенка.
   Зелёный с монетой: тронул бойцом или сбил снежком, монеты твои. Красный тоже можно сбить, и лучше, пока дед рядом */
const GIFT={coins:5,blast:46,touch:21};
function giftsStep(dt){
  for(const p of G.gifts){
    p.t+=dt;p.hop=Math.abs(Math.sin(p.t*6))*7*Math.min(1,p.v/40);if(p.t<0)continue;
    const was=inv(p.x,p.y).b;p.x+=p.dx*p.v*dt;p.y+=p.dy*p.v*dt;const q=inv(p.x,p.y);
    if(q.b<-B*.86||p.x<16||p.x>W-16)p.v=0; // докатился до края двора и лежит
    if(p.bomb)for(const w of G.walls)if(!w.team){const e=inv(w.x,w.y),c=Math.floor((q.a-e.a+w.w/2)/w.w*w.n);if((was-e.b)*(q.b-e.b)<=0&&w.col[c]>0){giftEnd(p);smash(w,c,{x:p.x,y:p.y,z:8,r:8})}} // сначала взрыв, пока стенка ещё цела и прикрывает
    const ball=!p.dead&&G.balls.find(b=>!b.team&&!b.dead&&b.z<34&&Math.hypot(b.x-p.x,b.y-p.y)<22);
    if(ball){ball.dead=1;giftEnd(p)}
    else if(!p.dead&&alive(G.heroes).some(h=>Math.hypot(h.x-p.x,(h.y-p.y)*1.3)<GIFT.touch))giftEnd(p);
    if(!p.dead&&p.t>(p.bomb?4.6:7))p.bomb?giftEnd(p):p.dead=1;
  }
  G.gifts=G.gifts.filter(p=>!p.dead);
}
function giftEnd(p){
  if(p.dead)return;p.dead=1;
  if(!p.bomb){S().coins+=GIFT.coins;pop(p.x,p.y-24,'+'+GIFT.coins);puff(p.x,p.y,8,8,'#ffd23f');Sound.buy();return}
  sfx.crash();buzz('heavy');G.shake=calm?0:.18;puff(p.x,p.y,10,20);for(let i=0;i<8;i++)chunk(p.x,p.y,10);
  for(const o of[...alive(G.heroes),...alive(G.foes)])if(!(o.inv>0)&&!(o.born>0)&&!(!o.team&&safe(o))&&Math.hypot(o.x-p.x,(o.y-p.y)*1.3)<GIFT.blast)hurt(o,{dmg:1,x:o.x,y:o.y,z:20,gun:0});
}
function giftDraw(p){
  if(p.t<0)return;const left=(p.bomb?4.6:7)-p.t;if(!p.bomb&&left<1.5&&(p.t*8|0)%2)return;
  const c=p.bomb?'#e0313c':'#2fa85f',c2=p.bomb?'#fff':'#ffc83a',k=p.bomb&&left<1?1+Math.sin(p.t*34)*.1:1;
  el(p.x+3,p.y+2,13,5,TH.sh);if(p.bomb)mark(p.x,p.y+1,18,'#e0313c',.35+.25*Math.sin(p.t*12));
  g.save();g.translate(p.x,p.y-11-p.hop);g.rotate(p.v?Math.sin(p.t*6)*.35:0);g.scale(k,k);
  for(const d of[-1,1]){g.save();g.translate(d*5,-13);g.rotate(d*-.5);el(0,0,6.6,4.6,INK);el(0,0,4.8,2.9,c2);g.restore()}
  rr(-12,-11,24,23,4,INK);rr(-10,-9,20,19,2.5,c);rr(4,-9,6,19,2,p.bomb?'#ab1c35':'#1f7d45');rr(-2.6,-9,5.2,19,0,c2);rr(-10,-2,20,5,0,c2);
  if(p.bomb){line(2.4,INK,[7,-11],[11,-18]);const z=2.6+Math.random()*2.4;el(11.5,-19,z+1.6,z+1.6,'#ff8a3c');el(11.5,-19,z,z,'#ffe27a')}
  else{el(0,.5,6.4,6.4,INK);el(0,.5,5,5,'#ffc21f');el(-1.2,-.8,1.6,1.6,'#fff0b0')}
  g.restore();
}
// пингвин дошёл до леса и ушёл: врага на поле больше нет, шапки с него тоже
function walkAway(o){puff(o.x,o.y,20,14);sfx.land();pop(clamp(o.x,90,W-90),Math.max(120,o.y-60),'Ушёл к горе');o.hp=0;o.down=9;G.gone=o.k;hud()}
/* ---------- Поведение противников живёт в ai.js, приёмы боссов в bosses.js ---------- */
const world4ai={gift:p=>G.gifts.push(p),G,CFG,R,any,clamp,at,inv,alive,toss,talk,hatOff,walkAway,depth,chunk,crush:(w,i)=>smash(w,i,{boot:1,x:w.x,y:w.y,z:20}),buzz,Sound,pop,say,treeHeight:XH,field:()=>({A,B,EB,W,H,L,F}),shake:t=>{G.shake=calm?0:t}};
const ai=makeAI(world4ai);
const {shelter,safe,unstick,goal}=ai;Object.assign(world4ai,{shelter,newPlace:goal});
function runGun(dt){ // стреляет игрок: потянул от снегомёта к врагу и отпустил, или просто тронул (тогда по ближайшему открытому)
  const q=G.gun;if(!q)return;q.kick=Math.max(0,q.kick-dt);q.no=Math.max(0,(q.no||0)-dt);if(!q.left)q.cd=Math.max(0,q.cd-dt);
  const d=q.X==null?1:Math.hypot(q.X-q.x,q.Y-q.y)||1,tx=q.X==null?F.x:(q.X-q.x)/d,ty=q.X==null?F.y:(q.Y-q.y)/d,k=Math.min(1,dt*18);q.dx+=(tx-q.dx)*k;q.dy+=(ty-q.dy)*k;
  if(q.left>0&&(q.wait-=dt)<=0){const e=CFG.gunSpread*(q.n>1?1:.4);toss({x:q.x+tx*16,y:q.y+ty*16,team:0},q.X+R(-e,e),q.Y+R(-e,e)*.7,1);q.kick=.12;q.wait=.13;if(!--q.left){q.cd=q.per;q.X=null}}
}
function gunFire(q){
  if(q.X==null){const o=alive(G.foes).filter(o=>!(o.born>0)).sort((a,b)=>safe(a)-safe(b)||Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0]||domes()[0];if(!o)return;q.X=o.x;q.Y=o.y}
  q.left=q.n;q.wait=.05;buzz('light')}
function hatsFly(dt){
  for(const h of G.hats){if(h.rest)continue;h.vz-=300*dt;h.z+=h.vz*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;if(h.z<=0){h.z=0;h.x=clamp(h.x,18,W-18);h.y=clamp(h.y,92,H-16);if(h.vz<-50){h.vz*=-.3;h.vx*=.4;h.vy*=.4;h.vr*=.3}else{h.rest=1;h.rot=R(-.35,.35)}}}}
function bitsFly(dt){
  for(const b of G.bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=Math.max(0,b.z+b.vz*dt);b.vz-=420*dt}
  G.bits=G.bits.filter(b=>b.l>0);
  for(const p of G.pops){p.l-=dt;p.y-=26*dt}G.pops=G.pops.filter(p=>p.l>0);if(G.say&&(G.say.l-=dt)<=0)G.say=null;}
const npcStep=dt=>{for(const n of G.npcs){n.t+=dt;if(n.seen&&(n.stay-=dt)<=0)n.seen=0;n.out=clamp((n.out||0)+(n.seen?dt*4:-dt*3),0,1);if(n.more>0&&(n.pause-=dt)<=0&&!G.say)n.seen=1,eggTalk(n)}};
function linger(dt){ // бой кончился, окно с очками открыто: пасхалки всё ещё можно трогать
  G.t+=dt;npcStep(dt);hatsFly(dt);bitsFly(dt)}
function step(dt){
  if(G.sweep&&G.mode=='play')sweep(dt);if(G.mode!='play')return;
  G.t+=dt;G.sec+=dt;clock();G.banner=Math.max(0,G.banner-dt);G.shake=Math.max(0,G.shake-dt);G.fire-=dt;
  for(const o of [...G.heroes,...G.foes]){o.flash=Math.max(0,o.flash-dt);o.arm=Math.max(0,o.arm-dt);o.stun=Math.max(0,o.stun-dt);o.thinks=Math.min(o.stun,o.thinks||0);if(o.down)o.down+=dt}
  // наши
  if(!G.sweep)for(const h of G.heroes){if(h.hp<=0)continue;h.reload=Math.max(0,h.reload-dt);h.inv=Math.max(0,h.inv-dt);h.go=0;
    if(h.held)h.idle=R(...CFG.idle);
    else if(!h.stun&&(h.idle-=dt)<=0){ // без присмотра кидает наугад
      h.idle=R(...CFG.idle);const t=any([...alive(G.foes).filter(o=>!(o.born>0)&&inv(o.x,o.y).b<B+6),...domes()]),e=CFG.idleMiss;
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
  for(const o of G.foes)ai.think(o,dt,targets);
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
    if(!b.dead)for(const o of b.team?G.heroes:G.foes){if(o.hp<=0||o.inv>0)continue;
      if(o.brain&&!o.stun&&b.p>.5&&b.z<60&&Math.hypot(b.x-o.x,b.y-o.y)<46&&o.brain.onSnowballNear(b)){b.dead=1;puff(b.x,b.y,b.z,8);sfx.land();break}
      if(safe(o))continue;
      const s=o.size*depth(o.y);
      const m=inv(o.x,o.y);
      if(Math.abs(q.a-m.a)<14*s+b.r*.6&&Math.abs(q.b-m.b)<9&&b.z<42*s){b.dead=1;if(!o.brain?.onSnowballHit(b))hurt(o,b);break}}
    if(!b.dead&&p>=1){b.dead=1;puff(b.x,b.y,0,6);sfx.land()}
  }
  giftsStep(dt);G.balls=G.balls.filter(b=>!b.dead);
  for(const w of G.walls)w.hit=w.hit.map(v=>Math.max(0,v-dt));
  bitsFly(dt);
  G.foes=G.foes.filter(o=>o.down<1.5);
  if(!alive(G.heroes).length){if((G.next+=dt)>1)lose()}
  else if(!left()&&!G.sweep){
    G.took=G.sec;Sound.win();drop();G.sweep={t:0};{const h=any(alive(G.heroes));if(h)talk(h,'win',1)}G.balls=G.balls.filter(b=>!b.team);G.gifts=[];G.hats=G.hats.filter(h=>h.loot);
    for(const h of G.heroes){h.stun=h.charge=h.arm=0;if(h.hp>0)h.bald=0}}
}


/* ---------- Рисование ---------- */
const el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const line=(w,c,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.lineCap='butt'};
const arc=(x,y,r,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,a,b);g.stroke();g.lineCap='butt'};
const INK='#2b2350';
// шапка: начало координат в центре головы
function hatShape(st,coat,hat){
  if(HATS[st]){HATS[st].d(coat,hat);return}
  if(st==3){g.fillStyle=hat;g.beginPath();g.arc(0,-6,11,Math.PI,0);g.fill();rr(-14,-8,28,4,2,hat);rr(-2.5,-18,5,11,2,'#ffc08a');return} // каска
  if(st==9){el(0,-12,6,5.5,hat);el(-1.5,-14,2,1.4,'#ffc27a');line(1.6,'#2f8a4a',[0,-17],[3,-20]);return} // мандарин
  if(st==1){rr(-13,-9,6,16,3,'#6b4a35');rr(7,-9,6,16,3,'#6b4a35');g.fillStyle=coat;g.beginPath();g.arc(0,-3,11.5,Math.PI,0);g.fill();rr(-12.5,-9,25,8,3.5,'#8a6246');return} // ушанка
  g.fillStyle=coat;g.beginPath();
  if(st==2){g.moveTo(-11.2,-2);g.quadraticCurveTo(-8,-20,15,-19);g.quadraticCurveTo(12,-10,11.2,-2);g.fill();el(15,-18,3.6,3.6,hat)} // колпак
  else{g.arc(0,-2,11.2,Math.PI,0);g.fill();el(0,-14,4,4,hat)}
  rr(-12.2,-5,24.4,5.5,2.7,hat);
}
/* ---------- Шапки: трофеи и единственный источник монет ----------
   t: каста (1 обычная, 2 редкая, 3 эпическая, 4 особая, только у боссов), d(куртка, цвет): рисунок, начало координат в центре головы; open: из-под шапки видно волосы */
const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const dome=(c,r=11.4,y=-3,k=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,y,r,r*k,0,Math.PI,0);g.fill()};
const HATS={
  pom:{n:'Помпон',p:6,t:1,d(a,b){dome(a);el(0,-15,4.5,4.5,b);rr(-12.2,-6,24.4,6,3,b)}},
  rooster:{n:'Петушок',p:6,t:1,d(){dome('#2f6fd6');g.fillStyle='#e0313c';g.beginPath();g.moveTo(-9,-9);g.quadraticCurveTo(-4,-27,15,-22);g.lineTo(9,-9);g.fill();rr(-12,-7,24,7,2,'#fff');for(let i=0;i<4;i++)rr(-10+i*5.4,-6,2.6,5,1,'#e0313c')}},
  ushanka:{n:'Ушанка',p:8,t:1,d(){rr(-14.500,-9,6,15,3,'#5c3d2a');rr(9,-9,6,15,3,'#5c3d2a');dome('#7a5538',12,-5,1);rr(-13.500,-10.500,27.500,8,3.800,'#5c3d2a');poly('#e0313c',[0,-13],[1.500,-9.500],[5,-9.500],[2.200,-7.300],[3.300,-4],[0,-6],[-3.300,-4],[-2.200,-7.300],[-5,-9.500],[-1.500,-9.500])}},
  kepka:{n:'Восьмиклинка',p:8,t:1,d(){g.fillStyle='#4a4f63';g.beginPath();g.ellipse(-1,-9,14.5,7.5,-.08,0,TAU);g.fill();for(const x of[-7,0,7])line(1,'#333748',[0,-16],[x*1.5,-5]);el(0,-16.300,1.8,1.4,'#333748');g.fillStyle='#333748';g.beginPath();g.ellipse(8,-3,10,3.4,.15,0,TAU);g.fill()}},
  panama:{n:'Панама',p:6,t:1,d(){poly('#8fc95a',[-9,-3],[-8,-16],[8,-16],[9,-3]);g.fillStyle='#6fa843';g.beginPath();g.ellipse(0,-3,16.5,5,0,0,TAU);g.fill();rr(-9,-8,18,3,1,'#fff');el(-3,-12,1.6,1.6,'#fff');el(4,-12.5,1.6,1.6,'#fff')}},
  bag:{n:'Пакет с пакетами',p:9,t:1,d(){poly('#fff',[-12,1],[-13,-12],[-7,-20],[7,-20],[13,-12],[12,1]);for(let i=0;i<4;i++)rr(-10+i*5.6,-15,2.6,15,0,'#43b9f0');arc(-5,-20,4,Math.PI,TAU,2.4,'#dfe6f4');arc(5,-20,4,Math.PI,TAU,2.4,'#dfe6f4')}},
  bucket:{n:'Ведро',p:9,t:1,d(){poly('#9fb0c6',[-13,0],[-9,-21],[9,-21],[13,0]);poly('#7d8fa8',[4,0],[3,-21],[9,-21],[13,0]);line(1.4,'#6b7b94',[-12,-5],[12,-5]);line(1.4,'#6b7b94',[-10,-17],[10,-17]);arc(0,-2,14,.25,Math.PI-.25,1.8,'#6b7b94')}},
  pot:{n:'Кастрюля',p:9,t:1,d(){rr(-13,-18,26,18,4,'#e0503c');rr(4,-18,9,18,4,'#b93527');rr(-18,-13,6,4,2,INK);rr(12,-13,6,4,2,INK);el(-4,-9,4,4,'#fff');el(-4,-9,1.7,1.7,'#ffc21f');rr(-14,-3,28,4,2,'#fff')}},
  foil:{n:'Фольга',p:14,t:2,d(){poly('#c4cede',[-13,1],[-8,-11],[-3,-14],[1,-28],[5,-13],[10,-9],[13,1]);poly('#eef3fa',[-13,1],[-8,-11],[-3,-14],[-2,-4]);poly('#95a4bd',[1,-28],[5,-13],[10,-9],[13,1],[4,-3])}},
  melon:{n:'Арбуз',p:15,t:2,d(){dome('#2f8a4a',13,-1,1.15);for(const x of[-8,-1,6])line(2.6,'#175c34',[x*.4,-15],[x,-10],[x*1.25,-2]);rr(-13.5,-3,27,4,2,'#ff5a5f');rr(-13.5,-5,27,2.4,1,'#fff');for(let i=0;i<4;i++)el(-9+i*6,-1,.9,1.3,INK)}},
  sieve:{n:'Дуршлаг',p:14,t:2,d(){dome('#b9c3d6',13,-2,1.1);rr(-19,-5,7,4,2,'#8f9cb5');rr(12,-5,7,4,2,'#8f9cb5');for(const[x,y]of[[-7,-7],[-2,-9],[3,-9],[8,-6],[-4,-13],[1,-14]])el(x,y,1.3,1.3,'#5b6785');for(const x of[-6,1,7])arc(x,-1,3,0,Math.PI,2.2,'#ffd97a')}},
  cone:{n:'Дорожный конус',p:17,t:2,d(){rr(-15,-5,30,5,2,'#d9601d');poly('#ff8a3c',[-9,-5],[-2,-30],[2,-30],[9,-5]);poly('#fff',[-6.300,-14],[-4.300,-21],[4.300,-21],[6.300,-14])}},
  pelmen:{n:'Пельмень',p:18,t:2,d(){g.fillStyle='#f6e6c8';g.beginPath();g.moveTo(-16,-2);g.quadraticCurveTo(-14,-22,0,-21);g.quadraticCurveTo(14,-22,16,-2);g.quadraticCurveTo(0,4,-16,-2);g.fill();for(let i=0;i<6;i++)arc(-11+i*4.4,-3,2.6,Math.PI,TAU,1.5,'#d9bd8c');el(-4,-14,5,3,'#fff6e2');el(3,-21.5,3,1.6,'#fff')}},
  duck:{n:'Уточка',p:18,t:2,open:1,d(){el(0,-14,11,7,'#ffd23f');poly('#ffd23f',[-10,-15],[-16,-22],[-6,-19]);el(6,-23,6,5.8,'#ffd23f');poly('#ff8a3c',[11,-24],[17,-22],[11,-20]);el(8,-24,1.1,1.4,INK);el(-2,-13.5,5,3,'#f0b81c')}},
  plunger:{n:'Вантуз',p:15,t:2,d(){g.fillStyle='#e0313c';g.beginPath();g.moveTo(-13,0);g.quadraticCurveTo(-12,-14,-3,-14);g.lineTo(3,-14);g.quadraticCurveTo(12,-14,13,0);g.fill();rr(-14,-3,28,4,2,'#b02232');rr(-2,-33,4,20,1.5,'#d9a566')}},
  wrap:{n:'Шаурма',p:20,t:2,d(){g.save();g.rotate(-.12);rr(-8,-29,16,25,6,'#e9c48b');for(const[x,y,c]of[[-5,-29,'#6fbf5a'],[0,-31,'#c4633a'],[5,-29,'#6fbf5a'],[2,-28,'#fff']])el(x,y,3.6,2.8,c);rr(-9.500,-17,19,15,3,'#eef1fa');line(1.4,'#b9c3d6',[-9,-12],[9,-9]);g.restore();rr(-11,-4,22,4,2,'#c9d2e4')}},
  cactus:{n:'Кактус',p:17,t:2,open:1,d(){rr(-8,-13,16,8,2,'#c4633a');rr(-9.500,-15,19,4,1.5,'#d97b50');rr(-4.500,-32,9,19,4.500,'#3fa35b');rr(-11,-26,5,9,2.5,'#3fa35b');rr(-9,-20,7,4,2,'#3fa35b');rr(6,-28,5,9,2.5,'#2f8450');rr(3,-22,6,4,2,'#2f8450');el(1,-33,2.8,2.4,'#ff7ac0')}},
  leaves:{n:'Черемша',p:17,t:2,d(){for(let i=0;i<7;i++){g.save();g.translate(-9+i*3,-4);g.rotate(-.75+i*.25);g.fillStyle=i%2?'#3fa35b':'#5cc274';g.beginPath();g.ellipse(0,-11,3.6,12,0,0,TAU);g.fill();line(.9,'#d6f3dc',[0,-2],[0,-20]);g.restore()}rr(-11.5,-6,23,5,2.5,'#e0c08a')}},
  six:{n:'Сикс-севен',p:67,t:3,d(){dome('#2b2350',12.5,-3,1.05);g.fillStyle='#e0313c';g.beginPath();g.ellipse(9,-2.500,12,3.6,.08,0,TAU);g.fill();rr(-10,-13,20,11,3,'#ffc21f');g.font='700 11px Rubik,system-ui,sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('67',0,-3.800)}},
  mandarin:{n:'Мандаринка',p:17,t:2,open:1,d(){el(0,-14,8,7.300,'#ff9a2e');el(-2,-16.500,2.6,1.8,'#ffc27a');line(1.8,'#2f8a4a',[0,-21],[3,-25]);el(6,-25,3.6,1.8,'#3fa35b')}},
  pigeon:{n:'Голубь',p:53,t:3,open:1,d(){el(-1,-15,10,6.500,'#8f9cb5');poly('#6b7894',[-9,-16],[-19,-13],[-8,-11]);el(-3,-15,6,3.6,'#b9c3d6');line(1.4,'#6b7894',[-6,-15],[0,-13.500]);el(7,-22,4.600,4.600,'#6b7894');el(5.500,-18.500,3.4,3,'#4fae9a');el(8.500,-22.500,1.2,1.2,'#ff8a3c');poly('#ffd9a0',[11,-22.500],[15,-21],[11,-20])}},
  prop:{n:'Воздухан',p:15,t:2,d(){dome('#e0313c');g.fillStyle='#ffc21f';g.beginPath();g.moveTo(0,-14.500);g.quadraticCurveTo(-7,-10,-6,-3);g.lineTo(6,-3);g.quadraticCurveTo(7,-10,0,-14.500);g.fill();g.fillStyle='#43b9f0';g.beginPath();g.ellipse(8,-2.500,8,2.6,0,0,TAU);g.fill();line(2,INK,[0,-14],[0,-19]);const k=Math.cos(G.t*14)*12;el(k*.5,-20,Math.abs(k*.5)+1,2,'#43b9f0');el(-k*.5,-20,Math.abs(k*.5)+1,2,'#3fa35b')}},
  antlers:{n:'Рога',p:56,t:3,open:1,d(){for(const d of[-1,1]){line(3.4,'#8a5a3c',[d*5,-8],[d*9,-18],[d*8,-29]);line(3,'#8a5a3c',[d*9,-18],[d*17,-23]);line(3,'#8a5a3c',[d*8.500,-23],[d*3.500,-28])}rr(-11.500,-9,23,4,2,'#e0313c');for(const x of[-7,0,7])el(x,-6,2.2,2.2,'#ffc21f')}},
  nest:{n:'Гнездо',p:17,t:2,open:1,d(){for(const[x,c]of[[-5,'#fff'],[1,'#dff0fb'],[6,'#fff']])el(x,-14,3.6,4.600,c);el(0,-9,14,5.500,'#8a5a3c');for(let i=0;i<8;i++)line(1.5,i%2?'#c48a56':'#6b4329',[-14+i*3.600,-7-(i%3)],[-8+i*3.200,-12+(i%2)*4])}},
  disco:{n:'Диско-шар',p:72,t:3,d(){el(0,-13,13,13,'#9fb6e8');g.save();g.beginPath();g.arc(0,-13,13,0,TAU);g.clip();const c=['#eaf2ff','#b9a8f0','#ff9ad0','#8fe0ff','#7d8fc4'];for(let y=0;y<6;y++)for(let x=0;x<6;x++)rr(-13+x*4.500,-26+y*4.500,3.700,3.700,.6,c[(x*3+y*5+(G.t*3|0))%5]);g.restore();el(-4,-19,2.4,2.4,'#fff')}},
  tree:{n:'Ёлочка',p:60,t:3,d(){for(let i=0;i<3;i++)poly(i%2?'#2b9a75':'#1f8064',[0,-33+i*7],[7+i*3.300,-18+i*7.500],[-7-i*3.300,-18+i*7.500]);poly('#ffc21f',[0,-38],[1.800,-33.500],[6,-33],[2.800,-30.500],[3.700,-26.500],[0,-29],[-3.700,-26.500],[-2.800,-30.500],[-6,-33],[-1.800,-33.500]);for(const[x,y,c]of[[-3,-20,'#e0313c'],[4,-14,'#ffc21f'],[-6,-8,'#43b9f0'],[7,-6,'#ff7ac0']])el(x,y,2,2,c)}},
  monomakh:{n:'Тигриная',p:78,t:3,d(){for(const d of[-1,1]){el(d*9.500,-15,4.600,4.600,'#ff9a3c');el(d*9.500,-15,2.300,2.300,'#ffd9c2')}dome('#ff9a3c',12.500,-3,1.120);for(const[a,b]of[[-1,0],[1,0],[-1,1],[1,1]])line(2.400,'#3a2430',[a*(11.500-b*.5),-7+b*-0],[a*(7-b*2),-8-b*3]);line(2.400,'#3a2430',[0,-16],[0,-11]);rr(-13.500,-5,27,5.500,2.700,'#fff')}},
  tophat:{n:'Цилиндр',p:66,t:3,d(){rr(-10,-29,20,26,2,INK);rr(3,-29,7,26,2,'#1a1436');rr(-10,-11,20,5,0,'#e0313c');g.fillStyle=INK;g.beginPath();g.ellipse(0,-3,17,4,0,0,TAU);g.fill();g.strokeStyle='#ffc21f';g.lineWidth=1.500;g.beginPath();g.arc(7.200,1.500,4.400,0,TAU);g.stroke();line(1,'#ffc21f',[11,3],[13,11])}},
  cake:{n:'Торт 2016',p:63,t:3,d(){rr(-13,-13,26,12,3,'#ffd9ea');rr(-9,-22,18,10,3,'#fff');for(let i=0;i<5;i++)el(-10+i*5,-12,3,3.4,'#ff7ac0');for(let i=0;i<4;i++)el(-6+i*4,-21,2.400,2.800,'#e0313c');rr(-1.200,-29,2.400,7,1,'#43b9f0');el(0,-31,1.700,2.600+Math.sin(G.t*11)*.5,'#ffc21f')}},
  cat:{n:'Муся, это ты?',p:75,t:3,open:1,d(){el(0,-13,13,7,'#8d8aa3');line(4,'#8d8aa3',[-11,-11],[-17,-5],[-14,1]);el(7,-20,7.500,6.500,'#8d8aa3');poly('#8d8aa3',[1,-22],[2,-31],[7,-25]);poly('#8d8aa3',[8,-25],[13,-31],[14,-21]);for(const x of[4.500,10]){el(x,-21,1.900,G.t%3<.15?.3:2.100,'#d4f36b');el(x,-21,.7,G.t%3<.15?.2:1.700,INK)}el(7.300,-17.800,1.100,.8,'#ff9ab0');for(const x of[-6,-1,4])line(1.600,'#6b6885',[x,-19],[x-1,-14])}},
  everest:{n:'Эверест',p:69,t:3,d(){poly('#6b7fae',[-16,-1],[-3,-31],[5,-22],[16,-1]);poly('#52648f',[-3,-31],[5,-22],[16,-1],[2,-1]);poly('#fff',[-3,-31],[-8,-19],[-4,-21],[-1,-17],[2,-22],[6,-19],[5,-22]);line(1.300,INK,[-3,-31],[-3,-39]);poly('#e0313c',[-3,-39],[4,-37],[-3,-34.500])}},
  ufo:{n:'Летающая тарелка',p:83,t:3,d(){g.globalAlpha*=.5;poly('#ffe27a',[-6,-13],[6,-13],[13,2],[-13,2]);g.globalAlpha=1;const y=Math.sin(G.t*3)*1.500;el(0,-22+y,7,7,'#9fe6ff');el(0,-21+y,2.400,3,'#5fc26a');el(0,-16+y,17,5,'#6b6f96');el(0,-17.500+y,17,4.400,'#b3b8d6');for(let i=0;i<4;i++)el(-10+i*6.700,-16+y,1.500,1.300,(G.t*4+i|0)%2?'#ffc21f':'#e0313c')}},
  igloo:{n:'Иглу',p:12,t:4,d(){g.fillStyle='#fff';g.beginPath();g.ellipse(0,-2,16,20,0,Math.PI,0);g.fill();g.fillStyle='#d5dff2';g.beginPath();g.ellipse(8,-2,8,17,0,Math.PI,0);g.fill();for(const[y,w]of[[-8,15],[-14,12]])line(1.200,'#9fb3d6',[-w,y],[w,y]);for(const[x,y]of[[-9,-2],[9,-2],[-5,-8],[6,-8],[0,-14]])line(1.200,'#9fb3d6',[x,y],[x,y-6]);g.fillStyle=INK;g.beginPath();g.ellipse(0,-1,4.500,7,0,Math.PI,0);g.fill()}},
  iceberg:{n:'Гора пингвина',p:45,t:4,d(){poly('#8fc8ea',[-16,0],[-9,-20],[-2,-32],[5,-19],[10,-23],[17,0]);poly('#d9f1ff',[-16,0],[-9,-20],[-2,-32],[-1,-14],[-5,0]);poly('#fff',[-2,-32],[-6.500,-24],[-2,-26],[1.500,-22],[2,-25]);el(9,-26,3,3.800,INK);el(8,-25.500,1.400,2.400,'#fff');poly('#ff8a3c',[6.500,-28],[3.500,-27],[6.500,-26.500])}},
  viking:{n:'Рогатый шлем',p:57,t:3,d(){for(const d of[-1,1]){g.fillStyle='#f6f1e2';g.beginPath();g.moveTo(d*10,-8);g.quadraticCurveTo(d*24,-10,d*21,-29);g.quadraticCurveTo(d*15,-19,d*9,-15);g.fill()}dome('#9fb0c6',13,-2,1.150);rr(-13.500,-6,27,5,2,'#ffc21f');rr(-2,-17,4,13,1.500,'#ffc21f');for(const x of[-9,9])el(x,-3.500,1.400,1.400,INK)}},
  fluff:{n:'Ком пуха',p:38,t:4,d(){for(const[x,y,q]of[[-11,-8,8],[11,-8,8],[-7,-18,9],[8,-18,9],[0,-23,8.500],[0,-11,11]]){el(x+1,y+1,q,q,'#cfc8ea')}for(const[x,y,q]of[[-11,-8,7.300],[11,-8,7.300],[-7,-18,8.300],[8,-18,8.300],[0,-23,8],[0,-11,10.500]])el(x,y,q,q,'#fff');for(const[x,y]of[[-15,-27],[17,-24],[4,-35]])el(x,y+Math.sin(G.t*3+x)*2,1.900,1.900,'#fff')}},
  foam:{n:'Рука «67»',p:53,t:4,d(){rr(-9,-26,18,23,6,'#ffc21f');for(const[x,h]of[[-6,12],[0,14],[6,11]])rr(x-2.700,-26-h+5,5.400,h,2.700,'#ffc21f');rr(-15,-19,8,5.500,2.700,'#ffc21f');rr(4,-24,5,20,2.500,'#e09a00');rr(-11,-5,22,5,2,'#e0313c');g.font='700 12px Rubik,system-ui,sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('67',-.5,-11)}},
  ears:{n:'Уши котости',p:60,t:4,open:1,d(){arc(0,-3,11.500,Math.PI,TAU,3.600,INK);for(const d of[-1,1]){poly('#ff9f4a',[d*2.500,-13],[d*7,-31],[d*13.500,-8]);poly('#ffc9d6',[d*5,-14],[d*7.500,-25],[d*11,-10.500])}el(0,-15,3.600,3,'#e0313c');for(const d of[-1,1])poly('#e0313c',[0,-15],[d*7,-19],[d*7,-11])}},
  shawl:{n:'Пуховый платок',p:45,t:3,wrap:1,d(){g.fillStyle='#cbbce8';g.beginPath();g.moveTo(-14,8);g.quadraticCurveTo(-16,-18,0,-18);g.quadraticCurveTo(16,-18,14,8);g.lineTo(9.500,8);g.quadraticCurveTo(11,-9,1,-9.500);g.quadraticCurveTo(-9,-9,-8,8);g.fill();for(const[x,y]of[[-11,0],[-9,-10],[0,-14],[9,-10],[12,0]]){el(x,y,2.300,2.300,'#e0506a');el(x,y,.9,.9,'#ffc21f')}el(-1,11,4,3,'#cfc3e0')}},
  hairdo:{n:'Идеальная укладка',p:66,t:4,d(){g.fillStyle='#4a2d1c';g.beginPath();g.moveTo(-13,2);g.quadraticCurveTo(-16,-10,-10,-14);g.quadraticCurveTo(-2,-28,13,-20);g.quadraticCurveTo(18,-13,13,2);g.quadraticCurveTo(12,-6,8,-8);g.quadraticCurveTo(-3,-6,-9,-9);g.quadraticCurveTo(-12,-5,-13,2);g.fill();line(2,'#8a5a3c',[-7,-14],[2,-20],[10,-17]);line(1.600,'#8a5a3c',[-5,-11],[3,-15],[11,-12.500]);poly('#fff',[10,-27],[11.200,-23.200],[15,-22],[11.200,-20.800],[10,-17],[8.800,-20.800],[5,-22],[8.800,-23.200])}},
  alpha:{n:'Кепка волка',p:85,t:4,d(){g.fillStyle='#2a2733';g.beginPath();g.ellipse(-1,-9,15,8,-.06,0,TAU);g.fill();for(const x of[-7,0,7])line(1,'#45404f',[0,-17],[x*1.600,-4]);g.fillStyle='#45404f';g.beginPath();g.ellipse(8,-3,11,3.500,.12,0,TAU);g.fill();for(const d of[-1,1])poly('#8d93ad',[d*4,-14],[d*9,-27],[d*13,-10]);rr(-11,-5,14,2.500,1,'#c9cfe0')}},
  banana:{n:'Внезапный банан',p:50,t:4,open:1,d(){g.save();g.translate(1,-13);g.rotate(-.12);const b=(c,d)=>{g.fillStyle=c;g.beginPath();g.moveTo(-17,-6);g.quadraticCurveTo(-2,16-d,17,-5);g.quadraticCurveTo(20,-9,17,-11);g.quadraticCurveTo(1,2-d*.3,-13,-10);g.quadraticCurveTo(-18,-10,-17,-6);g.fill()};b('#e0a21e',0);b('#ffd23f',4);g.strokeStyle='#fff0a8';g.lineWidth=1.800;g.beginPath();g.moveTo(-12,-6);g.quadraticCurveTo(1,4,14,-7);g.stroke();rr(15,-14,5,5,1.500,'#7a5a24');el(-15.500,-8,2,2,'#5a4020');g.restore()}},
  toque:{n:'Колпак повара',p:56,t:3,d(){for(const[x,y,q]of[[-8,-19,7],[8,-19,7],[0,-24,8.500]]){el(x,y,q,q,'#cfd6e8');el(x-.8,y-.8,q-1,q-1,'#fff')}rr(-10,-18,20,16,2,'#fff');for(const x of[-5,0,5])line(1.200,'#cfd6e8',[x,-15],[x,-7]);rr(-11,-6,22,5,2,'#e0313c')}},
  marshal:{n:'Фуражка',p:66,t:3,d(){g.fillStyle='#2f6b4f';g.beginPath();g.ellipse(0,-13,17,7.500,0,0,TAU);g.fill();rr(-11.500,-11,23,8,2,'#e0313c');g.fillStyle=INK;g.beginPath();g.ellipse(6,-2.500,11,3.500,.1,0,TAU);g.fill();poly('#ffc21f',[0,-19],[1.700,-14.500],[6,-14.500],[2.500,-11.500],[4,-7],[0,-9.500],[-4,-7],[-2.500,-11.500],[-6,-14.500],[-1.700,-14.500])}},
  moroz:{n:'Шапка Деда Мороза',p:135,t:4,d(){g.save();g.rotate(-.12);g.fillStyle='#2f62d6';g.beginPath();g.moveTo(-14,0);g.bezierCurveTo(-16,-20,-5,-26,2,-25);g.bezierCurveTo(11,-24,15,-12,14,0);g.fill();for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;line(1.6,'#fff',[-Math.cos(a)*5,-13-Math.sin(a)*5],[Math.cos(a)*5,-13+Math.sin(a)*5])}rr(-16,-4,32,8,4,'#fff');el(0,-26,4.4,4.2,'#fff');g.restore()}},
  goldprop:{n:'Золотой пропеллер',p:30,t:4,d(){dome('#ffc21f',12.500,-3,1.050);dome('#e09a00',5,-3,2.500);rr(-13,-6,26,5,2,'#e09a00');line(2.500,INK,[0,-15],[0,-22]);const k=Math.cos(G.t*18)*17;el(k*.5,-23,Math.abs(k*.5)+1,2.800,'#fff');el(-k*.5,-23,Math.abs(k*.5)+1,2.800,'#ffe9a0');el(0,-23,2.200,2.200,'#e0313c')}},
  headset:{n:'Наушники стримера',p:40,t:4,open:1,d(){arc(0,-3,15.500,Math.PI*1.040,TAU-.12,4,'#2b2350');for(const d of[-1,1]){rr(d*15.500-4,-6,8,14,3.500,'#2b2350');rr(d*15.500-2.200,-3.500,4.400,9,2,'#43b9f0')}line(2,'#2b2350',[-15,7],[-12,13],[-6,14]);el(-5,14,2.400,1.900,'#e0313c')}},
  skufya:{n:'Скуфья',p:60,t:4,d(){for(const d of[-1,1])el(d*11.500,-1,3.600,5.500,'#7a5a44');dome('#f3bd97',12.500,-2,1.050);el(-4,-12,3.600,2,'#ffe6d2');for(let i=0;i<4;i++){g.strokeStyle='#7a5a44';g.lineWidth=1.500;g.lineCap='round';g.beginPath();g.moveTo(-11.500,-5-i*1.500);g.quadraticCurveTo(-3+i,-19-i*1.400,10.500,-8-i*1.500);g.stroke()}g.lineCap='butt'}},
  crown:{n:'Корона',p:87,t:3,d(){poly('#ffc21f',[-13,-3],[-15,-21],[-7,-13],[0,-26],[7,-13],[15,-21],[13,-3]);poly('#e09a00',[3,-3],[4,-18],[7,-13],[15,-21],[13,-3]);for(const[x,y]of[[-15,-22],[0,-27],[15,-22]])el(x,y,2.600,2.600,'#fff');rr(-13,-7,26,5,1.500,'#e09a00');for(const[x,c]of[[-7,'#e0313c'],[0,'#43b9f0'],[7,'#3fa35b']])el(x,-4.500,2,2,c)}}
};
const dummy=k=>({team:1,npc:1,k,...CFG.types[k],size:1,hp:9,max:9,x:0,y:0,wait:0,step:0,stun:0,arm:0,wind:0,flash:0,down:0,born:0,duck:0,look:{skin:'#f6bd95',hair:'#3b2a24',cut:0,eyes:0,brow:1,nose:2,extra:'',hat:BHAT[k]}});
// шансы: сначала каста, внутри касты дешёвые чаще дорогих. Одинаковы на всех уровнях, их же видит игрок в альбоме
// q: доля касты на первом уровне и на последнем. Между ними уровни идут по своей удаче, см. luck в levels.js
const CASTE=[null,{n:'Обычные',q:[.86,.22]},{n:'Редкие',q:[.12,.5]},{n:'Эпические',q:[.02,.28]},{n:'Особые'}];
// именные шапки: только у своего хозяина, вместо шанса вопросик
const OWN={fan:'prop',capy:'mandarin',goose:'nest'},NAMED=new Set([...Object.values(OWN),...Object.values(BHAT),'igloo','monomakh']);
const chances=luck=>{const c={};for(const t of[1,2,3]){const a=Object.keys(HATS).filter(h=>HATS[h].t==t&&!NAMED.has(h)),w=a.map(h=>HATS[h].p**-1.6),sum=w.reduce((x,y)=>x+y,0);a.forEach((h,i)=>c[h]=(CASTE[t].q[0]+(CASTE[t].q[1]-CASTE[t].q[0])*luck)*w[i]/sum)}return c};
const CHANCES=LEVELS.map(l=>chances(l.luck)),CHANCE=CHANCES[0]; // шансы шапок на каждом уровне
const roll=(n=G.wave)=>{let q=Math.random();const c=CHANCES[n-1];for(const h in c)if((q-=c[h])<0)return h;return'pom'};
const hatFor=k=>BHAT[k]||(k=='kid'&&Math.random()<.35*(1-level().luck)?'rooster':0)||(OWN[k]&&Math.random()<.45?OWN[k]:roll());
const odds=h=>{const q=CHANCES[S().lv-1][h]*100; // на самом дальнем открытом уровне
  return NAMED.has(h)?'?':'≈'+(q>=1?Math.round(q):q.toFixed(1).replace('.',','))+'%'};
const pic={};
function hatPic(id){if(pic[id])return pic[id];const c=document.createElement('canvas'),keep=[g,TH];c.width=c.height=168;g=c.getContext('2d',{willReadFrequently:true});TH=THEMES.day;g.scale(168/64,168/64);g.translate(31,50);g.scale(1.32,1.32);HATS[id].d('#12958c','#ffd23f');[g,TH]=keep;return pic[id]=c.toDataURL()}
// шапка выбитого врага остаётся лежать на снегу,
// а подбирают её бойцы после боя, см. sweep
function own(id){const d=S();d.hats[id]=(d.hats[id]||0)+1;if(!d.hf.includes(id)){d.hf.push(id);if(!G.fresh.includes(id))G.fresh.push(id)}}
function collect(id,x,y,o,keep){ // шапки твои, только если победил и бойцы их собрали. Подарок от пасхалки остаётся сразу
  if(keep)own(id);else G.loot.push(id);
  let h=o&&G.hats.find(h=>h.o==o);
  if(!h){h={o,x,y:y+(o?50:30),z:o?44*o.size:30,vx:R(-45,45),vy:R(-25,25),vz:R(90,140),rot:0,vr:R(-8,8),s:Math.min(1.15,(o?.size||1)*.94),coat:o?.coat||'#12958c',hat:o?.hat||'#ffd23f',st:id};G.hats.push(h)}
  h.loot=id;if(HATS[id].t>2){pop(clamp(x,90,W-90),keep?Math.min(y+66,Math.max(222,innerHeight*.32)/K()):y-24,HATS[id].n+'!');Sound.win()}
}
// бой окончен: уцелевшие бегут за шапками и складывают их стопкой на голову. Касание экрана ускоряет
function sweep(dt){
  const w=G.sweep;w.t+=dt;const mine=alive(G.heroes),lie=G.hats.filter(h=>h.loot),v=(w.fast?520:CFG.stroll)*dt;
  for(const h of mine){h.go=0;if(h.bend>0){h.bend-=dt*(w.fast?4:1);continue} // наклонился за шапкой
    if(!h.want||!G.hats.includes(h.want)){h.want=null;let b=1e9;for(const q of lie){if(!q.rest||mine.some(m=>m!=h&&m.want==q))continue;const d=Math.hypot(q.x-h.x,q.y-h.y);if(d<b){b=d;h.want=q}}}
    const q=h.want;if(!q)continue;const dx=q.x-h.x,dy=q.y-h.y,l=Math.hypot(dx,dy);
    if(l>9){const k=Math.min(1,v/l);h.x+=dx*k;h.y+=dy*k;h.go=1;h.step+=dt*(w.fast?17:9)}
    else{G.hats=G.hats.filter(e=>e!=q);h.want=null;(h.stack=h.stack||[]).push(q);h.bend=.45;G.picked++;Sound.play(['b1','b2','b3'][G.picked%3]);puff(q.x,q.y,2,5);hud()}}
  if(!lie.length&&!mine.some(h=>h.bend>0)){for(const h of mine)h.cheer=1;if((w.end=(w.end||0)+dt)>(w.fast?.5:1.3))win()}
  else if(w.t>22)w.fast=1;
}
const worth=list=>list.reduce((a,h)=>a+HATS[h].p,0);
const stock=()=>Object.entries(S().hats).flatMap(([h,n])=>HATS[h]?Array(n).fill(h):[]);
function sell(list){ // продаёт только то, что реально есть в запасе
  const d=S();let sum=0;for(const h of list){if(!(d.hats[h]>0))continue;if(!--d.hats[h])delete d.hats[h];sum+=HATS[h].p}
  d.coins+=sum;Save.put();if(sum)Sound.win();return sum}
// окно трофеев после боя
function leftBox(){return G.loot.length?'<div class="loot left"><h2>Шапки остались на поле</h2><div class="hats sold">'+[...new Set(G.loot)].map(h=>'<figure><img src="'+hatPic(h)+'" alt="'+HATS[h].n+'"></figure>').join('')+'</div></div>':''}
function lootBox(){
  if(!G.loot.length)return'';const by={};for(const h of G.loot)by[h]=(by[h]||0)+1;
  return'<div class="loot"><h2>Шапки: '+G.loot.length+'</h2><div class="hats">'+Object.entries(by).sort((a,b)=>HATS[b[0]].p-HATS[a[0]].p).map(([h,n])=>'<figure class="t'+HATS[h].t+(G.fresh.includes(h)?' new':'')+'"><img src="'+hatPic(h)+'" alt="'+HATS[h].n+'">'+(n>1?'<b>×'+n+'</b>':'')+'<figcaption>'+HATS[h].p+'</figcaption></figure>').join('')+'</div><button id="sell" class="price sell wide" aria-label="Продать шапки за '+worth(G.loot)+'"><small>Продать шапки</small><span>+'+worth(G.loot)+I.coin+'</span></button></div>';
}
function wireLoot(){const b=$('sell');if(b)b.onclick=()=>{const n=sell(G.loot);G.loot=[];b.outerHTML='<div class="got">+'+n+I.coin+'</div>';$('txt').querySelector('.hats').classList.add('sold');careBar();badge()}}

function flyingHat(h){g.save();el(h.x+3,h.y+1,9*h.s,4*h.s,TH.sh);g.translate(h.x,h.y-h.z-2);g.scale(h.s,h.s);g.rotate(h.rot);hatShape(h.st,h.coat,h.hat);g.restore()}
// лица: настроение решает, что рисовать
function mood(o){return o.down?'ko':o.ouch>0?'ouch':o.stun?'dizzy':o.fear||o.panic>0?'fear':o.wind>0?'angry':o.laugh>0?'laugh':o.hp==1&&o.max>1?'sad':'idle'}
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
  eye(-4);eye(4);
  if(k.eyes==3&&m!='ouch'){for(const x of[-4,4]){g.strokeStyle='#4a3f78';g.lineWidth=1.3;g.beginPath();g.arc(x,-38,3.6,0,TAU);g.stroke()}line(1.2,'#4a3f78',[-.5,-38],[.5,-38])}
  // брови
  const t=m=='angry'?-1.7:m=='fear'||m=='sad'||m=='ouch'?1.6:0;if(m!='ko'&&(t||k.brow))for(const d of[-1,1])line(k.brow==2?2.2:1.5,k.hair,[d*6.6,-42.6+t*.9],[d*2,-42.6-t*.9]);
  el(-7.4,-34.5,2.3,1.5,'#ff8f8388');el(4.5,-34.5,1.9,1.5,'#ff8f8388');
  if(k.nose==1)el(.6,-36,1.5,1.2,'#e8806f');if(k.nose==2)el(.6,-36,2.3,1.8,'#f0998a');
  if(k.extra=='freckles')for(const[x,y]of[[-7,-36.2],[-5.4,-35],[3.6,-36.2],[5.2,-35.2]])el(x,y,.6,.6,'#b5643c');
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
// глаза по настроению для всех, у кого не человеческое лицо. xs: где глаза, q: размер, c: цвет, w: белок, b: брови
function eyes(m,xs,y,q=1.5,c=INK,w=0,b=0){
  const n=xs.length;xs.forEach((x,i)=>{const d=n<2?-1:i<n/2?-1:1,k=q*1.25;
    if(m=='ko'){line(q,c,[x-k,y-k],[x+k,y+k]);line(q,c,[x+k,y-k],[x-k,y+k])}
    else if(m=='ouch')line(q,c,[x+d*k,y-k],[x-d*k,y],[x+d*k,y+k]);
    else if(m=='dizzy'){if(w)el(x,y,q*2.1,q*2.1,'#fff');g.strokeStyle=c;g.lineWidth=q*.62;g.beginPath();for(let a=0;a<10;a+=.5){const z=a*q*.19,t=a+G.t*8;g.lineTo(x+Math.cos(t)*z,y+Math.sin(t)*z)}g.stroke()}
    else if(m=='laugh')arc(x,y+q*.7,q*1.35,Math.PI,TAU,q*.95,c);
    else if(m=='fear'){el(x,y,q*2.1,q*2.3,'#fff');g.strokeStyle=INK;g.lineWidth=.6;g.beginPath();g.ellipse(x,y,q*2.1,q*2.3,0,0,TAU);g.stroke();el(x,y+.2,q*.62,q*.75,INK)}
    else{if(w)el(x,y,q*1.9,q*2,'#fff');el(x,y,q,q*1.3,c)}
    const t=m=='angry'?-1:m=='fear'||m=='sad'?1:0,Y=y-q*(m=='fear'?3.5:2.9);if(t||b&&m=='idle')line(Math.max(1.2,q*.8),b||c,[x+d*q*1.7,Y+t*q*.75],[x-d*q*1.5,Y-t*q*.75])});
  if(m=='sad'){const z=G.t*1.3%1,x=xs[0]-q*.6;g.save();g.globalAlpha*=1-z*z;el(x,y+q*2+z*7,q*.75,q*1.1,'#6fc3f2');g.restore()}
}
// рот по настроению
function mouth(m,x,y,q=1,c='#7a1f3a'){
  if(m=='ouch')el(x,y,2.3*q,2.8*q,c);else if(m=='fear')line(1.4*q,c,[x-3*q,y],[x-1.5*q,y-1.2*q],[x,y],[x+1.5*q,y-1.2*q],[x+3*q,y]);
  else if(m=='dizzy')line(1.4*q,c,[x-3*q,y],[x-1.5*q,y+1.2*q],[x,y],[x+1.5*q,y+1.2*q],[x+3*q,y]);
  else if(m=='ko'){line(1.4*q,c,[x-2.5*q,y],[x+2.5*q,y]);el(x+1.6*q,y+1.6*q,1.4*q,1.8*q,'#ff7f8f')}
  else if(m=='laugh'){g.fillStyle=c;g.beginPath();g.arc(x,y-1.4*q,3.6*q,0,Math.PI);g.fill();el(x,y+.9*q,1.8*q,1*q,'#ff7f8f')}
  else if(m=='angry'){rr(x-3*q,y-1.4*q,6*q,2.8*q,1*q,c);rr(x-2.4*q,y-.8*q,4.8*q,1.6*q,.5*q,'#fff');line(.7*q,c,[x,y-1*q],[x,y+1*q])}
  else if(m=='sad')arc(x,y+2.2*q,2.6*q,Math.PI+.4,TAU-.4,1.4*q,c);
  else arc(x,y-2*q,2.6*q,.4,2.75,1.4*q,c);
}
function heads(o){
  const K=o.base||o.k;
  const m=mood(o);
  if(K=='goose'){line(9.600,'#8f9cc4',[0,-28],[1,-40]);el(2,-44,8.800,7.800,'#8f9cc4');line(7,'#fff',[0,-26],[1,-40]);el(2,-44,7.500,6.500,'#fff');const op=m=='laugh'||m=='ouch'||m=='fear'||o.wind>0?2.6:m=='sad'||m=='dizzy'||m=='ko'?1.2:.5;
    g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(8,-46-op);g.lineTo(17,-43-op*.6);g.lineTo(8,-42-op*.4);g.moveTo(8,-41.500+op);g.lineTo(15,-41+op);g.lineTo(8,-39+op);g.fill();
    if(op>2)poly('#a93450',[8,-44.500],[13,-42.600],[8,-40.800]);if(m=='ko')el(12,-38.500,1.600,2.600,'#ff7f8f');eyes(m,[3.500],-45,1.500);if(!o.bald){g.save();g.translate(2,HATS[o.look.hat]?.open?-45:-47.400);g.scale(.72,.72);hatShape(o.look.hat,o.hat,'#fff');g.restore()}return}
  if(K=='fan'){ // воздухан
    line(4,'#8d93ad',[0,-26],[0,-34]);el(0,-43,14.5,14.5,'#8d93ad');el(0,-43,12.6,12.6,'#eef1fb');const sp=o.stun?1.5:o.down?0:o.blow>0?60:16;
    for(let i=0;i<3;i++){g.save();g.translate(0,-43);g.rotate(G.t*sp+i*TAU/3);g.fillStyle='#6fc3d8';g.beginPath();g.ellipse(0,-8.500,4,4.800,.5,0,TAU);g.fill();g.restore()}
    arc(0,-43,10.600,0,TAU,.8,'#8d93adaa');el(0,-43,8.200,8.200,'#8d93ad');el(0,-43,7.400,7.400,'#ffe9c9');eyes(m,[-2.900,2.900],-44.500,1.150);mouth(m,0,-39.800,.78);if(!o.bald&&o.look.hat){g.save();g.translate(0,HATS[o.look.hat]?.open?-48.500:-52.500);g.scale(1.080,1.080);hatShape(o.look.hat,o.coat,'#ffc21f');g.restore()}return}
  if(K=='penguin'){el(0,-39,11.500,11,o.coat);el(4,-37,7,7.500,'#fff');eyes(m,[1.200,7],-39.500,1.500);if(m=='idle')for(const x of[1.200,7])rr(x-2.300,-42.600,4.600,2.500,1,o.coat);if(m=='ouch'||m=='laugh'||m=='fear'){poly('#a93450',[2,-35],[11,-34],[6,-30.500]);poly('#ff8a3c',[1.500,-36.500],[8,-37],[14.500,-35.500],[6,-34]);poly('#e0761f',[2.500,-32.500],[11,-31.500],[6,-29.500])}else{poly('#ff8a3c',[1.500,-36],[8,-36],[14,-33.500],[6,-31.500]);if(m=='ko')el(11,-31.500,1.500,2.300,'#ff7f8f')}if(!o.bald&&o.look?.hat){g.save();g.translate(-1,-46);g.scale(.9,.9);hatShape(o.look.hat,o.coat,o.hat);g.restore()}
    return}
  if(K=='capy'){el(-8,-48,3,3,o.dark);el(7,-49,3,3,o.dark);rr(-11,-49,22,20,8,o.coat);rr(-4,-42,17,14,6,'#94602f');el(4,-39,1.4,1,INK);el(9,-39,1.4,1,INK);if(m=='idle'||m=='angry'){line(1.3,INK,[3,-33],[10,-33]);for(const x of[-5,5])line(1.8,INK,[x-2,-44],[x+2,-44]);if(m=='angry')line(1.5,INK,[-8,-48],[-2,-46.500]),line(1.5,INK,[8,-48],[2,-46.500])}else{mouth(m,6.500,-33,.8,'#4a2313');eyes(m,[-5,4.500],-44.500,1.400)}
    if(!o.bald){g.save();g.translate(0,HATS[o.look?.hat]&&!HATS[o.look.hat].open?-46.500:-40.500);hatShape(o.look?.hat||9,o.coat,o.hat);g.restore()}return}
  el(0,-39,10.5,10.5,o.look.skin);
  if(o.bald||o.hatless||HATS[o.look.hat]?.open){g.fillStyle=o.look.hair;const c=o.look.cut;g.beginPath();g.arc(0,-40,11,Math.PI*1.02,TAU-.06);if(c==0){g.quadraticCurveTo(4,-47,-10,-41)}else if(c==1){for(let i=0;i<5;i++)g.lineTo(9-i*4.5,i%2?-45:-41)}g.fill();if(c==1)for(let i=0;i<4;i++)line(3,o.look.hair,[-7+i*4.6,-48],[-8+i*5.2,-54]);if(c==2){el(-10,-37,3.4,6,o.look.hair);el(10,-37,3.4,6,o.look.hair)}}
  if(o.look.extra=='beard'){g.fillStyle=o.look.hair;g.beginPath();g.moveTo(-10.500,-39);g.quadraticCurveTo(-12,-28,-6,-24.500);g.quadraticCurveTo(-4,-22,-1.500,-23.500);g.quadraticCurveTo(1.800,-19,5,-23.500);g.quadraticCurveTo(8,-22,9.500,-25);g.quadraticCurveTo(13.500,-29,10.600,-39);g.quadraticCurveTo(9.500,-34.500,7,-35);g.lineTo(-1.500,-35);g.quadraticCurveTo(-7,-34.500,-10.500,-39);g.fill()} // окладистая, симметрична лицу
  g.save();g.translate(3.2,.6);humanFace(o);g.restore();
  if(!o.bald&&!o.hatless){const h=HATS[o.look.hat];g.save();g.translate(1.300,h?.wrap?-39:h?.open?-41:-43.400);hatShape(o.look.hat,o.coat,o.hat);g.restore()}
}
// облики со спины: что позади тела, на куртке и вместо головы
function skinBack(o,ch){
  const w=Math.sin(G.t*6+o.x)*(o.go?3:1);
  if(o.skin=='dino'){g.fillStyle=o.dark;g.beginPath();g.moveTo(-2,-14);g.quadraticCurveTo(14,-6,24,-3+w);g.quadraticCurveTo(12,2,-4,-5);g.fill()}
}
function skinCoat(o){
  if(o.skin=='dino')for(let i=0;i<3;i++){g.fillStyle=o.hat;g.beginPath();g.moveTo(-3,-28+i*7);g.lineTo(7,-25+i*7);g.lineTo(-3,-21+i*7);g.fill()}
  if(o.skin=='robot'){rr(-6,-27,13,15,2.5,o.dark);for(let i=0;i<3;i++)el(-2.5+i*3.6,-23,1.3,1.3,(G.t*3+i|0)%3?'#54617c':['#ff5a5f','#ffd23f','#5fe0cf'][i]);line(1.5,'#54617c',[-3,-18],[4,-18]);line(1.5,'#54617c',[-3,-15],[4,-15])}
}
function skinHead(o){
  const k=SKINS[o.skin],off=o.stun||o.down,m=o.mood||(o.cheer?'laugh':mood(o)=='idle'&&o.held&&o.charge>0?'angry':mood(o)),eye=(x,y,q=1.3)=>eyes(m,[x],y,q);
  if(o.skin=='red'){el(0,-39,10.5,10.5,'#ffcfae');
    if(o.bald){g.fillStyle=o.look.hair;g.beginPath();g.roundRect(-8,-50,20,21,9);g.fill();line(3,o.look.hair,[0,-49],[-3,-54]);line(3,o.look.hair,[4,-49],[5,-54])}else rr(-6,-46,17.5,15,7,o.dark);
    eye(-9.5,-37.5);el(-8,-34,2.2,1.5,'#ff9a8d')}
  if(o.skin=='capy'){rr(-11,-49,22,20,8,o.coat);rr(-15,-41,9,11,4,'#94602f');el(-6,-49,3,3,o.dark);el(8,-49,3,3,o.dark);m=='idle'?line(1.8,INK,[-10.5,-43.5],[-7,-43.5]):eyes(m,[-8.500],-43.500,1.300);el(-13.5,-39,1.2,.9,INK)}
  if(o.skin=='dino'){rr(-10,-50,21,21,9,o.coat);rr(-17,-42,13,11,5,o.coat);for(let i=0;i<3;i++){g.fillStyle=o.hat;g.beginPath();g.moveTo(1+i*4,-50+i*5);g.lineTo(9+i*3.5,-55+i*7);g.lineTo(7+i*3,-44+i*5);g.fill()}eye(-8,-43);el(-15,-39.5,.9,.9,INK);line(1.3,o.dark,[-16,-34.5],[-9,-34.5]);el(3,-38,5,6,o.dark)}
  if(o.skin=='robot'){line(2,'#54617c',[1,-49],[1,-57]);el(1,-58,2.6,2.6,G.t*2%1<.5?'#ff5a5f':'#a93450');rr(-11,-50,22,20,4,o.coat);rr(2,-48,8,16,3,o.dark);rr(-14,-43,4,7,1.5,'#54617c');rr(-10.300,-44.500,6.600,7.500,1.500,'#2b3550');m=='idle'?rr(-8.8,-43,3.6,4.6,1,'#5fe0cf'):eyes(m=='fear'?'sad':m,[-7],-40.600,1.250,off||m=='ouch'||m=='angry'?'#ff5a5f':'#5fe0cf');line(1.4,'#54617c',[-9.5,-34.5],[-5,-34.5])}
  if(!o.bald&&k.st!=null){g.save();g.translate(0,o.skin=='capy'?-40:-41.800);hatShape(k.st,o.coat,o.hat);g.restore()}
}
// боссы с собственным телом: рисуются целиком, начало координат между ступнями
const hatAt=(o,x,y,q=1)=>{if(o.bald||!o.look?.hat)return;g.save();g.translate(x,y);g.scale(q,q);hatShape(o.look.hat,o.coat,o.hat);g.restore()};
const BODY={
  big(o,m){ // здоровяк: тельняшка, ватник нараспашку, лапищи
    const lg=o.go?Math.sin(o.step)*4:0,up=o.wind>0,b=Math.sin(G.t*2.400+o.x)*.7;for(const[x,v]of[[-12,lg],[3,-lg]]){rr(x,-10+Math.max(0,v)*-.6,9.500,9,3,'#3a2f63');rr(x-1,-3+Math.max(0,v)*-.6,11,5,2.400,INK)}
    line(11,o.dark,[17,-27],[23,-13+b]);el(23.500,-9.500+b,6,5.500,o.hat);
    g.save();g.beginPath();g.moveTo(-15,-33);g.quadraticCurveTo(-22,-31,-21,-19);g.quadraticCurveTo(-21,-6,-12,-6);g.lineTo(13,-6);g.quadraticCurveTo(22,-6,21.500,-19);g.quadraticCurveTo(22,-31,15,-33);g.closePath();g.fillStyle='#fff';g.fill();g.clip();for(let y=-30;y<-6;y+=5)rr(-22,y,44,2.300,0,'#2f6fd6');
    poly(o.coat,[-23,-36],[-7,-36],[-9.500,-20],[-8,-5],[-23,-5]);poly(o.dark,[23,-36],[9,-36],[11,-20],[10,-5],[23,-5]);rr(-23,-11,46,4,0,'#5c3d2a');rr(-3.500,-12,8,6,1.500,'#ffc21f');for(const y of[-26,-18])line(1.500,o.dark,[-21,y],[-11,y+1]);g.restore();
    line(4,'#7a5538',[-8,-33],[-10,-20],[-9,-12]);line(4,'#7a5538',[10,-33],[11.500,-20],[10.500,-12]);
    g.save();g.translate(0,-1.500);heads(o);g.restore();
    if(up){line(11,o.coat,[-17,-27],[-27,-42]);el(-28,-45,6,5.500,o.hat);el(-29,-55,9.500,9.500,'#b9b0e4');el(-29,-55,8.500,8.500,'#fff')}else{line(11,o.coat,[-17,-27],[-23.500,-13-b]);el(-24,-9.500-b,6,5.500,o.hat)}
  },
  puff(o,m){ // надувала: труба на вентиляторе машет руками, от снежка сдувается и убегает
    const flat=o.flat||o.down||o.hp<=1&&!(o.npc&&!o.fx),t=G.t*(o.wind>0?9:5.500)+o.x,lg=o.go?Math.sin(o.step)*4:0,P=[],n=9;
    rr(-8,-7+Math.max(0,lg)*-.6,7,8,3,'#3a2f63');rr(1,-7+Math.min(0,lg)*.6,7,8,3,INK);
    for(let i=0;i<=n;i++){const k=i/n;P.push(flat?[-15*Math.sin(k*2.900)*k*1.300-k*6,-16-Math.sin(k*2.300)*19+k*4+Math.sin(t+i)*.5]:[Math.sin(t+k*3.200)*k*7,-15-k*41])}
    const T=P[n],M=P[5],tube=(w,c)=>line(w,c,...P);
    for(const d of[-1,1]){const q=t*1.400+d,w=flat?0:Math.sin(q)*9,E=flat?[M[0]+d*11,M[1]+13]:d<0&&o.wind>0?[M[0]-20,M[1]-16]:[M[0]+d*19,M[1]-9+w],J=[M[0]+d*12,M[1]+(flat?3:-1-w*.5)];line(7.500,o.dark,M,J,E);line(5.500,'#ffc21f',M,J,E);for(let i=-1;i<2;i++)line(1.800,'#ffc21f',E,[E[0]+d*5,E[1]+i*3.500]);if(d<0&&o.wind>0){el(E[0]-3,E[1]-6,6.500,6.500,'#b9b0e4');el(E[0]-3,E[1]-6,5.500,5.500,'#fff')}}
    tube(20,o.dark);tube(17.500,o.coat);for(const i of[1,2,3])line(2.200,'#fff',[P[i][0]-6.500,P[i][1]],[P[i][0]+6.500,P[i][1]+.8]);
    rr(-13,-19,26,14,4,'#2b2350');rr(-11,-17,22,10,2.500,'#54617c');for(let i=0;i<4;i++)line(1.300,'#2b2350',[-8+i*5.400,-16],[-8+i*5.400,-8]);
    if(!flat)for(let i=0;i<3;i++)line(2,o.coat,[T[0]-4+i*4,T[1]-6],[T[0]-7+i*7+Math.sin(t+i)*2,T[1]-15]);
    g.save();g.translate(T[0],T[1]);if(flat)g.rotate(-1.900);eyes(m,[-3.600,3.600],-.500,1.600,INK,1);mouth(m=='idle'&&!flat?'laugh':m,0,6,.95);if(!o.bald&&o.look?.hat){g.rotate(flat?0:Math.atan2(T[0]-P[n-1][0],P[n-1][1]-T[1]));g.translate(0,HATS[o.look.hat]?.open?-3.500:-5.500);g.scale(.88,.88);hatShape(o.look.hat,o.coat,o.hat)}g.restore();
    if(flat&&!o.down)for(let i=0;i<3;i++){const q=(G.t*2+i/3)%1;g.globalAlpha=1-q;line(1.800,'#fff',[8+q*10,-20-i*4],[13+q*14,-22-i*6])}g.globalAlpha=1;
  },
  kolb(o,m){ // батон колбасы в наушниках: сколько жизней, столько ломтиков
    const n=o.npc&&!o.fx?5:Math.max(1,Math.min(5,o.fx&&o.max>5?5:o.hp)),y=o.yell||0,big=y>.7?1+(1.600-y)*.16:y>0?1.080:1,lg=o.go?Math.sin(o.step)*4:0,H=Math.max(1.900,n)*8.500,top=-9-H;
    for(const[x,v]of[[-10,lg],[2,-lg]])rr(x,-9+Math.max(0,v)*-.6,8,10,3,INK);
    g.save();g.translate(0,-9);g.scale(big,1/Math.sqrt(big));g.translate(0,9);
    line(5,o.dark,[14,top+22],[23,top+30]);el(24,top+31,3.800,3.800,'#fff');
    rr(-16,-20,32,14,9,o.dark);rr(-16,top+3,32,H+3,7,o.coat);rr(6,top+5,10,H,5,o.dark);line(2.400,'#e08a72',[-11,top+12],[-11,-14]);
    for(let i=1;i<n;i++)arc(0,top+3+i*8.500-13,20,.95,Math.PI-.95,1.200,'#8f352988');
    el(0,top+3,16,6.500,'#8f3529');el(0,top+2.200,14.500,5.600,'#f2a08f');for(const[x,z,q]of[[-8,1,1.700],[-3,-2,1.300],[3,1.600,1.900],[8,-1,1.400],[0,3.600,1.100],[-5,3.800,1.200],[6,4,1]])el(x,top+2+z*.8,q,q*.7,'#fff0ea');
    const M=y>.7?'angry':m,ey=top+15.500;eyes(M,[-5.500,5.500],ey,1.900,INK,1);if(y>0&&y<=.7)el(0,ey+9.500,6,6.500,'#5a1626'),el(0,ey+13,3.600,2.200,'#ff7f8f');else mouth(M=='idle'?'laugh':M,0,ey+8.500,1);
    if(o.wind>0){line(5,o.coat,[-14,top+22],[-23,top+10]);el(-24,top+3,7,7,'#b9b0e4');el(-24,top+3,6,6,'#fff')}else{line(5,o.coat,[-14,top+22],[-22,top+31]);el(-23,top+32,3.800,3.800,'#fff')}
    g.save();g.translate(0,top+7);if(!o.bald)hatShape('headset',o.coat,o.hat);g.restore();g.restore();
    if(y>0&&y<=.7){const k=1-y/.7; g.save();g.globalAlpha=1-k;if(o.soft)arc(0,-30,20+k*34,0,TAU,3,'#fff');else for(let i=0;i<3;i++)arc(0,-30,Math.max(1,20+k*150-i*16),0,TAU,4,'#e0313c');g.restore()}
  },
  sucker(o,m){ // пухосос: уличный робот-пылесос с прозрачным баком, внутри кружится пух
    const on=o.blow>0,z=on?Math.sin(G.t*50)*1.200:0,f=m=='ouch'||m=='ko',M=on&&!f?'angry':m,sp=G.t*(on?9:1.600),fl=o.full||0;g.save();g.translate(z,0);
    for(const x of[-12,14]){el(x,-5,6.500,6.500,INK);el(x,-5,3,3,'#9fb0c6');line(1.500,INK,[x-Math.cos(sp)*3,-5-Math.sin(sp)*3],[x+Math.cos(sp)*3,-5+Math.sin(sp)*3])}
    // бак
    el(5,-34,18,16.500,'#8fb9e6');el(5,-34,16.500,15,'#d9ecfb');for(let i=0;i<7;i++){const q=sp+i*.9,R1=on?10:8.500,x=5+Math.cos(q)*R1*(.45+i%3*.27),y=-29-fl*.8+Math.sin(q*1.100)*(on?8:3)-(i%3)*3.500;el(x,y,4.800+i%3,4.200+i%2,'#fff')}arc(5,-34,13.500,3.500,4.500,2.200,'#fff');
    rr(-8,-31,27,5,2.500,'#1f5cad');
    // корпус: приплюснутая шайба с бампером
    g.fillStyle='#2f7fe0';g.beginPath();g.moveTo(-25,-8);g.quadraticCurveTo(-26,-28,-6,-28);g.lineTo(16,-28);g.quadraticCurveTo(27,-27,26,-8);g.closePath();g.fill();g.fillStyle='#1f5cad';g.beginPath();g.moveTo(16,-28);g.quadraticCurveTo(27,-27,26,-8);g.lineTo(15,-8);g.quadraticCurveTo(18,-18,16,-28);g.fill();
    rr(-27,-11,55,5.500,2.700,'#ffc21f');for(let i=0;i<6;i++)poly(INK,[-23+i*9,-11],[-19+i*9,-11],[-22+i*9,-5.500],[-26+i*9,-5.500]);
    // мордочка, табличка, мигалка
    el(-11.500,-19.500,11.500,7.200,'#fff3dc');eyes(M,[-15.500,-7.500],-21,1.700,INK);if(M=='idle')arc(-11.500,-18,2.600,.4,2.750,1.400,'#7a1f3a');else mouth(M,-11.500,-15.300,.75);
    g.save();g.translate(8,-18.500);g.rotate(.05);rr(-7.500,-4,15,8,1,'#fff');g.font='700 5px Rubik,sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('СНЕГ',0,1.800);g.restore();
    const lit=Math.sin(G.t*(on?18:6))>0;rr(18,-34,6,6,2,lit?'#ff8a3c':'#c9601c');if(lit){g.globalAlpha=.3;el(21,-32,9,7,'#ff8a3c');g.globalAlpha=1}
    // хобот и щётка
    const h=on?-.22+Math.sin(G.t*6)*.14:Math.sin(G.t*2)*.04;g.save();g.translate(-22,-13);g.rotate(h);for(let i=0;i<5;i++)el(-2-i*2.700,-1+i*2.100+i*i*.12,4.600,4.600,i%2?'#5b6b8f':'#7a8bb0');poly('#e0313c',[-11,6],[-23,13],[-5,14]);rr(-25,11.500,22,4,2,INK);for(let i=0;i<6;i++)line(1.400,'#ffc21f',[-23+i*3.700,15],[-24+i*3.700+Math.sin(sp*3+i)*1.300,18]);g.restore();
    if(on)for(let i=0;i<9;i++){const t=(G.t*1.800+i/9)%1;g.globalAlpha=t;el(-38-(1-t)*(26+i%3*9),4+(i%4-1.500)*13*(1-t),2.800,2.800,'#fff')}g.globalAlpha=1;hatAt(o,4,-42,.95);g.restore();
  },
  six(o,m){ // сикс-севен: двое в одной большой куртке, руки-весы
    const b=Math.sin(G.t*(o.wind>0?16:6))*8,f=m=='ouch'||m=='ko';
    for(const x of[-15,-6,6,15])rr(x-4,-10,8,11,3,x<0?'#7a1f3a':'#1f4d7a');g.save();g.beginPath();g.roundRect(-22,-33,44,26,10);g.clip();rr(-22,-33,22,26,0,'#e0506a');rr(0,-33,22,26,0,'#2f8fd6');rr(17,-33,6,26,0,'#1f66a3');g.restore();line(2.400,'#fff',[0,-31],[0,-9]);
    g.font='20px "Dela Gothic One",Rubik,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#fff';g.fillStyle=INK;for(const[t,x]of[['6',-11],['7',11]]){g.strokeText(t,x,-13);g.fillText(t,x,-13)}
    for(const[x,hc,sk]of[[-11,'#e3a548','#ffcfae'],[11,'#3b2a24','#d99a6c']]){el(x,-42,10,10,sk);g.fillStyle=hc;g.beginPath();g.arc(x,-44,10.300,Math.PI*1.02,TAU-.05);g.fill();for(let i=0;i<4;i++)line(3,hc,[x-7+i*4.600,-51],[x-8+i*5.200,-56]);
      {const M=m=='idle'?'laugh':m;eyes(M,[x-3.700,x+3.700],-41.500,1.500);mouth(M,x,-35.800,1.050)}}
    for(const[d,c,sk]of[[-1,'#e0506a','#ffcfae'],[1,'#2f8fd6','#d99a6c']]){line(7,c,[d*20,-28],[d*30,-24+d*b]);el(d*33,-26+d*b,4.500,4,sk);if(o.wind>0){el(d*33,-34+d*b,6.500,6.500,'#b9b0e4');el(d*33,-34+d*b,5.500,5.500,'#fff')}}
    hatAt(o,0,-51.500,1.150);
  },
  cat(o,m){ // котость: огромный кот-буханка, роняет чужие стенки
    const C='#ff9f4a',D='#d97b2b',w=Math.sin(G.t*2.500)*6,f=m=='ouch'||m=='ko',p=o.paw>0;
    line(8,D,[20,-9],[33,-15],[31+w,-34]);el(2,-16,25,17,D);el(0,-17.500,24,16,C);for(const x of[4,11,18])line(3,D,[x,-32+(x-4)*.35],[x+2,-23]);el(-9,-4,6,4.500,'#fff');el(3,-4,6,4.500,'#fff');
    el(-7,-34,16,13.500,C);for(const d of[-1,1]){poly(C,[-7+d*15,-36],[-7+d*13,-54],[-7+d*4,-45]);poly('#ffc9d6',[-7+d*12.500,-39],[-7+d*11.500,-49],[-7+d*6,-44])}for(const x of[-11,-7,-3])line(2.200,D,[x,-47],[x,-42]);
    const bl=G.t%4<.15?.2:1;for(const d of[-6,6]){const x=-8+d;if(m!='idle'&&m!='angry'&&!p){if(d>0)eyes(m,[-14,-2],-36.500,2.100,INK,m=='sad'||m=='dizzy')}else{el(x,-36,4.400,4.600*bl,'#e8f58a');el(x-(p?1.800:0),-36,1.500,4*bl,INK);if(o.wind>0||p)line(2,INK,[x-4,-41+(d<0?-1.500:1)],[x+4,-41+(d<0?1:-1.500)])}}
    el(-8,-31,2,1.500,'#e0506a');if(m=='ouch'||m=='laugh'||m=='fear')mouth(m,-8,-26.500,.95);else{arc(-10.500,-30,2.500,.1,2.800,1.500,INK);arc(-5.500,-30,2.500,.3,3,1.500,INK);if(m=='ko')el(-6,-25.500,1.700,2.500,'#ff7f8f')}for(const d of[-1,1])for(const y of[-32,-29])line(1,'#fff',[-8+d*7,y],[-8+d*18,y-1+(y+30)]);
    if(p||o.wind>0){line(8,C,[-16,-18],[-26,-26-(p?Math.sin(o.paw*14)*7:4)]);el(-28,-28-(p?Math.sin(o.paw*14)*7:4),5.500,5,'#fff');if(o.wind>0){el(-30,-38,7.500,7.500,'#b9b0e4');el(-30,-38,6.500,6.500,'#fff')}}
    hatAt(o,-7,-43,1.200);
  }
};
// герои с собственным телом (cast.js): лицом к игроку, чтобы их узнавали
const TOOLS=()=>({g,el,rr,line,poly,arc,eyes,mouth,INK,TAU});
function castMan(o,c){
  const m=o.mood||(o.act>0?'act':o.cheer?'laugh':mood(o)=='idle'&&o.held&&o.charge>0?'angry':mood(o)),q=c.k||.8;
  g.save();g.scale(q,q);c.draw(TOOLS(),m,G.t+(o.i||0),{bald:o.bald,spit:o.act>0||o.npc,swat:o.swat>0,strike:o.strike});g.restore();
  if(o.wind>0){el(-24,-30,7,7,'#b9b0e4');el(-24,-30,6,6,'#fff')}
  if(o.held&&o.charge>0){const z=-(c.h||62)*q*.62-power(o)*9;el(21,z,7,7,'#b9b0e4');el(21,z,6,6,'#fff')}
  if(o.stack){const w=o.go?Math.sin(o.step*.6):Math.sin(G.t*3);let y=-(c.h||62)*q+3;o.stack.forEach((h,i)=>{g.save();g.translate(w*(i+1)*.9,y);g.rotate(w*.035*(i+1));g.scale(.86,.86);hatShape(h.st,h.coat,h.hat);g.restore();y-=11})}
}
/* Рисованный облик из art.js. Кого там нет, тот пока рисуется по-старому.
   Картинка готовая, поэтому движение делаем наклоном, прыжком и дыханием */
const ART_LOOK={ // во сколько раз уменьшить рисунок и что поменять в облике
  red:{s:.47},queen:{s:.47},dragon:{s:.5},capy:{s:.47},dino:{s:.47},robot:{s:.47},wolf:{s:.52},granny:{s:.47},moroz:{s:.47},babun:{s:.5},
  kid:{s:.47},fast:{of:'kid',s:.47,plain:1,pants:'#3b3f58'},big:{of:'kid',s:.47,wide:1.16,plain:1,pants:'#3a2f63'}};
const artKey=o=>{const k=o.team?o.k:o.skin;return ART_LOOK[k]&&k};
function stamp(k,m,opt,s,cap){ // cap: [имя, как нарисовать] // копия готовой картинки в нужной плотности
  const t=g.getTransform(),q=clamp(Math.ceil(Math.hypot(t.a,t.b)*s*2)/2,.5,4),P=Art.SPR;for(const c of cap?[Art.sprite(k,m,opt,q),Art.cap(cap[0],q,cap[1])]:[Art.sprite(k,m,opt,q)])g.drawImage(c,-P.x*s,-P.y*s,P.w*s,P.h*s)}
function artMan(o,key){
  const A=ART_LOOK[key],k=A.of||key,back=!o.team&&!o.npc,pull=o.held&&o.charge>0,human=k=='kid';
  let m=o.mood||(o.shock>0?'shock':o.act>0||o.strike?'act':o.cheer?'laugh':mood(o)=='idle'&&pull?'angry':mood(o));
  if(m=='act'&&k!='wolf'&&k!='granny'&&k!='moroz')m='angry';
  const opt={},hat=human&&!o.bald&&!o.hatless?o.look.hat:null;if(back)opt.back=1;if((o.bald||o.hatless)&&!human)opt.bald=1;
  if(k=='red')opt.hair=o.look.hair;
  if(human){Object.assign(opt,{coat:o.coat,skin:o.look.skin,hair:o.look.hair,trim:o.hat});if(A.plain)opt.plain=1;if(A.pants)opt.pants=A.pants;if(o.look.extra=='beard')opt.beard=1;opt.hat=1} // своих шапок у пацана нет: волосы одни и те же, есть шапка или слетела
  const h=HATS[hat],cap=hat==null?null:[[hat,o.coat,o.hat].join(),x=>{const was=g;g=x;g.translate(0,h?.wrap?-92:h?.open?-98:-103);g.scale(2.300,2.300);hatShape(hat,o.coat,o.hat);g=was}];
  const breath=1+Math.sin(G.t*2.600+(o.x||0))*.012,lean=(o.go?Math.sin(o.step)*.07:0)+(pull?.05+power(o)*.13:0)-(o.arm>0&&back?o.arm*.8:0)+(o.arm>0&&!back?o.arm*.5:0);
  g.save();g.rotate(lean);g.scale((back?-1:1)*(A.wide||1)*(2-breath),breath); // со спины зеркалим: свои бросают правой
  stamp(k,m,opt,A.s,cap);g.restore();
  if(o.stack){const w=o.go?Math.sin(o.step*.6):Math.sin(G.t*3);let y=-122*A.s;o.stack.forEach((q,i)=>{g.save();g.translate(w*(i+1)*.9,y);g.rotate(w*.035*(i+1));g.scale(.86,.86);hatShape(q.st,q.coat,q.hat);g.restore();y-=11})}
}
// Чтобы бой не дёргался, облики готовим заранее: по одному за кадр, пока все только выходят
const warm={q:[],c:null,
  add(o){if(artKey(o))for(const m of['idle','angry','ouch','dizzy','laugh','ko',...(o.k=='babun'?['shock']:o.k=='moroz'?['act']:[])])this.q.push([o,m])},
  step(){ // рисуем не больше одной новой картинки за три кадра, готовые пропускаем
    if((this.n=(this.n||0)+1)%3)return;const n=Art.made();while(this.q.length&&Art.made()==n)this.one(this.q.shift())},
  one(e){const o=e[0],was=g,s=o.size*depth(o.y),t=g.getTransform(),q=Math.hypot(t.a,t.b)*s;this.c=this.c||document.createElement('canvas').getContext('2d');g=this.c;g.setTransform(q,0,0,q,0,0);try{artMan({...o,mood:e[1],stack:null},artKey(o))}finally{g=was}}};
function man(o){
  const K=o.base||o.k;
  if(o.born>0)return;
  const s=o.size*depth(o.y),back=!o.team,cov=!o.npc&&!o.down&&safe(o),low=cov&&!G.sweep&&shelter(o)<2;
  o.duck=(o.duck||0)+((low||o.bend>0?1:0)-(o.duck||0))*.25;
  g.save();g.translate(o.x,o.y);g.scale(s,s*(1-.32*o.duck));
  if(back&&o.held&&!o.npc){g.strokeStyle='#e0313c';g.lineWidth=2.5;g.beginPath();g.ellipse(0,1,21,8,0,0,TAU);g.stroke()}
  el(8,1,18,7,TH.sh);if(o.fly>0)g.translate(0,-o.fly); // тень остаётся на снегу
  if(o.down){ // садится в сугроб
    g.globalAlpha=o.team?clamp((1.5-o.down)*2,0,1):1;
    const f=Math.min(1,o.down*5);g.translate(0,-4*f);g.rotate((o.team?-1:1)*1.25*f);
  }
  const hop=o.cheer?Math.abs(Math.sin(G.t*11+o.x))*9:o.go||o.laugh>0?Math.abs(Math.sin(o.go?o.step:G.t*13))*2.5:Math.sin(G.t*2.4+o.x)*.5, lg=o.go?Math.sin(o.step)*4:0,art=artKey(o),legs=K=='goose'?'#ff8a3c':K=='capy'?o.dark:K=='kid'?'#12958c':o.bare?o.look.skin:'#3a2f63';
  if(o.cheer)g.translate(0,-hop);
  const cast=CAST[back?o.skin:o.k],own=art||BODY[K]||cast;
  if(!own)rr(-8,-9+Math.max(0,lg)*-.6,7,10,3,legs);if(!own)rr(1,-9+Math.min(0,lg)*.6,7,10,3,legs=='#3a2f63'?INK:legs);
  if(K=='kid'&&!back&&!own){line(1.800,'#fff',[-7,-8],[-7,-2]);line(1.800,'#fff',[7,-8],[7,-2]);rr(-10,-2,10,4,1.800,INK);rr(1,-2,10,4,1.800,INK)}
  if(o.bare){rr(-9,-13,9,7,2,'#3f7fc4');rr(0,-13,9,7,2,'#2f64a0');rr(-9,-2,8,4,2,INK);rr(1,-2,8,4,2,INK)}
  if(o.stun&&!o.down){g.rotate(Math.sin(G.t*7)*.13);g.translate(Math.sin(G.t*48)*2.2,-hop)}else if(!o.cheer)g.translate(0,-hop);
  if(art)artMan(o,art);else if(cast)castMan(o,cast);else if(BODY[K])BODY[K](o,o.mood||mood(o));else{
  const ch=back?power(o):0, up=back?o.held&&o.charge>0:o.wind>0, sd=back?1:-1;
  if(back)skinBack(o,ch);
  rr(sd>0?-15:9,-27,6.5,15,3.2,o.dark);
  // куртка; у здоровяка пухан
  const w=K=='big'?14:12;
  g.save();g.beginPath();g.roundRect(-w,-31,w*2,25,9);g.fillStyle=o.coat;g.fill();g.clip();
  g.fillStyle=o.dark;g.beginPath();g.ellipse(w+1,-14,9,22,.2,0,TAU);g.fill();
  if(K=='capy'||K=='penguin'){if(K!='capy')el(-1,-14,8,10,'#fff')}else if(K=='kid'&&!back){line(1.600,o.dark,[0,-26],[0,-6]);for(const y of[-19,-13])el(3.500,y,1.500,1.500,'#ffd23f');line(1.600,o.dark,[-9,-13],[-4,-13]);for(const x of[-9,-4.500,0,4.500,9])el(x,-29,4,4.200,'#a8764a')}
  else if(K!='goose'&&(!back||o.skin=='red'))for(const y of[-22,-14]){g.strokeStyle=o.dark;g.lineWidth=1.4;g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y+3,w,y);g.stroke()}
  if(K=='fan'){g.fillStyle='#fff';g.beginPath();g.moveTo(-5,-31);g.lineTo(5,-31);g.lineTo(0,-18);g.fill();line(3,'#e0313c',[0,-29],[0,-19])}
  g.restore();
  if(back)skinCoat(o);
  if(o.blow>0){g.save();for(let i=0;i<7;i++){const q=(G.t*2.200+i/7)%1;g.globalAlpha=(1-q)*.8;line(3,'#fff',[10+q*34,-46+i*7],[22+q*46,-44+i*8])}g.restore();g.globalAlpha=.7;arc(0,-24,34,0,TAU,2.500,'#fff');g.globalAlpha=1}
  if(o.num){g.font='16px "Dela Gothic One",Rubik,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(o.num,0,-12)}
  if(back){
    skinHead(o);
    if(o.stack){const w=o.go?Math.sin(o.step*.6):Math.sin(G.t*3);let y=-49-(o.skin=='red'?6:9);o.stack.forEach((q,i)=>{g.save();g.translate(w*(i+1)*.9,y);g.rotate(w*.035*(i+1));g.scale(.86,.86);hatShape(q.st,q.coat,q.hat);g.restore();y-=11})} // стопка трофеев качается на бегу
  }
  const furry=!back&&o.look?.extra=='beard',scarf=()=>{const c=back&&o.skin!='red'?'#e0313c':o.hat;if(K!='capy'&&K!='penguin'&&K!='fan')rr(-10,-31,20,5.5,2.7,c);
  if(back)rr(2,-29,5.5,12,2.5,c)};if(furry)scarf();if(!back)heads(o);if(!furry)scarf(); // красный шарф: своих видно в любом облике
  // бросающая рука
  g.save();g.translate(sd*11,-25);
  const a=up?sd*(back?-(1.9+ch*.9):-2.5):o.arm?sd*-(o.arm*8):o.lift?o.lift:0;g.rotate(a);
  rr(-3.4,-1,7,16,3.4,o.coat);el(0,15,4,4,K=='capy'||back&&o.skin!='red'?o.dark:o.hat);
  if(up){const q=K=='big'?7.5:5.5;el(0,20,q+1,q+1,'#b9b0e4');el(0,20,q,q,'#fff')}
  g.restore();
  }
  if(o.flash){g.globalAlpha=.6;el(0,-30,17,19,'#fff')}
  g.restore();
  if(o.npc&&!o.fx)return;
  if(o.ice>0&&!o.down){g.save();g.globalAlpha=.62;const w=19*s,h=60*s;poly('#a9defa',[o.x-w,o.y+5],[o.x-w*1.050,o.y-h*.7],[o.x-w*.5,o.y-h],[o.x+w*.6,o.y-h*.96],[o.x+w*1.050,o.y-h*.62],[o.x+w,o.y+5]);poly('#7cc7f2',[o.x+w*.6,o.y-h*.96],[o.x+w*1.050,o.y-h*.62],[o.x+w,o.y+5],[o.x+w*.5,o.y+5]);g.globalAlpha=.9;line(2.600*s,'#fff',[o.x-w*.65,o.y-h*.75],[o.x-w*.7,o.y-h*.35]);line(2.600*s,'#fff',[o.x-w*.4,o.y-h*.85],[o.x-w*.42,o.y-h*.7]);g.restore()}
  if(o.guard>0){g.globalAlpha=.5+.3*Math.sin(G.t*8);arc(o.x,o.y-26*s,30*s,0,TAU,4,'#ffb84a');g.globalAlpha=.16;el(o.x,o.y-26*s,30*s,30*s,'#ffb84a');g.globalAlpha=1}
  if(o.thinks>0&&!o.down){const n=1+(G.t*3|0)%3,y=o.y-66*s;for(let i=0;i<n;i++)el(o.x-7+i*7,y,2.6,2.6,INK)}
  else if(o.stun&&!o.down&&!o.calm)for(let i=0;i<3;i++){const a=G.t*5+i*TAU/3,x=o.x+Math.cos(a)*15*s,y=o.y-59*s+Math.sin(a)*5; // звёздочки
    g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let k=0;k<10;k++){const q=k%2?2.2:5;g.lineTo(Math.cos(k*TAU/10)*q,Math.sin(k*TAU/10)*q)}g.closePath();g.lineWidth=2.5;g.lineJoin='round';g.strokeStyle=INK;g.stroke();g.fillStyle='#ffd23f';g.fill();g.restore()}
  if(!back&&!o.bald&&!o.down&&HATS[o.look.hat]?.t==3)for(let i=0;i<4;i++){const q=(G.t*.7+i/4)%1,a=i*2.4+Math.floor(G.t*.7+i/4),X=o.x+Math.cos(a)*19*s,Y=o.y-(52+Math.sin(a)*13)*s,z=Math.sin(q*Math.PI)*5;poly('#fff',[X,Y-z-1.5],[X+z*.45,Y],[X,Y+z+1.5],[X-z*.45,Y]);poly('#b45cff',[X,Y-z],[X+z*.3,Y],[X,Y+z],[X-z*.3,Y]);poly('#b45cff',[X-z,Y],[X,Y-z*.3],[X+z,Y],[X,Y+z*.3])}
  // жизни
  if(!o.npc&&!o.down&&!G.sweep&&(back||o.hp<o.max)){const n=o.max,y=o.y-(o.k=='moroz'?84:o.stun?71:64-17*o.duck)*s;
    if(n>6||o.boss){bar(o.x,y,o.hp/n);return}
    if(back&&cov&&!G.sweep){const X=o.x-(n+1)/2*8-3;g.fillStyle=INK;g.beginPath();g.moveTo(X-6,y-6);g.lineTo(X+6,y-6);g.lineTo(X+6,y+1);g.quadraticCurveTo(X+5,y+6,X,y+9);g.quadraticCurveTo(X-5,y+6,X-6,y+1);g.fill();line(2.2,low?'#ffc21f':'#5fe0cf',[X-3,y+.5],[X-.5,y+3.5],[X+3.2,y-2.5])}
    for(let i=0;i<n;i++){const x=o.x+(i-(n-1)/2)*8;el(x,y,3.6,3.6,INK);el(x,y,2.4,2.4,i<o.hp?(back?'#ff5a5f':'#5fe0cf'):'#fff')}}
}
// вспышка суперсилы поверх поля
function powerFx(f){
  const p=at(0,B*.55),k=f.t/1.1;g.globalAlpha=1-k;
  if(f.k=='queen')for(let i=0;i<26;i++){const a=i*2.4,q=k*(120+i*9);const x=p.x+Math.cos(a)*q,y=p.y+Math.sin(a)*q*.75;for(let j=0;j<3;j++){const z=j*Math.PI/3+k*3;line(2.400,'#fff',[x-Math.cos(z)*8,y-Math.sin(z)*8],[x+Math.cos(z)*8,y+Math.sin(z)*8])}}
  if(f.k=='dragon'){g.globalAlpha=Math.min(1,(1-k)*2);for(let i=0;i<34;i++){const z=(i*.137+k*1.200)%1,a=(i%9-4)*.13,q=z*(B-HB)*1.050,X=f.x+F.x*q+L.x*Math.sin(a)*q*1.300,Y=f.y-34+F.y*q+L.y*Math.sin(a)*q*1.300,R1=(7+z*22)*(1-k*.4);el(X,Y,R1,R1,['#ff8a3c','#ffc21f','#ff5a3c'][i%3])}}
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
  {const b=G.t*1.3%4<.15?.2:1;el(x+3.5,y-1,1.8,2.2*b,'#ffe27a');el(x+10.500,y-1,1.8,2.2*b,'#ffe27a')}
  if(i.hp<i.max){ // прочность: красная, под иглу, с сердцем
    rr(x-25,y+17,54,9,4.500,INK);rr(x-23,y+19,50,5,2.500,'#fff');rr(x-23,y+19,50*i.hp/i.max,5,2.500,'#ff4d57');heart(x-27,y+21,.95,INK);heart(x-27,y+21,.66,'#ff4d57')}
  if(i.per){ // над иглу: лицо следующего врага и кольцо до его выхода
    const k=nextUp(i),boss=CFG.types[k].boss,late=!i.out.length,q=clamp(1-i.cd/(i.per||5),0,1),soon=i.cd<1,X=x+(soon?Math.sin(G.t*45)*1.500:0),Y=y-72,z=soon?1.120+Math.sin(G.t*14)*.07:1;
    g.save();g.translate(X,Y);g.scale(z,z);poly(INK,[-6,20],[6,20],[0,29]);el(0,0,23.500,23.500,INK);el(0,0,21.500,21.500,'#d9d3ee');
    g.strokeStyle=soon?'#ff4d57':'#ffc21f';g.lineWidth=5.500;g.beginPath();g.arc(0,0,18.700,-Math.PI/2,-Math.PI/2+TAU*q);g.stroke();el(0,0,15.500,15.500,boss?'#ffe08a':'#fff');
    g.beginPath();g.arc(0,0,15.500,0,TAU);g.clip();g.translate(-1,boss?22:26);g.scale(boss?.52:.62,boss?.52:.62);man({...dummy(k),bald:late?1:0,mood:soon?'angry':'idle'});g.restore();
    if(boss)poly('#ffc21f',[X-9,Y-20],[X-11,Y-32],[X-5,Y-27],[X,Y-35],[X+5,Y-27],[X+11,Y-32],[X+9,Y-20]);
    if(soon){g.globalAlpha=.35+.3*Math.sin(G.t*18);el(x+7,y-1,13,17,'#ff4d57');g.globalAlpha=1}}
}
function bossCard(label){
  const k=G.bossIn,q=1+Math.max(0,G.banner-2)*1.5,y=C.y+40;g.save();g.translate(W/2,y);g.scale(q,q);
  for(let i=0;i<14;i++){const a=i*TAU/14+G.t*.4;poly(i%2?'#ffc21f':'#ff8a3c',[0,-50],[Math.cos(a)*120,-50+Math.sin(a)*100],[Math.cos(a+.3)*120,-50+Math.sin(a+.3)*100])}
  g.scale(1.9,1.9);man({...dummy(k),mood:'angry'});g.restore();label(BOSS[k],W/2,y+38,28,'#e0313c');
}
function windsock(){const k=G.wind/34,x=W/2,y=104,c='#2b2350';line(3,c,[x,y+20],[x,y-12]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(x,y-12);const e=k*44;g.quadraticCurveTo(x+e*.5,y-14+Math.sin(G.t*9)*3,x+e,y-6+(1-Math.abs(k))*14+Math.sin(G.t*9+1)*3);g.lineTo(x,y+3);g.fill()}
function bubble(){
  const b=G.say;if(!b)return;const n=b.npc,p=n?npcAt(b.o):b.o;if(!n&&(b.o.hp<=0&&b.o.down>.9)){return}
  g.font='700 14px Rubik,system-ui,sans-serif';g.textAlign='center';
  const L2=[b.t];if(b.t.length>21){const m=b.t.length/2,c=[...b.t.matchAll(/ /g)].map(q=>q.index).sort((u,v)=>Math.abs(u-m)-Math.abs(v-m))[0];if(c)L2.splice(0,1,b.t.slice(0,c),b.t.slice(c+1))} // длинное в две строки
  const w=Math.max(...L2.map(t=>g.measureText(t).width))+20,h=8+18*L2.length,py=p.y-(n?(b.o.top||66)*.95:72*(b.o.size||1)),x=clamp(p.x,w/2+6,W-w/2-6),y=Math.max(64+h/2,py-h/2),tx=clamp(p.x,x-w/2+16,x+w/2-16);
  g.globalAlpha=clamp(b.l*4,0,1);rr(x-w/2-2,y-h/2-2,w+4,h+4,13,INK);poly(INK,[tx-7,y+h/2],[tx+7,y+h/2],[tx,y+h/2+10]);rr(x-w/2,y-h/2,w,h,11,'#fff');poly('#fff',[tx-4,y+h/2-1],[tx+4,y+h/2-1],[tx,y+h/2+6]);
  g.fillStyle=INK;L2.forEach((t,i)=>g.fillText(t,x,y+5+(i-(L2.length-1)/2)*18));g.globalAlpha=1;
}
/* ---------- Пасхалки: неигровые персонажи живут своей жизнью ----------
   a, b: где стоит (функции, чтобы пережить поворот экрана), at(t): смещение, draw(x,y,t) */
const folk=(x,y,o)=>man({team:1,npc:1,hp:3,max:3,x,y,size:1,wait:0,step:0,stun:0,arm:0,wind:0,flash:0,down:0,born:0,duck:0,look:{skin:'#ffcfae',hair:'#6b6f86',cut:2,eyes:0,brow:0,nose:1,extra:'',hat:0},coat:'#ff8a3c',dark:'#c9601d',hat:'#ffd23f',...o});
const steam=(x,y,t,n=4,c='#ffffff')=>{for(let i=0;i<n;i++){const q=(t*.45+i/n)%1;g.globalAlpha=(1-q)*.55;el(x+Math.sin(q*7+i*2)*6,y-q*42,4+q*8,4+q*7,c)}g.globalAlpha=1};
const tip=(s,X,Y,c=INK)=>{if(mum)return;g.font='700 15px Rubik,sans-serif';g.textAlign='center';const w=g.measureText(s).width+16;rr(X-w/2-1.800,Y-17.800,w+3.600,25.600,9,INK);rr(X-w/2,Y-16,w,22,8,'#fff');poly('#fff',[X-4,Y+5],[X+5,Y+5],[X,Y+12]);g.fillStyle=c;g.fillText(s,X,Y+.500)};
const low=(f,off)=>({a:()=>A*f,b:()=>-B-off}); // перед полем, ближе к зрителю
const NPC={
  bath:{...low(.3,24),mid:14,top:44,room:46,draw(x,y,t){el(x,y,40,17,TH.edge);el(x,y+1,35,14,'#3f6fae');el(x,y+2,33,12,'#5b9ad6');const b=Math.sin(t*1.3);g.strokeStyle='#a9d4f5';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y+3,20+(t*6%12),7+(t*2%4),0,0,TAU);g.stroke();g.save();g.beginPath();g.rect(x-40,y-60,80,64);g.clip();g.translate(x,y+22+b);heads({k:'capy',coat:'#a9713f',dark:'#7f5230',hat:'#ff9a2e'});g.restore();el(x,y+4,14,3.4,'#a9d4f588');steam(x-16,y-8,t);steam(x+18,y-6,t+1.3)}},
  dembel:{...low(.3,20),mid:26,top:96,room:62,draw(x,y,t){ // медведь-дембель идёт вразвалочку
    // два зайца снимают его на телефоны: один скачет впереди спиной вперёд, второй сбоку
    const hare=(X,Y0,f,k,c,cd)=>{const h=Math.abs(Math.sin(t*6.500+k))*8,Y=Y0-h,fl=(t+k*.9)%2.600;el(X+2,Y0+1,10-h*.3,4-h*.12,TH.sh);g.save();g.translate(X,Y);g.scale(f,1);el(-9,-8,3.800,3.800,'#fff');for(const x of[-4,4])el(x,-1.500,5,2.600,cd);el(0,-10,8.500,9.500,c);el(2,-8,5,6.500,'#fff');
      for(const[x,r]of[[-3,-.25],[3,.05]]){g.save();g.translate(x,-26);g.rotate(r+Math.sin(t*6.500+k)*.12);el(0,-9,3.200,10,cd);el(.4,-8,1.600,7,'#f3b6c2');g.restore()}el(1,-22,8,7.500,c);el(4.500,-19.500,4.200,3.200,'#fff');el(8,-20.500,1.500,1.200,'#e0506a');el(3.500,-24,1.500,2,INK);el(4,-24.600,.5,.6,'#fff');if(k)rr(4.500,-18,2,2.500,.4,'#fff');
      line(3.600,c,[3,-13],[11,-19]);rr(9.500,-29,5.500,12,1.500,INK);rr(13.400,-27.500,1.200,9,.4,'#9fe6ff');g.restore();
      if(fl<.16){g.save();g.globalAlpha=1-fl/.16;const fx=X+f*17,fy=Y-26;for(let i=0;i<8;i++){const a=i*TAU/8;line(2.200,'#fff',[fx,fy],[fx+Math.cos(a)*12,fy+Math.sin(a)*12])}el(fx,fy,5,5,'#fff');g.restore()}};
    hare(x+40,y-10,-1,1,'#c9c2d8','#a59dba');const p=t*5.200,w=Math.sin(p),C='#8a5a3c',D='#6b4330';el(x+4,y+1,20,6.500,TH.sh);g.save();g.translate(x,y);g.rotate(w*.11);g.translate(w*3,0);
    for(const d of[-1,1]){const l=Math.sin(p+(d>0?Math.PI:0));rr(d*8-5,-13-Math.max(0,l)*4,10,12,3,'#4f6b45');rr(d*9-6-Math.max(0,l)*3,-3-Math.max(0,l)*4,12,5,2.400,INK)}
    g.save();g.translate(17,-34);g.rotate(.25-w*.12);rr(-8,-14,17,28,7,'#5d7a50');rr(-8,-5,17,3,0,'#3f5638');line(2,'#3f5638',[-4,-14],[4,-18],[8,-13]);g.restore();
    line(10,D,[14,-36],[20,-44],[13,-49]);rr(-17,-42,34,32,11,'#6f8f5f');rr(6,-42,11,32,8,'#4f6b45');for(let i=0;i<4;i++)rr(-13,-38+i*6,20,2.600,0,i%2?'#fff':'#43b9f0');poly('#6f8f5f',[-17,-42],[-9,-42],[-6,-12],[-17,-12]);line(3,'#ffc21f',[-13,-38],[-11,-26]);el(-12,-22,2,2,'#e0313c');
    line(10,C,[-15,-36],[-26,-27+w*4],[-25,-15+w*5]);el(-25,-13+w*5,5,5,D);
    el(-9,-60,4.500,4.500,C);el(10,-60,4.500,4.500,C);el(0,-51,13.500,12,C);el(-5,-47,7,5.200,'#c79a63');el(-9,-49.500,2.600,2,INK);arc(-6,-46,3.200,.2,2.400,1.500,INK);eyes('idle',[-8,1],-54,1.600,INK,0,'#4a2f20');line(2,'#fff',[-2,-44],[-7,-41]);
    g.fillStyle='#2f6fd6';g.beginPath();g.ellipse(2,-61,14,6.500,-.16,0,TAU);g.fill();rr(-11,-60.500,23,3.600,1.500,'#1f4da3');el(-6,-60,2.200,2.200,'#ffc21f');g.restore();hare(x-42,y+10,1,0,'#e9e4f2','#cfc6e2')}},
  tiger:{...low(-.78,22),gift:'monomakh',room:62,mid:24,top:76,draw(x,y,t){ // тигр в проруби жалуется овчарке
    const P=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.closePath();g.fill()};
    { // прорубь и тигр
      const X=x+23,b=Math.sin(t*1.400)*1.100,T='#ff9d3f',D='#3a2430',Y=y+b;el(X,y+3,41,15,TH.edge);el(X,y+3,35,11.500,'#35629c');el(X,y+5,32,9,'#4f8fce');
      g.save();g.beginPath();g.rect(X-50,y-90,100,95);g.clip();P(T,()=>{g.moveTo(X-20,y+8);g.bezierCurveTo(X-25,Y-20,X-12,Y-26,X,Y-26);g.bezierCurveTo(X+14,Y-26,X+25,Y-18,X+21,y+8)});el(X-2,Y-5,10,14,'#fff3e2');for(const d of[-1,1])for(let i=0;i<3;i++)line(2.600,D,[X+d*(20-i*.8),Y-13+i*6],[X+d*12,Y-11.500+i*6]);g.restore();
      for(const d of[-1,1]){el(X+d*14,Y-54,6.500,6.500,T);el(X+d*13.500,Y-53,3.500,3.500,'#ffd3bd')}
      P(T,()=>{g.moveTo(X-20,Y-38);g.bezierCurveTo(X-20,Y-60,X+20,Y-60,X+20,Y-38);g.bezierCurveTo(X+21,Y-22,X+9,Y-19,X,Y-19);g.bezierCurveTo(X-9,Y-19,X-21,Y-22,X-20,Y-38)});
      for(const d of[-1,1])P('#fff3e2',()=>{g.moveTo(X+d*20,Y-34);g.lineTo(X+d*25,Y-27);g.lineTo(X+d*18,Y-25.500);g.lineTo(X+d*16,Y-20.500);g.quadraticCurveTo(X+d*9,Y-24,X+d*10,Y-33)});
      line(2.800,D,[X-1,Y-54],[X-1,Y-47]);for(const d of[-1,1]){line(2.500,D,[X-1+d*6,Y-53],[X-1+d*4.500,Y-47.500]);line(2.500,D,[X+d*19.500,Y-41],[X+d*14.500,Y-39.500]);line(2.500,D,[X+d*20,Y-35.500],[X+d*15.500,Y-35.500])}
      el(X-2,Y-28,10,7.500,'#fff3e2');P('#e0506a',()=>{g.moveTo(X-6,Y-33.500);g.lineTo(X+2,Y-33.500);g.quadraticCurveTo(X+1,Y-29.500,X-2,Y-28.800);g.quadraticCurveTo(X-5,Y-29.500,X-6,Y-33.500)});line(1.500,D,[X-2,Y-28.800],[X-2,Y-26]);arc(X-2,Y-21.500,4.200,Math.PI+.45,TAU-.45,1.700,D);for(const d of[-1,1])for(let i=0;i<2;i++)el(X-2+d*(5+i*2.200),Y-27.500+i*1.800,.7,.7,D);
      const bl=t%5<.16;for(const d of[-1,1]){const e=X-2+d*7.800;if(bl)line(2,D,[e-3,Y-38],[e+3,Y-38]);else{el(e,Y-38,3.900,4.200,'#fff');el(e-1.300,Y-37.500,2,2.600,INK);rr(e-4.500,Y-43.500,9,3.800,1.500,T)}line(2.200,D,[e-d*3.500,Y-45.500],[e+d*3.500,Y-43])}
      el(X,y+10,30,5,'#4f8fce');arc(X-4,y+4,26,.5,1.200,1.500,'#bfe0f5');for(const d of[-1,1]){const px=X+d*20-2;el(px,y+3,8.500,6,T);for(const e of[-3,0,3])line(1.500,D,[px+e,y+4],[px+e,y+7]);line(2.200,D,[px-3,y-1.500],[px+3,y-1.500])}
    }
    { // овчарка сидит боком и слушает
      const X=x-35,w=Math.sin(t*6)*3.500,n=Math.sin(t*.8)*1.200,C='#d2924e',D='#3a2b2b',Lt='#eabf86';el(X+3,y+2,25,7,TH.sh);
      g.strokeStyle=D;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(X-15,y-4);g.quadraticCurveTo(X-28,y+1,X-32,y-7+w);g.stroke();g.lineCap='butt';
      P(C,()=>{g.moveTo(X-16,y+1);g.bezierCurveTo(X-24,y-14,X-13,y-32,X-3,y-42);g.lineTo(X+12,y-40);g.bezierCurveTo(X+15,y-28,X+12,y-18,X+11,y+1)});
      P(D,()=>{g.moveTo(X-19,y-9);g.bezierCurveTo(X-20,y-22,X-11,y-34,X-3,y-43);g.lineTo(X+3,y-41);g.bezierCurveTo(X+1,y-28,X-2,y-19,X-9,y-14);g.quadraticCurveTo(X-14,y-13,X-19,y-9)});
      P(Lt,()=>{g.moveTo(X+7,y-38);g.lineTo(X+12.500,y-38);g.bezierCurveTo(X+15.500,y-28,X+13,y-20,X+11,y-14);g.quadraticCurveTo(X+7,y-24,X+7,y-38)});
      rr(X+1,y-20,6,21,3,'#b87b3c');rr(X+6.500,y-20,6.500,21,3,C);el(X+5.500,y+.5,4.500,2.600,'#b87b3c');el(X+11.500,y+.8,5,2.800,C);el(X-8,y-7,9.500,8.500,C);arc(X-8,y-7,9,3.900,5.600,1.500,'#a96d33');el(X-2,y+.8,7.500,2.900,C);
      line(4.500,'#e0313c',[X-3,y-39],[X+4,y-36.500],[X+12.500,y-38.500]);el(X+7,y-34,2.300,2.300,'#ffc21f');
      g.save();g.translate(X+4,y-49);g.rotate(n*.04);P(D,()=>{g.moveTo(4,-6);g.lineTo(9.500,-23);g.lineTo(13,-4)});el(0,0,12,10.500,C);P(D,()=>{g.moveTo(-9,-5);g.lineTo(-6,-25);g.lineTo(4,-8)});P('#e9b7a2',()=>{g.moveTo(-6,-8);g.lineTo(-4.800,-19);g.lineTo(1,-8.500)});
      P(Lt,()=>{g.moveTo(3,2);g.quadraticCurveTo(12,-3,22,1);g.quadraticCurveTo(24,7,17,8.500);g.quadraticCurveTo(8,11,2,7)});P(D,()=>{g.moveTo(9,-2.500);g.quadraticCurveTo(18,-3.500,24,0);g.quadraticCurveTo(25.500,4,21,4.800);g.quadraticCurveTo(15,2.500,9,-2.500)});el(23.500,.5,2.600,2.200,INK);line(1.400,D,[21,5.500],[15,7.200],[10,6.200]);
      if(t%4.300<.15)line(1.800,INK,[4,-3],[9,-3]);else{el(6.500,-3,2.700,3,'#fff');el(7.400,-2.600,1.800,2.300,INK);el(8,-3.500,.6,.7,'#fff')}line(1.900,D,[3,-7],[9.500,-8.500]);g.restore();
    }}},
  kolobok:{...low(-.72,16),room:56,mid:16,top:52,draw(x,y,t){ // бодаются: разбег, бум, отскок
    const c=t%2.600,k=c<1?c*c:Math.max(0,1-(c-1)/.7),D=34-k*17,hit=c>=1&&c<1.350,sq=hit?.82:1;
    {const X=x-D,R1=14;el(X+3,y+1,15,5,TH.sh);g.save();g.translate(X,y-14);g.scale(sq,1/sq);el(0,0,R1+1,R1+1,'#d99a2b');el(-1,-1,R1,R1,'#ffc95c');eyes(hit?'ouch':'angry',[1,8],-3,1.700,INK,1);mouth(hit?'ouch':'angry',4.500,5,.8);el(-6,3,2.800,2,'#ff9a6d');g.restore();for(const d of[-4,5])rr(X+d-2,y-3,5,4,1.500,'#a9562b')}
    {const X=x+D;el(X+3,y+1,17,5,TH.sh);for(const d of[-1,1])for(let i=0;i<4;i++){const w=Math.sin(t*14+i*1.700)*2;line(2.600,'#3a3352',[X+d*7,y-13+i*1.500],[X+d*(15+i),y-24+i*5+w],[X+d*(18+i*1.500),y+w*.4+i*.4])}g.save();g.translate(X,y-14);g.scale(sq,1/sq);el(3,-1,11.500,10.500,'#4a4166');el(-4,1,8.500,8,'#5d5280');eyes(hit?'ouch':'angry',[-8,-2],-1,1.700,INK,1);el(-9.500,-5.500,1.300,1.300,'#fff');el(0,-6,1.300,1.300,'#fff');mouth(hit?'ouch':'angry',-5,5.500,.6);for(const q of[-1,1])line(2,'#ffd23f',[3+q*4,-9],[5+q*4,6]);g.restore()}
    if(hit){const q=(c-1)/.35;g.save();g.globalAlpha=1-q;for(let i=0;i<8;i++){const a=i*TAU/8;line(3,'#ffc21f',[x+Math.cos(a)*(8+q*10),y-16+Math.sin(a)*(8+q*10)],[x+Math.cos(a)*(14+q*16),y-16+Math.sin(a)*(14+q*16)])}g.restore()}}},
  schneine:{...low(-.76,20),room:46,mid:20,top:80,draw(x,y,t){ // голубь на районе: говорит как чувствует
    const W1=['Фа!','Ватафа!','Пепе!','Шнейне!'],q=t%5.600,w=q<4?q|0:-1,h=w>=0?Math.max(0,Math.sin((q%1)*Math.PI*2))*3.500:0,B='#8f9cb5',D='#6b7894',Y=y;el(x+4,y+1,20,6,TH.sh);for(const d of[-3,5]){line(2.400,'#ff8a3c',[x+d,Y-8],[x+d,Y-1]);line(2,'#ff8a3c',[x+d-4,Y],[x+d+4,Y])}
    poly(D,[x+12,Y-20],[x+32,Y-13],[x+30,Y-7],[x+10,Y-9]);el(x+2,Y-18,16,12,B);poly(D,[x-2,Y-24],[x+18,Y-20],[x+20,Y-10],[x+2,Y-11]);line(1.600,'#4f5a75',[x+3,Y-15],[x+17,Y-14]);
    const H=[x-13-h*.8,Y-36-h];line(11,'#5f9c8d',[x-7,Y-22],H);el(H[0],H[1]-2,8.500,8,B);const o=w>=0?3.500:0;poly('#ffc95c',[H[0]-7,H[1]-4],[H[0]-16,H[1]-1.500-o*.4],[H[0]-7,H[1]]);poly('#d99a2b',[H[0]-7,H[1]],[H[0]-14,H[1]+1+o],[H[0]-6,H[1]+2]);
    rr(H[0]-9,H[1]-6,8,4.600,1.500,INK);rr(H[0]-.5,H[1]-6,6,4.600,1.500,INK);line(1.600,INK,[H[0]-9,H[1]-5],[H[0]+8,H[1]-5]);line(1,'#fff',[H[0]-7.500,H[1]-5],[H[0]-5.500,H[1]-3.500]);
    for(let i=0;i<7;i++)el(x-15+i*3+0,Y-20+Math.sin(i/6*Math.PI)*6,2,2,i%2?'#ffc21f':'#e09a00');el(x-6,Y-12,4,4,'#ffc21f');
    if(w>=0)tip(W1[w],x-12,Y-60-h)}},
  everest:{...low(-.8,14),room:46,draw(x,y,t){poly('#8fa3cf',[x-34,y+2],[x+4,y-62],[x+22,y-40],[x+42,y+2]);poly('#7387b5',[x+4,y-62],[x+22,y-40],[x+42,y+2],[x+10,y+2]);poly('#fff',[x+4,y-62],[x-9,y-40],[x-1,y-45],[x+5,y-37],[x+12,y-45],[x+20,y-39]);folk(x-6,y+6,{coat:'#ff7ac0',dark:'#c94d90',hat:'#fff',lift:-2.500,mood:'laugh'});line(2,INK,[x-22,y-42],[x-31,y-56]);rr(x-37,y-66,8,13,2,INK);if(t%4<.18){g.globalAlpha=.8;el(x-33,y-60,24,24,'#fff');g.globalAlpha=1}}},
  skeleton:{...low(-.85,14),draw(x,y,t){const k=Math.abs(Math.sin(t*5));el(x+5,y+1,16,6,TH.sh);const B='#f3efe2';line(3,B,[x-4,y],[x-3,y-13]);line(3,B,[x+4,y],[x+3,y-13]);rr(x-6,y-16,12,4,2,B);line(3,B,[x,y-15],[x,y-31]);for(let i=0;i<3;i++)line(2.200,B,[x-7,y-20-i*4],[x+7,y-20-i*4]);el(x,y-41,9.500,9,B);rr(x-5.500,y-36,11,6,2,B);el(x-3.500,y-41,2.600,3,INK);el(x+3.500,y-41,2.600,3,INK);for(let i=0;i<3;i++)line(1,INK,[x-3+i*3,y-33],[x-3+i*3,y-30.500]);el(x-17,y-20,11,13,'#6b4329');el(x-18,y-21,10,12,'#a9713f');el(x-18,y-21,3,3.600,'#ffc21f');line(3,B,[x+7,y-28],[x+13,y-22],[x+4-k*8,y-24]);line(4,'#8a5a3c',[x+6-k*8,y-26],[x-4-k*4,y-34+k*8]);if(k>.93)for(let i=0;i<3;i++)line(2,'#ffc21f',[x-31-i,y-30+i*9],[x-37-i*2,y-33+i*11])}},
  normal:{...low(-.8,20),room:52,mid:12,top:46,draw(x,y,t){ // морж лежит пузом на льду, и всё у него хорошо
    el(x,y+5,46,14,TH.edge);el(x,y+4,42,11.500,'#bfe0f0');line(1.500,'#fff',[x-24,y+9],[x-6,y+11]);const b=Math.sin(t*1.600)*.8,B='#94705f',D='#6e5146',S='#c9a48f';
    poly(D,[x+30,y-6],[x+46,y-14],[x+43,y-4],[x+47,y+3],[x+30,y+2]);g.fillStyle=B;g.beginPath();g.moveTo(x-26,y+3);g.bezierCurveTo(x-30,y-24-b,x+4,y-30-b*2,x+34,y-4);g.quadraticCurveTo(x+36,y+5,x+20,y+6);g.lineTo(x-20,y+6);g.fill();el(x+3,y+1.500,23,4.500,S);el(x,y+2,5.500,8,D);
    el(x-25,y-15+b,13,12.500,B);g.fillStyle='#e0313c';g.beginPath();g.ellipse(x-24.500,y-20+b,12.600,9,0,Math.PI,0);g.fill();rr(x-38,y-21.500+b,27,3.600,1.800,'#fff');
    for(const d of[-1,1])rr(x-28+d*4-1.300,y-6+b,2.600,8.500,1.200,'#fff');for(const d of[-1,1]){el(x-28+d*4.500,y-9+b,5.500,4.600,S);for(let i=0;i<3;i++)el(x-28+d*4.500+(i-1)*2.200,y-9+b+i%2,.7,.7,D);line(1.900,INK,[x-28+d*6-2,y-15.500+b],[x-28+d*6+2,y-15.500+b])}el(x-28,y-12.500+b,3,2.200,INK)}},
  owl:{...low(-.8,20),mid:26,top:70,room:46,draw(x,y,t){ // сова на скакалке: перед боссом к неприятностям
    const p=t*5.200,h=Math.max(0,Math.sin(p))*13,Y=y-h,B='#7d6a8f',D='#5a4a6b',c=Math.cos(p-Math.PI/2);el(x,y+1,15-h*.35,5.500-h*.12,TH.sh);const rope=()=>{g.strokeStyle='#e0313c';g.lineWidth=2.200;g.beginPath();g.moveTo(x-22,Y-20);g.bezierCurveTo(x-34,Y-20+c*52,x+34,Y-20+c*52,x+22,Y-20);g.stroke()},front=Math.sin(p-Math.PI/2)<0;
    if(!front)rope();for(const d of[-1,1])poly('#ff9a3c',[x+d*5-3,Y],[x+d*5+3,Y],[x+d*5,Y-5]);el(x,Y-19,15,17.500,B);el(x,Y-14,9.500,11.500,'#d9cfe6');for(let i=0;i<5;i++)line(1.400,B,[x-6+i%3*6-2,Y-19+(i/3|0)*6],[x-6+i%3*6,Y-17+(i/3|0)*6],[x-6+i%3*6+2,Y-19+(i/3|0)*6]);
    for(const d of[-1,1]){line(7,D,[x+d*13,Y-25],[x+d*21,Y-20]);poly(B,[x+d*13,Y-37],[x+d*13,Y-49],[x+d*4,Y-41])}el(x,Y-34,14,10.500,B);for(const d of[-1,1]){el(x+d*6,Y-34,6.200,6.200,'#fff');el(x+d*6,Y-34,4.300,4.300,'#ffc21f');el(x+d*6,Y-34,2,2.300,INK);line(2.200,D,[x+d*11,Y-41],[x+d*2,Y-38])}poly('#ff9a3c',[x-2.500,Y-32],[x+2.500,Y-32],[x,Y-27]);if(front)rope()}},
  goose:{...low(.35,22),mid:14,top:44,off:t=>[Math.sin(t*.35)*60,0],draw(x,y,t){const d=Math.cos(t*.35)<0?-1:1,b=Math.sin(t*9);g.save();el(x+4,y,15,5,TH.sh);g.translate(x,y);g.scale(d,1);g.rotate(b*.06);line(2.5,'#ff8a3c',[-3,-8],[-3+b*3,0]);line(2.5,'#ff8a3c',[4,-8],[4-b*3,0]);el(0,-15,15,9.5,'#cfd3ea');el(-1,-16.500,14,8.500,'#fff');el(-3,-16,8,4.5,'#e3e6f5');line(6,'#fff',[10,-19],[13,-34]);el(14,-36,5,4.5,'#fff');el(16,-37,1.1,1.3,INK);g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(18,-38);g.lineTo(26,-35.5);g.lineTo(18,-34);g.fill();rr(8.500,-30,8,4,2,'#e0313c');g.restore();
    if(Math.sin(t*.9)>.75){g.save();g.translate(x+d*30,y-38);line(2.5,'#8b90ab',[0,0],[d*9,-7]);el(0,0,2,2,'#8b90ab');g.restore()}}},
  dab:{...low(.3,20),top:88,mid:34,draw(x,y,t){const k=clamp(Math.sin(t*1.1)*3,0,1);el(x+14,y+2,25,9,TH.sh);g.save();g.translate(x,y);g.rotate(k*-.08);for(const[Y,q]of[[-14,19],[-40,14]]){el(0,Y,q,q,'#c3b9ea');el(-1.5,Y-1.5,q-1.5,q-1.5,'#fff')}
    g.save();g.translate(-7*k,-61+7*k);g.rotate(-.55*k);el(0,0,10.500,10.500,'#c3b9ea');el(-1,-1,9.500,9.500,'#fff');rr(-8,-5,17,5,2,INK);rr(-10,-15,20,4,2,'#e0313c');rr(-7,-22,14,9,3,'#e0313c');g.restore();
    line(4,'#6b4256',[-11,-44],[-26,-44+(-18)*k+10*(1-k)]);line(4,'#6b4256',[-26,-34-18*k],[-14-4*k,-50-6*k]);line(4,'#6b4256',[11,-44],[34,-30-32*k]);g.restore()}},
  hut:{...low(.45,16),room:48,mid:36,top:96,off:t=>[Math.sin(t*.7)*22,0],draw(x,y,t){ // избушка на курьих ножках танцует лезгинку: мелкий шаг на носках, руки то в одну сторону, то в другую
    const p=t*11,beat=Math.floor(t/1.6)%2?1:-1,turn=clamp((t%1.6)*6,0,1),dir=beat*(turn*2-1),hop=Math.abs(Math.sin(p))*3.5,Y=y-24-hop;
    el(x+4,y+1,26,7,TH.sh);
    for(const d of[-1,1]){ // курьи ножки: одна бьёт носком, другая вылетает вперёд
      const k=Math.max(0,Math.sin(p+(d>0?Math.PI:0))),hx=x+d*9,fx=x+d*8+dir*k*13,fy=y-k*9,kx=(hx+fx)/2+d*6,ky=(Y+fy)/2;
      line(4.4,'#d98a1c',[hx,Y],[kx,ky],[fx,fy-1]);for(const q of[-6,0,6])line(3,'#d98a1c',[fx,fy-1],[fx+dir*5+q*.8,fy+2])}
    g.save();g.translate(x,Y);g.rotate(Math.sin(p)*.045+dir*.05);
    // рука согнута у груди, другая отброшена в сторону, потом меняются
    const arm=(side,out)=>{const X=side*24,q=Math.sin(p*2)*1.5,h=out?[X+side*22,-29+q]:[X-side*4,-40+q],e=out?[X+side*10,-31]:[X+side*13,-27];line(7,INK,[X,-24],e,h);line(4.6,'#a8693c',[X,-24],e,h);el(h[0],h[1],4.6,4.6,INK);el(h[0],h[1],3.4,3.4,'#ffcfae')};
    arm(-dir>0?1:-1,0);
    rr(-26,-41,52,42,4,INK);rr(-24,-39,48,38,3,'#b9763f');for(let i=0;i<4;i++){rr(-24,-31+i*9.5,48,1.8,0,'#8a5430');for(const d of[-1,1]){el(d*24,-35.5+i*9.5,4.6,4.4,INK);el(d*24,-35.5+i*9.5,3.4,3.2,'#e3ad72');el(d*24,-35.5+i*9.5,1.4,1.3,'#b9763f')}}
    // лицо: окошки со ставнями и дверь-улыбка
    for(const d of[-1,1]){rr(d*11-6.5,-33,13,13,2,'#fff');rr(d*11-5,-31.500,10,10,1,'#ffe27a');el(d*11+dir*1.6,-26.500,2.300,3,INK);line(2.2,'#e0313c',[d*11-7,-35-d*dir],[d*11+7,-35+d*dir])}
    g.fillStyle='#5c2d2a';g.beginPath();g.moveTo(-8,-14);g.lineTo(8,-14);g.quadraticCurveTo(7,-3,0,-3);g.quadraticCurveTo(-7,-3,-8,-14);g.fill();rr(-6,-14,12,3,1,'#fff');
    // крыша под снегом, труба с дымком
    rr(9,-72,10,17,2,INK);rr(10.500,-70.500,7,15,1,'#c4633a');rr(8,-74,12,5,2,'#fff');
    poly(INK,[-36,-37],[0,-72],[36,-37]);poly('#8a5430',[-32,-39],[0,-69],[32,-39]);poly('#fff',[-34,-40],[0,-71],[34,-40],[24,-43],[17,-38],[8,-45],[-2,-39],[-11,-45],[-19,-39],[-26,-43]);
    arm(-dir>0?-1:1,1);g.restore();
    for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;g.globalAlpha=(1-q)*.8;el(x+14+q*8,Y-76-q*18,3+q*4,3+q*4,'#fff')}g.globalAlpha=1;}},
  cat:{...low(.42,18),mid:14,top:44,room:46,draw(x,y,t){el(x-18,y+3,34,8,TH.sh);g.save();g.translate(x-46,y-6);g.rotate(1.5);for(let i=0;i<3;i++){g.fillStyle=i%2?'#1c5a50':'#1d6b5f';g.beginPath();g.moveTo(0,-54+i*14);g.lineTo(9+i*4,-34+i*14);g.lineTo(-9-i*4,-34+i*14);g.fill()}for(const[a,b,c]of[[-4,-34,'#e0313c'],[5,-26,'#ffd23f'],[-6,-16,'#7a4fd0'],[7,-12,'#e0313c']])el(a,b,2.6,2.6,c);el(0,-55,3.5,3.5,'#ffd23f');g.restore();
    el(x-4,y+6,3.4,3.4,'#e0313c');el(x+36,y+5,3,3,'#ffd23f');const w=Math.sin(t*2)*6;line(4,'#ff9f4a',[x+27,y-4],[x+36,y-10],[x+34+w*.5,y-20]);el(x+18,y-8,11,9.5,'#ff9f4a');el(x+13,y-22,8.500,7.500,'#ff9f4a');for(const d of[-1,1]){g.fillStyle='#ff9f4a';g.beginPath();g.moveTo(x+13+d*7.500,y-24);g.lineTo(x+13+d*7,y-34);g.lineTo(x+13+d*1.5,y-28);g.fill()}const bl=t%4<.15?.2:1,lk=Math.sin(t*.8)*1.2;for(const d of[-3,3]){el(x+13+d,y-22.5,2.2,2.5*bl,'#fff');el(x+13+d+lk*.6,y-22.3,1,1.7*bl,INK)}el(x+13,y-19,1.2,.9,'#d9553f');line(1.5,'#d97b2b',[x+16,y-16],[x+22,y-13])}},
  cook:{...low(-.74,24),room:66,mid:20,top:96,draw(x,y,t){ // «С макарошками?» «Не». «С пюрешкой!» и котлетка сверху
    const T=t%9,A1=T<3,B1=T>=3&&T<5.500,C1=T>=5.500,b=Math.sin(t*5)*.1,TX=tip;
    el(x+4,y+4,50,12,TH.sh);folk(x-8,y-13,{size:1.180,coat:'#fff',dark:'#d9d4ea',hat:'#fff',lift:2.300-b,mood:C1?'laugh':A1&&T>1.800?'sad':'idle',look:{skin:'#f6bd95',hair:'#c2452d',cut:2,eyes:0,brow:1,nose:2,extra:'',hat:'toque'}});
    for(let i=0;i<5;i++)el(x-15+i*3.600,y-39+Math.sin(i/4*Math.PI)*3,1.700,1.700,'#e0313c'); // бусы
    const mac=(X,Y,q)=>{g.save();g.translate(X,Y);g.scale(q,q);for(let i=0;i<9;i++){const a=i*2.400;g.save();g.translate(Math.cos(a)*(2+i%3*3),Math.sin(a)*(1+i%3)-i%2*2);g.rotate(a);arc(0,0,3,.2,Math.PI-.2,2.800,'#d98f2b');arc(0,0,3,.2,Math.PI-.2,1.700,'#ffc95c');g.restore()}g.restore()},
      mash=(X,Y,q)=>{g.save();g.translate(X,Y);g.scale(q,q);el(0,1,12,5.500,'#f0d488');el(-1,-1.500,10.500,5.500,'#ffe9a8');el(-1,-5.500,6.500,3.800,'#fff3c9');line(1.500,'#e6c66f',[-7,-1],[-2,.5],[4,-1]);rr(-3,-10,4.500,3.500,1,'#ffc21f');g.restore()},
      cut=(X,Y,q,a=0)=>{g.save();g.translate(X,Y);g.rotate(a);g.scale(q,q);el(0,.8,9,5.400,'#5e3420');el(0,0,9,5,'#96552f');for(const d of[-4,0,4])line(1.500,'#5e3420',[d-1.500,-2.500],[d+1.500,2.500]);g.restore()};
    const lx=x-32,ly=y-66+b*12;line(2.800,'#8f9cb5',[lx+7,ly+15],[lx,ly]);el(lx-1,ly-1,7,4.500,'#6b7894');if(A1)mac(lx-1,ly-4,.75);else if(B1)mash(lx-1,ly-3,.62);
    prism(g,x-3,y-2,88,22,19,'#fff','#e0503c','#b93527');
    for(const[X,k]of[[x-30,0],[x+20,1]]){const Y=y-23-(X-x)*.34;el(X,Y+3,15,6.500,'#54617c');el(X,Y,14.500,6,'#8f9cb5');el(X,Y-.500,12,4.600,'#54617c');k?mash(X,Y-2,.92):mac(X,Y-2,.95);if(k==(A1?0:1))steam(X,Y-8,t,3)}
    // тарелка на стойке: сначала пустая, потом пюрешка, потом котлетка
    const px=x-5,py=y-20;el(px,py+1.500,13,5.500,'#b9b4c9');el(px,py,13,5.200,'#fff');el(px,py,9,3.400,'#e9e6f3');if(B1&&T>4||C1)mash(px,py-2,.68);if(C1){const k=Math.min(1,(T-5.500)/.45);cut(px+1,py-9-(1-k)*34,.85,(1-k)*5);if(k==1)steam(px,py-12,t,3)}
    // едок с подносом
    const jump=C1?Math.abs(Math.sin(t*9))*7:0,no=A1&&T>1.500?Math.sin(t*16)*2:0;el(x+40,y+12,11,4,TH.sh);folk(x+38+no,y+11-jump,{size:.86,coat:'#43b9f0',dark:'#2585b8',hat:'#ffd23f',mood:C1?'laugh':A1&&T>1.500?'sad':'idle',lift:C1?2.600:0,look:{skin:'#ffe0c8',hair:'#e3a548',cut:1,eyes:0,brow:0,nose:1,extra:'freckles',hat:'pom'}});
    if(A1)T<1.500?TX('С макарошками?',x-4,y-96):TX('Не-е',x+40,y-52);else if(B1)TX(T<4?'А с пюрешкой?':'Да-а!',T<4?x-4:x+40,T<4?y-96:y-52);else TX('Котлетки!',x-4,y-96,'#c22a3d');
  }},
  ufo:{...low(.4,30),mid:50,top:122,room:44,draw(x,y,t){const c=t%9,k=clamp((c-2)/4.5,0,1),Y=y-92+Math.sin(t*2)*3;if(c>1.2&&c<7.5){g.globalAlpha=.4;g.fillStyle='#ffe27a';g.beginPath();g.moveTo(x-12,Y+6);g.lineTo(x+12,Y+6);g.lineTo(x+30,y+3);g.lineTo(x-30,y+3);g.fill();g.globalAlpha=1}el(x+2,y+1,20,7,TH.sh);
    if(k<1){const s=1-k*.75,h=y-k*78;g.save();g.translate(x,h);g.rotate(Math.sin(t*6)*.2*k);g.scale(s,s);el(0,-12,14,14,'#c3b9ea');el(-1,-13,13,13,'#fff');el(0,-32,9.500,9.500,'#c3b9ea');el(-1,-33,8.500,8.500,'#fff');el(-3,-34,1.2,1.5,INK);el(3,-34,1.2,1.5,INK);g.fillStyle='#ff8a3c';g.beginPath();g.moveTo(0,-32);g.lineTo(11,-29);g.lineTo(0,-29);g.fill();el(0,-27,2,1.6*k+.3,INK);g.restore()}
    el(x,Y-7,14,12,'#9fe6ff');el(x,Y-6,5,6,'#5fc26a');el(x-2,Y-8,1.2,1.8,INK);el(x+2,Y-8,1.2,1.8,INK);el(x,Y+1,31,9,'#6b6f96');el(x,Y-1,31,8,'#b3b8d6');for(let i=0;i<5;i++)el(x-22+i*11,Y+1+(2-Math.abs(i-2))*1.3,2.4,2,(t*4+i|0)%2?'#ffd23f':'#e0313c')}}
};
const npcPics={};
function npcPic(k){if(npcPics[k])return npcPics[k];const c=document.createElement('canvas'),keep=[g,TH];c.width=c.height=192;g=c.getContext('2d',{willReadFrequently:true});TH=THEMES.day;g.scale(3,3);const ded=k=='ded',q=ded?.42:Math.min(.8,55/(NPC[k].top||66));g.translate(32,ded?60:57);g.scale(q,q);
  if(ded)Art.paint(g,'ded','angry',0);else NPC[k].draw({everest:4,tiger:2,cook:3,cat:14}[k]||0,0,k=='ufo'?3.6:k=='hut'?1.1:4.3);[g,TH]=keep;return npcPics[k]=c.toDataURL()}
// на карте всегда одна пасхалка. Есть сменщик: сначала приходит тот, кого ещё не нашли, потом кто угодно из двоих
function eggFor(lv,n){const two=EGGS.filter(e=>e[1]==n-1),fresh=two.filter(e=>!S().eg[e[2]]),[k,,egg]=fresh[0]||any(two);return{...NPC[k],id:k,t:0,egg}}
/* Где стоит пасхалка. Вся на виду, но в стороне: в верхней части экрана (лес, дом, половина соперника), мелкая и чуть заслонённая.
   Ниже встаёт окно с очками, поэтому туда не ставим: трогать их можно и после боя. */
const SMALL=.8;
function host(n){
  if(n.in===scenery)return n.at;
  let seed=(n.egg+1)*7919+G.wave*31;const r=()=>(seed=seed*16807%2147483647)/2147483647;r();r();
  const q=SMALL,hw=Math.min(n.room||30,62)*q*.85,top=((n.top||66)-14)*q,y0=66/K()+top,y1=Math.max(228,innerHeight*.33)/K(),others=G.npcs.filter(o=>o!=n&&o.in===scenery).map(o=>o.at);
  let best=null,bs=-1e9;
  for(let i=0;i<420;i++){
    const x=hw+4+r()*(W-2*hw-8),y=y0+r()*Math.max(1,y1-y0),v=inv(x,y);
    let hid=0;const front=scenery.filter(o=>o.y>y+1&&o.y-o.h<y&&Math.abs(o.x-x)<hw+o.r);
    for(let a=0;a<5;a++)for(let b=0;b<4;b++){const X=x+(a-2)*hw*.36,Y=y-top*(.08+b*.27);if(front.some(o=>o.k=='tree'?Y>o.y-o.h&&Math.abs(X-o.x)<o.r*(Y-o.y+o.h)/o.h:Math.abs(X-o.x)<o.r*.8&&Y>o.y-o.h*.8))hid++}
    hid/=20;
    let m=-hid*6+r()*.7;                                                 // видно целиком, разве что край за ёлкой
    if(hid>.15)m-=6;
    if(v.b<B+4&&Math.abs(v.a)<A+16)m-=2.5;                               // не под ногами у врагов
    if(scenery.some(o=>o.k=='snowman'&&Math.abs(o.x-x)<hw+o.r+22&&y>o.y-o.h-14&&y-top<o.y+14))m-=6; // не сливается со снеговиком
    if(scenery.some(o=>['house','garage','lamp','slide'].includes(o.k)&&Math.abs(o.x-x)<hw+o.r+14&&y>o.y-o.h-6&&y-top<o.y+12))m-=6; // не на фоне дома и не вплотную к нему
    if(G.igloos.some(g=>Math.hypot(g.x-x,(g.y-24-y)*.9)<52+hw))m-=4;
    if(level().wind&&Math.abs(x-W/2)<62&&y-top<132)m-=4;                 // там флюгер
    for(const o of others){const d=Math.hypot(o.x-x,(o.y-y)*1.5);if(d<120)m-=(120-d)/20}
    if(m>bs){bs=m;best={x,y,hw,top,hid}}}
  // кусочек леса перед пасхалкой, чтобы заслонить её теми же ёлками
  const w=best.hw*2+44,h=best.top+34,X=best.x-w/2,Y=best.y-best.top-22,c=document.createElement('canvas');c.width=Math.ceil(w*sc);c.height=Math.ceil(h*sc);
  const g2=c.getContext('2d');g2.setTransform(sc,0,0,sc,-X*sc,-Y*sc);paintOn(g2,scenery.filter(o=>o.y>best.y+1&&o.y-o.h<Y+h&&o.y-o.h-60<Y+h&&Math.abs(o.x-best.x)<w/2+o.r+30));
  n.in=scenery;return n.at={...best,cover:c,X,Y,w,h}}
// тронули: подрастает и выходит вперёд, целиком в кадре
const npcAt=n=>{const h=host(n),k=n.out||0,r=(n.room||34)+4,[dx]=n.off?n.off(n.t):[0],x=h.x+dx*.12;
  return{x:x+(clamp(x,r,W-r)-x)*k,y:h.y+(Math.max(h.y,90+(n.top||66)*.95)-h.y)*k}};
let mum=0; // пока не тронули, молчат
const npcDraw=n=>{const k=n.out||0,p=npcAt(n),q=SMALL+(.95-SMALL)*k;mum=k<.6;g.save();g.translate(p.x,p.y);g.scale(q,q);n.draw(0,0,n.t,n);g.restore();mum=0;
  if(k<.35){const h=host(n);g.drawImage(h.cover,h.X,h.Y,h.w,h.h)}};
function touch(x,y){ // палец попал в пасхалку
  const a=G.npcs.map(n=>{const p=npcAt(n),h=host(n),q=SMALL+(.95-SMALL)*(n.out||0);return[Math.hypot(Math.max(0,Math.abs(x-p.x)-h.hw*q/SMALL*.8),Math.max(0,p.y-h.top*q/SMALL-y,y-p.y)),n]}).sort((u,v)=>u[0]-v[0])[0];
  if(!a||a[0]>12)return false;egg(a[1]);return true}
function wall(w){
  const T=20,mine=!w.team,top='#fff',face=mine?'#cfe6fb':'#e3dbf9',end=mine?'#a5c6ec':'#bfb3e6';
  for(let i=w.n-1;i>=0;){ // соседние столбики одной высоты = одна плита; от дальних к ближним
    let j=i;while(j>0&&w.col[j-1]==w.col[i]&&!w.hit[j-1]&&!w.hit[i])j--;
    const k=w.hit[i]?Math.sin(w.hit[i]*60)*2.2:0,a=((i+j+1)/2)*COLW-w.w/2,la=(i-j+1)*COLW,x=w.x+a*L.x+k,y=w.y+a*L.y,h=w.col[i]*w.bh+(w.sink[i]?w.bh*w.hit[i]/w.sink[i]:0);
    g.fillStyle=TH.sh;g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>g.lineTo(x+(h?9:2)+p*la/2*L.x+q*T/2*F.x,y+4+p*la/2*L.y+q*T/2*F.y));g.fill();
    if(h)prism(g,x,y,la-1,T,h,top,face,end);
    else for(let c=j;c<=i;c++){const b=(c+.5)*COLW-w.w/2;el(w.x+b*L.x-3,w.y+b*L.y+1,9,5,'#fff');el(w.x+b*L.x+5,w.y+b*L.y+4,5,3.5,'#f1edfd')}
    for(let c=j;c<=i;c++)for(let q=0;q<w.col[c];q++){const cracks=q==w.col[c]-1?w.dmg[c]:w.low[c][q];if(!cracks)continue; // трещины
      const b=(c+.5)*COLW-w.w/2,X=w.x+b*L.x+k-T/2*F.x,Y=w.y+b*L.y-T/2*F.y-q*w.bh,f=cracks/w.hp,P=(u,v)=>[X+u*COLW*L.x,Y+u*COLW*L.y-v*w.bh];
      line(1.8,'#8577bd',P(-.05,.95),P(.08,.66),P(-.1,.45),P(.04,.12));if(f>.34)line(1.8,'#8577bd',P(.08,.66),P(.3,.5),P(.36,.28));if(f>.6)line(1.8,'#8577bd',P(-.1,.45),P(-.34,.58),P(-.4,.8))}
    i=j-1;
  }
  if(!w.team){ // красный флажок: эта стенка твоя
    const c=w.col.reduce((b,h,i)=>h>w.col[b]?i:b,w.n>>1);if(w.col[c]){const b=(c+.5)*COLW-w.w/2,x=w.x+b*L.x,y=w.y+b*L.y-w.col[c]*w.bh;
      line(2.4,INK,[x,y],[x,y-19]);g.fillStyle='#e0313c';g.beginPath();g.moveTo(x,y-20);g.quadraticCurveTo(x+7,y-22+Math.sin(G.t*4+x)*1.5,x+14,y-15);g.quadraticCurveTo(x+6,y-14,x,y-10);g.fill()}
  }
}
function gun(q){
  const dx=q.dx??F.x,dy=q.dy??F.y,k=q.per?1-q.cd/q.per:1,x=q.x-dx*q.kick*45+(q.no>0?Math.sin(q.no*60)*3:0),y=q.y-dy*q.kick*45,full=k>=1;
  if(q.per&&full&&!q.held&&!q.left){g.globalAlpha=.55+.35*Math.sin(G.t*5);g.strokeStyle='#ff8a3c';g.lineWidth=3;g.beginPath();g.ellipse(q.x,q.y+1,24,10,0,0,TAU);g.stroke();g.globalAlpha=1;const z=Math.abs(Math.sin(G.t*4))*7;poly('#ff8a3c',[q.x+dx*46-8,q.y-34+dy*34-z],[q.x+dx*46+8,q.y-34+dy*34-z],[q.x+dx*46+dx*10,q.y-34+dy*34-z-12])}
  el(q.x+7,q.y+4,25,10,TH.sh);for(const d of[-1,1])line(4,'#6b4256',[x,y-13],[x+d*14,y+1]);line(4,'#8a5a3c',[x,y-13],[x-dx*12,y-dy*12]);
  // бак со снегом: сколько набралось, столько и заряда
  const bx=x-dx*9,by=y-24-dy*6;el(bx,by-9,10.500,11.500,'#5b6b8f');el(bx,by-9,9,10,'#d9ecfb');g.save();g.beginPath();g.ellipse(bx,by-9,9,10,0,0,TAU);g.clip();rr(bx-10,by+1-20*k,20,21,0,'#fff');line(1.500,'#b7c7e4',[bx-9,by+1-20*k],[bx+9,by+1-20*k]);g.restore();
  // ствол смотрит туда, куда целится
  const a=[x+dx*2,y-21+dy*2],e=[x+dx*30,y-27+dy*25];line(14,INK,a,e);line(10,full?'#ff8a3c':'#e8a52a',a,e);line(3,'#ffe0a0',[a[0]-2,a[1]-2],[e[0]-2,e[1]-1]);el(e[0],e[1],7.500,6.500,INK);el(e[0]+dx*1.500,e[1]+dy*1.500,4.200,3.600,full?'#fff':'#5b4a92');
}
/* ---------- Раненые: лежат на носилках справа внизу, в бою не участвуют ---------- */
const bedAt=i=>({x:W-50,y:H-22-i*62});
function stretcher(x,y,k){
  const pole=dy=>{line(5,INK,[x-39,y+dy],[x+39,y+dy]);line(2.6,'#c98a4b',[x-39,y+dy],[x+39,y+dy])};
  el(x+3,y+7,36,8,TH.sh);pole(-9);rr(x-31,y-11,62,16,4,'#b9c3dd');rr(x-31,y-13,62,15,4,'#fff');
  man({...hero(1,k),x:x-20,y:y-3,npc:1,down:1,size:.86/depth(y),wait:0,duck:0});
  // одеяло с крестом
  rr(x-29,y-20,34,19,6,'#7fb8e6');rr(x,y-20,6,19,3,'#fff');rr(x-16,y-17,4,12,1,'#e0313c');rr(x-20,y-13,12,4,1,'#e0313c');pole(4);
}
function patient(p,id){
  stretcher(p.x,p.y,kind(id));
  const x=p.x-12,y=p.y-41;rr(x-31,y-10,62,20,10,INK);rr(x-29,y-8,58,16,8,'#fff'); // сердечек нет
  heart(x-17,y,.62,'#c9c2e2');line(2,'#fff',[x-18,y-5],[x-15,y-1],[x-19,y+1],[x-16,y+5]);
  g.font='700 12px Rubik,system-ui,sans-serif';g.textAlign='center';g.fillStyle='#c2182b';g.fillText('0 из '+full(id),x+8,y+4.3);
}
function gunMark(q){if(!q?.held||q.X==null)return;g.save();g.globalAlpha=.8;g.strokeStyle='#ff8a3c';g.lineWidth=2.400;g.setLineDash([3,7]);g.lineDashOffset=-G.t*30;g.beginPath();g.moveTo(q.x+q.dx*32,q.y-27+q.dy*25);g.lineTo(q.X,q.Y);g.stroke();g.setLineDash([]);g.restore();mark(q.X,q.Y,18,'#ff8a3c',1);el(q.X,q.Y,3.500,2.200,'#ff8a3c')}
const mark=(x,y,r,c,a)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,r,r*.55,0,0,TAU);g.stroke();g.globalAlpha=1};
function draw(){
  g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);
  const j=G.shake?G.shake*16:0;g.setTransform(sc,0,0,sc,R(-j,j)*sc,R(-j,j)*sc);
  const marks=[];
  for(const h of G.heroes)if(h.held&&h.charge>.06){const[x,y]=aim(h);
    g.strokeStyle='#e0313c';g.globalAlpha=.35;g.lineWidth=2;g.setLineDash([3,8]);g.beginPath();g.moveTo(h.x+F.x*22,h.y+F.y*22);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    marks.push([x,y])}
  for(const b of G.balls){if(b.team)mark(b.tx,b.ty,18-8*b.p,TH.mark,.25+.5*b.p);el(b.x,b.y,b.r,b.r*.45,TH.ball)}
  if(G.xmas)xmasMark(G.xmas);
  const far=o=>{const q=inv(o.x,o.y);return q.b+q.a*.15};
  const ball=b=>{if(b.boot){g.save();g.translate(b.x,b.y-b.z);g.rotate(b.p*10);rr(-6,-13,11,18,3.500,INK);rr(-6,-1,19,10,4.500,INK);rr(-4.500,-11.500,8,16,2.500,'#9a96a8');rr(-4.500,.500,16,7,3.500,'#9a96a8');rr(-4.500,5.500,16,2.500,1.200,'#4a4658');rr(-4.500,-11.500,8,3,1.200,'#c4c0d0');g.restore();return}el(b.x,b.y-b.z,b.r+1.2,b.r+1.2,'#8f83c9');el(b.x-.4,b.y-b.z-.5,b.r,b.r,'#fff')};
  const all=[...G.walls.map(w=>[far(w),wall,w]),...G.heroes.map(o=>[far(o),man,o]),...G.foes.map(o=>[far(o),man,o]),...G.balls.map(b=>[far(b),ball,b])];
  if(G.xmas){const e=G.xmas,k=xmasLean(e);all.push([far({x:e.x+(e.vx||0)*k,y:e.y+(e.vy||0)*k})-k*20,xmas,e])}
  if(G.gun)all.push([far(G.gun),gun,G.gun]);
  for(const p of G.gifts)all.push([far(p),giftDraw,p]);
  for(const i of G.igloos)all.push([far(i),igloo,i]);for(const h of G.hats)all.push([far(h),flyingHat,h]);
  G.beds.forEach((id,i)=>{const p=bedAt(i);all.push([far(p),()=>patient(p,id)])});
  for(const n of G.npcs)all.push([1e6,npcDraw,n]); // пасхалка всегда фон: враги, иглу и стенки ходят перед ней
  all.sort((a,b)=>b[0]-a[0]);
  for(const[,f,o]of all)f(o);
  gunMark(G.gun);
  for(const f of G.foes)if(f.mark&&f.hp>0)mark(f.mark.x,f.mark.y,17+Math.sin(G.t*16)*2,'#e0313c',.9); // куда сейчас наедет босс или упадёт ёлка
  for(const[x,y]of marks){mark(x,y,13,'#e0313c',1);el(x,y,3,1.8,'#e0313c')} // поверх толпы, чтобы метка не терялась
  {const e=G.xmas;if(e&&e.t!=null&&e.t<1.65)for(const k of[.6,.95])mark(e.x+e.vx*k,e.y+e.vy*k,17+Math.sin(e.t*16)*2,'#e0313c',.9)} // куда упадёт ёлка, видно и за стенкой
  for(const b of G.bits){g.globalAlpha=clamp(b.l*3,0,1);el(b.x,b.y-b.z,b.r+.8,b.r+.8,'#c0b6ea');el(b.x,b.y-b.z,b.r,b.r,b.col)}g.globalAlpha=1;
  if(TH==THEMES.storm&&!calm){g.fillStyle='#fff';for(let i=0;i<70;i++){const v=60+i%5*26,x=(i*97.3+G.t*v*1.3)%(W+40)-20,y=(i*53.9+G.t*v)%(H+20)-10;g.beginPath();g.arc(x,y,1.2+i%3*.8,0,TAU);g.fill()}}
  g.textAlign='center';g.lineJoin='round';
  const label=(t,x,y,s,c)=>{g.font=s+'px "Dela Gothic One",Rubik,sans-serif';const m=g.measureText(t).width+s*.3;if(m>W-16)s*=(W-16)/m;g.font=s+'px "Dela Gothic One",Rubik,sans-serif';g.lineWidth=s*.28;g.strokeStyle='#fff';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
  if(G.fx)powerFx(G.fx);if(G.wind)windsock();bubble();
  for(const p of G.pops){g.globalAlpha=clamp(p.l*3,0,1);label(p.t,p.x,p.y,16,'#e0313c')}g.globalAlpha=1;
  if(G.mode=='play'){
    g.save();g.setTransform(sc,0,0,sc,0,0);warm.step();g.restore();
    if(G.banner>0){g.globalAlpha=clamp(G.banner*3,0,1);G.bossIn?bossCard(label):label(G.wave,W/2,C.y+16,64,'#e0313c');g.globalAlpha=1}
  }
}

/* ---------- Лобби: живой двор вокруг ёлки ----------
   рисуется на том же холсте, что и бой; ёлка с уровнями лежит поверх */
const LB={t:0,bg:null,w:0,h:0,gy:0,mine:[],foes:[],balls:[],bits:[],hats:[],next:1,fly:-4,kind:0};
const LTH={...THEMES.day,sh:'#b4b4e2',edge:'#fff'};
Promise.all(['back','tree','gifts'].map(k=>{const i=new Image();i.src='img/lobby-'+k+'.webp';return i.decode().then(()=>[k,i])})).then(a=>{LB.img=Object.fromEntries(a);LB.stale=1},()=>{}); // не загрузились: двор останется без фона, но играть можно
function lobbyLayout(){
  const w=innerWidth,h=innerHeight,y=$('yard').getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  if(!y.height)return;Object.assign(LB,{w,h,d,gy:y.top,yh:y.height});
  LB.stale=0;LB.dirty=1;const b=LB.bg=$('sky'),W1=w*d|0,H1=h*d|0;
  const c=b.getContext('2d');let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647,hz=LB.gy-34;
  const F=$('field').getBoundingClientRect();$('nodes').style.setProperty('--b',clamp(Math.min(F.width*.178,F.height*.185),50,72).toFixed(1)+'px');
  // фон с ёлкой дорогой, поэтому рисуем его заново, только если что-то сдвинулось
  const key=[W1,H1,F.left,F.top,F.width,F.height,LB.gy,LB.yh].map(Math.round).join();
  if(key!=LB.key&&LB.img){LB.key=key;b.width=W1;b.height=H1;c.setTransform(d,0,0,d,0,0);Art.scene.place(c,LB.img,w,h,d,F,hz,LB.gy+34,LB.gy+LB.yh);
    c.setTransform(d,0,0,d,0,0);c.fillStyle='#fff';for(let i=0;i<46;i++){c.globalAlpha=.4+r()*.6;c.beginPath();c.arc(r()*w,r()*hz*.7,.7+r()*1.6,0,TAU);c.fill()}c.globalAlpha=1}
  // двор: полоска под ёлкой и немного выше, чтобы хватило места броскам
  LB.y0=LB.gy-150;const v=$('live');v.style.top=LB.y0+'px';v.style.height=LB.yh+165+'px';if(v.width!=W1||v.height!=((LB.yh+165)*d|0)){v.width=W1;v.height=(LB.yh+165)*d|0}
  const f=$('fly');if(f.width!=360*d){f.width=360*d;f.height=180*d}
  crew();
}
function crew(){ // справа твой отряд, слева соперники в шапках из твоей коллекции
  const a=ready().map(kind),y=LB.gy+LB.yh*.62,w=LB.w,mid=w/2,sp=Math.min(46,w*.105),S0={npc:1,wait:0,duck:0,born:0,charge:0};
  LB.mine=a.map((k,i)=>({...hero(i,k),...S0,bald:0,size:1.05,x:mid+Math.min(w*.4,170)-i*sp,y:y+[0,16,-3][i],cd:R(.5,3)}));
  const have=S().hf.filter(h=>HATS[h]),near=kinds(LEVELS[pick-1]).filter(k=>!BOSS[k]),ks=[0,1,2].map(i=>near[i%near.length]||'kid');
  const wear=LB.wear=LB.wear||[0,1,2].map(i=>have.length?any(have):['pom','ushanka','rooster'][i]); // шапки на один заход в лобби: новые облики рисовать дорого
  LB.foes=[0,1,2].map(i=>{const f=foe(ks[i]);f.look.hat=wear[i];return{...f,...S0,npc:1,size:f.size*1.05,x:mid-Math.min(w*.4,170)+i*sp,y:y+[2,18,-2][i],cd:R(.5,3)}});
  LB.balls=[];LB.hats=[];LB.bits=[];LB.dirty=1;dedPlace();
  warm.q=[...LB.mine,...LB.foes].filter(artKey).flatMap(o=>[[o,'angry'],[{...o,bald:1},'ouch'],[{...o,bald:1},'dizzy'],[{...o,bald:1},'idle'],...(o.team?[[o,'laugh']]:[])]); // готовим по одному, пока все стоят
}
/* Дед у ёлки. Пацан рядом спрашивает «Как вам ёлочка?», дед возмущается. Раз в 45 секунд сам, по нажатию говорит следующее */
const DED={x:0,y:0,mood:'idle',queue:[],timer:0,more:0,asked:0};
function dedPlace(){DED.x=LB.w/2-42;DED.y=LB.gy+LB.yh*.84;const b=$('ded');b.style.left=DED.x+'px';b.style.top=DED.y+4+'px';
  const v=$('bike');v.style.left=LB.w/2+9+'px';v.style.top=LB.gy+LB.yh*.5-9+'px'} // горящий велосипед у ствола ёлки: спрятанная кнопка «об авторе»
$('bike').onclick=()=>{if(!$('author'))openAuthor()};
const dedHush=()=>{clearTimeout(DED.timer);DED.queue=[];DED.mood='idle';LB.dirty=1;$('said').hidden=true};
function dedNext(){
  clearTimeout(DED.timer);const q=DED.queue.shift();if(!q||G.mode!='map'||!$('store').hidden||!$('wiki').hidden){dedHush();return}
  const[t,sec,mood,kid]=q,p=$('said'),o=kid?LB.foes[2]:null,x=o?o.x:DED.x,y=o?o.y-62:DED.y-74;
  DED.mood=mood;LB.dirty=1;p.textContent=t;p.hidden=false;const half=p.offsetWidth/2,cx=clamp(x,half+8,LB.w-half-8);
  p.style.left=cx+'px';p.style.top=y-6+'px';p.style.setProperty('--tip',clamp(x-cx,16-half,half-16)+'px');DED.timer=setTimeout(dedNext,sec*1000);
}
function dedAsk(){const L=LINES.ded;DED.asked=LB.t;DED.queue=[[L.ask,1.9,'idle',1],[L.say[0],1.2,'idle'],[L.say[1],2.8,'angry']];dedNext()}
// первое нажатие: дед попадает в пасхалки и дарит эпическую шапку, как все
function dedFound(){
  const d=S(),n=LEVELS.length;if(d.eg[n])return;d.eg[n]=1;const epic=Object.keys(CHANCE).filter(h=>HATS[h].t==3),id=any(epic.filter(h=>!d.hf.includes(h)))||any(epic);own(id);Save.put();
  LB.hats.push({x:DED.x,y:DED.y,z:66,vx:34,vy:0,vz:150,rot:0,vr:3,s:.95,coat:'#12958c',hat:'#ffd23f',st:id,l:4});Sound.win();drawMap();
}
function dedTap(){dedFound();const L=LINES.ded.more,i=DED.more++%L.length;if(DED.more==1&&!DED.asked){DED.more=0;return dedAsk()}DED.asked=LB.t;DED.queue=[[L[i],2.8,i==L.length-1?'laugh':'angry']];dedNext()}
function lobbyStep(dt){
  if(!LB.bg)lobbyLayout();if(!LB.bg)return;
  LB.t+=dt;G.t+=dt;if(LB.t>(DED.asked?DED.asked+45:4)&&!DED.queue.length)dedAsk();
  const all=[...LB.mine,...LB.foes],burst=(x,y,n)=>{for(let i=0;i<n;i++)LB.bits.push({x,y,vx:R(-60,60),vy:R(-90,10),l:R(.3,.6),r:R(1.500,3.500)})};
  for(const o of all){o.arm=Math.max(0,o.arm-dt);o.ouch=Math.max(0,(o.ouch||0)-dt);o.stun=Math.max(0,o.stun-dt);o.laugh=Math.max(0,(o.laugh||0)-dt);
    if(o.bald&&(o.bald-=dt)<=0)o.bald=0;
    if(o.stun)continue;
    if(o.w>0){o.charge=o.team?0:Math.min(.95,o.charge+dt*1.700);o.held=!o.team;o.wind=o.team?o.w:0;
      if((o.w-=dt)<=0){const t=any((o.team?LB.mine:LB.foes));o.held=false;o.charge=0;o.wind=0;o.arm=.25;o.cd=R(1.800,4.500);if(t)LB.balls.push({x:o.x,y:o.y-34,sx:o.x,sy:o.y-34,t,hit:Math.random()<.6,p:0,tx:t.x+(Math.random()<.5?-1:1)*0,team:o.team})}}
    else if((o.cd-=dt)<=0)o.w=.6}
  for(const b of LB.balls){b.p+=dt/.95;const ex=b.hit?b.t.x:b.t.x+(b.team?26:-26),ey=b.hit?b.t.y-30:b.t.y;b.x=b.sx+(ex-b.sx)*b.p;b.y=b.sy+(ey-b.sy)*b.p-Math.sin(b.p*Math.PI)*62;
    if(b.p>=1){burst(ex,ey,9);if(b.hit){const o=b.t;o.ouch=.6;o.stun=1.300;o.w=0;o.held=false;o.charge=0;o.wind=0;if(!o.bald&&(o.team||SKINS[o.skin].st!=null)){o.bald=2.600;LB.hats.push({x:o.x,y:o.y,z:44,vz:120,vx:(b.team?1:-1)*R(20,45),vy:0,rot:0,vr:R(-7,7),s:.9,coat:o.coat,hat:o.hat,st:o.team?o.look.hat:SKINS[o.skin].st,l:2.500})}for(const f of o.team?[]:LB.foes)if(!f.stun)f.laugh=1.200}}}
  LB.balls=LB.balls.filter(b=>b.p<1);
  for(const h of LB.hats){h.l-=dt;h.vz-=300*dt;h.z=Math.max(0,h.z+h.vz*dt);if(h.z>0){h.x+=h.vx*dt;h.rot+=h.vr*dt}}LB.hats=LB.hats.filter(h=>h.l>0);
  for(const b of LB.bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=260*dt}LB.bits=LB.bits.filter(b=>b.l>0);
  if((LB.fly+=dt)>15){LB.fly=0;LB.kind=(LB.kind+1)%3}
}
function box3(x,y,q,col,face,end,rib){ // объёмный подарок с лентой и бантом
  el(x+q*.35,y+2,q*1.050,q*.34,LTH.sh);const p=[{x:.9,y:-.32},{x:-.62,y:-.42}],A0=(a,b,z)=>[x+(a*p[0].x+b*p[1].x)*q*.5,y+(a*p[0].y+b*p[1].y)*q*.5-z],h=q*.82;
  poly(end,A0(-1,-1,0),A0(-1,1,0),A0(-1,1,h),A0(-1,-1,h));poly(face,A0(-1,-1,0),A0(1,-1,0),A0(1,-1,h),A0(-1,-1,h));poly(col,A0(-1,-1,h),A0(1,-1,h),A0(1,1,h),A0(-1,1,h));
  poly(rib,A0(-.18,-1,0),A0(.18,-1,0),A0(.18,-1,h),A0(-.18,-1,h));poly(rib,A0(-1,-.18,0),A0(-1,.18,0),A0(-1,.18,h),A0(-1,-.18,h));
  poly('#fff',A0(-.18,-1,h),A0(.18,-1,h),A0(.18,1,h),A0(-.18,1,h));poly('#fff',A0(-1,-.18,h),A0(-1,.18,h),A0(1,.18,h),A0(1,-.18,h));
  const c=A0(0,0,h);for(const d of[-1,1]){g.save();g.translate(c[0],c[1]-2);g.rotate(d*.55);g.fillStyle=rib;g.beginPath();g.ellipse(d*q*.2,-q*.08,q*.23,q*.13,0,0,TAU);g.fill();g.restore()}el(c[0],c[1]-3,q*.09,q*.08,'#fff')}
function flyby(){ // по небу: сани с гусями, тарелка или падающая звезда
  const k=LB.fly/8.500;const on=k>=0&&k<=1,c=$('fly');if(c.hidden==on)c.hidden=!on;if(!on)return;const x=-150+k*(LB.w+300),y=LB.h*.12+Math.sin(k*9)*8+30,was=g;
  c.style.transform='translate3d('+(x-150)+'px,'+(y-90)+'px,0)';g=c.getContext('2d');g.setTransform(LB.d,0,0,LB.d,0,0);g.clearRect(0,0,360,180);g.save();g.translate(150,90);
  if(LB.kind==0){for(let i=0;i<3;i++){const X=66+i*30,Y=2-i*5+Math.sin(LB.t*9+i)*2;line(1.400,'#ffe27a',[28,4],[X,Y]);const f=Math.sin(LB.t*13+i)*8;el(X,Y,10,5,'#fff');line(3,'#fff',[X+8,Y-1],[X+17,Y-6]);el(X+18,Y-7,3,2.600,'#fff');poly('#ff8a3c',[X+20,Y-8],[X+25,Y-6],[X+20,Y-5]);poly('#d5dcf2',[X-5,Y-2],[X+4,Y-2],[X-4,Y-6-f])}
    // капибара: большая морда, мандарин на голове, красный шарф
    g.save();g.translate(-10,30);stamp('capy','laugh',{},.5);g.restore();
    g.fillStyle='#b31f35';g.beginPath();g.moveTo(-36,-16);g.quadraticCurveTo(-38,18,-12,18);g.lineTo(20,18);g.quadraticCurveTo(32,15,29,-5);g.quadraticCurveTo(24,5,10,3);g.lineTo(-20,3);g.quadraticCurveTo(-28,1,-28,-15);g.fill();line(3,'#ffc21f',[-34,-16],[-27,3],[10,3],[28,-4]);el(-4,11,4,4,'#ffc21f');line(3,'#ffc21f',[-32,25],[24,25],[33,17]);line(2,'#ffc21f',[-18,18],[-18,25]);line(2,'#ffc21f',[12,18],[12,25]);
    for(let i=1;i<7;i++){g.globalAlpha=1-i/7;el(-42-i*12,14+Math.sin(LB.t*6+i)*4,2.4,2.4,'#ffe27a')}}
  else if(LB.kind==1){g.scale(1.500,1.500);g.translate(0,18);HATS.ufo.d()}
  else{g.globalAlpha=1;const X=k*160;for(let i=0;i<9;i++){g.globalAlpha=1-i/9;el(X-i*9,i*-3.500+X*.33,3.600-i*.34,3.600-i*.34,'#fff3c9')}}
  g.globalAlpha=1;g.restore();g=was}
/* Кадр лобби. Если телефон не успевает, двор замирает картинкой */
// Метка «сейчас в лобби» держится первые 5 секунд. Если она осталась с прошлого раза, значит, там вылетело: двор будет стоять картинкой
const risk=on=>{try{on?localStorage.setItem('snow_lobby','1'):localStorage.removeItem('snow_lobby')}catch(e){}};
try{if(localStorage.getItem('snow_lobby'))LB.still=1}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.hidden)risk(0)});addEventListener('pagehide',()=>risk(0));
function lobbyFrame(ms){
  if(!LB.seen){LB.seen=1;risk(1);setTimeout(()=>risk(0),5000)}
  LB.wait=(LB.wait||0)+ms;if(ms<1000){LB.slow=(LB.slow||16)*.96+ms*.04;if(LB.t>4&&LB.slow>55)LB.still=1}
  if(LB.still){if(LB.dirty||LB.stale)lobbyDraw();return}
lobbyStep(calm?0:Math.min(.05,LB.wait/1000));LB.wait=0;lobbyDraw();
}
function lobbyDraw(){
  if(!LB.bg||LB.stale&&performance.now()>LB.stale)lobbyLayout();if(!LB.bg)return;const keep=TH;LB.dirty=0;TH=LTH;
  const v=$('live'),was=g,t=LB.t;g=v.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,v.width,v.height);g.setTransform(LB.d,0,0,LB.d,0,-LB.y0*LB.d);
  flyby();
  const y=LB.gy,w=LB.w,mid=w/2,T=Math.min(w,520)*.5,tight=LB.h<=720;
  const list=[
    [y+LB.yh*.8,()=>{const X=mid+Math.sin(t*.22)*w*.3;NPC.goose.draw(X,y+LB.yh*.92,t*.22/.35)}],
    [y+LB.yh*.86,()=>{const X=mid+T*.2,Y=y+LB.yh*.9;el(X+3,Y+1,16,5,LTH.sh);g.save();g.translate(X,Y+5);HATS.cat.d();el(0,-8,13,6,'#8d8aa3');g.restore()}],
    ].filter(()=>!tight).concat([...[...LB.mine,...LB.foes].map(o=>[o.y,()=>man(o)]),...LB.hats.map(h=>[h.y,()=>flyingHat(h)]),[DED.y,()=>{el(DED.x+5,DED.y+1,17,6,LTH.sh);g.save();g.translate(DED.x,DED.y);stamp('ded',DED.mood,{},.48);g.restore()}],
    ...LB.balls.map(b=>[1e4,()=>{el(b.x,b.y,6,6,'#8f83c9');el(b.x-.4,b.y-.5,5,5,'#fff')}])]).sort((a,b)=>a[0]-b[0]);
  for(const[,f]of list)f();
  for(const b of LB.bits)el(b.x,b.y,b.r,b.r,'#fff');
  if(!LB.still)warm.step();
  g=was;TH=keep;
}
/* переход: ныряем в лампочку, снежный вихрь закрывает экран, из него раскрывается двор */
let busy=false;
function travel(at,go){
  if(busy)return;if(calm||!cv.animate){go();return}
  busy=true;Sound.play('toss');const m=$('map'),w=$('wipe'),[x,y]=at||[innerWidth/2,innerHeight*.45];w.hidden=false;
  w.innerHTML=Array.from({length:26},(_,i)=>'<i style="left:'+(i*37%100)+'%;top:'+(i*61%100)+'%;width:'+(60+i*53%120)+'px"></i>').join('');
  const from=!m.hidden;if(from){m.style.transformOrigin=x+'px '+y+'px';m.animate([{transform:'none'},{transform:'scale(5)'}],{duration:520,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'})}
  w.querySelectorAll('i').forEach((e,i)=>e.animate([{transform:'translate(-50%,-50%) translate('+((i%5-2)*160)+'px,'+((i%7-3)*170)+'px) scale(0)'},{transform:'translate(-50%,-50%) scale(1.5)'}],{duration:300,delay:from?180:0,easing:'ease-out',fill:'both'}));
  w.animate([{backgroundColor:'#ffffff00'},{backgroundColor:'#fff'}],{duration:200,delay:from?330:130,fill:'forwards'}).onfinish=()=>{
    m.getAnimations().forEach(a=>a.cancel());go();const map=!m.hidden,box=map?m:cv;
    w.innerHTML='';w.getAnimations().forEach(a=>a.cancel());w.style.background='#fff';
    if(!map)cv.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:650,easing:'cubic-bezier(.1,.7,.2,1)'});
    w.animate([{clipPath:'polygon(evenodd,0 0,100% 0,100% 100%,0 100%)',opacity:1},{opacity:0}],{duration:480,easing:'ease-in',fill:'forwards'}).onfinish=()=>{w.hidden=true;w.style.background='';w.getAnimations().forEach(a=>a.cancel());busy=false}};
}

/* ---------- Управление: несколько пальцев сразу ---------- */
const held=new Map(),K=()=>innerWidth/W;
cv.addEventListener('pointerdown',e=>{
  if(G.mode!='play'&&G.mode!='shop')return;const x=e.clientX/K(),y=e.clientY/K();if(G.mode=='shop'||G.sweep){if(!touch(x,y)&&G.sweep)G.sweep.fast=1;return}let best=null,bd=95;
  for(const h of alive(G.heroes)){if(h.held)continue;const d=Math.hypot(h.x-x,h.y-24-y);if(d<bd){bd=d;best=h}}
  if(bd>58&&touch(x,y))return;
  const q=G.gun;if(q&&!q.held&&Math.hypot(q.x-x,q.y-22-y)<Math.min(42,bd)){e.preventDefault();if(q.cd>0||q.left){q.no=.35;return}try{cv.setPointerCapture(e.pointerId)}catch(_){}q.held=true;q.X=null;held.set(e.pointerId,{gun:q,x,y});return}
  if(!best)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  best.held=true;best.charge=0;best.mx=best.x;best.my=best.y;held.set(e.pointerId,{o:best,dx:best.x-x,dy:best.y-y});
});
cv.addEventListener('pointermove',e=>{const h=held.get(e.pointerId);if(!h)return;
  if(h.gun){const x=e.clientX/K(),y=e.clientY/K();if(Math.hypot(x-h.x,y-h.y)>12){const v=inv(x,y-34),p=at(clamp(v.a,-A*1.100,A*1.100),clamp(v.b,EB-24,B+10));h.gun.X=p.x;h.gun.Y=p.y}return} // прицел чуть выше пальца, чтобы его было видно
  const q=inv(e.clientX/K()+h.dx,e.clientY/K()+h.dy),p=at(clamp(q.a,-A,A),clamp(q.b,-B,HB-16));h.o.mx=p.x;h.o.my=p.y});
const release=(e,cancel)=>{const h=held.get(e.pointerId);if(!h)return;held.delete(e.pointerId);if(h.gun){h.gun.held=false;if(!cancel&&G.mode=='play')gunFire(h.gun);else h.gun.X=null;return}const o=h.o;o.held=false;o.go=0;
  if(!cancel&&G.mode=='play'&&o.hp>0&&!o.stun&&o.charge>.06){toss(o,...aim(o));o.reload=CFG.reload}o.charge=0};
cv.addEventListener('pointerup',e=>release(e));cv.addEventListener('pointercancel',e=>release(e,1));
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',Sound.unlock,true);addEventListener('keydown',Sound.unlock,true);
$('go').onclick=()=>onGo&&onGo();$('alt').onclick=()=>onAlt&&onAlt();
$('pau').onclick=pause;$('coins').onclick=()=>openShop(()=>{drawMap();crew()});$('buy').onclick=()=>openShop(()=>{ // вернулся из магазина: в окне боя уже новые сердечки
  if(G.mode=='over')return loseCard();refreshCard()});$('back').onclick=()=>{$('store').hidden=true;shopBack?.()};
$('totalon').onclick=openTalon;$('ded').onclick=dedTap;$('wback').onclick=()=>{$('wiki').hidden=true};for(const id in PAGES)$(id).onclick=()=>tab(id);
for(const[id,k]of[['back','back'],['wback','back'],['buy','stall']])$(id).innerHTML=I[k];
Sound.mute=store.get('snow.mute')==='1';
const ms=()=>document.querySelectorAll('.snd').forEach(b=>{b.classList.toggle('off',Sound.mute);b.setAttribute('aria-pressed',!Sound.mute)});
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{Sound.mute=!Sound.mute;store.set('snow.mute',Sound.mute?1:0);ms()});ms();
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
addEventListener('keydown',e=>{if(e.code=='Space'&&G.mode=='play'){e.preventDefault();ult(stars3().find(h=>h.ult>=1&&h.hp>0))}if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('resize',()=>{layout();LB.stale=performance.now()+250});

/* ---------- Запуск ---------- */
G.api={icon,travel,drop,invite,inviteText,lose,smash,iglooWait,openAct,openAuthor,count,refreshCard,ticket,found,progress,hurt,roster,ready,health,healCost,heal,hire,openShop,CFG,LINES,step,linger,draw,toss,range,startLevel,aim,inv,at,safe,shelter,openMap,egg,mk:foe,hud,npcAt,roll,CHANCE,odds,HATS,tab,SK:SKINS,ult,win,LB,K,showScene,openTalon,host,scene:()=>scenery}; // для тестов
// рисует кого угодно на чужом холсте: этим пользуется characters.html
G.api.paint=(ctx,fn)=>{const keep=[g,TH];g=ctx;TH=THEMES.day;try{fn({...TOOLS(),shade:c=>{TH={...TH,sh:c}},depth,trek,clerk,peng,man,hero,dummy,face,igloo,depth})}finally{[g,TH]=keep}};
Object.assign(G.api,{WIKI,NPC,CFG,icon});
let last=0;
function loop(t){
  requestAnimationFrame(loop); // сначала заказываем следующий кадр: ошибка в одном не остановит игру
  if(t-last<10.5)return; // на экранах 120 Гц рисуем через кадр: глазу хватает, а телефон отдыхает
  const ms=t-last||0,dt=Math.min(.033,ms/1000);last=t;
  if(G.mode=='play')step(dt);else if(G.mode=='shop'&&$('store').hidden)linger(dt);
  const open=G.mode=='map'&&$('store').hidden&&$('wiki').hidden,rest=!open||!!LB.still;if(LB.rest!=rest){LB.rest=rest;$('lob').classList.toggle('still',rest)} // под магазином снег не гоняем
  if(G.mode!='map')draw();else if(open)lobbyFrame(ms)}
function boot(d){
  layout();pick=S().lv;hud();
  let came=false;const open=()=>{if(!came){came=true;note('open',false)}};setTimeout(open,1500); // «зашёл» пишем, когда прогресс подтянулся из облака: иначе в записи первый уровень и пустые руки
  if(d?.lvl&&d.lvl<=S().lv){startLevel(d.lvl);pause()}else openMap();
  Save.sync(()=>{open();hud();if(G.mode=='map'){pick=S().lv;drawMap()}});
  requestAnimationFrame(loop);
}
const hot=window.claude?.hot; // есть только при просмотре в Claude
hot?.snapshot?.(()=>G.mode=='play'||G.mode=='pause'?{lvl:G.wave}:{});
if(!window.SHEET)hot?.ready?hot.ready(boot):boot(hot?.data);
}
