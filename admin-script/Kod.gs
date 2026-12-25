/**
 * ADMIN LAMAN PENGAKAP · Sekolah Tinta
 * Pelayan untuk halaman /admin: menulis ke Google Sheet kandungan laman dan menyimpan gambar ke Drive.
 * Repo AWAM: kod admin dan ID Sheet takwim koko JANGAN ditulis di sini.
 * Script Properties: SHEET_ID, FOLDER, KOD_ADMIN, KOKO_ID, SALAH (kiraan kod salah).
 */
const TAB = {
  HEBAHAN: { lajur: ['TAJUK', 'KETERANGAN', 'TARIKH MULA', 'TARIKH TAMAT', 'PAUTAN'], wajib: ['TAJUK'] },
  AKTIVITI: { lajur: ['TARIKH', 'TARIKH AKHIR', 'TAJUK', 'KETERANGAN', 'GAMBAR', 'VIDEO YOUTUBE', 'PAUTAN', 'KOD'], wajib: ['TARIKH', 'TAJUK'] },
  TAKWIM: { lajur: ['TARIKH', 'UNIT', 'TEMPAT', 'AKTIVITI', 'MASA', 'CATATAN', 'TARIKH AKHIR', 'SUMBER'], wajib: ['TARIKH'] },
  LENCANA: { lajur: ['KOD', 'PERINGKAT', 'NAMA', 'PENERANGAN', 'SYARAT', 'PDF'], wajib: ['KOD', 'NAMA'] },
  ORGANISASI: { lajur: ['BAHAGIAN', 'JAWATAN', 'NAMA'], wajib: ['JAWATAN'] },
  'IBU BAPA': { lajur: ['SOALAN', 'JAWAPAN'], wajib: ['SOALAN', 'JAWAPAN'] }
};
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
function doGet() { return json_({ ok: true, nama: 'Admin Laman Pengakap' }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
const TINDAKAN = { masuk: masuk_, senarai: senarai_, simpan: simpan_, padam: padam_, gambar: gambar_, takwimKoko: () => kunci_(segerakKoko_), kemasKini: () => ({ mesej: kunci_(kemasKiniKod_) }) };
function doPost(e) {
  try {
    let b;
    try { b = JSON.parse(e.postData.contents); } catch (x) { throw ralat_('Permintaan tidak sah.'); }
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
  return { bilangan: o, koko: !!prop_('KOKO_ID') };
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
function segerakHarian() { try { kunci_(segerakKoko_); } catch (e) { console.error('Takwim koko: ' + e.message); } }

// ===== PASANG & MENU =====
// Projek berasingan (script.new), BUKAN dalam Sheet laman: Sheet itu umum, dan sesiapa yang menyalinnya turut menyalin skrip di dalamnya.
/** Selamat diulang. Kod admin dijana sekali dan dihantar ke emel pemilik sahaja. */
function pasang() {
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

// ===== KEMAS KINI KOD (hanya bila Sir tekan menu) =====
const REPO_KOD = 'akmalhakim-96/pengakap-sekolah-tinta', CABANG_KOD = 'main', LALUAN_KOD = 'admin-script/';
function ambilTeks_(url) {
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw ralat_('GitHub tidak dapat dicapai (' + r.getResponseCode() + '). Cuba lagi sebentar.');
  return r.getContentText();
}
function scriptApi_(kaedah, laluan, badan) {
  const opt = { method: kaedah, muteHttpExceptions: true, contentType: 'application/json', headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  if (badan) opt.payload = JSON.stringify(badan);
  const r = UrlFetchApp.fetch('https://script.googleapis.com/v1/projects/' + ScriptApp.getScriptId() + laluan, opt), kod = r.getResponseCode(), teks = r.getContentText();
  if (kod < 300) return teks ? JSON.parse(teks) : {};
  if (/has not enabled|has not been used|is disabled|SERVICE_DISABLED/i.test(teks)) throw ralat_('Hidupkan "Google Apps Script API" dahulu di script.google.com/home/usersettings, tunggu seminit, kemudian cuba lagi.');
  if (kod === 401 || kod === 403) throw ralat_('Kebenaran belum lengkap. Ganti appsscript.json dengan fail yang diberi, simpan, kemudian cuba lagi dan tekan Allow.');
  throw new Error('Apps Script API ' + kod + ': ' + teks.slice(0, 200));
}
/** Pulangkan mesej untuk Sir. Jika gagal sebelum versi baharu siap, kod asal dipulihkan. */
function kemasKiniKod_() {
  const kurang = ['SHEET_ID', 'KOD_ADMIN'].filter(k => !prop_(k));   // SEDIA hilang apabila kod ditulis ganti
  if (kurang.length) throw ralat_('Jalankan Pasang dahulu. Belum ditetapkan: ' + kurang.join(', ') + '.');
  // SHA cabang dibaca melalui git (api.github.com mengehadkan pelayan Google); fail diambil ikut SHA itu
  const m = new RegExp('([0-9a-f]{40}) refs/heads/' + CABANG_KOD + '\\b').exec(ambilTeks_('https://github.com/' + REPO_KOD + '.git/info/refs?service=git-upload-pack'));
  if (!m) throw ralat_('Versi terkini tidak dijumpai di GitHub.');
  const sha = m[1], asas = 'https://raw.githubusercontent.com/' + REPO_KOD + '/' + sha + '/' + LALUAN_KOD, kod = ambilTeks_(asas + 'Kod.gs'), manifest = JSON.parse(ambilTeks_(asas + 'appsscript.json'));
  if (kod.length < 8000 || ['doGet', 'doPost', 'pasang', 'kemasKiniKod_', 'menuKemasKini'].some(f => kod.indexOf('function ' + f + '(') < 0)) throw ralat_('Kod dari GitHub tidak lengkap. Tiada perubahan dibuat.');
  try { new Function(kod); } catch (e) { if (e instanceof SyntaxError) throw ralat_('Kod dari GitHub ada ralat. Tiada perubahan dibuat.'); }

  const asal = (scriptApi_('get', '/content').files || []).map(f => ({ name: f.name, type: f.type, source: f.source })), fail = asal.map(f => Object.assign({}, f));
  const utama = fail.filter(f => f.type === 'SERVER_JS' && /function doGet\s*\(/.test(f.source))[0], man = fail.filter(f => f.type === 'JSON' && f.name === 'appsscript')[0];
  if (!utama || !man) throw ralat_('Fail kod utama tiada dalam projek ini. Tiada perubahan dibuat.');
  if (utama.source === kod) { setProp_('KOD_SHA', sha); return 'Kod sudah terkini (' + sha.slice(0, 7) + ').'; }
  const lama = JSON.parse(man.source || '{}');
  if (lama.webapp) manifest.webapp = lama.webapp;
  manifest.timeZone = lama.timeZone || manifest.timeZone;
  manifest.oauthScopes = Array.from(new Set((lama.oauthScopes || []).concat(manifest.oauthScopes || [])));
  utama.source = kod; man.source = JSON.stringify(manifest, null, 2);

  scriptApi_('put', '/content', { files: fail });
  let v;
  try { v = scriptApi_('post', '/versions', { description: 'GitHub ' + sha.slice(0, 7) }); } catch (e) { scriptApi_('put', '/content', { files: asal }); throw e; }
  const web = (scriptApi_('get', '/deployments').deployments || []).filter(d => d.deploymentConfig && d.deploymentConfig.versionNumber && (d.entryPoints || []).some(e => e.entryPointType === 'WEB_APP'));
  web.forEach(d => scriptApi_('put', '/deployments/' + d.deploymentId, { deploymentConfig: { scriptId: ScriptApp.getScriptId(), versionNumber: v.versionNumber, manifestFileName: 'appsscript', description: 'GitHub ' + sha.slice(0, 7) } }));
  setProp_('KOD_SHA', sha);
  return 'Kod dikemas kini (' + sha.slice(0, 7) + ', versi ' + v.versionNumber + '). ' + (web.length ? 'Web terus menggunakan kod baharu; URL tidak berubah.' : 'Web App belum ada: buat Deploy › New deployment › Web app.');
}
function menuKemasKini() {
  let t;
  try { t = kunci_(kemasKiniKod_); } catch (e) { console.error(e && e.stack ? e.stack : e); t = 'Kemas kini tidak selesai. ' + e.message; }
  console.log(t);
  try { SpreadsheetApp.getUi().alert(t); } catch (e) { /* dijalankan dari editor */ }
}
