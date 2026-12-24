/* Ezan vakitleri: sayfa, konum seçimi, bildirimler ve ana ekran kutusu (widget).
   Diyanet vakitleri: ezanvakti.emushaf.net. İnternet yoksa ya da başka ülkede hesap: hesap.js */
"use strict";
const EV_API = "https://ezanvakti.emushaf.net";
const EV_SIRA = ["imsak", "gunes", "ogle", "ikindi", "aksam", "yatsi"];
const EV_ALAN = { imsak: "Imsak", gunes: "Gunes", ogle: "Ogle", ikindi: "Ikindi", aksam: "Aksam", yatsi: "Yatsi" };
/* Diyanet'in ülke numaraları (KK: Kuzey Kıbrıs, yalnızca Türkçe arayüzde ayrı gösterilir) */
const DIYANET_ULKE = {};
"KK1,TR2,MC3,NL4,AZ5,EE6,HU7,IT8,BA9,VA10,BE11,SE12,DE13,SK14,GB15,CZ16,AD17,XK18,SI19,LV20,FR21,GR22,ES23,MT24,AL25,DK26,RS27,MK28,HR30,LU31,IE32,US33,ME34,AT35,NO36,RO37,LI38,PL39,UA40,FI41,LB42,BG44,PT45,MD46,LT47,GL48,CH49,BM51,CA52,MX53,BS54,MW55,VU56,CO57,GD58,AU59,MN60,CN61,GE62,GQ63,SA64,BI65,CW66,ZA67,PR68,PE69,HT70,TG71,DO72,LR73,LK74,UG75,NP76,PK77,GA79,CF80,RW81,GY82,BO83,NE84,FM85,DZ86,MQ87,KM88,PA89,AG90,BF91,KZ92,AE93,QA94,ET95,TT96,BN97,MG98,GT99,MO100,TJ101,SN102,MV103,AM104,HN105,MR106,MY107,TW108,GM109,TZ110,GN111,RE112,HK113,KE114,NC115,JP116,ID117,TN118,JM119,CI120,IS122,DM123,IQ124,AI125,PH126,NG127,KR128,SD129,TO130,UZ131,BH132,KW133,LA134,VN135,LC136,TH137,SC138,EC139,AO140,NI141,KP142,GH143,CV144,MA145,BR146,MS147,YE148,PW149,SO150,MZ151,ML152,AW153,MM154,BT155,TD156,YT157,ZM158,TM159,DJ160,KH161,CR162,SJ163,MU164,SV165,AF166,BW167,KG168,GU169,SZ170,GP171,SR172,OM173,LS174,ER175,TL176,BD177,NU178,SG179,CD180,BJ181,BZ182,PN183,CM184,PG185,VE186,IN187,BB188,EG189,SY191,JO192,NZ193,PY194,NA196,FJ197,WS198,AR199,CL200,UY201,IR202,LY203,PS204,RU207,BY208,CU209".split(",").forEach((x) => (DIYANET_ULKE[x.slice(0, 2)] = x.slice(2)));

let evSayac = null, evYukleniyor = false;
const ikiHane = (n) => String(n).padStart(2, "0"), vAd = (k) => T("v_" + k);
const evTarihAnahtar = (d) => `${ikiHane(d.getDate())}.${ikiHane(d.getMonth() + 1)}.${d.getFullYear()}`;
function evZaman(gun, saat) { const [g, a, y] = gun.split(".").map(Number), [s, d] = String(saat).slice(0, 5).split(":").map(Number); return new Date(y, a - 1, g, s, d, 0); }

