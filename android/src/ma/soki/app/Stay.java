package ma.soki.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;

public class Stay extends Service {
    private static final String CHANNEL = "soki-stay";
    private static final int ID = 72;
    private volatile Thread worker;

    static void start(Context context) {
        if (!Notify.allowed(context)) return;
        Intent intent = new Intent(context, Stay.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(intent);
            else context.startService(intent);
        } catch (Exception ignored) {
        }
    }

    static void stop(Context context) {
        context.stopService(new Intent(context, Stay.class));
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            startForeground(ID, card());
        } catch (Exception refused) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (worker == null) {
            worker = new Thread(this::listen, "soki-stay");
            worker.start();
        }
        return START_STICKY;
    }

    private Notification card() {
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, getString(R.string.stay_channel), NotificationManager.IMPORTANCE_MIN);
            channel.setShowBadge(false);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(channel);
            builder = new Notification.Builder(this, CHANNEL);
        } else {
            builder = new Notification.Builder(this).setPriority(Notification.PRIORITY_MIN);
        }
        Intent open = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return builder.setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(getString(R.string.stay_title))
                .setOngoing(true)
                .setShowWhen(false)
                .setContentIntent(PendingIntent.getActivity(this, ID, open, flags))
                .build();
    }

    private void listen() {
        String known = null;
        long rest = 5000;
        while (worker == Thread.currentThread() && Notify.allowed(this)) {
            try {
                String next = Feed.pull(this, known, false);
                if (next.equals(Feed.SIGNED_OUT)) {
                    known = null;
                    Thread.sleep(60000);
                    continue;
                }
                if (next.equals(known)) Thread.sleep(1000);
                known = next;
                rest = 5000;
            } catch (InterruptedException stopped) {
                break;
            } catch (Exception lost) {
                try {
                    Thread.sleep(rest);
                } catch (InterruptedException stopped) {
                    break;
                }
                rest = Math.min(rest * 2, 120000);
            }
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        Thread old = worker;
        worker = null;
        if (old != null) old.interrupt();
        super.onDestroy();
    }
}
