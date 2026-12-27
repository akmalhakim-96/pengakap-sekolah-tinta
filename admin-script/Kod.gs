/**
 * ADMIN LAMAN PENGAKAP · Sekolah Tinta
 * Pelayan untuk halaman /admin: menulis ke Google Sheet kandungan laman dan menyimpan gambar ke Drive.
 * Repo AWAM: kod admin dan ID Sheet takwim koko JANGAN ditulis di sini.
 * Script Properties: SHEET_ID, FOLDER, KOD_ADMIN, KOKO_ID, DAFTAR_ID dan DAFTAR_FOLDER (Sheet dan folder tandatangan pendaftaran ahli: peribadi, dicipta sendiri), SALAH (kiraan kod salah), KOD_ISI* (kod tersimpan).
 */
const TAB = {
  HEBAHAN: { lajur: ['TAJUK', 'KETERANGAN', 'TARIKH MULA', 'TARIKH TAMAT', 'PAUTAN'], wajib: ['TAJUK'] },
  AKTIVITI: { lajur: ['TARIKH', 'TARIKH AKHIR', 'TAJUK', 'KETERANGAN', 'GAMBAR', 'VIDEO YOUTUBE', 'PAUTAN', 'KOD'], wajib: ['TARIKH', 'TAJUK'] },
  TAKWIM: { lajur: ['TARIKH', 'UNIT', 'TEMPAT', 'AKTIVITI', 'MASA', 'CATATAN', 'TARIKH AKHIR', 'SUMBER'], wajib: ['TARIKH'] },
  LENCANA: { lajur: ['KOD', 'PERINGKAT', 'NAMA', 'PENERANGAN', 'SYARAT', 'PDF'], wajib: ['KOD', 'NAMA'] },
  ORGANISASI: { lajur: ['BAHAGIAN', 'JAWATAN', 'NAMA'], wajib: ['JAWATAN'] },
  'IBU BAPA': { lajur: ['SOALAN', 'JAWAPAN'], wajib: ['SOALAN', 'JAWAPAN'] }
};
const VERSI = 4;   // WAJIB dinaikkan setiap kali fail ini diubah
const ASAS_MIN = 2;   // kod asas paling lama yang boleh menjalankan fail ini
const HAD_TEKS = 8000, HAD_GAMBAR = 6 * 1024 * 1024;

function prop_(k) { return String(PropertiesService.getScriptProperties().getProperty(k) || '').trim(); }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }
function ralat_(m) { const e = new Error(m); e.pengguna = true; return e; }
function kunci_(kerja) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try { const h = kerja(); SpreadsheetApp.flush(); return h; } finally { l.releaseLock(); }
}
function buku_() { if (!prop_('SHEET_ID')) throw ralat_('Sistem belum dipasang.'); return SpreadsheetApp.openById(prop_('SHEET_ID')); }

