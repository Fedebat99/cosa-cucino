package it.cosacucino.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Funziona anche ad app chiusa: Android sveglia l'app all'orario, qui si prepara il menu e si mostra la notifica.
   goAsync() tiene viva l'app per il tempo della richiesta a Gemini (al massimo circa 50 secondi). */
public class DailyReceiver extends BroadcastReceiver {
  private static final long BUDGET = 50000L;

  @Override
  public void onReceive(Context ctx, Intent intent) {
    final Context c = ctx.getApplicationContext();
    final String act = intent == null ? null : intent.getAction();

    if (Daily.ACT_TEST.equals(act)) { Daily.notifyNow(c, true); return; }
    if (!Daily.prefs(c).getBoolean("on", false)) return;

    final boolean prep = Daily.ACT_PREP.equals(act);
    final String date = prep ? intent.getStringExtra("date") : Daily.today();
    if (date == null || date.isEmpty()) return;

    if (date.equals(Daily.menuDate(c))) {
      if (!prep) { Daily.notifyNow(c, false); Daily.schedule(c); }
      return;
    }

    final PendingResult pr = goAsync();
    new Thread(() -> {
      try {
        try { Daily.generate(c, date, System.currentTimeMillis() + BUDGET); } catch (Exception e) { }
        if (!prep) Daily.notifyNow(c, false);
      } finally {
        if (!prep) { try { Daily.schedule(c); } catch (Exception e) { } }
        pr.finish();
      }
    }).start();
  }
}
