/* Lukis sijil atas imej template (kanvas) dan bina PDF. Kedudukan kotak = pecahan 0–1 muka surat (lihat susunSah_ dalam Kod.gs).
   Fon: Archivo & Tinos (SIL OFL). */
(function () {
  'use strict';
  var BULAN = { bm: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  var MEDAN = { nama: 'Nama murid', no: 'No. sijil', tarikh: 'Tarikh', ttdC: 'Tandatangan Pemimpin Unit', ttdP: 'Tandatangan Guru Besar', qr: 'Kod QR',
    ic: 'Kad pengenalan', butir: 'Nama kepandaian', kelas: 'Kelas', namaC: 'Nama Pemimpin Unit', namaP: 'Nama Guru Besar' };
  var PILIHAN = ['ic', 'butir', 'kelas', 'namaC', 'namaP'];
  var TTD_CONTOH = 'M40 90L62 40L84 28L92 52L74 98L58 104L70 78L118 56L140 60L134 86L150 90L172 58L186 62L180 88L204 84L226 50L246 40L238 78L262 84L300 52L356 44';

  function tarikh(iso, bhs) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? +m[3] + ' ' + BULAN[bhs === 'en' ? 'en' : 'bm'][m[2] - 1] + ' ' + m[1] : ''; }
  function kapital(s) {
    return String(s || '').toLowerCase().replace(/(^|[\s\-(@.\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/ (Bin|Binti|A\/L|A\/P)(?= )/g, function (m) { return m.toLowerCase(); });
  }
  function ic(s) { s = String(s || ''); return /^\d{12}$/.test(s) ? s.slice(0, 6) + '-' + s.slice(6, 8) + '-' + s.slice(8) : s; }
  function url(t) { return window.PENGAKAP.URL_AWAM.replace(/\/?$/, '/') + 'sah?s=' + t; }

  var sedia = null, IMEJ = {};
  function siap() {
    return sedia || (sedia = Promise.all([['Sijil Serif', 'tinos-latin-400-normal', '400'], ['Sijil Serif', 'tinos-latin-700-normal', '700'], ['Sijil Sans', 'archivo-latin-wght-normal', '100 900']].map(function (f) {
      var x = new FontFace(f[0], 'url(assets/fonts/' + f[1] + '.woff2)', { weight: f[2] });
      return x.load().then(function () { document.fonts.add(x); });
    })).catch(function () { sedia = null; throw new Error('Fon sijil gagal dimuatkan. Semak internet dan cuba lagi.'); }));
  }
  function keImej(src) {
    return new Promise(function (ok, gagal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { gagal(new Error('Gambar template gagal dibuka.')); }; i.src = src; });
  }
  /** Imej template (sekali muat turun bagi setiap versi). ambil(id) → Promise({imej: base64}) */
  function template(id, ambil) {
    if (!IMEJ[id]) IMEJ[id] = ambil(id).then(function (r) { return keImej('data:image/jpeg;base64,' + r.imej); }).catch(function (e) { delete IMEJ[id]; throw e; });
    return IMEJ[id];
  }

  /* Nama orang TIDAK dikecilkan (keputusan Sir Akmal): pecah kepada baris baharu, utamakan sebelum BIN/BINTI. */
  function pecah(c, teks, had) {
    var muat = function (t) { return c.measureText(t).width <= had; }, p = teks.trim().split(/\s+/);
    if (muat(p.join(' '))) return [p.join(' ')];
    for (var i = 1; i < p.length; i++) {
      var a = p.slice(0, i).join(' '), b = p.slice(i).join(' ');
      if (/^(BIN|BINTI|BINTE|BT|A\/L|A\/P|ANAK)$/i.test(p[i]) && muat(a) && muat(b)) return [a, b];
    }
    return p.reduce(function (l, w) { var u = l.length ? l[l.length - 1] + ' ' + w : w; if (l.length && muat(u)) l[l.length - 1] = u; else l.push(w); return l; }, []);
  }
  function qr(c, k, teks) {
    var q = window.qrcode(0, 'M'); q.addData(teks); q.make();
    var n = q.getModuleCount(), sisi = Math.min(k.w, k.h), z = sisi / (n + 4), x0 = k.x + (k.w - sisi) / 2, y0 = k.y + (k.h - sisi) / 2;
    c.fillStyle = '#fff'; c.fillRect(x0, y0, sisi, sisi); c.fillStyle = '#000';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect(x0 + (x + 2) * z, y0 + (y + 2) * z, z + 0.4, z + 0.4);
  }
  /**
   * lukis(canvas, imej, susun, s, oleh, lebar?) → senarai kunci medan yang tidak muat dalam kotaknya.
   * s: {t, nama, kelas, no, tarikh}; oleh: {COORDINATOR: {nama, ttd}, PRINCIPAL: {…}}
   */
  function lukis(canvas, imej, susun, s, oleh, lebar) {
    var W = Math.round(lebar || imej.naturalWidth), H = Math.round(W * imej.naturalHeight / imej.naturalWidth), c = canvas.getContext('2d'), lebih = [];
    canvas.width = W; canvas.height = H;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(imej, 0, 0, W, H);
    c.textBaseline = 'middle';
    oleh = oleh || {};
    var C = oleh.COORDINATOR || {}, P = oleh.PRINCIPAL || {}, orang = function (n) { return susun.besar ? String(n || '').toUpperCase() : kapital(n); };
    var teks = { nama: orang(s.nama), no: s.no, tarikh: tarikh(s.tarikh, susun.bahasa), kelas: s.kelas, butir: orang(s.butir), ic: ic(s.ic), namaC: orang(C.nama), namaP: orang(P.nama) };
    Object.keys(MEDAN).forEach(function (n) {
      var m = susun[n]; if (!m) return;
      var k = { x: m.x * W, y: m.y * H, w: m.w * W, h: m.h * H };
      if (n === 'qr') { if (s.t) qr(c, k, url(s.t)); return; }
      if (n === 'ttdC' || n === 'ttdP') {
        var d = (n === 'ttdC' ? C : P).ttd; if (!d) return;
        var z = Math.min(k.w / 400, k.h / 130);
        c.save(); c.translate(k.x + (k.w - 400 * z) / 2, k.y + (k.h - 130 * z) / 2); c.scale(z, z);
        c.strokeStyle = '#12235A'; c.lineWidth = 4.5; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore();
        return;
      }
      var isi = String(teks[n] || ''); if (!isi) return;
      var px = m.saiz * H, fon = function (z) { return (m.tebal ? 700 : 400) + ' ' + z + 'px "' + (m.fon === 'sans' ? 'Sijil Sans' : 'Sijil Serif') + '", serif'; }, l, tb;
      c.font = fon(px); c.fillStyle = m.warna; c.textAlign = { kiri: 'left', kanan: 'right' }[m.jajar] || 'center';
      if (/^nama/.test(n)) l = pecah(c, isi, k.w);
      else { l = [isi]; var w = c.measureText(isi).width; if (w > k.w) { px *= k.w / w; c.font = fon(px); } }
      tb = px * 1.12;
      if (l.length * tb > k.h * 1.02 + px * 0.15 || l.some(function (b) { return c.measureText(b).width > k.w * 1.005; })) lebih.push(n);
      var x = m.jajar === 'kiri' ? k.x : m.jajar === 'kanan' ? k.x + k.w : k.x + k.w / 2, y = k.y + k.h / 2 - (l.length - 1) * tb / 2;
      l.forEach(function (b, i) { c.fillText(b, x, y + i * tb + px * 0.04); });
    });
    return lebih;
  }
  /** Tera menyerong untuk pratonton yang bukan sijil sebenar. */
  function tera(canvas, teks) {
    var c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    c.save(); c.translate(w / 2, h / 2); c.rotate(-0.4); c.font = '800 ' + Math.round(Math.min(w, h) * 1.1 / teks.length) + 'px "Sijil Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.globalAlpha = 0.16; c.fillStyle = '#A11'; c.fillText(teks, 0, 0); c.restore();
  }
  function asal() {   // susunan permulaan sebelum Sir mengalihkan kotak
    var t = function (x, y, w, h, saiz, tebal) { return { x: x, y: y, w: w, h: h, saiz: saiz, warna: '#111111', jajar: 'tengah', fon: 'serif', tebal: !!tebal }; };
    return { nama: t(0.15, 0.42, 0.7, 0.1, 0.038, true), no: t(0.68, 0.075, 0.22, 0.04, 0.02), tarikh: t(0.35, 0.62, 0.3, 0.04, 0.02),
      ttdC: { x: 0.1, y: 0.74, w: 0.25, h: 0.09 }, ttdP: { x: 0.65, y: 0.74, w: 0.25, h: 0.09 }, qr: { x: 0.43, y: 0.76, w: 0.14, h: 0.14 }, ic: t(0.35, 0.53, 0.3, 0.035, 0.022, true), bahasa: 'bm', besar: true };
  }

  // ---------- PDF: satu JPEG setiap muka surat ----------
  function bait(s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; }
  function binaPDF(hal) {
    var bah = [], saiz = 0, xref = [], tambah = function (x) { if (typeof x === 'string') x = bait(x); bah.push(x); saiz += x.length; };
    var obj = function (no, isi, strim) { xref[no] = saiz; tambah(no + ' 0 obj\n' + isi); if (strim) { tambah('\nstream\n'); tambah(strim); tambah('\nendstream'); } tambah('\nendobj\n'); };
    tambah('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Count ' + hal.length + '/Kids[' + hal.map(function (x, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + ']>>');
    hal.forEach(function (p, i) {
      var a = 3 + i * 3, z = 841.89 / Math.max(p.w, p.h), w = (p.w * z).toFixed(2), h = (p.h * z).toFixed(2), isi = bait('q ' + w + ' 0 0 ' + h + ' 0 0 cm /I Do Q');   // sisi panjang = A4
      obj(a, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + w + ' ' + h + ']/Resources<</XObject<</I ' + (a + 2) + ' 0 R>>>>/Contents ' + (a + 1) + ' 0 R>>');
      obj(a + 1, '<</Length ' + isi.length + '>>', isi);
      obj(a + 2, '<</Type/XObject/Subtype/Image/Width ' + p.w + '/Height ' + p.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + p.d.length + '>>', p.d);
    });
    var mula = saiz;
    tambah('xref\n0 ' + xref.length + '\n0000000000 65535 f \n' + xref.slice(1).map(function (x) { return ('000000000' + x).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<</Size ' + xref.length + '/Root 1 0 R>>\nstartxref\n' + mula + '\n%%EOF');
    return new Blob(bah, { type: 'application/pdf' });
  }
  function keB64(blob) { return new Promise(function (ok, gagal) { var f = new FileReader(); f.onload = function () { ok(String(f.result).split(',')[1]); }; f.onerror = function () { gagal(f.error); }; f.readAsDataURL(blob); }); }
  function dariB64(b, jenis) { return new Blob([bait(atob(b))], { type: jenis || 'application/pdf' }); }
  function keJPEG(canvas) {
    return new Promise(function (ok, gagal) { canvas.toBlob(function (b) { if (b) ok(b); else gagal(new Error('Sijil gagal dijana pada peranti ini.')); }, 'image/jpeg', 0.9); });
  }
  function satuPDF(imej, susun, s, oleh, lebar) {
    var k = document.createElement('canvas');
    return siap().then(function () { lukis(k, imej, susun, s, oleh, lebar); return keJPEG(k); }).then(function (b) { return b.arrayBuffer(); })
      .then(function (a) { return binaPDF([{ d: new Uint8Array(a), w: k.width, h: k.height }]); });
  }
  function simpan(blob, nama) {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), f = null;
    try { f = new File([blob], nama, { type: blob.type }); } catch (e) { f = null; }
    var turun = function () { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); };
    if (ios && f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') turun(); });
    turun(); return Promise.resolve();
  }
  /** Tandatangan & nama yang direkod semasa lulus. */
  function oleh(s, cap) { return { COORDINATOR: cap[s.cap.COORDINATOR] || {}, PRINCIPAL: cap[s.cap.PRINCIPAL] || {} }; }

  /**
   * Simpan PDF sijil SIAP ke Drive satu demi satu. Yang tertinggal disambung bila /lulus atau /urus dibuka semula.
   * o: { senarai(), template(), cap(), ambil(id), hantar(t, pdf), papar(teks) }
   */
  function keDrive(o) {
    var siapT = {}, jalan = false, n = 0;
    var belum = function () { return o.senarai().filter(function (s) { return !siapT[s.t]; }); }, tahan = function (e) { e.preventDefault(); e.returnValue = ''; };
    function satu(ulang) {
      var l = belum(), s = l[0]; if (!s) return Promise.resolve();
      o.papar('Menyimpan PDF sijil ' + (n + 1) + '/' + (n + l.length) + '. Jangan tutup halaman ini.');
      return template(s.template, o.ambil).then(function (i) { return satuPDF(i, o.template()[s.template].susun, s, oleh(s, o.cap())); }).then(keB64)
        .then(function (d) { return o.hantar(s.t, d); }).then(function () { siapT[s.t] = 1; n++; return satu(0); }, function (e) {
          if (ulang < 2 && e.message !== 'SESI_TAMAT') return new Promise(function (ok) { setTimeout(ok, 2500); }).then(function () { return satu(ulang + 1); });
          throw e;
        });
    }
    return function () {
      if (jalan || !belum().length) return Promise.resolve();
      jalan = true; n = 0; window.addEventListener('beforeunload', tahan);
      return satu(0).then(function () { o.papar(n + ' PDF sijil disimpan.'); }, function (e) { console.error(e); o.papar('Sebahagian PDF belum disimpan. Muat semula halaman untuk sambung.'); })
        .then(function () { jalan = false; window.removeEventListener('beforeunload', tahan); });
    };
  }
  /** Baca PDF (muka surat pertama) atau gambar → {imej: base64 JPEG, lebar, tinggi, kabur} */
  var pdfjs = null;
  function bukaPDF(data) {
    pdfjs = pdfjs || import(new URL('assets/js/vendor/pdf.min.mjs', document.baseURI).href).then(function (m) { m.GlobalWorkerOptions.workerSrc = new URL('assets/js/vendor/pdf.worker.min.mjs', document.baseURI).href; return m; });
    return pdfjs.then(function (m) { return m.getDocument({ data: data }).promise; }).then(function (d) { return d.getPage(1); });
  }
  function pdfKeKanvas(data, panjang, kanvas) {
    return bukaPDF(data).then(function (p) {
      var v = p.getViewport({ scale: 1 }), u = p.getViewport({ scale: panjang / Math.max(v.width, v.height) }), k = kanvas || document.createElement('canvas');
      k.width = Math.round(u.width); k.height = Math.round(u.height);
      return p.render({ canvasContext: k.getContext('2d'), viewport: u, background: '#fff' }).promise.then(function () { return k; });
    });
  }
  function bacaTemplate(fail) {
    var P = 2480, kabur = false, k;   // ≈ 210 dpi pada A4
    if (/pdf$/i.test(fail.type) || /\.pdf$/i.test(fail.name)) k = fail.arrayBuffer().then(function (a) { return pdfKeKanvas(a, P); });
    else {
      var u = URL.createObjectURL(fail);
      k = keImej(u).then(function (i) {
        var pj = Math.max(i.naturalWidth, i.naturalHeight), z = Math.min(1, P / pj), c = document.createElement('canvas'); kabur = pj < 1400;
        c.width = Math.round(i.naturalWidth * z); c.height = Math.round(i.naturalHeight * z);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c;
      }).finally(function () { URL.revokeObjectURL(u); });
    }
    return k.then(function (c) { return keJPEG(c).then(keB64).then(function (b) { return { imej: b, lebar: c.width, tinggi: c.height, kabur: kabur }; }); })
      .catch(function (e) { console.error(e); throw new Error('Fail ini tidak dapat dibaca. Guna PDF, JPG atau PNG.'); });
  }
  /** Fail sijil luar (PDF, atau gambar / tangkap layar) → PDF base64 satu muka surat. PDF asal dikekalkan. */
  function failKePDF(fail) {
    var ralat = function (e) { console.error(e); throw new Error('Fail ini tidak dapat dibaca. Guna PDF, JPG atau PNG.'); };
    if (/pdf$/i.test(fail.type) || /\.pdf$/i.test(fail.name)) return fail.arrayBuffer().then(function (a) { var asal = a.slice(0); return pdfKeKanvas(a, 1200).then(function (k) { return { pdf: new Blob([asal], { type: 'application/pdf' }), kanvas: k }; }); }).catch(ralat);
    return bacaTemplate(fail).then(function (r) { return keImej('data:image/jpeg;base64,' + r.imej).then(function (i) { var k = document.createElement('canvas'); k.width = r.lebar; k.height = r.tinggi; k.getContext('2d').drawImage(i, 0, 0); return { pdf: binaPDF([{ d: bait(atob(r.imej)), w: r.lebar, h: r.tinggi }]), kanvas: k }; }); });
  }
  window.Sijil = { failKePDF: failKePDF, MEDAN: MEDAN, PILIHAN: PILIHAN, TTD_CONTOH: TTD_CONTOH, siap: siap, template: template, keImej: keImej, lukis: lukis, tera: tera, asal: asal, satuPDF: satuPDF, keB64: keB64, dariB64: dariB64,
    simpan: simpan, oleh: oleh, keDrive: keDrive, bacaTemplate: bacaTemplate, pdfKeKanvas: pdfKeKanvas, tarikh: tarikh, ic: ic, kapital: kapital, url: url };
})();
