/* sah?s=<token>: pengesahan kod QR dan muat turun PDF. Butiran datang terus daripada pelayan. */
(function () {
  'use strict';
  var A = window.Asas, J = window.Sijil, $ = A.$, esc = A.esc, t = new URLSearchParams(location.search).get('s') || '', pdf = null;
  var SEBAB = { tiada: ['Sijil tidak sah', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.'], batal: ['Sijil dibatalkan', 'Sijil ini sudah dibatalkan oleh sekolah dan tidak lagi sah.'], belum: ['Sijil belum diluluskan', 'Sijil ini masih menunggu kelulusan sekolah.'] };
  var LAIN = '<a class="btn btn-garis" href="./">Cari sijil lain</a>';
  function salah(tajuk, isi) { $('#sah').innerHTML = '<div class="cap cap-tidak" role="alert"><span aria-hidden="true">✕</span><div><h1>' + esc(tajuk) + '</h1><p>' + esc(isi) + '</p></div></div>' + LAIN; }
  function papar(r) {
    var s = r.sijil, b = function (a, v, asal) { return v ? '<div><dt>' + a + '</dt><dd' + (asal ? ' data-asal' : '') + '>' + esc(v) + '</dd></div>' : ''; };
    $('#sah').innerHTML = '<div class="cap cap-sah" role="status"><span aria-hidden="true">✓</span><div><h1>Sijil sah</h1><p>' + (r.luar ? 'Dikeluarkan pihak Pengakap, disimpan dalam rekod Sekolah Tinta' : 'Disahkan oleh Sekolah Tinta') + '</p></div></div>' +
      '<dl class="butir">' + b('Nama', s.nama, 1) + b('Lencana', s.lencana + (s.butir ? ' · ' + s.butir : ''), 1) + b('Unit', { PKK: 'Pengakap Kanak-Kanak', PM: 'Pengakap Muda' }[s.unit] || s.unit, 1) + b('Kelas', s.kelas, 1) + b('No. sijil', s.no, 1) + b('Tarikh', J.tarikh(s.tarikh, 'bm')) + b('Diluluskan oleh', r.oleh.filter(Boolean).join(' & '), 1) + '</dl>' +
      (s.sedia ? '<form id="buka" class="kad-buka"><h2>Buka sijil</h2><p class="nota">Sijil mengandungi no. kad pengenalan murid. Isi no. itu untuk membuka dan memuat turunnya.</p><label for="ic">No. kad pengenalan atau pasport murid</label><div class="baris-buka"><input id="ic" autocomplete="off" spellcheck="false" required><button class="btn btn-hijau" type="submit">Buka sijil</button></div></form>' : '<p class="notis notis-amaran">PDF sedang disediakan</p>') +
      '<div id="sijil-imej"></div><div id="mesej" role="status"></div><div class="tindakan">' + LAIN + '</div>';
  }
  function buka(e) {
    e.preventDefault(); var b = $('#buka button'); b.disabled = true; b.textContent = 'Menyediakan PDF…'; $('#mesej').innerHTML = '';
    A.API.post({ action: 'pdf', s: t, ic: $('#ic').value }).then(function (x) {
      pdf = { blob: J.dariB64(x.pdf), nama: x.nama }; var k = document.createElement('canvas'); k.className = 'kanvas'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Sijil');
      $('#buka').outerHTML = '<p><button type="button" class="btn btn-emas btn-besar" id="turun">Muat turun PDF</button></p>';
      return pdf.blob.arrayBuffer().then(function (a) { return J.pdfKeKanvas(a, 1600, k); }).then(function () { $('#sijil-imej').appendChild(k); }).catch(function (e) { console.warn('Pratonton PDF', e); });
    }).catch(function (x) { b.disabled = false; b.textContent = 'Buka sijil'; $('#mesej').innerHTML = A.notis('salah', x.message); });
  }
  document.addEventListener('submit', buka);
  document.addEventListener('click', function (e) { if (e.target.id === 'turun' && pdf) J.simpan(pdf.blob, pdf.nama); });
  if (!/^[a-f0-9]{32}$/.test(t)) salah.apply(null, SEBAB.tiada);
  else A.API.get({ action: 'sijil', s: t }).then(function (r) { if (r.sah) papar(r); else salah.apply(null, SEBAB[r.sebab] || SEBAB.tiada); }).catch(function (e) { salah('Tidak dapat disemak', e.message); });
})();
