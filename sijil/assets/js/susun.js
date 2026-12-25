/* Penyunting template: seret & ubah saiz kotak atas imej template. Susun.buka(bekas, {imej, susun, ubah()}) → {susun(), imej(i)} */
(function () {
  'use strict';
  var A = window.Asas, J = window.Sijil, $ = A.$, esc = A.esc;
  var BIASA = 'NUR AISYAH BINTI AHMAD', PANJANG = 'MUHAMMAD AFIQ ZULKARNAIN BIN MUHAMMAD HAFIZUDDIN REKAAN';
  function buka(el, o) {
    var S = JSON.parse(JSON.stringify(o.susun)), imej = o.imej, kini = 'nama', nama = PANJANG, dipapar = 0;
    el.innerHTML = '<div class="susun-kerja"><div class="susun-muka"><canvas class="kanvas"></canvas><div class="susun-lapis"></div></div><div class="susun-alat"></div></div>';
    var k = $('canvas', el), lapis = $('.susun-lapis', el), alat = $('.susun-alat', el);
    var contoh = function () { return { t: '0123456789abcdef0123456789abcdef', nama: nama, kelas: '5 CONTOH', butir: 'KOLEKSI HOBI', ic: '150101149999', no: 'PKK/2026/0123', tarikh: '2026-12-24' }; };
    function lukis() {
      if (dipapar) return; dipapar = requestAnimationFrame(function () {
        dipapar = 0;
        var lebih = J.lukis(k, imej, S, contoh(), { COORDINATOR: { nama: 'NAMA PEMIMPIN UNIT', ttd: J.TTD_CONTOH }, PRINCIPAL: { nama: 'NAMA GURU BESAR', ttd: J.TTD_CONTOH } }, Math.min(1500, imej.naturalWidth)), m = $('.susun-amaran', el);
        var z = 297 / Math.max(imej.naturalWidth, imej.naturalHeight), qr = Math.min(S.qr.w * imej.naturalWidth, S.qr.h * imej.naturalHeight) * z;   // mm pada A4
        m.innerHTML = (lebih.length ? A.notis('amaran', 'Tidak muat dalam kotak: ' + lebih.map(function (n) { return J.MEDAN[n]; }).join(', ')) : '') + (qr < 16 ? A.notis('amaran', 'Kod QR terlalu kecil untuk diimbas selepas dicetak.') : '');
      });
    }
    function letak() {
      lapis.innerHTML = Object.keys(J.MEDAN).filter(function (n) { return S[n]; }).map(function (n) {
        var m = S[n]; return '<div class="kotak' + (n === kini ? ' kotak-kini' : '') + '" tabindex="0" role="button" data-kotak="' + n + '" aria-label="' + J.MEDAN[n] + '" style="left:' + m.x * 100 + '%;top:' + m.y * 100 + '%;width:' + m.w * 100 + '%;height:' + m.h * 100 + '%"><span>' + J.MEDAN[n] + '</span><i></i></div>';
      }).join('');
    }
    function alatan() {
      var m = S[kini], t = m && m.saiz, pil = function (n, v, l) { return '<div class="segmen" role="group">' + l.map(function (x) { return '<button type="button" data-set="' + n + '" data-v="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
      alat.innerHTML = '<p class="label">Kotak</p><div class="cip">' + Object.keys(J.MEDAN).map(function (n) { return '<button type="button" data-medan="' + n + '" aria-pressed="' + (n === kini && !!S[n]) + '"' + (S[n] ? '' : ' class="cip-tiada"') + '>' + (S[n] ? '' : '+ ') + '<span>' + J.MEDAN[n] + '</span></button>'; }).join('') + '</div>' +
        (t ? '<div class="susun-tetap"><label for="s-saiz">Saiz tulisan</label><input id="s-saiz" type="range" min="0.008" max="0.09" step="0.001" value="' + m.saiz + '"><p class="label">Jajaran</p>' + pil('jajar', m.jajar, [['kiri', 'Kiri'], ['tengah', 'Tengah'], ['kanan', 'Kanan']]) + '<p class="label">Tulisan</p>' + pil('fon', m.fon, [['serif', 'Serif'], ['sans', 'Sans']]) +
          '<label class="semak"><input type="checkbox" id="s-tebal"' + (m.tebal ? ' checked' : '') + '> <span>Tebal</span></label><label class="semak"><input type="color" id="s-warna" value="' + esc(m.warna) + '"> <span>Warna</span></label></div>' : '') +
        (J.PILIHAN.indexOf(kini) >= 0 && m ? '<button type="button" class="btn btn-teks" data-buang-medan>Buang</button>' : '') +
        '<hr><label class="semak"><input type="checkbox" id="s-besar"' + (S.besar ? ' checked' : '') + '> <span>Nama HURUF BESAR</span></label><p class="label">Bahasa tarikh</p>' + pil('bahasa', S.bahasa, [['bm', '24 Disember'], ['en', '24 December']]).replace(/">(24 [A-Z][a-z]+)</g, '" data-asal>$1<') + '<p class="label">Cuba dengan nama</p>' + pil('nama', nama === PANJANG ? 'p' : 'b', [['b', 'Nama biasa'], ['p', 'Nama panjang']]) + '<div class="susun-amaran" aria-live="polite"></div>';
    }
    function pilih(n) { kini = n; letak(); alatan(); lukis(); }
    function had(m) { m.w = Math.max(0.02, Math.min(1, m.w)); m.h = Math.max(0.015, Math.min(1, m.h)); m.x = Math.max(0, Math.min(1 - m.w, m.x)); m.y = Math.max(0, Math.min(1 - m.h, m.y)); }
    function ubah() { o.ubah(); lukis(); }
    function gaya(d, m) { d.style.left = m.x * 100 + '%'; d.style.top = m.y * 100 + '%'; d.style.width = m.w * 100 + '%'; d.style.height = m.h * 100 + '%'; }
    lapis.addEventListener('pointerdown', function (e) {
      var d = e.target.closest('[data-kotak]'); if (!d) return; e.preventDefault();
      var n = d.getAttribute('data-kotak'), saiz = e.target.tagName === 'I'; if (n !== kini) { pilih(n); d = $('[data-kotak="' + n + '"]', lapis); }
      var m = S[n], a = Object.assign({}, m), b = lapis.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; d.focus({ preventScroll: true });
      function gerak(v) {
        if (v.pointerId !== e.pointerId) return;
        var dx = (v.clientX - x0) / b.width, dy = (v.clientY - y0) / b.height;
        if (saiz) { m.w = Math.min(1 - m.x, a.w + dx); m.h = Math.min(1 - m.y, a.h + dy); } else { m.x = a.x + dx; m.y = a.y + dy; if (Math.abs(m.x + m.w / 2 - 0.5) < 0.008) m.x = 0.5 - m.w / 2; }   // melekat di tengah
        had(m); lapis.classList.toggle('di-tengah', !saiz && Math.abs(m.x + m.w / 2 - 0.5) < 0.0005); gaya(d, m); ubah();
      }
      function tamat(v) { if (v.pointerId !== e.pointerId) return; lapis.classList.remove('di-tengah'); ['pointermove', 'pointerup', 'pointercancel'].forEach(function (x) { window.removeEventListener(x, x === 'pointermove' ? gerak : tamat); }); }
      window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', tamat); window.addEventListener('pointercancel', tamat);
    });
    lapis.addEventListener('keydown', function (e) {   // anak panah = alih; Shift + anak panah = saiz
      var d = e.target.closest('[data-kotak]'), a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !a) return; e.preventDefault();
      var m = S[d.getAttribute('data-kotak')], z = 0.002; if (e.shiftKey) { m.w += a[0] * z; m.h += a[1] * z; } else { m.x += a[0] * z; m.y += a[1] * z; } had(m); gaya(d, m); ubah();
    });
    lapis.addEventListener('focusin', function (e) { var n = e.target.getAttribute('data-kotak'); if (n && n !== kini) { pilih(n); $('[data-kotak="' + n + '"]', lapis).focus(); } });
    alat.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var n = b.getAttribute('data-medan'), s = b.getAttribute('data-set'), v = b.getAttribute('data-v');
      if (n) { if (!S[n]) { S[n] = Object.assign({}, S.tarikh, { y: { ic: 0.53, butir: 0.35, kelas: 0.57, namaC: 0.88, namaP: 0.88 }[n], x: { ic: 0.35, butir: 0.25, kelas: 0.35, namaC: 0.1, namaP: 0.65 }[n], w: { butir: 0.5, ic: 0.3, kelas: 0.3 }[n] || 0.25 }); had(S[n]); o.ubah(); } pilih(n); }
      else if (b.hasAttribute('data-buang-medan')) { delete S[kini]; o.ubah(); pilih('nama'); }
      else if (s === 'nama') { nama = v === 'p' ? PANJANG : BIASA; alatan(); lukis(); }
      else if (s) { if (s === 'bahasa') S.bahasa = v; else S[kini][s] = v; alatan(); ubah(); }
    });
    alat.addEventListener('input', function (e) {
      var t = e.target; if (t.id === 's-saiz') S[kini].saiz = +t.value; else if (t.id === 's-warna') S[kini].warna = t.value; else if (t.id === 's-tebal') S[kini].tebal = t.checked; else if (t.id === 's-besar') S.besar = t.checked; else return;
      ubah();
    });
    J.siap().then(function () { pilih('nama'); }).catch(function (e) { el.innerHTML = A.notis('salah', e.message); });
    return { susun: function () { return S; }, imej: function (i) { imej = i; lukis(); } };
  }
  window.Susun = { buka: buka };
})();
