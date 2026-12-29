/* Бот «Новогодний расстрел» внутри Google-таблицы: отвечает на /start кнопкой «Играть» и записывает игрока в строку.
   Сервер не нужен: Telegram сам зовёт doPost по адресу веб-приложения.
   Токен лежит в свойствах скрипта (Настройки проекта → Свойства скрипта → BOT_TOKEN), в код его не вписывать. */
const ADDRESS = ''; // адрес веб-приложения после «Развернуть», кончается на /exec

const GAME = 'https://kurenchuksergey.github.io/snezhki-vo-dvore/';
const PHOTO = GAME + 'promo/oblozhka_640x360.png';
const HELLO = 'Талон на расстрел снежками выдан. Явка во двор обязательна, варежки свои.\n\nЗапомнил имя и ник, чтобы звать на новые расстрелы. Забыть всё: /stop';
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
  if (e.parameter.key && e.parameter.key === prop('KEY')) handle(JSON.parse(e.postData.contents));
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
    if (stop) forget(chat.id);
    else if (message) save(message.from, text.startsWith('/start') ? text.slice(6).trim() : null);
    else if (member.new_chat_member.status === 'kicked') mute(chat.id);
    seen.put(id, '1', 21600);
  } finally { lock.releaseLock(); }

  if (stop) call('sendMessage', { chat_id: chat.id, text: BYE });
  else if (message) invite(chat.id);
}

function invite(id) {
  const reply_markup = { inline_keyboard: [[{ text: 'Играть', web_app: { url: GAME } }]] };
  const sent = call('sendPhoto', { chat_id: id, photo: PHOTO, caption: HELLO, reply_markup });
  if (!sent.ok && sent.error_code === 400) call('sendMessage', { chat_id: id, text: HELLO, reply_markup }); // картинка не загрузилась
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
