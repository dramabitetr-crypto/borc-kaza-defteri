/* Gökyüzü kartı, Ramazan, dini günler, vakitleri paylaşma ve kıble */
"use strict";
const PLAY_ADRES = "https://play.google.com/store/apps/details?id=tv.dukkan.borckaza";

/* ---------- Dini takvim ----------
   Türkiye için Diyanet'in 2027 takvimi elle yazılıdır; diğer ülkelerde ve sonraki yıllarda hicri takvimden bulunur. */
const RAMAZAN = { bas: "2027-02-08", son: "2027-03-08" };
const DINI_GUNLER = [["2027-01-04", "mirac"], ["2027-01-22", "berat"], ["2027-02-08", "ramazan"], ["2027-03-05", "kadir"], ["2027-03-08", "ramArife"], ["2027-03-09", "ramBayram", 3], ["2027-05-15", "kurArife"], ["2027-05-16", "kurBayram", 4], ["2027-06-06", "yilbasi"], ["2027-06-15", "asure"], ["2027-08-13", "mevlid"], ["2027-11-29", "ucay"], ["2027-12-02", "regaib"], ["2027-12-24", "mirac"]];
const HICRI_GUN = { "1-1": "yilbasi", "10-1": "asure", "12-3": "mevlid", "27-7": "mirac", "15-8": "berat", "1-9": "ramazan", "27-9": "kadir", "1-10": "ramBayram", "9-12": "kurArife", "10-12": "kurBayram" };
const isoGun = (iso) => { const [y, a, g] = iso.split("-").map(Number); return new Date(y, a - 1, g); };
const gunBasi = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), gunEkle = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const gunFark = (d) => Math.round((gunBasi(d) - gunBasi(new Date())) / 864e5);
const diyTakvim = () => { const v = evVeri(); return v.kaynak !== "hesap" && !v.hicriFark; }, TAKVIM_SON = isoGun("2027-12-31");
function ramazanGunu(d) { const b = gunBasi(d || new Date()); if (diyTakvim() && b <= TAKVIM_SON) { const s = isoGun(RAMAZAN.bas); return b < s || b > isoGun(RAMAZAN.son) ? 0 : Math.round((b - s) / 864e5) + 1; } const h = hicri(b); return h && h.a === 9 ? h.g : 0; }
function ramazanBasi() { const b = gunBasi(new Date()); if (diyTakvim() && b <= isoGun(RAMAZAN.bas)) return isoGun(RAMAZAN.bas); for (let i = 0; i <= 75; i++) { const d = gunEkle(b, i), h = hicri(d); if (h && h.a === 9 && h.g === 1) return d; } return null; }
let _dg = null, _dgAn = "";
function diniGunler() { // bugünden itibaren bir yıl: [{d, k, n}]
  const b = gunBasi(new Date()), an = [+b, diyTakvim(), evVeri().hicriFark].join(); if (_dgAn === an) return _dg; const l = [], diy = diyTakvim();
  if (diy) for (const [i, k, n] of DINI_GUNLER) if (isoGun(i) >= b) l.push({ d: isoGun(i), k, n });
  for (let i = 0; i < 375; i++) { const d = gunEkle(b, i); if (diy && d <= TAKVIM_SON) continue; const h = hicri(d), k = h && HICRI_GUN[h.g + "-" + h.a]; if (k) l.push({ d, k }); }
  _dgAn = an; return (_dg = l);
}

