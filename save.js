/* Прогресс: localStorage + облако Telegram (CloudStorage, работает из самого мини-приложения без токенов).
   Побеждает более свежая запись, поэтому прогресс переезжает между устройствами. */
const Save=(()=>{
  const KEY='snow_save',tg=window.Telegram&&Telegram.WebApp;
  const cloud=()=>{try{return tg&&tg.initData&&tg.isVersionAtLeast('6.9')?tg.CloudStorage:null}catch(e){return null}};
  const fresh=()=>({v:1,r:3,t:0,lv:1,st:[],eg:[],hats:{},hf:[],boss:[],coins:0,up:{wall:0,gun:0},tea:0,tal:'',team:1,top:1,lost:{},seen:1,squad:[],own:[]});
  const num=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
  const GONE=[['spider',3000],['oil',5000],['quixote',8000],['dracula',12000]]; // убранные герои и сколько за них платили
  const gone9=d=>{if(Array.isArray(d.own)&&d.own.includes('ramson')){d.coins=(+d.coins||0)+9000;for(const k of['own','squad'])if(Array.isArray(d[k]))d[k]=d[k].filter(x=>x!='ramson')}}; // черемша и лев убраны, 9000 возвращаем
  const refund=d=>{ // версия 2: стенок и уровней снегомёта стало меньше, четырёх героев убрали. Всё купленное возвращаем монетами
    if(d.r>=3)return;if(d.r==2){if(Array.isArray(d.own)&&d.own.includes('nut')){d.coins=(+d.coins||0)+9000;for(const k of['own','squad'])if(Array.isArray(d[k]))d[k]=d[k].filter(x=>x!='nut')}return} // Щелкунчик ушёл в боссы
    const sum=(a,n)=>a.slice(0,num(n,0,5)).reduce((x,y)=>x+y,0),u=d.up||{};let c=sum([150,300,600,1000,1500],u.wall)+sum([200,350,550,800,1100],u.gun);
    for(const[k,p]of GONE)if(Array.isArray(d.own)&&d.own.includes(k))c+=p;
    d.coins=(+d.coins||0)+c;d.up={wall:0,gun:0};if(GONE.some(q=>q[0]==d.skin))d.skin='red';for(const k of['own','squad'])if(Array.isArray(d[k]))d[k]=d[k].filter(x=>!GONE.some(q=>q[0]==x))};
  const parse=s=>{try{const d=JSON.parse(s);if(!d||d.v!==1)return null;refund(d);gone9(d);
    return{v:1,r:3,t:+d.t||0,lv:num(d.lv,1,LEVELS.length),st:LEVELS.map((_,i)=>Math.max(0,Math.min(3,Math.round((+(d.st&&d.st[i])||0)*100)/100))),eg:Array.from({length:LEVELS.length*2},(_,i)=>num(d.eg&&d.eg[i],0,1)),hats:Object.fromEntries(Object.entries(d.hats||{}).filter(([k,n])=>/^[a-z]{1,12}$/.test(k)&&n>0).slice(0,80).map(([k,n])=>[k,num(n,1,9999)])),boss:Array.isArray(d.boss)?d.boss.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,40):[],hf:Array.isArray(d.hf)?d.hf.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,80):[],coins:num(d.coins,0,1e7),up:{wall:num(d.up&&d.up.wall,0,3),gun:num(d.up&&d.up.gun,0,3)},tea:num(d.tea,0,1),tal:/^\d{4}-\d{1,2}-\d{1,2}$/.test(d.tal)?d.tal:'',seen:num(d.seen,1,LEVELS.length),team:d.team==null?3:num(d.team,0,3),top:d.top==null?3:num(d.top,1,3),lost:Object.fromEntries(Object.entries(d.lost||{}).filter(([k])=>/^\d{1,2}$/.test(k)).map(([k,n])=>[k,num(n,1,3)])),squad:(Array.isArray(d.squad)?d.squad:d.skin&&d.skin!='red'?[d.skin]:[]).filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,3),own:Array.isArray(d.own)?d.own.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,40):[]}}catch(e){return null}};
  let data=fresh();
  try{data=parse(localStorage.getItem(KEY))||data}catch(e){}
  return{
    get data(){return data},
    put(){data.t=Date.now();const s=JSON.stringify(data);try{localStorage.setItem(KEY,s)}catch(e){}try{cloud()?.setItem(KEY,s)}catch(e){}},
    reset(){data=fresh();this.put()},
    sync(done){try{cloud()?.getItem(KEY,(err,s)=>{const d=!err&&s&&parse(s);
      if(d&&d.t>data.t){data=d;try{localStorage.setItem(KEY,s)}catch(e){}done()}else if(data.t&&(!d||d.t<data.t))this.put()})}catch(e){}}
  };
})();
