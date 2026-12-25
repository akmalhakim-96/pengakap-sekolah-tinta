'use strict';
const { test } = require('node:test'), A = require('node:assert/strict');
require('../assets/js/tampal.js');
const J = (t, x) => A.deepEqual(bacaTampal(t).map(r => [r.nama, r.no]), x);
test('dua lajur biasa, baris kosong diabaikan, sifar di depan kekal', () => J('ALI BIN ABU\t00123\r\n\r\nSITI\tPKK/02\n', [['ALI BIN ABU', '00123'], ['SITI', 'PKK/02']]));
test('lajur Bil. dibuang', () => J('1\tALI\t101\n2.\tSITI\t102', [['ALI', '101'], ['SITI', '102']]));
test('baris tajuk dengan Bil. dan Kelas', () => J('Bil\tNama Murid\tKelas\tNo. Sijil\n1\tALI\t2 CONTOH\tA1\n2\tSITI\t3 CONTOH\tA2', [['ALI', 'A1'], ['SITI', 'A2']]));
test('lajur terbalik', () => J('PKK/01\tALI\nPKK/02\tSITI', [['ALI', 'PKK/01'], ['SITI', 'PKK/02']]));
test('kelas di tengah tidak dianggap no. sijil', () => J('ALI\t2 CONTOH\tA1', [['ALI', 'A1']]));
test('koma, dan nama sahaja', () => { J('ALI BIN ABU, 12', [['ALI BIN ABU', '12']]); J('ALI\nSITI', [['ALI', ''], ['SITI', '']]); J('', []); });
const P = (t, x) => A.deepEqual(bacaTampal(t).map(r => [r.nama, r.no, r.tarikh, r.butir]), x);
test('susunan Sheet no. sijil Sir, dengan dan tanpa tajuk; baris tanpa nama diabaikan', () => {
  const isi = '1\tALI BIN CONTOH\t15 JANUARI 2026\tBHA115/26-001\t/\n2\tSITI CONTOH\t5 FEBRUARI 2026\tBHA115/26-002\t/\n3\t\t\tBHA115/26-003', x = [['ALI BIN CONTOH', 'BHA115/26-001', '2026-01-15', ''], ['SITI CONTOH', 'BHA115/26-002', '2026-02-05', '']];
  P('NO\tNAMA\tTARIKH LULUS\tNO SIJIL\tKELUAR SIJIL\n' + isi, x); P(isi, x);
  P('57\tALI BIN CONTOH\t15/1/2026\tBHA115/26-057\n58\tSITI CONTOH\t15/1/2026\tBHA115/26-058', [['ALI BIN CONTOH', 'BHA115/26-057', '2026-01-15', ''], ['SITI CONTOH', 'BHA115/26-058', '2026-01-15', '']]);
});
test('kepandaian: nama lencana dibaca', () => {
  const isi = '1\tALI BIN CONTOH\t19 FEBRUARI 2026\tBHLK115/26-001\tKOLEKSI HOBI\t/\t', x = [['ALI BIN CONTOH', 'BHLK115/26-001', '2026-02-19', 'KOLEKSI HOBI']];
  P('NO\tNAMA\tTARIKH LULUS\tNO SIJIL\tLENCANA\tKELUAR SIJIL\tCATATAN\n' + isi, x); P(isi, x);
});
test('tarikh pelbagai bentuk', () => A.deepEqual(['2026-3-4', '4.3.26', '4 Mac 2026', '4 March 2026', '4 Ogos 2026', '45/13/2026', 'BHA115/26-001', ''].map(bacaTarikhTampal), ['2026-03-04', '2026-03-04', '2026-03-04', '2026-03-04', '2026-08-04', '', '', '']));
test('kad pengenalan dikenal pasti, dengan dan tanpa tajuk', () => {
  const I = (t, x) => A.deepEqual(bacaTampal(t).map(r => [r.nama, r.ic, r.no, r.tarikh]), x), x = [['ALI BIN CONTOH', '000000-00-0001', 'BHA115/26-001', '2026-01-15']];
  I('NO\tNAMA\tKAD PENGENALAN\tNO SIJIL\tTARIKH LULUS\n1\tALI BIN CONTOH\t000000-00-0001\tBHA115/26-001\t15 JANUARI 2026', x); I('Nama\tNo. IC\tNo\tTarikh\nALI BIN CONTOH\t000000-00-0001\tBHA115/26-001\t15/1/2026', x);
  I('ALI BIN CONTOH\t000000-00-0001\tBHA115/26-001\t15 JANUARI 2026', x); I('ALI\t10101140001\tA1', [['ALI', '10101140001', 'A1', '']]);
});
