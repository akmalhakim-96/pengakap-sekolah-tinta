import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const kod = readFileSync(new URL('../apps-script/Kod.gs', import.meta.url), 'utf8');
const benih = JSON.parse(readFileSync(new URL('../data/kandungan.json', import.meta.url)));
const sheet = v => ({ getDataRange: () => ({ getDisplayValues: () => v }) });
function persekitaran(buku = {}, prop = {}) {
  const simpan = {};
  const c = vm.createContext({ console: { log() {}, error() {} }, 
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k] ?? null, setProperty: (k, v) => { prop[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: k => simpan[k] ?? null, getAll: k => Object.fromEntries(k.filter(x => x in simpan).map(x => [x, simpan[x]])), putAll: o => Object.assign(simpan, o), remove: k => { delete simpan[k]; } }) },
    SpreadsheetApp: { openById: id => { if (!buku[id]) throw new Error('tiada akses'); return { getSheets: () => Object.values(buku[id]), getSheetByName: n => buku[id][n] || null }; } },
    Utilities: { formatDate: () => '2027-01-01' }, DriveApp: { getFolderById() { throw new Error('x'); } },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ setMimeType: () => t }) } });
  vm.runInContext(kod, c); return c;
}
const J = x => JSON.parse(JSON.stringify(x));
const H = ['MINGGU', 'TARIKH', 'KATEGORI KOKURIKULUM', 'NAMA UNIT KOKURIKULUM', 'TEMPAT', 'CATATAN'];
const KOKO = { APRIL: sheet([H, ['1', '2-Apr-2027', 'UNIT BERUNIFORM', 'PENGAKAP KANAK - KANAK', 'FOYER LEVEL 4', ''], ['1', '2-Apr-2027', 'UNIT BERUNIFORM', 'BSMM', 'MAKER LAB', ''], ['', '', '', '', '', ''], ['4', '23-Apr-2027', 'UNIT BERUNIFORM', 'PENGAKAP REMAJA', 'MAKER LAB', '']]), NOTA: sheet([['apa-apa']]) };

test('tarikh pelbagai cara ditaip', () => {
  const c = persekitaran();
  for (const [a, b] of [['2-Apr-2027', '2027-04-02'], ['14-May-2027', '2027-05-14'], ['04/02/2027', '2027-02-04'], ['2.4.27', '2027-04-02'], ['2 Ogos 2027', '2027-08-02'], ['Jumaat, 2 April 2027', '2027-04-02'], ['2027-04-02', '2027-04-02'], ['2024', '2024'], ['31/2/2027', ''], ['akan datang', ''], ['', '']]) assert.equal(c.tarikhIso_(a), b, a);
});
test('takwim koko: hanya unit Pengakap, nama dikemaskan', () => {
  const t = J(persekitaran({ K: KOKO }).bacaTakwimKoko_('K'));
  assert.deepEqual(t.map(x => [x.tarikh, x.unit, x.tempat]), [['2027-04-02', 'Pengakap Kanak-Kanak', 'Foyer Level 4'], ['2027-04-23', 'Pengakap Remaja', 'Maker Lab']]);
  assert.deepEqual(Object.keys(t[0]).sort(), Object.keys(benih.takwim[0]).filter(k => k !== 'minggu').sort());
});
test('doGet: hantar takwim koko dan tab PROGRAM; lajur ikut tajuk', () => {
  const P = { HEBAHAN: sheet([['KETERANGAN', 'TAJUK', 'TARIKH TAMAT'], ['isi', 'Hai', '1/3/2027'], ['', '', '']]), PROGRAM: sheet([['TARIKH', 'PROGRAM', 'TEMPAT'], ['5/6/2027', 'Kem', 'Hulu Langat']]) };
  const c = persekitaran({ P, K: KOKO }, { SHEET_ID: 'P', TAKWIM_ID: 'K' }), d = JSON.parse(c.doGet());
  assert.equal(d.ok, true); assert.deepEqual(d.hebahan, [{ tajuk: 'Hai', keterangan: 'isi', mula: '', tamat: '2027-03-01', pautan: '' }]);
  assert.equal(d.takwim.length, 2); assert.equal(d.program[0].aktiviti, 'Kem'); assert.equal(d.program[0].tarikh, '2027-06-05');
  assert.equal(c.doGet(), JSON.stringify(d), 'salinan simpanan sama');
});
test('takwim koko gagal dibaca: medan takwim tidak dihantar', () => {
  const d = JSON.parse(persekitaran({ P: {} }, { SHEET_ID: 'P', TAKWIM_ID: 'X' }).doGet());
  assert.equal(d.ok, true); assert.equal('takwim' in d, false);
});
test('Sheet tidak dapat dibuka: ok false, bukan ralat', () => assert.deepEqual(JSON.parse(persekitaran().doGet()), { ok: false }));
test('gambar laman lama: seksyen betul, tanda & dan kelipan huruf', () => {
  const h = '<section><img src="/sitesv-images-rt/logo"></section><section><p>KE</p><p>M 202</p><p>3</p><div style="background-image: url(/sitesv-images-rt/a=w1&amp;x)"></div><img class="q" src="https://sites.google.com/sitesv-images-rt/b"><img src="https://lain.com/c"></section><section>LAIN</section>';
  assert.deepEqual(J(persekitaran().gambarSeksyen_(h, 'KEM 2023')), ['https://sites.google.com/sitesv-images-rt/a=w1&x', 'https://sites.google.com/sitesv-images-rt/b']);
  assert.deepEqual(J(persekitaran().gambarSeksyen_(h, 'TIADA')), []);
});
test('setiap kod gambar lama wujud dalam data', () => {
  const ada = new Set(benih.aktiviti.map(a => a.id));
  for (const k of vm.runInContext('Object.keys(GAMBAR_LAMA)', persekitaran())) assert.ok(ada.has(k), k);
});
