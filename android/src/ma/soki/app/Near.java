package ma.soki.app;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.pm.PackageManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONException;
import org.json.JSONObject;

final class Near implements Links.Listener {
    private static final UUID SERVICE = UUID.fromString("6f0c1e52-6a1b-4f0e-9d3a-2f6b51c0a5e1");
    private static final String LOCAL_NETWORK = "android.permission.ACCESS_LOCAL_NETWORK";

    private interface Fill {
        void into(JSONObject event);
    }

    interface Output {
        void event(String json);
    }

    private final Context context;
    private final Output output;
    private final Links links = new Links(this);
    private final Map<String, Long> busy = new ConcurrentHashMap<>();
    private final Map<String, String> addresses = new ConcurrentHashMap<>();
    private String pending;
    private Lan lan;
    private WifiManager.MulticastLock lock;
    private BluetoothServerSocket server;
    private Thread dialler;
    private volatile boolean running;
    private boolean lanUp;

    Near(Context context, Output output) {
        this.context = context.getApplicationContext();
        this.output = output;
    }

    static String[] permissions() {
        if (Build.VERSION.SDK_INT >= 37) return new String[] {Manifest.permission.BLUETOOTH_CONNECT, LOCAL_NETWORK};
        if (Build.VERSION.SDK_INT >= 31) return new String[] {Manifest.permission.BLUETOOTH_CONNECT};
        return new String[0];
    }

    boolean running() {
        return running;
    }

    synchronized void start() {
        stop();
        running = true;
        WifiManager wifi = (WifiManager) context.getSystemService(Context.WIFI_SERVICE);
        if (wifi != null) {
            lock = wifi.createMulticastLock("soki");
            lock.acquire();
        }
        lan = new Lan(links);
        lanUp = lan.start();
        report(bluetooth());
    }

    synchronized void stop() {
        running = false;
        if (lan != null) lan.stop();
        lan = null;
        if (lock != null && lock.isHeld()) lock.release();
        lock = null;
        Links.quiet(server);
        server = null;
        if (dialler != null) dialler.interrupt();
        dialler = null;
        links.closeAll();
        busy.clear();
        addresses.clear();
    }

    private boolean granted() {
        return Build.VERSION.SDK_INT < 31 || context.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED;
    }

    private String bluetooth() {
        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null) return "none";
        if (!granted()) return "denied";
        if (!adapter.isEnabled()) return "off";
        try {
            server = adapter.listenUsingRfcommWithServiceRecord("Soki", SERVICE);
        } catch (IOException | SecurityException e) {
            return "off";
        }
        BluetoothServerSocket listening = server;
        new Thread(() -> {
            while (running) {
                try {
                    add(listening.accept(), false);
                } catch (IOException | SecurityException e) {
                    return;
                }
            }
        }).start();
        dialler = new Thread(() -> dial(adapter));
        dialler.start();
        return "on";
    }

    private void dial(BluetoothAdapter adapter) {
        while (running) {
            try {
                for (BluetoothDevice device : adapter.getBondedDevices()) {
                    String address = device.getAddress();
                    Long until = busy.get(address);
                    if (!running || (until != null && until > System.currentTimeMillis())) continue;
                    BluetoothSocket socket = null;
                    try {
                        socket = device.createRfcommSocketToServiceRecord(SERVICE);
                        socket.connect();
                        add(socket, true);
                    } catch (IOException e) {
                        Links.quiet(socket);
                    }
                }
                Thread.sleep(20000);
            } catch (InterruptedException | SecurityException e) {
                return;
            }
        }
    }

    private void add(BluetoothSocket socket, boolean out) throws IOException {
        String address = socket.getRemoteDevice().getAddress();
        busy.put(address, Long.MAX_VALUE);
        synchronized (addresses) {
            pending = address;
            links.add(socket, socket.getInputStream(), socket.getOutputStream(), "bt", out, () -> {
                Long until = busy.get(address);
                if (until != null && until == Long.MAX_VALUE) busy.remove(address);
            });
            pending = null;
        }
    }

    void send(String link, String line) {
        links.send(link, line);
    }

    void close(String link) {
        String address = addresses.get(link);
        if (address != null) busy.put(address, System.currentTimeMillis() + 60000);
        links.close(link);
    }

    private void emit(Fill fill) {
        try {
            JSONObject event = new JSONObject();
            fill.into(event);
            output.event(event.toString());
        } catch (RuntimeException ignored) {
        }
    }

    private static void put(JSONObject event, String key, Object value) {
        try {
            event.put(key, value);
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private void report(String bt) {
        emit(e -> {
            put(e, "e", "state");
            put(e, "lan", lanUp);
            put(e, "bt", bt);
        });
    }

    @Override
    public void open(String link, String via, boolean out) {
        if ("bt".equals(via) && pending != null) addresses.put(link, pending);
        emit(e -> {
            put(e, "e", "open");
            put(e, "link", link);
            put(e, "via", via);
            put(e, "out", out);
        });
    }

    @Override
    public void line(String link, String line) {
        emit(e -> {
            put(e, "e", "line");
            put(e, "link", link);
            put(e, "line", line);
        });
    }

    @Override
    public void closed(String link) {
        addresses.remove(link);
        emit(e -> {
            put(e, "e", "close");
            put(e, "link", link);
        });
    }
}
