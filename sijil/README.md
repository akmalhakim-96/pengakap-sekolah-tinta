# Sijil Pengakap · Sekolah Tinta

Jana sijil lencana pengakap (PKK & PM) daripada template, dengan kelulusan Coordinator Kokurikulum dan Principal.

| Halaman | Untuk |
|---|---|
| `/sijil` | Ibu bapa: cari nama anak, muat turun sijil |
| `/sijil/urus` | Sir: template, jana sijil, senarai, pelulus |
| `/sijil/lulus` | Coordinator Kokurikulum & Principal |
| `/sijil/sah?s=…` | Pengesahan kod QR |

Selagi `API_URL` dalam `assets/js/config.js` kosong, laman berjalan dalam **mod contoh** dengan murid rekaan.

> **Repo ini awam.** Jangan letak template sebenar, nama murid, tandatangan, password atau ID Sheet di sini.

## Pasang (sekali sahaja)

1. **Google Sheet.** Buka <https://sheets.new> dan namakan `Sijil Pengakap`. Jangan kongsi Sheet ini.
2. **Kod.** Menu *Extensions › Apps Script*. Padam isi `Code.gs`, tampal seluruh isi [`apps-script/Kod.gs`](apps-script/Kod.gs), simpan.
3. **Pasang.** Pilih fungsi `pasang` › *Run* › beri kebenaran. Tab, folder Drive dan emel berkala disediakan sendiri; kod admin dan God Master
   dihantar ke emel pemilik. Kemudian muat semula Sheet dan pilih **Sijil Pengakap › Tetapkan master list** (Sheet yang ada tab `SEMUA MURID`).
4. **Web App.** Dalam Apps Script: *Deploy › New deployment › Web app*. *Execute as* **Me**, *Who has access* **Anyone**. Salin URL `/exec`
   ke `API_URL` dalam `assets/js/config.js`.
5. **Domain.** Sistem ini ialah folder `sijil/` dalam laman `pengakap.sekolahtinta.my`; tiada tetapan domain berasingan.

**Jangan keluarkan sijil sebenar sebelum domain hidup**, kerana alamat itu dicetak dalam kod QR.

Kemas kini kod kemudian: tampal `Kod.gs` baharu, *Deploy › Manage deployments › ✏️ › New version*. URL tidak berubah.

## Ujian

```
node --test sijil/tests/*.test.js     # pelayan dan tampalan Excel
node sijil/tests/e2e.js               # aliran penuh dalam pelayar (perlu Playwright)
```
