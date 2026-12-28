"""Проверяет игру по SPEC.md. Нужен playwright: pip install playwright && playwright install chromium
Запуск из корня: python3 tests/rules.py"""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'

HELPERS = '''
const G = snowGame, A = G.api, d = () => Save.data;
const run = (s, stop = () => false) => { for (let i = 0; i < s * 60 && G.mode == 'play' && !stop(); i++) A.step(1 / 60) };
const start = (level, save = {}) => { Save.reset(); Object.assign(d(), save); A.startLevel(level) };
const kill = o => { for (const b of [1]) { o.inv = 0; o.hp = 1; A.hurt(o, { dmg: 1, x: o.x, y: o.y, z: 20 }) } };
const win = () => { G.foes.forEach(o => { o.hp = 0; o.down = .1 }); G.igloos.forEach(i => i.hp = 0); G.balls = []; run(60) };
const lose = () => { G.heroes.filter(h => h.hp > 0).forEach(kill); run(5) };
const team = () => A.roster().join();
'''
RULES = [
  ('3.1', 'новая игра с одного бойца', "start(1); return team() == 'red'"),
  ('3.2', 'погиб и победили: в следующем бою его нет', "start(2, {team: 3, top: 3}); kill(G.heroes[0]); win(); A.startLevel(3); return G.mode == 'play' && G.heroes.length == 2"),
  ('3.3', 'поражение: погибшие не вернулись', "start(2, {team: 3, top: 3}); lose(); return G.mode == 'over' && team() == 'red'"),
  ('3.3', 'повтор пройденного уровня: погибший не вернулся', "start(2, {team: 3, top: 3, lv: 5, st: [3, 3, 3, 3]}); kill(G.heroes[0]); win(); return team() == 'red,red'"),
  ('3.3', 'вышел на карту: погибший не вернулся', "start(2, {team: 3, top: 3}); kill(G.heroes[0]); A.openMap(); return team() == 'red,red'"),
  ('3.3', 'перезапуск: гибель уже в сохранении', "start(2, {team: 3, top: 3}); kill(G.heroes[0]); return JSON.parse(localStorage.snow_save).team == 2"),
  ('3.4', 'герой не теряется', "start(2, {team: 0, squad: ['queen'], own: ['queen']}); lose(); return team() == 'queen'"),
  ('3.4', 'герой остался, обычный погиб', "start(2, {team: 2, top: 3, squad: ['queen'], own: ['queen']}); lose(); return team() == 'queen' || team()"),
  ('3.5', 'совсем никого: один выходит бесплатно', "start(1); lose(); return team() == 'red'"),
  ('3.6', 'цены бойцов 15, 40, 150', "start(1); const p = [A.crewPrice()]; A.hire(); p.push(A.crewPrice()); A.hire(); kill(A.startLevel(1) || G.heroes[0]); p.push(A.crewPrice()); return p.join() == '40,150,15' || p.join()"),
  ('3.6', 'купленный после потерь боец появляется', "start(2, {team: 2, top: 2}); lose(); A.hire(); return team() == 'red,red'"),
  ('4.1', 'без покупок своих стенок нет ни на одном уровне', "return LEVELS.every((_, i) => { start(i + 1); return !G.walls.some(w => !w.team) })"),
  ('4.2', 'стенок ровно столько, сколько куплено', "const n = [1, 2, 3].map(w => { start(2, {up: {wall: w, gun: 0}}); return G.walls.filter(w => !w.team).map(w => w.col.join('')).join('+') }); return n.join() == '111,222,222+222' || n.join()"),
  ('4.4', 'два этажа спасают и при броске, один нет', "const f = w => { start(2, {up: {wall: w, gun: 0}}); const q = G.walls.find(w => !w.team), v = A.inv(q.x, q.y), h = G.heroes[0]; Object.assign(h, A.at(v.a, v.b - 20)); const calm = A.safe(h); h.charge = .5; return [calm, A.safe(h)] }; const r = [f(1), f(2)].join(); return r == 'true,false,true,true' || r"),
  ('5.1', 'снегомёта на первом уровне нет, на втором есть', "start(1, {up: {wall: 0, gun: 1}}); const a = G.gun; A.startLevel(2); return !a && !!G.gun"),
  ('7.2', 'проиграл: шапок нет', "start(2, {team: 1}); kill(G.foes[0]); const lay = G.loot.length; lose(); return lay > 0 && !Object.keys(d().hats).length"),
  ('7.2', 'победил: шапки твои', "start(2, {team: 1}); kill(G.foes[0]); win(); return G.mode == 'shop' && Object.keys(d().hats).length > 0"),
  ('8.1', 'после сбора шапок сразу окно', "start(1); win(); return G.mode == 'shop' && !document.getElementById('ov').hidden"),
  ('8.4', 'победа открывает следующий уровень', "start(1); win(); return d().lv == 2"),
  ('9.1', '12 уровней, на каждом один свой босс', "const b = LEVELS.map(l => [...Object.keys(l.start), ...(l.igloos || []).flatMap(i => i[2])].filter(k => A.CFG.types[k].boss)); return b.length == 12 && b.every(x => x.length == 1) && new Set(b.flat()).size == 12"),
  ('10.1', 'пасхалок по две, на последнем одна', "return LEVELS.every((l, i) => [l.npc, l.npc2].filter(Boolean).length == (i == 11 ? 1 : 2))"),
  ('10.5', 'пасхалки выше окна итогов и ниже кнопок', "return LEVELS.every((_, i) => { start(i + 1); win(); const top = document.getElementById('card').getBoundingClientRect().top; return G.npcs.every(n => { const o = A.host(n), y = (o.y - o.top * .5) * A.K(); return y > 58 && y < top }) })"),
  ('10.6', 'первая находка дарит шапку, и она остаётся при проигрыше', "start(1); A.egg(G.npcs[0]); lose(); return Object.keys(d().hats).length == 1"),
]
bad = 0
with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={'width': 360, 'height': 707})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url)
    for number, name, code in RULES:
        got = page.evaluate('() => {' + HELPERS + code + '}')
        bad += got is not True
        print('ок    ' if got is True else 'ОШИБКА', f'({number})', name, '' if got is True else f'→ {got}')
if errors: print('Ошибки страницы:', *errors, sep='\n  ')
sys.exit(bool(bad or errors))