// ===== WEB =====
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'kemasKini' && !dalamKod_()) return json_(kemasKiniTerus_());
  const baharu = pintu_('doGet'); if (baharu) return baharu();
  return json_({ ok: true, nama: 'Admin Laman Pengakap', versi: VERSI });
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
const TINDAKAN = { masuk: masuk_, senarai: senarai_, simpan: simpan_, padam: padam_, gambar: gambar_, takwimKoko: () => kunci_(segerakKoko_), kemasKini: () => ({ mesej: kunci_(kemasKiniKod_) }) };
function doPost(e) {
  try {
    let b;
    try { b = JSON.parse(e.postData.contents); } catch (x) { throw ralat_('Permintaan tidak sah.'); }
    const baharu = b.action !== 'kemasKini' && pintu_('doPost'); if (baharu) return baharu(e);   // kemas kini sentiasa oleh kod asas
    if (b.action === 'daftar') return json_(Object.assign({ ok: true }, daftar_(b)));   // borang umum ibu bapa: tanpa kod, menulis sahaja
    semakKod_(b.kod);
    if (!Object.prototype.hasOwnProperty.call(TINDAKAN, b.action)) throw ralat_('Tindakan tidak dikenali.');
    return json_(Object.assign({ ok: true }, TINDAKAN[b.action](b)));
  } catch (x) {
    if (!x.pengguna) console.error(x && x.stack ? x.stack : x);
    return json_({ ok: false, ralat: x.pengguna ? x.message : 'Ralat sistem: ' + x.message });
  }
}
/** 20 kod salah dalam 10 minit → semua percubaan ditolak sehingga tempoh itu tamat. */
function semakKod_(k) {
  const c = CacheService.getScriptCache(), salah = Number(c.get('salah') || 0), betul = prop_('KOD_ADMIN');
  if (salah >= 20) throw ralat_('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  if (!betul || String(k || '').trim().toUpperCase() !== betul) { c.put('salah', String(salah + 1), 600); Utilities.sleep(1000); throw ralat_('Kod admin tidak sah.'); }
}
function masuk_() {
  const o = {}; Object.keys(TAB).forEach(n => { o[n] = tab_(n).baris.length; });
  return { bilangan: o, koko: !!prop_('KOKO_ID'), daftar: ringkasDaftar_() };
}

// ===== SHEET =====
function helai_(nama) {
  if (!Object.prototype.hasOwnProperty.call(TAB, nama)) throw ralat_('Bahagian tidak dikenali.');
  const ss = buku_(); let s = ss.getSheetByName(nama); const L = TAB[nama].lajur;
  if (!s) { s = ss.insertSheet(nama); s.getRange(1, 1, s.getMaxRows(), L.length).setNumberFormat('@').setWrap(true); s.getRange(1, 1, 1, L.length).setValues([L]).setFontWeight('bold'); s.setFrozenRows(1); }
  return s;
}
/** Baca ikut tajuk lajur; lajur yang tiada ditambah di hujung. */
function tab_(nama) {
  const s = helai_(nama), v = s.getDataRange().getDisplayValues(), tajuk = v[0].map(x => x.trim().toUpperCase());
  TAB[nama].lajur.forEach(l => { if (tajuk.indexOf(l) < 0) { tajuk.push(l); s.getRange(1, tajuk.length).setValue(l).setFontWeight('bold'); } });
  const baris = [];
  v.slice(1).forEach((r, i) => {
    const o = {}; TAB[nama].lajur.forEach(l => { o[l] = String(r[tajuk.indexOf(l)] || '').trim(); });
    if (TAB[nama].lajur.some(l => o[l])) baris.push({ baris: i + 2, cap: cap_(o), data: o });
  });
  return { s: s, tajuk: tajuk, baris: baris };
}
function cap_(o) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(o), Utilities.Charset.UTF_8)); }
function senarai_(b) { return { senarai: tab_(b.tab).baris }; }
function cari_(t, b) {
  const r = t.baris.filter(x => x.baris === Number(b.baris))[0];
  if (!r || r.cap !== b.cap) throw ralat_('Rekod ini sudah diubah oleh orang lain. Buka semula senarai dan cuba lagi.');
  return r;
}
function tulis_(t, nama, no, o) {
  const j = t.s.getRange(no, 1, 1, t.tajuk.length), asal = j.getDisplayValues()[0];
  j.setNumberFormat('@').setValues([t.tajuk.map((h, i) => TAB[nama].lajur.indexOf(h) >= 0 ? o[h] : asal[i])]);
}
function simpan_(b) {
  return kunci_(() => {
    const t = tab_(b.tab), L = TAB[b.tab], d = b.data || {}, lama = b.baris ? cari_(t, b).data : {}, o = {};
    L.lajur.forEach(l => { o[l] = String(d[l] == null ? lama[l] || '' : d[l]).replace(/\r\n?/g, '\n').trim(); if (o[l].length > HAD_TEKS) throw ralat_(l + ' terlalu panjang.'); });
    const kurang = L.wajib.filter(l => !o[l]); if (kurang.length) throw ralat_('Lengkapkan: ' + kurang.join(', ').toLowerCase() + '.');
    if (b.tab === 'AKTIVITI' && !o.KOD) o.KOD = kodBaharu_(o, t.baris.map(x => x.data.KOD));
    if (b.tab === 'TAKWIM' && b.baris && lama.SUMBER === 'KOKO') throw ralat_('Tarikh ini datang daripada takwim koko. Ubah dalam Sheet takwim koko.');
    if (b.tab === 'TAKWIM' && !b.baris) o.SUMBER = '';
    let no = Number(b.baris);
    if (!no) { no = (t.baris.length ? t.baris[t.baris.length - 1].baris : 1) + 1; if (no > t.s.getMaxRows()) t.s.insertRowsAfter(t.s.getMaxRows(), 20); }
    tulis_(t, b.tab, no, o);
    return { rekod: { baris: no, cap: cap_(o), data: o } };
  });
}
function padam_(b) {
  return kunci_(() => {
    if (b.tab === 'LENCANA') throw ralat_('Lencana tidak boleh dipadam.');
    const t = tab_(b.tab), r = cari_(t, b);
    if (r.data.SUMBER === 'KOKO') throw ralat_('Tarikh ini datang daripada takwim koko.');
    t.s.deleteRow(r.baris); return {};
  });
}
function kodBaharu_(o, guna) {
  const asas = (o.TAJUK.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'aktiviti') + '-' + ((o.TARIKH.match(/\d{4}/) || [''])[0]);
  let k = asas, n = 2; while (guna.indexOf(k) >= 0) k = asas + '-' + n++; return k;
}

