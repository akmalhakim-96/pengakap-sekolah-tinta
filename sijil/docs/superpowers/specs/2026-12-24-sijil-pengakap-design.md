# Sijil Pengakap Tinta: reka bentuk

Status: diteruskan atas arahan Sir · 24 Dis 2026

Tanda **(S)** = keputusan Sir. Tanda **(C)** = cadangan saya; tukar jika tidak sesuai.

> **Kemas kini 25 Dis 2026 (Sir):** alamat menjadi `pengakap.sekolahtinta.my/sijil`, dalam repo laman web pengakap. Halaman: `/sijil`, `/sijil/urus`, `/sijil/lulus`, `/sijil/sah`.

## Tujuan
Sir masukkan nama murid dan no. sijil, sistem jana sijil lencana daripada template Sir. Coordinator Kokurikulum dan
Principal lulus serta tandatangan dalam web. Sijil siap terus masuk ke rekod murid itu. **(S)**

## Konsep
- Web di GitHub, semua data dalam Google Sheet, sama seperti sistem sukan. **(S)**
- Web, repo dan Sheet sendiri, berasingan daripada sukan. **(S: pilihan A)** Alamat `pengakap.sekolahtinta.my`. **(C)**
- Tidak mengikut sistem Firebase lama. **(S)** Data lama tidak dipindahkan. **(C)**
- Tiada kelulusan atau mesej Telegram. **(S)** Pelulus dimaklumkan melalui emel. **(C)**

## Empat halaman
| Alamat | Untuk | Masuk |
|---|---|---|
| `/` | Ibu bapa dan murid | Tanpa login, cari nama |
| `/urus` | Sir | Kod admin |
| `/lulus` | Coordinator Kokurikulum dan Principal | Password sendiri |
| `/sijil` | Sesiapa yang imbas QR | Tanpa login |

### `/urus`
1. **Template.** Pilih lencana, muat naik template (PDF atau gambar, menegak atau melintang), kemudian seret kotak ke
   tempatnya: nama, no. sijil, tarikh, tandatangan Coordinator, tandatangan Principal, QR. Kelas ialah kotak pilihan.
   Boleh ubah saiz dan warna tulisan. Buat sekali sahaja bagi setiap lencana, dengan pratonton nama panjang.
2. **Jana sijil.** Pilih lencana dan tarikh, kemudian masukkan murid:
   - seorang: taip nama, pilih daripada senarai, isi no. sijil; atau
   - ramai: tampal dua lajur dari Excel (nama, no. sijil).
   Sistem padankan dengan master list. Nama yang tidak pasti ditanda untuk Sir pilih; tiada tekaan senyap.
   Semak pratonton, kemudian tekan **Hantar untuk kelulusan**.
3. **Senarai sijil.** Tapis ikut status, lencana dan kelas. Betulkan yang ditolak dan hantar semula. Batalkan yang silap.
4. **Pelulus.** Jana kod sekali guna dan hantar ke emel, seperti sijil sukan.

### `/lulus`
Kali pertama: kod sekali guna, tetapkan password, isi nama, tandatangan dalam kotak. Selepas itu: lihat sijil yang menunggu,
**Lulus semua** atau pilih, atau **Tolak** dengan sebab. Setiap sijil boleh dibuka penuh sebelum diluluskan.

### `/` dan `/sijil`
Cari nama anak, nampak nama, kelas dan sijil yang sudah siap, lihat atau muat turun PDF. QR membuka halaman
"Sijil sah" dengan nama, lencana, no. sijil dan tarikh, atau "Sijil tidak sah / dibatalkan".

## Perjalanan sijil
`MENUNGGU COORDINATOR → MENUNGGU PRINCIPAL → SIAP`, atau `DITOLAK`, atau `BATAL`.
- Principal hanya menerima sijil yang sudah lulus Coordinator. **(C, sama seperti sukan)**
- SIAP: terus keluar dalam rekod murid, dan PDF disimpan dalam Drive ikut kelas.
- DITOLAK: kembali kepada Sir dengan sebab. Hantar semula bermula daripada Coordinator.
- Sijil SIAP tidak diubah. Jika silap: BATAL (God Master), kemudian jana baharu. QR lama menunjukkan "dibatalkan".
- Nama dan tandatangan pelulus dikunci semasa lulus, jadi pertukaran pelulus tidak mengubah sijil lama.

