import test from 'node:test';
import assert from 'node:assert/strict';
import { huraiCsv, tarikhIso, idGambar, bacaTab } from '../assets/js/sheet.js';
import { gabung } from '../assets/js/data.js';
test('CSV: koma, tanda petik dan baris baharu dalam sel', () => assert.deepEqual(huraiCsv('"A","B"\n"satu, dua","kata ""Negaraku""\nbaris dua"\r\n"",x'), [['A', 'B'], ['satu, dua', 'kata "Negaraku"\nbaris dua'], ['', 'x']]));
test('tarikh pelbagai cara ditaip', () => {
  for (const [a, b] of [['02/04/2027', '2027-04-02'], ['2-Apr-2027', '2027-04-02'], ['14-May-2027', '2027-05-14'], ['2.4.27', '2027-04-02'], ['2 Ogos 2027', '2027-08-02'], ['Jumaat, 2 April 2027', '2027-04-02'], ['2027-04-02', '2027-04-02'], ['2024', '2024'], ['31/2/2027', ''], ['akan datang', ''], ['', '']]) assert.equal(tarikhIso(a), b, a);
});
test('gambar: pautan Drive berbilang, ID, folder diabaikan', () => {
  const a = '1ZT21-0obsUL6N6zWrZ0uOeLnXbE9YGoY', b = '1b9BuJNbyFjQwXzv-dAKoY-V8P5h5TIcC';
  assert.deepEqual(idGambar(`https://drive.google.com/file/d/${a}/view?usp=sharing, https://drive.google.com/open?id=${b}&usp=drive_copy\n${a}`), [a, b]);
  assert.deepEqual(idGambar('https://drive.google.com/drive/folders/1dTZBvW8IL7n5o6-2bAcnXOtOLzRcXqPL'), []);
});
test('lajur ikut tajuk, baris kosong dibuang', () => assert.deepEqual(bacaTab('KETERANGAN,TAJUK,TARIKH TAMAT\nisi,Hai,1/3/2027\n,,', 'HEBAHAN'), [{ tajuk: 'Hai', keterangan: 'isi', mula: '', tamat: '2027-03-01', pautan: '' }]));
test('tab salah atau halaman log masuk → null, benih kekal', () => {
  assert.equal(bacaTab('TAJUK,KETERANGAN\nx,y', 'TAKWIM'), null);
  assert.equal(bacaTab('<!DOCTYPE html><html>', 'HEBAHAN'), null);
  assert.deepEqual(gabung({ takwim: [1], hebahan: [2] }, { hebahan: [] }), { takwim: [1], hebahan: [] });
});
test('aktiviti tanpa KOD dapat kod sendiri yang unik', () => assert.deepEqual(bacaTab('TARIKH,TARIKH AKHIR,TAJUK,KOD\n1/2/2027,,Kem Ujian,\n3/2/2027,,Kem Ujian,\n,,Lama,lama-1', 'AKTIVITI').map(a => a.id), ['kem-ujian-2027', 'kem-ujian-2027-2', 'lama-1']));
