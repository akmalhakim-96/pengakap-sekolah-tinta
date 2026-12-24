/**
 * Laman Pengakap Sekolah Tinta — sambungan Google Sheet dan Drive.
 * Tampal dalam Sheet baharu: Sambungan › Apps Script. Panduan: apps-script/README.md
 *
 * Script Properties: GALERI_FOLDER (dicipta sendiri), TAKWIM_ID (menu › Sambung takwim koko).
 */
const ASAL = 'https://raw.githubusercontent.com/akmalhakim-96/pengakap-sekolah-tinta/main/data/kandungan.json';
const LAMAN_LAMA = 'https://sites.google.com/sekolahtinta.edu.my/pengakap-sekolah-tinta/aktiviti/';
const SIMPAN_SAAT = 600;

// Tajuk lajur dalam Sheet → nama medan di web. Lajur dicari ikut tajuk, bukan kedudukan.
const TAB = {
  HEBAHAN: { medan: 'hebahan', lajur: [['TAJUK', 'tajuk'], ['KETERANGAN', 'keterangan'], ['TARIKH MULA', 'mula', 't'], ['TARIKH TAMAT', 'tamat', 't'], ['PAUTAN', 'pautan']], wajib: 'tajuk' },
  PROGRAM: { medan: 'program', lajur: [['TARIKH', 'tarikh', 't'], ['TARIKH AKHIR', 'tarikhAkhir', 't'], ['MASA', 'masa'], ['PROGRAM', 'aktiviti'], ['UNIT', 'unit'], ['TEMPAT', 'tempat'], ['CATATAN', 'catatan']], wajib: 'tarikh' },
  AKTIVITI: { medan: 'aktiviti', lajur: [['TARIKH', 'tarikh', 't'], ['TARIKH AKHIR', 'tarikhAkhir', 't'], ['TAJUK', 'tajuk'], ['KETERANGAN', 'keterangan'], ['VIDEO YOUTUBE', 'video'], ['PAUTAN', 'pautan'], ['FOLDER GAMBAR', 'folder'], ['KOD', 'id']], wajib: 'tajuk' },
  ORGANISASI: { medan: 'organisasi', lajur: [['BAHAGIAN', 'bahagian'], ['JAWATAN', 'jawatan'], ['NAMA', 'nama']], wajib: 'jawatan' },
  LENCANA: { medan: 'lencana', lajur: [['KOD', 'kod'], ['PERINGKAT', 'peringkat'], ['NAMA', 'nama'], ['PENERANGAN', 'penerangan'], ['SYARAT', 'syarat'], ['PDF', 'pdf']], wajib: 'kod' }
};

// Gambar laman lama: KOD aktiviti → [tahun, perkataan dalam seksyen halaman itu].
const GAMBAR_LAMA = {
  'jsiq-2022': [2022, 'JOHOR SCOUTS INTERNATIONAL QURAN'], 'ujian-basikal-2022': [2022, 'UJIAN LENCANA BASIKAL'], 'ikatan-2022': [2022, 'IKATAN (29/7/2022)'],
  'kursus-pemimpin-2022': [2022, 'KURSUS KEPIMPINAN PENGAKAP'], 'laung-agung-2022': [2022, 'ISTIADAT LAUNG AGUNG'], 'agama-2022': [2022, 'AGAMA DI MALAYSIA'], 'kem-dakwah-2022': [2022, 'KEM DAKWAH PENGAKAP'],
  'lencana-berkumpulan-2023': [2023, 'AKTIVITI LENCANA BERKUMPULAN'], 'kemerdekaan-2023': [2023, 'AKTIVITI BULAN KEMERDEKAAN'], 'rumah-ibadah-2023': [2023, 'AGAMA DAN RUMAH IBADAH'], 'kem-uniform-2023': [2023, 'KEM PERKHEMAHAN UNIT BERUNIFORM'],
  'fun-run-2024': [2024, 'FUN RUN 2024'], 'logo-pengakap-2025': [2025, 'apa itu pengakap malaysia'],
  'ujian-gangsa-2026': [2026, 'UJIAN LENCANA KERIS GANGSA'], 'semakan-log-2026': [2026, 'SEMAKAN BUKU LOG'], 'buku-log-pm-2026': [2026, 'BUKU LOG PENGAKAP pm'], 'buku-log-pkk-2026': [2026, 'BUKU LOG PENGAKAP pkk']
};

function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, v); }

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Laman Pengakap')
    .addItem('1. Pasang', 'pasang')
    .addItem('2. Sambung takwim koko', 'sambungTakwim')
    .addItem('3. Pindahkan gambar laman lama', 'pindahGambarLama')
    .addSeparator().addItem('Kemas kini web sekarang', 'segarkan').addToUi();
}
function beritahu_(t) { try { SpreadsheetApp.getUi().alert(t); } catch (e) { console.log(t); } }

