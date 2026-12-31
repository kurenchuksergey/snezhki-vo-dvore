/* Бот «Новогодний расстрел» внутри Google-таблицы: отвечает на /start кнопкой «Играть» и записывает игрока в строку.
   Сервер не нужен: Telegram сам зовёт doPost по адресу веб-приложения.
   Токен лежит в свойствах скрипта (Настройки проекта → Свойства скрипта → BOT_TOKEN), в код его не вписывать. */
const ADDRESS = ''; // адрес веб-приложения после «Развернуть», кончается на /exec

const GAME = 'https://kurenchuksergey.github.io/snezhki-vo-dvore/';
const PHOTO = GAME + 'promo/oblozhka_640x360.png';
const TALON = GAME + 'promo/talon.jpg';
const BOT = 'https://t.me/rasstrel_snezhkami_bot';
const HELLO = 'Талон на расстрел снежками выдан. Явка во двор обязательна, варежки свои.\n\nЗапомнил имя и ник, чтобы звать на новые расстрелы. Считаю бои: кто где победил и слёг. Забыть всё: /stop';
const BYE = 'Помилован. Всё про тебя забыл. Передумаешь: /start';

/** Запустить один раз руками после развёртывания: готовит таблицу и говорит Telegram, куда слать сообщения. */
function install() {
  if (!ADDRESS) throw new Error('Впиши ADDRESS: адрес веб-приложения');
  if (!prop('BOT_TOKEN')) throw new Error('Добавь BOT_TOKEN в свойства скрипта');
  if (!prop('KEY')) PropertiesService.getScriptProperties().setProperty('KEY', Utilities.getUuid());
  sheet();
  const done = call('setWebhook', { url: ADDRESS + '?key=' + prop('KEY'), allowed_updates: ['message', 'my_chat_member'], max_connections: 10 });
  console.log(done.ok ? 'Готово, напиши боту /start' : 'Telegram отказал: ' + done.description);
}

/** Как дела у связи с Telegram: последняя ошибка и сколько сообщений ждёт. Адрес не показываем, в нём ключ. */
function check() {
  const info = call('getWebhookInfo', {}).result || {};
  console.log(JSON.stringify({ подключён: !!info.url, ждут: info.pending_update_count, ошибка: info.last_error_message || 'нет' }));
}

function doPost(e) {
  if (e.parameter.stat) { stat(JSON.parse(e.postData.contents)); return HtmlService.createHtmlOutput('ok'); } // статистика из игры, см. Stats.gs
  if (e.parameter.talon) return ContentService.createTextOutput(JSON.stringify(talon(JSON.parse(e.postData.contents)))).setMimeType(ContentService.MimeType.JSON); // зовёт игра
  if (e.parameter.key && e.parameter.key === prop('KEY')) handle(JSON.parse(e.postData.contents)); // зовёт Telegram
  return HtmlService.createHtmlOutput('ok'); // именно Html: на текстовый ответ Google шлёт перенаправление, и Telegram повторяет запрос
}

function handle(update) {
  const message = update.message, member = update.my_chat_member, chat = (message || member || {}).chat;
  if (!chat || chat.type !== 'private') return;
  const text = (message && message.text) || '', stop = text.startsWith('/stop');

  const lock = LockService.getScriptLock(), seen = CacheService.getScriptCache(), id = 'u' + update.update_id;
  lock.waitLock(25000); // двое нажали Start одновременно: пишем по очереди
  try {
    if (seen.get(id)) return; // Telegram прислал то же самое второй раз
    if (stop) { forget(chat.id); forgetStat(chat.id); }
    else if (message) save(message.from, text.startsWith('/start') ? text.slice(6).trim() : null);
    else if (member.new_chat_member.status === 'kicked') mute(chat.id);
    seen.put(id, '1', 21600);
  } finally { lock.releaseLock(); }

  if (stop) call('sendMessage', { chat_id: chat.id, text: BYE });
  else if (message) invite(chat.id);
}

function invite(id) {
  // ссылка открывает главное мини-приложение бота на полный экран. Кнопка web_app режима окна не задаёт, и на компьютере окно узкое
  const reply_markup = { inline_keyboard: [[{ text: 'Играть', url: BOT + '?startapp&mode=fullscreen' }]] };
  const sent = call('sendPhoto', { chat_id: id, photo: PHOTO, caption: HELLO, reply_markup });
  if (!sent.ok && sent.error_code === 400) call('sendMessage', { chat_id: id, text: HELLO, reply_markup }); // картинка не загрузилась
}

