package ma.soki.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import java.util.HashSet;
import java.util.Set;

final class Notify {
    static final String EXTRA_HREF = "href";
    private static final String PREFS = "soki-notify";
    private static final String ON = "on";
    private static final String SEEN = "seen";
    private static final String CHANNEL = "soki";
    private static final int JOB = 71;

    private Notify() {
    }

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static boolean on(Context context) {
        return prefs(context).getBoolean(ON, false);
    }

    static boolean allowed(Context context) {
        return on(context) && (Build.VERSION.SDK_INT < 33 || context.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED);
    }

    static void enable(Context context) {
        prefs(context).edit().putBoolean(ON, true).apply();
        JobScheduler jobs = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        jobs.schedule(new JobInfo.Builder(JOB, new ComponentName(context, NotifyJob.class))
                .setPeriodic(15 * 60 * 1000L)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true)
                .build());
        Stay.start(context);
    }

    static void disable(Context context) {
        prefs(context).edit().putBoolean(ON, false).apply();
        ((JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE)).cancel(JOB);
        Stay.stop(context);
    }

    static synchronized boolean primed(Context context) {
        return prefs(context).contains(SEEN);
    }

    static synchronized boolean remember(Context context, String id) {
        Set<String> seen = new HashSet<>(prefs(context).getStringSet(SEEN, new HashSet<String>()));
        if (!seen.add(id)) return false;
        if (seen.size() > 300) {
            seen.clear();
            seen.add(id);
        }
        prefs(context).edit().putStringSet(SEEN, seen).apply();
        return true;
    }

    static synchronized void prime(Context context) {
        if (!primed(context)) prefs(context).edit().putStringSet(SEEN, new HashSet<String>()).apply();
    }

    private static String slot(String id) {
        return id.startsWith("msg-") ? id.substring(0, id.lastIndexOf('-')) : id;
    }

    static void show(Context context, String id, String title, String body, String href) {
        if (!allowed(context) || !remember(context, id)) return;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Soki", NotificationManager.IMPORTANCE_HIGH));
            builder = new Notification.Builder(context, CHANNEL);
        } else {
            builder = new Notification.Builder(context).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
        }
        Intent open = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK).putExtra(EXTRA_HREF, href);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        builder.setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(context, slot(id).hashCode(), open, flags));
        manager.notify(slot(id).hashCode(), builder.build());
    }
}
