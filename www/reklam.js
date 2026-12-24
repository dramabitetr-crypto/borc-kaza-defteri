/* Reklam (AdMob)
   1) Alt banner: ekranın en altında durur; yüksekliği --reklam değişkenine yazılır, menü ve pencereler o kadar yukarı kayar.
   2) Ödüllü video: yalnızca kullanıcı isterse (Ayarlar > Reklamsız gün). İzleyen 24 saat banner görmez.
   Namaz uygulamasında tam ekran reklam bilerek yoktur. Avrupa'da önce Google'ın izin penceresi (UMP) gösterilir.
   Uygulama tarayıcıda açılırsa (eklenti yoksa) hiçbir şey yapmaz. */
(function () {
  "use strict";
  const KIMLIK = { banner: "ca-app-pub-5951496006096955/9119188874", odullu: "ca-app-pub-5951496006096955/2599795795" };
  const P = (window.Capacitor && window.Capacitor.Plugins) || {}, AdMob = P.AdMob;
  let hazir = false, odulYuklu = false, odulBekliyor = false, bannerAcik = false, bekle = 30000, gosteriliyor = false;
  window.gizlilikSecenegi = { gerekli: false, ac() {} }; window.odulluVar = () => !!(AdMob && KIMLIK.odullu && odulYuklu); window.odulKart = () => !!(AdMob && KIMLIK.odullu); window.reklamOdul = (ver, olmadi) => olmadi && olmadi(); window.odulIste = () => {}; window.bannerDurum = () => {}; window.bannerGizle = () => {};
  if (!AdMob) return;
  const reklamsiz = () => { try { return (V.ayar.reklamsiz || 0) > Date.now(); } catch (e) { return false; } };
  let sonBoy = 0, gizli = false;
  function boy(px) { sonBoy = px || 0; const b = gizli ? 0 : sonBoy, k = document.documentElement; k.style.setProperty("--reklam", b + "px"); k.classList.toggle("reklamli", b > 0); }
  window.bannerDurum = async function () {
    if (!hazir) return; try {
      if (reklamsiz()) { if (bannerAcik) { bannerAcik = false; await AdMob.removeBanner(); } boy(0); }
      else if (!bannerAcik) { bannerAcik = true; await AdMob.showBanner({ adId: KIMLIK.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: false }); }
    } catch (e) { bannerAcik = false; boy(0); }
  };
  window.bannerGizle = async (g) => { if (g === gizli) return; gizli = g; boy(sonBoy); if (bannerAcik) try { await (g ? AdMob.hideBanner() : AdMob.resumeBanner()); } catch (e) {} }; // klavye açıkken
  async function odulHazirla() { if (!hazir || !KIMLIK.odullu || odulYuklu) return; try { await AdMob.prepareRewardVideoAd({ adId: KIMLIK.odullu, isTesting: false }); odulYuklu = true; bekle = 30000; if (window.reklamsizKart) reklamsizKart(); } catch (e) { setTimeout(odulHazirla, bekle); bekle = Math.min(bekle * 2, 600000); } }
  window.odulIste = () => { if (hazir && KIMLIK.odullu && !odulBekliyor && !reklamsiz()) { odulBekliyor = true; odulHazirla(); } }; // yalnızca Ayarlar açılınca yüklenir
  window.reklamOdul = function (ver, olmadi) {
    if (!odulYuklu || gosteriliyor) return olmadi && olmadi(); gosteriliyor = true; odulYuklu = false; let kazandi = false, bitti = false; const d = [];
    const bitir = () => { if (bitti) return; bitti = true; gosteriliyor = false; d.forEach((p) => Promise.resolve(p).then((h) => h && h.remove && h.remove()).catch(() => {})); odulBekliyor = false; setTimeout(() => (kazandi ? ver() : olmadi && olmadi()), 60); };
    d.push(AdMob.addListener("onRewardedVideoAdReward", () => (kazandi = true)), AdMob.addListener("onRewardedVideoAdDismissed", bitir), AdMob.addListener("onRewardedVideoAdFailedToShow", bitir)); AdMob.showRewardVideoAd().then(() => { kazandi = true; }).catch(bitir);
  };
  async function izinAl() {
    try { let b = await AdMob.requestConsentInfo(); if (b.status === "REQUIRED" && b.isConsentFormAvailable) b = await AdMob.showConsentForm(); if (b.privacyOptionsRequirementStatus === "REQUIRED") window.gizlilikSecenegi = { gerekli: true, ac: () => AdMob.showPrivacyOptionsForm().catch(() => {}) }; return b.canRequestAds !== false; } catch (e) { return true; } // bağlantı yoksa Google zaten reklam göndermez
  }
  async function baslat() {
    if (!(await izinAl())) return;
    try { // Namaz uygulaması: yalnızca genel izleyiciye uygun reklamlar
      await AdMob.initialize({ initializeForTesting: false, maxAdContentRating: "General" }); hazir = true; AdMob.addListener("bannerAdSizeChanged", (b) => boy(b && bannerAcik ? b.height : 0)); AdMob.addListener("bannerAdFailedToLoad", () => boy(0)); bannerDurum(); setInterval(bannerDurum, 60000); if (typeof sayfa !== "undefined" && sayfa === "ayar") odulIste();
    } catch (e) { boy(0); }
  }
  if (document.readyState === "complete") baslat(); else window.addEventListener("load", baslat);
})();
