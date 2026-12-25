/* Pembantu bersama + API. Tanpa API_URL: Kod.gs sebenar dijalankan dalam pelayar dengan murid rekaan (demo.js). */
(function () {
  'use strict';
  var URL_API = window.PENGAKAP.API_URL, mesin = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function skrip(src) { return new Promise(function (ok, gagal) { if ($('script[src="' + src + '"]')) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { gagal(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); }); }
  function contoh() {
    return mesin || (mesin = ['gas-tiruan', 'vendor/qrcode', 'sijil', 'demo'].reduce(function (p, f) { return p.then(function () { return skrip('assets/js/' + f + '.js'); }); }, Promise.resolve())
      .then(function () { return window.Demo.mula(); }).catch(function (e) { mesin = null; throw e; }));
  }
  function semak(r) { if (r.ralat) throw new Error(r.ralat); return r; }
  function jawapan(r) { if (!r.ok) throw new Error('Pelayan tidak menjawab (' + r.status + '). Cuba lagi.'); return r.json().catch(function () { throw new Error('Jawapan pelayan tidak sah. Cuba lagi.'); }); }
  function rangkaian(e) { throw e instanceof TypeError ? new Error('Tiada sambungan internet. Semak dan cuba lagi.') : e; }
  var API = {
    get: function (p) {
      if (!URL_API) return contoh().then(function (m) { return m.get(p); }).then(semak);
      return fetch(URL_API + '?' + new URLSearchParams(p), { cache: 'no-store' }).then(jawapan).catch(rangkaian).then(semak);
    },
    post: function (b) {
      if (!URL_API) return contoh().then(function (m) { return m.post(b); }).then(semak);
      return fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) }).then(jawapan).catch(rangkaian).then(semak);   // text/plain: tiada preflight CORS
    }
  };
  function simpan(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  function ambil(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  /** Dialog dengan butang Tutup. Pulangkan elemen dialog. */
  function dialog(html, lebar) {
    var d = document.createElement('dialog'); d.className = 'dlg' + (lebar ? ' dlg-lebar' : ''); d.innerHTML = html;
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-tutup]')) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); return d;
  }
  function notis(jenis, teks) { return teks ? '<p class="notis notis-' + jenis + '" role="' + (jenis === 'salah' ? 'alert' : 'status') + '">' + esc(teks) + '</p>' : ''; }
  function pautanSijil(t) { return 'sah.html?s=' + t; }
  if (!URL_API) document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div'); b.className = 'bar-contoh';
    b.innerHTML = '<span>Mod contoh, murid rekaan.</span> <span>Kod admin & God Master: <code>contoh-admin</code> / <code>contoh-god</code></span> <span>Password pelulus: <code>contoh-lulus</code></span> <button type="button">Set semula</button>';
    b.querySelector('button').addEventListener('click', function () { contoh().then(function (m) { return m.padam(); }).then(function () { simpan('pg_kod'); simpan('pg_sesi'); location.reload(); }); });
    document.body.prepend(b);
  });
  window.Asas = { esc: esc, $: $, API: API, simpan: simpan, ambil: ambil, dialog: dialog, notis: notis, pautanSijil: pautanSijil };
})();
