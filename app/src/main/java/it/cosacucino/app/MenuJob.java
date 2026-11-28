package it.cosacucino.app;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.os.PersistableBundle;

/* Prepara il menu del giorno in sottofondo, quando c'è internet. */
public class MenuJob extends JobService {
  private Thread worker;

  @Override
  public boolean onStartJob(final JobParameters params) {
    PersistableBundle ex = params.getExtras();
    final String date = ex.getString("date", Daily.today());
    final boolean notify = ex.getInt("notify", 0) == 1;
    worker = new Thread(() -> {
      Daily.generate(getApplicationContext(), date);
      if (notify) Daily.notifyNow(getApplicationContext(), false);
      jobFinished(params, false);
    });
    worker.start();
    return true;
  }

  @Override
  public boolean onStopJob(JobParameters params) {
    if (worker != null) worker.interrupt();
    return true;
  }
}
