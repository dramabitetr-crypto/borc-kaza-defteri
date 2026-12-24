package tv.dukkan.borckaza;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Web tarafındaki vakitleri ana ekran kutusuna aktarır; durum çubuğu rengini ayarlar. */
@CapacitorPlugin(name = "VakitKutusu")
public class VakitKutusuPlugin extends Plugin {

    /** Vakitleri kaydeder ve ana ekrandaki kutuları yeniler. */
    @PluginMethod
    public void guncelle(PluginCall call) {
        Context c = getContext();
        c.getSharedPreferences(VakitKutusu.DEPO, Context.MODE_PRIVATE).edit().putString("veri", call.getString("veri", "")).apply();
        VakitKutusu.hepsiniCiz(c);
        call.resolve();
    }

    /** Ana ekranda kaç kutu var, telefon uygulamadan eklemeyi destekliyor mu? */
    @PluginMethod
    public void durum(PluginCall call) {
        JSObject o = new JSObject();
        int sayi = 0;
        boolean destek = false;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(getContext());
            sayi = m.getAppWidgetIds(new ComponentName(getContext(), VakitKutusu.class)).length;
            destek = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && m.isRequestPinAppWidgetSupported();
        } catch (Exception e) {
            // desteklemeyen telefon: sıfır
        }
        o.put("sayi", sayi);
        o.put("destek", destek);
        call.resolve(o);
    }

    /** Telefonun "ana ekrana ekle" penceresini açar. */
    @PluginMethod
    public void ekle(PluginCall call) {
        boolean oldu = false;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(getContext());
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && m.isRequestPinAppWidgetSupported()) {
                oldu = m.requestPinAppWidget(new ComponentName(getContext(), VakitKutusu.class), null, null);
            }
        } catch (Exception e) {
            // olmadıysa web tarafı elle ekleme yolunu anlatır
        }
        JSObject o = new JSObject();
        o.put("destek", oldu);
        call.resolve(o);
    }

    /** Bildirim kanalının ayar sayfasını açar: kullanıcı kendi ses dosyasını (ör. ezan kaydı) seçebilir. */
    @PluginMethod
    public void sesAyari(PluginCall call) {
        try {
            Intent i;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
                    .putExtra(Settings.EXTRA_CHANNEL_ID, call.getString("kanal", ""));
            } else {
                i = new Intent(Settings.ACTION_SOUND_SETTINGS);
            }
            getActivity().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("açılamadı");
        }
    }

    /** Tam ekran çizemeyen telefonlarda durum çubuğunun ve alt çubuğun arkasındaki renkler. */
    @PluginMethod
    public void cubuk(PluginCall call) {
        try {
            ust = Color.parseColor(call.getString("ust", "#0E4D3A"));
            alt = Color.parseColor(call.getString("alt", "#0E4D3A"));
        } catch (Exception e) {
            call.reject("renk");
            return;
        }
        altKoyu = Boolean.TRUE.equals(call.getBoolean("altKoyu", false));
        cubukVar = true;
        getActivity().runOnUiThread(() -> {
            cubukUygula();
            call.resolve();
        });
    }

    private int ust, alt;
    private boolean altKoyu, cubukVar;

    private void cubukUygula() {
        Window w = getActivity().getWindow();
        View d = w.getDecorView();
        int sol = d.getPaddingLeft(), yukari = d.getPaddingTop(), sag = d.getPaddingRight(), asagi = d.getPaddingBottom();
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, d);
        c.setAppearanceLightStatusBars(false);
        c.setAppearanceLightNavigationBars(!altKoyu);
        d.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { ust, ust, alt, alt }));
        // Android, pencere arka planı değişince kenar boşluklarını sıfırlar; geri konmazsa sayfa bir an saatin altına kayar.
        d.setPadding(sol, yukari, sag, asagi);
        ViewCompat.requestApplyInsets(d);
    }

    /** Telefon koyu görünüme geçince Capacitor arka planı temaya döndürüyor; rengi yeniden uygula. */
    @Override
    protected void handleOnConfigurationChanged(Configuration yeni) {
        super.handleOnConfigurationChanged(yeni);
        if (cubukVar) getActivity().getWindow().getDecorView().post(this::cubukUygula);
    }
}
