package tv.dukkan.borckaza;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ana ekran kutusu: bugünün altı vakti ve sıradaki vakte geri sayım.
 * Vakitleri uygulama açıldığında web tarafı yazar (35 günlük); kutu internetsiz çalışır.
 */
public class VakitKutusu extends AppWidgetProvider {

    static final String DEPO = "vakit_kutusu";
    private static final String YENILE = "tv.dukkan.borckaza.KUTU_YENILE";
    private static final int[] HUCRE = { R.id.h0, R.id.h1, R.id.h2, R.id.h3, R.id.h4, R.id.h5 };
    private static final int[] AD = { R.id.a0, R.id.a1, R.id.a2, R.id.a3, R.id.a4, R.id.a5 };
    private static final int[] SAAT = { R.id.s0, R.id.s1, R.id.s2, R.id.s3, R.id.s4, R.id.s5 };

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        hepsiniCiz(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle b) {
        hepsiniCiz(c);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        String a = i.getAction();
        if (YENILE.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a)) hepsiniCiz(c);
    }

    @Override
    public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(yenileNiyeti(c));
    }

    static void hepsiniCiz(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, VakitKutusu.class));
            if (ids == null || ids.length == 0) return;
            long[] sonraki = { 0 };
            RemoteViews v = ciz(c, sonraki);
            m.updateAppWidget(ids, v);
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am != null && sonraki[0] > 0) am.set(AlarmManager.RTC, sonraki[0], yenileNiyeti(c));
        } catch (Throwable t) {
            Log.e("VakitKutusu", "çizilemedi", t);
        }
    }

    private static PendingIntent yenileNiyeti(Context c) {
        Intent i = new Intent(c, VakitKutusu.class).setAction(YENILE);
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static long zaman(String gun, String saat) {
        String[] g = gun.split("-"), s = saat.split(":");
        Calendar t = Calendar.getInstance();
        t.clear();
        t.set(Integer.parseInt(g[0]), Integer.parseInt(g[1]) - 1, Integer.parseInt(g[2]), Integer.parseInt(s[0]), Integer.parseInt(s[1]), 0);
        return t.getTimeInMillis();
    }

    private static String saatYaz(String s, boolean on2) {
        if (!on2) return s;
        String[] p = s.split(":");
        int a = Integer.parseInt(p[0]) % 12;
        return (a == 0 ? 12 : a) + ":" + p[1];
    }

    private static RemoteViews ciz(Context c, long[] sonraki) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.kutu);
        Intent ac = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.kok, PendingIntent.getActivity(c, 1, ac, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

        String ham = c.getSharedPreferences(DEPO, Context.MODE_PRIVATE).getString("veri", "");
        JSONObject d = ham == null || ham.isEmpty() ? new JSONObject() : new JSONObject(ham);
        JSONArray gunler = d.optJSONArray("gunler"), adlar = d.optJSONArray("adlar");
        long simdi = System.currentTimeMillis();
        String bugun = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(simdi));
        JSONArray satir = null;
        long hedef = 0;
        int sira = -1;
        boolean yarin = false;
        if (gunler != null && adlar != null) {
            for (int i = 0; i < gunler.length() && hedef == 0; i++) {
                JSONArray g = gunler.getJSONArray(i);
                if (g.getString(0).equals(bugun)) satir = g;
                for (int k = 0; k < 6; k++) {
                    long z = zaman(g.getString(0), g.getString(k + 1));
                    if (z > simdi) {
                        hedef = z;
                        sira = k;
                        yarin = g != satir;
                        break;
                    }
                }
            }
        }
        if (satir == null || hedef == 0) {
            // Konum seçilmemiş ya da uygulama uzun süredir açılmamış
            v.setViewVisibility(R.id.dolu, View.GONE);
            v.setViewVisibility(R.id.bos, View.VISIBLE);
            String m = d.optString("bos", "");
            v.setTextViewText(R.id.bos, m.isEmpty() ? c.getString(R.string.kutu_bos) : m);
            return v;
        }
        boolean on2 = d.optBoolean("on2", false);
        v.setInt(R.id.kok, "setLayoutDirection", d.optBoolean("sagdan", false) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        v.setViewVisibility(R.id.dolu, View.VISIBLE);
        v.setViewVisibility(R.id.bos, View.GONE);
        v.setTextViewText(R.id.yer, d.optString("yer", ""));
        v.setTextViewText(R.id.etiket, d.optString("vaktine", "%s").replace("%s", adlar.getString(sira)));
        v.setChronometerCountDown(R.id.sayac, true);
        v.setChronometer(R.id.sayac, SystemClock.elapsedRealtime() + (hedef - simdi), null, true);
        for (int k = 0; k < 6; k++) {
            boolean secili = k == sira && !yarin;
            v.setTextViewText(AD[k], adlar.getString(k));
            v.setTextViewText(SAAT[k], saatYaz(satir.getString(k + 1), on2));
            v.setTextColor(AD[k], secili ? 0xFF2A1F00 : 0xFFCFE6DB);
            v.setTextColor(SAAT[k], secili ? 0xFF2A1F00 : 0xFFFFFFFF);
            v.setInt(HUCRE[k], "setBackgroundResource", secili ? R.drawable.kutu_sira : android.R.color.transparent);
        }
        // Sıradaki vakitte ve gece yarısında kendini yenile
        Calendar ge = Calendar.getInstance();
        ge.add(Calendar.DAY_OF_YEAR, 1);
        ge.set(Calendar.HOUR_OF_DAY, 0);
        ge.set(Calendar.MINUTE, 0);
        ge.set(Calendar.SECOND, 5);
        sonraki[0] = Math.min(hedef + 1000, ge.getTimeInMillis());
        return v;
    }
}