/* ---------- «Расстрелять друга»: заготовка с картинкой. Бот её никому не шлёт: Telegram отдаёт её игроку, а тот сам выбирает чат ---------- */
function talon(ask) {
  const user = player(ask.initData), text = String(ask.text || '');
  if (!user || !text || text.length > 200 || /[@\/]|\w\.\w/.test(text)) return { ok: false }; // ссылок в тексте быть не может: рекламу от имени бота не рассылаем
  const cache = CacheService.getScriptCache(), key = 't' + user.id, times = Number(cache.get(key)) || 0;
  if (times >= 20) return { ok: false }; // не больше двадцати талонов за десять минут
  cache.put(key, String(times + 1), 600);
  const mark = /^[\w-]{1,32}$/.test(ask.mark) ? ask.mark : 'drug';
  const made = call('savePreparedInlineMessage', {
    user_id: user.id,
    result: {
      type: 'photo', id: 'talon', photo_url: TALON, thumbnail_url: TALON, photo_width: 960, photo_height: 960, caption: text,
      reply_markup: { inline_keyboard: [[{ text: 'Играть', url: BOT + '?start=' + mark }]] }
    },
    allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true
  });
  return made.ok ? { ok: true, id: made.result.id } : { ok: false };
}

/** Кто играет. Telegram подписывает эти данные токеном бота: подделать их нельзя, старше суток не берём. */
function player(initData) {
  const fields = {};
  String(initData || '').split('&').forEach(pair => { const i = pair.indexOf('='); fields[decodeURIComponent(pair.slice(0, i))] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' ')) });
  const hash = fields.hash; delete fields.hash;
  const bytes = s => Utilities.newBlob(s).getBytes(), sign = (value, key) => Utilities.computeHmacSha256Signature(value, key);
  const list = Object.keys(fields).sort().map(k => k + '=' + fields[k]).join('\n');
  const real = sign(bytes(list), sign(bytes(prop('BOT_TOKEN')), bytes('WebAppData'))).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
  if (!hash || hash !== real || Date.now() / 1000 - fields.auth_date > 86400) return null;
  const user = JSON.parse(fields.user || 'null');
  if (user) user.from = (/^[\w-]{1,32}$/.exec(fields.start_param || '') || [''])[0]; // метка из ссылки ?startapp=метка
  return user;
}

/* ---------- Таблица: строка на игрока. Всё это Telegram присылает сам вместе с сообщением ---------- */
const COLUMNS = ['Чат', 'Имя', 'Фамилия', 'Ник', 'Язык', 'Premium', 'Откуда', 'Первый визит', 'Последний визит', 'Сообщений', 'Писать'];

function sheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName('Игроки');
  if (!s) {
    s = book.insertSheet('Игроки');
    s.getRange('A:A').setNumberFormat('@'); // номер как текст, чтобы таблица его не округлила
    s.appendRow(COLUMNS);
    s.setFrozenRows(1);
  }
  return s;
}

function rowOf(s, id) {
  const found = s.getRange('A:A').createTextFinder(String(id)).matchEntireCell(true).findNext();
  return found ? found.getRow() : 0;
}

/** from: метка из ссылки t.me/бот?start=метка, по ней видно, откуда пришёл игрок. Запоминаем первую. null: просто сообщение, нового игрока не заводим */
function save(user, from) {
  const s = sheet(), row = rowOf(s, user.id), now = new Date(), old = row ? s.getRange(row, 1, 1, COLUMNS.length).getValues()[0] : [];
  if (!row && from === null) return;
  const line = [String(user.id), plain(user.first_name), plain(user.last_name), plain(user.username && '@' + user.username), plain(user.language_code), user.is_premium ? 'да' : 'нет',
    plain(old[6] || from), old[7] || now, now, (Number(old[9]) || 0) + 1, 'да'];
  if (row) s.getRange(row, 1, 1, line.length).setValues([line]); else s.appendRow(line);
  SpreadsheetApp.flush(); // дождаться записи, прежде чем отвечать
}

/** Игрок заблокировал бота: строка остаётся, но писать ему нельзя. */
function mute(id) { const s = sheet(), row = rowOf(s, id); if (row) s.getRange(row, COLUMNS.length).setValue('нет') }

/** Игрок попросил забыть: удаляем строку целиком. */
function forget(id) { const s = sheet(), row = rowOf(s, id); if (row) s.deleteRow(row) }

// имя вида «=ФОРМУЛА()» таблица бы выполнила, поэтому такое записываем как текст
function plain(v) { v = String(v || '').replace(/^'/, ''); return /^[=+\-@]/.test(v) ? "'" + v : v }

/* ---------- Telegram ---------- */
function prop(name) { return PropertiesService.getScriptProperties().getProperty(name); }

function call(method, body) {
  const answer = UrlFetchApp.fetch('https://api.telegram.org/bot' + prop('BOT_TOKEN') + '/' + method,
    { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
  const json = JSON.parse(answer.getContentText());
  if (!json.ok) console.warn(method + ': ' + json.description);
  return json;
}
