package it.cosacucino.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Dopo un riavvio del telefono o un aggiornamento dell'app rimette l'orario della notifica. */
public class BootReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context c, Intent intent) {
    Daily.schedule(c);
  }
}
