/* Borç defteri, kaza takibi ve ayarlar */
"use strict";
const PARALAR = "TRY USD EUR GBP CHF CAD AUD NZD RUB UAH KZT KGS UZS TJS TMT AZN GEL AMD BAM ALL MKD RSD RON BGN PLN CZK HUF DKK SEK NOK ISK SAR AED QAR KWD BHD OMR JOD IQD SYP LBP EGP LYD TND DZD MAD SDG YER ILS IRR PKR INR BDT LKR NPR AFN MVR IDR MYR SGD BND PHP THB VND CNY HKD TWD JPY KRW NGN GHS XOF XAF KES TZS UGX ETB SOS DJF GMD SLE GNF MRU ZAR MUR BRL ARS MXN CLP COP PEN".split(" ");
const ULKE_PARA = {}; "TRTRY USUSD GBGBP CHCHF CACAD AUAUD NZNZD RURUB UAUAH KZKZT KGKGS UZUZS TJTJS TMTMT AZAZN GEGEL AMAMD BABAM ALALL MKMKD RSRSD RORON BGBGN PLPLN CZCZK HUHUF DKDKK SESEK NONOK ISISK SASAR AEAED QAQAR KWKWD BHBHD OMOMR JOJOD IQIQD SYSYP LBLBP EGEGP LYLYD TNTND DZDZD MAMAD SDSDG YEYER ILILS PSILS IRIRR PKPKR ININR BDBDT LKLKR NPNPR AFAFN MVMVR IDIDR MYMYR SGSGD BNBND PHPHP THTHB VNVND CNCNY HKHKD TWTWD JPJPY KRKRW NGNGN GHGHS SNXOF MLXOF CIXOF BFXOF NEXOF TGXOF BJXOF CMXAF TDXAF GAXAF KEKES TZTZS UGUGX ETETB SOSOS DJDJF GMGMD SLSLE GNGNF MRMRU ZAZAR MUMUR BRBRL ARARS MXMXN CLCLP COCOP PEPEN".split(" ").forEach((x) => (ULKE_PARA[x.slice(0, 2)] = x.slice(2)));
const anaPara = () => V.ayar.para || "TRY", MADEN = { GRAM: 1, CEYREK: 1 };
const birimAd = (b) => { if (MADEN[b]) return T("u_" + b); try { return new Intl.DisplayNames([Dil.yerel], { type: "currency" }).of(b); } catch (e) { return b; } };
function birimKisa(b) { if (MADEN[b]) return T("u_" + b + "_k"); if (b === "TRY") return "₺"; try { return new Intl.NumberFormat(Dil.yerel, { style: "currency", currency: b, currencyDisplay: "narrowSymbol" }).formatToParts(1).find((p) => p.type === "currency").value; } catch (e) { return b; } }
function birimFmt(m, b) { if (MADEN[b]) return sayiFmt(m, 3) + " " + birimKisa(b); if (b === "TRY") return sayiFmt(m) + " ₺"; try { return new Intl.NumberFormat(Dil.yerel, { style: "currency", currency: b, currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(m); } catch (e) { return sayiFmt(m) + " " + b; } }
const anaFmt = (n) => birimFmt(Math.abs(n) >= 100 || anaPara() === "TRY" ? Math.round(n) : Math.round(n * 100) / 100, anaPara());
function birimler() { const a = anaPara(), l = [a, "USD", "EUR", "GRAM"]; if (a === "TRY") l.push("CEYREK"); for (const k of V.kisiler) for (const e of k.kayitlar) l.push(e.birim); return [...new Set(l)]; }

/* ---------- Hesap: + ise o bana borçlu, - ise ben ona borçluyum ---------- */
function kisiNet(k) { const n = {}; for (const e of k.kayitlar) n[e.birim] = (n[e.birim] || 0) + (e.yon === "verdim" ? e.miktar : -e.miktar); for (const b in n) if (Math.abs(n[b]) < 1e-9) delete n[b]; return n; }
const kurTL = (b) => (b === "TRY" ? 1 : V.kur[b]); // V.kur: bir birimin TL karşılığı (oranları kullanılır)
function anaDeger(m, b) { if (b === anaPara()) return m; const x = kurTL(b), y = kurTL(anaPara()); return x && y ? (m * x) / y : null; }
function netAna(net) { let t = 0, eksik = false; for (const b in net) { const d = anaDeger(net[b], b); if (d === null) eksik = true; else t += d; } return { t, eksik }; }
const esik = () => (anaPara() === "TRY" ? 0.5 : 0.005);

/* ---------- Kurlar ---------- */
async function kurGuncelle(sessiz) {
  let oldu = false; const al = birimler().filter((b) => b !== "TRY");
  try {
    const r = await fetch("https://finans.truncgil.com/today.json", { cache: "no-store" }); if (!r.ok) throw new Error("http"); const d = await r.json(), oku = (a) => { const x = d[a]; const v = x && sayiOku(x["Satış"]); return v > 0 ? v : null; };
    for (const b of al) { const v = b === "GRAM" ? oku("gram-altin") : b === "CEYREK" ? oku("ceyrek-altin") : oku(b); if (v) { V.kur[b] = v; oldu = true; } }
  } catch (e) {}
  if (!oldu || al.some((b) => !MADEN[b] && !V.kur[b])) try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD"), o = (await r.json()).rates; if (o && o.TRY) { for (const b of al) if (!MADEN[b] && o[b] && (!oldu || !V.kur[b])) V.kur[b] = o.TRY / o[b]; oldu = true; }
  } catch (e) {}
  if (oldu) { V.kur.tarih = new Date().toISOString(); kaydet(); if ((sayfa === "borc" || sayfa === "ayar") && !modalAcik && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) ciz(); }
  if (!sessiz) toast(T(oldu ? "kurOk" : "kurHata"));
}
const tarihSaat = (s) => new Date(s).toLocaleString(Dil.yerel, { dateStyle: "short", timeStyle: "short" });

/* ---------- Borçlar ---------- */
let aktifKisi = null;
function borcSayfasi() {
  if (aktifKisi) return kisiSayfasi(); baslik(T("brBaslik")); const top = {}; let alc = 0, brc = 0, eksik = false;
  const l = V.kisiler.map((k) => { const net = kisiNet(k), n = netAna(net); if (n.eksik) eksik = true; for (const b in net) top[b] = (top[b] || 0) + net[b]; if (n.t > 0) alc += n.t; else brc -= n.t; return { k, net, t: n.t }; }).sort((a, b) => Math.abs(b.t) - Math.abs(a.t)), g = alc - brc;
  let h = `<div class="kart ozet"><small>${T("brNet")}</small><div class="buyuk">${g >= 0 ? (g ? "+" : "") : "−"}${anaFmt(Math.abs(g))}</div><div class="satir"><div><small>${T("alacak")}</small><b>${anaFmt(alc)}</b></div><div><small>${T("borcum")}</small><b>${anaFmt(brc)}</b></div></div>${Object.keys(top).length ? `<div class="cipler">${Object.keys(top).map((b) => `<span class="cip">${top[b] > 0 ? "+" : "−"}${birimFmt(Math.abs(top[b]), b)}</span>`).join("")}</div>` : ""}<small class="alt-not">${V.kur.tarih ? T("kurT", tarihSaat(V.kur.tarih)) : T("kurHenuz")}${eksik ? " · " + T("kurEksik") : ""}</small></div>`;
  if (!l.length) h += `<div class="kart bos"><span class="bos-i">${ik("n_borc")}</span><b>${T("brBos")}</b><br>${T("brBos2")}</div>`;
  for (const { k, net, t } of l) { const e = esik(); h += `<button class="kart kisi" data-id="${k.id}"><span class="avatar">${kacis((k.ad.trim()[0] || "?").toLocaleUpperCase(Dil.simdi === "tr" ? "tr" : undefined))}</span><span class="k-ad"><b>${kacis(k.ad)}</b><small>${kacis(Object.keys(net).map((b) => (net[b] > 0 ? "+" : "−") + birimFmt(Math.abs(net[b]), b)).join(" · ") || T("hKapali"))}</small></span><span class="tutar ${t > e ? "arti" : t < -e ? "eksi" : ""}">${anaFmt(Math.abs(t))}<small>${T(t > e ? "banaBorclu" : t < -e ? "benBorclu" : "odesildi")}</small></span></button>`; }
  $("#icerik").innerHTML = h + `<button class="fab" id="fab">${T("kisiEkle")}</button>`; $("#fab").onclick = () => kisiEkleModal(); $$(".kisi").forEach((e) => (e.onclick = () => { aktifKisi = e.dataset.id; window.scrollTo(0, 0); ciz(); }));
}
function kisiSayfasi() {
  const k = V.kisiler.find((x) => x.id === aktifKisi); if (!k) { aktifKisi = null; return ciz(); } baslik(k.ad, () => { aktifKisi = null; ciz(); }); const net = kisiNet(k), t = netAna(net).t, e = esik(), kl = k.kayitlar.slice().sort((a, b) => (b.tarih || "").localeCompare(a.tarih || "") || b.id.localeCompare(a.id));
  $("#icerik").innerHTML = `<div class="kart ozet"><small>${T(t > e ? "sanaBorclu" : t < -e ? "senBorclu" : "hKapali")}</small><div class="buyuk">${anaFmt(Math.abs(t))}</div><div class="cipler">${Object.keys(net).map((b) => `<span class="cip">${T(net[b] > 0 ? "cAlacak" : "cBorc", birimFmt(Math.abs(net[b]), b))}</span>`).join("")}</div></div>
  <div class="ikili"><button class="btn" id="verdim">↑ ${T("verdim")}</button><button class="btn altin" id="aldim">↓ ${T("aldim")}</button></div><p class="not-kutu">${T("brIpucu")}</p>
  <div class="kart"><h3>${T("hareket")}</h3>${kl.length ? kl.map((x) => `<div class="kayit"><span class="not"><b class="${x.yon === "verdim" ? "arti" : "eksi"}">${T(x.yon === "verdim" ? "eVerdim" : "eAldim")} ${birimFmt(x.miktar, x.birim)}</b><small>${x.tarih ? tarihYaz(isoGun(x.tarih)) : ""}${x.not ? " · " + kacis(x.not) : ""}</small></span><button class="sil" data-id="${x.id}" aria-label="${T("sil")}">✕</button></div>`).join("") : `<div class="bos">${T("kayitYok")}</div>`}</div>
  <div class="ikili"><button class="btn ikincil" id="kPay">${ik("paylas")}${T("ozetPay")}</button><button class="btn ikincil" id="kDuz">${T("adDuz")}</button></div><button class="btn tehlike" id="kSil">${T("kisiSil")}</button>`;
  $("#verdim").onclick = () => kayitModal(k, "verdim"); $("#aldim").onclick = () => kayitModal(k, "aldim"); $("#kPay").onclick = () => paylas(kisiOzeti(k)); $("#kDuz").onclick = () => kisiEkleModal(k);
  $("#kSil").onclick = () => onayla(T("kisiSilSor", k.ad), T("sil"), () => { V.kisiler = V.kisiler.filter((x) => x.id !== k.id); kaydet(); aktifKisi = null; ciz(); }, true);
  $$(".kayit .sil").forEach((b) => (b.onclick = () => onayla(T("kayitSilSor"), T("sil"), () => { k.kayitlar = k.kayitlar.filter((x) => x.id !== b.dataset.id); kaydet(); ciz(); }, true)));
}
function kisiOzeti(k) {
  const net = kisiNet(k), t = netAna(net).t, e = esik(), s = [`📒 ${T("ozBaslik", k.ad)}`, ...Object.keys(net).map((b) => "• " + T(net[b] > 0 ? "cAlacak" : "cBorc", birimFmt(Math.abs(net[b]), b)))]; if (!Object.keys(net).length) s.push("• " + T("hKapali"));
  s.push(`${T("ozToplam", anaFmt(Math.abs(t)))}${t > e ? ` (${T("banaBorclu")})` : t < -e ? ` (${T("benBorclu")})` : ""}`, "", T("hareket") + ":"); for (const x of k.kayitlar.slice().sort((a, b) => (a.tarih || "").localeCompare(b.tarih || ""))) s.push(`${x.tarih ? tarihYaz(isoGun(x.tarih)) : ""} ${T(x.yon === "verdim" ? "eVerdim" : "eAldim")} ${birimFmt(x.miktar, x.birim)}${x.not ? " – " + x.not : ""}`);
  return s.join("\n") + `\n\n${T("ozHazir", T("uygUzun"))}\n${PLAY_ADRES}`;
}
function kisiEkleModal(k) {
  const duz = !!(k && k.id); modalAc(`<h2>${T(duz ? "adDuz" : "yeniKisi")}</h2><label for="kisiAd">${T("ad")}</label><input id="kisiAd" maxlength="40" placeholder="${T("adOrn")}" value="${duz ? kacis(k.ad) : ""}"><div class="ikili ust"><button class="btn ikincil" id="mIptal">${T("vazgec")}</button><button class="btn" id="mTamam">${T("kaydet")}</button></div>`);
  setTimeout(() => $("#kisiAd") && $("#kisiAd").focus(), 150); $("#mIptal").onclick = modalKapat;
  $("#mTamam").onclick = () => { const ad = $("#kisiAd").value.trim(); if (!ad) return toast(T("adYaz")); if (duz) k.ad = ad; else { const y = { id: yeniId(), ad, kayitlar: [] }; V.kisiler.push(y); aktifKisi = y.id; } kaydet(); modalKapat(); ciz(); };
}
function kayitModal(k, yon) {
  let birim = V.ayar.sonBirim && birimler().includes(V.ayar.sonBirim) ? V.ayar.sonBirim : anaPara(); const lb = birimler();
  modalAc(`<h2>${kacis(k.ad)} · ${T(yon)}</h2><p class="not-kutu">${T(yon + "Not")}</p><label>${T("birim")}</label><div class="secim" id="birimSec">${lb.map((b) => `<button data-b="${b}" class="${b === birim ? "sec" : ""}">${kacis(birimAd(b))}</button>`).join("")}</div><label for="miktar" id="miktarEt">${T("miktar", birimKisa(birim))}</label><input id="miktar" inputmode="decimal" placeholder="0"><label for="not">${T("notE")}</label><input id="not" maxlength="80" placeholder="${T("notOrn")}"><label for="tarih">${T("tarih")}</label><input type="date" id="tarih" value="${bugun()}"><div class="ikili ust"><button class="btn ikincil" id="mIptal">${T("vazgec")}</button><button class="btn" id="mTamam">${T("kaydet")}</button></div>`);
  $$("#birimSec button").forEach((b) => (b.onclick = () => { birim = b.dataset.b; $$("#birimSec button").forEach((x) => x.classList.toggle("sec", x === b)); $("#miktarEt").textContent = T("miktar", birimKisa(birim)); }));
  setTimeout(() => $("#miktar") && $("#miktar").focus(), 150); $("#mIptal").onclick = modalKapat;
  $("#mTamam").onclick = () => { const m = sayiOku($("#miktar").value); if (!(m > 0)) return toast(T("miktarYaz")); k.kayitlar.push({ id: yeniId(), yon, birim, miktar: m, not: $("#not").value.trim(), tarih: $("#tarih").value || bugun() }); V.ayar.sonBirim = birim; kaydet(); modalKapat(); ciz(); toast(T("kaydedildi")); if (birim !== anaPara() && !kurTL(birim)) kurGuncelle(true); };
}

/* ---------- Kaza namazı ve orucu ---------- */
const KAZA_SIRA = ["sabah", "ogle", "ikindi", "aksam", "yatsi", "vitir"];
function kazaSayfasi() {
  baslik(T("kzBaslik")); const z = V.kaza, hnf = z.mezhep === "hanefi", l = KAZA_SIRA.filter((a) => hnf || a !== "vitir"), top = l.reduce((s, a) => s + (z[a] || 0), 0), cok = Math.max(0, ...l.map((a) => z[a] || 0)), gun = z.gunluk > 0 ? Math.ceil(cok / z.gunluk) : 0, kl = z.kilinan || 0, yz = top + kl ? Math.round((kl / (top + kl)) * 100) : 0, oruc = z.oruc || 0;
  let h = `<div class="kart ozet"><small>${T("kzKalan")}</small><div class="buyuk">${T("kzVakit", sayiFmt(top, 0))}</div>${top + kl ? `<div class="cubuk"><i style="width:${yz}%"></i></div>` : ""}<div class="satir"><div><small>${T("kzKilinan")}</small><b>${sayiFmt(kl, 0)}${kl ? ` · %${yz}`.replace(/%(\d+)/, Dil.simdi === "tr" ? "%$1" : "$1%") : ""}</b></div><div><small>${T("kzBitis")}</small><b>${top ? tarihYaz(gunEkle(new Date(), gun)) : "—"}</b></div></div><small class="alt-not">${top ? T("kzGunde", z.gunluk, sayiFmt(gun, 0)) : T("kzBos")}</small></div>`;
  if (top) h += `<button class="btn" id="birGun">${ik("tik")}${T("kzBirGun")}</button>`;
  h += `<div class="kart"><h3>${T("kzVakitler")}</h3>${l.map((a) => `<div class="vakit"><span class="ad">${T("k_" + a)}</span><button data-a="${a}" data-d="1" aria-label="${T("kzArtir")}: ${T("k_" + a)}">+</button><span class="sayi">${sayiFmt(z[a] || 0, 0)}</span><button class="kildim" data-a="${a}" data-d="-1">${T("kildim")}</button></div>`).join("")}</div>
  <div class="kart"><h3>${T("orBaslik")}</h3><div class="vakit"><span class="ad">${T("orKalan", sayiFmt(oruc, 0))}</span><button id="orArt" aria-label="${T("kzArtir")}: ${T("orBaslik")}">+</button><button class="kildim" id="orDus">${T("orTuttum")}</button></div><p class="not-kutu">${T("orNot")}</p></div>
  <div class="kart"><h3>${T("kzHedef")}</h3><label>${T("kzHedefSor")}</label><div class="secim" id="hedef">${[1, 2, 3, 5].map((n) => `<button data-n="${n}" class="${z.gunluk == n ? "sec" : ""}">${T("nGun", n)}</button>`).join("")}</div></div>
  <div class="kart"><h3>${T("kzHesap")}</h3><label>${T("mezhep")}</label><div class="secim" id="mezhep"><button data-m="hanefi" class="${hnf ? "sec" : ""}">${T("mHanefi")}</button><button data-m="safii" class="${hnf ? "" : "sec"}">${T("mDiger")}</button></div><label for="bas">${T("kzBas")}</label><input type="date" id="bas" value="${z.bas || ""}"><label for="son">${T("kzSon")}</label><input type="date" id="son" value="${z.son || bugun()}"><label for="dus">${T("kzDus")}</label><input type="number" inputmode="numeric" id="dus" placeholder="0" min="0"><button class="btn" id="hesapla" style="margin-top:14px">${T("kzYaz")}</button><p class="not-kutu">${T("kzNot")}</p></div>`;
  $("#icerik").innerHTML = h;
  $$(".vakit button[data-a]").forEach((b) => (b.onclick = () => { const a = b.dataset.a, d = +b.dataset.d; if (d < 0 && !(z[a] > 0)) return toast(T("kzKalmadi")); z[a] = Math.max(0, (z[a] || 0) + d); if (d < 0) z.kilinan = (z.kilinan || 0) + 1; kaydet(); ciz(); if (d < 0) { titre(18); toast(T("kzDustu", T("k_" + a))); yorumBelki(); } }));
  $("#orArt").onclick = () => { z.oruc = oruc + 1; kaydet(); ciz(); }; $("#orDus").onclick = () => { if (!oruc) return toast(T("orNot")); z.oruc = oruc - 1; kaydet(); ciz(); titre(18); toast(T("orDustu")); };
  const bg = $("#birGun"); if (bg) bg.onclick = () => { let n = 0; for (const a of l) if (z[a] > 0) { z[a]--; n++; } if (!n) return toast(T("kzHicYok")); z.kilinan = (z.kilinan || 0) + n; kaydet(); ciz(); titre(30); toast(T("kzDustuN", n)); yorumBelki(); };
  $$("#hedef button").forEach((b) => (b.onclick = () => { z.gunluk = +b.dataset.n; kaydet(); ciz(); })); $$("#mezhep button").forEach((b) => (b.onclick = () => { z.mezhep = b.dataset.m; z.bas = $("#bas").value; z.son = $("#son").value; kaydet(); ciz(); }));
  $("#hesapla").onclick = () => {
    const b = $("#bas").value, s = $("#son").value, d = Math.max(0, parseInt($("#dus").value || "0", 10) || 0); if (!b || !s) return toast(T("kzIkiTarih")); const n = Math.round((isoGun(s) - isoGun(b)) / 864e5) - d; if (!(n > 0)) return toast(T("kzTarihHata"));
    const yaz = () => { for (const a of KAZA_SIRA) z[a] = a === "vitir" && !hnf ? 0 : n; z.bas = b; z.son = s; kaydet(); ciz(); window.scrollTo(0, 0); toast(T("kzYazildi", sayiFmt(n, 0))); }; if (l.some((a) => z[a] > 0)) onayla(T("kzDegis", sayiFmt(n, 0)), T("evet"), yaz); else yaz();
  };
}

/* ---------- Ayarlar ---------- */
function ayarSayfasi() {
  baslik(T("nAyar")); const k = V.kur, a = V.ayar, v = evVeri(), ana = anaPara(), lb = birimler().filter((b) => b !== ana), hs = v.kaynak === "hesap" && evHazir(v), cip = (id, l, s) => `<div class="secim" id="${id}">${l.map(([d, y]) => `<button data-d="${d}" class="${d === s ? "sec" : ""}">${y}</button>`).join("")}</div>`;
  let h = `<div class="kart"><h3>${T("gorunum")}</h3><label for="dilSec">${T("dil")}</label><select id="dilSec"><option value="">${T("dilOto")}</option>${Object.keys(DIL_ADLARI).filter((d) => DILLER[d]).map((d) => `<option value="${d}" ${Dil.secili === d ? "selected" : ""}>${DIL_ADLARI[d]}</option>`).join("")}</select><label>${T("tema")}</label>${cip("temaSec", [["acik", T("tAcik")], ["koyu", T("tKoyu")], ["oto", T("tOto")]], a.tema || "acik")}<label>${T("saatB")}</label>${cip("saatSec", [[24, T("s24")], [12, T("s12")]], saat12() ? 12 : 24)}</div>`;
  if (hs) h += `<div class="kart"><h3>${T("ayVakit")}</h3><label for="yonSec">${T("yontem")}</label><select id="yonSec"><option value="">${T("yOto", YONTEM[yontemOto(v)].ad)}</option>${Object.keys(YONTEM).map((y) => `<option value="${y}" ${v.yontem === y ? "selected" : ""}>${YONTEM[y].ad}</option>`).join("")}</select><label>${T("asrB")}</label>${cip("asrSec", [[1, T("asr1")], [2, T("asr2")]], v.asr || (HANEFI_ULKE.includes(v.ulke) ? 2 : 1))}<label>${T("farkB")}</label><p class="not-kutu">${T("farkNot")}</p>${EV_SIRA.map((x) => `<div class="vakit"><span class="ad">${vAd(x)}</span><button data-f="${x}" data-n="-1" aria-label="${vAd(x)} −1">−</button><span class="sayi kck">${(v.fark[x] || 0) > 0 ? "+" : ""}${v.fark[x] || 0}</span><button data-f="${x}" data-n="1" aria-label="${vAd(x)} +1">+</button></div>`).join("")}</div>`;
  if (hs || Dil.simdi !== "tr") h += `<div class="kart"><h3>${T("hicriB")}</h3><p class="not-kutu">${hicriYazi(new Date())}</p>${cip("hicSec", [-2, -1, 0, 1, 2].map((n) => [n, (n > 0 ? "+" : "") + n]), v.hicriFark)}</div>`;
  h += `<div class="kart"><h3>${T("kurlar")}</h3><label for="paraSec">${T("paraB")}</label><select id="paraSec">${PARALAR.map((p) => [p, birimAd(p)]).sort((x, y) => (y[0] === ana) - (x[0] === ana) || x[1].localeCompare(y[1], Dil.yerel)).map(([p, n]) => `<option value="${p}" ${p === ana ? "selected" : ""}>${kacis(n)} (${p})</option>`).join("")}</select><p class="not-kutu">${T("kurNot", birimAd(ana))} ${k.tarih ? T("kurSon", tarihSaat(k.tarih)) : ""}</p>${lb.map((b) => { const d = kurTL(ana) && kurTL(b) ? kurTL(b) / kurTL(ana) : null; return `<div class="kur"><label for="kur${b}">${kacis(birimAd(b))}</label><input id="kur${b}" inputmode="decimal" data-kur="${b}" value="${d ? sayiFmt(d, d < 1 ? 5 : 2) : ""}" placeholder="0"></div>`; }).join("")}<div class="ikili ust"><button class="btn ikincil" id="kurAl">${T("kurAl")}</button><button class="btn" id="kurKaydet">${T("kaydet")}</button></div></div>`;
  h += `<div class="kart" id="rsKart" hidden></div><div class="kart"><h3>${T("yedek")}</h3><p class="not-kutu">${T("yedekNot")}</p><div class="ikili"><button class="btn ikincil" id="yPay">${T("yedekPay")}</button><button class="btn ikincil" id="yYuk">${T("yedekYuk")}</button></div><label for="yKutu">${T("yedekKod")}</label><textarea id="yKutu" placeholder="${T("yedekYap")}"></textarea></div>
  <div class="kart"><h3>${T("digerB")}</h3>${window.digerUygulamalar ? digerUygulamalar("tv.dukkan.borckaza") : ""}</div>
  <div class="kart"><h3>${T("hakkinda")}</h3><p class="not-kutu"><b>${T("uygUzun")}</b> <span id="surum"></span><br>${T("hakNot")}</p><p class="not-kutu">${T("hakKaynak")}</p><div class="baglar"><a href="${PLAY_ADRES}" target="_blank" rel="noopener">${T("puanla")}</a><button id="uygPay">${T("payUygBaslik")}</button><a href="https://dukkantv.github.io/uygulamalar/ezan-vakti-gizlilik.html${Dil.simdi === "tr" ? "" : "#en"}" target="_blank" rel="noopener">${T("gizlilik")}</a>${window.gizlilikSecenegi && gizlilikSecenegi.gerekli ? `<button id="rkTercih">${T("reklamT")}</button>` : ""}</div></div><button class="btn tehlike" id="hepSil">${T("hepSil")}</button>`;
  $("#icerik").innerHTML = h; surumYaz(); reklamsizKart();
  const sec = (q, f) => $$(q + " button").forEach((b) => (b.onclick = () => { f(b.dataset.d); kaydet(); ciz(); })), hesapla = () => { v.bilImza = ""; evVakitleriIndir(true); };
  $("#dilSec").onchange = (e) => { v.bilImza = ""; kaydet(); Dil.sec(e.target.value); }; sec("#temaSec", (d) => { a.tema = d; temaUygula(); }); sec("#saatSec", (d) => { a.saat = +d; v.bilImza = ""; evBildirimKur(); kutuYaz(); });
  if (hs) { $("#yonSec").onchange = (e) => { v.yontem = e.target.value; hesapla(); ciz(); }; sec("#asrSec", (d) => { v.asr = +d; hesapla(); }); $$("[data-f]").forEach((b) => (b.onclick = () => { v.fark[b.dataset.f] = Math.max(-60, Math.min(60, (v.fark[b.dataset.f] || 0) + +b.dataset.n)); hesapla(); ciz(); })); }
  sec("#hicSec", (d) => { v.hicriFark = +d; if (hs) hesapla(); });
  $("#paraSec").onchange = (e) => { a.para = e.target.value; a.sonBirim = ""; kaydet(); ciz(); kurGuncelle(true); }; $("#kurAl").onclick = () => kurGuncelle(false);
  $("#kurKaydet").onclick = () => { if (!kurTL(ana)) k[ana] = 1; $$("[data-kur]").forEach((i) => { const x = sayiOku(i.value); if (x > 0) { if (i.value !== i.defaultValue) k[i.dataset.kur] = x * kurTL(ana); } else delete k[i.dataset.kur]; }); k.tarih = new Date().toISOString(); kaydet(); toast(T("kurKayit")); ciz(); };
  $("#yPay").onclick = () => { const kod = yedekYap(); $("#yKutu").value = kod; paylas(kod, T("yedek")); };
  $("#yYuk").onclick = () => { const d = yedekOku($("#yKutu").value.trim()); if (d === null) return toast(T("yedekDegil")); if (!d) return toast(T("yedekBozuk")); onayla(T("yedekSor"), T("yedekYuk"), () => { localStorage.setItem(ANAHTAR, JSON.stringify(d)); V = yukle(); temaUygula(); evVeri().bilImza = ""; toast(T("yedekOk")); ciz(); evVakitleriIndir(true); }); };
  $("#uygPay").onclick = () => paylas(`${T("payUygMetin")}\n${PLAY_ADRES}`, T("uygUzun")); const rt = $("#rkTercih"); if (rt) rt.onclick = () => gizlilikSecenegi.ac();
  $("#hepSil").onclick = () => onayla(T("hepSilSor"), T("hepSil"), () => { const t = V.ayar; V = bosVeri(); V.ayar = { tema: t.tema, saat: t.saat, para: t.para }; kaydet(); evBildirimKur(); kutuYaz(); toast(T("silindi")); ciz(); }, true);
}
function yedekYap() { const d = JSON.parse(JSON.stringify(V)); if (d.vakit) { d.vakit.gunler = []; delete d.vakit.bilImza; } return "BKD1:" + btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
function yedekOku(kod) { if (!kod.startsWith("BKD1:")) return null; try { const d = JSON.parse(decodeURIComponent(escape(atob(kod.slice(5).replace(/\s+/g, ""))))); return Array.isArray(d.kisiler) ? d : false; } catch (e) { return false; } }
/* Reklamsız gün: kullanıcı isterse bir video izler, 24 saat alt reklam görünmez */
function reklamsizKart() { const e = $("#rsKart"); if (!e) return; const acik = (V.ayar.reklamsiz || 0) > Date.now(); e.hidden = !(acik || (window.odulluVar && odulluVar())); if (e.hidden) return; e.innerHTML = `<h3>${T("rsBaslik")}</h3><p class="not-kutu">${T(acik ? "rsAcik" : "rsNot")}</p>${acik ? "" : `<button class="btn altin" id="rsIzle">${T("rsIzle")}</button>`}`; const b = $("#rsIzle"); if (b) b.onclick = () => reklamOdul(() => { V.ayar.reklamsiz = Date.now() + 864e5; kaydet(); if (window.bannerDurum) bannerDurum(); reklamsizKart(); toast(T("rsAcik")); }, () => toast(T("rsOlmadi"))); }
async function surumYaz() { try { const i = await window.Capacitor.Plugins.App.getInfo(); const e = $("#surum"); if (e) e.textContent = "· " + T("surum", i.version); } catch (e) {} }
