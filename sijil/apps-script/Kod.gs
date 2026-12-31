/**
 * SIJIL PENGAKAP · Sekolah Tinta
 * Pelayan web (Apps Script yang terikat pada Google Sheet "Sijil Pengakap").
 *
 * Repo AWAM: password, ID Sheet, emel, nama sebenar dan template JANGAN ditulis di sini.
 * Script Properties: ADMIN_ID, MASTER_ID, KOD_ADMIN, GOD_MASTER, EMEL_ADMIN, FOLDER, LULUS_<peranan>, NAMA_<peranan>,
 *   EMEL_<peranan>, NOTIS_<peranan>, CAP_<id>, EMEL_PADA, PENCETUS, KOD_ISI*.
 * Tab TETAPAN (Sheet data, peribadi): SENARAI SIJIL = pautan Sheet nombor sijil Sir (bahagian 8B).
 *
 * Kandungan: 1 Pembantu · 2 Bacaan · 3 Padanan nama · 4 Web · 5 Awam · 6 Template · 7 Jana & urus · 8 Pelulus · 8B Sheet nombor sijil · 9 Drive · 10 Emel · 11 Pasang · 12 Kemas kini kod
 */

// ===== 1. PEMBANTU =====
const TZ = 'Asia/Kuala_Lumpur';
const WEB = 'https://pengakap.sekolahtinta.my/sijil/';
const NAMA_FOLDER = 'Sijil Pengakap Tinta';
const PELULUS = { COORDINATOR: 'Pemimpin Unit', PRINCIPAL: 'Guru Besar' };
const ST = { COORDINATOR: 'MENUNGGU PEMIMPIN UNIT', PRINCIPAL: 'MENUNGGU GURU BESAR', SIAP: 'SIAP', TOLAK: 'DITOLAK', BATAL: 'BATAL' };
const LAJUR = {
  LENCANA: ['ID', 'UNIT', 'LENCANA', 'TEMPLATE', 'CARA'],
  TEMPLATE: ['ID', 'ID LENCANA', 'FAIL', 'LEBAR', 'TINGGI', 'SUSUN', 'DICIPTA'],
  SIJIL: ['TOKEN', 'NO SIJIL', 'ID LENCANA', 'UNIT', 'LENCANA', 'TEMPLATE', 'NAMA', 'KELAS', 'TARIKH', 'STATUS',
    'PEMIMPIN UNIT PADA', 'GURU BESAR PADA', 'SEBAB', 'DICIPTA', 'KEPANDAIAN', 'KAD PENGENALAN', 'FAIL DRIVE'],
  TETAPAN: ['PERKARA', 'NILAI'],
  LOG: ['MASA', 'SIAPA', 'TINDAKAN', 'BUTIRAN']
};
// CARA: kosong = dijana daripada template; LUAR = dikeluarkan pihak Pengakap, PDF/gambar dimuat naik oleh Sir (tanpa kelulusan)
const LENCANA_ASAL = [].concat(
  ['Keahlian', 'Renang', 'Penunggang Basikal', 'Koleksi Hobi', 'Kraftangan', 'Peladang Kecil', 'Pelukis', 'Pembaca Buku', 'Penghibur', 'Olahraga', 'Pasukan Permainan', 'Sains',
    'Pencinta Alam Semula Jadi', 'Pembaca Peta', 'Pemelihara Alam Sekitar', 'Pengembara', 'Pekerja Am', 'Pengurus Rumah', 'Penyelamat Nyawa', 'Pertolongan Cemas'].map(n => ['PKK', 'Lencana ' + n, '']),
  [['PKK', 'Lencana Keris Gangsa', 'LUAR'], ['PKK', 'Lencana Keris Perak', 'LUAR'], ['PKK', 'Lencana Keris Emas', 'LUAR'], ['PKK', 'Rambu Pengakap', 'LUAR']],
  ['Keahlian', 'Wajib', 'Kepandaian (Kegemaran)', 'Kepandaian (Pengetahuan)', 'Kepandaian (Perkhidmatan)', 'Kemajuan (Maju)', 'Kemajuan (Usaha)', 'Kemajuan (Jaya)'].map(n => ['PM', 'Lencana ' + n, '']));
const HAD_JANA = 100;
const VERSI = 6;   // WAJIB dinaikkan setiap kali fail ini diubah; naikkan PERLU_VERSI (urus.js) juga bila web memerlukan kod baharu
const ASAS_MIN = 4;   // kod asas paling lama yang boleh menjalankan fail ini (lihat bahagian 12)

function prop_(k) { return String(PropertiesService.getScriptProperties().getProperty(k) || '').trim(); }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }
/** Ralat yang mesejnya boleh ditunjuk kepada pengguna web. */
function ralat_(m) { const e = new Error(m); e.pengguna = true; return e; }
function bersih_(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toUpperCase(); }
/** Teks bebas untuk sel: satu baris, dan tidak boleh menjadi formula. */
function teks_(s, had) { return String(s == null ? '' : s).replace(/[<>\s]+/g, ' ').replace(/^[\s=+\-@]+/, '').trim().slice(0, had); }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function token32_() { return Utilities.getUuid().replace(/-/g, ''); }
function sha256_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8).map(x => x & 255); }

let _ss = null;
function buku_() {
  if (_ss) return _ss;
  const id = prop_('ADMIN_ID');
  _ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!_ss) throw ralat_('Sistem belum dipasang. Dalam Sheet: menu Sijil Pengakap › Pasang.');
  return _ss;
}
function tab_(nama) {
  let sh = buku_().getSheetByName(nama);
  if (!sh) {
    const n = LAJUR[nama].length;
    sh = buku_().insertSheet(nama);
    sh.getRange(1, 1, sh.getMaxRows(), n).setNumberFormat('@');   // teks: tiada formula, sifar di depan no. sijil kekal
    sh.getRange(1, 1, 1, n).setValues([LAJUR[nama]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (nama === 'LENCANA') tambah_('LENCANA', LENCANA_ASAL.map((l, i) => ['L' + String(i + 1).padStart(2, '0'), l[0], l[1], '', l[2]]));
  }
  return sh;
}
function baca_(nama) {
  const sh = tab_(nama), n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, LAJUR[nama].length).getValues().map(r => r.map(x => String(x)));
}
function tambah_(nama, baris) {
  if (!baris.length) return;
  const sh = tab_(nama), mula = sh.getLastRow() + 1, akhir = mula + baris.length - 1;
  if (akhir > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), akhir - sh.getMaxRows());
  sh.getRange(mula, 1, baris.length, LAJUR[nama].length).setNumberFormat('@').setValues(baris);
}
function log_(siapa, tindakan, butiran) {
  try { tambah_('LOG', [[Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), siapa, tindakan, teks_(butiran, 1000)]]); } catch (e) { console.error(e); }
}
function kunci_(kerja) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try { const h = kerja(); SpreadsheetApp.flush(); return h; } finally { l.releaseLock(); }
}

// ===== 2. BACAAN =====
function bacaLencana_() {
  const v = baca_('LENCANA'), out = [];
  v.forEach((r, i) => {
    const nama = r[2].replace(/\s+/g, ' ').trim();
    if (!nama) return;
    if (!r[0].trim()) { r[0] = 'L' + token32_().slice(0, 8); tab_('LENCANA').getRange(i + 2, 1).setValue(r[0]); }   // baris yang Sir tambah sendiri
    out.push({ id: r[0].trim(), unit: bersih_(r[1]), nama: nama, template: r[3].trim(), luar: bersih_(r[4]) === 'LUAR', baris: i + 2 });
  });
  return out;
}
function bacaTemplate_() {
  const o = {};
  baca_('TEMPLATE').forEach(r => { if (r[0]) o[r[0]] = { id: r[0], lencana: r[1], fail: r[2], lebar: Number(r[3]), tinggi: Number(r[4]), susun: JSON.parse(r[5]) }; });
  return o;
}
function bacaSijil_() {
  return baca_('SIJIL').map((r, i) => ({
    baris: i + 2, t: r[0], no: r[1], lid: r[2], unit: r[3], lencana: r[4], template: r[5], nama: r[6], kelas: r[7], tarikh: r[8],
    status: r[9], coordinator: r[10], principal: r[11], sebab: r[12], dicipta: r[13], butir: r[14], ic: r[15], fail: r[16]
  })).filter(s => s.t);
}
function barisSijil_(s) {
  return [s.t, s.no, s.lid, s.unit, s.lencana, s.template, s.nama, s.kelas, s.tarikh, s.status, s.coordinator || '', s.principal || '', s.sebab || '', s.dicipta, s.butir || '', s.ic || '', s.fail || ''];
}
/** Tulis semula sijil yang berubah sahaja; kumpulan baris bersebelahan ditulis sekali gus. Dipanggil dalam kunci_. */
function simpanSijil_(ubah) {
  const sh = tab_('SIJIL'), l = ubah.slice().sort((a, b) => a.baris - b.baris);
  for (let i = 0; i < l.length;) {
    let j = i + 1;
    while (j < l.length && l[j].baris === l[j - 1].baris + 1) j++;
    sh.getRange(l[i].baris, 1, j - i, LAJUR.SIJIL.length).setNumberFormat('@').setValues(l.slice(i, j).map(barisSijil_));
    i = j;
  }
}
/** Master list (baca sahaja): tab SEMUA MURID, lajur dicari ikut tajuk. KELAS dengan tahun terkini diutamakan. → [{nama, kelas}] */
let _murid = null;
function murid_(segar) {
  if (_murid && !segar) return _murid;
  const cache = CacheService.getScriptCache();
  if (!segar) { const c = cache.get('murid'); if (c) return (_murid = JSON.parse(c).map(x => ({ nama: x[0], kelas: x[1] }))); }
  const id = prop_('MASTER_ID');
  if (!id) throw ralat_('Pautan master list murid belum ditetapkan. Dalam Sheet: menu Sijil Pengakap › Tetapkan master list.');
  const sh = SpreadsheetApp.openById(id).getSheetByName('SEMUA MURID');
  if (!sh) throw ralat_('Tab SEMUA MURID tiada dalam master list.');
  const v = sh.getDataRange().getDisplayValues();
  let hr = 0;
  while (hr < Math.min(5, v.length - 1) && !v[hr].some(x => /^NAMA( MURID)?$/.test(bersih_(x)))) hr++;
  const h = v[hr].map(bersih_), iNama = h.findIndex(x => /^NAMA( MURID)?$/.test(x));
  const kelas = h.map((x, i) => ({ i: i, th: Number((x.match(/20\d\d/) || [0])[0]), ok: x.indexOf('KELAS') === 0 })).filter(x => x.ok).sort((a, b) => b.th - a.th || a.i - b.i);
  if (iNama < 0 || !kelas.length) throw ralat_('Master list: lajur NAMA atau KELAS tidak dijumpai.');
  const out = v.slice(hr + 1).map(r => [bersih_(r[iNama]), bersih_(r[kelas[0].i])]).filter(x => x[0]);
  try { cache.put('murid', JSON.stringify(out), 600); } catch (e) { console.warn('Cache murid: ' + e); }
  return (_murid = out.map(x => ({ nama: x[0], kelas: x[1] })));
}

