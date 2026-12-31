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
- Sheet "NO SIJIL PENGAKAP" Sir ialah SUMBER senarai (25 Dis 2026): Sir isi baris, tanda HANTAR (kotak semak; butang lukisan & menu tidak berfungsi dalam aplikasi Android), STATUS ditulis balik. Pautannya dalam tab TETAPAN Sheet data sahaja.
  Tab KELULUSAN = panel "Hantar semua yang sedia" (B3). `/urus` › Dari Google Sheet menunjukkan senarai yang sama. LA = Keahlian, WB = Penunggang Basikal, LK ikut lajur LENCANA, "PM" = Pengakap Muda. "/" pada KELUAR SIJIL = sudah dikeluarkan, tidak dihantar oleh "hantar semua".
  Kad pengenalan yang diisi di `/urus` tidak ditulis ke Sheet itu.
- Kod dikemas kini: gabung ke main, buka `API_URL?action=kemasKini` (v5 ke atas), sahkan `versi`. Fungsi `semakEmel` juga pintu untuk edit Sheet (pencetus onEdit), supaya kod tidak perlu ditampal.
- Tampalan mesti menerima susunan Sheet Sir "NO SIJIL PENGAKAP" terus: NO | NAMA | TARIKH LULUS | NO SIJIL | LENCANA | KELUAR SIJIL. Tarikh ikut setiap murid.
- Lencana Kepandaian perlu nama kepandaian (cth. KOLEKSI HOBI): medan `butir`, lajur KEPANDAIAN.
- Jawatan pelulus: **Pemimpin Unit** dahulu, kemudian **Guru Besar** (ikut sijil sebenar; bukan Coordinator/Principal). Kunci dalaman kekal COORDINATOR/PRINCIPAL.
- Data wajib setiap sijil: nama, kad pengenalan, no. sijil (keputusan Sir, 25 Dis 2026). PDF mengandungi kad pengenalan → awam mesti isi no. itu untuk membukanya; carian & QR tidak memulangkan IC.
- Template asal: folder Canva Sir (tidak diubah). Template sistem TANPA tandatangan; tandatangan keluar selepas lulus.
- /urus & /lulus: rupa formal, menu sisi, Log keluar di kepala.
- Sheet data & folder Drive sudah dicipta (peribadi); DNS diurus di Hostinger (CNAME `pengakap`).
- Apps Script tidak boleh dicipta oleh Claude: Sir tampal sekali sahaja, kemudian isi `API_URL` selepas Sir hantar URL /exec.
- Menu Sheet "Kemas kini kod" (persetujuan Sir, 25 Dis 2026): ambil Kod.gs dari `main` hanya bila Sir tekan. Selepas ubah Kod.gs, push ke `main` dan minta Sir tekan butang itu; jangan minta tampal semula.
- Lencana PKK (25 Dis 2026): 20 lencana bertemplate (6 template Sir + 14 yang dibina ikut template itu; hanya gambar & nama lencana berbeza). Fail template dalam folder Drive peribadi, didaftar dalam tab TEMPLATE. Template Canva baharu diletak dalam folder Canva Sir.
- Keris Gangsa/Perak/Emas & Rambu: sekolah TIDAK keluarkan sijil. CARA = LUAR dalam tab LENCANA; Sir muat naik gambar/PDF di /urus › Muat naik sijil → terus SIAP dalam rekod murid tanpa kelulusan, no. sijil pilihan.
- Gambar lencana gaya sulaman dilukis dengan `alat/` (Python), BUKAN ElevenLabs (keputusan Sir).

- WAJIB naikkan VERSI setiap kali Kod.gs diubah, kalau tidak butang "Kemas kini kod" menjawab "sudah terkini". Jika web perlukan kod itu, naikkan juga PERLU_VERSI (urus.js). Sahkan yang hidup: buka /exec › `versi`.
- Kaedah kemas kini sama seperti Hari Sukan (kod asas + KOD_ISI* dalam Script Properties). Apps Script API TIDAK boleh digunakan (projek Cloud lalai), jangan cuba lagi. Skop, trigger, menu atau pintu masuk baharu → ASAS_MIN = VERSI dan Sir kena tampal semula: elakkan. Pintu masuk baharu mesti ada dalam PINTU dan bermula dengan baris pintu_.

## Struktur
- Rupa `index.html` & `sah.html` ikut laman utama (Sir, 31 Dis 2026): `assets/css/ibu.css`, memakai fon dan gambar lencana dari `../assets`. `/urus` & `/lulus` kekal formal (gaya.css sahaja).
- `index.html` ibu bapa · `urus.html` Sir · `lulus.html` pelulus · `sah.html` QR.
- `apps-script/Kod.gs` pelayan. Tanpa `API_URL` (config.js) laman guna mod contoh: Kod.gs sebenar atas `gas-tiruan.js`.
- Teks dalam kod ditulis dalam BM; tambah terjemahan dalam `lang.js` (dan `lang-ar.js` untuk `index.html` dan `sah.html`).
- Ujian: `node --test tests/*.test.js` dan `node tests/e2e.js`.