/* ---------- Gökyüzü kartı: günün vaktine göre renk, güneş/ay ve cami silüeti ---------- */
const GOK = { imsak: ["#1a2456", "#c8607a", "#ffb27a"], gunes: ["#2f86d6", "#7cc0f0", "#d9efff"], ogle: ["#1f76cf", "#58abea", "#c4e6ff"], ikindi: ["#c9682f", "#f0a052", "#ffe0a3"], aksam: ["#2a1f56", "#a8457a", "#ff9a62"], yatsi: ["#070d2b", "#16225a", "#33457f"] };
function gokCiz(suan, oran, gece) {
  const r = GOK[suan || "yatsi"], x = 24 + 352 * oran, yk = (o) => 214 - Math.pow(Math.max(0, Math.sin(Math.PI * o)), 0.35) * 158, y = yk(oran), rs = (i, k) => { const q = Math.sin(i * k + 1.7) * 43758.5453; return q - Math.floor(q); }, koyu = gece ? "#060b24" : suan === "imsak" ? "#161338" : "#0d3b33", isik = gece || suan === "aksam" || suan === "imsak"; let yz = "";
  if (isik) for (let i = 0; i < 46; i++) yz += `<circle cx="${(rs(i, 12.9898) * 400).toFixed(0)}" cy="${(rs(i, 78.233) * 215).toFixed(0)}" r="${0.7 + (i % 3) * 0.5}" fill="#fff" opacity="${suan === "yatsi" || !suan ? 0.45 + (i % 4) * 0.13 : 0.3}"/>`;
  const gok = isik ? `<circle cx="${x}" cy="${y}" r="27" fill="#fff6cf" opacity=".12"/><path d="M${x + 4} ${y - 15} a16 16 0 1 0 10 24 a13 13 0 1 1 -10 -24 Z" fill="#fff3c4"/>` : `<circle cx="${x}" cy="${y}" r="33" fill="#fff3b0" opacity=".22"/><circle cx="${x}" cy="${y}" r="23" fill="#fff0a0" opacity=".38"/><circle cx="${x}" cy="${y}" r="15.5" fill="#ffe26b"/>`;
  const bulut = isik ? "" : `<g fill="#fff" opacity=".42"><ellipse cx="54" cy="232" rx="36" ry="9"/><circle cx="44" cy="225" r="11"/><circle cx="62" cy="222" r="14"/><ellipse cx="350" cy="214" rx="32" ry="8"/><circle cx="343" cy="208" r="10"/><circle cx="358" cy="206" r="12"/></g>`;
  const pencere = (a, b) => `<path d="M${a} ${b} v-8 q0 -6 5 -6 t5 6 v8 Z" fill="${isik ? "#ffd76a" : "#ffffff"}" opacity="${isik ? 0.95 : 0.28}"/>`, minare = (a, h) => `<path d="M${a} 300 V${h + 24} h10 V300 Z M${a - 3} ${h + 58} h16 v6 h-16 Z M${a - 2} ${h + 24} h14 l-7 -26 Z"/>`;
  return `<svg class="gk-svg" viewBox="0 0 400 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="gkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r[0]}"/><stop offset=".6" stop-color="${r[1]}"/><stop offset=".95" stop-color="${r[2]}"/></linearGradient></defs>
  <rect y="-200" width="400" height="560" fill="${r[0]}"/><rect width="400" height="350" fill="url(#gkG)"/>${yz}<path d="M${Array.from({ length: 41 }, (_, i) => `${(24 + 8.8 * i).toFixed(1)} ${yk(i / 40).toFixed(1)}`).join("L")}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 6" opacity=".38"/>${bulut}${gok}
  <g transform="translate(200 332) scale(.8) translate(-200 -270)"><g fill="${koyu}" opacity=".5"><path d="M-60 270 V236 h30 v-16 h30 v6 h26 v-14 h22 v20 h30 v-24 h18 v24 h36 V270 Z M268 270 V232 h22 v-18 h24 v14 h26 v-22 h20 v18 h40 v-10 h28 v20 h34 V270 Z"/></g>
  <g fill="${koyu}">${minare(112, 118)}${minare(278, 118)}<path d="M136 270 V222 h128 V270 Z M146 222 q0 -46 54 -52 q54 6 54 52 Z M198.5 172 V154 h3 v18 Z M130 270 V236 q0 -20 22 -22 v56 Z M248 270 V214 q22 2 22 22 V270 Z"/><rect x="-60" y="256" width="520" height="40"/></g><path d="M205 146 a8 8 0 1 0 4 13 a6.5 6.5 0 1 1 -4 -13 Z" fill="${isik ? "#ffd76a" : koyu}"/>${[158, 176, 194, 212, 230].map((a) => pencere(a, 250)).join("")}</g></svg>`;
}
function evYarinImsak(g) { const v = evVeri(), y = v.gunler[v.gunler.indexOf(g) + 1]; return y ? evZaman(y.tarih, y.imsak) : null; }
function gokKarti(g, son, suan) {
  const v = evVeri(), simdi = new Date(), z = (k) => evZaman(g.tarih, g[k]), gunduz = simdi >= z("gunes") && simdi < z("aksam"); let oran;
  if (gunduz) oran = (simdi - z("gunes")) / (z("aksam") - z("gunes")); else { const b = simdi >= z("aksam") ? z("aksam") : new Date(z("aksam") - 864e5), s = new Date(+b + (z("gunes") - z("aksam") + 864e5)); oran = Math.max(0, Math.min(1, (simdi - b) / (s - b))); }
  const rg = ramazanGunu(simdi), yr = ramazanGunu(gunEkle(simdi, 1)), aks = simdi >= z("aksam"), sab = simdi < z("imsak"); let et = son ? T("vaktine", son.ad) : "", hedef = son && son.zaman;
  if (son && rg && !sab && !aks) { et = T("iftara"); hedef = z("aksam"); } else if (son && rg && sab) { et = T("sahura"); hedef = z("imsak"); } else if (son && yr && aks) { et = T("sahura"); hedef = evYarinImsak(g) || son.zaman; }
  const tr = Dil.simdi === "tr" && g.hicri ? g.hicri : hicriYazi(simdi);
  return { hedef, html: `<div class="gk">${gokCiz(suan, oran, !suan || suan === "yatsi")}<div class="gk-ust"><button class="gk-yer" id="gkYer">${ik("yer")}<span>${kacis(yerAdi(v))}</span></button><button class="gk-d" id="gkKible">${ik("kible")}<span>${T("kible")}</span></button><button class="gk-d" id="gkPay" aria-label="${T("paylas")}">${ik("paylas")}</button></div>
    <div class="gk-yazi"><div class="gk-et">${et}</div><div class="gk-say" id="evSayac">${hedef ? evKalan(hedef - simdi) : "--:--:--"}</div><div class="gk-tar">${tarihYaz(simdi, { day: "numeric", month: "long", weekday: "long" })}${tr ? `<br>${kacis(tr)}` : ""}</div>${rg ? `<div class="gk-ram">${T("ramGun", rg)}</div>` : ""}</div></div>` };
}

