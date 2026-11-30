package it.informa.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Aggiorna la notifica delle calorie (ogni mezz'ora e dopo il riavvio del telefono). */
public class StatusReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context c, Intent i) {
    Status.update(c);
    String a = i != null ? i.getAction() : null;
    if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) Status.schedule(c);
  }
}
