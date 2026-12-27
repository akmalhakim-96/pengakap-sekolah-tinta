/* Halaman ibu bapa: cari nama → sijil yang sudah siap. */
(function () {
  'use strict';
  var A = window.Asas, $ = A.$, esc = A.esc, ke = 0;
  function tarikh(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? +m[3] + ' ' + ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'][m[2] - 1] + ' ' + m[1] : ''; }
  function papar(r) {
    if (!r.murid.length) { $('#hasil').innerHTML = '<div class="kosong"><strong>Tiada sijil siap untuk nama ini.</strong><p>Semak ejaan nama. Sijil yang masih menunggu kelulusan belum dipaparkan.</p></div>'; return; }
    $('#hasil').innerHTML = r.murid.map(function (m) {
      return '<section class="murid"><header><h2 data-asal>' + esc(m.nama) + '</h2><p><span data-asal dir="ltr">' + esc(m.kelas) + '</span> · <span>' + m.sijil.length + ' sijil</span></p></header><ul class="sijil-murid">' + m.sijil.map(function (s) {
        return '<li><span class="unit unit-' + (s.unit === 'PM' ? 'pm' : 'pkk') + '" data-asal>' + esc(s.unit) + '</span><div><strong data-asal>' + esc(s.lencana + (s.butir ? ' · ' + s.butir : '')) + '</strong><small><span>' + tarikh(s.tarikh) + '</span>' + (s.no ? ' · <span data-asal dir="ltr">' + esc(s.no) + '</span>' : '') + '</small></div>' +
          (s.sedia ? '<a class="btn btn-hijau" href="' + A.pautanSijil(s.t) + '">Lihat sijil</a>' : '<em>PDF sedang disediakan</em>') + '</li>';
      }).join('') + '</ul></section>';
    }).join('') + (r.lebih ? '<p class="nota">' + r.lebih + ' murid lagi. Taip nama lebih penuh.</p>' : '');
  }
  function cari(q) {
    var n = ++ke, b = $('#cari button');
    b.disabled = true; $('#hasil').innerHTML = '<p class="kosong">Mencari…</p>';
    A.API.get({ action: 'cari', q: q }).then(function (r) { if (n === ke) papar(r); }).catch(function (e) { if (n === ke) $('#hasil').innerHTML = A.notis('salah', e.message); }).then(function () { if (n === ke) b.disabled = false; });
  }
  $('#cari').addEventListener('submit', function (e) { e.preventDefault(); var q = $('#q').value.trim(); A.simpan('pg_cari', q); $('#q').blur(); cari(q); });
  var lama = A.ambil('pg_cari'); if (lama) { $('#q').value = lama; cari(lama); }   // kembali daripada halaman sijil
})();