/* ---------- Ramazan ve dini günler ---------- */
function ramazanKarti() {
  if (ramazanGunu()) return ""; const b = ramazanBasi(); if (!b) return ""; const k = gunFark(b); if (k <= 0 || k > 70) return "";
  return `<div class="kart rm"><span class="rm-ay">${ik("hilal")}</span><div><b>${T("ramKaldi", k)}</b><small>${T("ramNot", tarihYaz(b, { day: "numeric", month: "long", weekday: "long" }))}</small></div></div>`;
}
const dgSatir = ({ d, k, n }) => { const f = gunFark(d), s = n ? gunEkle(d, n - 1) : null; return `<div class="dg"><span class="dg-t"><b>${d.getDate()}</b>${tarihYaz(d, { month: "short" })}</span><span class="dg-a">${T("d_" + k)}<small>${tarihYaz(d, { weekday: "long" })}${s ? ` – ${tarihYaz(s, { day: "numeric", month: "long" })}` : ""}</small></span><span class="dg-k">${f === 0 ? T("bugun") : f === 1 ? T("yarin") : T("nGun", f)}</span></div>`; };
const dgNotu = () => `<p class="not-kutu">${T(diyTakvim() ? "dgNot" : "dgNot2")}</p>`;
function diniGunKarti() { const g = diniGunler(); return g.length ? `<div class="kart"><h3>${ik("takvim")}${T("dgBaslik")}</h3>${g.slice(0, 3).map(dgSatir).join("")}<button class="btn ikincil" id="dgHepsi" style="margin-top:12px">${T("dgHepsi")}</button></div>` : ""; }
function diniGunBagla() { const b = $("#dgHepsi"); if (b) b.onclick = () => { modalAc(`<h2>${T("dgYil")}</h2>${diniGunler().map(dgSatir).join("")}${dgNotu()}<button class="btn" id="mTamam">${T("kapat")}</button>`); $("#mTamam").onclick = modalKapat; }; }

