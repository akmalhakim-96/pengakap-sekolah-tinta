/* sah?s=<token>: pengesahan kod QR dan muat turun PDF. Butiran datang terus daripada pelayan. */
(function () {
  'use strict';
  var A = window.Asas, J = window.Sijil, $ = A.$, esc = A.esc, t = new URLSearchParams(location.search).get('s') || '', pdf = null;
  var SEBAB = { tiada: ['Sijil tidak sah', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.'], batal: ['Sijil dibatalkan', 'Sijil ini sudah dibatalkan oleh sekolah dan tidak lagi sah.'], belum: ['Sijil belum diluluskan', 'Sijil ini masih menunggu kelulusan sekolah.'] };
  var LAIN = '<a class="btn btn-garis" href="./">Cari sijil lain</a>';
  function salah(tajuk, isi) { $('#sah').innerHTML = '<div class="cap cap-tidak" role="alert"><span aria-hidden="true">✕</span><div><h1>' + esc(tajuk) + '</h1><p>' + esc(isi) + '</p></div></div>' + LAIN; }
  function papar(r) {
    var s = r.sijil, b = function (a, v, asal) { return v ? '<div><dt>' + a + '</dt><dd' + (asal ? ' data-asal' : '') + '>' + esc(v) + '</dd></div>' : ''; };
    $('#sah').innerHTML = '<div class="cap cap-sah" role="status"><span aria-hidden="true">✓</span><div><h1>Sijil sah</h1><p>Disahkan oleh Sekolah Tinta</p></div></div>' +
      '<dl class="butir">' + b('Nama', s.nama, 1) + b('Lencana', s.lencana + (s.butir ? ' · ' + s.butir : ''), 1) + b('Unit', { PKK: 'Pengakap Kanak-Kanak', PM: 'Pengakap Muda' }[s.unit] || s.unit, 1) + b('Kelas', s.kelas, 1) + b('No. sijil', s.no, 1) + b('Tarikh', J.tarikh(s.tarikh, 'bm')) + b('Diluluskan oleh', r.oleh.filter(Boolean).join(' & '), 1) + '</dl>' +
      '<div id="sijil-imej"></div><p id="mesej" class="nota" role="status"></p><div class="tindakan">' + (s.sedia ? '<button type="button" class="btn btn-hijau" id="turun" disabled>Menyediakan PDF…</button>' : '<p class="nota">PDF sedang disediakan</p>') + LAIN + '</div>';
    if (!s.sedia) return;
    A.API.get({ action: 'pdf', s: t }).then(function (x) {
      pdf = { blob: J.dariB64(x.pdf), nama: x.nama }; var k = document.createElement('canvas'); k.className = 'kanvas'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Sijil ' + s.nama);
      $('#turun').disabled = false; $('#turun').textContent = 'Muat turun PDF';
      return pdf.blob.arrayBuffer().then(function (a) { return J.pdfKeKanvas(a, 1600, k); }).then(function () { $('#sijil-imej').appendChild(k); }).catch(function (e) { console.warn('Pratonton PDF', e); });
    }).catch(function (e) { $('#turun').remove(); $('#mesej').textContent = e.message; });
  }
  document.addEventListener('click', function (e) { if (e.target.id === 'turun' && pdf) J.simpan(pdf.blob, pdf.nama); });
  if (!/^[a-f0-9]{32}$/.test(t)) salah.apply(null, SEBAB.tiada);
  else A.API.get({ action: 'sijil', s: t }).then(function (r) { if (r.sah) papar(r); else salah.apply(null, SEBAB[r.sebab] || SEBAB.tiada); }).catch(function (e) { salah('Tidak dapat disemak', e.message); });
})();