// ===== 3. PADANAN NAMA =====
const SINONIM = {
  MOHD: 'MUHAMMAD', MUHD: 'MUHAMMAD', MOHAMAD: 'MUHAMMAD', MOHAMMAD: 'MUHAMMAD', MUHAMAD: 'MUHAMMAD', MOHAMED: 'MUHAMMAD', MOHAMMED: 'MUHAMMAD',
  MUHAMMED: 'MUHAMMAD', MHD: 'MUHAMMAD', MD: 'MUHAMMAD', NOR: 'NUR', NOOR: 'NUR', ABD: 'ABDUL'
};
function tokenNama_(s) {
  return bersih_(s).replace(/\bA\s*\/\s*[LP]\b/g, ' ').replace(/['’`]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ')
    .filter(Boolean).map(t => SINONIM[t] || t).filter(t => !/^(B+I+N+(T+[IE]+)?|BT|BTE|BN|B)$/.test(t));
}
function lev_(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
/** 0–1: sejauh mana setiap perkataan yang ditaip ada dalam nama penuh murid. */
function skor_(taip, nama) {
  const guna = {}; let jum = 0, berat = 0;
  taip.forEach(t => {
    let best = 0, k = -1;
    nama.forEach((n, i) => {
      if (guna[i]) return;
      const s = t === n ? 1 : (t.length >= 3 && n.indexOf(t) === 0 ? 0.88 : 1 - lev_(t, n) / Math.max(t.length, n.length));
      if (s > best) { best = s; k = i; }
    });
    if (best >= 0.6) guna[k] = 1; else best = 0;
    jum += best * t.length; berat += t.length;
  });
  return berat ? jum / berat : 0;
}
function padan_(b) {
  const l = (Array.isArray(b.nama) ? b.nama : []).slice(0, HAD_JANA + 1);
  if (l.length > HAD_JANA) throw ralat_('Paling banyak ' + HAD_JANA + ' murid sekali jana.');
  return { ok: true, hasil: padanNama_(l, murid_(true)) };
}
/** [nama] → [{jenis: 'tepat'|'pilih'|'tiada', murid, calon}]. Hanya nama penuh yang sama dan unik diterima terus; selainnya Sir pilih. */
function padanNama_(l, murid) {
  const M = murid.map(m => ({ nama: m.nama, kelas: m.kelas, tok: tokenNama_(m.nama) }));
  const ikut = {}; M.forEach(m => { const k = m.tok.join(' '); (ikut[k] = ikut[k] || []).push(m); });
  const keluar = m => ({ nama: m.nama, kelas: m.kelas });
  return l.map(n => {
    const tt = tokenNama_(n), sama = tt.length ? ikut[tt.join(' ')] || [] : [];
    if (sama.length === 1) return { jenis: 'tepat', murid: keluar(sama[0]) };
    if (sama.length > 1) return { jenis: 'pilih', calon: sama.map(keluar) };
    const c = tt.length ? M.map(m => ({ m: m, s: skor_(tt, m.tok) })).filter(x => x.s >= 0.55).sort((x, y) => y.s - x.s).slice(0, 6) : [];
    return c.length ? { jenis: 'pilih', calon: c.map(x => keluar(x.m)) } : { jenis: 'tiada', calon: [] };
  });
}

// ===== 4. WEB =====
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function jawab_(kerja) {
  try { return json_(kerja()); } catch (e) {
    if (!e.pengguna) console.error(e && e.stack ? e.stack : e);
    return json_({ ralat: e.pengguna ? e.message : 'Ralat sistem: ' + e.message });
  }
}
function doGet(e) {
  const baharu = pintu_('doGet'); if (baharu) return baharu(e);
  const p = (e && e.parameter) || {};
  if (p.action === 'kemasKini') return json_(kemasKiniTerus_());
  return jawab_(() => p.action === 'cari' ? cari_(p.q) : p.action === 'sijil' ? sijilAwam_(p.s) : { ok: true, nama: 'Sijil Pengakap · Sekolah Tinta', versi: VERSI });
}
const LALUAN_ADMIN = { urusData: () => urusData_(), padan: padan_, jana: jana_, betulkan: betulkan_, batal: batal_, muatNaik: muatNaik_, templateSimpan: templateSimpan_, pelulusKod: pelulusKod_, pelulusEmel: pelulusEmel_, sheetData: sheetData_, sheetHantar: sheetHantar_ };
const LALUAN = { lulusMasuk: lulusMasuk_, lulusAktif: lulusAktif_, lulusData: lulusData_, lulusTtd: lulusTtd_, lulusPutus: lulusPutus_, templateImej: templateImej_, sijilFail: sijilFail_, tukarRahsia: tukarRahsia_, pdf: pdfAwam_ };
const UBAH_STATUS = ['jana', 'betulkan', 'batal', 'lulusPutus'];   // STATUS dalam Sheet nombor sijil dikemas kini selepas ini
function doPost(e) {
  const baharu = pintu_('doPost'); if (baharu) return baharu(e);
  return jawab_(() => {
    let b;
    try { b = JSON.parse(e.postData.contents); } catch (x) { throw ralat_('Permintaan tidak sah.'); }
    const ada = o => Object.prototype.hasOwnProperty.call(o, b.action);
    if (ada(LALUAN_ADMIN)) semakAdmin_(b); else if (!ada(LALUAN)) throw ralat_('Tindakan tidak dikenali.');
    const h = (ada(LALUAN_ADMIN) ? LALUAN_ADMIN : LALUAN)[b.action](b);
    if (UBAH_STATUS.indexOf(b.action) >= 0 && h.ok) segerakDiam_();
    return h;
  });
}
function semakAdmin_(b) {
  const k = prop_('KOD_ADMIN'), gagal = hadCubaan_('ADMIN');
  if (!k || String(b.kod || '').trim() !== k) { gagal(); throw ralat_('Kod admin tidak sah.'); }
}
function semakGod_(p) {
  const g = prop_('GOD_MASTER');
  if (!g || String(p || '').trim() !== g) { Utilities.sleep(1500); throw ralat_('Password God Master salah.'); }
}
const RAHSIA = { KOD_ADMIN: 'Kod admin', GOD_MASTER: 'God Master' };
/** God Master sahaja (tanpa kod admin, jadi boleh diguna jika kod admin terlupa): tukar kod admin atau God Master. */
function tukarRahsia_(b) {
  const j = String(b.jenis || ''), baru = String(b.baru || '').trim(), gagal = hadCubaan_('GOD');
  if (!Object.prototype.hasOwnProperty.call(RAHSIA, j)) throw ralat_('Pilihan tidak sah.');
  try { semakGod_(b.godMaster); } catch (e) { gagal(); throw e; }
  if (baru.length < 8 || baru.length > 100) throw ralat_('Mesti sekurang-kurangnya 8 aksara.');
  if (baru === prop_(j)) throw ralat_('Sama dengan yang sedia ada. Pilih yang lain.');
  if (baru === prop_(j === 'KOD_ADMIN' ? 'GOD_MASTER' : 'KOD_ADMIN')) throw ralat_('Kod admin dan God Master mesti berlainan.');
  setProp_(j, baru);
  log_('ADMIN', 'Tukar ' + RAHSIA[j], '');
  const kepada = prop_('EMEL_ADMIN');   // makluman sahaja; nilai baharu tidak ditulis dalam emel
  if (kepada) { try { emel_(kepada, RAHSIA[j] + ' Sijil Pengakap telah ditukar', [RAHSIA[j] + ' baru sahaja ditukar melalui halaman Urus sijil.', 'Jika bukan anda, tukar semula segera melalui menu Sijil Pengakap dalam Google Sheet.']); } catch (e) { console.warn('Emel makluman: ' + e.message); } }
  return { ok: true, mesej: RAHSIA[j] + ' sudah ditukar.' };
}
/** Dua kumpulan yang boleh melihat template kosong & menyimpan PDF: Sir (kod) atau pelulus (sesi). */
function semakDalaman_(b) { if (b.sesi) perananSesi_(b.sesi); else semakAdmin_(b); }

// ===== 5. AWAM (ibu bapa & QR): hanya sijil SIAP =====
function kad_(s) { return { t: s.t, no: s.no, lencana: s.lencana, butir: s.butir, unit: s.unit, tarikh: s.tarikh, sedia: !!s.fail }; }
/** Cari murid yang ada sijil siap. Setiap perkataan carian mesti sepadan dengan permulaan perkataan dalam nama. */
function cari_(q) {
  const cari = bersih_(q).replace(/['’`]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  if (cari.join('').length < 3) throw ralat_('Taip sekurang-kurangnya 3 huruf.');
  const padan = nama => { const n = nama.replace(/['’`]/g, '').split(/[^A-Z0-9]+/); return cari.every(c => n.some(x => x.indexOf(c) === 0)); };
  const l = bacaSijil_().filter(s => s.status === ST.SIAP && padan(s.nama));
  let M = [];
  if (l.length) { try { M = murid_(); } catch (e) { console.warn('Master list: ' + e.message); } }
  const o = {};
  l.forEach(s => {
    // Murid senama: diasingkan ikut kelas pada sijil supaya rekod tidak bercampur
    const m = M.filter(x => x.nama === s.nama), k = m.length > 1 ? s.nama + '|' + s.kelas : s.nama;
    const g = o[k] || (o[k] = { nama: s.nama, kelas: '', akhir: '', sijil: [] });
    if (m.length === 1) g.kelas = m[0].kelas; else if (s.tarikh >= g.akhir) { g.kelas = s.kelas; g.akhir = s.tarikh; }
    g.sijil.push(kad_(s));
  });
  const murid = Object.keys(o).sort().map(k => ({ nama: o[k].nama, kelas: o[k].kelas, sijil: o[k].sijil.sort((a, b) => a.tarikh < b.tarikh ? 1 : -1) }));
  return { ok: true, murid: murid.slice(0, 15), lebih: Math.max(0, murid.length - 15) };
}
function satuSijil_(t) { t = String(t || ''); return /^[a-f0-9]{32}$/.test(t) ? bacaSijil_().filter(s => s.t === t)[0] || null : null; }
function sijilAwam_(t) {
  const s = satuSijil_(t);
  if (!s) return { sah: false, sebab: 'tiada' };
  if (s.status === ST.BATAL) return { sah: false, sebab: 'batal' };
  if (s.status !== ST.SIAP) return { sah: false, sebab: 'belum' };
  const c = cap_([s]);
  return { sah: true, luar: !s.template, sijil: Object.assign(kad_(s), { nama: s.nama, kelas: s.kelas }), oleh: Object.keys(PELULUS).map(p => c[capId_(s, p)].nama) };
}
/** PDF mengandungi no. kad pengenalan, jadi hanya diberi kepada orang yang sudah mengetahuinya. Cubaan salah dihadkan bagi setiap sijil. */
function pdfAwam_(b) {
  const s = satuSijil_(b.s);
  if (!s || s.status !== ST.SIAP) throw ralat_('Sijil ini tidak sah atau belum siap.');
  const gagal = hadCubaan_('PDF_' + s.t.slice(0, 16));
  if (!s.ic || icBersih_(b.ic) !== s.ic) { gagal(); throw ralat_('No. kad pengenalan tidak sepadan dengan sijil ini.'); }
  if (!s.fail) throw ralat_('PDF sijil sedang disediakan. Cuba lagi sebentar.');
  return { ok: true, nama: namaFail_(s), pdf: failB64_(s.fail) };
}

// ===== 6. TEMPLATE =====
const MEDAN_WAJIB = ['nama', 'no', 'tarikh', 'ttdC', 'ttdP', 'qr'], MEDAN_PILIHAN = ['ic', 'butir', 'kelas', 'namaC', 'namaP'];
/** Kedudukan kotak dalam pecahan (0–1) lebar & tinggi muka surat; saiz tulisan dalam pecahan tinggi. */
function susunSah_(x) {
  const o = {}, n = (v, a, b) => { v = Number(v); if (!(v >= a && v <= b)) throw ralat_('Susunan template tidak sah.'); return Math.round(v * 1e5) / 1e5; };
  x = x || {};
  MEDAN_WAJIB.concat(MEDAN_PILIHAN).forEach(k => {
    const m = x[k];
    if (!m) { if (MEDAN_WAJIB.indexOf(k) >= 0) throw ralat_('Susunan template belum lengkap.'); return; }
    o[k] = { x: n(m.x, 0, 1), y: n(m.y, 0, 1), w: n(m.w, 0.005, 1), h: n(m.h, 0.005, 1) };
    if (/^(ttd|qr)/.test(k)) return;
    Object.assign(o[k], { saiz: n(m.saiz, 0.005, 0.2), warna: /^#[0-9a-f]{6}$/i.test(m.warna) ? m.warna : '#111111', jajar: ['kiri', 'tengah', 'kanan'].indexOf(m.jajar) >= 0 ? m.jajar : 'tengah',
      fon: m.fon === 'sans' ? 'sans' : 'serif', tebal: !!m.tebal });
  });
  o.bahasa = x.bahasa === 'en' ? 'en' : 'bm';
  o.besar = x.besar !== false;
  return o;
}
function templateSimpan_(b) {
  const susun = susunSah_(b.susun), imej = String(b.imej || ''), lebar = Math.round(Number(b.lebar)), tinggi = Math.round(Number(b.tinggi));
  if (imej && (imej.slice(0, 4) !== '/9j/' || imej.length > 9e6)) throw ralat_('Gambar template tidak sah atau terlalu besar.');
  if (imej && !(lebar >= 300 && lebar <= 6000 && tinggi >= 300 && tinggi <= 6000)) throw ralat_('Saiz template tidak sah.');
  return kunci_(() => {
    const l = bacaLencana_().filter(x => x.id === b.lencana)[0];
    if (!l) throw ralat_('Lencana tiada.');
    const id = 'T' + token32_().slice(0, 12);
    let asas = { lebar: lebar, tinggi: tinggi };
    if (imej) asas.fail = subfolder_(folder_(), 'Template').createFile(Utilities.newBlob(Utilities.base64Decode(imej), 'image/jpeg', (l.unit + ' ' + l.nama + ' ' + id + '.jpg').replace(/[\\/:*?"<>|]+/g, ' '))).getId();
    else asas = bacaTemplate_()[l.template];
    if (!asas) throw ralat_('Muat naik template dahulu.');
    tambah_('TEMPLATE', [[id, l.id, asas.fail, String(asas.lebar), String(asas.tinggi), JSON.stringify(susun), new Date().toISOString()]]);
    tab_('LENCANA').getRange(l.baris, 4).setValue(id);
    log_('ADMIN', imej ? 'Template baharu' : 'Susunan template diubah', l.unit + ' ' + l.nama);
    return { ok: true, template: id, mesej: 'Template disimpan.' };
  });
}
function templateImej_(b) {
  semakDalaman_(b);
  const t = bacaTemplate_()[String(b.id || '')];
  if (!t) throw ralat_('Template tiada.');
  return { ok: true, imej: failB64_(t.fail) };
}
function failB64_(id) {
  try { const f = DriveApp.getFileById(id); if (f.isTrashed()) throw new Error('dalam Trash'); return Utilities.base64Encode(f.getBlob().getBytes()); } catch (e) { console.error('Fail Drive: ' + e); throw ralat_('Fail ini tiada dalam Google Drive. Hubungi pihak sekolah.'); }
}
function templateUntuk_(senarai) {
  const T = bacaTemplate_(), o = {};
  senarai.forEach(s => { const t = T[s.template]; if (t) o[t.id] = { lebar: t.lebar, tinggi: t.tinggi, susun: t.susun }; });
  return o;
}

// ===== 7. JANA & URUS (Sir) =====
function keluar_(s) { return { t: s.t, no: s.no, lid: s.lid, unit: s.unit, lencana: s.lencana, template: s.template, nama: s.nama, kelas: s.kelas, butir: s.butir, ic: s.ic, tarikh: s.tarikh, cap: { COORDINATOR: capId_(s, 'COORDINATOR'), PRINCIPAL: capId_(s, 'PRINCIPAL') } }; }
function urusData_() {
  const semua = bacaSijil_(), T = bacaTemplate_(), pl = {};
  let murid = [], ralatMurid = '';
  try { murid = murid_().map(m => [m.nama, m.kelas]); } catch (e) { ralatMurid = e.message; }
  Object.keys(PELULUS).forEach(p => { const o = bacaPelulus_(p); pl[p] = { nama: prop_('NAMA_' + p), ttd: o.ttd || '', aktif: !!o.hash, kod: !!o.kod && Date.now() < o.tamat, emel: prop_('EMEL_' + p) }; });
  return { ok: true, versi: VERSI, lencana: bacaLencana_().map(l => ({ id: l.id, unit: l.unit, nama: l.nama, template: T[l.template] ? l.template : '', butir: perluButir_(l, T), luar: l.luar })),
    template: templateUntuk_(semua.concat(bacaLencana_())), sijil: semua.map(s => Object.assign(keluar_(s), { status: s.status, sebab: s.sebab, drive: !!s.fail })),
    cap: cap_(semua), pelulus: pl, murid: murid, ralatMurid: ralatMurid, sheet: pautanSenarai_(), folder: prop_('FOLDER') ? 'https://drive.google.com/drive/folders/' + prop_('FOLDER') : '' };
}
function tarikhSah_(t) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!m || +m[1] < 2000 || +m[1] > 2100 || d.getUTCMonth() !== +m[2] - 1) throw ralat_('Pilih tarikh sijil.');
  return m[0];
}
/** Semak satu baris. kecuali = token sijil yang sedang dibetulkan. Pulangkan mesej ralat atau ''. */
function semakBaris_(x, lid, semua, M, kecuali, perlu, tanpaNo) {
  if (!M[x.nama + '|' + x.kelas]) return { jenis: 'nama', mesej: 'Pilih nama daripada master list.' };
  if (!(tanpaNo && !x.no) && !/^[A-Z0-9][A-Z0-9 .\/()\-]{0,39}$/.test(x.no)) return { jenis: 'no', mesej: x.no ? 'No. sijil hanya huruf, nombor dan / - . ( ).' : 'Isi no. sijil.' };
  if (!icSah_(x.ic)) return { jenis: 'ic', mesej: x.ic ? 'Kad pengenalan mesti 12 digit (atau no. pasport).' : 'Isi no. kad pengenalan.' };
  if (perlu && !x.butir) return { jenis: 'butir', mesej: 'Isi nama kepandaian.' };
  const aktif = semua.filter(s => s.t !== kecuali && s.status !== ST.BATAL && s.lid === lid), no = x.no && aktif.filter(s => s.no === x.no)[0];
  if (no) return { jenis: 'no', mesej: 'No. sijil ini sudah digunakan untuk ' + no.nama + '.' };
  const kunci = m => M['#' + m.nama] > 1 ? m.nama + '|' + m.kelas : m.nama;
  if (!x.ulang && aktif.some(s => kunci(s) === kunci(x) && (s.butir || '') === x.butir)) return { jenis: 'ulang', mesej: 'Murid ini sudah ada sijil lencana ini.' };
  return null;
}
function petaMurid_(segar) { const M = {}; murid_(segar !== false).forEach(m => { M[m.nama + '|' + m.kelas] = 1; M['#' + m.nama] = (M['#' + m.nama] || 0) + 1; }); return M; }
function barisMasuk_(x) { return { nama: bersih_(x && x.nama), kelas: bersih_(x && x.kelas), no: bersih_(x && x.no), ulang: !!(x && x.ulang), butir: teks_(x && x.butir, 60).toUpperCase(), ic: icBersih_(x && x.ic), tarikh: String((x && x.tarikh) || '') }; }
/** MyKad/MyKid: 12 digit tanpa sengkang. Pasport: huruf dan nombor. */
function icBersih_(s) { return bersih_(s).replace(/[\s\-]/g, ''); }
function icSah_(s) { return /^\d+$/.test(s) ? s.length === 12 : /^[A-Z0-9]{6,15}$/.test(s) && /\d/.test(s); }
/** Lencana Kepandaian perlu nama kepandaian (cth. KOLEKSI HOBI); juga mana-mana template yang ada kotak itu. */
function perluButir_(l, T) { const t = T[l.template]; return /KEPANDAIAN/i.test(l.nama) || !!(t && t.susun.butir); }
/** Jana sijil: semua baris mesti betul, jika tidak tiada satu pun disimpan (supaya senarai tidak separuh jalan). */
function jana_(b) {
  const tarikh = b.tarikh ? tarikhSah_(b.tarikh) : '', l = (Array.isArray(b.senarai) ? b.senarai : []).map(barisMasuk_);
  if (!l.length) throw ralat_('Masukkan sekurang-kurangnya seorang murid.');
  if (l.length > HAD_JANA) throw ralat_('Paling banyak ' + HAD_JANA + ' murid sekali jana.');
  const M = petaMurid_();
  return kunci_(() => {
    const lc = bacaLencana_().filter(x => x.id === b.lencana)[0];
    if (!lc) throw ralat_('Pilih lencana.');
    if (lc.luar) throw ralat_('Lencana ini dikeluarkan pihak Pengakap. Guna Muat naik sijil.');
    const T = bacaTemplate_(), perlu = perluButir_(lc, T);
    if (!T[lc.template]) throw ralat_('Lencana ini belum ada template.');
    const semua = bacaSijil_(), baru = [], salah = [], kini = new Date().toISOString();
    l.forEach((x, i) => {
      const tk = tarikhSah_(x.tarikh || tarikh);
      if (!perlu) x.butir = '';
      const r = semakBaris_(x, lc.id, semua.concat(baru), M, '', perlu);
      if (r) { salah.push(Object.assign({ i: i }, r)); return; }
      baru.push({ t: token32_(), no: x.no, lid: lc.id, unit: lc.unit, lencana: lc.nama, template: lc.template, nama: x.nama, kelas: x.kelas, tarikh: tk, status: ST.COORDINATOR, dicipta: kini, butir: x.butir, ic: x.ic });
    });
    if (salah.length) return { ok: false, salah: salah };
    tambah_('SIJIL', baru.map(barisSijil_));
    setProp_('NOTIS_COORDINATOR', '1');
    log_('ADMIN', 'Jana sijil', lc.unit + ' ' + lc.nama + ': ' + baru.length + ' sijil');
    return { ok: true, bil: baru.length, mesej: baru.length + ' sijil dihantar kepada Pemimpin Unit.' };
  });
}
/** Sijil yang dikeluarkan pihak Pengakap (cth. Keris Gangsa): PDF dimuat naik oleh Sir, terus SIAP dalam rekod murid. Tiada template = sijil luar. */
function muatNaik_(b) {
  const tarikh = tarikhSah_(b.tarikh), x = barisMasuk_(b), data = String(b.pdf || ''), M = petaMurid_();
  if (data.length > 1.4e7 || data.slice(0, 5) !== 'JVBER') throw ralat_('Fail sijil tidak sah atau terlalu besar.');
  const semak = () => {
    const lc = bacaLencana_().filter(l => l.id === b.lencana)[0];
    if (!lc || !lc.luar) throw ralat_('Pilih lencana.');
    x.butir = '';
    return { lc: lc, salah: semakBaris_(x, lc.id, bacaSijil_(), M, '', false, true) };
  };
  const awal = semak();
  if (awal.salah) return { ok: false, salah: [Object.assign({ i: 0 }, awal.salah)] };
  const s = { t: token32_(), no: x.no, lid: awal.lc.id, unit: awal.lc.unit, lencana: awal.lc.nama, template: '', nama: x.nama, kelas: x.kelas, tarikh: tarikh, status: ST.SIAP, dicipta: new Date().toISOString(), ic: x.ic };
  const folder = kunci_(() => subfolder_(subfolder_(folder_(), 'Sijil'), s.kelas || 'TANPA KELAS'));
  const f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(data), 'application/pdf', namaFail_(s)));
  s.fail = f.getId();
  try {
    return kunci_(() => {
      const lagi = semak();
      if (lagi.salah) { f.setTrashed(true); return { ok: false, salah: [Object.assign({ i: 0 }, lagi.salah)] }; }
      tambah_('SIJIL', [barisSijil_(s)]);
      log_('ADMIN', 'Muat naik sijil luar', s.lencana + ' ' + s.no);
      return { ok: true, t: s.t, mesej: 'Sijil disimpan dan terus masuk ke rekod murid.' };
    });
  } catch (e) { f.setTrashed(true); throw e; }
}
/** Sijil yang ditolak: betulkan dan hantar semula. Guna template terkini lencana itu; kelulusan bermula semula. */
function betulkan_(b) {
  const x = barisMasuk_(b), tarikh = tarikhSah_(b.tarikh), M = petaMurid_();
  return kunci_(() => {
    const semua = bacaSijil_(), s = semua.filter(y => y.t === b.t)[0];
    if (!s || s.status !== ST.TOLAK) throw ralat_('Hanya sijil yang ditolak boleh dibetulkan. Muat semula halaman.');
    const lc = bacaLencana_().filter(y => y.id === s.lid)[0], perlu = lc ? perluButir_(lc, bacaTemplate_()) : !!s.butir;
    if (!perlu) x.butir = '';
    const r = semakBaris_(x, s.lid, semua, M, s.t, perlu);
    if (r) return { ok: false, salah: [Object.assign({ i: 0 }, r)] };
    Object.assign(s, { nama: x.nama, kelas: x.kelas, no: x.no, butir: x.butir, ic: x.ic, tarikh: tarikh, status: ST.COORDINATOR, coordinator: '', principal: '', sebab: '' });
    if (lc && lc.template) { s.template = lc.template; s.lencana = lc.nama; }
    simpanSijil_([s]);
    setProp_('NOTIS_COORDINATOR', '1');
    log_('ADMIN', 'Betulkan sijil', s.no);
    return { ok: true, mesej: 'Sijil dihantar semula kepada Pemimpin Unit.' };
  });
}
function batal_(b) {
  const sebab = teks_(b.sebab, 200) || 'Dibatalkan oleh admin';
  return kunci_(() => {
    const s = bacaSijil_().filter(y => y.t === b.t)[0];
    if (!s || s.status === ST.BATAL) throw ralat_('Sijil ini tiada atau sudah dibatalkan.');
    if (s.status === ST.SIAP) semakGod_(b.godMaster);
    if (s.fail) { try { DriveApp.getFileById(s.fail).setTrashed(true); } catch (e) { console.warn('Buang PDF: ' + e); } }
    s.status = ST.BATAL; s.sebab = sebab; s.fail = '';
    simpanSijil_([s]);
    log_('ADMIN', 'Batal sijil', s.no + ' · ' + sebab);
    return { ok: true, mesej: 'Sijil ' + s.no + ' dibatalkan.' };
  });
}

// ===== 8. PELULUS: kod sekali guna → password sendiri → nama & tandatangan → lulus / tolak =====
function perananSah_(p) { p = bersih_(p); if (!Object.prototype.hasOwnProperty.call(PELULUS, p)) throw ralat_('Pelulus tidak sah.'); return p; }
function bacaPelulus_(p) { try { return JSON.parse(prop_('LULUS_' + p) || '{}') || {}; } catch (e) { return {}; } }
function tulisPelulus_(p, o) { setProp_('LULUS_' + p, JSON.stringify(o)); }
/** Hash sehala (HMAC-SHA256 berulang + garam). Password asal tidak disimpan. */
function hash_(kata, garam) {
  const g = Utilities.newBlob(garam).getBytes();
  let h = Utilities.newBlob(String(kata)).getBytes();
  for (let i = 0; i < 501; i++) h = Utilities.computeHmacSha256Signature(h, g);
  return Utilities.base64Encode(h);
}
function hadCubaan_(p) {
  const cache = CacheService.getScriptCache(), k = 'cuba_' + p, n = Number(cache.get(k) || 0);
  if (n >= 15) throw ralat_('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  return () => { cache.put(k, String(n + 1), 600); Utilities.sleep(1200); };
}
function sesiBaru_(p, o) {
  const t = token32_() + token32_();
  CacheService.getScriptCache().put('sesi_' + t, p + '|' + (o.v || 0), 21600);   // 6 jam
  return t;
}
function perananSesi_(sesi) {
  const c = /^[a-f0-9]{64}$/.test(String(sesi || '')) ? CacheService.getScriptCache().get('sesi_' + sesi) : null, b = c ? c.split('|') : null;
  if (!b || String(bacaPelulus_(b[0]).v || 0) !== b[1]) throw ralat_('SESI_TAMAT');
  return b[0];
}
/**
 * Nama & tandatangan DIREKOD semasa pelulus menekan Lulus (CAP_<id>), supaya sijil lama tidak berubah bila pelulus bertukar.
 * Lajur "… PADA" = "<masa>#<id>".
 */
function rekodCap_(p) {
  const o = { nama: prop_('NAMA_' + p), ttd: bacaPelulus_(p).ttd || '' };
  const id = sha256_(o.nama + '|' + o.ttd).slice(0, 8).map(x => ('0' + x.toString(16)).slice(-2)).join('');
  if (!prop_('CAP_' + id)) setProp_('CAP_' + id, JSON.stringify(o));
  return id;
}
function capId_(s, p) { return (p === 'PRINCIPAL' ? s.principal : s.coordinator || '').split('#')[1] || ''; }
function cap_(senarai) {
  const o = { '': { nama: '', ttd: '' } };
  senarai.forEach(s => Object.keys(PELULUS).forEach(p => {
    const id = capId_(s, p);
    if (!o[id]) { try { o[id] = JSON.parse(prop_('CAP_' + id)); } catch (e) { o[id] = { nama: '', ttd: '' }; } }
  }));
  return o;
}
/** Sir (kod admin + God Master). Pelulus bermula dari kosong; sijil yang sudah diluluskan tidak berubah. */
function pelulusKod_(b) {
  semakGod_(b.godMaster);
  const p = perananSah_(b.peranan), garam = Utilities.getUuid(), kod = rawak_(10);
  setProp_('NAMA_' + p, '');
  tulisPelulus_(p, { v: (bacaPelulus_(p).v || 0) + 1, garam: garam, kod: hash_(kod, garam), tamat: Date.now() + 7 * 86400000, ttd: '' });
  log_('ADMIN', 'Jana kod sekali guna pelulus', PELULUS[p]);
  return { ok: true, kod: kod, mesej: 'Kod untuk ' + PELULUS[p] + ' sudah dijana. Salin sekarang; ia tidak dipapar lagi.' };
}
function pelulusEmel_(b) {
  const p = perananSah_(b.peranan), o = bacaPelulus_(p), kepada = String(b.emel || '').trim(), kod = String(b.kodSekali || ''), gagal = hadCubaan_(p);
  if (kepada.length > 120 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(kepada)) throw ralat_('Alamat emel tidak sah.');
  if (!o.kod || Date.now() > o.tamat || hash_(kod, o.garam) !== o.kod) { gagal(); throw ralat_('Kod ini sudah digunakan atau tamat tempoh. Jana kod baharu.'); }
  const sah = Utilities.formatDate(new Date(o.tamat), TZ, 'd/M/yyyy, h:mm a');
  emel_(kepada, 'Kod Khas Kelulusan Sijil Pengakap – Sekolah Tinta', ['Berikut ialah Kod Khas anda sebagai ' + PELULUS[p] + ' untuk kelulusan sijil lencana pengakap.',
    '1. Buka halaman kelulusan dan tekan jawatan anda.', '2. Tekan "Kali pertama atau lupa password".', '3. Masukkan Kod Khas, kemudian tetapkan password anda sendiri.',
    '4. Isi nama dan tandatangan sekali sahaja.', 'Kod ini sekali guna, sah sehingga ' + sah + '. Jangan kongsi dengan orang lain.'], kod);
  setProp_('EMEL_' + p, kepada);
  log_('ADMIN', 'Emel kod pelulus', PELULUS[p]);
  return { ok: true, mesej: 'Kod dihantar ke ' + kepada + '.' };
}
function lulusAktif_(b) {
  const p = perananSah_(b.peranan), gagal = hadCubaan_(p), o = bacaPelulus_(p), kod = String(b.kodSekali || '').replace(/[\s-]/g, '').toUpperCase(), kata = String(b.kata || '');
  if (!o.kod || Date.now() > o.tamat || hash_(kod, o.garam) !== o.kod) { gagal(); throw ralat_('Kod sekali guna salah, sudah digunakan atau tamat tempoh. Minta kod baharu daripada Sir Akmal.'); }
  if (kata.length < 8 || kata.length > 200 || kata.toUpperCase() === kod) throw ralat_('Password mesti sekurang-kurangnya 8 aksara dan berlainan daripada kod.');
  const garam = Utilities.getUuid(), baru = { v: (o.v || 0) + 1, garam: garam, hash: hash_(kata, garam), ttd: o.ttd || '' };
  tulisPelulus_(p, baru);
  log_(PELULUS[p], 'Tetapkan password', '');
  return { ok: true, sesi: sesiBaru_(p, baru) };
}
function lulusMasuk_(b) {
  const p = perananSah_(b.peranan), gagal = hadCubaan_(p), o = bacaPelulus_(p);
  if (!o.hash) { gagal(); throw ralat_('Password belum ditetapkan. Guna kod sekali guna daripada Sir Akmal.'); }
  if (String(b.kata || '').length > 200 || hash_(b.kata, o.garam) !== o.hash) { gagal(); throw ralat_('Password salah.'); }
  return { ok: true, sesi: sesiBaru_(p, o) };
}
function lulusData_(b) {
  const p = perananSesi_(b.sesi), semua = bacaSijil_(), kira = st => semua.filter(s => s.status === st).length;
  const menunggu = semua.filter(s => s.status === ST[p]), simpan = semua.filter(s => s.status === ST.SIAP && !s.fail), l = menunggu.concat(simpan);
  return { ok: true, peranan: p, nama: prop_('NAMA_' + p), ttd: bacaPelulus_(p).ttd || '', menunggu: menunggu.map(keluar_), simpan: simpan.map(keluar_), cap: cap_(l), template: templateUntuk_(l),
    kira: { coordinator: kira(ST.COORDINATOR), principal: kira(ST.PRINCIPAL), siap: kira(ST.SIAP), ditolak: kira(ST.TOLAK) } };
}
/** Tandatangan = laluan SVG ringkas dalam kotak 400 × 130. */
function lulusTtd_(b) {
  const p = perananSesi_(b.sesi), d = String(b.ttd || ''), nama = teks_(b.nama, 80).toUpperCase();
  if (d.length < 20 || d.length > 6000 || !/^(?:[ML]\d{1,3} \d{1,3})+$/.test(d)) throw ralat_('Tandatangan tidak sah atau terlalu panjang. Cuba tandatangan semula.');
  if (nama.length < 3 || nama.length > 60) throw ralat_('Isi nama penuh anda (3 hingga 60 aksara).');
  const o = bacaPelulus_(p); o.ttd = d; tulisPelulus_(p, o);
  setProp_('NAMA_' + p, nama);
  log_(PELULUS[p], 'Simpan nama & tandatangan', '');
  return { ok: true, mesej: 'Nama dan tandatangan disimpan.' };
}
function lulusPutus_(b) {
  const p = perananSesi_(b.sesi), lulus = b.tindakan === 'LULUS', sebab = teks_(b.sebab, 200), pilih = {};
  if (!lulus && b.tindakan !== 'TOLAK') throw ralat_('Tindakan tidak sah.');
  if (!lulus && !sebab) throw ralat_('Tulis sebab ditolak.');
  if (lulus && (!bacaPelulus_(p).ttd || !prop_('NAMA_' + p))) throw ralat_('Simpan nama dan tandatangan anda dahulu.');
  (Array.isArray(b.t) ? b.t : []).forEach(t => { pilih[String(t)] = 1; });
  const bil = kunci_(() => {
    const kena = bacaSijil_().filter(s => pilih[s.t] === 1 && s.status === ST[p]);
    if (!kena.length) throw ralat_('Tiada sijil yang menunggu kelulusan anda dalam pilihan ini. Muat semula halaman.');
    const kini = lulus ? new Date().toISOString() + '#' + rekodCap_(p) : '';
    kena.forEach(s => {
      if (!lulus) { s.status = ST.TOLAK; s.sebab = PELULUS[p] + ': ' + sebab; s.coordinator = s.principal = ''; }
      else if (p === 'COORDINATOR') { s.status = ST.PRINCIPAL; s.coordinator = kini; }
      else { s.status = ST.SIAP; s.principal = kini; }
    });
    simpanSijil_(kena);
    log_(PELULUS[p], lulus ? 'Lulus sijil' : 'Tolak sijil', kena.map(s => s.no).join(', ') + (lulus ? '' : ' · ' + sebab));
    return kena.length;
  });
  if (!lulus) setProp_('NOTIS_ADMIN', '1'); else if (p === 'COORDINATOR') setProp_('NOTIS_PRINCIPAL', '1');
  return { ok: true, bil: bil, mesej: bil + ' sijil ' + (!lulus ? 'ditolak. Sir Akmal akan membetulkannya.' : p === 'PRINCIPAL' ? 'diluluskan dan terus masuk ke rekod murid.' : 'diluluskan. Kini menunggu Guru Besar.') };
}

// ===== 8B. SHEET NOMBOR SIJIL ("NO SIJIL PENGAKAP"): sumber senarai Sir =====
// Satu tab = satu lencana (LA, WB) atau lencana ikut lajur LENCANA (LK); nama tab yang ada "PM" = Pengakap Muda. Lajur dicari ikut tajuk.
// Sir isi baris, tanda HANTAR → sijil dijana dan menunggu Pemimpin Unit → STATUS ditulis balik di sini. Lajur lain tidak disentuh.
// Tanda kekal selagi ada yang belum lengkap; sebaik sahaja dilengkapkan, ia terus dihantar.
const TAB_PANEL = 'KELULUSAN', LENCANA_TAB = { LA: 'KEAHLIAN', WB: 'PENUNGGANG BASIKAL' };
const LAJUR_SHEET = { nama: /^NAMA/, no: /^(NO|NOMBOR)\b.*SIJIL/, tarikh: /^TARIKH/, ic: /^((NO|NOMBOR)\b\.? ?)?(KAD PENGENALAN|IC\b|K\/?P\b|MY ?KID|MY ?KAD)/, lencana: /^(LENCANA|KEPANDAIAN)/, keluar: /^KELUAR/, hantar: /^HANTAR/, status: /^STATUS/ };
const KIRA_SHEET = [['sedia', 'Sedia dihantar'], ['perlu', 'Perlu dilengkapkan'], ['pemimpin', 'Menunggu Pemimpin Unit'], ['guru', 'Menunggu Guru Besar'], ['siap', 'Siap, boleh diambil'], ['tolak', 'Ditolak'], ['manual', 'Sudah dikeluarkan']];
const WARNA_SHEET = { sedia: '#E8F1EA', perlu: '#FFE3C2', pemimpin: '#FFF0BF', guru: '#DCE8FA', siap: '#BFE6CD', tolak: '#FAD0CB' };
const BULAN = ['JAN', 'FEB', 'MA[CR]', 'APR', 'ME[IY]|MAY', 'JUN', 'JUL', 'OG|AUG', 'SEP', 'O[KC]T', 'NOV', 'D[IE][SC]'].map(x => new RegExp('^(' + x + ')'));

function idSenarai_() {
  const r = baca_('TETAPAN').filter(x => bersih_(x[0]) === 'SENARAI SIJIL')[0], m = r && (/\/d\/([\w-]{20,})/.exec(r[1]) || /^\s*([\w-]+)\s*$/.exec(r[1]));
  return m ? m[1] : '';
}
function pautanSenarai_() { const id = idSenarai_(); return id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : ''; }
/** "15 JANUARI 2026", 15/1/2026, 2026-01-15 atau tarikh Sheet → 2026-01-15; selain itu '' */
function tarikhSheet_(v, zon) {
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v) ? '' : Utilities.formatDate(v, zon, 'yyyy-MM-dd').slice(0, 10);
  const s = bersih_(v), dua = n => ('0' + n).slice(-2);
  let m, t = '';
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) t = m[1] + '-' + dua(m[2]) + '-' + dua(m[3]);
  else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})$/.exec(s))) t = (m[3].length === 2 ? '20' : '') + m[3] + '-' + dua(m[2]) + '-' + dua(m[1]);
  else if ((m = /^(\d{1,2})[ \-]+([A-Z]{3,})\.?[ \-,]+(\d{4})$/.exec(s))) t = m[3] + '-' + dua(BULAN.findIndex(b => b.test(m[2])) + 1) + '-' + dua(m[1]);
  try { return t ? tarikhSah_(t) : ''; } catch (e) { return ''; }
}
function lencanaBaris_(tab, teks, L) {
  const t = bersih_(tab), unit = /\bPM\b/.test(t) ? 'PM' : 'PKK', n = bersih_(teks) || LENCANA_TAB[t.split(' ')[0]] || t.replace(/\bPM\b/, '').trim();
  return L.filter(l => l.unit === unit && !l.luar && bersih_(l.nama).replace(/^LENCANA /, '') === n.replace(/^LENCANA /, ''))[0] || null;
}
function bacaSheet_(ss) {
  const zon = ss.getSpreadsheetTimeZone(), out = [];
  ss.getSheets().forEach(sh => {
    const tab = sh.getName();
    if (tab === TAB_PANEL || sh.getLastRow() < 1) return;
    const v = sh.getDataRange().getValues(), h = v[0].map(bersih_), k = {};
    Object.keys(LAJUR_SHEET).forEach(n => { k[n] = h.findIndex(x => LAJUR_SHEET[n].test(x)); });
    if (k.nama < 0 || k.no < 0 || k.hantar < 0 || k.status < 0) return;
    const sel = (r, n) => k[n] < 0 ? '' : r[k[n]];
    v.slice(1).forEach((r, i) => out.push({ sh: sh, tab: tab, r: i + 2, k: k, nama: bersih_(sel(r, 'nama')), no: bersih_(sel(r, 'no')), tarikh: tarikhSheet_(sel(r, 'tarikh'), zon), ic: icBersih_(sel(r, 'ic')),
      lencana: bersih_(sel(r, 'lencana')), keluar: !!bersih_(sel(r, 'keluar')), hantar: sel(r, 'hantar') === true, status: String(sel(r, 'status')) }));
  });
  return out;
}
/** Tetapkan jenis & teks status setiap baris daripada rekod sijil. Baris dipadankan ikut no. sijil, kemudian ikut nama. */
function nilaiSheet_(B, semua) {
  const L = bacaLencana_(), T = bacaTemplate_(), M = petaMurid_(false), kunci = n => tokenNama_(n).join(' '), guna = {};
  const pasti = (x, s) => { x.sijil = s; guna[s.t] = 1; };
  B.forEach(x => {
    x.sijil = x.batal = null; x.bentrok = ''; x.jenis = 'kosong'; x.teks = ''; x.calon = null; x.masalah = null;
    if (!x.nama) return;
    x.lc = lencanaBaris_(x.tab, x.lencana, L);
    x.butir = x.lc && perluButir_(x.lc, T) ? teks_(x.lencana, 60).toUpperCase() : '';
    if (!x.lc || !x.no) return;
    semua.filter(s => s.lid === x.lc.id && s.no === x.no).forEach(s => {
      const sama = kunci(s.nama) === kunci(x.nama);
      if (s.status === ST.BATAL) { if (sama) x.batal = s; } else if (sama || s.status === ST.TOLAK) pasti(x, s); else x.bentrok = s.nama;
    });
  });
  B.filter(x => x.nama && x.lc && !x.sijil && !x.bentrok).forEach(x => {
    const c = semua.filter(s => s.status !== ST.BATAL && !guna[s.t] && s.lid === x.lc.id && kunci(s.nama) === kunci(x.nama) && (s.butir || '') === x.butir);
    if (c.length === 1) pasti(x, c[0]);
  });
  const perluPadan = B.filter(x => x.nama && (!x.sijil || x.sijil.status === ST.TOLAK)), hasil = padanNama_(perluPadan.map(x => x.nama), murid_());
  perluPadan.forEach((x, i) => {
    const h = hasil[i], m = x.pilihan || h.murid;
    x.murid = m || null;
    // Kad pengenalan yang pernah dimasukkan untuk murid ini digunakan semula (nama unik sahaja)
    if (m && !x.ic && M['#' + m.nama] === 1) { const lama = semua.filter(s => s.nama === m.nama && s.ic).pop(); if (lama) x.ic = lama.ic; }
    if (!x.lc) x.masalah = x.lencana || !/^LK\b/.test(bersih_(x.tab)) ? 'Lencana ini tiada dalam sistem.' : 'Isi lajur LENCANA.';
    else if (!T[x.lc.template]) x.masalah = 'Lencana ini belum ada template.';
    else if (x.bentrok) x.masalah = 'No. sijil ini sudah digunakan untuk ' + x.bentrok + '.';
    else if (!m) { x.calon = h.calon; x.masalah = h.calon.length ? 'Semak nama. Mungkin: ' + h.calon.slice(0, 3).map(c => c.nama + ' (' + c.kelas + ')').join(' / ') : 'Nama tiada dalam master list.'; }
    else if (!x.tarikh) x.masalah = 'Isi tarikh lulus.';
    else { const r = semakBaris_({ nama: m.nama, kelas: m.kelas, no: x.no, ic: x.ic, butir: x.butir }, x.lc.id, semua, M, x.sijil ? x.sijil.t : '', perluButir_(x.lc, T)); x.masalah = r && r.mesej; }
  });
  B.forEach(x => {
    if (!x.nama) return;
    const s = x.sijil, nota = s && s.no !== x.no ? ' (no. dalam sistem: ' + (s.no || 'tiada') + ')' : '';
    if (s && s.status !== ST.TOLAK) { x.jenis = s.status === ST.COORDINATOR ? 'pemimpin' : s.status === ST.PRINCIPAL ? 'guru' : 'siap'; x.teks = KIRA_SHEET.filter(k => k[0] === x.jenis)[0][1] + nota; }
    else if (x.hantar && x.masalah) { x.jenis = 'perlu'; x.teks = '⚠ ' + x.masalah; }
    else if (s) { x.jenis = 'tolak'; x.teks = 'Ditolak · ' + s.sebab; }
    else if (x.batal) { x.jenis = 'batal'; x.teks = 'Dibatalkan · ' + x.batal.sebab; }
    else if (x.keluar) { x.jenis = 'manual'; x.teks = 'Sudah dikeluarkan'; }
    else { x.jenis = x.masalah ? 'perlu' : 'sedia'; x.teks = x.masalah ? '⚠ ' + x.masalah : 'Sedia dihantar'; }
  });
}
/** Sheet Sir dibuka sesiapa yang ada pautan? (kad pengenalan tidak patut ada di situ) */
function sheetAwam_(id) { try { return /^ANYONE/.test(String(DriveApp.getFileById(id).getSharingAccess())); } catch (e) { console.warn('Perkongsian: ' + e); return false; } }
/** Edit dalam Sheet Sir → semakEmel (pintu masuk yang sudah ada dalam kod asas, jadi tiada kod perlu ditampal). */
function pencetus_(id) {
  if (prop_('PENCETUS') === id) return;
  ScriptApp.getProjectTriggers().filter(t => String(t.getTriggerSource()) === 'SPREADSHEETS').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('semakEmel').forSpreadsheet(id).onEdit().create();
  setProp_('PENCETUS', id);
}
/** Hantar baris bertanda (atau pilihan dari /urus), kemudian tulis semula STATUS. pilih: [{tab, r, no, nama, murid:{nama,kelas}, ic}] */
function segerak_(pilih) {
  const id = idSenarai_();
  if (!id) return null;
  return kunci_(() => {
    try { pencetus_(id); } catch (e) { console.error('Pencetus: ' + e); }   // tanpa pencetus, semakEmel tetap berjalan setiap 15 minit
    const ss = SpreadsheetApp.openById(id), panel = ss.getSheetByName(TAB_PANEL), B = bacaSheet_(ss), awal = B.map(x => x.hantar), awam = sheetAwam_(id);
    const semuaSedia = !!panel && panel.getRange(3, 2).getValues()[0][0] === true, tertinggal = [];
    if (panel && semuaSedia) panel.getRange(3, 2).setValue(false);
    (pilih || []).forEach(p => {
      const x = B.filter(y => y.tab === p.tab && y.r === Number(p.r) && y.no === bersih_(p.no) && y.nama === bersih_(p.nama))[0];
      if (!x) { tertinggal.push(p.nama); return; }
      x.hantar = x.web = true;
      if (p.ic) x.ic = icBersih_(p.ic);
      if (p.murid && p.murid.nama) x.pilihan = { nama: bersih_(p.murid.nama), kelas: bersih_(p.murid.kelas) };
    });
    let semua = bacaSijil_();
    nilaiSheet_(B, semua);
    const hantar = B.filter(x => x.nama && !x.masalah && (!x.sijil || x.sijil.status === ST.TOLAK) && (x.hantar || (semuaSedia && x.jenis === 'sedia'))), kini = new Date().toISOString();
    const M = petaMurid_(false), baru = [], ubah = [], siap = [];
    hantar.forEach(x => {
      const d = { nama: x.murid.nama, kelas: x.murid.kelas, no: x.no, butir: x.butir, ic: x.ic, tarikh: x.tarikh, lid: x.lc.id, unit: x.lc.unit, lencana: x.lc.nama, template: x.lc.template, status: ST.COORDINATOR, coordinator: '', principal: '', sebab: '' };
      if (semakBaris_(d, d.lid, semua.concat(baru), M, x.sijil ? x.sijil.t : '', false)) return;   // berulang dalam kumpulan ini: dinilai semula di bawah
      if (x.sijil) ubah.push(Object.assign(x.sijil, d)); else baru.push(Object.assign({ t: token32_(), dicipta: kini }, d));
      siap.push(x);
    });
    if (ubah.length) simpanSijil_(ubah);
    if (baru.length) tambah_('SIJIL', baru.map(barisSijil_));
    if (siap.length) {
      setProp_('NOTIS_COORDINATOR', '1');
      log_('ADMIN', 'Hantar dari Sheet', siap.map(x => x.no).join(', '));
      siap.forEach(x => { if (x.pilihan && x.nama !== x.pilihan.nama) { x.nama = x.pilihan.nama; x.sh.getRange(x.r, x.k.nama + 1).setValue(x.nama); } });
      semua = bacaSijil_();
      nilaiSheet_(B, semua);
    }
    B.forEach((x, i) => {
      const selesai = !x.nama || (x.sijil && x.sijil.status !== ST.TOLAK);
      if (awal[i] && selesai) x.sh.getRange(x.r, x.k.hantar + 1).setValue(false);
      if (x.teks !== x.status) x.sh.getRange(x.r, x.k.status + 1).setValue(x.teks).setBackground(WARNA_SHEET[x.jenis] || null);
    });
    const kira = {}; B.forEach(x => { kira[x.jenis] = (kira[x.jenis] || 0) + 1; });
    const belum = B.filter(x => x.hantar && x.masalah && x.jenis === 'perlu').length;
    const mesej = siap.length ? siap.length + ' sijil dihantar kepada Pemimpin Unit.' : semuaSedia || pilih ? 'Tiada sijil yang sedia dihantar.' : '';
    const penuh = mesej + (belum ? ' ' + belum + ' baris perlu dilengkapkan.' : '') + (tertinggal.length ? ' ' + tertinggal.length + ' baris sudah berubah dalam Sheet, semak semula.' : '');
    if (panel) {
      if (mesej) panel.getRange(4, 2).setValue(Utilities.formatDate(new Date(), TZ, 'd/M/yyyy h:mm a') + ' · ' + penuh);
      const p = [['', awam ? 'Sheet ini boleh dibuka sesiapa yang ada pautan. Tukar kepada Restricted sebelum mengisi kad pengenalan.' : '']].concat([['RINGKASAN', 'BILANGAN']], KIRA_SHEET.map(k => [k[1], kira[k[0]] || 0])), jul = panel.getRange(5, 1, p.length, 2);
      if (JSON.stringify(jul.getValues()) !== JSON.stringify(p)) jul.setValues(p);
    }
    return { ok: true, bil: siap.length, mesej: penuh, awam: awam, baris: B.filter(x => x.nama).map(x => ({ tab: x.tab, r: x.r, nama: x.nama, kelas: x.sijil ? x.sijil.kelas : x.murid ? x.murid.kelas : '', no: x.no, tarikh: x.tarikh, ic: x.ic,
      lencana: x.lc ? x.lc.unit + ' · ' + x.lc.nama.replace(/^Lencana /, '') : x.tab, jenis: x.jenis, teks: x.teks, masalah: x.masalah || '', calon: x.calon, t: x.sijil ? x.sijil.t : '' })) };
  });
}
/** Kegagalan Sheet Sir (cth. sibuk, dipadam) tidak boleh menghentikan kelulusan atau emel. */
function segerakDiam_() { try { segerak_(); } catch (e) { console.error('Sheet nombor sijil: ' + (e && e.stack || e)); } }
function sheetData_() { const h = segerak_(); if (!h) throw ralat_('Sheet nombor sijil belum disambung.'); return h; }
function sheetHantar_(b) {
  const l = Array.isArray(b.pilih) ? b.pilih : [];
  if (!l.length) throw ralat_('Pilih sekurang-kurangnya seorang murid.');
  if (l.length > HAD_JANA) throw ralat_('Paling banyak ' + HAD_JANA + ' murid sekali jana.');
  const h = segerak_(l);
  if (!h) throw ralat_('Sheet nombor sijil belum disambung.');
  return h;
}

// ===== 9. DRIVE: "Sijil Pengakap Tinta" / Template, Sijil / <kelas> (peribadi, jangan kongsi) =====
function folder_() {
  const id = prop_('FOLDER');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.warn('Folder: ' + e); } }
  const f = DriveApp.createFolder(NAMA_FOLDER);
  setProp_('FOLDER', f.getId());
  return f;
}
function subfolder_(induk, nama) {
  const it = induk.getFoldersByName(nama);
  while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f; }
  return induk.createFolder(nama);
}
function namaFail_(s) { return ('Sijil Pengakap - ' + s.nama + ' - ' + s.lencana + (s.butir ? ' ' + s.butir : '') + (s.no ? ' - ' + s.no : '')).replace(/[\\/:*?"<>|]+/g, '-') + '.pdf'; }
/** Simpan PDF satu sijil SIAP, dilukis oleh pelayar pelulus atau Sir. Selamat diulang dan selamat serentak. */
function sijilFail_(b) {
  semakDalaman_(b);
  const data = String(b.pdf || '');
  if (data.length > 9e6 || data.slice(0, 5) !== 'JVBER') throw ralat_('Fail sijil tidak sah.');
  const cari = () => { const s = satuSijil_(b.t); return s && s.status === ST.SIAP && !s.fail ? s : null; };
  const x = kunci_(() => { const s = cari(); return s ? { s: s, f: subfolder_(subfolder_(folder_(), 'Sijil'), s.kelas || 'TANPA KELAS') } : null; });
  if (!x) return { ok: true };
  const f = x.f.createFile(Utilities.newBlob(Utilities.base64Decode(data), 'application/pdf', namaFail_(x.s)));
  const simpan = kunci_(() => { const s = cari(); if (!s) return false; tab_('SIJIL').getRange(s.baris, LAJUR.SIJIL.length).setValue(f.getId()); return true; });
  if (!simpan) f.setTrashed(true);   // dibatalkan atau sudah disimpan oleh pelayar lain
  return { ok: true };
}

// ===== 10. EMEL =====
function emel_(kepada, tajuk, baris, kod) {
  const pautan = WEB + (/ditolak|ditukar/.test(tajuk) ? 'urus' : 'lulus');
  const html = '<div style="background:#eef4ee;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:540px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden">' +
    '<div style="background:#0F3D2A;color:#fff;padding:18px 22px;font-size:18px;font-weight:bold">Sijil Pengakap <span style="font-weight:normal;color:#F3C94B">· Sekolah Tinta</span></div>' +
    '<div style="padding:22px;font-size:15px;line-height:1.6;color:#17261d">Assalamualaikum dan salam sejahtera,<br><br>' + baris.map(esc_).join('<br>') +
    (kod ? '<div style="margin:18px 0;padding:16px;border-radius:12px;background:#FFF6DB;text-align:center;font:bold 28px Consolas,Menlo,monospace;letter-spacing:4px">' + esc_(kod) + '</div>' : '<br><br>') +
    '<a href="' + pautan + '" style="display:inline-block;background:#0F6B43;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px">Buka halaman</a><br><br>Unit Kokurikulum<br>Sekolah Tinta</div></div></div>';
  try {
    MailApp.sendEmail({ to: kepada, subject: tajuk, body: baris.join('\n') + (kod ? '\n\nKod Khas: ' + kod : '') + '\n\n' + pautan + '\n\nUnit Kokurikulum, Sekolah Tinta', htmlBody: html, name: 'Sekolah Tinta' });
  } catch (e) { console.error('Emel: ' + e); throw ralat_('Emel gagal dihantar. Semak alamat dan cuba lagi.'); }
}
/** Trigger setiap 15 minit: satu ringkasan sahaja, tanpa nama murid. */
function semakEmel() {
  const baharu = pintu_('semakEmel'); if (baharu) return baharu();
  // Fungsi ini juga dipanggil setiap kali Sheet nombor sijil diedit (pencetus_). Emel tetap paling kerap 15 minit sekali.
  if (Date.now() - Number(prop_('EMEL_PADA') || 0) > 14 * 60000) { setProp_('EMEL_PADA', Date.now()); hantarEmel_(); }
  segerakDiam_();
}
function hantarEmel_() {
  const semua = bacaSijil_(), n = st => semua.filter(s => s.status === st).length;
  [['COORDINATOR', prop_('EMEL_COORDINATOR'), n(ST.COORDINATOR), x => x + ' sijil pengakap menunggu kelulusan anda'],
    ['PRINCIPAL', prop_('EMEL_PRINCIPAL'), n(ST.PRINCIPAL), x => x + ' sijil pengakap menunggu kelulusan anda'],
    ['ADMIN', prop_('EMEL_ADMIN'), n(ST.TOLAK), x => x + ' sijil pengakap ditolak dan perlu dibetulkan']].forEach(r => {
    if (prop_('NOTIS_' + r[0]) !== '1') return;
    if (!r[2]) { setProp_('NOTIS_' + r[0], ''); return; }
    if (!r[1]) return;   // tiada emel lagi: tunggu
    try { emel_(r[1], r[3](r[2]), [r[3](r[2]) + '.']); setProp_('NOTIS_' + r[0], ''); } catch (e) { console.error('semakEmel ' + r[0] + ': ' + e.message); }
  });
}

// ===== 11. PASANG & MENU =====
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Sijil Pengakap').addItem('Pasang', 'pasang').addSeparator()
    .addItem('Tetapkan kod admin', 'tetapKodAdmin').addItem('Tetapkan God Master', 'tetapGodMaster').addItem('Tetapkan master list', 'tetapMaster')
    .addSeparator().addItem('Kemas kini kod', 'menuKemasKini').addToUi();
}
/**
 * Jalankan sekali. Selamat diulang: data dan kod sedia ada tidak disentuh.
 * Skrip dalam Sheet: guna Sheet itu. Skrip berasingan: guna SEDIA = { ADMIN_ID, MASTER_ID, FOLDER } (fail peribadi, bukan dalam repo) atau cipta Sheet baharu.
 * Kod admin & God Master dijana sendiri dan dihantar ke emel pemilik sahaja.
 */
function pasang() {
  const baharu = pintu_('pasang'); if (baharu) return baharu();
  const sedia = typeof SEDIA === 'undefined' ? {} : SEDIA, aktif = SpreadsheetApp.getActiveSpreadsheet();
  if (!prop_('ADMIN_ID')) setProp_('ADMIN_ID', aktif ? aktif.getId() : sedia.ADMIN_ID || SpreadsheetApp.create('Sijil Pengakap').getId());
  if (!prop_('MASTER_ID') && sedia.MASTER_ID) setProp_('MASTER_ID', sedia.MASTER_ID);
  if (!prop_('FOLDER') && sedia.FOLDER) setProp_('FOLDER', sedia.FOLDER);
  Object.keys(LAJUR).forEach(tab_);
  const saya = Session.getEffectiveUser().getEmail();
  setProp_('EMEL_ADMIN', saya);
  folder_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'semakEmel').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('semakEmel').timeBased().everyMinutes(15).create();
  setProp_('PENCETUS', '');
  segerakDiam_();
  const baru = [['KOD_ADMIN', 'Kod admin (halaman /urus)'], ['GOD_MASTER', 'God Master (batal sijil siap, jana kod pelulus)']].filter(k => !prop_(k[0]));
  if (baru.length) {
    const nilai = baru.map(() => rawak_(12));
    MailApp.sendEmail({ to: saya, name: 'Sekolah Tinta', subject: 'Kod Sijil Pengakap (simpan dan jangan kongsi)',
      body: baru.map((k, i) => k[1] + ':\n' + nilai[i]).join('\n\n') + '\n\nUntuk menukarnya: Apps Script › Project Settings › Script Properties (KOD_ADMIN, GOD_MASTER).\n\n' + WEB + 'urus' });
    baru.forEach((k, i) => setProp_(k[0], nilai[i]));   // selepas emel berjaya, supaya kod tidak hilang
  }
  let teks;
  try { teks = 'Siap dipasang. ' + murid_(true).length + ' murid dibaca daripada master list.'; } catch (e) { teks = 'Hampir siap. ' + e.message; }
  teks += (baru.length ? ' Kod dihantar ke ' + saya + '.' : '') + ' Seterusnya: Deploy › New deployment › Web app.';
  console.log(teks);
  try { SpreadsheetApp.getUi().alert(teks); } catch (e) { /* skrip berasingan: tiada tetingkap */ }
}
function rawak_(n) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return sha256_(token32_() + token32_()).slice(0, n).map(x => a[x % 32]).join(''); }
function tanya_(tajuk, soalan) {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt(tajuk, soalan, ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? r.getResponseText().trim() : null;
}
function tetapRahsia_(k, tajuk, lain) {
  const v = tanya_(tajuk, 'Sekurang-kurangnya 8 aksara. Nilai ini tidak dipapar lagi.');
  if (v == null) return;
  if (v.length < 8 || v === prop_(lain)) { SpreadsheetApp.getUi().alert('Tidak disimpan: mesti sekurang-kurangnya 8 aksara, dan kod admin tidak boleh sama dengan God Master.'); return; }
  setProp_(k, v);
}
function tetapKodAdmin() {
  const baharu = pintu_('tetapKodAdmin'); if (baharu) return baharu();
  tetapRahsia_('KOD_ADMIN', 'Kod admin (untuk halaman /urus)', 'GOD_MASTER');
}
function tetapGodMaster() {
  const baharu = pintu_('tetapGodMaster'); if (baharu) return baharu();
  tetapRahsia_('GOD_MASTER', 'God Master (batal sijil siap, jana kod pelulus)', 'KOD_ADMIN');
}
function tetapMaster() {
  const baharu = pintu_('tetapMaster'); if (baharu) return baharu();
  const v = tanya_('Master list murid', 'Tampal pautan Google Sheet yang ada tab SEMUA MURID.');
  if (v == null) return;
  const m = /\/d\/([\w-]{20,})/.exec(v) || /^([\w-]{20,})$/.exec(v), lama = prop_('MASTER_ID');
  if (!m) { SpreadsheetApp.getUi().alert('Pautan tidak sah.'); return; }
  setProp_('MASTER_ID', m[1]);
  try { SpreadsheetApp.getUi().alert(murid_(true).length + ' murid dibaca.'); } catch (e) { setProp_('MASTER_ID', lama); SpreadsheetApp.getUi().alert('Tidak dapat dibaca: ' + e.message); }
}

// ===== 12. KEMAS KINI KOD (menu Sheet, atau terus oleh Claude melalui /exec?action=kemasKini) =====
// Google tidak membenarkan Apps Script API dalam projek biasa (walaupun dihidupkan di usersettings), jadi kaedah Hari Sukan digunakan:
// kod yang ditampal = KOD ASAS. Kod baharu dari GitHub diuji, disimpan dalam Script Properties KOD_ISI*, dan setiap pintu masuk menyerahkan kerja
// kepadanya (pintu_). Kod tersimpan rosak → kod asas digunakan. Skop, trigger, menu atau pintu masuk baharu → naikkan ASAS_MIN = VERSI (perlu ditampal semula).
const REPO_KOD = 'akmalhakim-96/pengakap-sekolah-tinta', CABANG_KOD = 'main', LALUAN_KOD = 'sijil/apps-script/';
const PINTU = ['doGet', 'doPost', 'semakEmel', 'pasang', 'tetapKodAdmin', 'tetapGodMaster', 'tetapMaster'];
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
function ujiKod_() { bacaTemplate_(); bacaSijil_(); return bacaLencana_().length > 0; }
/** Pulangkan mesej untuk Sir. Kod lama terus digunakan jika apa-apa gagal. Dijalankan oleh kod asas (menu) atau kod tersimpan (kemasKiniTerus_). */
function kemasKiniKod_() {
  const kurang = ['ADMIN_ID', 'MASTER_ID', 'FOLDER', 'KOD_ADMIN', 'GOD_MASTER'].filter(k => !prop_(k));
  if (kurang.length) throw ralat_('Jalankan Pasang dahulu. Belum ditetapkan: ' + kurang.join(', ') + '.');
  // SHA cabang dibaca melalui git (api.github.com mengehadkan pelayan Google); fail diambil ikut SHA itu supaya tidak tersangkut cache
  const m = new RegExp('([0-9a-f]{40}) refs/heads/' + CABANG_KOD + '\\b').exec(ambilTeks_('https://github.com/' + REPO_KOD + '.git/info/refs?service=git-upload-pack'));
  if (!m) throw ralat_('Versi terkini tidak dijumpai di GitHub.');
  const kod = ambilTeks_('https://raw.githubusercontent.com/' + REPO_KOD + '/' + m[1] + '/' + LALUAN_KOD + 'Kod.gs'), v = /^const VERSI = (\d+);/m.exec(kod), min = /^const ASAS_MIN = (\d+);/m.exec(kod);
  if (!v || !min || kod.length < 20000 || kod.indexOf('function menuKemasKini(') < 0) throw ralat_('Kod dari GitHub tidak lengkap. Tiada perubahan dibuat.');
  const versi = Number(v[1]), simpan = kodSimpanan_(), kini = Math.max(VERSI, simpan ? simpan.versi : 0);
  if (versi <= kini) return 'Kod sudah terkini (versi ' + kini + ').';
  if (Number(min[1]) > (dalamKod_() ? DALAM_KOD : VERSI)) throw ralat_('Versi ' + versi + ' perlu ditampal sekali dalam Apps Script. Minta fail kod daripada Claude.');
  let ok = false;
  try { const k = muatKod_(kod); ok = k.VERSI === versi && k.ujiKod_() === true; } catch (e) { throw ralat_('Kod baharu gagal ujian: ' + e.message + ' Tiada perubahan dibuat.'); }
  if (!ok) throw ralat_('Kod baharu gagal ujian. Tiada perubahan dibuat.');
  simpanKod_(kod, versi);
  log_('ADMIN', 'Kemas kini kod', 'Versi ' + versi + ' · ' + m[1].slice(0, 7));
  return 'Kod dikemas kini kepada versi ' + versi + '. Web terus menggunakannya; URL tidak berubah.';
}
/** Tanpa kod admin. Selamat dibuka sesiapa: hanya memasang kod dari repo dan cabang tetap di atas, paling kerap sekali seminit. */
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