// ===== GAMBAR =====
function folder_() {
  if (prop_('FOLDER')) { try { return DriveApp.getFolderById(prop_('FOLDER')); } catch (e) { /* dipadam: cipta baharu */ } }
  const f = DriveApp.createFolder('Galeri Laman Pengakap'); f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); setProp_('FOLDER', f.getId()); return f;
}
function gambar_(b) {
  const x = Utilities.base64Decode(String(b.isi || ''));
  if (!x.length || x.length > HAD_GAMBAR) throw ralat_('Gambar terlalu besar.');
  if ((x[0] & 255) !== 0xFF || (x[1] & 255) !== 0xD8) throw ralat_('Fail ini bukan gambar JPEG.');
  const nama = String(b.nama || 'gambar').replace(/[^\w \-]+/g, ' ').trim().slice(0, 80) + '.jpg';
  return { id: folder_().createFile(Utilities.newBlob(x, 'image/jpeg', nama)).getId() };
}

// ===== PENDAFTARAN AHLI (borang umum daftar.html) =====
// Data peribadi murid: Sheet berasingan yang PERIBADI, bukan Sheet laman (yang umum). Tujuh lajur pertama ikut susunan "Senarai nama ahli pengakap" dalam MASTER.
const DAFTAR_TAHUN = '2027';
// NOMBOR KEAHLIAN dan KELAS dikosongkan untuk diisi Pemimpin. PANGKAT = pangkat tahun sebelum (arahan Sir, 27 Dis 2026).
const DAFTAR_LAJUR = ['RUJUKAN', 'NOMBOR KEAHLIAN', 'NAMA', 'KELAS', 'NOMBOR KAD PENGENALAN', 'AHLI', 'STATUS', 'KEAHLIAN', 'PANGKAT', 'TARIKH LAHIR', 'JANTINA', 'KETURUNAN', 'AGAMA', 'NAMA PENJAGA', 'EMEL', 'ALAMAT', 'POSKOD', 'BANDAR', 'NEGERI', 'TANDATANGAN', 'MASA HANTAR', 'ID BORANG'];
const DAFTAR_SISTEM = ['RUJUKAN', 'NOMBOR KEAHLIAN', 'KELAS', 'STATUS', 'TANDATANGAN', 'MASA HANTAR', 'ID BORANG'], DAFTAR_WAJIB = DAFTAR_LAJUR.filter(l => DAFTAR_SISTEM.indexOf(l) < 0);
const DAFTAR_PILIHAN = { AHLI: ['PENGAKAP KANAK-KANAK', 'PENGAKAP MUDA', 'PENGAKAP REMAJA'], KEAHLIAN: ['AHLI BARU', 'AHLI LAMA'], JANTINA: ['LELAKI', 'PEREMPUAN'], PANGKAT: ['TIADA', 'KETUA KUMPULAN', 'KETUA PATROL', 'P.K. PATROL', 'KETUA PEK', 'KETUA SEKAWAN', 'P.K. SEKAWAN'] };
const DAFTAR_HAD_JAM = 300, HAD_TTD = 200 * 1024;