/* ---------- Vakitleri paylaş ---------- */
function vakitPaylas() { const v = evVeri(), g = evBugun(); if (!g) return; paylas(`🕌 ${T("payVakit", yerAdi(v))}\n${tarihYaz(new Date(), { day: "numeric", month: "long", year: "numeric", weekday: "long" })}\n\n${EV_SIRA.map((k) => `${vAd(k)}: ${saatY(g[k])}`).join("\n")}\n\n${T("payUyg", PLAY_ADRES)}`, T("payVakit", yerAdi(v))); }

/* ---------- Kıble ---------- */
const IL_KONUM = { ADANA: [37, 35.32], ADIYAMAN: [37.76, 38.28], AFYONKARAHİSAR: [38.76, 30.54], AĞRI: [39.72, 43.05], AKSARAY: [38.37, 34.03], AMASYA: [40.65, 35.83], ANKARA: [39.93, 32.86], ANTALYA: [36.89, 30.71], ARDAHAN: [41.11, 42.7], ARTVİN: [41.18, 41.82], AYDIN: [37.85, 27.85], BALIKESİR: [39.65, 27.89], BARTIN: [41.64, 32.34], BATMAN: [37.88, 41.13], BAYBURT: [40.26, 40.22], BİLECİK: [40.15, 29.98], BİNGÖL: [38.88, 40.5], BİTLİS: [38.4, 42.11], BOLU: [40.74, 31.61], BURDUR: [37.72, 30.29], BURSA: [40.19, 29.06], ÇANAKKALE: [40.15, 26.41], ÇANKIRI: [40.6, 33.61], ÇORUM: [40.55, 34.95], DENİZLİ: [37.77, 29.09], DİYARBAKIR: [37.91, 40.24], DÜZCE: [40.84, 31.16], EDİRNE: [41.68, 26.56], ELAZIĞ: [38.68, 39.22], ERZİNCAN: [39.75, 39.49], ERZURUM: [39.9, 41.27], ESKİŞEHİR: [39.78, 30.52], GAZİANTEP: [37.07, 37.38], GİRESUN: [40.91, 38.39], GÜMÜŞHANE: [40.46, 39.48], HAKKARİ: [37.58, 43.74], HATAY: [36.2, 36.16], IĞDIR: [39.92, 44.05], ISPARTA: [37.76, 30.55], İSTANBUL: [41.01, 28.98], İZMİR: [38.42, 27.14], KAHRAMANMARAŞ: [37.58, 36.93], KARABÜK: [41.2, 32.63], KARAMAN: [37.18, 33.22], KARS: [40.6, 43.1], KASTAMONU: [41.38, 33.78], KAYSERİ: [38.72, 35.49], KİLİS: [36.72, 37.12], KIRIKKALE: [39.85, 33.51], KIRKLARELİ: [41.73, 27.22], KIRŞEHİR: [39.15, 34.16], KOCAELİ: [40.77, 29.94], KONYA: [37.87, 32.48], KÜTAHYA: [39.42, 29.98], MALATYA: [38.35, 38.31], MANİSA: [38.61, 27.43], MARDİN: [37.31, 40.74], MERSİN: [36.81, 34.64], MUĞLA: [37.22, 28.36], MUŞ: [38.73, 41.49], NEVŞEHİR: [38.62, 34.71], NİĞDE: [37.97, 34.68], ORDU: [40.98, 37.88], OSMANİYE: [37.07, 36.25], RİZE: [41.02, 40.52], SAKARYA: [40.78, 30.4], SAMSUN: [41.29, 36.33], ŞANLIURFA: [37.16, 38.8], SİİRT: [37.93, 41.94], SİNOP: [42.03, 35.15], ŞIRNAK: [37.52, 42.46], SİVAS: [39.75, 37.02], TEKİRDAĞ: [40.98, 27.51], TOKAT: [40.31, 36.55], TRABZON: [41, 39.72], TUNCELİ: [39.11, 39.55], UŞAK: [38.68, 29.41], VAN: [38.5, 43.37], YALOVA: [40.65, 29.27], YOZGAT: [39.82, 34.81], ZONGULDAK: [41.45, 31.79], "KUZEY KIBRIS": [35.19, 33.38] };
const kibleAcisi = (la, lo) => { const d = Math.PI / 180, a = la * d, b = 21.4225 * d, f = (39.8262 - lo) * d; return ((Math.atan2(Math.sin(f), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(f)) / d) + 360) % 360; };
let kibleDinle = null;
function kibleAc() {
  const v = evVeri(), g = evBugun(), yer = yerKoor(v), aci = yer ? kibleAcisi(yer.enlem, yer.boylam) : null, sapma = yer ? yer.sapma : 0; // sapma: pusula iğnesinin gerçek kuzeyden farkı
  modalAc(`<h2>${T("kible")} · ${kacis(yerAdi(v))}</h2>${aci !== null ? `<div class="kb" id="kb"><div class="kb-ust">▼</div><svg viewBox="0 0 260 260" id="kbKadran"><circle cx="130" cy="130" r="122" class="kb-z"/>${Array.from({ length: 72 }, (_, i) => `<path d="M130 ${i % 6 ? 16 : 13} V${i % 6 ? 23 : 28}" class="kb-c${i % 18 ? "" : " kb-k"}" stroke-width="${i % 6 ? 1.5 : 3}" transform="rotate(${i * 5} 130 130)"/>`).join("")}${["yK", "yD", "yG", "yB"].map((h, i) => `<text x="130" y="52" text-anchor="middle" font-size="21" font-weight="800" class="kb-h${i ? "" : " kb-kz"}" transform="rotate(${i * 90} 130 130)">${T(h)}</text>`).join("")}<g transform="rotate(${aci} 130 130)"><path d="M130 58 L146 128 H114 Z" class="kb-o1"/><path d="M130 58 V128 H114 Z" class="kb-o2"/><rect x="115" y="26" width="30" height="28" rx="3" fill="#1b1b1b" stroke="#C9A227"/><rect x="115" y="33" width="30" height="5" fill="#C9A227"/><circle cx="130" cy="130" r="9" fill="#C9A227"/></g></svg></div><p class="kb-d" id="kbDurum">${T("kbTut")}</p>` : ""}
    <div class="kart">${aci !== null ? `<div class="ev-satir"><span>${T("kbAci")}</span><b>${Math.round(aci)}°</b></div>` : ""}${g && g.kible ? `<div class="ev-satir"><span>${T("kbSaat")}</span><b>${saatY(g.kible)}</b></div><p class="not-kutu">${T("kbSaatNot", saatY(g.kible))}</p>` : ""}</div><p class="not-kutu">${T("kbNot")}</p><button class="btn" id="mTamam">${T("kapat")}</button>`);
  $("#mTamam").onclick = modalKapat; if (aci === null) return; let sx = 0, sy = 0, geldi = false, tamam = false;
  kibleBirak(); kibleDinle = (e) => {
    const k = $("#kbKadran"); if (!k) return kibleBirak(); if (e.alpha === null) return; geldi = true;
    const h = ((360 - e.alpha + sapma) % 360) * (Math.PI / 180), ilk = !sx && !sy; sx = ilk ? Math.cos(h) : sx * 0.82 + Math.cos(h) * 0.18; sy = ilk ? Math.sin(h) : sy * 0.82 + Math.sin(h) * 0.18;
    const yon = (Math.atan2(sy, sx) * 180) / Math.PI, fark = ((aci - yon + 540) % 360) - 180, ok = Math.abs(fark) < 5; k.style.transform = `rotate(${-yon}deg)`;
    if (ok !== tamam) { tamam = ok; $("#kb").classList.toggle("ok", ok); if (ok) titre(60); }
    $("#kbDurum").textContent = ok ? T("kbTamam") : Math.abs(e.beta || 0) > 50 ? T("kbDuz") : fark > 0 ? T("kbSag", Math.round(fark)) : T("kbSol", Math.round(-fark));
  };
  window.addEventListener("deviceorientationabsolute", kibleDinle); setTimeout(() => { const d = $("#kbDurum"); if (!geldi && d) d.textContent = T("kbYok"); }, 2500);
}
function kibleBirak() { if (kibleDinle) window.removeEventListener("deviceorientationabsolute", kibleDinle); kibleDinle = null; }
