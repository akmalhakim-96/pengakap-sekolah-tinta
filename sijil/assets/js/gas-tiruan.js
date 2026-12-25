/* Servis Google Apps Script TIRUAN (dalam ingatan). Menjalankan apps-script/Kod.gs yang sebenar untuk mod contoh dan ujian.
   keadaan: { props, cache, helai: {id: {tab: [[…]]}}, fail: {id: {nama, induk, folder, b64, buang}}, emel: [] } — boleh disimpan sebagai JSON. */
(function (root) {
  'use strict';
  function utf8(s) { return Array.from(new TextEncoder().encode(String(s))); }
  function s8(b) { return b.map(function (x) { x &= 255; return x > 127 ? x - 256 : x; }); }
  var K = [], H0 = [];
  (function () {
    var n = 2, f = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
    while (K.length < 64) { for (var p = true, i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); } n++; }
  })();
  function sha(b) {
    var m = b.map(function (x) { return x & 255; }), l = m.length * 8, h = H0.slice(), w = [];
    m.push(128); while (m.length % 64 !== 56) m.push(0);
    for (var i = 7; i >= 0; i--) m.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    for (var o = 0; o < m.length; o += 64) {
      for (i = 0; i < 64; i++) {
        if (i < 16) w[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3];
        else { var a = w[i - 15], b2 = w[i - 2]; w[i] = (w[i - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ (a >>> 3)) + w[i - 7] + ((b2 >>> 17 | b2 << 15) ^ (b2 >>> 19 | b2 << 13) ^ (b2 >>> 10))) | 0; }
      }
      var v = h.slice();
      for (i = 0; i < 64; i++) {
        var e = v[4], c = v[0], t1 = (v[7] + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & v[5]) ^ (~e & v[6])) + K[i] + w[i]) | 0;
        var t2 = (((c >>> 2 | c << 30) ^ (c >>> 13 | c << 19) ^ (c >>> 22 | c << 10)) + ((c & v[1]) ^ (c & v[2]) ^ (v[1] & v[2]))) | 0;
        v = [(t1 + t2) | 0, v[0], v[1], v[2], (v[3] + t1) | 0, v[4], v[5], v[6]];
      }
      h = h.map(function (x, j) { return (x + v[j]) | 0; });
    }
    return h.reduce(function (r, x) { return r.concat([x >>> 24 & 255, x >>> 16 & 255, x >>> 8 & 255, x & 255]); }, []);
  }
  function hmac(m, k) {
    k = k.map(function (x) { return x & 255; }); if (k.length > 64) k = sha(k);
    while (k.length < 64) k.push(0);
    return sha(k.map(function (x) { return x ^ 92; }).concat(sha(k.map(function (x) { return x ^ 54; }).concat(m))));
  }
  function b64(b) { return btoa(b.map(function (x) { return String.fromCharCode(x & 255); }).join('')); }
  function rawak() { var a = new Uint8Array(16); root.crypto.getRandomValues(a); return Array.from(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  function cipta(S) {
    S = S || {}; S.props = S.props || {}; S.cache = S.cache || {}; S.helai = S.helai || {}; S.fail = S.fail || {}; S.emel = S.emel || [];
    function julat(d, r, c, nr, nc) {
      nr = nr || 1; nc = nc || 1;
      var o = {
        getValues: function () { var h = []; for (var i = 0; i < nr; i++) { h.push([]); for (var j = 0; j < nc; j++) { var v = (d[r - 1 + i] || [])[c - 1 + j]; h[i].push(v == null ? '' : v); } } return h; },
        setValues: function (v) {
          if (v.length !== nr || v.some(function (x) { return x.length !== nc; })) throw new Error('Saiz julat tidak sepadan');
          v.forEach(function (b, i) { while (d.length < r + i) d.push([]); b.forEach(function (x, j) { if (/^[=+]/.test(String(x))) throw new Error('Formula ditulis: ' + x); var row = d[r - 1 + i]; while (row.length < c - 1 + j) row.push(''); row[c - 1 + j] = x; }); });
          return o;
        },
        setNumberFormat: function () { return o; }, setBackground: function () { return o; }, setFontWeight: function () { return o; }
      };
      o.getDisplayValues = function () { return o.getValues().map(function (b) { return b.map(String); }); };
      o.setValue = function (v) { return o.setValues([[v]]); };
      return o;
    }
    function helai(d, nama) {
      var sh = {
        getName: function () { return nama; },
        getLastRow: function () { var n = d.length; while (n && !d[n - 1].some(function (x) { return x !== '' && x != null; })) n--; return n; },
        getMaxRows: function () { return Math.max(1000, d.length); }, insertRowsAfter: function () {}, setFrozenRows: function () {},
        getRange: function (r, c, nr, nc) { return julat(d, r, c, nr, nc); },
        getDataRange: function () { return julat(d, 1, 1, sh.getLastRow(), Math.max.apply(null, d.map(function (x) { return x.length; }))); }
      };
      return sh;
    }
    function buku(id) {
      var b = S.helai[id]; if (!b) throw new Error('Sheet tiada: ' + id);
      return { getId: function () { return id; }, getSheetByName: function (n) { return b[n] ? helai(b[n], n) : null; }, getSheets: function () { return Object.keys(b).map(function (n) { return helai(b[n], n); }); }, getSpreadsheetTimeZone: function () { return 'Asia/Kuala_Lumpur'; }, insertSheet: function (n) { b[n] = []; return helai(b[n], n); } };
    }
    function blob(d, jenis, nama) { return { d: d, nama: nama || '', getBytes: function () { return typeof d === 'string' ? s8(utf8(d)) : d; } }; }
    function fail(id) {
      var f = S.fail[id]; if (!f) throw new Error('Fail tiada: ' + id);
      return {
        getId: function () { return id; }, getName: function () { return f.nama; }, getSharingAccess: function () { return f.kongsi || 'PRIVATE'; }, isTrashed: function () { return !!f.buang; }, setTrashed: function (v) { f.buang = v; },
        getBlob: function () { return { getBytes: function () { return { b64: f.b64 }; } }; },
        createFolder: function (n) { return baru({ nama: n, induk: id, folder: true }); },
        createFile: function (b) { return baru({ nama: b.nama, induk: id, b64: b.d.b64 }); },
        getFoldersByName: function (n) { var l = Object.keys(S.fail).filter(function (k) { var x = S.fail[k]; return x.folder && x.induk === id && x.nama === n; }); return { hasNext: function () { return l.length > 0; }, next: function () { return fail(l.shift()); } }; }
      };
    }
    function baru(x) { var id = 'F' + rawak(); S.fail[id] = x; return fail(id); }
    var teksOut = function (t) { var o = { teks: t, setMimeType: function () { return o; } }; return o; };
    var g = { keadaan: S, ambil: function () { throw new Error('tiada rangkaian'); } };   // ujian menggantikan ambil(url, opsyen)
    g.servis = {
        SpreadsheetApp: { openById: buku, getActiveSpreadsheet: function () { return S.tanpaSheet ? null : buku('utama'); }, getUi: function () { throw new Error('tiada UI'); }, flush: function () {} },
        DriveApp: { getFolderById: fail, getFileById: fail, createFolder: function (n) { return baru({ nama: n, induk: '', folder: true }); } },
        PropertiesService: { getScriptProperties: function () { return { getProperty: function (k) { return Object.prototype.hasOwnProperty.call(S.props, k) ? S.props[k] : null; }, setProperty: function (k, v) { S.props[k] = v; } }; } },
        CacheService: { getScriptCache: function () { return {
          get: function (k) { var c = S.cache[k]; return c && c.t > Date.now() ? c.v : null; }, put: function (k, v, s) { S.cache[k] = { v: v, t: Date.now() + s * 1000 }; }, remove: function (k) { delete S.cache[k]; } }; } },
        LockService: { getScriptLock: function () { return { tryLock: function () { return true; }, releaseLock: function () {} }; } },
        Utilities: {
          getUuid: function () { return rawak().replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'); }, sleep: function () {}, newBlob: blob,
          base64Decode: function (s) { return { b64: s }; }, base64Encode: function (b) { return b.b64 != null ? b.b64 : b64(b); },
          DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, computeDigest: function (a, s) { return s8(sha(utf8(s))); }, computeHmacSha256Signature: function (m, k) { return s8(hmac(m, k)); },
          formatDate: function (d) { return new Date(d.getTime() + 288e5).toISOString().slice(0, 19).replace('T', ' '); }
        },
        MailApp: { sendEmail: function (e) { S.emel.push(e); } }, ContentService: { MimeType: { JSON: 1 }, createTextOutput: teksOut },
        UrlFetchApp: { fetch: function (u, o) { return g.ambil(u, o || {}); } },
        ScriptApp: { getOAuthToken: function () { return 'token'; }, getScriptId: function () { return 'SKRIP'; }, getProjectTriggers: function () { return (S.trigger || []).map(function (x) { var p = x.split('@'); return { teks: x, getHandlerFunction: function () { return p[0]; }, getTriggerSource: function () { return p[1] ? 'SPREADSHEETS' : 'CLOCK'; } }; }); }, deleteTrigger: function (t) { S.trigger = S.trigger.filter(function (x) { return x !== t.teks; }); },
          newTrigger: function (f) { var o = { timeBased: function () { return o; }, everyMinutes: function () { return o; }, forSpreadsheet: function (id) { f += '@' + id; return o; }, onEdit: function () { return o; }, create: function () { S.trigger = (S.trigger || []).concat(f); } }; return o; } },
        Session: { getEffectiveUser: function () { return { getEmail: function () { return 'pemilik@contoh.test'; } }; } }, console: { log: function (t) { S.log = t; }, warn: function () {}, error: function (e) { if (!S.senyap) root.console.error(e); } }
    };
    return g;
  }
  /** Muat kod Apps Script atas servis tiruan → { get(params), post(badan), f: {fungsi lain} } */
  function muat(kod, g, fungsi) {
    var n = Object.keys(g.servis), jawab = function (o) { return JSON.parse(o.teks); };
    var bina = new Function(n.join(','), kod + '\n;return {doGet:doGet,doPost:doPost' + (fungsi || []).map(function (f) { return ',' + f + ':' + f; }).join('') + '};');
    var kini = function () { return bina.apply(null, n.map(function (k) { return g.servis[k]; })); };   // setiap permintaan bermula segar, seperti Apps Script
    return { get: function (p) { return jawab(kini().doGet({ parameter: p })); }, post: function (b) { return jawab(kini().doPost({ postData: { contents: JSON.stringify(b) } })); }, panggil: function (f) { return kini()[f](); } };
  }
  root.GasTiruan = { cipta: cipta, muat: muat };
})(typeof globalThis !== 'undefined' ? globalThis : this);
