package ma.soki.app;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

final class Lan {
    static final int PORT = 47851;

    private final Links links;
    private final int listen;
    private final int target;
    private final String id = UUID.randomUUID().toString().replace("-", "");
    private final Set<String> dialled = Collections.newSetFromMap(new ConcurrentHashMap<String, Boolean>());
    private ServerSocket server;
    private DatagramSocket radio;
    private volatile boolean running;

    Lan(Links links) {
        this(links, PORT, PORT);
    }

    Lan(Links links, int listen, int target) {
        this.links = links;
        this.listen = listen;
        this.target = target;
    }

    boolean start() {
        try {
            server = new ServerSocket(0);
            radio = new DatagramSocket(null);
            radio.setReuseAddress(true);
            radio.bind(new InetSocketAddress(listen));
            radio.setBroadcast(true);
            radio.setSoTimeout(1000);
        } catch (IOException e) {
            stop();
            return false;
        }
        running = true;
        new Thread(this::accept).start();
        new Thread(this::announce).start();
        return true;
    }

    void stop() {
        running = false;
        try {
            if (server != null) server.close();
        } catch (IOException ignored) {
        }
        if (radio != null) radio.close();
        dialled.clear();
    }

    private void accept() {
        while (running) {
            try {
                add(server.accept(), false, null);
            } catch (IOException e) {
                return;
            }
        }
    }

    private void add(Socket socket, boolean out, Runnable ended) throws IOException {
        socket.setTcpNoDelay(true);
        links.add(socket, socket.getInputStream(), socket.getOutputStream(), "lan", out, ended);
    }

    private void send(String kind, InetAddress to, int port) {
        try {
            byte[] bytes = (kind + " " + id + " " + server.getLocalPort()).getBytes("UTF-8");
            radio.send(new DatagramPacket(bytes, bytes.length, to, port));
        } catch (IOException ignored) {
        }
    }

    private List<InetAddress> targets() {
        List<InetAddress> list = new ArrayList<>();
        try {
            list.add(InetAddress.getByName("255.255.255.255"));
            for (NetworkInterface net : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!net.isUp() || net.isLoopback()) continue;
                for (InterfaceAddress address : net.getInterfaceAddresses()) {
                    if (address.getBroadcast() != null) list.add(address.getBroadcast());
                }
            }
        } catch (IOException ignored) {
        }
        return list;
    }

    private void announce() {
        long last = 0;
        byte[] buffer = new byte[128];
        while (running) {
            if (System.currentTimeMillis() - last > 3000) {
                last = System.currentTimeMillis();
                for (InetAddress address : targets()) send("SOKI1", address, target);
            }
            try {
                DatagramPacket packet = new DatagramPacket(buffer, buffer.length);
                radio.receive(packet);
                hear(new String(packet.getData(), 0, packet.getLength(), "UTF-8").split(" "), packet);
            } catch (SocketTimeoutException quiet) {
            } catch (IOException e) {
                return;
            }
        }
    }

    private void hear(String[] parts, DatagramPacket packet) {
        if (parts.length != 3 || !parts[0].startsWith("SOKI1") || parts[1].equals(id)) return;
        if (parts[0].equals("SOKI1")) send("SOKI1R", packet.getAddress(), packet.getPort());
        String peer = parts[1];
        if (id.compareTo(peer) > 0 || !dialled.add(peer)) return;
        InetAddress host = packet.getAddress();
        new Thread(() -> {
            Socket socket = new Socket();
            try {
                socket.connect(new InetSocketAddress(host, Integer.parseInt(parts[2])), 4000);
                add(socket, true, () -> dialled.remove(peer));
            } catch (Exception e) {
                Links.quiet(socket);
                dialled.remove(peer);
            }
        }).start();
    }
}
