/* Veri, ortak yardımcılar, pencereler, gezinme ve açılış */
"use strict";
const ANAHTAR = "bkd_v1";
function bosVeri() { return { kisiler: [], kur: { tarih: null }, kaza: { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0, mezhep: "hanefi", gunluk: 1, kilinan: 0, oruc: 0 }, ayar: {} }; }
function yukle() {
  const b = bosVeri(); let d = null; try { d = JSON.parse(localStorage.getItem(ANAHTAR) || "null"); } catch (e) {} if (!d || typeof d !== "object") return b;
  return Object.assign({}, d, { kisiler: (Array.isArray(d.kisiler) ? d.kisiler : []).filter((k) => k && k.id).map((k) => Object.assign(k, { ad: String(k.ad || "?"), kayitlar: Array.isArray(k.kayitlar) ? k.kayitlar : [] })), kur: Object.assign(b.kur, d.kur || {}), kaza: Object.assign(b.kaza, d.kaza || {}), ayar: Object.assign(b.ayar, d.ayar || {}) });
}
var V = yukle();
let _kUyari = false; function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(V)); _kUyari = false; } catch (e) { if (!_kUyari) toast(T("kayitHata")); _kUyari = true; } }
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const kacis = (s) => String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const sayiFmt = (n, o) => new Intl.NumberFormat(Dil.yerel, { maximumFractionDigits: o === undefined ? 2 : o, minimumFractionDigits: 0 }).format(n);
const _ondalik = (() => { try { return new Intl.NumberFormat(Dil.yerel).formatToParts(1.5).find((p) => p.type === "decimal").value; } catch (e) { return "."; } })();
function sayiOku(s) { // "1.234,56", "1,234.56", "1500" ve "1 500" hepsini okur
  s = String(s === undefined || s === null ? "" : s).trim().replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x6f0).replace(/٫/g, ".").replace(/[^\d.,-]/g, ""); if (!s) return NaN; const v = s.lastIndexOf(","), n = s.lastIndexOf(".");
  if (v >= 0 && n >= 0) s = v > n ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""); else if (v >= 0) s = _ondalik === "." && /^-?\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(/,/g, "."); else if (n >= 0 && _ondalik === "," && /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  return Number(s);
}
const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${ikiHane(d.getMonth() + 1)}-${ikiHane(d.getDate())}`; };
const titre = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("goster"); clearTimeout(t._z); t._z = setTimeout(() => t.classList.remove("goster"), 2400); }

/* ---------- Simgeler ---------- */
const SIMGE = {
  yer: '<path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', kible: '<circle cx="12" cy="12" r="9"/><path d="M15.800 8.200l-2.200 5.400-5.400 2.200 2.200-5.400z" fill="currentColor"/>', paylas: '<circle cx="18" cy="5.500" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="18.500" r="2.500"/><path d="M8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100"/>',
  zil: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15z" fill="currentColor" fill-opacity=".2"/><path d="M10 20.500a2.200 2.200 0 0 0 4 0"/>', zilyok: '<path d="M8.500 6.200A6 6 0 0 1 18 11v5M18 18H4.500L6 16.500V11c0-.600.100-1.200.300-1.700"/><path d="M10 20.500a2.200 2.200 0 0 0 4 0M4 4l16 16"/>', takvim: '<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10.500h16M8 3v4M16 3v4"/>',
  hilal: '<path d="M19.500 14.500A8.200 8.200 0 1 1 9.800 4.200a6.700 6.700 0 0 0 9.700 10.300z" fill="currentColor"/>', kutu: '<rect x="3.500" y="4.500" width="17" height="9" rx="2.500"/><path d="M7 9h5M12 16.500v5M9.500 19h5M17 8v2"/>', tik: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  n_vakit: '<path d="M4 20.500V9l1.500-3L7 9v11.500M10 20.500V14c0-3.500 3.200-4 5-6.500 1.800 2.500 5 3 5 6.500v6.500M3 20.500h18"/><path d="M13.500 20.500V18a1.500 1.500 0 0 1 3 0v2.500"/>', n_zikir: '<path d="M12 3.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13z" stroke-dasharray=".1 4.080" stroke-width="3.400"/><path d="M12 17v4.500M10.500 21.500h3"/>', n_kaza: '<path d="M6 21V8.500C6 5.500 8.700 3 12 3s6 2.500 6 5.500V21z"/><path d="M9.500 21v-9a2.500 2.500 0 0 1 5 0v9M4.500 21h15"/>', n_borc: '<path d="M4 8.500A2.500 2.500 0 0 1 6.500 6H17v2.500"/><rect x="4" y="8.500" width="16.500" height="11" rx="2.500"/><circle cx="16.500" cy="14" r="1.200" fill="currentColor"/>', n_ayar: '<path d="M4 7.500h8.500M17.500 7.500H20M4 16.500h2.500M11.500 16.500H20"/><circle cx="15" cy="7.500" r="2.500"/><circle cx="9" cy="16.500" r="2.500"/>',
  v_imsak: '<path d="M3 18.500h18M6 21.500h12"/><path d="M16.500 12.500A6 6 0 1 1 10.500 5a5 5 0 0 0 6 7.500z"/>', v_gunes: '<path d="M3 18.500h18M6.500 18.500a5.500 5.500 0 0 1 11 0M12 9V4M9.500 6L12 3.500 14.500 6M4.500 12l1.500 1M19.500 12L18 13"/>', v_ogle: '<circle cx="12" cy="12" r="4.200" fill="currentColor" fill-opacity=".25"/><path d="M12 3v2.200M12 18.800V21M3 12h2.200M18.800 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M18.400 5.600l-1.600 1.600M7.200 16.800l-1.600 1.600"/>', v_ikindi: '<circle cx="9.500" cy="9.500" r="3.700" fill="currentColor" fill-opacity=".25"/><path d="M9.500 2.800v1.500M2.800 9.500h1.500M4.800 4.800l1 1M14.200 4.800l-1 1"/><path d="M10.500 19.500h7a3.200 3.200 0 0 0 .300-6.400 4.600 4.600 0 0 0-8.600 1.500 2.500 2.500 0 0 0 1.300 4.900z"/>', v_aksam: '<path d="M3 18.500h18M6.500 18.500a5.500 5.500 0 0 1 11 0M12 3.500V9M9.500 6.500L12 9l2.500-2.500M4.500 12l1.500 1M19.500 12L18 13"/>', v_yatsi: '<path d="M18.500 14.500A7.500 7.500 0 1 1 10 5a6 6 0 0 0 8.500 9.500z" fill="currentColor" fill-opacity=".25"/><path d="M17 3.500v4M15 5.500h4"/>',
};
const ik = (a) => `<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[a] || ""}</svg>`;

/* ---------- Görünüm: "oto" seçilirse akşam ile güneş arasında koyu ---------- */
function temaUygula() {
  let k = V.ayar.tema === "koyu"; if (V.ayar.tema === "oto") { const s = evSuanki(), b = evBugun(); const st = new Date().getHours(); k = b ? !s || s === "imsak" || s === "aksam" || s === "yatsi" : st < 7 || st >= 19; }
  document.documentElement.dataset.tema = k ? "koyu" : "acik"; cubukRengi(k);
}
/* Durum çubuğu üstte sayfanın, alt çubuk menünün rengini alsın (tam ekran çizemeyen telefonlar için) */
let _cubuk = "";
function cubukRengi(koyu) {
  const P = (window.Capacitor && window.Capacitor.Plugins) || {}; if (!P.VakitKutusu || !P.VakitKutusu.cubuk) return; const ust = sayfa === "vakit" && !altSayfa && evBugun() ? GOK[evSuanki() || "yatsi"][0] : koyu ? "#0F4535" : "#0E4D3A", alt = koyu ? "#14201B" : "#FFFFFF", an = ust + alt; if (an === _cubuk) return; _cubuk = an;
  (async () => { try { if (P.SystemBars) { await P.SystemBars.setStyle({ bar: "StatusBar", style: "DARK" }); await P.SystemBars.setStyle({ bar: "NavigationBar", style: koyu ? "DARK" : "LIGHT" }); } if (an === _cubuk) await P.VakitKutusu.cubuk({ ust, alt }); } catch (e) {} })();
}

/* ---------- Pencereler ---------- */
let modalAcik = false, _modalKapaninca = null;
function modalAc(h) { $("#modal").innerHTML = `<div class="tutamak"></div>` + h; $("#perde").classList.add("acik"); modalAcik = true; $("#modal").scrollTop = 0; }
function modalKapat() { if (!modalAcik) return; modalAcik = false; $("#perde").classList.remove("acik"); kibleBirak(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
function onayla(soru, evet, f, tehlike) { modalAc(`<p class="soru">${kacis(soru)}</p><div class="ikili ust"><button class="btn ikincil" id="mIptal">${T("vazgec")}</button><button class="btn ${tehlike ? "tehlike" : ""}" id="mTamam">${kacis(evet)}</button></div>`); $("#mIptal").onclick = modalKapat; $("#mTamam").onclick = () => { modalKapat(); f(); }; }
async function paylas(metin, bs) {
  const S = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
  try { if (S) { await S.share({ title: bs || T("uygUzun"), text: metin, dialogTitle: T("paylas") }); return; } if (navigator.share) { await navigator.share({ title: bs, text: metin }); return; } } catch (e) { if (/cancel|abort/i.test(String(e && (e.name + e.message)))) return; }
  try { await navigator.clipboard.writeText(metin); } catch (e) { const t = document.createElement("textarea"); t.value = metin; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); } toast(T("kopyalandi"));
}

/* ---------- Klavye: açıkken alt menü ve reklam çekilir (liste görünsün, yanlışlıkla reklama dokunulmasın) ---------- */
let _tamBoy = 0;
function klavyeBak() { const a = document.activeElement, yazi = !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|date|range|button)$/.test(a.type); _tamBoy = Math.max(_tamBoy, window.innerHeight); const k = yazi && window.innerHeight < _tamBoy * 0.78; if (k === document.documentElement.classList.contains("yaziyor")) return; document.documentElement.classList.toggle("yaziyor", k); if (window.bannerGizle) bannerGizle(k); if (k) setTimeout(() => { try { a.scrollIntoView({ block: "center" }); } catch (e) {} }, 60); }
window.addEventListener("resize", klavyeBak); document.addEventListener("focusin", () => setTimeout(klavyeBak, 50)); document.addEventListener("focusout", () => setTimeout(klavyeBak, 50));

/* ---------- Gezinme ---------- */
let sayfa = "vakit", altSayfa = false, _geriFn = null;
function baslik(y, geri) { $("#baslik").textContent = y; document.body.classList.toggle("tam", !y); _geriFn = geri || null; $("#geri").style.display = geri ? "" : "none"; if (y) $("#baslik").focus && 0; }
function ciz() {
  altSayfa = false; temaUygula(); $$("nav button").forEach((b) => b.classList.toggle("aktif", b.dataset.sayfa === sayfa));
  ({ borc: borcSayfasi, kaza: kazaSayfasi, vakit: vakitSayfasi, zikir: zikirSayfasi, ayar: ayarSayfasi })[sayfa]();
}
function sayfaAc(s) { aktifKisi = null; sayfa = s; window.scrollTo(0, 0); ciz(); }
window.__geri = function () { if (modalAcik) return modalKapat(); if (_geriFn) return _geriFn(); if (sayfa !== "vakit") return sayfaAc("vakit"); const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (A && A.exitApp) A.exitApp(); };

/* ---------- Puan isteği: en az 4 ayrı gün kullanan kişiye, bir işi bitirdiğinde, 60 günde en çok bir kez ---------- */
function yorumBelki() { const a = V.ayar; if ((a.gunSay || 0) < 4 || Date.now() - (a.yorum || 0) < 60 * 864e5) return; const R = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppReview; if (!R) return; a.yorum = Date.now(); kaydet(); setTimeout(() => { try { const r = R.requestReview(); r && r.catch && r.catch(() => {}); } catch (e) {} }, 1200); }

/* ---------- Açılış ---------- */
function baslat() {
  const a = V.ayar, ulke = ulkeTahmin(); if (!a.para) a.para = V.kisiler.length || (V.vakit && V.vakit.ilceId) || Dil.simdi === "tr" ? "TRY" : ULKE_PARA[ulke] || "USD"; if (!V.kaza.elle && Dil.simdi !== "tr" && !V.kaza.kilinan && !KAZA_SIRA.some((x) => V.kaza[x])) V.kaza.mezhep = HANEFI_ULKE.includes(ulke) || ulke === "TR" ? "hanefi" : "safii"; V.kaza.elle = true;
  if (a.sonGun !== bugun()) { a.sonGun = bugun(); a.gunSay = (a.gunSay || 0) + 1; } evVeri(); kaydet();
  $$("nav button").forEach((b) => { b.innerHTML = ik("n_" + b.dataset.sayfa) + `<span>${T("n" + b.dataset.sayfa[0].toUpperCase() + b.dataset.sayfa.slice(1))}</span>`; b.onclick = () => sayfaAc(b.dataset.sayfa); });
  $("#geri").innerHTML = `<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${Dil.rtl ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"}"/></svg>`; $("#geri").setAttribute("aria-label", T("geri")); $("#geri").onclick = () => window.__geri(); document.title = T("uygUzun");
  $("#perde").addEventListener("click", (e) => { if (e.target.id === "perde") modalKapat(); });
  ciz(); if (!V.kur.tarih || Date.now() - new Date(V.kur.tarih) > 30 * 60000) kurGuncelle(true); if (evHazir(evVeri())) { if (!evGuncelMi()) evVakitleriIndir(true); else { evBildirimKur(); kutuYaz(); } } else kutuYaz(); kutuBak();
  let gun = bugun(); document.addEventListener("visibilitychange", () => { if (document.hidden) return; const v = evVeri(); if (gun !== bugun()) { gun = bugun(); V.ayar.sonGun = gun; V.ayar.gunSay = (V.ayar.gunSay || 0) + 1; kaydet(); if (v.kaynak === "hesap" && evHazir(v)) evVakitleriIndir(true); } if ((sayfa === "vakit" || sayfa === "zikir") && !modalAcik && !altSayfa) ciz(); if (!evGuncelMi() && v.kaynak !== "hesap") evVakitleriIndir(true); else evBildirimKur(); kutuBak(); });
  try { const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (A) A.addListener("backButton", () => window.__geri()); } catch (e) {}
}
baslat();