function helaiDaftar_() {
  if (prop_('DAFTAR_ID')) return SpreadsheetApp.openById(prop_('DAFTAR_ID')).getSheetByName('PENDAFTARAN ' + DAFTAR_TAHUN) || tabDaftar_(SpreadsheetApp.openById(prop_('DAFTAR_ID')));
  const ss = SpreadsheetApp.create('PENDAFTARAN AHLI PENGAKAP (peribadi, jangan kongsi umum)'), s = tabDaftar_(ss);
  setProp_('DAFTAR_ID', ss.getId()); return s;
}
function tabDaftar_(ss) {
  const s = ss.insertSheet('PENDAFTARAN ' + DAFTAR_TAHUN, 0);
  s.getRange(1, 1, s.getMaxRows(), DAFTAR_LAJUR.length).setNumberFormat('@');
  s.getRange(1, 1, 1, DAFTAR_LAJUR.length).setValues([DAFTAR_LAJUR]).setFontWeight('bold'); s.setFrozenRows(1); return s;
}
/** Teks daripada umum: satu baris, dan tidak boleh bermula sebagai formula Sheet. */
function bersih_(x) { return String(x == null ? '' : x).replace(/[\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[=+\-@'\s]+/, ''); }
function semakDaftar_(d) {
  const o = {};
  DAFTAR_LAJUR.forEach(l => { o[l] = DAFTAR_SISTEM.indexOf(l) >= 0 ? '' : bersih_(d[l]); if (l !== 'EMEL') o[l] = o[l].toUpperCase(); if (o[l].length > (l === 'ALAMAT' ? 300 : 120)) throw ralat_(l + ' terlalu panjang.'); });
  const kurang = DAFTAR_WAJIB.filter(l => !o[l]); if (kurang.length) throw ralat_('Lengkapkan: ' + kurang.join(', ').toLowerCase() + '.');
  Object.keys(DAFTAR_PILIHAN).forEach(l => { if (DAFTAR_PILIHAN[l].indexOf(o[l]) < 0) throw ralat_('Pilihan ' + l.toLowerCase() + ' tidak sah.'); });
  const kp = o['NOMBOR KAD PENGENALAN'].replace(/[\s\-]/g, '');
  if (/^\d+$/.test(kp) ? kp.length !== 12 : !/^[A-Z0-9]{5,20}$/.test(kp)) throw ralat_('Nombor kad pengenalan mesti 12 nombor. Bukan warganegara: isi nombor pasport.');
  o['NOMBOR KAD PENGENALAN'] = /^\d+$/.test(kp) ? kp.slice(0, 6) + '-' + kp.slice(6, 8) + '-' + kp.slice(8) : kp;
  o['TARIKH LAHIR'] = hbt_(o['TARIKH LAHIR']); if (!o['TARIKH LAHIR']) throw ralat_('Tarikh lahir tidak sah.');
  if (!/^\d{5}$/.test(o.POSKOD)) throw ralat_('Poskod mesti 5 nombor.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.EMEL)) throw ralat_('Emel tidak sah.');
  return o;
}
/** Tandatangan ibu bapa: PNG dalam folder Drive peribadi (tidak dikongsi). */
function semakTtd_(isi) {
  let x; try { x = Utilities.base64Decode(String(isi || '').slice(0, HAD_TTD * 2)); } catch (e) { x = []; }
  if (!x.length || (x[0] & 255) !== 0x89 || x[1] !== 0x50 || x[2] !== 0x4E || x[3] !== 0x47) throw ralat_('Tandatangan ibu bapa atau penjaga diperlukan.');
  if (x.length > HAD_TTD) throw ralat_('Tandatangan terlalu besar. Padam dan cuba lagi.');
  return x;
}
function simpanTtd_(x, rujukan) {
  let f; try { f = prop_('DAFTAR_FOLDER') && DriveApp.getFolderById(prop_('DAFTAR_FOLDER')); } catch (e) { /* dipadam: cipta baharu */ }
  if (!f) { f = DriveApp.createFolder('Tandatangan pendaftaran Pengakap (peribadi)'); setProp_('DAFTAR_FOLDER', f.getId()); }
  return 'https://drive.google.com/file/d/' + f.createFile(Utilities.newBlob(x, 'image/png', rujukan + '.png')).getId() + '/view';
}
/** Tidak memulangkan apa-apa tentang rekod sedia ada, supaya orang luar tidak boleh menyemak data murid melalui borang ini. */
function daftar_(b) {
  if (b.laman) return { rujukan: 'P' + DAFTAR_TAHUN + '-000' };   // medan perangkap: diisi oleh bot sahaja
  const id = String(b.id || ''); if (!/^[a-z0-9-]{16,40}$/i.test(id)) throw ralat_('Permintaan tidak sah.');
  const o = semakDaftar_(b.data || {}), ttd = semakTtd_(b.ttd);
  return kunci_(() => {
    const c = CacheService.getScriptCache(), n = Number(c.get('daftar') || 0); if (n >= DAFTAR_HAD_JAM) throw ralat_('Terlalu ramai mendaftar serentak. Cuba lagi sebentar.');
    const s = helaiDaftar_(), v = s.getDataRange().getDisplayValues(), T = v[0].map(x => x.trim().toUpperCase()), i = l => T.indexOf(l);
    if (DAFTAR_LAJUR.some(l => i(l) < 0)) throw new Error('Tajuk lajur Sheet pendaftaran sudah diubah.');
    const ada = v.slice(1).filter(r => r[i('ID BORANG')] === id)[0]; if (ada) return { rujukan: ada[i('RUJUKAN')] };   // dihantar semula selepas talian terputus
    const no = v.slice(1).reduce((m, r) => Math.max(m, Number((/-(\d+)$/.exec(r[i('RUJUKAN')]) || [0, 0])[1])), 0) + 1;
    o.RUJUKAN = 'P' + DAFTAR_TAHUN + '-' + ('00' + no).slice(-Math.max(3, String(no).length));
    o.STATUS = v.slice(1).some(r => r[i('NOMBOR KAD PENGENALAN')] === o['NOMBOR KAD PENGENALAN']) ? 'SEMAK: DIHANTAR DUA KALI' : 'BARU';
    o.TANDATANGAN = simpanTtd_(ttd, o.RUJUKAN); o['ID BORANG'] = id; o['MASA HANTAR'] = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm');
    const baris = s.getLastRow() + 1; if (baris > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
    s.getRange(baris, 1, 1, T.length).setNumberFormat('@').setValues([T.map(l => o[l] || '')]);
    c.put('daftar', String(n + 1), 3600);
    return { rujukan: o.RUJUKAN };
  });
}
/** Untuk /admin sahaja (selepas kod disemak). */
function ringkasDaftar_() {
  if (!prop_('DAFTAR_ID')) return { bilangan: 0, url: '' };
  try { const s = helaiDaftar_(); return { bilangan: Math.max(0, s.getLastRow() - 1), url: 'https://docs.google.com/spreadsheets/d/' + prop_('DAFTAR_ID') + '/edit' }; } catch (e) { console.error(e); return { bilangan: 0, url: '' }; }
}

// ===== TAKWIM KOKO =====
const BLN = { jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12 };
/** "2-Apr-2027" atau "2/4/2027" → "02/04/2027" (hari dahulu). */
function hbt_(x) {
  const t = String(x || '').trim(); let m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/), h, b, y;
  if (m) { h = m[1]; b = m[2]; y = m[3]; } else { m = t.match(/(\d{1,2})[\s\-]+([A-Za-z]{3})[A-Za-z]*[\s\-]+(\d{4})$/); if (!m) return ''; h = m[1]; b = BLN[m[2].toLowerCase()]; y = m[3]; }
  return Number(b) >= 1 && Number(b) <= 12 && Number(h) >= 1 && Number(h) <= 31 ? ('0' + h).slice(-2) + '/' + ('0' + b).slice(-2) + '/' + y : '';
}
function kemas_(t) { t = String(t || '').trim(); return t !== t.toUpperCase() ? t : t.toLowerCase().replace(/(^|[\s\-\/(])([a-z])/g, (m, a, b) => a + b.toUpperCase()); }
function bacaKoko_() {
  const hasil = [];
  SpreadsheetApp.openById(prop_('KOKO_ID')).getSheets().forEach(s => {
    const v = s.getDataRange().getDisplayValues(), h = v.findIndex(r => r.some(x => x.trim().toUpperCase() === 'TARIKH')); if (h < 0) return;
    const T = v[h].map(x => x.trim().toUpperCase()), c = p => T.findIndex(x => x.indexOf(p) === 0), iT = c('TARIKH'), iU = c('NAMA UNIT'), iP = c('TEMPAT'), iN = c('CATATAN'), iM = c('MASA'); if (iU < 0) return;
    v.slice(h + 1).forEach(r => {
      const unit = String(r[iU]).trim().toUpperCase().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' '), t = hbt_(r[iT]); if (unit.indexOf('PENGAKAP') !== 0 || !t) return;
      const x = i => i < 0 ? '' : kemas_(r[i]);
      hasil.push({ TARIKH: t, UNIT: kemas_(unit), TEMPAT: x(iP), AKTIVITI: 'Perjumpaan', MASA: iM < 0 ? '' : String(r[iM]).trim(), CATATAN: x(iN), 'TARIKH AKHIR': '', SUMBER: 'KOKO' });
    });
  });
  return hasil;
}
/** Ganti baris daripada koko sahaja; program yang ditambah admin tidak disentuh. Dipanggil dalam kunci_. */
function segerakKoko_() {
  if (!prop_('KOKO_ID')) throw ralat_('Sheet takwim koko belum disambung.');
  const baru = bacaKoko_(); if (!baru.length) throw ralat_('Tiada baris Pengakap dalam takwim koko. Takwim lama dikekalkan.');
  const t = tab_('TAKWIM'), ada = {}; baru.forEach(x => { ada[x.TARIKH + x.UNIT] = 1; });
  const kekal = t.baris.map(x => x.data).filter(x => x.SUMBER !== 'KOKO' && !(x.AKTIVITI === 'Perjumpaan' && ada[hbt_(x.TARIKH) + x.UNIT]));
  const semua = baru.concat(kekal).map(o => t.tajuk.map(h => o[h] || '')), had = Math.max(semua.length, t.s.getLastRow() - 1);
  if (had + 1 > t.s.getMaxRows()) t.s.insertRowsAfter(t.s.getMaxRows(), had + 1 - t.s.getMaxRows());
  while (semua.length < had) semua.push(t.tajuk.map(() => ''));
  t.s.getRange(2, 1, had, t.tajuk.length).setNumberFormat('@').setValues(semua);
  return { tarikh: new Set(baru.map(x => x.TARIKH)).size };
}
function segerakHarian() {
  const baharu = pintu_('segerakHarian'); if (baharu) return baharu();
  try { kunci_(segerakKoko_); } catch (e) { console.error('Takwim koko: ' + e.message); }
}

// ===== PASANG & MENU =====
// Projek berasingan (script.new), BUKAN dalam Sheet laman: Sheet itu umum, dan sesiapa yang menyalinnya turut menyalin skrip di dalamnya.
/** Selamat diulang. Kod admin dijana sekali dan dihantar ke emel pemilik sahaja. */
function pasang() {
  const baharu = pintu_('pasang'); if (baharu) return baharu();
  const sedia = typeof SEDIA === 'undefined' ? {} : SEDIA;
  ['SHEET_ID', 'FOLDER', 'KOKO_ID'].forEach(k => { if (!prop_(k) && sedia[k]) setProp_(k, sedia[k]); });
  if (!prop_('SHEET_ID')) throw new Error('Baris SEDIA di hujung kod tiada. Tampal semula seluruh fail.');
  Object.keys(TAB).forEach(tab_); folder_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'segerakHarian').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('segerakHarian').timeBased().everyDays(1).atHour(5).create();
  let teks = 'Siap dipasang.';
  if (prop_('KOKO_ID')) { try { teks += ' ' + kunci_(segerakKoko_).tarikh + ' tarikh perjumpaan dibaca daripada takwim koko.'; } catch (e) { teks += ' Takwim koko: ' + e.message; } }
  if (!prop_('KOD_ADMIN')) {
    const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', kod = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid(), Utilities.Charset.UTF_8).slice(0, 10).map(x => a[(x & 255) % 32]).join(''), saya = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({ to: saya, name: 'Pengakap Sekolah Tinta', subject: 'Kod admin laman Pengakap (simpan dan jangan kongsi)', body: 'Kod admin:\n' + kod + '\n\nhttps://pengakap.sekolahtinta.my/admin' });
    setProp_('KOD_ADMIN', kod); teks += ' Kod admin dihantar ke ' + saya + '.';
  }
  console.log(teks);
}

// ===== KEMAS KINI KOD (butang di /admin, atau terus oleh Claude melalui /exec?action=kemasKini) =====
// Google tidak membenarkan Apps Script API dalam projek biasa (walaupun dihidupkan di usersettings), jadi kaedah Hari Sukan digunakan:
// kod yang ditampal = KOD ASAS. Kod baharu dari GitHub diuji, disimpan dalam Script Properties KOD_ISI*, dan setiap pintu masuk menyerahkan kerja
// kepadanya (pintu_). Kod tersimpan rosak → kod asas digunakan. Skop, trigger, menu atau pintu masuk baharu → naikkan ASAS_MIN = VERSI (perlu ditampal semula).
const REPO_KOD = 'akmalhakim-96/pengakap-sekolah-tinta', CABANG_KOD = 'main', LALUAN_KOD = 'admin-script/';
const PINTU = ['doGet', 'doPost', 'segerakHarian', 'pasang'];
/** Kod ini sedang dijalankan oleh kod asas? (DALAM_KOD = versi kod asas, diberi oleh muatKod_) */
function dalamKod_() { return typeof DALAM_KOD !== 'undefined'; }
function ambilTeks_(url) {
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw ralat_('GitHub tidak dapat dicapai (' + r.getResponseCode() + '). Cuba lagi sebentar.');
  return r.getContentText();
}
/** Teks kod → pintu masuknya. Pemboleh ubah kod itu tidak bercampur dengan kod asas. */
function muatKod_(teks) {
  return new Function('DALAM_KOD', teks + '\n;return {VERSI:VERSI,ujiKod_:ujiKod_,' + PINTU.map(n => n + ':' + n).join(',') + '};')(VERSI);
}
/** Penunjuk kod tersimpan {slot, versi, n, p}, atau null. */
function kodSimpanan_() { try { const o = JSON.parse(prop_('KOD_ISI') || 'null'); return o && o.versi && o.n ? o : null; } catch (e) { return null; } }
const KOD_POTONG = 8500, KOD_POTONG_CACHE = 80000;   // had Script Property 9 KB, cache 100 KB
function simpanKod_(teks, versi) {
  const isi = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(teks, 'text/plain', 'kod')).getBytes());
  const lama = kodSimpanan_(), slot = lama && lama.slot === 'A' ? 'B' : 'A', n = Math.ceil(isi.length / KOD_POTONG);
  for (let i = 0; i < n; i++) setProp_('KOD_ISI_' + slot + i, isi.slice(i * KOD_POTONG, (i + 1) * KOD_POTONG));
  setProp_('KOD_ISI', JSON.stringify({ slot: slot, versi: versi, n: n, p: isi.length }));   // paling akhir: permintaan yang sedang berjalan masih membaca slot lama
}
function bacaKod_(o) {
  const cache = CacheService.getScriptCache(), m = Math.ceil(o.p / KOD_POTONG_CACHE), kunci = i => 'kod_' + o.versi + '_' + o.slot + i;
  let isi = '';
  for (let i = 0; i < m; i++) isi += cache.get(kunci(i)) || '';
  if (isi.length !== o.p) {
    isi = '';
    for (let i = 0; i < o.n; i++) isi += prop_('KOD_ISI_' + o.slot + i);
    if (isi.length !== o.p) throw new Error('Kod tersimpan tidak lengkap.');
    try { for (let i = 0; i < m; i++) cache.put(kunci(i), isi.slice(i * KOD_POTONG_CACHE, (i + 1) * KOD_POTONG_CACHE), 21600); } catch (e) { /* tanpa cache */ }
  }
  return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(isi), 'application/x-gzip', 'kod.gz')).getDataAsString();
}
let _kodLive;
/** Fungsi `nama` dalam kod tersimpan yang lebih baharu, atau null jika kod asas ini yang patut menjalankannya. */
function pintu_(nama) {
  if (dalamKod_()) return null;
  if (_kodLive === undefined) {
    _kodLive = null;
    try { const o = kodSimpanan_(); if (o && o.versi > VERSI) _kodLive = muatKod_(bacaKod_(o)); } catch (e) { console.error('Kod tersimpan diabaikan: ' + (e.stack || e)); }
  }
  return (_kodLive && _kodLive[nama]) || null;
}
/** Kod baharu membaca data sebenar sebelum digunakan. */
function ujiKod_() { return masuk_().bilangan.LENCANA >= 0; }
/** Pulangkan mesej untuk Sir. Kod lama terus digunakan jika apa-apa gagal. Sentiasa dijalankan oleh kod asas. */
function kemasKiniKod_() {
  const kurang = ['SHEET_ID', 'KOD_ADMIN'].filter(k => !prop_(k));
  if (kurang.length) throw ralat_('Jalankan Pasang dahulu. Belum ditetapkan: ' + kurang.join(', ') + '.');
  // SHA cabang dibaca melalui git (api.github.com mengehadkan pelayan Google); fail diambil ikut SHA itu supaya tidak tersangkut cache
  const m = new RegExp('([0-9a-f]{40}) refs/heads/' + CABANG_KOD + '\\b').exec(ambilTeks_('https://github.com/' + REPO_KOD + '.git/info/refs?service=git-upload-pack'));
  if (!m) throw ralat_('Versi terkini tidak dijumpai di GitHub.');
  const kod = ambilTeks_('https://raw.githubusercontent.com/' + REPO_KOD + '/' + m[1] + '/' + LALUAN_KOD + 'Kod.gs'), v = /^const VERSI = (\d+);/m.exec(kod), min = /^const ASAS_MIN = (\d+);/m.exec(kod);
  if (!v || !min || kod.length < 8000 || kod.indexOf('function menuKemasKini(') < 0) throw ralat_('Kod dari GitHub tidak lengkap. Tiada perubahan dibuat.');
  const versi = Number(v[1]), simpan = kodSimpanan_(), kini = Math.max(VERSI, simpan ? simpan.versi : 0);
  if (versi <= kini) return 'Kod sudah terkini (versi ' + kini + ').';
  if (Number(min[1]) > VERSI) throw ralat_('Versi ' + versi + ' perlu ditampal sekali dalam Apps Script. Minta fail kod daripada Claude.');
  let ok = false;
  try { const k = muatKod_(kod); ok = k.VERSI === versi && k.ujiKod_() === true; } catch (e) { throw ralat_('Kod baharu gagal ujian: ' + e.message + ' Tiada perubahan dibuat.'); }
  if (!ok) throw ralat_('Kod baharu gagal ujian. Tiada perubahan dibuat.');
  simpanKod_(kod, versi);
  return 'Kod dikemas kini kepada versi ' + versi + '. Web terus menggunakannya; URL tidak berubah.';
}
/** Tanpa kod admin (permintaan Sir: Claude kemas kini terus). Selamat dibuka sesiapa: hanya memasang kod dari repo dan cabang tetap di atas. Sekali seminit. */
function kemasKiniTerus_() {
  const c = CacheService.getScriptCache();
  if (c.get('kemas')) return { ok: false, ralat: 'Baru disemak. Cuba lagi selepas seminit.' };
  c.put('kemas', '1', 60);
  try { return { ok: true, mesej: kunci_(kemasKiniKod_) }; } catch (x) { console.error(x && x.stack ? x.stack : x); return { ok: false, ralat: x.pengguna ? x.message : 'Ralat sistem.' }; }
}
function menuKemasKini() {
  let t;
  try { t = kunci_(kemasKiniKod_); } catch (e) { console.error(e && e.stack ? e.stack : e); t = 'Kemas kini tidak selesai. ' + e.message; }
  console.log(t);
  try { SpreadsheetApp.getUi().alert(t); } catch (e) { /* dijalankan dari editor */ }
}
