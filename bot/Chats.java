import java.io.IOException;

/** Кому можно писать. Храним только номер чата, дату и «писать или нет»: ни имён, ни переписки. */
interface Chats {
    /** Игрок нажал Start. Вернулся без ошибки: номер точно записан. */
    void add(long id) throws IOException;

    /** Игрок написал /stop или заблокировал бота: больше ему не пишем. */
    void mute(long id) throws IOException;

    long active() throws IOException;
}
