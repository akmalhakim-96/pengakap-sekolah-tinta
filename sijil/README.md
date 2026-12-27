# Sijil Pengakap · Sekolah Tinta

Jana sijil lencana pengakap (PKK & PM) daripada template, dengan kelulusan Pemimpin Unit dan Guru Besar.

| Halaman | Untuk |
|---|---|
| `/sijil` | Ibu bapa: cari nama anak, muat turun sijil |
| `/sijil/urus` | Sir: template, jana sijil, senarai, pelulus |
| `/sijil/lulus` | Pemimpin Unit & Guru Besar |
| `/sijil/sah?s=…` | Pengesahan kod QR |

Laman bersambung ke Apps Script sebenar melalui `API_URL` dalam `assets/js/config.js`. Jika dikosongkan, laman berjalan dalam **mod contoh** dengan murid
rekaan (inilah yang digunakan oleh ujian).

> **Repo ini awam.** Jangan letak template sebenar, nama murid, tandatangan, password atau ID Sheet di sini.

## Pasang (sekali sahaja)

1. **Google Sheet.** Buka <https://sheets.new> dan namakan `Sijil Pengakap`. Jangan kongsi Sheet ini.
2. **Kod.** Menu *Extensions › Apps Script*. Padam isi `Code.gs`, tampal seluruh isi [`apps-script/Kod.gs`](apps-script/Kod.gs), simpan.
   ⚙️ *Project Settings* › tanda *Show "appsscript.json"*, kemudian ganti isinya dengan [`apps-script/appsscript.json`](apps-script/appsscript.json).
3. **Pasang.** Pilih fungsi `pasang` › *Run* › beri kebenaran. Tab, folder Drive dan emel berkala disediakan sendiri; kod admin dan God Master
   dihantar ke emel pemilik. Kemudian muat semula Sheet dan pilih **Sijil Pengakap › Tetapkan master list** (Sheet yang ada tab `SEMUA MURID`).
4. **Web App.** Dalam Apps Script: *Deploy › New deployment › Web app*. *Execute as* **Me**, *Who has access* **Anyone**. Salin URL `/exec`
   ke `API_URL` dalam `assets/js/config.js`.
5. **Domain.** Sistem ini ialah folder `sijil/` dalam laman `pengakap.sekolahtinta.my`; tiada tetapan domain berasingan.

**Jangan keluarkan sijil sebenar sebelum domain hidup**, kerana alamat itu dicetak dalam kod QR.

**Kemas kini kod kemudian:** menu Sheet *Sijil Pengakap › Kemas kini kod* (kod diambil daripada `main` repo ini, URL `/exec` kekal). Kod tidak pernah
dikemas kini sendiri; Sir yang menekan. Kod yang ditampal menjadi *kod asas*; kod baharu diuji, disimpan dalam Script Properties (`KOD_ISI…`) dan terus digunakan. Editor kekal menunjukkan kod asas.
Apps Script API tidak digunakan (Google tidak membenarkannya dalam projek biasa). Semak versi yang hidup: buka URL `/exec` › `versi`.

**Jika diminta menampal semula:** ganti seluruh isi `Code.gs`, simpan, kemudian *Deploy › Manage deployments* › ✏️ › *Version*: **New version** › *Deploy*.

## Hantar dari Sheet nombor sijil

Dalam Sheet data, tab `TETAPAN`: `SENARAI SIJIL` | pautan Sheet nombor sijil. Setiap tab Sheet itu perlu lajur NAMA, NO SIJIL, HANTAR (kotak semak) dan STATUS;
KAD PENGENALAN, TARIKH LULUS dan LENCANA dibaca jika ada. Tanda HANTAR → sijil dijana dan menunggu Pemimpin Unit.

## Ujian

```
node --test sijil/tests/*.test.js     # pelayan dan tampalan Excel
node sijil/tests/e2e.js               # aliran penuh dalam pelayar (perlu Playwright)
```
