package ma.soki.app;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;

final class Links {
    interface Listener {
        void open(String link, String via, boolean out);
        void line(String link, String line);
        void closed(String link);
    }

    private static final int MAX_LINKS = 16;
    private static final int MAX_LINE = 3000000;
    private static final String END = "";

    private final Map<String, Link> open = new ConcurrentHashMap<>();
    private final AtomicInteger next = new AtomicInteger();
    private final Listener listener;

    Links(Listener listener) {
        this.listener = listener;
    }

    private static final class Link {
        Closeable socket;
        Runnable ended;
        final LinkedBlockingQueue<String> out = new LinkedBlockingQueue<>();
    }

    boolean add(Closeable socket, InputStream in, OutputStream out, String via, boolean initiator, Runnable ended) {
        if (open.size() >= MAX_LINKS) {
            quiet(socket);
            if (ended != null) ended.run();
            return false;
        }
        String id = String.valueOf(next.incrementAndGet());
        Link link = new Link();
        link.socket = socket;
        link.ended = ended;
        open.put(id, link);
        listener.open(id, via, initiator);
        new Thread(() -> read(id, new BufferedInputStream(in))).start();
        new Thread(() -> write(id, link, out)).start();
        return true;
    }

    private void read(String id, InputStream in) {
        ByteArrayOutputStream line = new ByteArrayOutputStream();
        try {
            for (int b = in.read(); b >= 0 && line.size() < MAX_LINE; b = in.read()) {
                if (b != '\n') {
                    line.write(b);
                    continue;
                }
                listener.line(id, new String(line.toByteArray(), "UTF-8"));
                line.reset();
            }
        } catch (IOException ignored) {
        }
        close(id);
    }

    private void write(String id, Link link, OutputStream out) {
        try {
            for (String line = link.out.take(); line != END; line = link.out.take()) {
                out.write((line + "\n").getBytes("UTF-8"));
                out.flush();
            }
        } catch (Exception e) {
            close(id);
        }
    }

    void send(String id, String line) {
        Link link = open.get(id);
        if (link != null) link.out.add(line);
    }

    void close(String id) {
        Link link = open.remove(id);
        if (link == null) return;
        link.out.add(END);
        quiet(link.socket);
        if (link.ended != null) link.ended.run();
        listener.closed(id);
    }

    void closeAll() {
        for (String id : open.keySet()) close(id);
    }

    static void quiet(Closeable socket) {
        try {
            if (socket != null) socket.close();
        } catch (IOException ignored) {
        }
    }
}
