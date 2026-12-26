package ma.soki.app;

import android.app.job.JobParameters;
import android.app.job.JobService;

public class NotifyJob extends JobService {
    @Override
    public boolean onStartJob(final JobParameters params) {
        if (!Notify.allowed(this)) return false;
        new Thread(() -> {
            try {
                Feed.pull(this, null, false);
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
}
