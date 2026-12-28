/* Уровни. Координаты поля: a = -1..1 вдоль линии команд, b = 0..1 вглубь вражеской половины.
   start : кто стоит на поле с начала боя (типы в CFG.types)
   walls : стенки врагов [a, b, силуэт]: '121' = три столбика высотой 1, 2 и 1 блок
   slots : места для твоих купленных стенок [a, отступ назад от передней линии]
   decal : рисунок на земле, igloos: [a, b, очередь на выход]. Все остальные враги выходят отсюда по одному
   ice, wind: особенность уровня. npc, npc2: пасхалки (см. NPC в game.js)
   hide: за чем они прячутся, по порядку: tree или любой предмет из props этого уровня
   props: что стоит вокруг поля [тип, сторона R/L/T, отступ, позиция, цвет] */
const THEMES={
  day:  {name:'День',  ground:'#fbf9ff',far:'#ece6fb',path:'#ddd6f5',edge:'#fff',line:'#e4ddf8',foot:'#d6cef2',sh:'#cdc4ef',ball:'#b3a8e2',mark:'#5533a3',ice:'#d3ebf8',tree:['#1d6b5f','#12504f'],wall:['#d88494','#a95c7f'],lit:.4},
  dusk: {name:'Закат', ground:'#fff1e8',far:'#ffdccb',path:'#fbd3c2',edge:'#fffaf5',line:'#f9dccd',foot:'#f0c5b6',sh:'#ecc0b8',ball:'#dba49f',mark:'#8a2f7a',ice:'#cfe3f2',tree:['#2f6a5c','#1f4b50'],wall:['#e98a6d','#b05a6a'],lit:.6},
  night:{name:'Ночь',  ground:'#7580c4',far:'#5f69ae',path:'#6670b6',edge:'#8f99d8',line:'#838dcf',foot:'#656eb2',sh:'#555e9f',ball:'#4c5492',mark:'#ffe27a',ice:'#8fb6e6',tree:['#1f5566','#143c50'],wall:['#6a4f8f','#4a3a72'],lit:.8},
  storm:{name:'Метель',ground:'#e3edf4',far:'#c9dae7',path:'#cbdbe8',edge:'#f7fbfe',line:'#cfdeea',foot:'#bccfde',sh:'#b3c8d9',ball:'#96b0c5',mark:'#5533a3',ice:'#bfe0f0',tree:['#5a8d93','#3f6f7d'],wall:['#b7899b','#86677f'],lit:.7}
};
const LEVELS=[
  {name:'Первый снег',theme:'day',start:{kid:1,bigfan:1},walls:[],slots:[[0,0],[.68,30]],decal:'trail',npc:'goose',npc2:'kolobok',hide:['tree','snowman'],props:[['snowman','L',92,-.62]]},
  {name:'Двор у дома',theme:'day',start:{kid:2},igloos:[[.05,.8,['kid','sucker']]],walls:[[-.55,0,'111'],[.55,.12,'2']],slots:[[-.56,0],[.56,0]],decal:'path',npc:'sweeper',npc2:'everest',hide:['car','house'],props:[['house','R',128,.5],['car','L',80,-.55,'#e0313c']]},
  {name:'Парад снеговиков',theme:'day',start:{kid:3,goose:1,penguin:1},walls:[[0,0,'1221'],[-.75,.6,'1'],[.75,.6,'1']],slots:[[0,0],[-.72,34]],decal:'rings',npc:'dab',npc2:'court',hide:['snowman','tree'],props:[['snowman','L',84,-.75],['snowman','R',64,.75],['snowman','R',72,.3],['snowman','R',108,.55]]},
  {name:'Каток',theme:'dusk',ice:1,start:{kid:3},igloos:[[-.1,.85,['puff','puff','six']]],walls:[[-.75,0,'12'],[.05,.35,'111'],[.78,.75,'2']],slots:[[-.6,0],[.55,30]],decal:'rink',npc:'skater',npc2:'phone',hide:['lamp','garage'],props:[['lamp','L',70,-.7],['lamp','R',60,.75],['garage','R',100,.35,'#4d86c4']]},
  {name:'За гаражами',theme:'dusk',start:{kid:2,big:1},igloos:[[.05,.7,['kid','puff','cat']]],walls:[[-.62,0,'121'],[.65,.2,'11']],slots:[[.6,0],[-.3,26]],decal:'tracks',npc:'grill',npc2:'schneine',hide:['garage','car'],props:[['garage','R',82,.8,'#d9553f'],['garage','R',82,.52,'#3f8f7a'],['garage','R',82,.24,'#d9a13f'],['car','L',84,-.6,'#4d86c4']]},
  {name:'Перекрёсток',theme:'dusk',start:{kid:3,fast:1},igloos:[[.05,.32,['fast','fast','kid','kolb']]],walls:[[-.82,.15,'2'],[.82,.15,'2'],[0,.75,'1111']],slots:[[-.68,0],[.68,0]],decal:'cross',npc:'owl',npc2:'shawarma',hide:['lamp','house'],props:[['house','R',138,.62],['car','R',58,.02,'#ffd23f'],['car','L',74,-.72,'#7a4fd0'],['lamp','L',66,-.4]]},
  {name:'Под фонарями',theme:'night',start:{kid:3,fan:1},igloos:[[-.45,.62,['fan','kid','fan','ham']]],walls:[[-.4,0,'221'],[.72,.1,'1'],[.25,.62,'122']],slots:[[.15,0],[-.7,32]],decal:'path',npc:'cat',npc2:'dembel',hide:['tree','house'],props:[['lamp','L',68,-.65],['lamp','R',52,.7],['lamp','R',54,.12],['house','R',160,.42]]},
  {name:'Детская площадка',theme:'night',start:{kid:3,goose:1},igloos:[[-.25,.85,['goose','fast','goose','krampus']]],walls:[[-.8,.5,'1'],[-.27,.1,'2'],[.27,.5,'1'],[.8,.1,'2']],slots:[[-.45,0],[.6,28]],decal:'yard',npc:'kids67',npc2:'skeleton',hide:['slide','lamp'],props:[['slide','R',90,.5],['slide','L',96,-.66],['lamp','R',56,.85]]},
  {name:'Замёрзший пруд',theme:'night',start:{capy:3,kid:2,yaga:1},walls:[[-.85,.3,'3'],[0,.72,'11111'],[.85,.3,'3']],slots:[[-.66,6],[.66,6]],decal:'pond',npc:'bath',npc2:'normal',hide:['snowman','tree'],props:[['snowman','L',88,-.68],['lamp','R',60,.55]]},
  {name:'Метель',theme:'storm',wind:1,start:{kid:3},igloos:[[-.45,.72,['kid','fast','mouse']]],walls:[[-.6,0,'123'],[.1,.3,'11'],[.7,.62,'321']],slots:[[-.1,0],[.7,34]],decal:'drifts',npc:'cook',npc2:'surfdog',hide:['garage','car'],props:[['car','L',112,-.58,'#8fa9bd'],['garage','R',92,.55,'#7d93a8']]},
  {name:'Лабиринт',theme:'storm',start:{kid:3},igloos:[[.1,.95,['fan','kid']],[.05,.02,['kid','fan','nut']]],walls:[[-.78,0,'21'],[.8,.05,'12'],[0,.45,'111'],[-.75,.7,'1']],slots:[[0,0],[.7,36]],decal:'rings',npc:'courier',npc2:'tiger',hide:['tower','snowman'],props:[['tower','R',74,.6],['snowman','L',92,-.62]]},
  {name:'Снежная крепость',theme:'storm',start:{kid:3},igloos:[[0,.95,['puff','big','koschei']]],walls:[[-.62,.08,'3113'],[.62,.08,'3113'],[0,.6,'222']],slots:[[-.56,0],[.56,0]],decal:'fort',npc:'ufo',hide:['tower'],props:[['tower','R',62,.95],['tower','R',62,.2],['tower','T',26,-.8],['tower','L',96,-.6]]}
];
