# Sijil Pengakap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Jana sijil lencana pengakap daripada template, dua kelulusan, terus masuk rekod murid.

**Architecture:** Laman statik (GitHub Pages) → Apps Script Web App (`Kod.gs`) → Google Sheet + Drive peribadi. Pelayar melukis
sijil atas imej template (kanvas) dan menghantar PDF siap. Tanpa `API_URL`, laman menjalankan `Kod.gs` yang sama dalam pelayar
atas servis Google tiruan (`gas-tiruan.js`), jadi mod contoh dan ujian Node menguji kod sebenar.

**Tech Stack:** HTML/CSS/JS tanpa binaan, Apps Script V8, pdf.js (baca template PDF), `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-sijil-pengakap-design.md`

## Global Constraints
- Repo AWAM: tiada template sebenar, nama sebenar, tandatangan, ID Sheet, password, emel.
- Tiada Telegram. Tiada No. IC. Nama murid tidak dikecilkan; pecah baris.
- Teks kod dalam BM; terjemahan dalam `lang.js`, Arab untuk `/` dan `/sijil` sahaja.
- Status: `MENUNGGU COORDINATOR → MENUNGGU PRINCIPAL → SIAP`, `DITOLAK`, `BATAL`.

## Review Focus
- Tampalan Excel dengan lajur Bil., baris tajuk atau lajur terbalik: nama dan no. tetap betul (Task 3).
- Murid senama: tidak pernah tertukar rekod, termasuk selepas kelas berubah (Task 1).
- Dua orang/tab menghantar serentak: no. sijil tidak berganda; PDF tidak disimpan dua kali (Task 1).
- Pelayar Principal ditutup sebelum PDF siap: sijil disambung kemudian, ibu bapa nampak "sedang disediakan" (Task 1, 4).
- Teks bermula `=` atau `+` tidak menjadi formula dalam Sheet (Task 1).

### Task 1: Pelayan `apps-script/Kod.gs` + `assets/js/gas-tiruan.js`
Test: `tests/kod.test.js`
- [x] `gas-tiruan.js` menghasilkan `GasTiruan.cipta(keadaan) → {servis, keadaan}`: SpreadsheetApp, DriveApp, PropertiesService, CacheService, LockService, Utilities, MailApp, ContentService, ScriptApp, Session.
- [x] GET `cari(q) | sijil(s) | pdf(s)`; POST `urusData | padan | jana | betulkan | batal | templateSimpan | templateImej | pelulusKod | pelulusEmel | lulusMasuk | lulusAktif | lulusData | lulusTtd | lulusPutus | sijilFail`.
- [x] Ujian: kod admin; padan tepat/pilih/tiada; pendua no. dan lencana; aliran dua kelulusan; Principal tidak boleh mendahului; tolak & betulkan; batal SIAP perlu God Master; awam tidak nampak sijil belum siap; cap tandatangan kekal; emel tanpa nama murid; versi template.

### Task 2: Pelukis `assets/js/sijil.js`
- [x] `Sijil.lukis(canvas, imej, susun, sijil, pelulus, {skala}) → [medan yang tidak muat]`, `Sijil.pdf([…]) → Blob`, `Sijil.susunAsal()`.

### Task 3: `/urus` (`urus.html`, `urus.js`, `susun.js`, `tampal.js`)
Test: `tests/tampal.test.js`
- [x] Template: muat naik PDF/gambar, seret & ubah saiz kotak, simpan versi. Jana: tampal, padan, pratonton, hantar. Senarai. Pelulus.

### Task 4: `/lulus`, `/`, `/sijil`, dwibahasa
- [x] Halaman kelulusan, carian, pengesahan QR, `lang.js`, `lang-ar.js`.

### Task 5: Ujian hujung ke hujung, panduan pasang, CLAUDE.md
- [x] `tests/e2e.js` (Playwright, mod contoh): 40 sijil, lulus, tolak, hantar semula, batal, QR; 390 px & 1280 px.
