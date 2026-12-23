package ma.soki.app;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.webkit.CookieManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class NotifyJob extends JobService {
    @Override
    public boolean onStartJob(final JobParameters params) {
        if (!Notify.allowed(this)) return false;
        final String server = getString(R.string.server_url);
        final String cookie = CookieManager.getInstance().getCookie(server);
        if (cookie == null) return false;
        new Thread(() -> {
            try {
                check(server, cookie);
            } catch (Exception ignored) {
            }
            jobFinished(params, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return false;
    }

    private void check(String server, String cookie) throws Exception {
        HttpURLConnection link = (HttpURLConnection) new URL(server + "/api/notifications/device").openConnection();
        link.setInstanceFollowRedirects(false);
        link.setConnectTimeout(10000);
        link.setReadTimeout(10000);
        link.setRequestProperty("Cookie", cookie);
        try {
            if (link.getResponseCode() != 200) return;
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            try (InputStream in = link.getInputStream()) {
                byte[] chunk = new byte[4096];
                for (int n; (n = in.read(chunk)) > 0 && bytes.size() < 200000; ) bytes.write(chunk, 0, n);
            }
            JSONArray items = new JSONObject(bytes.toString("UTF-8")).getJSONArray("items");
            boolean primed = Notify.primed(this);
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.getJSONObject(i);
                if (primed) Notify.show(this, item.getString("id"), item.getString("title"), item.getString("body"), item.getString("href"));
                else Notify.remember(this, item.getString("id"));
            }
            Notify.prime(this);
        } finally {
            link.disconnect();
        }
    }
}