function evVeri() { // eksik alanları yerinde tamamlar (başka yerlerdeki bağlar bozulmasın diye yeni nesne üretmez)
  const v = V.vakit || (V.vakit = {});
  const v0 = { sehirId: null, sehirAdi: "", ilceId: null, ilceAdi: "", gunler: [], alinma: null, onceDk: 0, kaynak: "diyanet", ulke: "TR", yontem: "", asr: 0, hicriFark: 0, ses: "tini" };
  for (const k in v0) if (v[k] === undefined) v[k] = v0[k];
  v.bildirim = v.bildirim || {}; for (const k of EV_SIRA) if (v.bildirim[k] === undefined) v.bildirim[k] = false; v.fark = v.fark || {};
  return v;
}
const evHazir = (v) => (v.kaynak === "hesap" ? v.enlem !== undefined : !!v.ilceId);
const yerAdi = (v) => (v.kaynak === "hesap" ? v.ilceAdi : adDuzelt(v.ilceAdi)), adDuzelt = (s) => (s && s === s.toLocaleUpperCase("tr") ? s.toLocaleLowerCase("tr").replace(/(^|[\s(/-])(\S)/g, (m, a, b) => a + b.toLocaleUpperCase("tr")) : s || "");
function yerUzun(v) { const a = yerAdi(v), b = v.kaynak === "hesap" ? ulkeAdi(v.ulke) : adDuzelt(v.sehirAdi); return b && b !== a ? `${a}, ${b}` : a; }
/* Telefonda duran Diyanet listesi (veri/ilceler.js): [{no, ad, il: [{no, ad, enlem, boylam}]}]. 2: Türkiye, 1: KKTC */
const _liste = {};
function diyListe(no) { return _liste[no] || (_liste[no] = window.ILCELER && ILCELER[no] ? ILCELER[no].split(";").map((x) => { const [a, b] = x.split(":"), [n, ad] = a.split("|"); return { no: n, ad, il: b.split(",").map((y) => { const p = y.split("|"); return { no: p[0], ad: p[1], enlem: p[2] / 100, boylam: p[3] / 100 }; }) }; }) : []); }
function diyYer(id) { for (const no of [2, 1]) for (const p of diyListe(no)) { const y = p.il.find((x) => x.no === String(id)); if (y) return y; } return null; }
/* Seçili yerin koordinatı: hesapta ve kıblede kullanılır. Türkiye'de ilçenin, bulunamazsa ilin merkezi. */
function yerKoor(v) { if (v.enlem !== undefined) return { enlem: v.enlem, boylam: v.boylam, sapma: v.sapma || 0 }; const y = v.ilceId && diyYer(v.ilceId); if (y) return { enlem: y.enlem, boylam: y.boylam, sapma: 6 }; const k = IL_KONUM[v.sehirAdi]; return k ? { enlem: k[0], boylam: k[1], sapma: 6 } : null; }

const evGetir = (yol) => jsonAl(EV_API + yol);

async function evVakitleriIndir(sessiz) {
  const v = evVeri(); if (!evHazir(v) || evYukleniyor) return;
  const dun = new Date(); dun.setDate(dun.getDate() - 1);
  if (v.kaynak === "hesap") { v.gunler = vakitHesapla(v, dun, 45); v.alinma = new Date().toISOString(); v.yaklasik = false; kaydet(); evBildirimKur(); kutuYaz(); if (!sessiz) toast(T("guncellendi")); if (sayfa === "vakit") ciz(); return; }
  evYukleniyor = true; let oldu = false;
  try {
    const d = await evGetir("/vakitler/" + v.ilceId), g = d.map((x) => { const o = { tarih: x.MiladiTarihKisa, hicri: x.HicriTarihUzun || "", kible: x.KibleSaati || "" }; for (const k of EV_SIRA) o[k] = x[EV_ALAN[k]]; return o; });
    if (!g.length) throw new Error("boş"); v.gunler = g; v.alinma = new Date().toISOString(); v.yaklasik = false; oldu = true;
  } catch (e) {
    // İndirilemediyse: elde ileriye dönük resmî vakit varsa ona dokunma; yoksa ilçeye göre telefonda hesapla
    const k = yerKoor(v); if (!evIleri(v).length && k) { v.gunler = vakitHesapla(Object.assign({}, v, k, { yontem: "diyanet", asr: 1, fark: {} }), dun, 35); v.yaklasik = true; }
  } finally {
    evYukleniyor = false; kaydet(); evBildirimKur(); kutuYaz();
    if (!sessiz) toast(T(oldu ? "guncellendi" : "alinamadi")); if (sayfa === "vakit" && !modalAcik) ciz();
  }
}
const evIleri = (v) => { const b = new Date(); b.setHours(0, 0, 0, 0); return v.gunler.filter((g) => evZaman(g.tarih, "00:00") >= b); };
function evGuncelMi() { const v = evVeri(); return !evHazir(v) || (v.kaynak !== "hesap" && !v.yaklasik && evIleri(v).length >= 12); }
const evBugun = () => evVeri().gunler.find((g) => g.tarih === evTarihAnahtar(new Date()));
function evSonraki() { const s = new Date(); for (const g of evVeri().gunler) for (const k of EV_SIRA) { const z = evZaman(g.tarih, g[k]); if (z > s) return { anahtar: k, ad: vAd(k), zaman: z, gun: g }; } return null; }
function evSuanki() { const g = evBugun(); if (!g) return null; const s = new Date(); let son = null; for (const k of EV_SIRA) if (evZaman(g.tarih, g[k]) <= s) son = k; return son; }
const evKalan = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return `${ikiHane(Math.floor(t / 3600))}:${ikiHane(Math.floor((t % 3600) / 60))}:${ikiHane(t % 60)}`; };

