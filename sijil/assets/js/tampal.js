/* Baca tampalan dari Excel / Google Sheets → [{nama, no, tarikh, butir}]. Kad pengenalan dikenal pasti sendiri (→ ic). Mengenali susunan Sheet "NO SIJIL PENGAKAP":
   NO | NAMA | TARIKH LULUS | NO SIJIL | (LENCANA) | KELUAR SIJIL, dengan atau tanpa baris tajuk. Baris tanpa nama diabaikan. */
(function (root) {
  'use strict';
  var BULAN = { JAN: 1, FEB: 2, MAC: 3, MAR: 3, APR: 4, MEI: 5, MAY: 5, JUN: 6, JUL: 7, OGO: 8, OGS: 8, AUG: 8, SEP: 9, OKT: 10, OCT: 10, NOV: 11, DIS: 12, DEC: 12 };
  function dua(n) { return ('0' + n).slice(-2); }
  /** "15 JANUARI 2026", 15/1/2026, 15-1-26, 2026-01-15 → 2026-01-15; bukan tarikh → '' */
  function bacaTarikh(s) {
    var m, h, b, t; s = String(s || '').trim().toUpperCase();
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { t = m[1]; b = +m[2]; h = +m[3]; }
    else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})$/.exec(s))) { h = +m[1]; b = +m[2]; t = m[3]; }
    else if ((m = /^(\d{1,2})[\s\-]+([A-Z]{3,})\.?[\s\-,]+(\d{4})$/.exec(s))) { h = +m[1]; b = BULAN[m[2].slice(0, 3)]; t = m[3]; }
    if (!m || !(b >= 1 && b <= 12) || !(h >= 1 && h <= 31)) return '';
    return (t.length === 2 ? '20' + t : t) + '-' + dua(b) + '-' + dua(h);
  }
  function angka(s) { return /\d/.test(s) && !bacaTarikh(s) && !kad(s) && !/^\d{1,2} [A-Z]+$/i.test(s); }   // "2 MAKER" ialah kelas
  function kad(s) { return /^\d{6}[- ]?\d{2}[- ]?\d{4}$/.test(s) || /^\d{11}$/.test(s); }   // 11 digit: Excel membuang sifar di depan
  function perkataan(s) { return /[A-Za-z]{3}/.test(s) && !/\d/.test(s); }
  function bacaTampal(teks) {
    var baris = String(teks || '').split(/\r?\n/).map(function (b) {
      var pisah = b.indexOf('\t') >= 0 ? '\t' : b.indexOf(';') >= 0 ? ';' : ',';
      return b.split(pisah).map(function (x) { return x.replace(/^\s*"|"\s*$/g, '').replace(/\s+/g, ' ').trim(); });
    }).filter(function (l) { return l.some(Boolean); }), ada = function (r) { return r.nama; };
    if (baris.length && baris[0].some(function (x) { return /^(NAMA|NAME)( (MURID|PENUH|STUDENT))?$/i.test(x); })) {
      var h = baris.shift(), cari = function (re) { return h.findIndex(function (x) { return re.test(x); }); }, iNama = cari(/^(NAMA|NAME)\b/i), iNo = cari(/^(NO|NOMBOR)\b.*(SIJIL|SIRI|CERT)/i), iTk = cari(/^(TARIKH|DATE)/i), iIc = cari(/^(NO\.? ?)?(IC|K\/?P|KAD PENGENALAN|MY ?KID|MY ?KAD|PASPORT)\b/i), iBt = cari(/^(LENCANA|KEPANDAIAN|NAMA KEPANDAIAN)/i);
      if (iNo < 0) iNo = h.findIndex(function (x, i) { return /^(NO|NOMBOR)\b/i.test(x) && i > iNama && i !== iIc; });
      return baris.map(function (l) { return { nama: l[iNama] || '', no: l[iNo] || '', tarikh: bacaTarikh(l[iTk]), butir: l[iBt] || '', ic: l[iIc] || '' }; }).filter(ada);
    }
    // Lajur Bil.: nombor berturutan di lajur pertama, dan ada no. sijil di lajur lain
    if (baris.length && baris.every(function (l, i) { return /^\d+\.?$/.test(l[0]) && parseInt(l[0], 10) === parseInt(baris[0][0], 10) + i && l.slice(1).some(function (x) { return angka(x); }); })) baris = baris.map(function (l) { return l.slice(1); });
    return baris.map(function (l) {
      var iNama = l.findIndex(perkataan), no = l.filter(angka), tk = l.map(bacaTarikh).filter(Boolean), bt = l.filter(function (x, i) { return i > iNama && perkataan(x); });
      return { nama: iNama < 0 ? '' : l[iNama], no: no.length ? no[no.length - 1] : '', tarikh: tk[0] || '', butir: bt[0] || '', ic: l.filter(kad)[0] || '' };
    }).filter(ada);
  }
  root.bacaTampal = bacaTampal; root.bacaTarikhTampal = bacaTarikh;
})(typeof globalThis !== 'undefined' ? globalThis : this);
