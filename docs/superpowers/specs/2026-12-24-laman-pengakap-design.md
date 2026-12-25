# Laman Pengakap Sekolah Tinta — reka bentuk

**Tujuan.** Ganti Google Sites lama dengan laman moden di GitHub Pages: kandungan sama, mudah di telefon, senang diurus guru.
**Untuk siapa.** Ahli Pengakap dan ibu bapa membaca; pemimpin mengemas kini melalui Google Sheet dan Drive.

## Pendekatan
- **A. Google Sheet + Drive (dipilih Sir Akmal):** guru taip dalam Sheet, web berubah sendiri. Kos: pemasangan sekali.
- B. Edit terus dalam GitHub: ringkas dibina, tetapi setiap perubahan perlu kod.

## Keputusan
- Laman statik tanpa langkah binaan. Lima halaman: utama, lencana, aktiviti, takwim, info.
- `data/kandungan.json` = kandungan asal, dipapar sebelum Sheet disambung atau jika Sheet gagal. Data Sheet menggantikannya.
- **Takwim:** sumber tetap ialah Sheet "TAKWIM PERJUMPAAN KOKO" (keputusan Sir Akmal), disalin ke tab TAKWIM Sheet laman. Pautannya
  tidak ditulis dalam repo kerana Sheet itu boleh diedit oleh sesiapa yang ada pautan.
- **Pindaan 25 Dis 2026:** Apps Script digugurkan. Laman membaca Sheet terus supaya tiada pemasangan oleh Sir.
- Gambar murid dalam Drive sahaja, bukan dalam repo. Nama penuh murid tidak dipaparkan.
- Lencana tanpa nota ditanda "Akan datang". Hebahan yang tamat tempoh hilang sendiri.
- Rupa: Emerald Sea dan Aspen Green (warna seragam), biru tua dan emas; jalur corak skaf; papan tanda laluan; peta laluan lencana.

## Bukan matlamat
Log masuk murid, semakan kemajuan individu, sijil. Laman ini untuk maklumat.
