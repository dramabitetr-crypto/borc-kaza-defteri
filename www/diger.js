/* Diğer uygulamalarımız: Dükkan TV'nin Play Store'daki öbür uygulamalarını listeler; açık olan uygulama kendini çıkarır.
   Yeni uygulama YAYINA GİRİNCE aşağıya bir satır, uygulama/ klasörüne bir simge ekle. İnternetten bir şey indirmez, bilgi toplamaz. */
(function () {
  "use strict";
  const LISTE = [
    { id: "tv.dukkan.dolmusduragi", simge: "uygulama/dolmus-duragi.png", ad: { tr: "Dolmuş Durağı", en: "Dolmus Jam: Bus Puzzle 3D" }, not: { tr: "Yolcuları doğru dolmuşa bindir, durağı boşalt", en: "Fill the cars, clear the stop", ar: "املأ السيارات وأفرغ الموقف", fr: "Remplis les voitures, vide l'arrêt", id: "Isi mobil, kosongkan halte", ru: "Рассади пассажиров и освободи остановку" } },
    { id: "tv.dukkan.akilvarmi", simge: "uygulama/akil-var-mi.png", yalniz: ["tr", "en"], ad: { tr: "Akıl Var Mı?", en: "Got Brains? Tricky Stories" }, not: { tr: "Ters köşe hikâyeli zekâ bulmacaları", en: "Funny puzzles with a twist" } },
    { id: "tv.dukkan.koiescape", simge: "uygulama/koi-escape.png", ad: { en: "Koi Escape" }, not: {"en": "Free the koi in the right order", "tr": "Koi balıklarını doğru sırayla kurtar", "fr": "Libérez les koïs dans le bon ordre", "id": "Bebaskan koi dengan urutan yang tepat", "ar": "حرّر أسماك الكوي بالترتيب الصحيح", "ru": "Освободите карпов кои в правильном порядке"} },
    { id: "tv.dukkan.spicebazaar", simge: "uygulama/spice-bazaar.png", ad: { en: "Spice Bazaar" }, not: {"en": "Sort colorful spices into jars", "tr": "Renkli baharatları kavanozlara ayır", "fr": "Triez des épices colorées dans des bocaux", "id": "Susun rempah warna-warni ke stoples", "ar": "رتّب التوابل الملوّنة في البرطمانات", "ru": "Разложите яркие специи по банкам"} },
    { id: "tv.dukkan.wordmosaic", simge: "uygulama/word-mosaic.png", ad: { en: "Word Mosaic" }, not: {"en": "Find words, reveal hidden pictures", "tr": "Kelimeleri bul, gizli resimleri aç", "fr": "Trouvez les mots, révélez les images", "id": "Temukan kata, buka gambar tersembunyi", "ar": "اعثر على الكلمات واكشف الصور المخفية", "ru": "Находите слова и открывайте картинки"} }
  ];
  const MAGAZA = "https://play.google.com/store/apps/details?id=", TUMU = "https://play.google.com/store/apps/developer?id=D%C3%BCkkan+TV";
  const AC = { tr: "Aç", en: "Get", ar: "فتح", fr: "Voir", id: "Buka", ru: "Открыть" }, HEPSI = { tr: "Tümünü Play Store'da gör", en: "See all on Google Play", ar: "عرض الكل على Google Play", fr: "Tout voir sur Google Play", id: "Lihat semua di Google Play", ru: "Все приложения в Google Play" };
  const stil = document.createElement("style");
  stil.textContent = `.du-satir{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--cizgi);color:inherit;text-decoration:none}.du-satir img{width:54px;height:54px;border-radius:14px;flex:none}.du-yazi{flex:1;min-width:0}.du-yazi b{display:block;font-size:16px;line-height:1.25}.du-yazi span{display:block;font-size:13.5px;line-height:1.3;color:var(--soluk);margin-top:2px}.du-git{flex:none;background:var(--acik);color:var(--vurgu);font-weight:800;font-size:14.5px;border-radius:999px;padding:9px 15px}.du-tumu{display:block;text-align:center;padding:14px 0 2px;font-weight:800;color:var(--vurgu);text-decoration:none}.bosluksuz .du-satir>*+*{margin-inline-start:12px}`;
  document.head.appendChild(stil);
  window.digerUygulamalar = function (buId) {
    const d = window.Dil.simdi; return LISTE.filter((u) => u.id !== buId && (!u.yalniz || u.yalniz.includes(d))).map((u) => `<a class="du-satir" href="${MAGAZA}${u.id}" target="_blank" rel="noopener"><img src="${u.simge}" alt=""><span class="du-yazi"><b>${u.ad[d] || u.ad.en}</b><span>${u.not[d] || u.not.en}</span></span><span class="du-git">${AC[d] || AC.en}</span></a>`).join("") + `<a class="du-tumu" href="${TUMU}" target="_blank" rel="noopener">${HEPSI[d] || HEPSI.en}</a>`;
  };
})();
