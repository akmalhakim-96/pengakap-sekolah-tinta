'use strict';
const { test } = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), crypto = require('crypto');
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
  o.putus('COORDINATOR', 'TOLAK', o.data('COORDINATOR').menunggu.map(s => s.t), 'salah'); o.w.panggil('semakEmel');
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
  A.deepEqual(Object.keys(S.helai.lembaran), ['LENCANA', 'TEMPLATE', 'SIJIL', 'LOG']); A.equal(S.helai.lembaran.LENCANA.length, 33); A.match(S.log, /5 murid/);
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
// ---------- Kemas kini kod ----------
const SHA = 'a'.repeat(40), MANIFES = fs.readFileSync(path.join(__dirname, '../apps-script/appsscript.json'), 'utf8');
/** Projek Apps Script & GitHub tiruan. ubah: {kod, tolak: 'POST /versions' …, tanpaWeb, props} */
function projek(ubah) {
  ubah = ubah || {};
  const g = GasTiruan.cipta({ senyap: true, props: Object.assign({ ADMIN_ID: 'utama', MASTER_ID: 'm', FOLDER: 'f', KOD_ADMIN: ADMIN, GOD_MASTER: GOD }, ubah.props), helai: { utama: {} } });
  const P = { fail: [{ name: 'appsscript', type: 'JSON', source: JSON.stringify({ timeZone: 'Asia/Kuala_Lumpur', webapp: { access: 'ANYONE_ANONYMOUS', executeAs: 'USER_DEPLOYING' }, oauthScopes: ['skop-lama'] }) }, { name: 'Code', type: 'SERVER_JS', source: 'function doGet () {} // kod lama' }, { name: 'Lain', type: 'SERVER_JS', source: 'const X = 1;' }], versi: 3, web: [], tulis: 0, url: [] };
  const jawab = (kod, teks) => ({ getResponseCode: () => kod, getContentText: () => typeof teks === 'string' ? teks : JSON.stringify(teks) });
  g.ambil = (u, o) => {
    P.url.push(u);
    if (u.startsWith('https://github.com/')) return jawab(200, `001e# service=git-upload-pack\n0000${'b'.repeat(40)} refs/heads/lain\n003d${SHA} refs/heads/main\n`);
    if (u.startsWith('https://raw.')) { A.ok(u.includes(`/pengakap-sekolah-tinta/${SHA}/sijil/apps-script/`)); return jawab(200, u.endsWith('.json') ? MANIFES : ubah.kod === undefined ? KOD : ubah.kod); }
    const l = o.method + ' ' + u.split('/SKRIP')[1]; A.equal(o.headers.Authorization, 'Bearer token');
    if (ubah.tolak && l.startsWith(ubah.tolak)) return jawab(403, ubah.sebab || 'insufficient scope');
    const b = o.payload && JSON.parse(o.payload);
    if (l === 'get /content') return jawab(200, { files: P.fail });
    if (l === 'put /content') { P.fail = b.files; P.tulis++; return jawab(200, {}); }
    if (l === 'post /versions') return jawab(200, { versionNumber: ++P.versi });
    if (l === 'get /deployments') return jawab(200, { deployments: [{ deploymentId: 'HEAD', deploymentConfig: {}, entryPoints: [{ entryPointType: 'WEB_APP' }] }].concat(ubah.tanpaWeb ? [] : [{ deploymentId: 'D1', deploymentConfig: { versionNumber: 3 }, entryPoints: [{ entryPointType: 'WEB_APP' }] }]) });
    if (l.startsWith('put /deployments/')) { P.web.push([l.split('/').pop(), b.deploymentConfig.versionNumber]); return jawab(200, {}); }
    throw new Error('URL tidak dijangka: ' + l);
  };
  const w = GasTiruan.muat(KOD, g, ['menuKemasKini']);
  return { P, S: g.keadaan, jalan: () => { w.panggil('menuKemasKini'); return g.keadaan.log; } };
}
test('kemas kini kod: kod & versi baharu, deployment sama, manifes dicantum, fail lain kekal', () => {
  const x = projek(); A.match(x.jalan(), /^Kod dikemas kini \(aaaaaaa, versi 4\).*URL tidak berubah/);
  A.deepEqual(x.P.web, [['D1', 4]]); A.equal(x.P.fail[1].name, 'Code'); A.equal(x.P.fail[1].source, KOD); A.equal(x.P.fail[2].source, 'const X = 1;');
  const m = JSON.parse(x.P.fail[0].source); A.equal(m.webapp.access, 'ANYONE_ANONYMOUS'); A.ok(m.oauthScopes.includes('skop-lama') && m.oauthScopes.includes('https://www.googleapis.com/auth/script.projects')); A.equal(x.S.props.KOD_SHA, SHA);
  A.match(x.jalan(), /sudah terkini/); A.equal(x.P.tulis, 1);
});
test('kemas kini kod: kod rosak, tidak lengkap, belum pasang atau API tertutup → tiada perubahan', () => {
  [[{ kod: KOD.slice(0, 25000) }, /tidak lengkap/], [{ kod: KOD + '\nfunction (' }, /ada ralat/], [{ props: { FOLDER: '' } }, /Belum ditetapkan: FOLDER/], [{ tolak: 'get /content', sebab: 'User has not enabled the Apps Script API' }, /usersettings/], [{ tolak: 'put /content' }, /Kebenaran belum lengkap/]].forEach(([u, re]) => {
    const x = projek(u); A.match(x.jalan(), re); A.equal(x.P.tulis, 0); A.equal(x.P.web.length, 0); A.match(x.P.fail[1].source, /kod lama/);
  });
});
test('kemas kini kod: versi gagal → kod asal dipulihkan; tiada Web App → dimaklumkan', () => {
  const x = projek({ tolak: 'post /versions' }); A.match(x.jalan(), /tidak selesai/); A.equal(x.P.tulis, 2); A.match(x.P.fail[1].source, /kod lama/); A.equal(x.P.web.length, 0);
  A.match(projek({ tanpaWeb: true }).jalan(), /Web App belum ada/);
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
