/* Статистика: что случилось в игре, уходит строкой в таблицу автора (bot/Stats.gs). Имён нет.
   Отправил и забыл: ответа не ждём, повторов нет. Google молчит, нет сети, удалили этот файл: игра ничего не заметит.
   Подпись Telegram (initData) работает вместо токена: без неё скрипт запись не возьмёт. */
const Stat={
  send(what,more={}){
    try{
      const tg=window.Telegram?.WebApp;if(!tg?.initData||!INVITE.script)return; // в обычном браузере подписи нет, и отправлять нечего
      navigator.sendBeacon?.(INVITE.script+'?stat=1',JSON.stringify({initData:tg.initData,what,...more}));
    }catch(e){}
  }
};
