import java.io.IOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Чаты в текстовом файле, строка на чат: id;когда пришёл;on или off. Для своей машины, где диск не пропадает. */
final class FileChats implements Chats {
    record Chat(long id, LocalDate since, boolean on) { }

    private final Path file;
    private final Map<Long, Chat> chats = new LinkedHashMap<>();

    FileChats(Path file) throws IOException {
        this.file = file.toAbsolutePath();
        Files.createDirectories(this.file.getParent());
        if (!Files.exists(this.file)) return;
        for (String line : Files.readAllLines(this.file)) {
            if (line.isBlank()) continue;
            String[] part = line.split(";");
            Chat chat = new Chat(Long.parseLong(part[0]), LocalDate.parse(part[1]), part[2].equals("on"));
            chats.put(chat.id(), chat);
        }
    }

    @Override public void add(long id) throws IOException { put(id, true); }

    @Override public void mute(long id) throws IOException { if (chats.containsKey(id)) put(id, false); }

    @Override public long active() { return chats.values().stream().filter(Chat::on).count(); }

    private void put(long id, boolean on) throws IOException {
        Chat old = chats.get(id);
        if (old != null && old.on() == on) return;
        chats.put(id, new Chat(id, old == null ? LocalDate.now() : old.since(), on));
        try { save(); } catch (IOException e) { // не записалось: забываем, чтобы повтор записал заново
            if (old == null) chats.remove(id); else chats.put(id, old);
            throw e;
        }
    }

    // сначала рядом, потом подмена: если выдернуть питание, старый файл останется целым
    private void save() throws IOException {
        List<String> lines = chats.values().stream().map(c -> c.id() + ";" + c.since() + ";" + (c.on() ? "on" : "off")).toList();
        Path fresh = file.resolveSibling(file.getFileName() + ".tmp");
        Files.write(fresh, lines);
        try {
            Files.move(fresh, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } catch (AtomicMoveNotSupportedException e) {
            Files.move(fresh, file, StandardCopyOption.REPLACE_EXISTING);
        }
    }
}
