/* ВРЕМЕННО, пока нет игроков: кнопки «Читы» и «Дед Мороз» в лобби. В тесте прогресс не сохраняется и статистика молчит.
   Убрать: удалить этот файл, строку с ним в index.html и правило 13.12 в SPEC.md. */
(()=>{
  const css=document.createElement('style');css.textContent="#cheat{position:fixed;right:0;top:44%;z-index:40;min-height:40px;padding:0 10px;border:0;border-radius:12px 0 0 12px;background:#241b4a;color:#fff;font:700 13px/1 Rubik,sans-serif;opacity:.85}#cheat.on{background:#c2182b}\n#cheats{position:fixed;inset:0;z-index:70;display:flex;overflow:auto;padding:14px;background:#241b4ab8;font-family:Rubik,sans-serif}\n#cheats .desk{margin:auto;width:100%;max-width:380px;padding:16px;border-radius:24px;background:#fff;color:#241b4a;display:grid;gap:10px}\n#cheats .line{display:grid;grid-template-columns:1fr 44px 96px 44px;align-items:center;text-align:center}#cheats .line b{text-align:left}\n#cheats button{border:0;border-radius:12px;background:#ece8fb;color:#241b4a;font:700 16px/1.15 Rubik,sans-serif;min-height:44px;box-shadow:none}#cheats button:disabled{opacity:.35}\n#cheats .who3{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#cheats .who3 button{padding:6px 2px;display:grid;justify-items:center;align-content:start;gap:3px;border:3px solid transparent}#cheats .who3 img{width:52px;height:52px;object-fit:contain}#cheats .who3 [aria-pressed=true]{border-color:#e0313c;background:#ffe9ec}\n#cheats .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#cheats .big.go{background:#e0313c;color:#fff;min-height:54px}#cheats p{margin:0;font-size:14px;text-align:center}\n#cheat{top:46%;min-height:44px}#dedtest{position:fixed;right:0;top:36%;z-index:40;min-height:48px;padding:0 14px;border:0;border-radius:12px 0 0 12px;background:#2f62d6;color:#fff;font:700 15px/1 Rubik,sans-serif}#dedtest[hidden]{display:none}#cheats .ded{background:#2f62d6;color:#fff}";document.head.append(css);
  const G=snowGame,{SK:SKINS,icon,travel,drop,startLevel}=G.api,$=id=>document.getElementById(id),S=()=>Save.data;
  const WALL=['Нет','Простая','Pro','Две Pro'],GUN=['Нет','1 снежок','2 снежка','3 снежка'];
  const set={level:1,wall:0,gun:0,squad:[],team:3}; // что выбрано на пульте
  let on=false;

  const button=document.createElement('button');button.id='cheat';button.textContent='Читы';button.onclick=()=>open();document.body.append(button);
  // Дед Мороз: двенадцатый двор, но вместо Гигаснеговика сразу он
  const usual={start:LEVELS[11].start,igloos:LEVELS[11].igloos},ded={start:{kid:2,moroz:1},igloos:[[-.55,.9,['kid','fast','kid']]]};
  const quick=document.createElement('button');quick.id='dedtest';quick.textContent='Дед Мороз';document.body.append(quick);
  quick.onclick=()=>{if(!on)Object.assign(set,{wall:2,gun:2,squad:['dragon','capy'],team:1});fight(true)};
  setInterval(()=>{quick.hidden=G.mode!='map'||!!$('cheats')||!$('store').hidden||!$('wiki').hidden},200);

  function open(){
    if($('cheats'))return;
    const paused=G.mode=='play';if(paused){G.mode='x';drop()}
    if(G.mode!='map')set.level=G.wave;
    if(!on){const d=S();Object.assign(set,{wall:d.up.wall,gun:d.up.gun,squad:d.squad.filter(k=>SKINS[k]),team:d.team})}
    const box=document.createElement('section');box.id='cheats';box.setAttribute('aria-label','Пульт для проверки');document.body.append(box);
    const close=()=>{box.remove();if(paused&&G.mode=='x')G.mode='play'};
    const row=(key,name,value,min,max)=>'<div class="line"><b>'+name+'</b><button data-k="'+key+'" data-d="-1"'+(set[key]<=min?' disabled':'')+' aria-label="'+name+': меньше">−</button><span>'+value+'</span><button data-k="'+key+'" data-d="1"'+(set[key]>=max?' disabled':'')+' aria-label="'+name+': больше">+</button></div>';
    const draw=()=>{
      const room=3-set.squad.length;if(room)set.team=Math.min(set.team,room); // герои занимают места обычных
      box.innerHTML='<div class="desk">'+row('level','Уровень',set.level,1,LEVELS.length)+row('wall','Стенка',WALL[set.wall],0,3)+row('gun','Снегомёт',GUN[set.gun],0,3)+row('team','Обычные бойцы',Math.min(set.team,room),1,room)+
        '<div class="who3">'+Object.keys(SKINS).filter(k=>k!='red').map(k=>'<button data-hero="'+k+'" aria-pressed="'+set.squad.includes(k)+'"><img src="'+icon('skin-'+k)+'" alt="'+SKINS[k].name+'"></button>').join('')+'</div>'+
        '<button class="big go">В бой</button><button class="big ded">Бой с Дедом Морозом</button><button class="big card">Поздравление</button><div class="two"><button class="big zero">Без прокачки</button><button class="big shut">Закрыть</button></div>'+(on?'<button class="big off">Закончить тест, вернуть мой прогресс</button>':'<p>В тесте прогресс не сохраняется, твой останется как был.</p>')+'</div>';
      for(const b of box.querySelectorAll('[data-k]'))b.onclick=()=>{set[b.dataset.k]+=+b.dataset.d;draw()};
      for(const b of box.querySelectorAll('[data-hero]'))b.onclick=()=>{const k=b.dataset.hero,i=set.squad.indexOf(k);if(i>=0)set.squad.splice(i,1);else set.squad=[...set.squad,k].slice(-3);draw()};
      box.querySelector('.zero').onclick=()=>{Object.assign(set,{wall:0,gun:0});draw()};
      box.querySelector('.shut').onclick=close;
      box.querySelector('.card').onclick=()=>{G.api.openAuthor();$('author').style.zIndex=80}; // открытка поверх пульта, закроешь её и вернёшься на пульт
      box.querySelector('.ded').onclick=()=>{box.remove();fight(true)};
      box.querySelector('.go').onclick=()=>{box.remove();fight()};
      if(on)box.querySelector('.off').onclick=()=>location.reload(); // настоящий прогресс лежит в памяти телефона нетронутым
    };
    draw();
  }

  function fight(moroz){
    if(moroz)set.level=12;Object.assign(LEVELS[11],moroz?ded:usual);
    if(!on){on=true;Save.put=()=>{};Stat.send=()=>{};button.classList.add('on');button.textContent='Читы'}
    const d=S();Object.assign(d,{lv:LEVELS.length,seen:LEVELS.length,coins:9999,team:set.team,squad:[...set.squad],own:Object.keys(SKINS).filter(k=>k!='red'),up:{wall:set.wall,gun:set.gun},wounds:{},tea:0});
    for(const id of['ov','store','wiki'])$(id).hidden=true;for(const id of['trek','talon','act'])$(id)?.remove();
    G.mode='x';travel(0,()=>startLevel(set.level));
  }
  window.snowCheat={open,fight,set,get on(){return on}}; // для проверок
})();
