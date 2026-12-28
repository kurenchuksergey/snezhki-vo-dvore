import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;
import java.util.HexFormat;
import java.util.regex.*;

/**
 * Запускать из корня перед каждым коммитом: java tools/Sheet.java
 * 1. Дописывает к файлам игры в index.html версию (?v=...), чтобы Telegram не держал старые из кэша.
 * 2. Собирает characters.html: разметка игры нужна game.js, поэтому берём её из index.html.
 */
class Sheet {
  static final Pattern FILE_LINK = Pattern.compile("((?:src|href)=\")([a-z]+\\.(?:js|css))(?:\\?v=\\w+)?\"");
  static final Pattern GAME_MARKUP = Pattern.compile("<body>(.*?)<script", Pattern.DOTALL);

  public static void main(String[] args) throws IOException {
    Path index = Path.of("index.html");
    String page = FILE_LINK.matcher(Files.readString(index))
        .replaceAll(m -> Matcher.quoteReplacement(m.group(1) + m.group(2) + "?v=" + version(Path.of(m.group(2))) + "\""));
    Files.writeString(index, page);

    Matcher markup = GAME_MARKUP.matcher(page);
    if (!markup.find()) throw new IllegalStateException("В index.html не нашлась разметка игры");
    String sheet = Files.readString(Path.of("tools/sheet.html")).replace("<!--GAME-->", markup.group(1));
    Files.writeString(Path.of("characters.html"), sheet, StandardCharsets.UTF_8);
  }

  /** Первые 8 знаков MD5: меняется файл, меняется и версия. */
  static String version(Path file) {
    try {
      byte[] hash = MessageDigest.getInstance("MD5").digest(Files.readAllBytes(file));
      return HexFormat.of().formatHex(hash).substring(0, 8);
    } catch (IOException | NoSuchAlgorithmException e) {
      throw new IllegalStateException("Не смог посчитать версию: " + file, e);
    }
  }
}