/** Cipta tab, isi kandungan asal, folder gambar dan pencetus. Selamat dijalankan semula. */
function pasang() {
  const ss = SpreadsheetApp.getActive();
  setProp_('SHEET_ID', ss.getId());
  const asal = JSON.parse(UrlFetchApp.fetch(ASAL).getContentText());
  Object.keys(TAB).forEach(n => {
    let s = ss.getSheetByName(n);
    const L = TAB[n].lajur;
    if (!s) {
      s = ss.insertSheet(n);
      s.getRange(1, 1, 1, L.length).setValues([L.map(l => l[0])]).setFontWeight('bold').setBackground('#103B39').setFontColor('#ffffff');
      s.setFrozenRows(1);
      s.getRange(1, 1, s.getMaxRows(), L.length).setNumberFormat('@').setWrap(true).setVerticalAlignment('top'); // teks biasa: tarikh tidak bertukar format
      L.forEach((l, i) => s.setColumnWidth(i + 1, { KETERANGAN: 420, PENERANGAN: 360, SYARAT: 460, TAJUK: 240, NAMA: 190, JAWATAN: 240 }[l[0]] || 130));
    }
    if (s.getLastRow() < 2) {
      const baris = (asal[TAB[n].medan] || []).map(o => L.map(l => l[2] === 't' ? tarikhPapar_(o[l[1]]) : String(o[l[1]] == null ? '' : o[l[1]])));
      if (baris.length) s.getRange(2, 1, baris.length, L.length).setValues(baris);
    }
  });
  folderGaleri_();
  siapkanAktiviti_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'bilaUbah').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('bilaUbah').forSpreadsheet(ss).onEdit().create();
  segarkan();
  beritahu_('Siap dipasang. Seterusnya: menu Laman Pengakap › 2. Sambung takwim koko.');
}

function sambungTakwim() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Sambung takwim koko', 'Tampal pautan Google Sheet takwim koko. Web hanya membaca baris unit Pengakap.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const id = (r.getResponseText().match(/[-\w]{25,}/) || [])[0];
  if (!id) return ui.alert('Pautan itu bukan pautan Google Sheet.');
  let t;
  try { t = bacaTakwimKoko_(id); } catch (e) { return ui.alert('Sheet itu tidak dapat dibuka: ' + e.message); }
  if (!t.length) return ui.alert('Tiada baris unit Pengakap ditemui, jadi takwim lama dikekalkan.');
  setProp_('TAKWIM_ID', id);
  segarkan();
  ui.alert('Bersambung: ' + new Set(t.map(x => x.tarikh)).size + ' tarikh perjumpaan ditemui.');
}

function bilaUbah() { siapkanAktiviti_(); segarkan(); }
function segarkan() { const c = CacheService.getScriptCache(); c.remove('bil'); }

// ---------- Web ----------
function doGet() {
  let t;
  try { t = simpanan_() || simpan_(JSON.stringify(kandungan_())); }
  catch (e) { console.error(e); t = JSON.stringify({ ok: false }); }
  return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.JSON);
}
// Had simpanan 100 KB setiap kunci: pecahkan.
function simpan_(t) {
  const p = t.match(/[\s\S]{1,30000}/g) || [], o = { bil: String(p.length) };
  p.forEach((x, i) => { o['b' + i] = x; });
  CacheService.getScriptCache().putAll(o, SIMPAN_SAAT);
  return t;
}
function simpanan_() {
  const c = CacheService.getScriptCache(), n = Number(c.get('bil'));
  if (!n) return '';
  const k = Array.from({ length: n }, (_, i) => 'b' + i), o = c.getAll(k);
  return k.every(x => o[x]) ? k.map(x => o[x]).join('') : '';
}

function buku_() { return SpreadsheetApp.openById(prop_('SHEET_ID')); }