/* ---------- Sayfa ---------- */
function vakitSayfasi() {
  baslik(""); clearInterval(evSayac); const v = evVeri(); if (!evHazir(v)) return evKonumSec();
  const g = evBugun(), son = evSonraki(), suan = evSuanki(); let h = "", hedef = null;
  if (!g) h += `<div class="ust-bosluk"></div><div class="kart bos">${evYukleniyor ? T("indiriliyor") : T("vakitYok")}<br><br><button class="btn" id="evYenile">${T("indir")}</button></div>`;
  else {
    const gk = gokKarti(g, son, suan); hedef = gk.hedef; h += gk.html + `<div class="kart vk-kart">`; const simdi = new Date();
    for (const k of EV_SIRA) { const gecti = evZaman(g.tarih, g[k]) <= simdi; h += `<div class="vk ${suan === k ? "vk-bu" : gecti ? "vk-gecti" : ""} ${son && son.anahtar === k && son.gun === g ? "vk-sira" : ""}"><span class="vk-i">${ik("v_" + k)}</span><span class="vk-a">${vAd(k)}</span><b>${saatY(g[k])}</b><button class="vk-z ${v.bildirim[k] ? "acik" : ""}" data-k="${k}" aria-pressed="${!!v.bildirim[k]}" aria-label="${T("bilBaslik")}: ${vAd(k)}">${ik(v.bildirim[k] ? "zil" : "zilyok")}</button></div>`; }
    h += `</div>`; if (v.yaklasik) h += `<p class="uyari">${T("yaklasik")}</p>`;
  }
  h += ramazanKarti() + kutuKarti() + diniGunKarti();
  h += `<div class="kart"><h3>${ik("zil")}${T("bilBaslik")}</h3><p class="not-kutu">${T(LN() ? "bilNot" : "bilYalniz")}</p><label>${T("bilNeZaman")}</label><div class="secim" id="evOnce">${[0, 5, 10, 15, 30, 45].map((d) => `<button data-d="${d}" class="${v.onceDk === d ? "sec" : ""}">${d ? T("dkOnce", d) : T("vaktinde")}</button>`).join("")}</div>
    <label>${T("bilSes")}</label><div class="secim" id="evSes">${[["tini", "sesTini"], ["telefon", "sesTel"], ["sessiz", "sesYok"]].map(([k, a]) => `<button data-s="${k}" class="${v.ses === k ? "sec" : ""}">${T(a)}</button>`).join("")}</div>${v.ses === "telefon" && KT() && KT().sesAyari ? `<p class="not-kutu ust">${T("sesSecNot")}</p><button class="btn ikincil" id="sesSec">${ik("zil")}${T("sesSec")}</button>` : ""}<div id="tamVakit"></div></div>`;
  h += `<div class="ikili"><button class="btn ikincil" id="evAylik">${ik("takvim")}${T("aylik")}</button><button class="btn ikincil" id="evDegis">${ik("yer")}${T("konumDegis")}</button></div>`;
  h += `<p class="not-kutu ortala">${v.kaynak === "hesap" || v.yaklasik ? T("kaynakH", v.yaklasik ? "Diyanet" : YONTEM[yontemKod(v)].ad) : T("kaynakD", v.alinma ? tarihYaz(new Date(v.alinma)) : "–")}${v.kaynak === "hesap" ? "" : ` <button class="link" id="evYenile2">${T("yenile")}</button>`}</p>`;
  $("#icerik").innerHTML = h;
  for (const [q, f] of [["#evYenile", () => evVakitleriIndir(false)], ["#evYenile2", () => evVakitleriIndir(false)], ["#evDegis", evKonumSec], ["#gkYer", evKonumSec], ["#evAylik", aylikAc], ["#gkKible", kibleAc], ["#gkPay", vakitPaylas], ["#kutuEkle", kutuEkle], ["#sesSec", sesSec]]) { const e = $(q); if (e) e.onclick = f; }
  diniGunBagla(); tamVakitKarti();
  $$(".vk-z").forEach((b) => (b.onclick = async () => { const k = b.dataset.k; v.bildirim[k] = !v.bildirim[k]; if (v.bildirim[k] && LN() && !(await evBildirimIzni())) v.bildirim[k] = false; else toast(T(v.bildirim[k] ? "bilAcildi" : "bilKapandi", vAd(k))); kaydet(); evBildirimKur(); ciz(); }));
  $$("#evOnce button").forEach((b) => (b.onclick = () => { v.onceDk = +b.dataset.d; kaydet(); evBildirimKur(); ciz(); }));
  $$("#evSes button").forEach((b) => (b.onclick = () => { v.ses = b.dataset.s; kaydet(); evBildirimKur(); ciz(); if (v.ses === "tini") tiniCal(); }));
  if (hedef) { const yaz = () => { const el = $("#evSayac"); if (!el || sayfa !== "vakit") return clearInterval(evSayac); const k = hedef - new Date(); if (k <= 0) { clearInterval(evSayac); if (!modalAcik) ciz(); } else el.textContent = evKalan(k); }; evSayac = setInterval(yaz, 1000); }
  if (!evGuncelMi() && !(v._deneme && Date.now() - v._deneme < 60000)) { v._deneme = Date.now(); evVakitleriIndir(true); }
}
function aylikAc() {
  const v = evVeri(), b = evTarihAnahtar(new Date()), rm = evIleri(v).some((x) => ramazanGunu(evZaman(x.tarih, "12:00")));
  modalAc(`<h2>${T("aylik")} · ${kacis(yerAdi(v))}</h2><div class="ev-tablo ${saat12() ? "dar" : ""}"><div class="ev-th"><span>${T("tarih")}</span>${EV_SIRA.map((k) => `<span>${vAd(k)}</span>`).join("")}</div>${evIleri(v).slice(0, 31).map((x) => { const d = evZaman(x.tarih, "12:00"), r = rm && ramazanGunu(d); return `<div class="ev-tr ${x.tarih === b ? "ev-bugun" : ""} ${r ? "ev-ram" : ""}"><span>${tarihYaz(d, { day: "numeric", month: "short" })}${r ? `<small>${r}</small>` : ""}</span>${EV_SIRA.map((k) => `<span>${saatKisa(x[k])}</span>`).join("")}</div>`; }).join("")}</div><button class="btn" id="mTamam">${T("kapat")}</button>`); $("#mTamam").onclick = modalKapat;
}

