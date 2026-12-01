package it.informa.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Ogni mezz'ora circa (e dopo il riavvio): legge il contapassi e aggiorna notifica e widget. */
public class StatusReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context ctx, Intent i) {
    final Context c = ctx.getApplicationContext();
    String a = i != null ? i.getAction() : null;
    final boolean boot = Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a);
    final PendingResult pr = goAsync();
    Steps.sample(c, () -> {
      try {
        Status.update(c);
        CalWidget.updateAll(c);
        if (boot) Status.schedule(c);
      } finally {
        pr.finish();
      }
    });
  }
}
