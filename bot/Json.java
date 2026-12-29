import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Маленький разбор JSON, чтобы бот обходился без библиотек. Объект: Map, массив: List, число: Long или Double. */
final class Json {
    private final String text;
    private int at;

    private Json(String text) { this.text = text; }

    static Object parse(String text) {
        Json json = new Json(text);
        Object value = json.value();
        json.skip();
        if (json.at != text.length()) throw json.error();
        return value;
    }

    /** Достаёт вложенное значение: get(update, "message", "chat", "id"). Нет такого пути: null. */
    static Object get(Object from, String... path) {
        for (String key : path) from = from instanceof Map<?, ?> map ? map.get(key) : null;
        return from;
    }

    static String quote(String s) {
        StringBuilder out = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') out.append('\\').append(c);
            else if (c < ' ') out.append(String.format("\\u%04x", (int) c));
            else out.append(c);
        }
        return out.append('"').toString();
    }

    private Object value() {
        skip();
        char c = peek();
        if (c == '{') return object();
        if (c == '[') return array();
        if (c == '"') return string();
        int from = at;
        while (at < text.length() && ",]} \n\r\t".indexOf(text.charAt(at)) < 0) at++;
        String word = text.substring(from, at);
        switch (word) {
            case "true": return true;
            case "false": return false;
            case "null": return null;
            default:
                try {
                    if (word.matches("-?\\d+")) return Long.parseLong(word);
                    return Double.parseDouble(word);
                } catch (NumberFormatException e) { throw error(); }
        }
    }

    private Map<String, Object> object() {
        Map<String, Object> map = new LinkedHashMap<>();
        at++;
        skip();
        if (peek() == '}') { at++; return map; }
        while (true) {
            skip();
            String key = string();
            skip();
            expect(':');
            map.put(key, value());
            skip();
            if (peek() == '}') { at++; return map; }
            expect(',');
        }
    }

    private List<Object> array() {
        List<Object> list = new ArrayList<>();
        at++;
        skip();
        if (peek() == ']') { at++; return list; }
        while (true) {
            list.add(value());
            skip();
            if (peek() == ']') { at++; return list; }
            expect(',');
        }
    }

    private String string() {
        expect('"');
        StringBuilder out = new StringBuilder();
        while (peek() != '"') {
            char c = text.charAt(at++);
            if (c != '\\') { out.append(c); continue; }
            char e = peek();
            at++;
            switch (e) {
                case 'n': out.append('\n'); break;
                case 't': out.append('\t'); break;
                case 'r': out.append('\r'); break;
                case 'b': out.append('\b'); break;
                case 'f': out.append('\f'); break;
                case 'u':
                    if (at + 4 > text.length()) throw error();
                    out.append((char) Integer.parseInt(text.substring(at, at + 4), 16));
                    at += 4;
                    break;
                default: out.append(e);
            }
        }
        at++;
        return out.toString();
    }

    private void skip() { while (at < text.length() && Character.isWhitespace(text.charAt(at))) at++; }
    private char peek() { if (at >= text.length()) throw error(); return text.charAt(at); }
    private void expect(char c) { if (peek() != c) throw error(); at++; }
    private IllegalArgumentException error() { return new IllegalArgumentException("Плохой JSON, символ " + at); }
}
