# Laman Pengakap — pelan pelaksanaan

**Spec:** ../specs/2026-12-24-laman-pengakap-design.md · **Teknologi:** HTML/CSS/JS modul, Google Apps Script, `node --test`

- [x] 1. `assets/js/logik.js` — `formatTarikh, hariIni, hebahanAktif, kumpulTakwim, seterusnya, kumpulTahun, huraiSyarat, urlSelamat, esc` + ujian
- [x] 2. `assets/js/data.js` — `muat(papar)`: benih → simpanan telefon → Sheet
- [x] 3. Lima halaman + `assets/css/style.css`, `kerangka.js` (kepala/kaki), `galeri.js` (paparan gambar)
- [x] 4. `apps-script/Kod.gs` — `pasang, doGet, bacaTakwimKoko_, pindahGambarLama` + ujian dengan objek tiruan
- [x] 5. Semak pada telefon dan komputer; README dan panduan pemasangan

**Fokus semakan:** Sheet kosong atau tajuk diubah; tarikh ditaip pelbagai cara; Sheet gagal dimuat; tiada perjumpaan akan datang; pautan berbahaya dalam sel.
