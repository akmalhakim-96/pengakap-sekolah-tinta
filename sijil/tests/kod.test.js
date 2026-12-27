'use strict';
const { test } = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib'), vm = require('vm');
require('../assets/js/gas-tiruan.js');
const KOD = fs.readFileSync(path.join(__dirname, '../apps-script/Kod.gs'), 'utf8');
const JPG = '/9j/AAAA', PDF = 'JVBERi0x', TTD = 'M10 10L20 20L30 30L40 40', GOD = 'god-contoh-1', ADMIN = 'admin-contoh-1';
const teksK = { x: 0.1, y: 0.4, w: 0.8, h: 0.1, saiz: 0.04, warna: '#111111', jajar: 'tengah', fon: 'serif', tebal: true }, kotak = { x: 0.1, y: 0.8, w: 0.2, h: 0.1 };
const SUSUN = { nama: teksK, no: teksK, tarikh: teksK, ttdC: kotak, ttdP: kotak, qr: kotak, bahasa: 'bm', besar: true };
const MURID = [['BIL', 'NAMA MURID', 'KELAS 2026', 'KELAS 2027'], ['1', 'Ali Bin Rekaan', '1 LAMA', '2 CONTOH'], ['2', 'MUHAMMAD ABU BIN CONTOH', '1 LAMA', '2 CONTOH'],
  ['3', 'SITI BINTI REKAAN', '3 LAMA', '4 CONTOH'], ['4', 'SITI BINTI REKAAN', '5 LAMA', '6 CONTOH'], ['5', "NUR A'IN BINTI UJIAN", '1 LAMA', '2 CONTOH']];

function sistem() {
  const g = GasTiruan.cipta({ props: { ADMIN_ID: 'utama', MASTER_ID: 'master', KOD_ADMIN: ADMIN, GOD_MASTER: GOD, EMEL_ADMIN: 'sir@contoh.test' }, helai: { utama: {}, master: { 'SEMUA MURID': JSON.parse(JSON.stringify(MURID)) } } });
  const w = GasTiruan.muat(KOD, g, ['semakEmel']), S = g.keadaan;
  const o = {
    S, w, admin: b => w.post(Object.assign({ kod: ADMIN }, b)), sesi: {},
    template: (l, imej) => o.admin({ action: 'templateSimpan', lencana: l || 'L01', imej: imej === undefined ? JPG : imej, lebar: 2000, tinggi: 1414, susun: SUSUN }),
    jana: (l, lencana) => o.admin({ action: 'jana', lencana: lencana || 'L01', tarikh: '2026-12-24', senarai: l }),
    pelulus: (p, nama) => {
      const k = o.admin({ action: 'pelulusKod', peranan: p, godMaster: GOD }).kod;
      o.sesi[p] = w.post({ action: 'lulusAktif', peranan: p, kodSekali: k, kata: 'password-' + p }).sesi;
      A.ok(w.post({ action: 'lulusTtd', sesi: o.sesi[p], ttd: TTD, nama: nama || 'PELULUS ' + p }).ok);
    },
    data: p => w.post({ action: 'lulusData', sesi: o.sesi[p] }),
    putus: (p, tindakan, t, sebab) => w.post({ action: 'lulusPutus', sesi: o.sesi[p], tindakan, t, sebab }),
    senarai: () => o.admin({ action: 'urusData' }).sijil,
    siapkan: () => { ['COORDINATOR', 'PRINCIPAL'].forEach(p => A.ok(o.putus(p, 'LULUS', o.data(p).menunggu.map(s => s.t)).ok)); }
  };
  return o;
}
const IC = '000000000001', ALI = { nama: 'ALI BIN REKAAN', kelas: '2 CONTOH', no: 'PKK/001', ic: '000000-00-0001' };
function sedia() { const o = sistem(); A.ok(o.template().ok); o.pelulus('COORDINATOR'); o.pelulus('PRINCIPAL'); return o; }