/* ---------- Konum seçimi ---------- */
let _ulkeler = null; const _diy = {};
function evKonumSec() {
  clearInterval(evSayac); const v = evVeri(), ilk = !evHazir(v); baslik(T("konumSec"), !ilk && (() => ciz())); if (!ilk) { altSayfa = true; temaUygula(); }
  if (!_ulkeler) { const c = new Intl.Collator(Dil.yerel); _ulkeler = ["TR", ...Object.keys(window.SEHIRLER || {})].map((k) => [k, ulkeAdi(k)]).sort((a, b) => c.compare(a[1], b[1])); if (Dil.simdi === "tr") _ulkeler.unshift(["KK", "Kuzey Kıbrıs (KKTC)"]); }
  let ulke = ilk ? ulkeTahmin() : v.ulke, kay = ilk ? (Dil.simdi === "tr" || ulke === "TR" ? "diyanet" : "hesap") : v.kaynak; if (!_ulkeler.some(([k]) => k === ulke)) ulke = "TR";
  $("#icerik").innerHTML = `<div class="kart"><h3>${ik("yer")}${T("konumSor")}</h3><label for="uSec">${T("ulke")}</label><select id="uSec">${_ulkeler.map(([k, a]) => `<option value="${k}" ${k === ulke ? "selected" : ""}>${kacis(a)}</option>`).join("")}</select><div id="kayAlan"></div><div id="yerAlan"></div></div><p class="not-kutu ortala">${T("gizliNot")}</p>`;
  const kur = () => {
    const diy = !!DIYANET_ULKE[ulke], tr = ulke === "TR" || ulke === "KK"; if (tr) kay = "diyanet"; else if (!diy) kay = "hesap";
    $("#kayAlan").innerHTML = tr || !diy ? "" : `<label>${T("kaynakSec")}</label><div class="secim">${(Dil.simdi === "tr" ? [["diyanet", "kaynakDiy"], ["hesap", "kaynakYer"]] : [["hesap", "kaynakYer"], ["diyanet", "kaynakDiy"]]).map(([k, a]) => `<button data-k="${k}" class="${kay === k ? "sec" : ""}">${T(a)}</button>`).join("")}</div>`;
    $$("#kayAlan button").forEach((b) => (b.onclick = () => { kay = b.dataset.k; kur(); })); (kay === "hesap" ? hesapYeri : diyanetYeri)(v, ulke);
  };
  $("#uSec").onchange = (e) => { ulke = e.target.value; if (ulke !== "TR" && ulke !== "KK") kay = Dil.simdi === "tr" ? "diyanet" : "hesap"; kur(); }; kur();
}
function yerSecildi(v, o) { Object.assign(v, { enlem: undefined, boylam: undefined, sapma: undefined, gunler: [], yaklasik: false, _deneme: 0, bilImza: "" }, o); kaydet(); altSayfa = false; evVakitleriIndir(true); ciz(); window.scrollTo(0, 0); }
function hesapYeri(v, ulke) {
  $("#yerAlan").innerHTML = `<label for="sAra">${T("sehirAra")}</label><input id="sAra" type="search" autocomplete="off" placeholder="${kacis((sehirler(ulke)[0] || { ad: "" }).ad)}"><div class="s-liste" id="sListe"></div>`;
  const yaz = () => { const l = sehirBul(ulke, $("#sAra").value); $("#sListe").innerHTML = l.length ? l.map((s, i) => `<button data-i="${i}">${ik("yer")}<span>${kacis(s.ad)}</span></button>`).join("") : `<p class="not-kutu">${T("sehirYok")}</p>`; $$("#sListe button").forEach((b) => (b.onclick = () => { const s = l[+b.dataset.i]; yerSecildi(v, { ulke, kaynak: "hesap", sehirId: null, sehirAdi: "", ilceId: null, ilceAdi: s.ad, enlem: s.enlem, boylam: s.boylam, sapma: s.sapma }); })); };
  $("#sAra").oninput = yaz; yaz();
}
async function diyanetYeri(v, ulke) {
  const no = DIYANET_ULKE[ulke], al = $("#yerAlan"); al.innerHTML = `<p class="not-kutu">${T("yukleniyor")}</p>`;
  const buMu = () => $("#yerAlan") === al && $("#uSec").value === ulke && !$("#sAra");
  try {
    const hz = diyListe(no); if (hz.length && !_diy[no]) { _diy[no] = hz.map((p) => ({ SehirID: p.no, SehirAdi: p.ad })); for (const p of hz) _diy["i" + p.no] = p.il.map((y) => ({ IlceID: y.no, IlceAdi: y.ad })); }
    const sh = _diy[no] || (_diy[no] = await evGetir("/sehirler/" + no)); if (!buMu()) return; const en = Dil.simdi !== "tr", sAd = (s) => (en && ulke !== "TR" ? s.SehirAdiEn : s.SehirAdi) || s.SehirAdi, iAd = (s) => (en && ulke !== "TR" ? s.IlceAdiEn : s.IlceAdi) || s.IlceAdi, tek = sh.length === 1;
    al.innerHTML = `${ulke === "TR" ? `<p class="not-kutu">${T("ilNot")}</p>` : ""}<div ${tek ? "hidden" : ""}><label for="evIl">${T(ulke === "TR" ? "il" : "bolge")}</label><select id="evIl"><option value="">${T(ulke === "TR" ? "ilSec" : "bolge")}</option>${sh.map((s) => `<option value="${s.SehirID}" ${tek || s.SehirID === v.sehirId ? "selected" : ""}>${kacis(adDuzelt(sAd(s)))}</option>`).join("")}</select></div><label for="evIlce">${T(ulke === "TR" ? "ilce" : "sehir")}</label><select id="evIlce" disabled><option>${T(ulke === "TR" ? "onceIl" : "bolge")}</option></select><button class="btn" id="evKaydet" style="margin-top:16px" disabled>${T("kaydetIndir")}</button>`;
    let ilceler = [];
    const doldur = async () => {
      const id = $("#evIl").value; $("#evKaydet").disabled = true; if (!id) return; $("#evIlce").innerHTML = `<option>${T("yukleniyor")}</option>`; const l = _diy["i" + id] || (_diy["i" + id] = await evGetir("/ilceler/" + id)); if (!buMu() || $("#evIl").value !== id) return;
      const il = sh.find((s) => s.SehirID === id); ilceler = l.slice().sort((a, b) => (b.IlceAdi === il.SehirAdi) - (a.IlceAdi === il.SehirAdi) || iAd(a).localeCompare(iAd(b), "tr")); $("#evIlce").innerHTML = ilceler.map((x) => `<option value="${x.IlceID}" ${x.IlceID === v.ilceId ? "selected" : ""}>${kacis(adDuzelt(iAd(x)))}</option>`).join(""); $("#evIlce").disabled = false; $("#evKaydet").disabled = false;
    };
    $("#evIl").onchange = () => doldur().catch(() => toast(T("ilceYok"))); if ($("#evIl").value) doldur().catch(() => toast(T("ilceYok")));
    $("#evKaydet").onclick = () => { const s = sh.find((x) => x.SehirID === $("#evIl").value), i = ilceler.find((x) => x.IlceID === $("#evIlce").value); if (!s || !i) return; const o = { ulke, kaynak: "diyanet", sehirId: s.SehirID, sehirAdi: ulke === "TR" || ulke === "KK" ? s.SehirAdi : sAd(s), ilceId: i.IlceID, ilceAdi: iAd(i) };
      if (ulke !== "TR" && ulke !== "KK") { const q = sadeAd(o.ilceAdi), m = sehirler(ulke).find((x) => x.ara === q || x.ara.split(" ")[0] === q); if (m) Object.assign(o, { enlem: m.enlem, boylam: m.boylam, sapma: m.sapma }); if (tek) o.sehirAdi = ulkeAdi(ulke); } yerSecildi(v, o); };
  } catch (e) { if (buMu()) { al.innerHTML = `<p class="uyari">${T("listeYok")}. ${T("internetGerek")}.</p><button class="btn ikincil" id="yYine">${T("yenile")}</button>`; $("#yYine").onclick = () => diyanetYeri(v, ulke); } }
}

