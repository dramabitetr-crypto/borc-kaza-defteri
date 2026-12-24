/* Dil seçimi, saat/tarih yazımı, hicri takvim ve vakit hesabı.
   Türkiye'de vakitler Diyanet'ten iner (vakit.js). Diğer ülkelerde telefonda, o ülkede yaygın olan yöntemle hesaplanır. */
"use strict";

/* ---------- Dil ---------- */
const Dil = (() => {
  const tel = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
  const kok = (s) => { s = String(s).toLowerCase().split(/[-_]/)[0]; return s === "in" ? "id" : s; };
  let sec = ""; try { sec = localStorage.getItem("ev_dil") || ""; } catch (e) {}
  const simdi = DILLER[sec] ? sec : DILLER[kok(tel)] ? kok(tel) : "en", bolge = kok(tel) === simdi && /[-_]/.test(tel) ? tel : simdi === "tr" ? "tr-TR" : simdi;
  const rtl = simdi === "ar" || simdi === "ur";
  document.documentElement.lang = simdi; document.documentElement.dir = rtl ? "rtl" : "ltr";
  let yerel = bolge; try { yerel = new Intl.Locale(bolge, { numberingSystem: "latn" }).toString(); } catch (e) {}
  return { simdi, yerel, rtl, secili: sec, telefon: tel, sec(k) { try { k ? localStorage.setItem("ev_dil", k) : localStorage.removeItem("ev_dil"); } catch (e) {} location.reload(); } };
})();
window.Dil = Dil;
const T = (k, ...a) => { const s = DILLER[Dil.simdi][k] !== undefined ? DILLER[Dil.simdi][k] : DILLER.en[k] !== undefined ? DILLER.en[k] : k; return a.length ? s.replace(/\{(\d)\}/g, (_, i) => (a[i] === undefined ? "" : a[i])) : s; };
const tarihYaz = (d, o) => { try { return d.toLocaleDateString(Dil.yerel, o); } catch (e) { return d.toLocaleDateString("en", o); } };
const ulkeAdi = (k) => { if (k === "TR" && Dil.simdi === "en") return "Türkiye"; let a = ""; try { a = new Intl.DisplayNames([Dil.yerel], { type: "region" }).of(k); } catch (e) {} return a && a !== k ? a : (window.ULKE_EN && ULKE_EN[k]) || k; };

/* İnternetten JSON alır. Önce sayfanın kendi isteği; olmazsa telefonun isteği denenir (bazı ağlarda yalnız biri çalışır). */
const _sureli = (p, ms) => new Promise((a, r) => { const z = setTimeout(() => r(new Error("süre")), ms); p.then((x) => { clearTimeout(z); a(x); }, (e) => { clearTimeout(z); r(e); }); });
async function jsonAl(url) {
  try { const r = await _sureli(fetch(url, { cache: "no-store" }), 15000); if (!r.ok) throw new Error("http " + r.status); return await r.json(); } catch (e) {
    const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp; if (navigator.onLine === false || !H || !H.request) throw e;
    const r = await _sureli(H.request({ method: "GET", url, connectTimeout: 10000, readTimeout: 12000 }), 20000); if (r.status !== 200) throw new Error("http " + r.status); return typeof r.data === "string" ? JSON.parse(r.data) : r.data;
  }
}

/* ---------- Saat biçimi ---------- */
const saat12Tel = (() => { try { return !!new Intl.DateTimeFormat(Dil.telefon, { hour: "numeric" }).resolvedOptions().hour12; } catch (e) { return false; } })();
const saat12 = () => (V.ayar.saat ? V.ayar.saat === 12 : saat12Tel);
function saatY(s) { // "17:05" → "17:05" ya da "5:05 PM"
  if (!s || !saat12()) return s || "--:--"; const [a, b] = s.split(":").map(Number);
  try { return new Date(2027, 0, 1, a, b).toLocaleTimeString(Dil.yerel, { hour: "numeric", minute: "2-digit", hour12: true }); } catch (e) { return s; }
}

const saatKisa = (s) => { if (!saat12()) return s; const [a, b] = s.split(":"); return `${+a % 12 || 12}:${b}`; }; // tabloda yer kazanmak için ÖÖ/ÖS yazılmaz

