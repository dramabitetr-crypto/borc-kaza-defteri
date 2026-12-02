/* Reklam (AdMob) — alt banner.
   Banner, telefonun en altında gerçek (native) reklam olarak çıkar.
   Yüksekliği gelince --reklam değişkenine yazılır; alt menü, + düğmesi
   ve açılır pencereler o kadar yukarı kayar, böylece reklam hiçbir şeyin
   üstünü kapatmaz. Uygulama tarayıcıda açılırsa (eklenti yoksa) hiçbir şey yapmaz. */
(function () {
  const BANNER_ID = "ca-app-pub-5951496006096955/9119188874";
  const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  if (!AdMob) return;

  function yukseklikAyarla(px) {
    const kok = document.documentElement;
    kok.style.setProperty("--reklam", (px || 0) + "px");
    kok.classList.toggle("reklamli", px > 0);
  }

  async function baslat() {
    try {
      await AdMob.initialize({ initializeForTesting: false });
      AdMob.addListener("bannerAdSizeChanged", (b) => yukseklikAyarla(b && b.height));
      AdMob.addListener("bannerAdFailedToLoad", () => yukseklikAyarla(0));
      await AdMob.showBanner({
        adId: BANNER_ID,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: 0,
        isTesting: false
      });
    } catch (e) {
      yukseklikAyarla(0);
    }
  }

  if (document.readyState === "complete") baslat();
  else window.addEventListener("load", baslat);
})();
