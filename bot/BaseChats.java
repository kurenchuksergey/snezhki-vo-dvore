import java.io.IOException;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Properties;

/** Чаты в Postgres. Для облака, где диск контейнера стирается при каждом перезапуске. */
final class BaseChats implements Chats {
    private final String url;
    private final Properties login = new Properties();

    /** address как его дают облака: postgresql://user:password@host:port/base?sslmode=require */
    BaseChats(String address) throws IOException {
        URI uri = URI.create(address);
        String[] user = uri.getRawUserInfo().split(":", 2);
        login.setProperty("user", decode(user[0]));
        if (user.length > 1) login.setProperty("password", decode(user[1]));
        login.setProperty("connectTimeout", "10");
        login.setProperty("socketTimeout", "20");
        url = "jdbc:postgresql://" + uri.getHost() + ":" + (uri.getPort() < 0 ? 5432 : uri.getPort()) + uri.getRawPath() + (uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery());
        run("CREATE TABLE IF NOT EXISTS chats (id bigint PRIMARY KEY, since date NOT NULL DEFAULT current_date, active boolean NOT NULL DEFAULT true)", null);
    }

    @Override public void add(long id) throws IOException { run("INSERT INTO chats (id) VALUES (?) ON CONFLICT (id) DO UPDATE SET active = true", id); }

    @Override public void mute(long id) throws IOException { run("UPDATE chats SET active = false WHERE id = ?", id); }

    @Override public long active() throws IOException {
        try (Connection base = open(); PreparedStatement ask = base.prepareStatement("SELECT count(*) FROM chats WHERE active"); ResultSet row = ask.executeQuery()) {
            row.next();
            return row.getLong(1);
        } catch (SQLException e) { throw failed(e); }
    }

    // пишем редко, поэтому соединение каждый раз новое: перезапуск базы боту не мешает
    private Connection open() throws SQLException { return DriverManager.getConnection(url, login); }

    private void run(String sql, Long id) throws IOException {
        try (Connection base = open(); PreparedStatement command = base.prepareStatement(sql)) {
            if (id != null) command.setLong(1, id);
            command.executeUpdate();
        } catch (SQLException e) { throw failed(e); }
    }

    // текст ошибки не показываем: в нём может быть адрес базы
    private static IOException failed(SQLException e) { return new IOException("база не ответила, код " + e.getSQLState()); }
    private static String decode(String s) { return URLDecoder.decode(s.replace("+", "%2B"), StandardCharsets.UTF_8); }
}
