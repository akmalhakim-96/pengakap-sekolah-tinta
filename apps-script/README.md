# Pemasangan Google Sheet (sekali sahaja)

1. Buka https://sheets.new dengan akaun sekolah. Namakan **Laman Pengakap**.
2. **Sambungan › Apps Script**. Padam semua kod di situ, tampal kandungan `Kod.gs`, simpan.
3. **Tetapan Projek** (gear) › tandakan **Tunjukkan fail manifes "appsscript.json"**. Buka fail itu, tampal kandungan `appsscript.json`, simpan.
4. Muat semula Sheet. Menu **Laman Pengakap** muncul. Tekan **1. Pasang** dan benarkan akses.
5. Tekan **2. Sambung takwim koko** dan tampal pautan Sheet takwim koko.
6. Tekan **3. Pindahkan gambar laman lama**. Gambar masuk ke folder Drive "Galeri Laman Pengakap" ikut aktiviti. Laman lama mesti masih hidup.
7. Dalam Apps Script: **Gunakan › Penggunaan baharu › Aplikasi web**. Laksanakan sebagai: **Saya**. Akses: **Sesiapa sahaja**. Salin alamat yang berakhir `/exec`.
8. Letakkan alamat itu dalam `assets/js/config.js` (API_URL).

Takwim tahun baharu: ulang langkah 5 dengan pautan Sheet baharu.
Gambar tidak keluar di web: pastikan folder "Galeri Laman Pengakap" dikongsi **Anyone with the link · Viewer**.
