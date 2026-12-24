# Ezan Vakti, Kaza, Borç Defteri (Prayer Times, Qada & Debt Book)

Ezan vakitleri ve bildirimleri, ana ekran kutusu, kıble, dini günler, zikirmatik, kaza namazı/orucu ve borç takibi tek uygulamada. Türkçe, İngilizce, Arapça, Fransızca, Endonezce, Rusça.

- **Vakitler:** Türkiye ve Kuzey Kıbrıs'ta Diyanet'in ilçe vakitleri (ezanvakti.emushaf.net). Diğer ülkelerde telefonda hesap (Adhan kitaplığı, ülkeye göre yöntem) ya da istenirse Diyanet. İl/ilçe listesi uygulamanın içindedir (`www/veri/ilceler.js`); servis cevap vermezse vakitler ilçeye göre telefonda hesaplanır (Diyanet tablosuyla farkı en çok 1-2 dakika).
- **Dosyalar:** `www/dil.js` (Türkçe + İngilizce metin), `www/diller.js` (öbür diller), `www/hesap.js` (dil, hicri takvim, vakit hesabı), `www/vakit.js` (vakit sayfası, konum, bildirim, widget), `www/gok.js` (gökyüzü kartı, Ramazan, dini günler, kıble), `www/zikir.js`, `www/defter.js` (borç, kaza, ayarlar), `www/ana.js` (veri, pencereler, açılış), `www/reklam.js`.
- **Ana ekran kutusu:** `android-ek/java/VakitKutusu.java` ve `android-ek/res/layout/kutu.xml`.
- **Araçlar:** `node araclar/dil_denetle.js` çevirileri denetler; `araclar/sehir_yap.js` şehir listesini, `araclar/ilceler_yaz.py` + `araclar/ilce_yap.js` ilçe listesini, `araclar/tini_yap.py` bildirim sesini üretir.
- 2027 dini günleri `www/gok.js` içindeki `DINI_GUNLER` ve `RAMAZAN` satırlarındadır (Diyanet takvimi). Her yıl sonunda yenisi eklenmeli; eklenmezse hicri takvimden hesaplanır.

APK ve imzalı AAB her yüklemede GitHub Actions ile derlenir, Releases sayfasına konur. Şehir verisi: GeoNames, CC BY 4.0. Vakit hesabı: Adhan, MIT.