## Peraturan
- No. sijil sama untuk lencana sama: ditolak. **(C)**
- Murid sudah ada lencana itu: amaran; Sir perlu tanda untuk teruskan. **(C)**
- Nama panjang tidak dikecilkan; pecah kepada dua baris (sama seperti sukan). Jika kotak tidak cukup, Sir diberi amaran
  sebelum menghantar.
- Sijil terikat pada versi template semasa dijana. Menukar template hanya memberi kesan kepada sijil baharu.
- Ibu bapa tidak nampak sijil yang belum siap.
- **No. IC tidak dikumpul langsung.** Carian ikut nama, seperti web sukan. **(C)** Berubah hanya jika template perlu IC.

## Emel
Apabila ada sijil menunggu, pelulus berkenaan terima satu emel ringkasan setiap 15 minit paling kerap: bilangan dan pautan
sahaja, tanpa nama murid. Sir terima emel jika ada yang ditolak.

## Senarai lencana permulaan
- **PKK:** Keahlian, Wajib, Kepandaian (Kegemaran, Pengetahuan, Perkhidmatan), Keris Gangsa, Keris Perak, Keris Emas.
- **PM:** Keahlian, Wajib, Kepandaian (Kegemaran, Pengetahuan, Perkhidmatan), Maju, Usaha, Jaya.

Boleh tambah atau tukar nama dalam Sheet. Rekod PKK kekal selepas murid naik ke PM.

## Data
- Sheet peribadi baharu "Sijil Pengakap": tab LENCANA (termasuk kedudukan kotak), SIJIL, TETAPAN, LOG.
- Nama dan kelas dibaca terus daripada tab SEMUA MURID master list sedia ada, dibaca sahaja.
- Folder Drive peribadi: `Template` dan `Sijil / <kelas>`.
- Repo awam: tiada template, nama sebenar, tandatangan, ID Sheet, password atau alamat emel.
- Template kosong hanya dihantar kepada Sir dan pelulus yang sudah log masuk. Ibu bapa menerima PDF siap sahaja.

## Rupa
Gaya sama dengan web sukan, warna hijau dan emas pengakap, mesra telefon. Butang EN | BM pada semua halaman; bahasa Arab
pada halaman ibu bapa dan QR. Tulisan pada sijil ikut template.

## Cara bina yang dipertimbangkan
**Tempat**
- **A. Web sendiri: dipilih Sir.** Alamat pada QR kekal bertahun-tahun; perlu satu tetapan domain.
- B. Dalam web sukan: tiada domain baharu, tetapi terikat pada web Hari Sukan 2027.

**Menjana sijil**
- **Lukis atas template dalam pelayar: cadangan (C).** Kod sijil sukan diguna semula, pratonton serta-merta, terima apa-apa template.
  PDF akhir dibuat oleh pelayar Principal selepas lulus; yang tertinggal disambung apabila `/lulus` atau `/urus` dibuka.
- Google Slides mail merge: mudah disunting, tetapi perlahan untuk satu kelas, dan setiap template perlu dibina semula dalam Slides.

## Bukan dalam versi pertama
Peta lencana dan senarai layak, laporan PAJSK, muat naik sijil lama bercetak, notifikasi telefon.

## Gagal jika
- Sijil bertandatangan keluar tanpa kedua-dua kelulusan.
- Nama atau no. sijil tercetak salah tanpa amaran.
- Template kosong atau data murid boleh dimuat turun oleh orang luar.

## Ujian sebelum serah
- Aliran penuh dengan murid rekaan: jana 40 sijil, lulus, tolak, hantar semula, batal, imbas QR.
- Nama panjang, no. sijil berulang, murid senama, template menegak dan melintang.
- Cubaan tanpa login, dan cubaan Principal meluluskan sebelum Coordinator.
- Telefon 390 px dan komputer.

## Terpulang kepada pembina
Susunan fail, nama fungsi, format simpanan kedudukan kotak, resolusi imej (sasaran: jelas apabila dicetak A4).

## Diperlukan daripada Sir
1. Satu template contoh. Jika ada ruang tandatangan pihak luar, tandatangan itu perlu sudah ada pada template atau dibuat selepas cetak.
2. Repo GitHub baharu (Public, kerana GitHub Pages percuma memerlukannya).
3. Rekod domain `pengakap` → `akmalhakim-96.github.io`, dan tampal kod Apps Script sekali. Langkah akan diberi satu per satu.