/* ---------- Bildirimler (telefona kurulu uygulamada) ---------- */
const LN = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
const KANALLAR = { tini: { id: "vakit_tini", sound: "vakit_tini.wav" }, telefon: { id: "vakit_telefon" }, sessiz: { id: "vakit_sessiz" } };
async function evBildirimIzni() { try { let d = await LN().checkPermissions(); if (d.display !== "granted") d = await LN().requestPermissions(); if (d.display !== "granted") { toast(T("bilIzinYok")); return false; } return true; } catch (e) { return false; } }
async function kanalKur(v) { const kn = KANALLAR[v.ses] || KANALLAR.tini; try { await LN().createChannel(Object.assign({ name: T("bilBaslik") + (v.ses === "tini" ? "" : ` (${T(v.ses === "sessiz" ? "sesYok" : "sesTel")})`), importance: v.ses === "sessiz" ? 2 : 4, visibility: 1, vibration: v.ses !== "sessiz" }, kn)); } catch (e) {} return kn; }
/* Telefonun kanal ayarını açar: kullanıcı orada kendi ses dosyasını (ör. ezan kaydı) seçebilir */
async function sesSec() { const kn = await kanalKur(evVeri()); try { await KT().sesAyari({ kanal: kn.id }); } catch (e) {} }
let _bilKuyruk = Promise.resolve();
function evBildirimKur() { _bilKuyruk = _bilKuyruk.then(_bilKur, _bilKur); return _bilKuyruk; }
async function _bilKur() {
  const L = LN(); if (!L) return; const v = evVeri(), acik = EV_SIRA.filter((k) => v.bildirim[k]), ileri = evIleri(v);
  // "Tam vaktinde" izni yoksa bildirimi izinsiz türden kur: yoksa eklenti kullanıcıyı habersizce telefon ayarına atıyor. İzni aşağıdaki kart açıklayarak ister.
  let tam = true; try { tam = (await L.checkExactNotificationSetting()).exact_alarm === "granted"; } catch (e) {}
  // Ayar ve vakitler değişmediyse yeniden kurma (30 günlük bildirim kurmak pahalı)
  const imza = [tam, Dil.simdi, acik.join(), v.onceDk, v.ses, saat12(), v.ilceId, v.ilceAdi, ileri.length ? ileri[ileri.length - 1].tarih : "", ileri[0] ? EV_SIRA.map((k) => ileri[Math.min(3, ileri.length - 1)][k]).join() : "", evTarihAnahtar(new Date()).slice(0, 5)].join("|"); if (v.bilImza === imza) return;
  try {
    const b = await L.getPending(), eski = (b.notifications || []).filter((n) => n.id >= 1000 && n.id < 3000).map((n) => ({ id: n.id })); if (eski.length) await L.cancel({ notifications: eski });
    if (!acik.length) { v.bilImza = imza; kaydet(); return; } if ((await L.checkPermissions()).display !== "granted") return;
    const kn = await kanalKur(v);
    const simdi = new Date(), liste = []; let id = 1000;
    for (const g of ileri) for (const k of acik) { const z = new Date(evZaman(g.tarih, g[k]).getTime() - v.onceDk * 60000); if (z <= simdi || z - simdi > 30 * 864e5 || liste.length >= 180) continue; const o = { id: id++, title: v.onceDk ? T("bOnce", vAd(k), v.onceDk) : T("bVakit", vAd(k)), body: `${yerAdi(v)} · ${vAd(k)}: ${saatY(g[k])}`, schedule: { at: z, allowWhileIdle: true }, channelId: kn.id, smallIcon: "ic_stat_cami", iconColor: "#0E4D3A", isExactNotification: tam }; if (kn.sound) o.sound = kn.sound; liste.push(o); }
    if (liste.length) await L.schedule({ notifications: liste }); v.bilImza = imza; kaydet();
  } catch (e) { /* bildirim kurulamazsa uygulama çalışmaya devam eder */ }
}
/* Android 12+: "Alarmlar ve hatırlatıcılar" izni kapalıysa bildirim gecikebilir; kullanıcıya söyle */
async function tamVakitKarti() { const L = LN(), v = evVeri(); if (!L || !L.checkExactNotificationSetting || !Object.values(v.bildirim).some(Boolean)) return; try { const d = await L.checkExactNotificationSetting(); const k = $("#tamVakit"); if (!k || d.exact_alarm === "granted") return; k.innerHTML = `<div class="uyari-kutu"><b>${T("tamBaslik")}</b><p>${T("tamNot")}</p><button class="btn kucuk" id="tamAc">${T("tamAc")}</button></div>`; $("#tamAc").onclick = async () => { try { await L.changeExactNotificationSetting(); } catch (e) {} v.bilImza = ""; await evBildirimKur(); ciz(); }; } catch (e) {} }
function tiniCal() { try { const a = new Audio("ses/vakit_tini.mp3"); a.volume = 0.7; a.play().catch(() => {}); } catch (e) {} }

