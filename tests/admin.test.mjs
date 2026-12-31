import test from 'node:test'; import assert from 'node:assert/strict'; import { mula } from './admin-tiruan.mjs'; import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { gzipSync, gunzipSync } from 'node:zlib';
const K = ['MINGGU', 'TARIKH', 'KATEGORI', 'NAMA UNIT KOKURIKULUM', 'TEMPAT', 'CATATAN'];
const baru = (p = {}) => mula({ L: { HEBAHAN: [['TAJUK', 'KETERANGAN', 'TARIKH MULA', 'TARIKH TAMAT', 'PAUTAN'], ['Lama', 'x', '', '', '']], TAKWIM: [['TARIKH', 'UNIT', 'TEMPAT', 'AKTIVITI', 'MASA', 'CATATAN', 'TARIKH AKHIR'], ['02/04/2027', 'Pengakap Muda', 'Hall', 'Perjumpaan', '', '', ''], ['05/06/2027', '', 'Hulu Langat', 'Kem', '', '', '']] }, K: { APRIL: [K, ['1', '2-Apr-2027', 'U', 'PENGAKAP MUDA', 'MAKER LAB', ''], ['1', '2-Apr-2027', 'U', 'BSMM', 'HALL', ''], ['2', '9-Apr-2027', 'U', 'PENGAKAP KANAK - KANAK', 'HALL', '']] } }, { SHEET_ID: 'L', KOD_ADMIN: 'BETUL', KOKO_ID: 'K', FOLDER: 'F', ...p });
test('kod salah ditolak dan disekat selepas 20 kali', () => {
  const g = baru(); assert.match(g.post({ action: 'masuk', kod: 'X' }).ralat, /tidak sah/); assert.equal(g.post({ action: 'masuk', kod: 'betul' }).ok, true);
  for (let i = 0; i < 20; i++) g.post({ action: 'masuk', kod: '' }); assert.match(g.post({ action: 'masuk' }).ralat, /Terlalu banyak/);
  assert.equal(mula({}, {}).post({ action: 'masuk', kod: '' }).ok, false); assert.match(baru().post('bukan json').ralat, /tidak sah/); assert.match(baru().post({ action: 'constructor' }).ralat, /tidak dikenali/);
});
test('tambah, ubah, padam; rekod yang sudah berubah ditolak', () => {
  const g = baru(), r = g.post({ action: 'simpan', tab: 'HEBAHAN', data: { TAJUK: 'Baharu', KETERANGAN: '=A1' } });
  assert.equal(r.rekod.baris, 3); assert.equal(g.S.L.HEBAHAN.v[2][1], '=A1');
  const l = g.post({ action: 'senarai', tab: 'HEBAHAN' }).senarai; assert.equal(l.length, 2);
  assert.equal(g.post({ action: 'simpan', tab: 'HEBAHAN', baris: 2, cap: l[0].cap, data: { TAJUK: 'Diubah' } }).rekod.data.KETERANGAN, 'x');
  assert.match(g.post({ action: 'padam', tab: 'HEBAHAN', baris: 2, cap: l[0].cap }).ralat, /diubah oleh orang lain/);
  assert.equal(g.post({ action: 'padam', tab: 'HEBAHAN', baris: 3, cap: l[1].cap }).ok, true); assert.equal(g.post({ action: 'senarai', tab: 'HEBAHAN' }).senarai.length, 1);
  assert.match(g.post({ action: 'simpan', tab: 'HEBAHAN', data: {} }).ralat, /Lengkapkan: tajuk/);
});
test('aktiviti dapat kod unik; tab yang tiada dicipta', () => { const g = baru(), s = () => g.post({ action: 'simpan', tab: 'AKTIVITI', data: { TAJUK: 'Kem Ujian', TARIKH: '01/02/2027' } }).rekod.data.KOD; assert.equal(s(), 'kem-ujian-2027'); assert.equal(s(), 'kem-ujian-2027-2'); });
test('gambar: JPEG sahaja', () => { const g = baru(); assert.equal(g.post({ action: 'gambar', nama: 'a/b', isi: Buffer.from([255, 216, 255, 1]).toString('base64') }).id.length, 30); assert.equal(g.drive[0], 'a b.jpg'); assert.match(g.post({ action: 'gambar', isi: Buffer.from('<svg>').toString('base64') }).ralat, /bukan gambar/); });
test('takwim koko: ganti perjumpaan, program admin kekal, selamat diulang', () => {
  const g = baru(); for (let i = 0; i < 2; i++) assert.equal(g.post({ action: 'takwimKoko' }).tarikh, 2);
  const l = g.post({ action: 'senarai', tab: 'TAKWIM' }).senarai; assert.deepEqual(l.map(x => [x.data.TARIKH, x.data.UNIT, x.data.TEMPAT, x.data.SUMBER]), [['02/04/2027', 'Pengakap Muda', 'Maker Lab', 'KOKO'], ['09/04/2027', 'Pengakap Kanak-Kanak', 'Hall', 'KOKO'], ['05/06/2027', '', 'Hulu Langat', '']]);
  assert.match(g.post({ action: 'padam', tab: 'TAKWIM', baris: l[0].baris, cap: l[0].cap }).ralat, /takwim koko/);
  assert.equal(baru({ KOKO_ID: 'TIADA' }).post({ action: 'takwimKoko' }).ok, false);
});
test('pasang: kod dihantar sekali ke emel', () => { const g = baru({ KOD_ADMIN: '' }); g.c.pasang(); g.c.pasang(); assert.equal(g.emel.length, 1); assert.match(g.prop.KOD_ADMIN, /^[A-Z2-9]{10}$/); assert.ok(g.emel[0].body.includes(g.prop.KOD_ADMIN)); });
test('kemas kini kod: versi baharu disimpan dan digunakan; kod rosak diabaikan', () => {
  const kod = readFileSync(new URL('../admin-script/Kod.gs', import.meta.url), 'utf8'), v = Number(/^const VERSI = (\d+);/m.exec(kod)[1]), ganti = n => kod.replace(/^const VERSI = \d+;/m, `const VERSI = ${n};`);
  const g = baru(), U = g.c.Utilities, bait = b => [...b].map(x => x > 127 ? x - 256 : x), versi = () => { g.c._semula(); return JSON.parse(g.c.doGet()).versi; }; let isi = ganti(v + 1);
  U.newBlob = d => ({ d, getBytes: () => d, getDataAsString: () => String(d) }); U.gzip = b => ({ getBytes: () => bait(gzipSync(b.d)) }); U.ungzip = b => ({ getDataAsString: () => gunzipSync(Buffer.from(b.d)).toString('utf8') });
  g.c.UrlFetchApp = { fetch: u => ({ getResponseCode: () => 200, getContentText: () => u.startsWith('https://github.com/') ? `003d${'a'.repeat(40)} refs/heads/main\n` : isi }) };
  vm.runInContext('function _semula() { _kodLive = undefined; }', g.c);   // setiap permintaan sebenar bermula segar
  assert.equal(versi(), v); assert.match(g.post({ action: 'kemasKini' }).mesej, /dikemas kini/); assert.equal(versi(), v + 1);
  assert.equal(g.post({ action: 'masuk' }).ok, true); assert.match(g.post({ action: 'masuk', kod: 'x' }).ralat, /tidak sah/); assert.match(g.post({ action: 'kemasKini' }).mesej, /sudah terkini/);
  isi = ganti(v + 2) + '\nfunction ('; assert.match(g.post({ action: 'kemasKini' }).ralat, /gagal ujian/); assert.equal(versi(), v + 1);
});
test('kemas kini terus melalui GET: pasang versi baharu, sekali seminit, tanpa membuka tindakan lain', () => {
  const kod = readFileSync(new URL('../admin-script/Kod.gs', import.meta.url), 'utf8'), v = Number(/^const VERSI = (\d+);/m.exec(kod)[1]), g = baru(), U = g.c.Utilities, bait = b => [...b].map(x => x > 127 ? x - 256 : x), dapat = a => { g.c._semula(); return JSON.parse(g.c.doGet(a ? { parameter: { action: a } } : undefined)); };
  U.newBlob = d => ({ d, getBytes: () => d, getDataAsString: () => String(d) }); U.gzip = b => ({ getBytes: () => bait(gzipSync(b.d)) }); U.ungzip = b => ({ getDataAsString: () => gunzipSync(Buffer.from(b.d)).toString('utf8') });
  g.c.UrlFetchApp = { fetch: u => ({ getResponseCode: () => 200, getContentText: () => u.startsWith('https://github.com/') ? `003d${'a'.repeat(40)} refs/heads/main\n` : kod.replace(/^const VERSI = \d+;/m, `const VERSI = ${v + 1};`) }) };
  vm.runInContext('function _semula() { _kodLive = undefined; }', g.c);
  assert.equal(dapat('senarai').senarai, undefined); assert.equal(dapat().versi, v);
  assert.match(dapat('kemasKini').mesej, /dikemas kini/); assert.equal(dapat().versi, v + 1); assert.match(dapat('kemasKini').ralat, /seminit/);
});
test('tukar kod: Sir pilih sendiri; God Master wajib selepas ditetapkan dan cubaannya dihad', () => {
  const g = baru(), t = (kod, b) => g.post({ action: 'tukarKod', kod, ...b });
  assert.match(t('SALAH', { kodBaru: 'contoh-kod1', godBaru: 'Contoh-God1' }).ralat, /Kod admin tidak sah/);
  assert.match(t('BETUL', { kodBaru: 'contoh-kod1' }).ralat, /God Master/); assert.match(t('BETUL', { kodBaru: 'pendek', godBaru: 'Contoh-God1' }).ralat, /8 aksara/);
  assert.match(t('BETUL', { kodBaru: 'contoh-god1', godBaru: 'Contoh-God1' }).ralat, /berlainan/); assert.equal(g.prop.KOD_ADMIN, 'BETUL');
  assert.equal(t('BETUL', { kodBaru: 'contoh-kod1', godBaru: 'Contoh-God1' }).ok, true);
  assert.equal(g.post({ action: 'masuk', kod: 'BETUL' }).ok, false); assert.equal(g.post({ action: 'masuk', kod: 'contoh-kod1' }).god, true); assert.equal(g.post({ action: 'masuk', kod: 'CONTOH-KOD1' }).ok, true);
  assert.ok(g.emel.length === 1 && !/contoh/i.test(g.emel[0].body));
  assert.match(t('contoh-kod1', { god: 'contoh-god1', kodBaru: 'contoh-kod2' }).ralat, /salah/); assert.equal(t('contoh-kod1', { god: 'Contoh-God1', kodBaru: 'contoh-kod2' }).ok, true);
  assert.equal(t('', { god: 'Contoh-God1', kodBaru: 'contoh-kod4' }).ok, true, 'God Master sahaja'); assert.equal(g.post({ action: 'masuk', kod: 'contoh-kod2' }).ok, false); assert.equal(g.post({ action: 'senarai', tab: 'HEBAHAN', kod: 'Contoh-God1' }).ok, false);
  for (let i = 0; i < 4; i++) t('contoh-kod2', { god: 'x', kodBaru: 'contoh-kod3' });
  assert.match(t('contoh-kod2', { god: 'Contoh-God1', kodBaru: 'contoh-kod3' }).ralat, /Terlalu banyak/);
});
