package it.cosacucino.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Scatta all'orario scelto: mostra il menu (o lo prepara) e programma il giorno dopo. */
public class DailyReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context c, Intent intent) {
    if (!Daily.prefs(c).getBoolean("on", false)) return;
    if (Daily.today().equals(Daily.menuDate(c))) Daily.notifyNow(c, false);
    else Daily.prepareAndNotifyNow(c);
    Daily.schedule(c);
  }
}
