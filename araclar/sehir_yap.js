/* GeoNames (CC BY 4.0) şehirlerinden küçük dosya üretir: ülke → "ad|enlem×100|boylam×100|manyetik sapma;…" (nüfusa göre sıralı) */
const c = require("all-the-cities"), geo = require("geomagnetism"), tz = require("tz-lookup"), fs = require("fs");
const m = geo.model(new Date("2027-06-01"));
const ARAP = new Set("AE AF BD BH DJ DZ EG EH ER ID IL IN IQ IR JO JP KM KW LB LK LY MA MR MV NP OM PK PS QA SA SD SO SY TD TN YE MM BT".split(" "));
const duz = (s, u) => { s = s.normalize("NFC").replace(/[‘’ʻʼ`´]/g, "'"); if (ARAP.has(u)) { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ʿʾ]/g, "").replace(/^'|'$/g, "").replace(/(^|[\s-])'/g, "$1").normalize("NFC"); } return s.replace(/[|;]/g, " ").trim(); };
// Tanınan adlarla değiştir (aramada bulunması kolay olsun)
const AD = { "KZ:Nur-Sultan": "Astana", "KZ:Ust-Kamenogorsk": "Oskemen (Ust-Kamenogorsk)", "KZ:Oral": "Oral (Uralsk)", "KZ:Petropavl": "Petropavl (Petropavlovsk)", "KZ:Karagandy": "Karaganda (Qaraghandy)", "KG:Jalal-Abad": "Jalal-Abad (Dzhalal-Abad)", "UZ:Andijon": "Andijon (Andizhan)", "UZ:Qarshi": "Qarshi (Karshi)", "UZ:Qo'qon": "Qo'qon (Kokand)", "UZ:Jizzax": "Jizzax (Dzhizak)", "UZ:Urganch": "Urganch (Urgench)", "UZ:Tirmiz": "Tirmiz (Termez)", "UZ:Marg'ilon": "Marg'ilon (Margilan)", "UZ:Chirchiq": "Chirchiq (Chirchik)", "TJ:Kŭlob": "Kulob (Kulyab)", "TJ:Qŭrghonteppa": "Bokhtar (Kurgan-Tyube)", "TJ:Khujand": "Khujand (Khudzhand)", "TJ:Hisor": "Hisor (Gissar)", "TM:Ashgabat": "Ashgabat (Ashkhabad)", "TM:Daşoguz": "Dashoguz (Daşoguz)", "SA:Jeddah": "Jeddah", "SA:Mecca": "Makkah (Mecca)", "SA:Medina": "Madinah (Medina)", "AZ:Baku": "Bakı (Baku)", "AZ:Ganja": "Gəncə (Ganja)", "UZ:Tashkent": "Toshkent (Tashkent)", "UZ:Samarkand": "Samarqand (Samarkand)", "KZ:Almaty": "Almaty", "EG:Cairo": "Cairo (Al Qahirah)", "MA:Casablanca": "Casablanca", "IN:Bengaluru": "Bengaluru (Bangalore)", "IN:Kolkata": "Kolkata", "RU:Moscow": "Moscow (Moskva)", "RU:Saint Petersburg": "Saint Petersburg (Sankt-Peterburg)", "RU:Kazan": "Kazan", "GE:Tbilisi": "Tbilisi", "IQ:Baghdad": "Baghdad", "PS:Gaza": "Gaza", "XK:Pristina": "Prishtina" };
c.push({ name: "Al Quds (Jerusalem)", country: "PS", featureCode: "PPLA", population: 400000, loc: { coordinates: [35.23, 31.78] } });
const by = {}; for (const x of c) (by[x.country] = by[x.country] || []).push(x);
const ATLA = /^PPL[XQWH]$/, U = {}, TZ = {}; let n = 0;
for (const u of Object.keys(by).sort()) {
  if (u === "TR") { by[u].sort((a, b) => b.population - a.population).slice(0, 1).forEach((x) => (TZ["Europe/Istanbul"] = "TR")); continue; }
  const esik = ["US", "IN", "CN", "BR", "JP", "MX", "DE", "IT", "FR", "ES", "PH", "KR", "PL", "UA", "CO", "AR", "VN", "TH"].includes(u) ? 30000 : 15000;
  let l = by[u].filter((x) => x.population >= esik && !ATLA.test(x.featureCode)); if (l.length < 40) l = by[u].filter((x) => !ATLA.test(x.featureCode)).sort((a, b) => b.population - a.population).slice(0, 40);
  l.sort((a, b) => b.population - a.population); const g = new Set(), s = [];
  for (const x of l) { const [lo, la] = x.loc.coordinates; let ad = AD[u + ":" + x.name.replace(/[‘’ʻʼ]/g, "'")] || duz(x.name, u); if (u === "US") ad += ", " + x.adminCode; const k = ad + Math.round(la) + Math.round(lo); if (g.has(k)) continue; g.add(k);
    s.push(`${ad}|${Math.round(la * 100)}|${Math.round(lo * 100)}|${Math.round(m.point([la, lo]).decl)}`); let z; try { z = tz(la, lo); } catch (e) {} if (z && (!TZ[z] || TZ[z].n < x.population)) TZ[z] = { u, n: x.population }; }
  U[u] = s.join(";"); n += s.length;
}
const Z = {}; for (const z in TZ) { const u = TZ[z].u || TZ[z]; (Z[u] = Z[u] || []).push(z); }
const TZS = Object.entries(Z).map(([u, l]) => u + ":" + l.join(",")).join(";");
const out = `/* Şehir listesi: GeoNames (geonames.org), CC BY 4.0. Biçim: ad|enlem×100|boylam×100|manyetik sapma (2027) */\nwindow.SEHIRLER=${JSON.stringify(U)};\nwindow.SAAT_ULKE=${JSON.stringify(TZS)};\n`;
fs.writeFileSync("/home/claude/borc-kaza-defteri/www/veri/sehirler.js", out); console.log(Object.keys(U).length, "ülke", n, "şehir", (Buffer.byteLength(out) / 1024).toFixed(0) + " KB", require("zlib").gzipSync(out).length / 1024 | 0, "KB sıkışık");
console.log(U.SA.slice(0, 300)); console.log(U.AZ.slice(0, 300)); console.log(U.CY.slice(0, 200)); console.log(U.US.slice(0, 200)); console.log(TZS.slice(0, 300));