function kandungan_() {
  const ss = buku_(), d = { ok: true, dikemas: Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd') };
  Object.keys(TAB).forEach(n => { const s = ss.getSheetByName(n); if (s) d[TAB[n].medan] = bacaTab_(s, TAB[n]); });
  (d.program || []).forEach(p => { p.jenis = 'program'; p.aktiviti = p.aktiviti || 'Program'; });
  // Takwim koko belum disambung atau gagal dibaca → takwim tidak dihantar; web guna takwim dalam repo. Program tetap dihantar.
  if (prop_('TAKWIM_ID')) { try { d.takwim = bacaTakwimKoko_(prop_('TAKWIM_ID')); } catch (e) { console.error('Takwim koko: ' + e.message); } }
  (d.aktiviti || []).forEach(a => { a.gambar = gambarFolder_(a.folder); delete a.folder; });
  return d;
}

function bacaTab_(s, t) {
  const v = s.getDataRange().getDisplayValues(), tajuk = (v[0] || []).map(x => x.trim().toUpperCase());
  const ke = t.lajur.map(l => tajuk.indexOf(l[0]));
  return v.slice(1).map(r => {
    const o = {};
    t.lajur.forEach((l, i) => { const x = ke[i] < 0 ? '' : String(r[ke[i]]).trim(); o[l[1]] = l[2] === 't' ? tarikhIso_(x) : x; });
    return o;
  }).filter(o => o[t.wajib]);
}

/** Baca semua tab bulan dalam Sheet takwim koko; ambil baris unit PENGAKAP sahaja. */
function bacaTakwimKoko_(id) {
  const hasil = [];
  SpreadsheetApp.openById(id).getSheets().forEach(s => {
    const v = s.getDataRange().getDisplayValues();
    const h = v.findIndex(r => r.some(x => x.trim().toUpperCase() === 'TARIKH'));
    if (h < 0) return;
    const T = v[h].map(x => x.trim().toUpperCase()), cari = p => T.findIndex(x => x.indexOf(p) === 0);
    const c = { t: cari('TARIKH'), u: cari('NAMA UNIT'), p: cari('TEMPAT'), n: cari('CATATAN'), m: cari('MASA') };
    if (c.u < 0) return;
    v.slice(h + 1).forEach(r => {
      const unit = String(r[c.u]).trim().toUpperCase().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
      const tarikh = tarikhIso_(r[c.t]);
      if (unit.indexOf('PENGAKAP') !== 0 || !tarikh) return;
      const x = i => i < 0 ? '' : String(r[i]).trim();
      hasil.push({ tarikh: tarikh, tarikhAkhir: '', unit: kemas_(unit), tempat: kemas_(x(c.p)), aktiviti: 'Perjumpaan', masa: x(c.m), catatan: kemas_(x(c.n)), jenis: 'perjumpaan' });
    });
  });
  return hasil.sort((a, b) => a.tarikh < b.tarikh ? -1 : a.tarikh > b.tarikh ? 1 : 0);
}
/** "FOYER LEVEL 4" → "Foyer Level 4". Teks campuran huruf besar/kecil dibiarkan. */
function kemas_(t) {
  t = String(t || '').trim();
  return t !== t.toUpperCase() ? t : t.toLowerCase().replace(/(^|[\s\-\/(])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
}

// ---------- Tarikh ----------
const BLN_ = { jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12 };
/** "2-Apr-2027", "2/4/2027", "2 April 2027", "2027-04-02", "2024" → ISO. Hari dahulu, kemudian bulan. */
function tarikhIso_(x) {
  const t = String(x || '').trim();
  let m;
  const iso = (y, b, h) => {
    y = Number(y); b = Number(b); h = Number(h); if (y < 100) y += 2000;
    const d = new Date(Date.UTC(y, b - 1, h));
    return b >= 1 && b <= 12 && d.getUTCDate() === h ? y + '-' + ('0' + b).slice(-2) + '-' + ('0' + h).slice(-2) : '';
  };
  if (/^\d{4}$/.test(t)) return t;
  if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return iso(m[1], m[2], m[3]);
  if ((m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/))) return iso(m[3], m[2], m[1]);
  if ((m = t.match(/(\d{1,2})[\s\-]+([A-Za-z]{3})[A-Za-z]*[\s\-,]+(\d{4}|\d{2})$/))) return iso(m[3], BLN_[m[2].toLowerCase()] || 0, m[1]);
  return '';
}
function tarikhPapar_(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : p[0]; }

// ---------- Gambar ----------
function folderGaleri_() {
  const id = prop_('GALERI_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* folder dipadam: cipta baharu */ } }
  const f = DriveApp.createFolder('Galeri Laman Pengakap');
  setProp_('GALERI_FOLDER', f.getId());
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { beritahu_('Folder "Galeri Laman Pengakap" sudah dicipta tetapi belum boleh dilihat umum. Buka folder itu › Share › Anyone with the link › Viewer.'); }
  return f;
}
/** Setiap aktiviti: beri KOD dan folder gambar jika belum ada. */
function siapkanAktiviti_() {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) return;
  try {
    const s = buku_().getSheetByName('AKTIVITI'); if (!s || s.getLastRow() < 2) return;
    const v = s.getDataRange().getDisplayValues(), T = v[0].map(x => x.trim().toUpperCase());
    const c = { t: T.indexOf('TARIKH'), j: T.indexOf('TAJUK'), f: T.indexOf('FOLDER GAMBAR'), k: T.indexOf('KOD') };
    if (c.j < 0 || c.f < 0 || c.k < 0) return;
    const guna = v.slice(1).map(r => r[c.k]).filter(String);
    v.slice(1).forEach((r, i) => {
      const tarikh = c.t < 0 ? '' : tarikhIso_(r[c.t]);
      if (!r[c.j].trim() || !tarikh) return; // tunggu sehingga tarikh dan tajuk siap ditaip
      if (!r[c.k]) {
        const asas = (r[c.j].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'aktiviti') + '-' + tarikh.slice(0, 4);
        let kod = asas, n = 2; while (guna.indexOf(kod) >= 0) kod = asas + '-' + n++;
        guna.push(kod); s.getRange(i + 2, c.k + 1).setValue(kod);
      }
      if (!r[c.f]) s.getRange(i + 2, c.f + 1).setValue(folderGaleri_().createFolder(tarikh + ' ' + r[c.j].trim()).getUrl());
    });
  } finally { kunci.releaseLock(); }
}
function idFolder_(u) { return (String(u || '').match(/folders\/([-\w]{20,})/) || [])[1] || ''; }
function gambarFolder_(u) {
  const id = idFolder_(u); if (!id) return [];
  try {
    const it = DriveApp.getFolderById(id).getFiles(), g = [];
    while (it.hasNext()) { const f = it.next(); if (/^image\//.test(f.getMimeType())) g.push([f.getName(), f.getId()]); }
    return g.sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).map(x => x[1]);
  } catch (e) { return []; }
}

// ---------- Pindah gambar laman lama ----------
/** Alamat gambar dalam seksyen halaman lama yang mengandungi `kunci`. */
function gambarSeksyen_(html, kunci) {
  const rata = t => t.replace(/[^a-z0-9]/gi, '').toLowerCase(), k = rata(kunci);
  const teks = h => rata(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, ''));
  const s = html.split(/(?=<section)/).slice(1).filter(x => teks(x).indexOf(k) >= 0)[0];
  if (!s) return [];
  const u = [], re = /<img[^>]+src="([^"]+)"|background-image:\s*url\(([^)]+)\)/g; let m;
  while ((m = re.exec(s))) {
    const a = (m[1] || m[2]).replace(/&amp;/g, '&').replace(/&quot;|["']/g, '');
    const penuh = a.charAt(0) === '/' ? 'https://sites.google.com' + a : a;
    if (penuh.indexOf('sitesv-images') >= 0 && u.indexOf(penuh) < 0) u.push(penuh);
  }
  return u;
}
/** Boleh dijalankan berulang kali: folder yang sudah ada gambar dilangkau. Berhenti selepas 4.5 minit dan sambung sendiri. */
function pindahGambarLama() {
  const mula = Date.now(), s = buku_().getSheetByName('AKTIVITI'), akt = bacaTab_(s, TAB.AKTIVITI);
  let bil = 0, baki = false; const gagal = [];
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'pindahGambarLama').forEach(t => ScriptApp.deleteTrigger(t));
  for (const a of akt) {
    const g = GAMBAR_LAMA[a.id], id = idFolder_(a.folder);
    if (!g || !id) continue;
    const f = DriveApp.getFolderById(id);
    if (f.getFiles().hasNext()) continue;
    if (Date.now() - mula > 270000) { baki = true; break; }
    // Pautan gambar cepat luput: ambil halaman semula untuk setiap aktiviti, kemudian terus muat turun.
    const u = gambarSeksyen_(UrlFetchApp.fetch(LAMAN_LAMA + g[0]).getContentText(), g[1]);
    const fail = [];
    UrlFetchApp.fetchAll(u.map(x => ({ url: x, muteHttpExceptions: true }))).forEach((r, i) => {
      const b = r.getBlob(), jenis = String(b.getContentType());
      if (r.getResponseCode() === 200 && /^image\//.test(jenis)) fail.push(b.setName(('0' + (i + 1)).slice(-2) + '.' + jenis.split('/')[1].replace('jpeg', 'jpg')));
    });
    if (fail.length < u.length || !u.length) { gagal.push(a.tajuk); if (!fail.length) continue; }
    fail.forEach(b => f.createFile(b)); bil += fail.length;
  }
  segarkan();
  if (baki) ScriptApp.newTrigger('pindahGambarLama').timeBased().after(60000).create();
  beritahu_(bil + ' gambar dipindahkan.' + (baki ? ' Selebihnya disambung sendiri dalam 1 minit.' : '') + (gagal.length ? ' Tidak lengkap: ' + gagal.join(', ') + '.' : ''));
}
