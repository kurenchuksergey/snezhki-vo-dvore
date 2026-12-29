/* Прогресс: localStorage + облако Telegram (CloudStorage, работает из самого мини-приложения без токенов).
   Побеждает более свежая запись, поэтому прогресс переезжает между устройствами. */
const Save=(()=>{
  const KEY='snow_save',tg=window.Telegram&&Telegram.WebApp;
  const cloud=()=>{try{return tg&&tg.initData&&tg.isVersionAtLeast('6.9')?tg.CloudStorage:null}catch(e){return null}};
  const fresh=()=>({v:2,t:0,lv:1,st:[],eg:[],hats:{},hf:[],boss:[],coins:0,up:{wall:0,gun:0},tea:0,tal:'',team:1,wounds:{},seen:1,squad:[],own:[],n:{}}); // n: счётчики для «Акта о расстреле»
  const num=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
  const parse=s=>{try{const d=JSON.parse(s);if(!d||d.v!==2)return null;
    return{v:2,t:+d.t||0,lv:num(d.lv,1,LEVELS.length),st:LEVELS.map((_,i)=>{const v=+(d.st&&d.st[i])||0;return v>0?num(Math.ceil(v),1,7)|1:0}),eg:Array.from({length:LEVELS.length*2},(_,i)=>num(d.eg&&d.eg[i],0,1)),hats:Object.fromEntries(Object.entries(d.hats||{}).filter(([k,n])=>/^[a-z]{1,12}$/.test(k)&&n>0).slice(0,80).map(([k,n])=>[k,num(n,1,9999)])),boss:Array.isArray(d.boss)?d.boss.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,40):[],hf:Array.isArray(d.hf)?d.hf.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,80):[],coins:num(d.coins,0,1e7),up:{wall:num(d.up&&d.up.wall,0,3),gun:num(d.up&&d.up.gun,0,3)},tea:num(d.tea,0,1),tal:/^\d{4}-\d{1,2}-\d{1,2}$/.test(d.tal)?d.tal:'',seen:num(d.seen,1,LEVELS.length),team:num(d.team,1,3),wounds:Object.fromEntries(Object.entries(d.wounds||{}).filter(([k,n])=>/^[a-z]{1,12}[0-2]?$/.test(k)&&n>0).map(([k,n])=>[k,num(n,1,4)])),squad:(Array.isArray(d.squad)?d.squad:d.skin&&d.skin!='red'?[d.skin]:[]).filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,3),own:Array.isArray(d.own)?d.own.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,40):[],n:Object.fromEntries(Object.entries(d.n||{}).filter(([k,n])=>/^[a-z]{1,12}$/.test(k)&&n>0).slice(0,60).map(([k,n])=>[k,num(n,1,1e9)]))}}catch(e){return null}};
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
