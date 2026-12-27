import test from 'node:test'; import assert from 'node:assert/strict'; import { mula } from './admin-tiruan.mjs'; import { bacaKp } from '../assets/js/logik.js';
const D = { NAMA: 'Murid Contoh', 'NOMBOR KAD PENGENALAN': '170305101235', AHLI: 'PENGAKAP KANAK-KANAK', KEAHLIAN: 'AHLI LAMA', PANGKAT: 'KETUA SEKAWAN', 'TARIKH LAHIR': '05/03/2017', JANTINA: 'LELAKI', KETURUNAN: 'Melayu', AGAMA: 'Islam', 'NAMA PENJAGA': 'Penjaga Contoh', EMEL: 'a@contoh.test', ALAMAT: '=IMPORTXML("x")', POSKOD: '40150', BANDAR: 'Shah Alam', NEGERI: 'Selangor' };
const TTD = Buffer.from([137, 80, 78, 71, 1]).toString('base64');
const hantar = (g, d = {}, b = {}) => g.post({ kod: undefined, action: 'daftar', id: 'a'.repeat(20), ttd: TTD, data: { ...D, ...d }, ...b });
const baru = () => mula({ L: {} }, { SHEET_ID: 'L', KOD_ADMIN: 'BETUL' });
const lajur = (g, n, l) => { const v = g.S.BARU['PENDAFTARAN 2027'].v; return v[n][v[0].indexOf(l)]; };
test('borang disimpan dalam Sheet berasingan, dikemaskan, tanpa kod admin', () => {
  const g = baru(); assert.equal(hantar(g).rujukan, 'P2027-001'); assert.equal(g.prop.DAFTAR_ID, 'BARU'); assert.deepEqual(Object.keys(g.S.L), []);
  assert.equal(lajur(g, 1, 'NAMA'), 'MURID CONTOH'); assert.equal(lajur(g, 1, 'NOMBOR KAD PENGENALAN'), '170305-10-1235'); assert.equal(lajur(g, 1, 'PANGKAT'), 'KETUA SEKAWAN'); assert.match(lajur(g, 1, 'TANDATANGAN'), /^https:\/\/drive\.google\.com\/file\/d\/G+/); assert.equal(g.drive[0], 'P2027-001.png'); assert.equal(lajur(g, 1, 'STATUS'), 'BARU');
  assert.ok(!lajur(g, 1, 'ALAMAT').startsWith('='));
  assert.deepEqual(g.post({ action: 'masuk' }).daftar, { bilangan: 1, url: 'https://docs.google.com/spreadsheets/d/BARU/edit' }); assert.equal(g.post({ action: 'masuk', kod: 'x' }).ok, false);
});
test('hantar semula tidak bertindih; murid sama ditanda dalam Sheet sahaja', () => {
  const g = baru(); hantar(g); assert.equal(hantar(g).rujukan, 'P2027-001'); assert.equal(g.S.BARU['PENDAFTARAN 2027'].v.length, 2); assert.equal(g.drive.length, 1);
  assert.deepEqual(hantar(g, {}, { id: 'b'.repeat(20) }), { ok: true, rujukan: 'P2027-002' }); assert.match(lajur(g, 2, 'STATUS'), /DUA KALI/);
});
test('data tidak lengkap atau tidak sah ditolak dan tiada Sheet dicipta', () => {
  const g = baru(), r = (d, b) => hantar(g, d, b).ralat;
  assert.match(r({ NAMA: ' ' }), /Lengkapkan: nama/); assert.match(r({ 'NOMBOR KAD PENGENALAN': '17030510123' }), /12 nombor/); assert.match(r({ EMEL: 'x' }), /Emel/); assert.match(r({ PANGKAT: 'RAJA' }), /pangkat tidak sah/); assert.match(r({ POSKOD: '4015' }), /Poskod/); assert.match(r({ AHLI: 'LAIN' }), /ahli tidak sah/); assert.match(r({ 'TARIKH LAHIR': 'semalam' }), /lahir/); assert.match(r({ ALAMAT: 'x'.repeat(301) }), /panjang/); for (const ttd of ['', 'PHN2Zz4=', undefined]) assert.match(r({}, { ttd }), /Tandatangan/); assert.match(r({}, { ttd: Buffer.concat([Buffer.from([137, 80, 78, 71]), Buffer.alloc(201 * 1024)]).toString('base64') }), /terlalu besar/); assert.match(r({}, { id: '' }), /tidak sah/);
  assert.equal(hantar(g, {}, { laman: 'http://spam' }).ok, true); assert.equal(g.S.BARU, undefined); assert.equal(g.drive.length, 0);
  assert.equal(hantar(g, { 'NOMBOR KAD PENGENALAN': 'A1234567' }).ok, true);
});
test('bacaKp: tarikh lahir dan jantina', () => {
  assert.deepEqual(bacaKp('170305-10-1235', '2026-12-26'), { lahir: '2017-03-05', jantina: 'LELAKI' }); assert.deepEqual(bacaKp('990305101234', '2026-12-26'), { lahir: '1999-03-05', jantina: 'PEREMPUAN' }); assert.equal(bacaKp('171305101235'), null); assert.equal(bacaKp('A123'), null);
});