/* ---------- Hicri takvim ---------- */
const _hf = (() => { try { return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" }); } catch (e) { return null; } })();
function hicri(d) { // {g, a, y} (Ümmü'l-Kurâ takvimi + kullanıcının düzeltmesi)
  if (!_hf) return null; const e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (V.vakit && V.vakit.hicriFark || 0), 12), p = {}; for (const x of _hf.formatToParts(e)) p[x.type] = parseInt(x.value, 10); return { g: p.day, a: p.month, y: p.year || p.relatedYear, t: e };
}
/* Ay adları burada yazılı: eski telefonlar hicri ay yerine miladi ay adı gösterebiliyor */
const HICRI_AY = {
  tr: "Muharrem|Safer|Rebiülevvel|Rebiülahir|Cemaziyelevvel|Cemaziyelahir|Recep|Şaban|Ramazan|Şevval|Zilkade|Zilhicce", en: "Muharram|Safar|Rabi' al-Awwal|Rabi' al-Thani|Jumada al-Ula|Jumada al-Akhirah|Rajab|Sha'ban|Ramadan|Shawwal|Dhu al-Qi'dah|Dhu al-Hijjah",
  ar: "محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة", id: "Muharam|Safar|Rabiulawal|Rabiulakhir|Jumadilawal|Jumadilakhir|Rajab|Syakban|Ramadan|Syawal|Zulkaidah|Zulhijah",
  fr: "Mouharram|Safar|Rabia al awal|Rabia ath-thani|Joumada al oula|Joumada ath-thania|Rajab|Chaabane|Ramadan|Chawwal|Dhou al qi'da|Dhou al hijja", ru: "Мухаррам|Сафар|Раби аль-авваль|Раби ас-сани|Джумада аль-уля|Джумада ас-сания|Раджаб|Шаабан|Рамадан|Шавваль|Зуль-каада|Зуль-хиджа"
};
function hicriYazi(d) { const h = hicri(d); return h ? `${h.g} ${(HICRI_AY[Dil.simdi] || HICRI_AY.en).split("|")[h.a - 1]} ${h.y}` : ""; }

/* ---------- Hesap yöntemleri ----------
   f: sabah açısı, y: yatsı açısı, d: yatsı akşamdan kaç dk sonra, ek: dakika payları [imsak, güneş, öğle, ikindi, akşam, yatsı]
   Paylar 24 Aralık 2026'da ülkelerin yayımladığı tablolarla karşılaştırılıp ayarlandı (yarım dakika = yukarı yuvarlama). */
const YONTEM = {
  mwl: { ad: "Muslim World League", f: 18, y: 17, ek: [0, 0, 1, 0, 0, 0] },
  diyanet: { ad: "Diyanet (Türkiye)", f: 18, y: 17, ek: [0, -7, 5, 4, 7, 0] },
  ummulkura: { ad: "Umm al-Qura (Makkah)", f: 18.5, d: 90, ram: 120 },
  dubai: { ad: "Dubai (UAE)", f: 18.2, y: 18.2, ek: [0, -3.5, 3, 1, 3.5, 0] },
  kuveyt: { ad: "Kuwait", f: 18, y: 17.5 },
  katar: { ad: "Qatar", f: 18, d: 90 },
  umman: { ad: "Oman", f: 18, y: 18, ek: [0, 0, 5, 5, 6, 1] },
  urdun: { ad: "Jordan", f: 18, y: 18, ek: [0, 0, 1, 0, 5, 0] },
  misir: { ad: "Egyptian General Authority", f: 19.5, y: 17.5, ek: [0, 0, 1, 0, 0, 0] },
  fas: { ad: "Morocco (Habous)", f: 19, y: 17, ek: [0, -3.5, 5, 0.5, 4.5, 0] },
  cezayir: { ad: "Algeria", f: 18, y: 17, ek: [0, 0, 1, 0, 3.5, 0] },
  tunus: { ad: "Tunisia", f: 18, y: 18, ek: [-1, 0, 7, 0, 3, 0] },
  karaci: { ad: "University of Karachi", f: 18, y: 18, ek: [0, 0, 1, 0, 0, 0] },
  kemenag: { ad: "Kemenag (Indonesia)", f: 20, y: 18, ek: [2.5, -2, 3.5, 2.5, 3.5, 2.5] },
  jakim: { ad: "JAKIM (Malaysia)", f: 18, y: 18, ek: [2.5, -1, 2.5, 2, 2, 2] },
  singapur: { ad: "MUIS (Singapore)", f: 20, y: 18, ek: [0, 0, 1, 0, 1, 0] },
  isna: { ad: "ISNA (North America)", f: 15, y: 15, ek: [0, 0, 1, 0, 0, 0] },
  aycem: { ad: "Moonsighting Committee", hazir: "MoonsightingCommittee" },
  rusya: { ad: "Russia (DUM)", f: 16, y: 15, ek: [0, 0, 1, 0, 0, 0] },
  ortaasya: { ad: "Central Asia (15° / 15°)", f: 15, y: 15, ek: [0, -3, 3, 2.5, 3, 0] },
  fransa: { ad: "France (12° / 12°)", f: 12, y: 12, ek: [0, 0, 1, 0, 0, 0] },
  tahran: { ad: "Tehran (Shia)", f: 17.7, y: 14, m: 4.5 },
};
const ULKE_YONTEM = { SA: "ummulkura", YE: "ummulkura", BH: "ummulkura", AE: "dubai", KW: "kuveyt", QA: "katar", OM: "umman", JO: "urdun", EG: "misir", SD: "misir", SY: "misir", LB: "misir", PS: "misir", IL: "misir", LY: "misir", IQ: "misir", MA: "fas", EH: "fas", DZ: "cezayir", TN: "tunus", PK: "karaci", IN: "karaci", BD: "karaci", AF: "karaci", LK: "karaci", NP: "karaci", ID: "kemenag", MY: "jakim", BN: "singapur", SG: "singapur", US: "isna", CA: "isna", RU: "rusya", KZ: "ortaasya", KG: "ortaasya", UZ: "ortaasya", TJ: "ortaasya", TM: "ortaasya", FR: "fransa", IR: "tahran", TR: "diyanet", CY: "diyanet", AZ: "diyanet", GE: "diyanet", BA: "diyanet", RS: "diyanet", ME: "diyanet", MK: "diyanet", AL: "diyanet", XK: "diyanet", BG: "diyanet", RO: "diyanet", GR: "diyanet", UA: "diyanet", MD: "diyanet", DE: "diyanet", AT: "diyanet", CH: "diyanet", NL: "diyanet", BE: "diyanet" };
/* Aynı açıyı kullanıp payı farklı olan ülkeler (yalnızca ülkenin kendi yöntemi seçiliyken) */
const ULKE_EK = { UZ: () => [-3, 0, 0, -0.5, 3.5, 2.5], KZ: (v) => (v.enlem >= 48 ? [0, -5, 5, 5.5, 5, 0] : null) };
const HANEFI_ULKE = "PK IN BD AF NP KZ KG UZ TJ TM RU".split(" ");
const yontemOto = (v) => ULKE_YONTEM[v.ulke] || "mwl", yontemKod = (v) => (YONTEM[v.yontem] ? v.yontem : yontemOto(v));

const hmYaz = (d) => (d && !isNaN(d) ? `${ikiHane(d.getHours())}:${ikiHane(d.getMinutes())}` : null);
/* Bir konum için "bas" gününden başlayarak n günlük vakit üretir (biçim Diyanet kayıtlarıyla aynı) */
function vakitHesapla(v, bas, n) {
  const kod = yontemKod(v), y = YONTEM[kod], yer = new adhan.Coordinates(v.enlem, v.boylam), liste = [], ekle = v.fark || {}, hanefi = v.asr ? v.asr === 2 : HANEFI_ULKE.includes(v.ulke);
  for (let i = 0; i < n; i++) {
    const g = new Date(bas.getFullYear(), bas.getMonth(), bas.getDate() + i);
    let p; if (y.hazir) p = adhan.CalculationMethod[y.hazir](); else { p = adhan.CalculationMethod.Other(); p.fajrAngle = y.f; if (y.d) { const h = hicri(g); p.ishaInterval = y.ram && h && h.a === 9 ? y.ram : y.d; } else p.ishaAngle = y.y; if (y.m) p.maghribAngle = y.m; const e = (kod === yontemOto(v) && ULKE_EK[v.ulke] && ULKE_EK[v.ulke](v)) || y.ek || [0, 0, 0, 0, 0, 0]; p.methodAdjustments = { fajr: e[0], sunrise: e[1], dhuhr: e[2], asr: e[3], maghrib: e[4], isha: e[5] }; }
    p.madhab = hanefi ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi; p.highLatitudeRule = Math.abs(v.enlem) > 48 ? adhan.HighLatitudeRule.TwilightAngle : adhan.HighLatitudeRule.MiddleOfTheNight; /* kuzeyde açıya göre: Kazakistan'ın resmî yaz vakitleriyle aynı sonucu verir */ p.polarCircleResolution = adhan.PolarCircleResolution.AqrabYaum;
    p.adjustments = { fajr: ekle.imsak || 0, sunrise: ekle.gunes || 0, dhuhr: ekle.ogle || 0, asr: ekle.ikindi || 0, maghrib: ekle.aksam || 0, isha: ekle.yatsi || 0 };
    const t = new adhan.PrayerTimes(yer, g, p), s = { tarih: evTarihAnahtar(g), imsak: hmYaz(t.fajr), gunes: hmYaz(t.sunrise), ogle: hmYaz(t.dhuhr), ikindi: hmYaz(t.asr), aksam: hmYaz(t.maghrib), yatsi: hmYaz(t.isha) };
    if (s.imsak && s.gunes && s.ogle && s.ikindi && s.aksam && s.yatsi) liste.push(s);
  }
  return liste;
}

/* ---------- Şehir listesi ---------- */
const sadeAd = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ə/g, "e").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "").replace(/ٱ/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ß/g, "ss").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/đ/g, "d").replace(/ł/g, "l").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
let _shr = {};
function sehirler(u) { // [{ad, enlem, boylam, sapma, ara}]
  if (_shr[u]) return _shr[u]; const h = (window.SEHIRLER || {})[u]; if (!h) return []; const yb = (window.YEREL_AD && YEREL_AD[Dil.simdi]) || {};
  return (_shr[u] = h.split(";").map((s) => { const [ad, la, lo, sp] = s.split("|"), y = yb[u + ":" + ad]; return { ad: y || ad, enlem: la / 100, boylam: lo / 100, sapma: +sp, ara: sadeAd(ad) + (y ? " " + sadeAd(y) : "") }; }));
}
const KIRIL = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", ә: "a", ғ: "gh", қ: "q", ң: "ng", ө: "o", ұ: "u", ү: "u", і: "i", һ: "h", ў: "o", ҳ: "h", ҷ: "j", ӣ: "i", ӯ: "u" };
const kiril = (q) => q.toLowerCase().replace(/(^|[\s-]|[аеёиоуыэюяъь])е/g, "$1ye").replace(/[\u0400-\u04ff]/g, (c) => (c in KIRIL ? KIRIL[c] : c)); // "Казань" → "kazan"
function sehirBul(u, q) { const l = sehirler(u), a = sadeAd(/[\u0400-\u04ff]/.test(q) ? kiril(q) : q); if (!a) return l.slice(0, 30); const b = [], o = []; for (const s of l) { const i = s.ara.indexOf(a); if (i === 0) b.push(s); else if (i > 0 && (s.ara[i - 1] === " " || a.length > 2)) o.push(s); if (b.length >= 30) break; } return b.concat(o).slice(0, 30); }
/* Ülkeyi telefonun saat diliminden ve dilinden tahmin eder */
function ulkeTahmin() { let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} for (const p of (window.SAAT_ULKE || "").split(";")) { const [u, l] = p.split(":"); if (l && l.split(",").includes(z)) return u; } const m = /[-_]([A-Z]{2})\b/.exec(Dil.telefon); return m ? m[1] : "TR"; }
