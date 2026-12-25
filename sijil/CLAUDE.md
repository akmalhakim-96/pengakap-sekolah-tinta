# Sijil Pengakap — Sekolah Tinta

Sistem jana sijil lencana pengakap (PKK & PM). Pemilik: Sir Akmal. Balas dalam Bahasa Melayu, ringkas.
Reka bentuk: `docs/superpowers/specs/2026-12-24-sijil-pengakap-design.md`. Konsep sama dengan sistem sijil Hari Sukan.

## Repo ini AWAM
Jangan commit: template sebenar, nama murid/pelulus sebenar, tandatangan, ID Google Sheet, password, emel.
Semua dalam Sheet, Drive peribadi atau Script Properties. Data contoh mesti rekaan.

## Keputusan Sir
- Alamat `pengakap.sekolahtinta.my/sijil` (keputusan Sir, 25 Dis 2026): folder `sijil/` dalam repo laman web pengakap. QR = `/sijil/sah?s=<token>`; jangan tukar selepas sijil dicetak.
- Semua data dalam Google Sheet. TIADA Telegram.
- Sir masukkan nama + no. sijil → jana → Pemimpin Unit lulus → Guru Besar lulus → terus masuk rekod murid.
- Tidak mengikut sistem Firebase lama.
- Nama murid tidak dikecilkan pada sijil; pecah baris (sama seperti sijil sukan).
- Tampalan mesti menerima susunan Sheet Sir "NO SIJIL PENGAKAP" terus: NO | NAMA | TARIKH LULUS | NO SIJIL | LENCANA | KELUAR SIJIL. Tarikh ikut setiap murid.
- Lencana Kepandaian perlu nama kepandaian (cth. KOLEKSI HOBI): medan `butir`, lajur KEPANDAIAN.
- Jawatan pelulus: **Pemimpin Unit** dahulu, kemudian **Guru Besar** (ikut sijil sebenar; bukan Coordinator/Principal). Kunci dalaman kekal COORDINATOR/PRINCIPAL.
- Data wajib setiap sijil: nama, kad pengenalan, no. sijil (keputusan Sir, 25 Dis 2026). PDF mengandungi kad pengenalan → awam mesti isi no. itu untuk membukanya; carian & QR tidak memulangkan IC.
- Template asal: folder Canva Sir (tidak diubah). Template sistem TANPA tandatangan; tandatangan keluar selepas lulus.
- /urus & /lulus: rupa formal, menu sisi, Log keluar di kepala.
- Sheet data & folder Drive sudah dicipta (peribadi); DNS diurus di Hostinger (CNAME `pengakap`).
- Apps Script tidak boleh dicipta oleh Claude: Sir tampal sekali sahaja, kemudian isi `API_URL` selepas Sir hantar URL /exec.
- Menu Sheet "Kemas kini kod" (persetujuan Sir, 25 Dis 2026): ambil Kod.gs dari `main` hanya bila Sir tekan. Selepas ubah Kod.gs, push ke `main` dan minta Sir tekan butang itu; jangan minta tampal semula.

- Bila web perlukan Kod.gs baharu: naikkan VERSI (Kod.gs) dan PERLU_VERSI (urus.js).

## Struktur
- `index.html` ibu bapa · `urus.html` Sir · `lulus.html` pelulus · `sah.html` QR.
- `apps-script/Kod.gs` pelayan. Tanpa `API_URL` (config.js) laman guna mod contoh: Kod.gs sebenar atas `gas-tiruan.js`.
- Teks dalam kod ditulis dalam BM; tambah terjemahan dalam `lang.js` (dan `lang-ar.js` untuk `index.html` dan `sah.html`).
- Ujian: `node --test tests/*.test.js` dan `node tests/e2e.js`.
