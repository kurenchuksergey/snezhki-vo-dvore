/* ВРЕМЕННО: пульт автора, чтобы пробовать героев, стенки, снегомёт и уровни.
   Включить: пять быстрых нажатий на самый верх лобби, между талоном и монетами или ?test в адресе. Настоящий прогресс не трогаем: в тесте ничего не сохраняется.
   Убрать совсем: удалить этот файл, строку с ним в index.html и правило 13.11 в SPEC.md. */
(()=>{
  const G=snowGame,{SK:SKINS,icon,travel,drop,startLevel}=G.api,$=id=>document.getElementById(id),S=()=>Save.data;
  const store={get(k){try{return localStorage.getItem(k)}catch(e){}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  const WALL=['Нет','Простая','Pro','Две Pro'],GUN=['Нет','1 снежок','2 снежка','3 снежка'];
  const set={level:1,wall:0,gun:0,squad:[],team:3}; // что выбрано на пульте
  let on=false,taps=0,last=0;

  const button=document.createElement('button');button.id='cheat';button.textContent='Тест';button.hidden=true;button.onclick=()=>open();document.body.append(button);
  const show=()=>{button.hidden=false;store.set('snow_test','1')};
  if(store.get('snow_test')||/[?&]test\b/.test(location.search))show();
  document.querySelector('#map header').addEventListener('click',e=>{if(e.target.closest('button'))return;const now=Date.now();taps=now-last<600?taps+1:1;last=now;if(taps==5)show()});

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
        '<button class="big go">В бой</button><button class="big card">Поздравление</button><div class="two"><button class="big zero">Без прокачки</button><button class="big shut">Закрыть</button></div>'+(on?'<button class="big off">Закончить тест, вернуть мой прогресс</button>':'<p>В тесте прогресс не сохраняется, твой останется как был.</p>')+'</div>';
      for(const b of box.querySelectorAll('[data-k]'))b.onclick=()=>{set[b.dataset.k]+=+b.dataset.d;draw()};
      for(const b of box.querySelectorAll('[data-hero]'))b.onclick=()=>{const k=b.dataset.hero,i=set.squad.indexOf(k);if(i>=0)set.squad.splice(i,1);else set.squad=[...set.squad,k].slice(-3);draw()};
      box.querySelector('.zero').onclick=()=>{Object.assign(set,{wall:0,gun:0});draw()};
      box.querySelector('.shut').onclick=close;
      box.querySelector('.card').onclick=()=>{G.api.openAuthor();$('author').style.zIndex=80}; // открытка поверх пульта, закроешь её и вернёшься на пульт
      box.querySelector('.go').onclick=()=>{box.remove();fight()};
      if(on)box.querySelector('.off').onclick=()=>location.reload(); // настоящий прогресс лежит в памяти телефона нетронутым
    };
    draw();
  }

  function fight(){
    if(!on){on=true;Save.put=()=>{};button.classList.add('on');button.textContent='Тест идёт'}
    const d=S();Object.assign(d,{lv:LEVELS.length,seen:LEVELS.length,coins:9999,team:set.team,squad:[...set.squad],own:Object.keys(SKINS).filter(k=>k!='red'),up:{wall:set.wall,gun:set.gun},wounds:{},tea:0});
    for(const id of['ov','store','wiki'])$(id).hidden=true;for(const id of['trek','talon','act'])$(id)?.remove();
    G.mode='x';travel(0,()=>startLevel(set.level));
  }
  window.snowCheat={open,fight,set,get on(){return on}}; // для проверок
})();
