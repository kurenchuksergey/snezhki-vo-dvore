/* Статистика игры: кто на каком уровне победил, слёг или бросил. Лежит рядом с ботом, в той же таблице, листы «Статистика» и «Сводка».
   Чужой сюда не напишет: вместо токена, который в открытой игре увидел бы каждый, приходит подпись Telegram, её проверяет player() в Code.gs.
   Имён здесь нет: вместо игрока короткий шифр, одинаковый для одного человека. */
const EVENTS = { open: 'зашёл', start: 'начал', win: 'победил', lose: 'слёг', friend: 'позвал друга', act: 'дошёл до акта', author: 'открыл поздравление', channel: 'пошёл в канал' };
const STAT = ['Когда', 'Игрок', 'Что', 'Уровень', 'Секунд', 'Отряд', 'Стенка', 'Снегомёт', 'Вернулся'];
const PER_HOUR = 200; // больше записей в час от одного игрока не берём

/** Зовёт игра. Ответа она не ждёт, поэтому на всё лишнее просто молчим. */
function stat(ask) {
  const user = Object.prototype.hasOwnProperty.call(EVENTS, ask.what) && player(ask.initData);
  if (!user) return false;
  const who = code(user.id), cache = CacheService.getScriptCache(), key = 's' + who + Math.floor(Date.now() / 3600000), times = Number(cache.get(key)) || 0;
  if (times >= PER_HOUR) return false;
  cache.put(key, String(times + 1), 3600);

  const s = statSheet(), whole = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0)), level = whole(ask.level, 12);
  const back = ask.what === 'open' && s.getRange('B:B').createTextFinder(who).matchEntireCell(true).findNext() ? 'да' : '';
  s.appendRow([new Date(), who, EVENTS[ask.what], level || '', whole(ask.sec, 3600) || '', /^[a-z,]{1,40}$/.test(ask.squad) ? ask.squad : '', whole(ask.wall, 3), whole(ask.gun, 3), back]);
  return true;
}

/** Шифр игрока: по нему видно, что это один и тот же человек, но не видно, кто. Буква впереди, чтобы таблица не приняла шифр за число. */
function code(id) {
  return 'и' + Utilities.computeHmacSha256Signature('stat' + id, prop('BOT_TOKEN')).slice(0, 5).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

/** Игрок попросил забыть: бои остаются в счёте, но больше ни с кем не связаны. */
function forgetStat(id) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Статистика');
  if (s) s.getRange('B:B').createTextFinder(code(id)).matchEntireCell(true).replaceAllWith('забыт');
}

function statSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName('Статистика') || summary();
}

/** Готовит оба листа. Запустить один раз руками; можно и снова: записи не тронет, «Сводку» соберёт заново. */
function summary() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName('Статистика');
  if (!s) {
    s = book.insertSheet('Статистика');
    s.appendRow(STAT);
    s.setFrozenRows(1);
    s.getRange('A:A').setNumberFormat('dd.mm.yyyy hh:mm');
  }
  const old = book.getSheetByName('Сводка'), v = book.insertSheet('Сводка ' + Date.now());
  if (old) book.deleteSheet(old);
  v.setName('Сводка');

  // точка с запятой между частями формулы: так её понимает таблица на любом языке
  const col = c => 'Статистика!' + c + ':' + c, what = e => col('C') + ';"' + e + '"';
  const levels = [['Уровень', 'Людей начало', 'Людей прошло', 'Боёв', 'Побед', 'Поражений', 'Бросили', 'Побед, %', 'Секунд на победу']];
  for (let n = 1; n <= 12; n++) {
    const r = n + 1, at = ';' + col('D') + ';A' + r, count = e => '=COUNTIFS(' + what(e) + at + ')', people = e => '=COUNTUNIQUEIFS(' + col('B') + ';' + what(e) + at + ')';
    levels.push([n, people(EVENTS.start), people(EVENTS.win), count(EVENTS.start), count(EVENTS.win), count(EVENTS.lose), '=MAX(0;D' + r + '-E' + r + '-F' + r + ')',
      '=IF(E' + r + '+F' + r + '=0;"";E' + r + '/(E' + r + '+F' + r + '))', '=IFERROR(ROUND(AVERAGEIFS(' + col('E') + ';' + what(EVENTS.win) + at + '));"")']);
  }
  v.getRange(1, 1, 13, 9).setValues(levels);
  v.getRange('H2:H13').setNumberFormat('0%');

  const days = [['День', 'Людей', 'Из них вернулись', 'Боёв', 'Позвали друга', 'Пошли в канал']];
  for (let n = 0; n < 14; n++) {
    const r = 17 + n, day = ';' + col('A') + ';">="&A' + r + ';' + col('A') + ';"<"&A' + r + '+1';
    days.push(['=TODAY()-' + n, '=COUNTUNIQUEIFS(' + col('B') + ';' + what(EVENTS.open) + day + ')', '=COUNTUNIQUEIFS(' + col('B') + ';' + what(EVENTS.open) + ';' + col('I') + ';"да"' + day + ')',
      '=COUNTIFS(' + what(EVENTS.start) + day + ')', '=COUNTIFS(' + what(EVENTS.friend) + day + ')', '=COUNTIFS(' + what(EVENTS.channel) + day + ')']);
  }
  v.getRange(16, 1, 15, 6).setValues(days);
  v.getRange('A17:A30').setNumberFormat('dd.mm');

  v.getRange(33, 1, 3, 2).setValues([['Всего людей', '=COUNTUNIQUEIFS(' + col('B') + ';' + what(EVENTS.open) + ')'],
    ['Дошли до акта', '=COUNTUNIQUEIFS(' + col('B') + ';' + what(EVENTS.act) + ')'], ['Открыли поздравление', '=COUNTUNIQUEIFS(' + col('B') + ';' + what(EVENTS.author) + ')']]);
  ['A1:I1', 'A16:F16', 'A33:A35'].forEach(a => v.getRange(a).setFontWeight('bold'));
  v.setColumnWidths(1, 9, 130);
  v.insertChart(v.newChart().asColumnChart().addRange(v.getRange('A1:C13')).setNumHeaders(1).setTitle('Сколько людей начали и прошли уровень').setPosition(1, 11, 0, 0).build());
  return s;
}