test('SHA-256 & HMAC tiruan sama dengan yang sebenar', () => {
  const u = GasTiruan.cipta().servis.Utilities, s = 'ujian é ' + 'x'.repeat(70), b = Array.from(Buffer.from(s)), k = Array.from(Buffer.from('kunci'));
  A.deepEqual(u.computeDigest(1, s).map(x => x & 255), [...crypto.createHash('sha256').update(s).digest()]);
  A.deepEqual(u.computeHmacSha256Signature(b, k).map(x => x & 255), [...crypto.createHmac('sha256', 'kunci').update(s).digest()]);
});
test('tanpa kod admin atau sesi, semua laluan dalaman ditolak', () => {
  const o = sistem();
  ['urusData', 'padan', 'jana', 'betulkan', 'batal', 'templateSimpan', 'templateImej', 'pelulusKod', 'pelulusEmel', 'sijilFail'].forEach(a => A.match(o.w.post({ action: a, kod: 'salah' }).ralat, /Kod admin tidak sah/, a));
  ['lulusData', 'lulusTtd', 'lulusPutus'].forEach(a => A.equal(o.w.post({ action: a, sesi: 'x' }).ralat, 'SESI_TAMAT', a));
  A.match(o.w.post({ action: 'constructor' }).ralat, /tidak dikenali/);
  o.S.props.KOD_ADMIN = ''; A.match(o.w.post({ action: 'urusData', kod: '' }).ralat, /tidak sah/);
});
test('kod admin: 15 cubaan salah → ditutup 10 minit, kod betul pun menunggu; pelulus tidak terjejas', () => {
  const o = sedia(); for (let i = 0; i < 15; i++) A.match(o.w.post({ action: 'urusData', kod: 'teka' + i }).ralat, /Kod admin tidak sah/);
  A.match(o.admin({ action: 'urusData' }).ralat, /Terlalu banyak/); A.ok(o.data('COORDINATOR').ok); delete o.S.cache.cuba_ADMIN; A.ok(o.admin({ action: 'urusData' }).ok);
});
test('32 lencana permulaan; kelas tahun terkini dibaca', () => {
  const d = sistem().admin({ action: 'urusData' });
  A.equal(d.lencana.length, 32); A.deepEqual(d.lencana.filter(l => l.luar).map(l => l.nama), ['Lencana Keris Gangsa', 'Lencana Keris Perak', 'Lencana Keris Emas', 'Rambu Pengakap']); A.deepEqual(d.murid[0], ['ALI BIN REKAAN', '2 CONTOH']);
});
test('padan: tepat, sinonim, senama perlu pilih, ejaan hampir perlu pilih, tiada', () => {
  const h = sistem().admin({ action: 'padan', nama: ['ali rekaan', 'Mohd Abu Contoh', 'Siti Binti Rekaan', 'Aly Bin Rekaan', 'Zulkarnain Xyz', '', 'Aly Biin Rekaa', "Nur A'in Ujian"] }).hasil;
  A.deepEqual(h.map(x => x.jenis), ['tepat', 'tepat', 'pilih', 'pilih', 'tiada', 'tiada', 'pilih', 'tepat']);
  A.equal(h[1].murid.nama, 'MUHAMMAD ABU BIN CONTOH'); A.equal(h[2].calon.length, 2); A.equal(h[3].calon[0].nama, 'ALI BIN REKAAN');
});
test('jana: tanpa template ditolak; satu baris salah = tiada disimpan', () => {
  const o = sistem();
  A.match(o.jana([ALI]).ralat, /belum ada template/);
  o.template();
  const r = o.jana([ALI, { nama: 'ORANG LUAR', kelas: '', no: 'PKK/002', ic: IC }, { nama: 'MUHAMMAD ABU BIN CONTOH', kelas: '2 CONTOH', no: 'pkk/001', ic: IC }, { nama: "NUR A'IN BINTI UJIAN", kelas: '2 CONTOH', no: '=1+1', ic: IC }]);
  A.deepEqual(r.salah.map(x => [x.i, x.jenis]), [[1, 'nama'], [2, 'no'], [3, 'no']]); A.equal(o.senarai().length, 0);
  A.match(o.admin({ action: 'jana', lencana: 'L01', tarikh: '2026-02-31', senarai: [ALI] }).ralat, /tarikh/);
});
test('pendua: no. sama ditolak; lencana sama perlu disahkan; lencana lain boleh; sifar di depan kekal', () => {
  const o = sistem(); o.template(); o.template('L02');
  A.ok(o.jana([Object.assign({}, ALI, { no: '00123' })]).ok); A.equal(o.senarai()[0].no, '00123');
  A.equal(o.jana([Object.assign({}, ALI, { no: '9' })]).salah[0].jenis, 'ulang');
  A.ok(o.jana([Object.assign({}, ALI, { no: '9', ulang: true })]).ok);
  A.ok(o.jana([Object.assign({}, ALI, { no: '00123' })], 'L02').ok);
  A.ok(o.jana([{ nama: 'SITI BINTI REKAAN', kelas: '4 CONTOH', no: '20', ic: IC }, { nama: 'SITI BINTI REKAAN', kelas: '6 CONTOH', no: '21', ic: IC }]).ok, 'dua murid senama bukan pendua');
});
test('aliran penuh: hanya keluar kepada awam selepas kedua-dua lulus; PDF sekali sahaja', () => {
  const o = sedia(); o.jana([ALI]);
  const t = o.senarai()[0].t, awam = () => o.w.get({ action: 'cari', q: 'ali rek' }).murid;
  A.equal(awam().length, 0); A.equal(o.w.get({ action: 'sijil', s: t }).sebab, 'belum'); A.match(o.w.post({ action: 'pdf', s: t, ic: IC }).ralat, /belum siap/);
  A.equal(o.data('PRINCIPAL').menunggu.length, 0); A.match(o.putus('PRINCIPAL', 'LULUS', [t]).ralat, /Tiada sijil/, 'Guru Besar tidak boleh mendahului');
  A.match(o.admin({ action: 'sijilFail', t, pdf: PDF }).ok ? 'ok' : '', /ok/); A.equal(o.senarai()[0].drive, false, 'PDF tidak disimpan sebelum siap');
  A.ok(o.putus('COORDINATOR', 'LULUS', [t]).ok); A.equal(awam().length, 0);
  A.ok(o.putus('PRINCIPAL', 'LULUS', [t]).ok);
  A.equal(awam()[0].sijil[0].sedia, false); A.match(o.w.post({ action: 'pdf', s: t, ic: IC }).ralat, /sedang disediakan/);
  A.equal(o.data('PRINCIPAL').simpan.length, 1, 'boleh disambung kemudian');
  o.w.post({ action: 'sijilFail', sesi: o.sesi.PRINCIPAL, t, pdf: PDF }); o.admin({ action: 'sijilFail', t, pdf: PDF });
  A.equal(Object.values(o.S.fail).filter(f => /\.pdf$/.test(f.nama)).length, 1);
  A.equal(o.w.post({ action: 'pdf', s: t, ic: IC }).pdf, PDF);
  const v = o.w.get({ action: 'sijil', s: t }); A.equal(v.sah, true); A.deepEqual(v.oleh, ['PELULUS COORDINATOR', 'PELULUS PRINCIPAL']);
  A.ok(!JSON.stringify([v, awam()]).includes(TTD), 'tandatangan tidak dihantar kepada awam');
});
test('tolak → betulkan → bermula semula daripada Pemimpin Unit', () => {
  const o = sedia(); o.jana([ALI]); const t = o.senarai()[0].t;
  o.putus('COORDINATOR', 'LULUS', [t]);
  A.match(o.putus('PRINCIPAL', 'TOLAK', [t], '').ralat, /sebab/); A.ok(o.putus('PRINCIPAL', 'TOLAK', [t], '=ejaan salah').ok);
  let s = o.senarai()[0]; A.equal(s.status, 'DITOLAK'); A.equal(s.sebab, 'Guru Besar: ejaan salah'); A.equal(s.cap.COORDINATOR, '');
  A.equal(o.admin({ action: 'betulkan', t, nama: 'ALI BIN REKAAN', kelas: '2 CONTOH', no: '', ic: IC, tarikh: '2026-12-25' }).salah[0].jenis, 'no');
  A.ok(o.admin({ action: 'betulkan', t, nama: 'ALI BIN REKAAN', kelas: '2 CONTOH', no: 'PKK/001', ic: IC, tarikh: '2026-12-25' }).ok, 'no. sendiri bukan pendua');
  s = o.senarai()[0]; A.equal(s.status, 'MENUNGGU PEMIMPIN UNIT'); A.equal(s.tarikh, '2026-12-25');
  A.match(o.admin({ action: 'betulkan', t, nama: ALI.nama, kelas: ALI.kelas, no: 'X', ic: IC, tarikh: '2026-12-25' }).ralat, /ditolak/);
});
test('batal: SIAP perlu God Master; PDF dibuang; QR tunjuk batal; no. boleh diguna semula', () => {
  const o = sedia(); o.jana([ALI]); o.siapkan(); const t = o.senarai()[0].t; o.admin({ action: 'sijilFail', t, pdf: PDF });
  A.match(o.admin({ action: 'batal', t }).ralat, /God Master/); A.ok(o.admin({ action: 'batal', t, godMaster: GOD }).ok);
  A.equal(o.w.get({ action: 'sijil', s: t }).sebab, 'batal'); A.ok(o.w.post({ action: 'pdf', s: t, ic: IC }).ralat); A.equal(o.w.get({ action: 'cari', q: 'ali' }).murid.length, 0);
  A.ok(Object.values(o.S.fail).find(f => /\.pdf$/.test(f.nama)).buang); A.ok(o.jana([ALI]).ok);
});
test('pelulus bertukar: sijil lama kekal dengan nama & tandatangan asal; sesi lama tamat', () => {
  const o = sedia(); o.jana([ALI]); o.siapkan(); const t = o.senarai()[0].t, lama = o.sesi.PRINCIPAL;
  o.pelulus('PRINCIPAL', 'PRINCIPAL BAHARU');
  A.equal(o.w.post({ action: 'lulusData', sesi: lama }).ralat, 'SESI_TAMAT'); A.equal(o.w.get({ action: 'sijil', s: t }).oleh[1], 'PELULUS PRINCIPAL');
});
test('pelulus: kod sekali guna sahaja; password; tidak boleh lulus tanpa tandatangan; had cubaan', () => {
  const o = sistem(); A.match(o.admin({ action: 'pelulusKod', peranan: 'PRINCIPAL', godMaster: 'x' }).ralat, /God Master/);
  const k = o.admin({ action: 'pelulusKod', peranan: 'PRINCIPAL', godMaster: GOD }).kod, aktif = kata => o.w.post({ action: 'lulusAktif', peranan: 'PRINCIPAL', kodSekali: k, kata });
  A.match(aktif('pendek').ralat, /8 aksara/); const r = aktif('password-baik'); A.ok(r.sesi); A.match(aktif('password-lain').ralat, /sudah digunakan/);
  A.match(o.w.post({ action: 'lulusPutus', sesi: r.sesi, tindakan: 'LULUS', t: [] }).ralat, /tandatangan/);
  A.ok(o.w.post({ action: 'lulusMasuk', peranan: 'PRINCIPAL', kata: 'password-baik' }).sesi);
  for (let i = 0; i < 15; i++) o.w.post({ action: 'lulusMasuk', peranan: 'PRINCIPAL', kata: 'salah' });
  A.match(o.w.post({ action: 'lulusMasuk', peranan: 'PRINCIPAL', kata: 'password-baik' }).ralat, /Terlalu banyak/);
  A.ok(!JSON.stringify(o.S.props).includes('password-baik'), 'password tidak disimpan');
});
test('emel: sekali sahaja setiap perubahan, tanpa nama murid', () => {
  const o = sedia(); o.S.props.EMEL_COORDINATOR = 'c@contoh.test'; o.jana([ALI, { nama: 'MUHAMMAD ABU BIN CONTOH', kelas: '2 CONTOH', no: '2', ic: IC }]);
  o.w.panggil('semakEmel'); o.w.panggil('semakEmel');
  A.equal(o.S.emel.length, 1); A.match(o.S.emel[0].subject, /^2 sijil/); A.ok(!/ALI|ABU/.test(o.S.emel[0].body + o.S.emel[0].htmlBody));
  o.putus('COORDINATOR', 'TOLAK', o.data('COORDINATOR').menunggu.map(s => s.t), 'salah'); o.w.panggil('semakEmel'); A.equal(o.S.emel.length, 1, 'edit Sheet tidak mempercepat emel'); o.S.props.EMEL_PADA = '0'; o.w.panggil('semakEmel');
  A.equal(o.S.emel[1].to, 'sir@contoh.test'); A.match(o.S.emel[1].body, /\/urus/);
});
test('template: susunan baharu tidak mengubah sijil lama; susunan rosak ditolak; imej hanya untuk dalaman', () => {
  const o = sedia(); o.jana([ALI]); const lama = o.senarai()[0].template;
  A.ok(o.template('L01', '').ok, 'ubah susunan tanpa muat naik semula'); A.notEqual(o.admin({ action: 'urusData' }).lencana[0].template, lama); A.equal(o.senarai()[0].template, lama);
  A.equal(o.w.post({ action: 'templateImej', sesi: o.sesi.PRINCIPAL, id: lama }).imej, JPG);
  A.match(o.admin({ action: 'templateSimpan', lencana: 'L01', susun: { nama: teksK } }).ralat, /belum lengkap/);
  A.match(o.admin({ action: 'templateSimpan', lencana: 'L01', susun: Object.assign({}, SUSUN, { qr: { x: 5, y: 0, w: 0.1, h: 0.1 } }) }).ralat, /tidak sah/);
  A.match(o.template('L03', '').ralat, /Muat naik template/); A.match(o.template('L03', 'PHN2Zz4=').ralat, /tidak sah/);
});
test('carian awam: senama tidak bercampur; kelas terkini; 3 huruf', () => {
  const o = sedia(); o.template('L02');
  o.jana([{ nama: 'SITI BINTI REKAAN', kelas: '4 CONTOH', no: '1', ic: IC }, { nama: 'SITI BINTI REKAAN', kelas: '6 CONTOH', no: '2', ic: IC }, Object.assign({}, ALI, { no: '3' })]); o.jana([Object.assign({}, ALI, { no: '4' })], 'L02'); o.siapkan();
  o.S.helai.master['SEMUA MURID'][1][3] = '3 CONTOH'; o.S.cache = {};
  A.deepEqual(o.w.get({ action: 'cari', q: 'siti rekaan' }).murid.map(m => [m.kelas, m.sijil.length]), [['4 CONTOH', 1], ['6 CONTOH', 1]]);
  const a = o.w.get({ action: 'cari', q: 'Ali' }).murid[0]; A.equal(a.kelas, '3 CONTOH'); A.equal(a.sijil.length, 2);
  A.match(o.w.get({ action: 'cari', q: 'a' }).ralat, /3 huruf/);
});
test('pasang(): skrip berasingan dengan SEDIA; kod dihantar sekali ke emel pemilik; selamat diulang', () => {
  const g = GasTiruan.cipta({ tanpaSheet: true, helai: { lembaran: {}, induk: { 'SEMUA MURID': JSON.parse(JSON.stringify(MURID)) } } }), S = g.keadaan;
  const w = GasTiruan.muat(KOD + "\nconst SEDIA = { ADMIN_ID: 'lembaran', MASTER_ID: 'induk' };", g, ['pasang']);
  w.panggil('pasang'); const k = S.props.KOD_ADMIN;
  A.deepEqual(Object.keys(S.helai.lembaran), ['LENCANA', 'TEMPLATE', 'SIJIL', 'TETAPAN', 'LOG']); A.equal(S.helai.lembaran.LENCANA.length, 33); A.match(S.log, /5 murid/);
  A.equal(S.emel.length, 1); A.equal(S.emel[0].to, 'pemilik@contoh.test'); A.ok(S.emel[0].body.includes(k) && S.emel[0].body.includes(S.props.GOD_MASTER)); A.match(k, /^[A-Z2-9]{12}$/); A.notEqual(k, S.props.GOD_MASTER); A.ok(!S.log.includes(k));
  w.panggil('pasang'); A.equal(S.props.KOD_ADMIN, k); A.equal(S.emel.length, 1); A.deepEqual(S.trigger, ['semakEmel']); A.equal(S.helai.lembaran.LENCANA.length, 33);
  A.ok(w.post({ action: 'urusData', kod: k }).ok);
});
test('kepandaian perlu nama; kepandaian lain bukan pendua; tarikh setiap murid', () => {
  const o = sistem(); o.template('L27'); const j = x => o.jana([Object.assign({}, ALI, x)], 'L27');
  A.equal(j({ no: 'BHLK115/26-001' }).salah[0].jenis, 'butir'); A.ok(j({ no: 'BHLK115/26-001', butir: 'koleksi hobi', tarikh: '2026-02-19' }).ok);
  A.equal(j({ no: 'BHLK115/26-002', butir: 'KOLEKSI HOBI' }).salah[0].jenis, 'ulang'); A.ok(j({ no: 'BHLK115/26-002', butir: 'MEMASAK' }).ok);
  A.deepEqual(o.senarai().map(s => [s.butir, s.tarikh]), [['KOLEKSI HOBI', '2026-02-19'], ['MEMASAK', '2026-12-24']]);
  A.match(j({ no: '3', butir: 'X', tarikh: '19 Feb' }).ralat, /tarikh/);
  o.template(); A.ok(o.jana([Object.assign({}, ALI, { butir: 'DIABAIKAN' })]).ok); A.equal(o.senarai()[2].butir, '');
});
// ---------- Sheet nombor sijil ----------
function denganSheet() {
  const o = sedia(), k = ['NO', 'NAMA', 'KAD PENGENALAN', 'TARIKH LULUS', 'NO SIJIL'], h = ['KELUAR SIJIL', 'HANTAR', 'STATUS']; o.template('L07'); o.template('L25');
  o.S.helai.utama.TETAPAN = [['PERKARA', 'NILAI'], ['SENARAI SIJIL', 'https://docs.google.com/spreadsheets/d/' + 'x'.repeat(30) + '/edit?usp=x']];
  o.S.fail['x'.repeat(30)] = { nama: 'senarai', kongsi: 'ANYONE_WITH_LINK' };
  const H = o.S.helai['x'.repeat(30)] = {
    KELULUSAN: [['TAJUK', ''], ['', ''], ['Hantar semua', false], ['', '']],
    LA: [k.concat(h), [1, 'Ali Bin Rekaan', '000000-00-0001', '15 JANUARI 2026', 'A-1', '', false, ''], [2, 'MOHD ABU BIN CONTOH', '', '1/2/2026', 'A-2', '', false, ''], [3, 'SITI BINTI REKAAN', IC, '15 OGOS 2026', 'A-3', '', false, ''], [4, "NUR A'IN BINTI UJIAN", '', '', 'A-4', '/', false, ''], [5, '', '', '', 'A-5', '', false, '']],
    LK: [k.concat('LENCANA', h), [1, 'ALI BIN REKAAN', '', '19 FEB 2026', 'K-1', 'PELUKIS', '', false, ''], [2, 'ALI BIN REKAAN', '', '19 FEB 2026', 'K-2', 'TERBANG', '', false, '']],
    'LA PM': [k.concat(h), [1, 'ALI BIN REKAAN', '', '15/3/2026', 'M-1', '', false, '']], CATATAN: [['BEBAS'], ['apa-apa']] };
  o.H = H; o.edit = () => o.w.panggil('semakEmel'); o.status = (t, r) => H[t][r][H[t][0].indexOf('STATUS')]; o.tanda = (t, r, v) => { const i = H[t][0].indexOf('HANTAR'); if (v !== undefined) H[t][r][i] = v; return H[t][r][i]; };
  return o;
}
test('Sheet: status setiap baris; tiada apa dihantar tanpa tanda; pencetus edit dipasang sekali', () => {
  const o = denganSheet(); o.edit(); o.edit();
  A.deepEqual([1, 2, 3, 4, 5].map(r => o.status('LA', r)), ['Sedia dihantar', '⚠ Isi no. kad pengenalan.', '⚠ Semak nama. Mungkin: SITI BINTI REKAAN (4 CONTOH) / SITI BINTI REKAAN (6 CONTOH)', 'Sudah dikeluarkan', '']);
  A.match(o.status('LK', 1), /kad pengenalan/); A.match(o.status('LK', 2), /tiada dalam sistem/); A.equal(o.senarai().length, 0); A.equal(o.H.CATATAN.length, 2);
  A.deepEqual(o.S.trigger, ['semakEmel@' + 'x'.repeat(30)]); A.match(o.H.KELULUSAN[4][1], /Restricted/); A.deepEqual(o.H.KELULUSAN[6], ['Sedia dihantar', 1]);
});
test('Sheet: tanda HANTAR → dijana, status mengikut kelulusan, tolak dibetulkan dalam Sheet', () => {
  const o = denganSheet(); o.tanda('LA', 1, true); o.tanda('LA', 2, true); o.edit();
  let s = o.senarai(); A.equal(s.length, 1); A.deepEqual([s[0].nama, s[0].no, s[0].tarikh, s[0].lid, s[0].ic], ['ALI BIN REKAAN', 'A-1', '2026-01-15', 'L01', IC]);
  A.equal(o.tanda('LA', 1), false); A.equal(o.tanda('LA', 2), true, 'tanda kekal sehingga lengkap'); A.equal(o.status('LA', 1), 'Menunggu Pemimpin Unit');
  o.edit(); A.equal(o.senarai().length, 1, 'tidak berganda');
  o.H.LA[2][2] = '000000-00-0002'; o.edit(); s = o.senarai(); A.equal(s.length, 2); A.equal(s[1].tarikh, '2026-02-01'); A.equal(s[1].nama, 'MUHAMMAD ABU BIN CONTOH'); A.equal(o.tanda('LA', 2), false);
  A.ok(o.putus('COORDINATOR', 'LULUS', [s[0].t]).ok); A.equal(o.status('LA', 1), 'Menunggu Guru Besar'); A.ok(o.putus('PRINCIPAL', 'LULUS', [s[0].t]).ok); A.equal(o.status('LA', 1), 'Siap, boleh diambil');
  A.ok(o.putus('COORDINATOR', 'TOLAK', [s[1].t], 'no salah').ok); A.equal(o.status('LA', 2), 'Ditolak · Pemimpin Unit: no salah');
  o.H.LA[2][4] = 'A-22'; o.tanda('LA', 2, true); o.edit(); s = o.senarai(); A.equal(s.length, 2); A.deepEqual([s[1].no, s[1].status], ['A-22', 'MENUNGGU PEMIMPIN UNIT']);
  A.ok(o.admin({ action: 'batal', t: s[1].t, sebab: 'ujian' }).ok); A.equal(o.status('LA', 2), 'Dibatalkan · ujian'); o.tanda('LA', 2, true); o.edit(); A.equal(o.senarai().length, 3);
  o.tanda('LK', 1, true); o.edit(); A.deepEqual([o.senarai()[3].lid, o.senarai()[3].ic], ['L07', IC], 'kad pengenalan lama diguna semula');
  o.tanda('LA PM', 1, true); o.edit(); A.equal(o.senarai()[4].lid, 'L25');
});
test('Sheet: hantar semua tidak menghantar yang sudah dikeluarkan; no. berulang ditanda', () => {
  const o = denganSheet(); o.H.LA.push([6, 'MUHAMMAD ABU BIN CONTOH', '000000000002', '1/2/2026', 'A-1', '', false, '']); o.H.KELULUSAN[2][1] = true; o.edit();
  A.deepEqual(o.senarai().map(s => s.no), ['A-1']); A.equal(o.H.KELULUSAN[2][1], false); A.match(o.H.KELULUSAN[3][1], /1 sijil dihantar/); A.match(o.status('LA', 6), /sudah digunakan untuk ALI/); A.equal(o.status('LA', 4), 'Sudah dikeluarkan');
});
test('Sheet melalui /urus: pilih murid senama, isi kad pengenalan; baris yang berubah tidak dihantar; kegagalan Sheet tidak mengganggu', () => {
  const o = denganSheet(), h = p => o.admin({ action: 'sheetHantar', pilih: p }); A.match(o.w.post({ action: 'sheetHantar', kod: 'x' }).ralat, /Kod admin/); A.match(o.admin({ action: 'urusData' }).sheet, /x{30}/);
  const b = o.admin({ action: 'sheetData' }).baris; A.equal(b.length, 7); const siti = b[2]; A.equal(siti.calon.length, 2);
  let r = h([{ tab: 'LA', r: 4, no: siti.no, nama: siti.nama, murid: siti.calon[1] }, { tab: 'LA', r: 5, no: 'A-4', nama: "NUR A'IN BINTI UJIAN", ic: '000000000009' }, { tab: 'LA', r: 3, no: 'LAIN', nama: 'X' }]);
  A.equal(r.bil, 1); A.match(r.mesej, /1 baris perlu dilengkapkan\. 1 baris sudah berubah/); A.equal(o.senarai()[0].kelas, '6 CONTOH');
  A.equal(h([{ tab: 'LA', r: 3, no: 'A-2', nama: 'MOHD ABU BIN CONTOH', ic: 'A1234567' }]).bil, 1); A.equal(o.H.LA[2][2], '', 'kad pengenalan tidak ditulis ke Sheet');
  delete o.S.helai['x'.repeat(30)]; o.S.senyap = true; A.ok(o.jana([ALI]).ok); A.ok(o.putus('COORDINATOR', 'LULUS', o.data('COORDINATOR').menunggu.map(s => s.t)).ok);
  o.S.helai.utama.TETAPAN = [['PERKARA', 'NILAI']]; A.match(o.admin({ action: 'sheetData' }).ralat, /belum disambung/); A.equal(o.admin({ action: 'urusData' }).sheet, '');
});
// ---------- Kemas kini kod ----------
const SHA = 'a'.repeat(40), VERSI = Number(/^const VERSI = (\d+);/m.exec(KOD)[1]), ganti = (n, k) => (k || KOD).replace(/^const VERSI = \d+;/m, `const VERSI = ${n};`);
/** Projek dengan GitHub tiruan. Dijalankan dalam konteks global sendiri kerana kod tersimpan dimuat melalui new Function. */
function projek(kod, props) {
  const g = GasTiruan.cipta({ senyap: true, props: Object.assign({ ADMIN_ID: 'utama', MASTER_ID: 'master', FOLDER: 'f', KOD_ADMIN: ADMIN, GOD_MASTER: GOD }, props), helai: { utama: {}, master: { 'SEMUA MURID': JSON.parse(JSON.stringify(MURID)) } } });
  const S = g.keadaan, P = { kod, url: [], S }, bait = b => Array.from(b, x => x > 127 ? x - 256 : x), U = g.servis.Utilities;
  g.servis.Utilities = Object.assign({}, U, { newBlob: d => ({ d, getBytes: () => d, getDataAsString: () => String(d) }), gzip: b => ({ getBytes: () => bait(zlib.gzipSync(b.d)) }), ungzip: b => ({ getDataAsString: () => zlib.gunzipSync(Buffer.from(b.d)).toString('utf8') }),
    base64Encode: b => Buffer.from(b.map(x => x & 255)).toString('base64'), base64Decode: t => bait(Buffer.from(t, 'base64')) });
  g.ambil = u => {
    P.url.push(u); const jawab = (k, t) => ({ getResponseCode: () => k, getContentText: () => t });
    if (u.startsWith('https://github.com/')) return jawab(200, `001e# service=git-upload-pack\n0000${'b'.repeat(40)} refs/heads/lain\n003d${SHA} refs/heads/main\n`);
    A.equal(u, `https://raw.githubusercontent.com/akmalhakim-96/pengakap-sekolah-tinta/${SHA}/sijil/apps-script/Kod.gs`); return P.kod ? jawab(200, P.kod) : jawab(404, '');
  };
  const segar = () => { const c = vm.createContext(Object.assign({}, g.servis)); vm.runInContext(KOD, c); return c; };
  P.jalan = () => { segar().menuKemasKini(); return S.log; };
  P.versi = () => JSON.parse(segar().doGet({}).teks).versi;
  P.terus = () => JSON.parse(segar().doGet({ parameter: { action: 'kemasKini' } }).teks);
  P.post = b => JSON.parse(segar().doPost({ postData: { contents: JSON.stringify(b) } }).teks);
  return P;
}
test('kemas kini kod: kod baharu disimpan dan terus digunakan oleh web, tanpa Apps Script API', () => {
  const x = projek(ganti(VERSI + 1)); A.equal(x.versi(), VERSI);
  A.match(x.jalan(), new RegExp(`dikemas kini kepada versi ${VERSI + 1}`)); A.equal(x.versi(), VERSI + 1); A.equal(x.post({ action: 'urusData', kod: ADMIN }).versi, VERSI + 1); A.match(x.post({ action: 'urusData', kod: 'x' }).ralat, /Kod admin/);
  A.ok(Object.values(x.S.props).every(v => String(v).length < 9000)); A.ok(!x.url.some(u => /googleapis/.test(u)));
  A.match(x.jalan(), /sudah terkini/); x.S.cache = {}; A.equal(x.versi(), VERSI + 1, 'tanpa cache');
  x.kod = ganti(VERSI + 2); x.jalan(); A.equal(x.versi(), VERSI + 2); A.equal(JSON.parse(x.S.props.KOD_ISI).slot, 'B');
});
test('kemas kini kod: gagal atau tidak sesuai → tiada perubahan', () => {
  const n = ganti(VERSI + 1);
  [[KOD, /sudah terkini/], [ganti(VERSI - 1), /sudah terkini/], ['', /tidak dapat dicapai \(404\)/], [n.slice(0, 25000), /tidak lengkap/], [n + '\nfunction (', /gagal ujian/], [n.replace('function ujiKod_() {', 'function ujiKod_() { return false;'), /gagal ujian/],
    [n.replace(/^const ASAS_MIN = \d+;/m, `const ASAS_MIN = ${VERSI + 1};`), /perlu ditampal/], [n, /Belum ditetapkan: FOLDER/, { FOLDER: '' }]].forEach(([k, re, p]) => { const x = projek(k, p); A.match(x.jalan(), re); A.equal(x.S.props.KOD_ISI, undefined); A.equal(x.versi(), VERSI); });
});
test('kemas kini kod: kod tersimpan rosak → kod asas digunakan dan boleh dibaiki', () => {
  const x = projek(ganti(VERSI + 1)); x.jalan(); x.S.cache = {}; x.S.props.KOD_ISI_A0 = 'rosak'; A.equal(x.versi(), VERSI);
  x.kod = ganti(VERSI + 2); A.match(x.jalan(), /dikemas kini/); A.equal(x.versi(), VERSI + 2);
});
test('kemas kini terus melalui /exec: oleh kod asas atau kod tersimpan, sekali seminit', () => {
  const x = projek(ganti(VERSI + 1)); A.match(x.terus().mesej, /dikemas kini/); A.equal(x.versi(), VERSI + 1); A.match(x.terus().ralat, /seminit/);
  x.S.cache = {}; x.kod = ganti(VERSI + 2); A.match(x.terus().mesej, /dikemas kini/); A.equal(x.versi(), VERSI + 2, 'kod tersimpan mengemas kini dirinya');
  x.S.cache = {}; x.kod = ganti(VERSI + 3).replace(/^const ASAS_MIN = \d+;/m, `const ASAS_MIN = ${VERSI + 1};`); A.match(x.terus().ralat, /perlu ditampal/); A.equal(x.versi(), VERSI + 2);
});
test('setiap fungsi dalam PINTU menyerahkan kerja kepada kod terkini', () => {
  const p = /const PINTU = \[(.*)\]/.exec(KOD)[1].match(/\w+/g); p.forEach(f => A.match(KOD, new RegExp(`function ${f}\\(e?\\) \\{\\n  const baharu = pintu_\\('${f}'\\); if \\(baharu\\) return baharu\\(e?\\);`), f));
});
test('God Master menukar kod admin dan God Master sendiri; nilai tidak ditulis dalam emel atau log', () => {
  const o = sistem(), t = (jenis, baru, god) => o.w.post({ action: 'tukarRahsia', jenis, baru, godMaster: god === undefined ? GOD : god });
  A.match(t('KOD_ADMIN', 'kod-baharu-1', 'salah').ralat, /God Master salah/); A.match(t('KOD_ADMIN', 'kod-baharu-1', ADMIN).ralat, /salah/, 'kod admin tidak cukup');
  A.match(t('KOD_ADMIN', 'pendek').ralat, /8 aksara/); A.match(t('KOD_ADMIN', GOD).ralat, /berlainan/); A.match(t('ADMIN_ID', 'sesuatu-lain').ralat, /tidak sah/); A.equal(o.S.props.KOD_ADMIN, ADMIN);
  A.ok(t('KOD_ADMIN', ' kod-baharu-1 ').ok); A.match(o.admin({ action: 'urusData' }).ralat, /Kod admin/); A.ok(o.w.post({ action: 'urusData', kod: 'kod-baharu-1' }).ok);
  A.ok(t('GOD_MASTER', 'god-baharu-1').ok); A.match(t('KOD_ADMIN', 'kod-lain-123').ralat, /salah/); A.ok(t('KOD_ADMIN', 'kod-lain-123', 'god-baharu-1').ok);
  A.equal(o.S.emel.length, 3); A.match(o.S.emel[0].subject, /ditukar/); A.match(o.S.emel[0].body, /sijil\/urus/); A.ok(!/kod-baharu|god-baharu|kod-lain/.test(JSON.stringify([o.S.emel, o.S.helai.utama.LOG])));
  for (let i = 0; i < 15; i++) t('KOD_ADMIN', 'x', 'teka' + i); A.match(t('KOD_ADMIN', 'kod-lain-999', 'god-baharu-1').ralat, /Terlalu banyak/);
});
test('kad pengenalan: wajib, 12 digit atau pasport; PDF hanya dengan no. yang betul; tidak bocor kepada awam', () => {
  const o = sedia(), j = ic => o.jana([Object.assign({}, ALI, { ic })]);
  ['', '12345', '00000000001', 'ABCDEFG', '=1+1'].forEach(x => A.equal(j(x).salah[0].jenis, 'ic', x)); A.ok(j('000000-00-0001').ok); A.equal(o.senarai()[0].ic, IC);
  A.ok(o.jana([{ nama: 'MUHAMMAD ABU BIN CONTOH', kelas: '2 CONTOH', no: 'P2', ic: 'a1234567' }]).ok, 'pasport');
  o.siapkan(); const t = o.senarai()[0].t, buka = ic => o.w.post({ action: 'pdf', s: t, ic }); o.admin({ action: 'sijilFail', t, pdf: PDF });
  A.match(buka('').ralat, /tidak sepadan/); A.match(buka('000000000002').ralat, /tidak sepadan/); A.equal(buka('000000 00 0001').pdf, PDF); A.equal(o.w.get({ action: 'pdf', s: t }).pdf, undefined);
  A.ok(!JSON.stringify([o.w.get({ action: 'cari', q: 'ali' }), o.w.get({ action: 'sijil', s: t })]).includes(IC));
  for (let i = 0; i < 15; i++) buka('teka' + i); A.match(buka(IC).ralat, /Terlalu banyak/);
});
test('sijil luar: terus dalam rekod murid tanpa kelulusan; dilindungi kad pengenalan; boleh dibatalkan', () => {
  const o = sistem(), n = x => o.admin(Object.assign({ action: 'muatNaik', lencana: 'L21', nama: 'ali bin rekaan', kelas: '2 contoh', ic: '000000-00-0001', no: '', tarikh: '2026-05-01', pdf: PDF }, x));
  A.match(o.w.post({ action: 'muatNaik', kod: 'salah' }).ralat, /Kod admin/); A.match(n({ lencana: 'L01' }).ralat, /Pilih lencana/); A.match(n({ pdf: 'PHN2' }).ralat, /tidak sah/); A.equal(n({ ic: '1' }).salah[0].jenis, 'ic'); A.equal(n({ nama: 'ORANG LUAR' }).salah[0].jenis, 'nama'); A.equal(Object.values(o.S.fail).filter(f => /pdf$/.test(f.nama)).length, 0);
  const t = n().t; A.equal(n().salah[0].jenis, 'ulang'); A.ok(n({ lencana: 'L24', no: 'R/1' }).ok);
  const a = o.w.get({ action: 'cari', q: 'ali' }).murid[0]; A.deepEqual(a.sijil.map(s => [s.lencana, s.sedia]).sort(), [['Lencana Keris Gangsa', true], ['Rambu Pengakap', true]]);
  const v = o.w.get({ action: 'sijil', s: t }); A.equal(v.sah, true); A.equal(v.luar, true); A.match(o.w.post({ action: 'pdf', s: t, ic: 'x' }).ralat, /tidak sepadan/); A.equal(o.w.post({ action: 'pdf', s: t, ic: IC }).pdf, PDF);
  o.template(); A.match(o.jana([ALI], 'L21').ralat, /Muat naik sijil/); A.ok(o.admin({ action: 'batal', t, godMaster: GOD }).ok); A.equal(o.w.get({ action: 'sijil', s: t }).sebab, 'batal');
});
