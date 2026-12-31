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
- Lencana: maklumat dan syarat sahaja (Sir, 31 Dis 2026). JANGAN paut buku nota/buku log PDF di laman; Sir sudah menutup fail itu. Lencana tanpa SYARAT dipapar "Akan datang". Jawatan murid dalam carta dipapar hanya jika NAMA diisi.
- Reka bentuk: warna seragam (Emerald Sea, Aspen Green), biru tua, emas; jalur corak skaf; papan tanda laluan; peta laluan lencana.
- Rupa hidup untuk ibu bapa (permintaan Sir, 31 Dis 2026): banner bergerak di laman depan (assets/js/utama.js), hebahan aktif dalam Sheet jadi banner sendiri; kepala berwarna `.pentas` setiap halaman; ilustrasi dalam assets/js/seni.js. Hormati "kurangkan gerakan".
- Gerakan (Sir, 31 Dis 2026: animasi, tulisan dan kesan lembut di semua halaman): assets/js/gerak.js + assets/css/gerak.css. Hanya transform/translate/opacity (kekal 60 fps); kandungan mesti tetap terpapar tanpa skrip ini.
- Tarikh dalam Sheet disimpan sebagai teks hari/bulan/tahun.
- Halaman ditulis terus dalam HTML (tiada langkah binaan). Kepala/kaki: assets/js/kerangka.js. Logik + ujian: assets/js/logik.js, `npm test`.

## Folder `sijil/`
Sistem sijil Pengakap (`/sijil`) ialah projek berasingan dengan CLAUDE.md, ujian dan reka bentuk sendiri. Jangan ubah dari laman utama.
`CNAME` di akar repo: domain dikongsi laman utama dan `/sijil`.

## Halaman admin (`/admin`)
Pilihan B Sir Akmal (25 Dis 2026). `admin.html` + `assets/js/admin.js` → Apps Script `admin-script/Kod.gs` (projek BERASINGAN, bukan dalam Sheet laman) → Sheet + Drive.
ID Sheet koko dan kod admin dalam Script Properties sahaja. Takwim: baris SUMBER=KOKO diganti setiap hari jam 5 pagi; program lain tidak disentuh.
Tab IBU BAPA = "Soalan ibu bapa" di laman utama. Kod dikemas kini melalui butang di /admin (kaedah kod asas + KOD_ISI*, sama seperti sijil; bukan Apps Script API).
Claude mengemas kini kod terus (permintaan Sir, 25 Dis 2026): gabung ke main, kemudian buka ADMIN_URL + `?action=kemasKini` dan sahkan `versi`.
Kod admin dipilih Sir sendiri di /admin › Tukar kod admin (perlu God Master selepas kali pertama). Kod sebenar JANGAN dalam repo, PR atau memori.
WAJIB naikkan VERSI dalam Kod.gs setiap kali ia diubah.
Dirancang: Telegram untuk arahan, gambar, draf dan kelulusan Sir (agent Aktiviti).

## Pendaftaran ahli (`/daftar.html`)
Borang umum (medan pilihan Sir daripada PPM-1A, 27 Dis 2026; tandatangan ibu bapa dibuka selepas semua diisi, semua fail dalam folder Drive peribadi "PENDAFTARAN 2027", DAFTAR_FOLDER) → `daftar_` dalam `admin-script/Kod.gs` → Sheet PERIBADI yang dicipta sendiri (Script Property DAFTAR_ID). Jangan simpan dalam Sheet laman: ia umum.
Jawapan pelayan tidak boleh mendedahkan rekod sedia ada. Tujuh lajur pertama ikut susunan senarai ahli dalam MASTER PENGAKAP. Tahun baharu: tukar DAFTAR_TAHUN dan teks 2026/2027 dalam daftar.html, index.html, info.js, admin.js.
Setiap pendaftaran dijana sebagai PDF borang rasmi PPM-1(A) (permintaan Sir): `admin-script/ppm-1a.pdf` ialah borang asal PPM Daerah Petaling (RM 7.00; SELANGOR/PETALING pracetak dibuang) dengan objek kosong /TintaIsi dan /TintaTtd; `binaPdf_` mengisinya, dan nilai tetap ada dalam DAFTAR_TETAP. PDF yang gagal dicuba semula jam 5 pagi; kosongkan sel BORANG PDF untuk menjana semula.
DITUTUP sementara (Sir, 27 Dis 2026) sehingga selepas mesyuarat yuran. Buka semula hanya apabila Sir minta: DAFTAR_BUKA dalam config.js dan Kod.gs (naikkan VERSI), teks dalam index.html dan info.html.
