/* Zikirmatik */
"use strict";
const ZK_HAZIR = [["subhanallah", 33], ["elhamdulillah", 33], ["allahuekber", 33], ["lailaheillallah", 100], ["estagfirullah", 100], ["salavat", 100]];
function zkVeri() {
  const z = V.zikir || (V.zikir = {}); if (!Array.isArray(z.liste) || !z.liste.length) z.liste = ZK_HAZIR.map(([id, hedef]) => ({ id, ad: "", hedef, sayi: 0, tur: 0, toplam: 0 }));
  if (!z.aktif) z.aktif = z.liste[0].id; if (z.titresim === undefined) z.titresim = true; const b = evTarihAnahtar(new Date()); if (!z.gun || z.gun.tarih !== b) z.gun = { tarih: b, toplam: z.gun && z.gun.tarih === new Date().toLocaleDateString("tr-TR") ? z.gun.toplam : 0 }; return z;
}
const zkAd = (x) => (ZK_HAZIR.some(([id]) => id === x.id) ? T("z_" + x.id) : x.ad), zkAktif = () => { const z = zkVeri(); return z.liste.find((x) => x.id === z.aktif) || z.liste[0]; };
const zkTitre = (ms) => { if (zkVeri().titresim) titre(ms); };
function zikirSayfasi() {
  baslik(T("zkBaslik")); const z = zkVeri(), a = zkAktif(), oran = () => (a.hedef ? Math.min(1, a.sayi / a.hedef) : 0), R = 120, C = 2 * Math.PI * R, ozel = !ZK_HAZIR.some(([id]) => id === a.id), hedefYazi = () => (a.hedef ? "/ " + a.hedef : T("zkHedefsiz")) + (a.tur ? ` · ${T("zkTur", a.tur)}` : "");
  $("#icerik").innerHTML = `<div class="secim kaydir">${z.liste.map((x) => `<button data-id="${x.id}" class="${x.id === a.id ? "sec" : ""}">${kacis(zkAd(x))}</button>`).join("")}<button id="zkYeni">+ ${T("ekle")}</button></div>
  <div class="zk-alan" id="zkAlan" role="button" aria-label="${kacis(zkAd(a))}"><svg viewBox="0 0 280 280" class="zk-halka"><circle cx="140" cy="140" r="${R}" class="zk-iz"/><circle cx="140" cy="140" r="${R}" class="zk-dolu" id="zkHalka" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - oran())}"/></svg><div class="zk-orta"><div class="zk-ad">${kacis(zkAd(a))}</div><div class="zk-sayi" id="zkSayi">${a.sayi}</div><div class="zk-hedef" id="zkHedef">${hedefYazi()}</div></div></div>
  <p class="not-kutu ortala">${T("zkDokun")}</p><div class="ikili"><button class="btn ikincil" id="zkGeri">${T("zkGeri")}</button><button class="btn ikincil" id="zkSifir">${T("zkSifir")}</button></div>
  <div class="kart"><h3>${T("zkHedef")}</h3><div class="secim" id="zkHedefSec">${[33, 99, 100, 500, 1000, 0].map((n) => `<button data-n="${n}" class="${a.hedef === n ? "sec" : ""}">${n || T("zkHedefsiz")}</button>`).join("")}</div></div>
  <div class="kart"><h3>${T("zkIstat")}</h3><div class="ev-satir"><span>${T("zkBugun")}</span><b id="zkGun">${sayiFmt(z.gun.toplam, 0)}</b></div><div class="ev-satir"><span>${kacis(T("zkTum", zkAd(a)))}</span><b id="zkToplam">${sayiFmt(a.toplam, 0)}</b></div><div class="ev-satir"><span>${T("zkTitresim")}</span><button class="btn kucuk ${z.titresim ? "" : "ikincil"}" id="zkTit">${T(z.titresim ? "acik" : "kapali")}</button></div>${ozel ? `<button class="btn tehlike" id="zkSil" style="margin-top:12px">${T("zkSil")}</button>` : ""}</div>`;
  const yaz = () => { $("#zkSayi").textContent = a.sayi; $("#zkHedef").textContent = hedefYazi(); $("#zkHalka").style.strokeDashoffset = C * (1 - oran()); $("#zkGun").textContent = sayiFmt(z.gun.toplam, 0); $("#zkToplam").textContent = sayiFmt(a.toplam, 0); };
  $("#zkAlan").addEventListener("pointerdown", (e) => {
    e.preventDefault(); zkVeri(); a.sayi++; a.toplam++; z.gun.toplam++; const el = $("#zkAlan"); el.classList.remove("zk-tik"); void el.offsetWidth; el.classList.add("zk-tik");
    if (a.hedef && a.sayi >= a.hedef) { a.tur++; a.sayi = 0; zkTitre([80, 60, 200]); toast(T("zkTamam", a.hedef, a.tur)); if (a.tur > 1) yorumBelki(); } else zkTitre(18); kaydet(); yaz();
  });
  $("#zkGeri").onclick = () => { if (a.sayi > 0) { a.sayi--; a.toplam = Math.max(0, a.toplam - 1); z.gun.toplam = Math.max(0, z.gun.toplam - 1); kaydet(); yaz(); } };
  $("#zkSifir").onclick = () => { if (a.sayi || a.tur) onayla(T("zkSifirSor", zkAd(a)), T("zkSifir"), () => { a.sayi = 0; a.tur = 0; kaydet(); ciz(); }); };
  $("#zkTit").onclick = () => { z.titresim = !z.titresim; kaydet(); ciz(); };
  $$(".kaydir button[data-id]").forEach((b) => (b.onclick = () => { z.aktif = b.dataset.id; kaydet(); ciz(); }));
  $$("#zkHedefSec button").forEach((b) => (b.onclick = () => { a.hedef = +b.dataset.n; if (a.hedef && a.sayi >= a.hedef) a.sayi = 0; kaydet(); ciz(); }));
  $("#zkYeni").onclick = () => { modalAc(`<h2>${T("ekle")}</h2><label for="zkY">${T("zkAdSor")}</label><input id="zkY" maxlength="30"><div class="ikili ust"><button class="btn ikincil" id="mIptal">${T("vazgec")}</button><button class="btn" id="mTamam">${T("kaydet")}</button></div>`); setTimeout(() => $("#zkY") && $("#zkY").focus(), 150); $("#mIptal").onclick = modalKapat; $("#mTamam").onclick = () => { const ad = $("#zkY").value.trim(); if (!ad) return toast(T("adYaz")); const y = { id: "ozel" + Date.now().toString(36), ad, hedef: 33, sayi: 0, tur: 0, toplam: 0 }; z.liste.push(y); z.aktif = y.id; kaydet(); modalKapat(); ciz(); }; };
  const s = $("#zkSil"); if (s) s.onclick = () => onayla(T("zkSilSor", zkAd(a)), T("sil"), () => { z.liste = z.liste.filter((x) => x.id !== a.id); z.aktif = z.liste[0].id; kaydet(); ciz(); }, true); const sec = $(".kaydir .sec"); if (sec && sec.scrollIntoView) sec.scrollIntoView({ inline: "center", block: "nearest" });
}
