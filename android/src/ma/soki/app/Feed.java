package ma.soki.app;

import android.content.Context;
import android.webkit.CookieManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;

final class Feed {
    static final String SIGNED_OUT = "";

    private Feed() {
    }

    static String pull(Context context, String known, boolean quiet) throws Exception {
        String server = context.getString(R.string.server_url);
        String cookie = CookieManager.getInstance().getCookie(server);
        if (cookie == null) return SIGNED_OUT;
        String query = known == null ? "" : "?v=" + URLEncoder.encode(known, "UTF-8");
        HttpURLConnection link = (HttpURLConnection) new URL(server + "/api/notifications/device" + query).openConnection();
        link.setInstanceFollowRedirects(false);
        link.setConnectTimeout(10000);
        link.setReadTimeout(60000);
        link.setRequestProperty("Cookie", cookie);
        try {
            int status = link.getResponseCode();
            if (status == 401) return SIGNED_OUT;
            if (status != 200) throw new java.io.IOException("status " + status);
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            try (InputStream in = link.getInputStream()) {
                byte[] chunk = new byte[4096];
                for (int n; (n = in.read(chunk)) > 0 && bytes.size() < 200000; ) bytes.write(chunk, 0, n);
            }
            JSONObject answer = new JSONObject(bytes.toString("UTF-8"));
            if (!quiet && !MainActivity.visible) tell(context, answer.getJSONArray("items"));
            return answer.optString("v", "none");
        } finally {
            link.disconnect();
        }
    }

    private static void tell(Context context, JSONArray items) throws Exception {
        boolean primed = Notify.primed(context);
        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.getJSONObject(i);
            if (primed) Notify.show(context, item.getString("id"), item.getString("title"), item.getString("body"), item.getString("href"));
            else Notify.remember(context, item.getString("id"));
        }
        Notify.prime(context);
    }
}