/* ---------- Ana ekran kutusu (widget) ---------- */
const KT = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.VakitKutusu;
let kutuVar = false, kutuDestek = false;
function kutuYaz() {
  const K = KT(); if (!K) return; const v = evVeri();
  const d = { yer: evHazir(v) ? yerAdi(v) : "", adlar: EV_SIRA.map(vAd), vaktine: T("vaktine", "%s"), bos: T("wgBos"), on2: saat12(), sagdan: Dil.rtl, gunler: evIleri(v).slice(0, 35).map((g) => { const z = evZaman(g.tarih, "12:00"); return [`${z.getFullYear()}-${ikiHane(z.getMonth() + 1)}-${ikiHane(z.getDate())}`, ...EV_SIRA.map((k) => g[k])]; }) };
  try { Promise.resolve(K.guncelle({ veri: JSON.stringify(d) })).catch(() => {}); } catch (e) {}
}
const kutuKarti = () => (!KT() || kutuVar || !kutuDestek || V.ayar.kutuKapat ? "" : `<div class="kart kutu-k"><span class="kutu-i">${ik("kutu")}</span><div><b>${T("wgBaslik")}</b><small>${T("wgNot")}</small></div><button class="btn kucuk" id="kutuEkle">${T("ekle")}</button></div>`);
async function kutuBak() { const K = KT(); if (!K) return; try { const d = await K.durum(), eski = kutuKarti(); kutuVar = d.sayi > 0; kutuDestek = !!d.destek; if (eski !== kutuKarti() && sayfa === "vakit" && !altSayfa && !modalAcik) ciz(); } catch (e) {} }
async function kutuEkle() { kutuYaz(); try { const d = await KT().ekle(); if (!d || !d.destek) toast(T("wgOlmaz")); } catch (e) { toast(T("wgOlmaz")); } setTimeout(kutuBak, 4000); }
