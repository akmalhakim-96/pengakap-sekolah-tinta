/* Mod contoh: keadaan disimpan dalam IndexedDB pelayar ini supaya semua halaman berkongsi data. Semua nama REKAAN. */
(function () {
  'use strict';
  var KELAS = ['3 CONTOH', '4 CONTOH', '5 CONTOH', '1 REKAAN', '2 REKAAN'], S = null, m = null;
  var DEPAN = ['ADAM', 'NUR AISYAH', 'DANISH', 'HANNAH', 'IRFAN', 'MARYAM', 'LUQMAN', 'SOFEA', 'ZAYD', 'UMAIRAH'], AKHIR = ['CONTOH', 'REKAAN', 'UJIAN', 'SAMPEL', 'CUBAAN'];
  /** No. rekaan (bukan no. sebenar): 000000-00-xxxx */
  function icRekaan(n) { var j = 0; for (var i = 0; i < n.length; i++) j = (j * 31 + n.charCodeAt(i)) % 10000; return '00000000' + ('000' + j).slice(-4); }
  function murid() {
    var l = [['NAMA', 'KELAS 2027']];
    AKHIR.forEach(function (a, i) { DEPAN.forEach(function (d, j) { l.push([d + (/^(NUR|HANNAH|MARYAM|SOFEA|UMAIRAH)/.test(d) ? ' BINTI ' : ' BIN ') + a, KELAS[(i + j) % 5]]); }); });
    l.push(['MUHAMMAD AFIQ ZULKARNAIN BIN MUHAMMAD HAFIZUDDIN REKAAN', '5 CONTOH'], ['SITI SENAMA BINTI REKAAN', '3 CONTOH'], ['SITI SENAMA BINTI REKAAN', '5 CONTOH']);
    return l;
  }
  /** Sheet nombor sijil Sir (rekaan): satu tab setiap lencana. */
  function senarai() {
    var k = ['NO', 'NAMA', 'KAD PENGENALAN', 'TARIKH LULUS', 'NO SIJIL'], h = ['KELUAR SIJIL', 'HANTAR', 'STATUS'], b = function (i, n, no, ic, l, luar) { return [i, n, ic === false ? '' : icRekaan(n), '15 JANUARI 2026', no].concat(l || [], [luar ? '/' : '', false, '']); };
    return { KELULUSAN: [['HANTAR UNTUK KELULUSAN', ''], ['', ''], ['Hantar semua yang sedia', false], ['Keputusan terakhir', '']],
      LA: [k.concat(h), b(1, 'DANISH BIN SAMPEL', 'S-001', false, null, true), b(2, 'IRFAN BIN SAMPEL', 'S-002'), b(3, 'UMAIRAH BINTI SAMPEL', 'S-003'), b(4, 'IRFAN BIN CUBAN', 'S-004', false), b(5, 'LUQMAN BIN CONTOH', 'S-005', false), [6, '', '', '', 'S-006', '', false, '']],
      LK: [k.concat('LENCANA', h), b(1, 'DANISH BIN SAMPEL', 'K-001', true, 'KOLEKSI HOBI'), b(2, 'SOFEA BINTI SAMPEL', 'K-002', true, 'PELUKIS')] };
  }
  function db(mod, kerja) {
    return new Promise(function (ok, gagal) {
      var r = indexedDB.open('pengakap-contoh', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('k'); };
      r.onerror = function () { gagal(r.error); };
      r.onsuccess = function () { var t = r.result.transaction('k', mod), q = kerja(t.objectStore('k')); t.oncomplete = function () { r.result.close(); ok(q && q.result); }; t.onerror = function () { gagal(t.error); }; };
    });
  }
  function templat(W, H, unit, nama, warna) {
    var k = document.createElement('canvas'), c = k.getContext('2d'), t = function (s, y, z, w, b) { c.font = (b || 400) + ' ' + z + 'px "Sijil Sans"'; c.fillStyle = w; c.fillText(s, W / 2, y); };
    k.width = W; k.height = H; c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
    c.strokeStyle = warna; c.lineWidth = W * 0.012; c.strokeRect(W * 0.03, W * 0.03, W * 0.94, H - W * 0.06); c.strokeStyle = '#D9A400'; c.lineWidth = 3; c.strokeRect(W * 0.045, W * 0.045, W * 0.91, H - W * 0.09);
    t('TEMPLATE CONTOH', H * 0.16, H * 0.022, '#777'); t(unit, H * 0.23, H * 0.03, warna, 700); t(nama.toUpperCase(), H * 0.31, H * 0.045, warna, 800); t('Dengan ini disahkan bahawa', H * 0.385, H * 0.02, '#333'); t('telah memenuhi syarat lencana ini pada', H * 0.585, H * 0.02, '#333');
    c.strokeStyle = '#333'; c.lineWidth = 2; [[0.1, 'Pemimpin Unit'], [0.65, 'Guru Besar']].forEach(function (p) { c.beginPath(); c.moveTo(W * p[0], H * 0.84); c.lineTo(W * (p[0] + 0.25), H * 0.84); c.stroke(); c.font = '400 ' + H * 0.017 + 'px "Sijil Sans"'; c.fillStyle = '#333'; c.fillText(p[1], W * (p[0] + 0.125), H * 0.865); });
    return k.toDataURL('image/jpeg', 0.85).split(',')[1];
  }
  function baru() {
    var g = window.GasTiruan.cipta({ props: { ADMIN_ID: 'utama', MASTER_ID: 'master', KOD_ADMIN: 'contoh-admin', GOD_MASTER: 'contoh-god' }, helai: { utama: { TETAPAN: [['PERKARA', 'NILAI'], ['SENARAI SIJIL', 'senarai']] }, senarai: senarai(), master: { 'SEMUA MURID': murid() } } });
    S = g.keadaan;
    return g;
  }
  function isi() {   // beberapa sijil permulaan melalui API sebenar
    var J = window.Sijil, post = function (b) { var r = m.post(Object.assign({ kod: 'contoh-admin' }, b)); if (r.ralat || r.salah) throw new Error(r.ralat || JSON.stringify(r.salah)); return r; }, sesi = {};
    [['L01', 1240, 1754, 'PENGAKAP KANAK-KANAK', 'Lencana Keahlian', '#0F6B43'], ['L04', 1754, 1240, 'PENGAKAP KANAK-KANAK', 'Lencana Koleksi Hobi', '#7A4A12'], ['L25', 1754, 1240, 'PENGAKAP MUDA', 'Lencana Keahlian', '#0F3D6B']].forEach(function (x) {
      post({ action: 'templateSimpan', lencana: x[0], imej: templat(x[1], x[2], x[3], x[4], x[5]), lebar: x[1], tinggi: x[2], susun: J.asal() });
    });
    [['COORDINATOR', 'PEMIMPIN UNIT REKAAN'], ['PRINCIPAL', 'GURU BESAR REKAAN']].forEach(function (p) {
      var k = post({ action: 'pelulusKod', peranan: p[0], godMaster: 'contoh-god' }).kod;
      sesi[p[0]] = post({ action: 'lulusAktif', peranan: p[0], kodSekali: k, kata: 'contoh-lulus' }).sesi;
      post({ action: 'lulusTtd', sesi: sesi[p[0]], nama: p[1], ttd: J.TTD_CONTOH });
    });
    var jana = function (l, t, s) { post({ action: 'jana', lencana: l, tarikh: t, senarai: s.map(function (x) { return { nama: x[0], kelas: x[1], no: x[2], ic: icRekaan(x[0]) }; }) }); };
    var lulus = function (p) { post({ action: 'lulusPutus', sesi: sesi[p], tindakan: 'LULUS', t: post({ action: 'lulusData', sesi: sesi[p] }).menunggu.map(function (s) { return s.t; }) }); };
    jana('L01', '2026-03-14', [['ADAM BIN CONTOH', '3 CONTOH', 'C-0001'], ['MUHAMMAD AFIQ ZULKARNAIN BIN MUHAMMAD HAFIZUDDIN REKAAN', '5 CONTOH', 'C-0002'], ['SITI SENAMA BINTI REKAAN', '5 CONTOH', 'C-0003']]);
    jana('L04', '2026-10-24', [['ADAM BIN CONTOH', '3 CONTOH', 'KH-0107']]);
    lulus('COORDINATOR'); lulus('PRINCIPAL');
    var d = post({ action: 'lulusData', sesi: sesi.PRINCIPAL });
    var siap = J.keDrive({ senarai: function () { return d.simpan; }, template: function () { return d.template; }, cap: function () { return d.cap; }, papar: function () {},
      ambil: function (id) { return Promise.resolve(post({ action: 'templateImej', id: id })); }, hantar: function (t, pdf) { return Promise.resolve(post({ action: 'sijilFail', t: t, pdf: pdf })); } })();
    return siap.then(function () {
      jana('L25', '2026-11-07', [['LUQMAN BIN SAMPEL', '2 REKAAN', 'PM-0031'], ['HANNAH BINTI SAMPEL', '4 CONTOH', 'PM-0032']]); lulus('COORDINATOR');
      jana('L01', '2026-11-28', [['ZAYD BIN UJIAN', '3 CONTOH', 'C-0004'], ['SOFEA BINTI UJIAN', '2 REKAAN', 'C-0005'], ['MARYAM BINTI UJIAN', '5 CONTOH', 'C-0006']]);
      var w = post({ action: 'lulusData', sesi: sesi.COORDINATOR }).menunggu[2]; post({ action: 'lulusPutus', sesi: sesi.COORDINATOR, tindakan: 'TOLAK', t: [w.t], sebab: 'No. sijil tidak sama dengan senarai' });
    });
  }
  function baca() { return db('readonly', function (s) { return s.get('keadaan'); }); }
  function catat() { return db('readwrite', function (s) { return s.put(S, 'keadaan'); }); }
  function kunci(kerja) { return navigator.locks ? navigator.locks.request('pengakap-contoh', kerja) : kerja(); }   // tab lain tidak menulis serentak
  function mula() {
    return Promise.all([fetch('apps-script/Kod.gs').then(function (r) { return r.text(); }), window.Sijil.siap()]).then(function (x) {
      var guna = function (g) { S = g.keadaan; m = window.GasTiruan.muat(x[0], g); };
      // Setiap permintaan membaca keadaan terkini, jadi halaman yang terbuka serentak nampak data yang sama
      var minta = function (cara) { return function (b) { return kunci(function () { return baca().then(function (k) { guna(window.GasTiruan.cipta(k)); var r = m[cara](b); return cara === 'get' ? r : catat().then(function () { return r; }); }); }); }; };
      return kunci(function () { return baca().then(function (k) { if (!k) { guna(baru()); return isi().then(catat); } }); })
        .then(function () { return { get: minta('get'), post: minta('post'), padam: function () { return db('readwrite', function (s) { return s.delete('keadaan'); }); } }; });
    });
  }
  window.Demo = { mula: mula };
})();
