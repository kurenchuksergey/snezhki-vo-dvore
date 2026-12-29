import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

/**
 * Бот игры «Новогодний расстрел»: отвечает на /start кнопкой «Играть» и запоминает чат.
 * Сам опрашивает Telegram, поэтому белый адрес, домен и открытые порты не нужны.
 *
 * Настройки приходят из окружения. BOT_TOKEN обязателен. DATABASE_URL: хранить чаты в Postgres, без него они лежат в файле CHATS_FILE.
 * GAME_URL и PHOTO_URL по желанию.
 */
public final class Bot {
    private static final String GAME = env("GAME_URL", "https://kurenchuksergey.github.io/snezhki-vo-dvore/");
    private static final String PHOTO = env("PHOTO_URL", GAME + "promo/oblozhka_640x360.png");
    private static final String HELLO = "Талон на расстрел снежками выдан. Явка во двор обязательна, варежки свои.\n\n/stop, если больше не писать";
    private static final String BYE = "Помилован. Больше не пишу. Передумаешь: /start";
    private static final String BUTTON = "{\"inline_keyboard\":[[{\"text\":\"Играть\",\"web_app\":{\"url\":" + Json.quote(GAME) + "}}]]}";

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final String api;
    private final Chats chats;

    private Bot(String token, Chats chats) {
        this.api = env("TELEGRAM_API", "https://api.telegram.org") + "/bot" + token + "/";
        this.chats = chats;
    }

    public static void main(String[] args) throws Exception {
        String token = env("BOT_TOKEN", "").strip();
        if (token.isEmpty()) {
            System.err.println("Нет BOT_TOKEN. Положи токен от BotFather в файл .env");
            System.exit(1);
        }
        String base = env("DATABASE_URL", "");
        System.out.println(base.isEmpty() ? "Чаты храню в файле" : "Чаты храню в Postgres");
        new Bot(token, base.isEmpty() ? new FileChats(Path.of(env("CHATS_FILE", "data/chats.txt"))) : new BaseChats(base)).run();
    }

    private void run() throws IOException, InterruptedException {
        System.out.println("Бот запущен, чатов: " + chats.active());
        long next = 0;
        while (true) {
            try {
                Object result = call("getUpdates", "{\"timeout\":50,\"offset\":" + next + ",\"allowed_updates\":[\"message\",\"my_chat_member\"]}");
                for (Object update : (List<?>) result) {
                    // Обычный сбой (сеть, база) вылетает отсюда, next не сдвигается, и Telegram пришлёт это же сообщение ещё раз: чат не потеряется.
                    // А если отказал сам Telegram или сообщение непонятное, повторять нет смысла
                    try { handle(update); }
                    catch (Refused e) { System.err.println("Не ответил: " + e.getMessage()); }
                    catch (RuntimeException e) { System.err.println("Не понял сообщение: " + e.getClass().getSimpleName()); }
                    next = (Long) Json.get(update, "update_id") + 1;
                }
            } catch (Refused e) {
                System.err.println("Telegram отказал: " + e.getMessage());
                Thread.sleep(Math.max(5, e.wait) * 1000L);
            } catch (IOException | RuntimeException e) {
                System.err.println("Сбой, повторю через 5 секунд: " + e.getClass().getSimpleName()); // без текста: в нём может быть адрес с токеном
                Thread.sleep(5000);
            }
        }
    }

    private void handle(Object update) throws IOException, InterruptedException {
        Object message = Json.get(update, "message"), member = Json.get(update, "my_chat_member");
        Object chat = Json.get(message != null ? message : member, "chat");
        if (!"private".equals(Json.get(chat, "type"))) return;
        long id = (Long) Json.get(chat, "id");

        if (message == null) { // заблокировал бота; вернётся сам через Start
            if ("kicked".equals(Json.get(member, "new_chat_member", "status"))) chats.mute(id);
            return;
        }
        String text = Json.get(message, "text") instanceof String s ? s : "";
        if (text.startsWith("/stop")) {
            chats.mute(id);
            call("sendMessage", "{\"chat_id\":" + id + ",\"text\":" + Json.quote(BYE) + "}");
            return;
        }
        if (text.startsWith("/start")) chats.add(id);
        invite(id);
    }

    private void invite(long id) throws IOException, InterruptedException {
        String tail = ",\"reply_markup\":" + BUTTON + "}";
        try {
            call("sendPhoto", "{\"chat_id\":" + id + ",\"photo\":" + Json.quote(PHOTO) + ",\"caption\":" + Json.quote(HELLO) + tail);
        } catch (Refused e) {
            if (e.code == 403) chats.mute(id); // успел заблокировать
            if (e.code != 400) throw e; // картинка не загрузилась: хватит и текста
            call("sendMessage", "{\"chat_id\":" + id + ",\"text\":" + Json.quote(HELLO) + tail);
        }
    }

    private Object call(String method, String body) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(URI.create(api + method)).timeout(Duration.ofSeconds(70))
            .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString(body)).build();
        Object answer = Json.parse(http.send(request, HttpResponse.BodyHandlers.ofString()).body());
        if (Boolean.TRUE.equals(Json.get(answer, "ok"))) return Json.get(answer, "result");
        long code = Json.get(answer, "error_code") instanceof Long c ? c : 0, wait = Json.get(answer, "parameters", "retry_after") instanceof Long w ? w : 0;
        throw new Refused(code, wait, method + " " + code + " " + Json.get(answer, "description"));
    }

    private static String env(String name, String other) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? other : value;
    }

    /** Telegram ответил отказом: code как в HTTP, wait: сколько секунд просит подождать. */
    private static final class Refused extends IOException {
        private static final long serialVersionUID = 1;
        final long code, wait;
        Refused(long code, long wait, String text) { super(text); this.code = code; this.wait = wait; }
    }
}
