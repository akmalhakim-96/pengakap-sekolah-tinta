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
  var IKON = {
    sheet: '<rect x="4" y="4" width="16" height="16" rx="1.500"/><path d="M4 9.500h16M4 14.500h16M10 4v16"/>',
    segar: '<path d="M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6"/>', keluar: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9"/>',
    jana: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M12.5 11v6M9.5 14h6"/>', senarai: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', template: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M7 9h10M8.5 12.5h7M7 16h3M14.5 16H17"/>',
    muatnaik: '<path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',
    pelulus: '<circle cx="12" cy="8.5" r="5"/><path d="m9 13-1.5 8 4.5-2.5 4.500 2.500L15 13M10 8.500l1.500 1.500 2.500-3"/>', password: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>'
  };
  function ikon(n) { return '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">' + IKON[n] + '</svg>'; }
  /** Muat semula & Log keluar di kepala halaman (selepas masuk sahaja). */
  function akaun(masuk) {
    var el = $('#akaun'), s = $('[data-segar]', el || document); if (s) s.disabled = false;
    if (!el || !!el.firstChild === masuk) return;
    el.innerHTML = masuk ? '<button type="button" data-segar title="Muat semula" aria-label="Muat semula">' + ikon('segar') + '</button><button type="button" class="akaun-keluar" data-keluar>' + ikon('keluar') + '<span>Log keluar</span></button>' : '';
  }
  window.Asas = { esc: esc, $: $, API: API, simpan: simpan, ambil: ambil, dialog: dialog, notis: notis, ikon: ikon, akaun: akaun, pautanSijil: pautanSijil };
})();
