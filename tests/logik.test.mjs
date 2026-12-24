import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as L from '../assets/js/logik.js';
import { gabung } from '../assets/js/data.js';
const benih = JSON.parse(readFileSync(new URL('../data/kandungan.json', import.meta.url)));
const info = JSON.parse(readFileSync(new URL('../data/info.json', import.meta.url)));

test('format tarikh penuh, julat dan tahun sahaja', () => {
  assert.equal(L.formatTarikh('2027-04-02'), '2 April 2027');
  assert.equal(L.formatTarikh('2022-11-11', '2022-11-13'), '11 – 13 November 2022');
  assert.equal(L.formatTarikh('2022-07-22', '2022-08-14'), '22 Julai – 14 Ogos 2022');
  assert.equal(L.formatTarikh('2024'), '2024');
  assert.equal(L.formatTarikh(''), '');
});
test('hari ini ikut waktu Malaysia', () => assert.equal(L.hariIni(new Date('2027-04-01T17:00:00Z')), '2027-04-02'));
test('hebahan tamat tempoh hilang, hari terakhir masih keluar', () => {
  const h = [{ tajuk: 'A', mula: '2027-01-01', tamat: '2027-02-01' }, { tajuk: 'B', mula: '', tamat: '' }, { tajuk: '', mula: '' }, { tajuk: 'C', mula: '2028-01-01' }];
  assert.deepEqual(L.hebahanAktif(h, '2027-02-01').map(x => x.tajuk), ['A', 'B']);
  assert.deepEqual(L.hebahanAktif(h, '2027-02-02').map(x => x.tajuk), ['B']);
});
test('takwim 2027: 12 perjumpaan, unit di tempat sama digabung', () => {
  const k = L.kumpulTakwim(benih.takwim);
  assert.equal(k.length, 12);
  assert.deepEqual(k[0].lokasi, [{ tempat: 'Foyer Level 4', unit: ['Pengakap Kanak-Kanak'] }, { tempat: 'Foyer Level 1', unit: ['Pengakap Muda', 'Pengakap Remaja'] }]);
  assert.equal(L.seterusnya(k, '2026-12-24').tarikh, '2027-04-02');
  assert.equal(L.seterusnya(k, '2027-04-03').tarikh, '2027-04-09');
  assert.equal(L.seterusnya(k, '2027-07-24'), null);
  assert.equal(L.kumpulTakwim(benih.takwim, 'Pengakap Remaja')[4].lokasi[0].tempat, 'Maker Cafe');
});
test('semua perjumpaan 2027 jatuh pada hari Jumaat', () => { for (const t of benih.takwim) assert.equal(L.namaHari(t.tarikh), 'Jumaat', t.tarikh); });
test('syarat lencana: tajuk, nombor dan pecahan', () => {
  assert.deepEqual(L.huraiSyarat('# A\n1. Satu\n- a\n\nDua'), [{ tajuk: 'A', item: [{ teks: 'Satu', sub: ['a'] }, { teks: 'Dua', sub: [] }] }]);
  assert.deepEqual(L.huraiSyarat(''), []);
  assert.equal(L.huraiSyarat('10 jenis lencana')[0].item[0].teks, '10 jenis lencana');
});
test('pautan berbahaya ditolak', () => {
  assert.equal(L.urlSelamat('javascript:alert(1)'), '');
  assert.equal(L.urlSelamat('https://a.my/"onclick='), '');
  assert.equal(L.urlSelamat('takwim.html#x'), 'takwim.html#x');
  assert.equal(L.urlSelamat('https://youtu.be/abc'), 'https://youtu.be/abc');
});
test('data Sheet ganti benih; bahagian yang tiada kekal', () => {
  const g = gabung(benih, { ok: true, hebahan: [], takwim: null });
  assert.equal(g.hebahan.length, 0); assert.equal(g.takwim.length, 36);
  assert.equal(gabung(benih, { ok: false, hebahan: [] }).hebahan.length, benih.hebahan.length);
  assert.equal(gabung(benih, { ok: true, program: [{ tarikh: '2027-06-05', aktiviti: 'Kem' }] }).takwim.length, 37);
  assert.equal(gabung(benih, null).aktiviti.length, 23);
});
test('data benih lengkap: gambar lencana wujud, id unik', () => {
  for (const l of benih.lencana) assert.ok(existsSync(new URL(`../assets/img/lencana/${l.kod}.webp`, import.meta.url)), l.kod);
  assert.equal(new Set(benih.aktiviti.map(a => a.id)).size, 23);
  assert.equal(info.undang.length, 10);
});
