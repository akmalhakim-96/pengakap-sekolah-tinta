# Laman Pengakap Sekolah Tinta

Pemilik: Sir Akmal. Bahasa laman: Bahasa Melayu. Mesra telefon dahulu. Perkara janggal → tanya Sir Akmal.

## Repo ini AWAM
Jangan commit: gambar murid, nama penuh murid, pautan/ID Sheet takwim koko (Sheet itu boleh DIEDIT oleh sesiapa yang ada pautan), kata laluan.
Gambar aktiviti dalam Drive sahaja.

## Keputusan
- Kandungan dikemas kini guru melalui Google Sheet + Drive (pilihan A Sir Akmal). Laman membaca Sheet terus (CSV gviz, SHEET_ID dalam config.js);
  TIADA Apps Script. Sheet itu dikongsi lihat sahaja kepada umum. `data/kandungan.json` = kandungan asal dan sandaran.
- TAKWIM: rujukan tetap ialah Sheet "TAKWIM PERJUMPAAN KOKO" (arahan Sir Akmal). Hanya unit PENGAKAP; semua tab bulan.
  Salin ke tab TAKWIM Sheet laman apabila takwim koko berubah (tidak automatik). Jangan padam baris program khas yang ditambah guru.
- Lencana tanpa SYARAT dan PDF dipapar "Akan datang". Jawatan murid dalam carta dipapar hanya jika NAMA diisi.
- Reka bentuk: warna seragam (Emerald Sea, Aspen Green), biru tua, emas; jalur corak skaf; papan tanda laluan; peta laluan lencana.
- Tarikh dalam Sheet disimpan sebagai teks hari/bulan/tahun.
- Halaman ditulis terus dalam HTML (tiada langkah binaan). Kepala/kaki: assets/js/kerangka.js. Logik + ujian: assets/js/logik.js, `npm test`.

## Folder `sijil/`
Sistem sijil Pengakap (`/sijil`) ialah projek berasingan dengan CLAUDE.md, ujian dan reka bentuk sendiri. Jangan ubah dari laman utama.
Domain pengakap.sekolahtinta.my masih dipegang repo sijil-pengakap-tinta: tambah `CNAME` di sini hanya selepas ia dilepaskan di sana.
