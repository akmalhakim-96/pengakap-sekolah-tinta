import test from 'node:test'; import assert from 'node:assert/strict'; import { mula } from './admin-tiruan.mjs'; import { bacaKp } from '../assets/js/logik.js';
const D = { NAMA: 'Murid Contoh', 'NOMBOR KAD PENGENALAN': '170305101235', AHLI: 'PENGAKAP KANAK-KANAK', KEAHLIAN: 'AHLI LAMA', PANGKAT: 'KETUA SEKAWAN', 'TARIKH LAHIR': '05/03/2017', JANTINA: 'LELAKI', KETURUNAN: '=IMPORTXML("x")', AGAMA: 'Islam', 'NAMA PENJAGA': 'Penjaga Contoh', KELAS: '3 Contoh', TELEFON: '+60 11-1234 5678', EMEL: 'a@contoh.test' };
const JPG = [255, 216, 255, 192, 0, 17, 8, 1, 144, 3, 32, 3, 1, 34, 0, 2], TTD = Buffer.from(JPG).toString('base64');
const pdf = (g, n = 2) => Buffer.from(Object.values(g.fail)[n - 1].map(x => x & 255)).toString('latin1');
const hantar = (g, d = {}, b = {}) => g.post({ kod: undefined, action: 'daftar', id: 'a'.repeat(20), ttd: TTD, data: { ...D, ...d }, ...b });
const baru = () => mula({ L: {} }, { SHEET_ID: 'L', KOD_ADMIN: 'BETUL' });
const lajur = (g, n, l) => { const v = g.S.BARU['PENDAFTARAN 2027'].v; return v[n][v[0].indexOf(l)]; };
test('borang disimpan dalam Sheet berasingan, dikemaskan, tanpa kod admin', () => {
  const g = baru(); assert.equal(hantar(g).rujukan, 'P2027-001'); assert.equal(g.prop.DAFTAR_ID, 'BARU'); assert.deepEqual(Object.keys(g.S.L), []);
  assert.equal(lajur(g, 1, 'NAMA'), 'MURID CONTOH'); assert.equal(lajur(g, 1, 'NOMBOR KAD PENGENALAN'), '170305-10-1235'); assert.equal(lajur(g, 1, 'PANGKAT'), 'KETUA SEKAWAN'); assert.equal(lajur(g, 1, 'TELEFON'), '01112345678'); assert.equal(lajur(g, 1, 'KELAS'), '3 CONTOH'); assert.match(lajur(g, 1, 'TANDATANGAN'), /^https:\/\/drive\.google\.com\/file\/d\/G+/); assert.deepEqual(g.drive, ['P2027-001.jpg', 'P2027-001 MURID CONTOH.pdf']); assert.match(lajur(g, 1, 'BORANG PDF'), /^https:/); assert.equal(lajur(g, 1, 'STATUS'), 'BARU');
  assert.ok(!lajur(g, 1, 'KETURUNAN').startsWith('='));
  assert.deepEqual(g.post({ action: 'masuk' }).daftar, { bilangan: 1, url: 'https://docs.google.com/spreadsheets/d/BARU/edit', folder: 'https://drive.google.com/drive/folders/F' }); assert.equal(g.post({ action: 'masuk', kod: 'x' }).ok, false);
});
test('hantar semula tidak bertindih; murid sama ditanda dalam Sheet sahaja', () => {
  const g = baru(); hantar(g); assert.equal(hantar(g).rujukan, 'P2027-001'); assert.equal(g.S.BARU['PENDAFTARAN 2027'].v.length, 2); assert.equal(g.drive.length, 2);
  assert.deepEqual(hantar(g, {}, { id: 'b'.repeat(20) }), { ok: true, rujukan: 'P2027-002' }); assert.match(lajur(g, 2, 'STATUS'), /DUA KALI/);
});
test('data tidak lengkap atau tidak sah ditolak dan tiada Sheet dicipta', () => {
  const g = baru(), r = (d, b) => hantar(g, d, b).ralat;
  assert.match(r({ NAMA: ' ' }), /Lengkapkan: nama/); assert.match(r({ 'NOMBOR KAD PENGENALAN': '17030510123' }), /12 nombor/); assert.match(r({ EMEL: 'x' }), /Emel/); assert.match(r({ TELEFON: '123' }), /telefon tidak sah/); assert.match(r({ KELAS: '' }), /kelas/); assert.match(r({ PANGKAT: 'RAJA' }), /pangkat tidak sah/);  assert.match(r({ AHLI: 'LAIN' }), /ahli tidak sah/); assert.match(r({ 'TARIKH LAHIR': 'semalam' }), /lahir/); assert.match(r({ AGAMA: 'x'.repeat(121) }), /panjang/); for (const ttd of ['', 'PHN2Zz4=', undefined]) assert.match(r({}, { ttd }), /Tandatangan/); assert.match(r({}, { ttd: Buffer.concat([Buffer.from(JPG), Buffer.alloc(201 * 1024)]).toString('base64') }), /terlalu besar/); assert.match(r({}, { id: '' }), /tidak sah/);
  assert.equal(hantar(g, {}, { laman: 'http://spam' }).ok, true); assert.equal(g.S.BARU, undefined); assert.equal(g.drive.length, 0);
  assert.equal(hantar(g, { 'NOMBOR KAD PENGENALAN': 'A1234567' }).ok, true);
});
test('bacaKp: tarikh lahir dan jantina', () => {
  assert.deepEqual(bacaKp('170305-10-1235', '2026-12-26'), { lahir: '2017-03-05', jantina: 'LELAKI' }); assert.deepEqual(bacaKp('990305101234', '2026-12-26'), { lahir: '1999-03-05', jantina: 'PEREMPUAN' }); assert.equal(bacaKp('171305101235'), null); assert.equal(bacaKp('A123'), null);
});
test('PDF borang rasmi: jadual xref menunjuk ke objek baharu; huruf khas selamat', () => {
  const g = baru(); hantar(g, { NAMA: 'A (B) \\ C' }); const t = pdf(g), x = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(t)[1]); assert.equal(t.slice(x, x + 4), 'xref');
  const o = [...t.slice(x).matchAll(/(\d+) 1\n(\d{10}) 00000 n /g)]; assert.equal(o.length, 2); for (const [, n, p] of o) assert.ok(t.slice(Number(p)).startsWith(n + ' 0 obj'));
  const isi = /<< \/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/.exec(t.slice(Number(o[0][2]))); assert.equal(Number(isi[1]), isi[2].length); assert.ok(isi[2].includes('(\\()')); assert.ok(isi[2].includes('(\\\\)'));
});
test('PDF gagal: pendaftaran tetap diterima, dan PDF dijana pada larian harian', () => {
  const g = baru(); g.prop.TALIAN = 'putus'; assert.equal(hantar(g).rujukan, 'P2027-001'); assert.equal(g.drive.length, 1); assert.ok(!lajur(g, 1, 'BORANG PDF'));
  g.prop.TALIAN = ''; g.c.segerakHarian(); g.c.segerakHarian(); assert.equal(g.drive.length, 2); assert.match(lajur(g, 1, 'BORANG PDF'), /^https:/);
});
test('teks panjang dirapatkan tanpa huruf hilang', () => {
  const g = baru(), t = 'NO 12A BLOK B PANGSAPURI SERI CONTOH JALAN CONTOH SATU PERDANA 3/14B TAMAN CONTOH INDAH SEKSYEN U13 FASA 2 LORONG KIRI', kira = x => (g.c.tulisPetak_([110, 592, 30, 576, 561], x).match(/ Tj/g) || []).length;
  assert.equal(kira(t), t.replace(/ /g, '').length); assert.equal(kira('X'.repeat(95)), 95); assert.equal(kira('panjang.sekali.alamat.emel@sekolah.contoh.edu.my'), 'panjang.sekali.alamat.emel@sekolah.contoh.edu.my'.length);
});
test('borang ditutup: tiada rekod diterima', () => { const g = mula({ L: {} }, { SHEET_ID: 'L', KOD_ADMIN: 'BETUL', TUTUP: true }); assert.match(hantar(g).ralat, /belum dibuka/); assert.equal(g.S.BARU, undefined); });
