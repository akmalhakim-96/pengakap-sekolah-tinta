/* /urus: Sir. Jana sijil, senarai, template, pelulus. */
(function () {
  'use strict';
  var A = window.Asas, J = window.Sijil, $ = A.$, esc = A.esc, app = $('#app');
  var TAB = { sheet: 'Dari Google Sheet', jana: 'Jana sijil', muatnaik: 'Muat naik sijil', senarai: 'Senarai', template: 'Template', pelulus: 'Pelulus', password: 'Password' };
  var TAJUK = {
    sheet: ['Hantar untuk kelulusan', 'Senarai terus daripada Google Sheet nombor sijil. Status di sini dan di Sheet sentiasa sama.'],
    jana: ['Jana sijil', 'Pilih lencana, masukkan nama, kad pengenalan dan no. sijil, kemudian hantar untuk kelulusan.'], muatnaik: ['Muat naik sijil', 'Untuk sijil yang dikeluarkan pihak Pengakap. Terus masuk ke rekod murid tanpa kelulusan.'], senarai: ['Senarai sijil', 'Semua sijil dan status kelulusannya.'],
    template: ['Template sijil', 'Sediakan sekali sahaja. Selepas itu sijil dijana dengan data murid sahaja.'], pelulus: ['Pelulus', 'Sijil diluluskan oleh Pemimpin Unit dahulu, kemudian Guru Besar.'],
    password: ['Password', 'Tukar kod admin dan God Master.']
  };
  var PERLU_VERSI = 3, VERSI_TERKINI = 5;   // bawah PERLU_VERSI: borang ditutup; bawah VERSI_TERKINI: peringatan sahaja
  var STATUS = { 'MENUNGGU PEMIMPIN UNIT': 'Menunggu Pemimpin Unit', 'MENUNGGU GURU BESAR': 'Menunggu Guru Besar', SIAP: 'Siap', DITOLAK: 'Ditolak', BATAL: 'Dibatalkan' };
  var PERANAN = { COORDINATOR: 'Pemimpin Unit', PRINCIPAL: 'Guru Besar' };
  var kod = A.ambil('pg_kod'), D = null, tab = 'jana', mesej = '', sibuk = '', teksDrive = '';
  var G = { lencana: '', tarikh: hariIni(), cara: 'tampal', teks: '', baris: [] };   // borang jana
  var F = { status: '', lencana: '', q: '' }, H = { baris: null, tapis: '', pilih: {}, murid: {}, ic: {} }, E = null, KOD = null, giliran = 0;     // tapisan, penyunting template, kod pelulus

  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function post(b) { return A.API.post(Object.assign({ kod: kod }, b)); }
  function lencana(id) { return D.lencana.filter(function (l) { return l.id === id; })[0]; }
  function salah(e) { sibuk = ''; if (/Kod admin/.test(e.message)) { kod = ''; A.simpan('pg_kod'); D = null; } mesej = A.notis('salah', e.message); render(); window.scrollTo(0, 0); }
  function ambilImej(id) { return post({ action: 'templateImej', id: id }); }
  function muat() { return post({ action: 'urusData' }).then(function (d) { D = d; sibuk = ''; if (!G.lencana) { var l = d.lencana.filter(function (x) { return x.template; })[0]; G.lencana = l ? l.id : ''; } if (d.sheet && !muat.sudah) tab = 'sheet'; muat.sudah = true; render(); drive(); if (tab === 'sheet') muatSheet(); }); }
  var drive = J.keDrive({
    senarai: function () { return D ? D.sijil.filter(function (s) { return s.status === 'SIAP' && !s.drive; }) : []; }, template: function () { return D.template; }, cap: function () { return D.cap; }, ambil: ambilImej,
    hantar: function (t, pdf) { return post({ action: 'sijilFail', t: t, pdf: pdf }).then(function () { D.sijil.forEach(function (s) { if (s.t === t) s.drive = true; }); }); },
    papar: function (x) { teksDrive = x; var el = $('#drive'); if (el) { el.textContent = x; el.hidden = !x; } }
  });
  /** Lukis satu sijil dalam dialog. */
  function pratonton(s, idTemplate, oleh, teksTera) {
    var d = A.dialog('<p class="nota" role="status"></p><canvas class="kanvas"></canvas><div class="tindakan"><button type="button" class="btn btn-hijau" data-tutup>Tutup</button></div>', true);
    Promise.all([J.template(idTemplate, ambilImej), J.siap()]).then(function (r) { var k = $('canvas', d); J.lukis(k, r[0], D.template[idTemplate].susun, s, oleh, 1600); if (teksTera) J.tera(k, teksTera); }).catch(function (e) { $('.nota', d).textContent = e.message; });
  }

  // ---------- DARI GOOGLE SHEET ----------
  var STATUS_SHEET = { sedia: 'Sedia dihantar', perlu: 'Perlu dilengkapkan', pemimpin: 'Menunggu Pemimpin Unit', guru: 'Menunggu Guru Besar', siap: 'Siap', tolak: 'Ditolak', manual: 'Sudah dikeluarkan', batal: 'Dibatalkan' };
  var WARNA_SHEET = { sedia: 'semua', perlu: 'coordinator', pemimpin: 'coordinator', guru: 'principal', siap: 'siap', tolak: 'ditolak', manual: 'batal', batal: 'batal' };
  function kunciSheet(x) { return x.tab + '|' + x.r + '|' + x.no; }
  function bolehHantar(x) {   // yang kurang boleh dilengkapkan di sini: nama daripada calon, kad pengenalan
    var k = kunciSheet(x); if (/^(pemimpin|guru|siap)$/.test(x.jenis)) return false;
    return !x.masalah || (x.calon ? H.murid[k] != null : true) && (/kad pengenalan/i.test(x.masalah) || x.calon ? !!(x.ic && !/12 digit/.test(x.masalah)) || icSah(H.ic[k] || '') : false);
  }
  function muatSheet() {
    return post({ action: 'sheetData' }).then(function (r) { terimaSheet(r); }).catch(function (e) { if (tab === 'sheet') salah(e); });
  }
  /** Senarai baharu daripada Sheet. Pilihan dan isian yang sedang dibuat dikekalkan, kecuali selepas dihantar. */
  function terimaSheet(r, kosongkan) {
    var calon = function (k) { var x = (H.baris || []).filter(function (y) { return kunciSheet(y) === k; })[0], c = x && x.calon && x.calon[H.murid[k]]; return c && c.nama + '|' + c.kelas; }, lama = {};
    Object.keys(H.murid).forEach(function (k) { lama[k] = calon(k); });
    H.baris = r.baris; H.awam = r.awam; H.murid = {}; if (kosongkan) { H.pilih = {}; H.ic = {}; }
    else r.baris.forEach(function (x) { var k = kunciSheet(x); (x.calon || []).forEach(function (c, j) { if (lama[k] && lama[k] === c.nama + '|' + c.kelas) H.murid[k] = j; }); });
    if (tab !== 'sheet') return;
    var f = document.activeElement, i = f && f.getAttribute('data-s-ic'); render(); if (i != null && (f = $('[data-s-ic="' + i + '"]'))) f.focus();
  }
  function pilihanSheet() { return (H.baris || []).filter(function (x) { return H.pilih[kunciSheet(x)] && bolehHantar(x); }); }
  function viewSheet() {
    var buka = '<p><a class="btn btn-teks" target="_blank" rel="noopener" href="' + esc(D.sheet) + '">Buka Google Sheet</a></p>';
    if (!H.baris) return '<p class="kosong">Membaca Google Sheet…</p>' + buka;
    var kira = {}; H.baris.forEach(function (x) { kira[x.jenis] = (kira[x.jenis] || 0) + 1; });
    var l = H.baris.filter(function (x) { return H.tapis ? x.jenis === H.tapis : x.jenis !== 'manual' && x.jenis !== 'batal'; }), sedia = kira.sedia || 0;
    return (H.awam ? A.notis('amaran', 'Google Sheet ini boleh dibuka sesiapa yang ada pautan. Tukar kepada Restricted sebelum mengisi kad pengenalan di dalamnya.') : '') +
      '<div class="jubin jubin-sheet">' + ['sedia', 'perlu', 'pemimpin', 'guru', 'siap', 'tolak', 'manual'].map(function (k) { return '<button type="button" data-sheet="' + k + '" data-warna="' + WARNA_SHEET[k] + '" aria-pressed="' + (H.tapis === k) + '"><b>' + (kira[k] || 0) + '</b><span>' + STATUS_SHEET[k] + '</span></button>'; }).join('') + '</div>' +
      '<section class="panel">' + (sedia ? '<button type="button" class="btn btn-garis btn-kecil" data-pilih-sedia>Pilih semua yang sedia</button>' : '') +
      (l.length ? '<div class="jadual-bekas"><table class="jadual"><thead><tr><th></th><th>Nama</th><th>Lencana</th><th>No. sijil</th><th>Status</th></tr></thead><tbody>' + l.map(barisSheet).join('') + '</tbody></table></div>' : '<p class="kosong">Tiada murid dalam senarai ini.</p>') +
      '<div class="bar-tindakan"><button type="button" class="btn btn-emas btn-besar" data-hantar-sheet></button></div></section>' + buka;
  }
  function barisSheet(x) {
    var i = H.baris.indexOf(x), k = kunciSheet(x), beku = /^(pemimpin|guru|siap)$/.test(x.jenis);
    var calon = !beku && x.calon && x.calon.length ? '<select data-s-calon="' + i + '" aria-label="Pilih murid…"><option value="">Pilih murid…</option>' + x.calon.map(function (c, j) { return '<option data-asal value="' + j + '"' + (H.murid[k] === j ? ' selected' : '') + '>' + esc(c.nama + ' · ' + c.kelas) + '</option>'; }).join('') + '</select>' : '';
    var ic = !beku && (x.calon ? x.calon.length && !x.ic : /kad pengenalan/i.test(x.masalah)) ? '<input data-s-ic="' + i + '" value="' + esc(H.ic[k] || '') + '" placeholder="Kad pengenalan" aria-label="Kad pengenalan" autocomplete="off" spellcheck="false">' : '';
    return '<tr data-s="' + i + '"><td>' + (beku ? '' : '<input type="checkbox" data-s-pilih="' + i + '" aria-label="Pilih"' + (H.pilih[k] && bolehHantar(x) ? ' checked' : '') + (bolehHantar(x) ? '' : ' disabled') + '>') + '</td><td data-l="Nama"><strong data-asal>' + esc(x.nama) + '</strong><small data-asal>' + esc(x.kelas) + '</small>' + calon + ic + '</td><td data-l="Lencana" data-asal>' + esc(x.lencana) + '</td><td data-l="No. sijil" data-asal>' + esc(x.no) + '</td><td data-l="Status"><span class="status status-' + WARNA_SHEET[x.jenis] + '">' + STATUS_SHEET[x.jenis] + '</span>' +
      (x.jenis === 'tolak' || x.jenis === 'batal' ? '<small data-asal>' + esc(x.teks.replace(/^[^·]*· /, '')) + '</small>' : '') + (!beku && x.masalah ? '<em>' + (x.calon && x.calon.length ? 'Nama ini tidak pasti. Pilih murid yang betul.' : esc(x.masalah)) + '</em>' : '') + '</td></tr>';
  }
  /** Tanda semak dan butang sahaja, supaya medan yang sedang ditaip tidak hilang. */
  function kemasSheet() {
    (H.baris || []).forEach(function (x, i) { var c = $('[data-s-pilih="' + i + '"]'); if (c) { c.disabled = !bolehHantar(x); c.checked = !c.disabled && !!H.pilih[kunciSheet(x)]; } });
    var b = $('[data-hantar-sheet]'), n = pilihanSheet().length; if (b) { b.disabled = !n || sibuk === 'sheet'; b.textContent = sibuk === 'sheet' ? 'Menghantar…' : n ? 'Hantar ' + n + ' sijil untuk kelulusan' : 'Pilih murid untuk dihantar'; }
  }
  function hantarSheet() {
    var l = pilihanSheet().slice(0, 100); if (!l.length) return; sibuk = 'sheet'; kemasSheet();
    post({ action: 'sheetHantar', pilih: l.map(function (x) { var k = kunciSheet(x), c = x.calon && x.calon[H.murid[k]]; return { tab: x.tab, r: x.r, no: x.no, nama: x.nama, murid: c || null, ic: H.ic[k] || '' }; }) }).then(function (r) {
      sibuk = ''; mesej = A.notis(r.bil ? 'baik' : 'salah', r.mesej); H.tapis = ''; terimaSheet(r, true); window.scrollTo(0, 0);
      return post({ action: 'urusData' }).then(function (d) { D = d; });
    }).catch(salah);
  }

  // ---------- JANA ----------
  /** luar: true = sijil luar sahaja, false = bertemplate sahaja, tiada = semua */
  function pilihanLencana(v, kosong, luar) {
    var u = {}; D.lencana.filter(function (l) { return luar === undefined || !!l.luar === luar; }).forEach(function (l) { (u[l.unit] = u[l.unit] || []).push(l); });
    return '<option value="">' + kosong + '</option>' + Object.keys(u).map(function (k) { return '<optgroup label="' + esc(k) + '">' + u[k].map(function (l) { return '<option data-asal value="' + esc(l.id) + '"' + (l.id === v ? ' selected' : '') + '>' + esc(l.unit + ' · ' + l.nama) + (l.template || l.luar ? '' : ' (–)') + '</option>'; }).join('') + '</optgroup>'; }).join('');
  }
  function viewJana() {
    if (lapuk()) return '';
    var l = lencana(G.lencana), ada = l && l.template, n = G.baris.length;
    return (D.ralatMurid ? A.notis('salah', D.ralatMurid) : '') + '<section class="panel"><h2 class="langkah"><b>1</b><span>Lencana dan tarikh</span></h2><div class="borang-jana"><div><label for="g-lencana">Lencana</label><select id="g-lencana">' + pilihanLencana(G.lencana, 'Pilih lencana', false) + '</select></div><div><label for="g-tarikh">Tarikh pada sijil</label><input id="g-tarikh" type="date" value="' + esc(G.tarikh) + '"></div></div>' +
      (l && !ada ? '<div class="notis notis-amaran"><span>Lencana ini belum ada template.</span> <button type="button" class="btn btn-garis btn-kecil" data-edit="' + esc(l.id) + '">Sediakan template</button></div>' : '') + '</section>' +
      (ada ? '<section class="panel"><h2 class="langkah"><b>2</b><span>Masukkan murid</span></h2><div class="segmen" role="group"><button type="button" data-cara="tampal" aria-pressed="' + (G.cara === 'tampal') + '">Tampal dari Excel</button><button type="button" data-cara="satu" aria-pressed="' + (G.cara === 'satu') + '">Seorang</button></div>' +
        (G.cara === 'tampal' ? '<form id="f-tampal"><label for="g-teks" class="nota">Salin terus dari Excel atau Google Sheet: nama, kad pengenalan, no. sijil dan tarikh lulus dikenal pasti sendiri.</label><textarea id="g-teks" rows="5" spellcheck="false" placeholder="NAMA&#9;KAD PENGENALAN&#9;NO SIJIL&#9;TARIKH LULUS">' + esc(G.teks) + '</textarea><button class="btn btn-hijau" type="submit"' + (sibuk ? ' disabled' : '') + '>' + (sibuk === 'padan' ? 'Menyemak…' : 'Semak nama') + '</button></form>'
          : '<form id="f-satu" class="satu"><div><label for="g-nama">Nama murid</label><input id="g-nama" list="murid" autocomplete="off" spellcheck="false" placeholder="Taip atau pilih nama murid" required></div><div><label for="g-ic">Kad pengenalan</label><input id="g-ic" autocomplete="off" spellcheck="false"></div><div><label for="g-no">No. sijil</label><input id="g-no" autocomplete="off" spellcheck="false" required></div><button class="btn btn-hijau" type="submit"' + (sibuk ? ' disabled' : '') + '>Tambah</button></form>') + '</section>' +
        (n ? '<section class="panel"><div class="tajuk"><h2 class="langkah"><b>3</b><span>Semak dan hantar</span> <small>' + n + ' murid</small></h2><button type="button" class="btn btn-teks" data-kosong>Kosongkan senarai</button></div><div class="jadual-bekas"><table class="jadual"><thead><tr><th>Nama</th><th>Kelas</th>' + (l.butir ? '<th>Nama kepandaian</th>' : '') + '<th>Kad pengenalan</th><th>No. sijil</th><th>Tarikh</th><th></th></tr></thead><tbody>' + G.baris.map(barisJana).join('') + '</tbody></table></div>' +
          '<div class="bar-tindakan"><div class="tindakan"><button type="button" class="btn btn-emas btn-besar" data-hantar' + (sibuk ? ' disabled' : '') + '>' + (sibuk === 'jana' ? 'Menghantar…' : 'Hantar ' + n + ' sijil untuk kelulusan') + '</button></div></div></section>' : '') : '') +
      '<datalist id="murid">' + D.murid.map(function (m) { return '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>'; }).join('') + '</datalist>';
  }
  function barisJana(r, i) {
    var nama = r.nama ? '<strong data-asal>' + esc(r.nama) + '</strong>' : r.calon.length
      ? '<select data-calon="' + i + '" aria-label="Pilih murid…"><option value="">Pilih murid…</option>' + r.calon.map(function (c, j) { return '<option data-asal value="' + j + '">' + esc(c.nama + ' · ' + c.kelas) + '</option>'; }).join('') + '</select><small data-asal>' + esc(r.taip) + '</small>'
      : '<input data-taip="' + i + '" list="murid" value="' + esc(r.taip) + '" aria-label="Betulkan nama">';
    return '<tr data-baris="' + i + '" class="' + kelasBaris(r) + '"><td data-l="Nama">' + nama + '<div class="ralat-baris">' + ralatBaris(r, i) + '</div></td><td data-l="Kelas" data-asal>' + esc(r.kelas || '') + '</td>' +
      (lencana(G.lencana).butir ? '<td data-l="Kepandaian"><input data-butir="' + i + '" value="' + esc(r.butir) + '" autocomplete="off" spellcheck="false" aria-label="Nama kepandaian" placeholder="cth. KOLEKSI HOBI"></td>' : '') + '<td data-l="Kad pengenalan"><input data-ic="' + i + '" value="' + esc(J.ic(r.ic)) + '" autocomplete="off" spellcheck="false" aria-label="Kad pengenalan"></td><td data-l="No. sijil"><input data-no="' + i + '" value="' + esc(r.no) + '" autocomplete="off" spellcheck="false" aria-label="No. sijil"></td><td data-l="Tarikh"><input type="date" data-tarikh="' + i + '" value="' + esc(r.tarikh || G.tarikh) + '" aria-label="Tarikh"></td><td class="jadual-aksi"><button type="button" class="btn btn-garis btn-kecil" data-pra="' + i + '"' + (r.nama ? '' : ' disabled') + '>Pratonton</button><button type="button" class="btn btn-teks btn-kecil" data-buang="' + i + '">Buang</button></td></tr>';
  }
  function kelasBaris(r) { return r.ralat ? 'baris-salah' : r.muat === false ? 'baris-amaran' : ''; }
  function ralatBaris(r, i) {
    var x = r.ralat;
    return x ? '<em>' + esc(x.mesej) + '</em>' + (x.jenis === 'ulang' ? '<label class="semak"><input type="checkbox" data-ulang="' + i + '"> <span>Teruskan juga</span></label>' : '') : r.muat === false ? '<em>Nama terlalu panjang untuk kotak nama pada template.</em>' : '';
  }
  /** Kemas kini tanda ralat tanpa melukis semula jadual (kursor dan klik tidak hilang). */
  function kemasBaris() { G.baris.forEach(function (r, i) { var t = $('[data-baris="' + i + '"]'); if (t) { t.className = kelasBaris(r); $('.ralat-baris', t).innerHTML = ralatBaris(r, i); } }); }
  /** Semakan di pelayar untuk maklum balas segera; pelayan menyemak semula semuanya. */
  function semak() {
    var no = {}, siap = {};
    D.sijil.forEach(function (s) { if (s.lid === G.lencana && s.status !== 'BATAL') { no[s.no] = s.nama; siap[s.nama + '|' + s.kelas + '|' + (s.butir || '')] = 1; } });
    var kira = {}; G.baris.forEach(function (r) { var n = r.no.trim().toUpperCase(); if (n) kira[n] = (kira[n] || 0) + 1; }); var perlu = (lencana(G.lencana) || {}).butir;
    G.baris.forEach(function (r) {
      var n = r.no.replace(/\s+/g, ' ').trim().toUpperCase();
      r.ralat = !r.nama ? { jenis: 'nama', mesej: r.calon.length ? 'Nama ini tidak pasti. Pilih murid yang betul.' : 'Tiada dalam master list' } : !n ? { jenis: 'no', mesej: 'Isi no. sijil.' } : !icSah(r.ic) ? { jenis: 'ic', mesej: r.ic.trim() ? 'Kad pengenalan mesti 12 digit (atau no. pasport).' : 'Isi no. kad pengenalan.' } : perlu && !r.butir.trim() ? { jenis: 'butir', mesej: 'Isi nama kepandaian.' } : no[n] ? { jenis: 'no', mesej: 'No. sijil ini sudah digunakan untuk ' + no[n] + '.' } : kira[n] > 1 ? { jenis: 'no', mesej: 'No. sijil berulang dalam senarai ini.' }
        : siap[r.nama + '|' + r.kelas + '|' + (perlu ? r.butir.trim().toUpperCase() : '')] && !r.ulang ? { jenis: 'ulang', mesej: 'Murid ini sudah ada sijil lencana ini.' } : null;
    });
  }
  function icSah(s) { s = String(s).toUpperCase().replace(/[\s\-]/g, ''); return /^\d+$/.test(s) ? s.length === 12 : /^[A-Z0-9]{6,15}$/.test(s) && /\d/.test(s); }
  /** Kad pengenalan murid yang sudah pernah dimasukkan (nama unik dalam master list). */
  function icLama(m) {
    if (!m || D.murid.filter(function (x) { return x[0] === m.nama; }).length !== 1) return '';
    var l = D.sijil.filter(function (s) { return s.nama === m.nama && s.ic; }); return l.length ? l[l.length - 1].ic : '';
  }
  function semakMuat() {   // nama panjang yang tidak muat dalam kotak template
    var l = lencana(G.lencana); if (!l || !l.template || !G.baris.length) return Promise.resolve();
    return Promise.all([J.template(l.template, ambilImej), J.siap()]).then(function (r) { var k = document.createElement('canvas'), ubah = false; G.baris.forEach(function (b) { if (!b.nama) return; var m = J.lukis(k, r[0], D.template[l.template].susun, { nama: b.nama, kelas: b.kelas, butir: b.butir, ic: b.ic, no: b.no, tarikh: b.tarikh || G.tarikh }, {}, 800).indexOf('nama') < 0; if (m !== b.muat) { b.muat = m; ubah = true; } }); if (ubah) kemasBaris(); }).catch(function (e) { console.warn(e); });
  }
  function padan(l) {   // l: [{nama, no}] → tambah ke senarai
    sibuk = 'padan'; render();
    return post({ action: 'padan', nama: l.map(function (x) { return x.nama; }) }).then(function (r) {
      sibuk = ''; r.hasil.forEach(function (h, i) { G.baris.push({ taip: l[i].nama, no: l[i].no, nama: h.murid ? h.murid.nama : '', kelas: h.murid ? h.murid.kelas : '', calon: h.calon || [], tarikh: l[i].tarikh || '', butir: l[i].butir || '', ic: l[i].ic || icLama(h.murid), ulang: false }); });
      G.teks = ''; semak(); render(); semakMuat();
    }).catch(salah);
  }
  function hantar() {
    semak(); if (G.baris.some(function (r) { return !(r.tarikh || G.tarikh); })) { mesej = A.notis('salah', 'Pilih tarikh sijil.'); render(); window.scrollTo(0, 0); return; }
    if (G.baris.some(function (r) { return r.ralat; })) { mesej = A.notis('salah', 'Baris bertanda merah perlu dibetulkan dahulu.'); render(); var b = $('.baris-salah'); if (b) b.scrollIntoView({ block: 'center' }); return; }
    sibuk = 'jana'; render();
    post({ action: 'jana', lencana: G.lencana, tarikh: G.tarikh, senarai: G.baris.map(function (r) { return { nama: r.nama, kelas: r.kelas, no: r.no, tarikh: r.tarikh, butir: r.butir, ic: r.ic, ulang: r.ulang }; }) }).then(function (r) {
      if (r.salah) { sibuk = ''; r.salah.forEach(function (x) { G.baris[x.i].ralat = x; }); mesej = A.notis('salah', 'Baris bertanda merah perlu dibetulkan dahulu.'); render(); return; }
      G.baris = []; mesej = A.notis('baik', r.mesej); tab = 'senarai'; F = { status: 'MENUNGGU PEMIMPIN UNIT', lencana: '', q: '' }; return muat().then(function () { window.scrollTo(0, 0); });
    }).catch(salah);
  }

  // ---------- MUAT NAIK SIJIL LUAR ----------
  function viewMuatNaik() {
    if (lapuk()) return '';
    return '<form class="panel" id="f-luar"><div class="borang-jana"><div><label for="l-lencana">Lencana</label><select id="l-lencana" required>' + pilihanLencana('', 'Pilih lencana', true) + '</select></div><div><label for="l-tarikh">Tarikh sijil</label><input id="l-tarikh" type="date" value="' + hariIni() + '" required></div></div>' +
      '<div class="borang-jana"><div><label for="l-nama">Nama murid</label><input id="l-nama" list="murid3" autocomplete="off" spellcheck="false" placeholder="Taip atau pilih nama murid" required><datalist id="murid3">' + D.murid.map(function (m) { return '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>'; }).join('') + '</datalist></div><div><label for="l-kelas">Kelas</label><select id="l-kelas" required></select></div></div>' +
      '<div class="borang-jana sama"><div><label for="l-ic">Kad pengenalan</label><input id="l-ic" autocomplete="off" spellcheck="false" required></div><div><label for="l-no">No. sijil (jika ada)</label><input id="l-no" autocomplete="off" spellcheck="false"></div></div>' +
      '<label class="letak"><input id="l-fail" type="file" accept=".pdf,image/jpeg,image/png,image/webp"><strong>Pilih gambar atau PDF sijil</strong><span>Tangkap layar pun boleh. Boleh juga tampal dengan Ctrl+V.</span></label><div id="l-pra"></div><div id="l-mesej"></div><button class="btn btn-emas btn-besar" type="submit" disabled>Simpan ke rekod murid</button></form>';
  }
  var LUAR = null;   // {pdf, kanvas}
  function luarKelas() {
    var n = $('#l-nama').value.replace(/\s+/g, ' ').trim().toUpperCase(), l = D.murid.filter(function (m) { return m[0] === n; });
    $('#l-kelas').innerHTML = l.map(function (m) { return '<option data-asal>' + esc(m[1]) + '</option>'; }).join('');
    if (l.length === 1 && !$('#l-ic').value) $('#l-ic').value = J.ic(icLama({ nama: n }));
  }
  function luarFail(f) {
    var b = $('#f-luar [type=submit]'), p = $('#l-pra'); LUAR = null; b.disabled = true; $('#l-mesej').innerHTML = ''; p.innerHTML = '<p class="nota">Membaca fail…</p>';
    J.failKePDF(f).then(function (r) { if (!$('#l-pra')) return; LUAR = r; r.kanvas.className = 'kanvas'; p.innerHTML = ''; p.appendChild(r.kanvas); b.disabled = false; }).catch(function (e) { p.innerHTML = A.notis('salah', e.message); });
  }
  function luarHantar() {
    var b = $('#f-luar [type=submit]'), v = function (n) { return $('#l-' + n).value; }, m = $('#l-mesej');
    if (!LUAR) return; if (!v('kelas')) { m.innerHTML = A.notis('salah', 'Pilih nama daripada master list.'); return; }
    var ulang = $('#l-ulang'), data = { action: 'muatNaik', lencana: v('lencana'), nama: v('nama'), kelas: v('kelas'), ic: v('ic'), no: v('no'), tarikh: v('tarikh'), ulang: !!(ulang && ulang.checked) };
    b.disabled = true; b.textContent = 'Menyimpan…'; m.innerHTML = '';
    var semula = function () { b.disabled = false; b.textContent = 'Simpan ke rekod murid'; };
    J.keB64(LUAR.pdf).then(function (p) { return post(Object.assign(data, { pdf: p })); }).then(function (r) {
      if (r.salah) { semula(); m.innerHTML = A.notis('salah', r.salah[0].mesej) + (r.salah[0].jenis === 'ulang' ? '<label class="semak"><input type="checkbox" id="l-ulang"> <span>Teruskan juga</span></label>' : ''); return; }
      LUAR = null; mesej = A.notis('baik', r.mesej); tab = 'senarai'; F = { status: 'SIAP', lencana: '', q: '' }; return muat().then(function () { window.scrollTo(0, 0); });
    }).catch(function (e) { semula(); m.innerHTML = A.notis('salah', e.message); });
  }
  document.addEventListener('paste', function (e) { var f = $('#f-luar') && e.clipboardData && e.clipboardData.files[0]; if (f) { e.preventDefault(); luarFail(f); } });

  // ---------- SENARAI ----------
  function tapis() { var q = F.q.trim().toUpperCase(); return D.sijil.filter(function (s) { return (F.status ? s.status === F.status : s.status !== 'BATAL') && (!F.lencana || s.lid === F.lencana) && (!q || (s.nama + ' ' + s.no + ' ' + s.kelas).indexOf(q) >= 0); }).reverse(); }
  function viewSenarai() {
    var kira = {}, l = tapis(); D.sijil.forEach(function (s) { kira[s.status] = (kira[s.status] || 0) + 1; });
    return '<div class="jubin">' + [['', 'Semua', D.sijil.length - (kira.BATAL || 0)]].concat(Object.keys(STATUS).map(function (k) { return [k, STATUS[k], kira[k] || 0]; })).map(function (x) { return '<button type="button" data-status="' + x[0] + '" data-warna="' + ({ '': 'semua', 'MENUNGGU PEMIMPIN UNIT': 'coordinator', 'MENUNGGU GURU BESAR': 'principal' }[x[0]] || x[0].toLowerCase()) + '" aria-pressed="' + (F.status === x[0]) + '"><b>' + x[2] + '</b><span>' + x[1] + '</span></button>'; }).join('') + '</div><section class="panel">' +
      '<div class="borang-jana"><input id="f-q" type="search" placeholder="Cari nama atau no. sijil" aria-label="Cari nama atau no. sijil" value="' + esc(F.q) + '"><select id="f-lencana" aria-label="Lencana">' + pilihanLencana(F.lencana, 'Semua lencana') + '</select></div><div id="senarai">' + jadualSenarai(l) + '</div></section>' + (D.folder ? '<p><a class="btn btn-teks" target="_blank" rel="noopener" href="' + esc(D.folder) + '">Buka folder Google Drive</a></p>' : '');
  }
  function jadualSenarai(l) {
    if (!l.length) return '<p class="kosong">Tiada sijil dalam senarai ini.</p>';
    return '<div class="jadual-bekas"><table class="jadual"><thead><tr><th>Nama</th><th>Lencana</th><th>No. sijil</th><th>Status</th><th></th></tr></thead><tbody>' + l.slice(0, 200).map(function (s) {
      return '<tr><td data-l="Nama" data-asal><strong>' + esc(s.nama) + '</strong><small>' + esc(s.kelas) + '</small></td><td data-l="Lencana" data-asal>' + esc(s.unit + ' · ' + s.lencana.replace(/^Lencana /, '') + (s.butir ? ' · ' + s.butir : '')) + '</td><td data-l="No. sijil" data-asal>' + esc(s.no) + '</td><td data-l="Status"><span class="status status-' + ({ 'MENUNGGU PEMIMPIN UNIT': 'coordinator', 'MENUNGGU GURU BESAR': 'principal' }[s.status] || s.status.toLowerCase()) + '">' + STATUS[s.status] + '</span>' + (s.sebab ? '<small data-asal>' + esc(s.sebab) + '</small>' : '') + '</td><td class="jadual-aksi">' +
        '<button type="button" class="btn btn-garis btn-kecil" data-lihat="' + s.t + '">Lihat</button>' + (s.status === 'DITOLAK' ? '<button type="button" class="btn btn-hijau btn-kecil" data-betul="' + s.t + '">Betulkan</button>' : '') + (s.status !== 'BATAL' ? '<button type="button" class="btn btn-teks btn-kecil" data-batal="' + s.t + '">Batalkan</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (l.length > 200 ? '<p class="nota">200 daripada ' + l.length + '</p>' : '');
  }
  function sijil(t) { return D.sijil.filter(function (s) { return s.t === t; })[0]; }
  function dlgBetul(s) {
    var d = A.dialog('<form><h2>Betulkan dan hantar semula</h2>' + A.notis('amaran', s.sebab) + '<label for="b-nama">Nama murid</label><input id="b-nama" list="murid2" value="' + esc(s.nama) + '" autocomplete="off" required><datalist id="murid2">' + D.murid.map(function (m) { return '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>'; }).join('') + '</datalist><div id="b-kelas"></div><label for="b-ic">Kad pengenalan</label><input id="b-ic" value="' + esc(J.ic(s.ic)) + '" autocomplete="off" required><label for="b-no">No. sijil</label><input id="b-no" value="' + esc(s.no) + '" autocomplete="off" required>' + ((lencana(s.lid) || {}).butir ? '<label for="b-butir">Nama kepandaian</label><input id="b-butir" value="' + esc(s.butir) + '" autocomplete="off" required>' : '') + '<label for="b-tarikh">Tarikh pada sijil</label><input id="b-tarikh" type="date" value="' + esc(s.tarikh) + '" required><div id="b-mesej"></div><div class="tindakan"><button class="btn btn-hijau" type="submit">Hantar semula</button><button type="button" class="btn btn-garis" data-tutup>Batal</button></div></form>');
    var ulang = false, kelas = function () {
      var n = $('#b-nama', d).value.replace(/\s+/g, ' ').trim().toUpperCase(), l = D.murid.filter(function (m) { return m[0] === n; });
      $('#b-kelas', d).innerHTML = l.length ? '<label for="b-k">Kelas</label><select id="b-k">' + l.map(function (m) { return '<option data-asal' + (m[1] === s.kelas ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') + '</select>' : A.notis('amaran', 'Pilih nama daripada master list.');
    };
    kelas(); $('#b-nama', d).addEventListener('input', kelas);
    d.addEventListener('change', function (e) { if (e.target.id === 'b-ulang') ulang = e.target.checked; });
    $('form', d).addEventListener('submit', function (e) {
      e.preventDefault(); var k = $('#b-k', d); if (!k) return; var b = $('button[type=submit]', d); b.disabled = true;
      post({ action: 'betulkan', t: s.t, nama: $('#b-nama', d).value, kelas: k.value, no: $('#b-no', d).value, tarikh: $('#b-tarikh', d).value, butir: ($('#b-butir', d) || {}).value || '', ic: $('#b-ic', d).value, ulang: ulang }).then(function (r) {
        if (r.salah) { b.disabled = false; $('#b-mesej', d).innerHTML = A.notis('salah', r.salah[0].mesej) + (r.salah[0].jenis === 'ulang' ? '<label class="semak"><input type="checkbox" id="b-ulang"> <span>Teruskan juga</span></label>' : ''); return; }
        d.close(); mesej = A.notis('baik', r.mesej); return muat();
      }).catch(function (x) { b.disabled = false; $('#b-mesej', d).innerHTML = A.notis('salah', x.message); });
    });
  }
  function dlgBatal(s) {
    var god = s.status === 'SIAP', d = A.dialog('<form><h2>Batalkan sijil ini?</h2><p data-asal><strong>' + esc(s.nama) + '</strong><br>' + esc(s.lencana + (s.no ? ' · ' + s.no : '')) + '</p><p class="nota">Kod QR akan menunjukkan sijil ini dibatalkan. Tindakan ini tidak boleh diundur.</p><label for="x-sebab">Sebab (pilihan)</label><input id="x-sebab" maxlength="200">' + (god ? '<label for="x-god">Password God Master</label><input id="x-god" type="password" autocomplete="off" required>' : '') + '<div id="x-mesej"></div><div class="tindakan"><button class="btn btn-merah" type="submit">Ya, batalkan</button><button type="button" class="btn btn-garis" data-tutup>Tutup</button></div></form>');
    $('form', d).addEventListener('submit', function (e) { e.preventDefault(); var b = $('button[type=submit]', d); b.disabled = true; post({ action: 'batal', t: s.t, sebab: $('#x-sebab', d).value, godMaster: god ? $('#x-god', d).value : '' }).then(function (r) { d.close(); mesej = A.notis('baik', r.mesej); return muat(); }).catch(function (x) { b.disabled = false; $('#x-mesej', d).innerHTML = A.notis('salah', x.message); }); });
  }

  // ---------- TEMPLATE ----------
  function viewTemplate() {
    if (E) return viewSunting();
    var u = {}; D.lencana.forEach(function (l) { if (!l.luar) (u[l.unit] = u[l.unit] || []).push(l); });
    var UNIT = { PKK: 'Pengakap Kanak-Kanak (PKK)', PM: 'Pengakap Muda (PM)' };
    return '<div class="dua-lajur">' + Object.keys(u).map(function (k) {
      return '<section class="panel"><h2 data-asal>' + esc(UNIT[k] || k) + '</h2><p class="nota kemajuan"><span>' + u[k].filter(function (l) { return l.template; }).length + ' daripada ' + u[k].length + '</span></p><ul class="baris">' + u[k].map(function (l) { return '<li><span><strong data-asal>' + esc(l.nama) + '</strong><small class="' + (l.template ? 'ada' : '') + '">' + (l.template ? 'Ada template' : 'Belum ada') + '</small></span><button type="button" class="btn ' + (l.template ? 'btn-garis' : 'btn-hijau') + ' btn-kecil" data-edit="' + esc(l.id) + '">' + (l.template ? 'Sunting' : 'Muat naik') + '</button></li>'; }).join('') + '</ul></section>';
    }).join('') + '</div>';
  }
  function viewSunting() {
    var l = lencana(E.id), ada = E.imej;
    return '<button type="button" class="btn btn-teks kembali" data-balik>‹ <span>Semua template</span></button><div class="tajuk"><h1 data-asal>' + esc(l.unit + ' · ' + l.nama) + '</h1><div class="tindakan"><label class="btn ' + (ada ? 'btn-garis' : 'btn-hijau') + ' btn-fail"><span>' + (ada ? 'Tukar template' : 'Muat naik template') + '</span><input id="e-fail" type="file" accept=".pdf,image/jpeg,image/png,image/webp"></label>' + (ada ? '<button type="button" class="btn btn-emas" data-simpan-t' + (E.ubah && !sibuk ? '' : ' disabled') + '>' + (sibuk === 'template' ? 'Menyimpan…' : 'Simpan template') + '</button>' : '') + '</div></div>' +
      '<p class="nota">' + (ada ? 'Seret kotak ke tempatnya. Tarik penjuru untuk ubah saiz.' : 'PDF, JPG atau PNG. Template kosong, tanpa nama murid.') + '</p>' + (E.kabur ? A.notis('amaran', 'Gambar ini kecil dan mungkin kabur apabila dicetak.') : '') + (E.muat ? '<p class="kosong">Membaca template…</p>' : '') + '<div id="susun"></div>';
  }
  function bukaSusun() {
    var el = $('#susun'); if (!el || !E.imej) return;
    E.alat = window.Susun.buka(el, { imej: E.imej, susun: E.susun, ubah: function () { E.ubah = true; var b = $('[data-simpan-t]'); if (b) b.disabled = false; } });
  }
  function sunting(id) {
    var l = lencana(id), t = l.template; tab = 'template'; E = { id: id, susun: t ? D.template[t].susun : J.asal(), imej: null, baru: null, muat: !!t }; render(); window.scrollTo(0, 0);
    if (t) J.template(t, ambilImej).then(function (i) { if (E && E.id === id) { E.imej = i; E.muat = false; render(); } }).catch(function (e) { if (E && E.id === id) { E.muat = false; } salah(e); });
  }
  function failBaru(f) {
    var id = E.id; if (E.alat) E.susun = E.alat.susun(); E.muat = true; E.imej = null; render();
    J.bacaTemplate(f).then(function (r) { return J.keImej('data:image/jpeg;base64,' + r.imej).then(function (i) { if (E && E.id === id) { E.imej = i; E.baru = r; E.kabur = r.kabur; E.ubah = true; E.muat = false; render(); } }); }).catch(function (e) { E.muat = false; salah(e); });
  }
  function simpanTemplate() {
    E.susun = E.alat.susun(); sibuk = 'template'; var b = $('[data-simpan-t]'); b.disabled = true; b.textContent = 'Menyimpan…';
    post(Object.assign({ action: 'templateSimpan', lencana: E.id, susun: E.susun }, E.baru || {})).then(function (r) { G.lencana = E.id; E = null; mesej = A.notis('baik', r.mesej); return muat(); }).then(function () { window.scrollTo(0, 0); }).catch(function (e) { sibuk = ''; mesej = A.notis('salah', e.message); render(); window.scrollTo(0, 0); });
  }
  function bolehTinggal() { return !(E && E.ubah) || window.confirm('Perubahan belum disimpan. Tinggalkan?'); }

  // ---------- PELULUS ----------
  function viewPelulus() {
    var asas = location.href.replace(/[^/]*$/, '');
    return '<div class="dua-lajur">' + Object.keys(PERANAN).map(function (p) {
      var o = D.pelulus[p], st = o.aktif ? (o.nama && o.ttd ? 'Sedia meluluskan' : 'Belum isi nama dan tandatangan') : o.kod ? 'Menunggu pelulus guna kod' : 'Belum aktif', k = KOD && KOD.p === p ? KOD : null;
      return '<section class="panel pelulus"><div class="pelulus-kepala"><b>' + (p === 'PRINCIPAL' ? 2 : 1) + '</b><h2>' + PERANAN[p] + '</h2></div><p><span class="status status-' + (o.aktif && o.nama && o.ttd ? 'siap' : 'coordinator') + '">' + st + '</span></p>' + (o.nama ? '<p data-asal><strong>' + esc(o.nama) + '</strong></p>' : '') + (o.ttd ? '<svg class="ttd-kecil" viewBox="0 0 400 130" aria-hidden="true"><path d="' + esc(o.ttd) + '"/></svg>' : '') +
        (k ? '<p class="nota">Kod sekali guna, sah 7 hari. Ia tidak dipapar lagi selepas ini.</p><p class="kod-besar"><code>' + esc(k.kod) + '</code><button type="button" class="btn btn-garis btn-kecil" data-salin="' + esc(k.kod) + '">Salin</button></p>' : '') +
        '<form data-emel="' + p + '"><label for="em-' + p + '">Emel pelulus</label><input id="em-' + p + '" type="email" autocomplete="off" value="' + esc(k ? k.emel : o.emel) + '" placeholder="nama@sekolahtinta.edu.my" required><p class="nota">Kod dihantar ke emel ini. Pelulus juga dimaklumkan di sini apabila ada sijil menunggu.</p><button class="btn btn-hijau" type="submit">' + (k ? 'Hantar semula kod ini' : 'Jana & hantar kod ke emel') + '</button></form>' +
        (k ? '' : '<button type="button" class="btn btn-teks" data-kod="' + p + '">Jana kod tanpa emel</button>') + '</section>';
    }).join('') + '</div><p class="nota"><span>Halaman kelulusan</span>: <code>' + esc(asas) + 'lulus.html</code> <button type="button" class="btn btn-teks btn-kecil" data-salin="' + esc(asas) + 'lulus.html">Salin pautan</button></p>';
  }
  function hantarKod(p, emel, k) { return post({ action: 'pelulusEmel', peranan: p, emel: emel, kodSekali: k }); }
  /** Jana kod (God Master); jika emel diisi, terus hantar. Kod kekal dipapar supaya tidak hilang jika emel gagal. */
  function dlgKod(p, emel) {
    var o = D.pelulus[p], d = A.dialog('<form><h2>' + PERANAN[p] + '</h2>' + (emel ? '<p data-asal>' + esc(emel) + '</p>' : '') + (o.aktif || o.kod ? '<p class="nota">Pelulus akan mula semula: password, nama dan tandatangan lama dipadam. Sijil yang sudah diluluskan tidak berubah.</p>' : '') + '<label for="k-god">Password God Master</label><input id="k-god" type="password" autocomplete="off" required><div id="k-mesej"></div><div class="tindakan"><button class="btn btn-hijau" type="submit">' + (emel ? 'Hantar kod' : 'Jana kod') + '</button><button type="button" class="btn btn-garis" data-tutup>Batal</button></div></form>');
    $('form', d).addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('button[type=submit]', d); b.disabled = true; b.textContent = 'Menghantar…';
      post({ action: 'pelulusKod', peranan: p, godMaster: $('#k-god', d).value }).then(function (r) {
        KOD = { p: p, kod: r.kod, emel: emel || o.emel };
        return (emel ? hantarKod(p, emel, r.kod).then(function (x) { mesej = A.notis('baik', x.mesej); }, function (x) { mesej = A.notis('salah', x.message); }) : Promise.resolve()).then(function () { d.close(); return muat(); });
      }).catch(function (x) { b.disabled = false; b.textContent = emel ? 'Hantar kod' : 'Jana kod'; $('#k-mesej', d).innerHTML = A.notis('salah', x.message); });
    });
  }

  // ---------- PASSWORD (God Master) ----------
  function medanRahsia(j) {
    var god = j === 'GOD_MASTER';
    return '<label for="r-god-' + j + '">' + (god ? 'God Master sekarang' : 'Password God Master') + '</label><input id="r-god-' + j + '" name="god" type="password" autocomplete="off" required><label for="r-baru-' + j + '">' + (god ? 'God Master baharu' : 'Kod admin baharu') + '</label><input id="r-baru-' + j + '" name="baru" type="password" autocomplete="new-password" minlength="8" required><label for="r-ulang-' + j + '">Taip sekali lagi</label><input id="r-ulang-' + j + '" name="ulang" type="password" autocomplete="new-password" minlength="8" required><div class="r-mesej"></div>';
  }
  function viewPassword() {
    return '<div class="dua-lajur"><form class="panel" data-rahsia="KOD_ADMIN"><h2>Tukar kod admin</h2><p class="nota">Untuk masuk ke halaman Urus sijil.</p>' + medanRahsia('KOD_ADMIN') + '<button class="btn btn-hijau" type="submit">Tukar kod admin</button></form>' +
      '<form class="panel" data-rahsia="GOD_MASTER"><h2>Tukar God Master</h2><p class="nota">Untuk batal sijil siap, jana kod pelulus dan tukar password di sini.</p>' + medanRahsia('GOD_MASTER') + '<button class="btn btn-hijau" type="submit">Tukar God Master</button></form></div><p class="nota">Minimum 8 aksara. Jika terlupa God Master, tetapkan semula dalam Google Sheet: menu Sijil Pengakap › Tetapkan God Master.</p>';
  }
  /** siap(kod admin baharu | '') selepas berjaya */
  function tukarRahsia(f, siap) {
    var j = f.getAttribute('data-rahsia'), v = f.elements, b = $('button[type=submit]', f), m = $('.r-mesej', f), baru = v.baru.value.trim();
    if (baru !== v.ulang.value.trim()) { m.innerHTML = A.notis('salah', 'Dua password itu tidak sama.'); return; }
    b.disabled = true; m.innerHTML = '';
    A.API.post({ action: 'tukarRahsia', jenis: j, godMaster: v.god.value, baru: baru }).then(function (r) { siap(j === 'KOD_ADMIN' ? baru : '', r.mesej); })
      .catch(function (x) { b.disabled = false; m.innerHTML = A.notis('salah', /tidak dikenali/.test(x.message) ? 'Dalam Google Sheet, tekan menu Sijil Pengakap › Kemas kini kod dahulu, kemudian cuba lagi.' : x.message); });
  }
  function dlgLupa() {
    var d = A.dialog('<form data-rahsia="KOD_ADMIN"><h2>Lupa kod admin</h2><p class="nota">Tetapkan kod admin baharu dengan God Master.</p>' + medanRahsia('KOD_ADMIN') + '<div class="tindakan"><button class="btn btn-hijau" type="submit">Tukar kod admin</button><button type="button" class="btn btn-garis" data-tutup>Batal</button></div></form>');
    $('form', d).addEventListener('submit', function (e) { e.preventDefault(); tukarRahsia(e.target, function (k, t) { d.close(); kod = k; A.simpan('pg_kod', k); mesej = A.notis('baik', t); muat().catch(salah); }); });
  }

  /** PDF sebenar dalam Drive (sijil siap, termasuk sijil luar). */
  function lihatPDF(s) {
    var d = A.dialog('<p class="nota" role="status">Memuatkan…</p><canvas class="kanvas"></canvas><div class="tindakan"><button type="button" class="btn btn-hijau" data-turun disabled>Muat turun PDF</button><button type="button" class="btn btn-garis" data-salin="' + esc(new URL(A.pautanSijil(s.t), location.href).href) + '">Salin pautan</button><button type="button" class="btn btn-garis" data-tutup>Tutup</button></div>', true);
    A.API.post({ action: 'pdf', s: s.t, ic: s.ic }).then(function (r) {
      var blob = J.dariB64(r.pdf), b = $('[data-turun]', d); b.disabled = false; b.addEventListener('click', function () { J.simpan(blob, r.nama); });
      return blob.arrayBuffer().then(function (a) { return J.pdfKeKanvas(a, 1600, $('canvas', d)); }).then(function () { $('.nota', d).textContent = ''; });
    }).catch(function (e) { $('.nota', d).textContent = e.message; });
  }

  // ---------- Rangka ----------
  /** Kod Apps Script dalam Sheet lebih lama daripada web ini. */
  function lapuk() { return !(D.versi >= PERLU_VERSI); }
  function render() {
    A.akaun(!!D);
    if (!D) { app.innerHTML = mesej + (kod && sibuk !== 'gagal' && !mesej ? '<p class="kosong">Memuatkan…</p>' : '<form id="f-masuk" class="kad sempit masuk"><h1>Pengurusan Sijil</h1><p class="nota">Untuk pentadbir sijil pengakap sahaja.</p><input type="text" name="username" value="admin" autocomplete="username" hidden><label for="kod">Kod admin</label><input id="kod" type="password" autocomplete="current-password" required><button class="btn btn-hijau btn-besar" type="submit">Masuk</button><button type="button" class="btn btn-teks" data-lupa>Lupa kod admin</button></form>'); mesej = ''; return; }
    var tolak = D.sijil.filter(function (s) { return s.status === 'DITOLAK'; }).length;
    app.innerHTML = '<div class="rangka"><nav class="tab" aria-label="Menu utama"><div>' + Object.keys(TAB).filter(function (t) { return t !== 'sheet' || D.sheet; }).map(function (t) { return '<button type="button" data-tab="' + t + '"' + (t === tab ? ' aria-current="page"' : '') + '>' + A.ikon(t) + '<span>' + TAB[t] + '</span>' + (t === 'senarai' && tolak ? '<b class="lencana-kira" title="Ditolak">' + tolak + '</b>' : '') + '</button>'; }).join('') + '</div></nav><div class="isi">' +
      (E ? '' : '<header class="tajuk-laman"><h1>' + TAJUK[tab][0] + '</h1><p>' + TAJUK[tab][1] + '</p></header>') + (!(D.versi >= VERSI_TERKINI) ? '<div class="notis notis-amaran" role="alert"><strong>Kod sistem perlu dikemas kini.</strong><br><span>Buka Google Sheet, tekan menu Sijil Pengakap › Kemas kini kod, kemudian muat semula halaman ini.</span></div>' : '') + mesej + '<p id="drive" class="notis notis-baik" role="status"' + (teksDrive ? '' : ' hidden') + '>' + esc(teksDrive) + '</p>' + { sheet: viewSheet, jana: viewJana, muatnaik: viewMuatNaik, senarai: viewSenarai, template: viewTemplate, pelulus: viewPelulus, password: viewPassword }[tab]() + '</div></div>';
    mesej = ''; if (E) bukaSusun(); if (tab === 'sheet') kemasSheet();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.type === 'submit') return; var v = function (n) { return b.getAttribute('data-' + n); }, x;
    if ((x = v('tab'))) { if (!bolehTinggal()) return; E = null; KOD = null; tab = x; if (x === 'jana') semak(); render(); window.scrollTo(0, 0); if (x === 'sheet') muatSheet(); }
    else if (b.hasAttribute('data-keluar')) { if (!bolehTinggal()) return; kod = ''; A.simpan('pg_kod'); D = E = KOD = null; G.baris = []; render(); }
    else if (b.hasAttribute('data-segar')) { if (!bolehTinggal()) return; E = null; b.disabled = true; muat().catch(salah); }
    else if ((x = v('sheet'))) { H.tapis = H.tapis === x ? '' : x; render(); }
    else if (b.hasAttribute('data-pilih-sedia')) { H.baris.forEach(function (r) { if (r.jenis === 'sedia') H.pilih[kunciSheet(r)] = true; }); kemasSheet(); }
    else if (b.hasAttribute('data-hantar-sheet')) hantarSheet();
    else if ((x = v('cara'))) { var t = $('#g-teks'); if (t) G.teks = t.value; G.cara = x; render(); }
    else if (b.hasAttribute('data-kosong')) { G.baris = []; render(); }
    else if ((x = v('buang')) != null) { G.baris.splice(+x, 1); semak(); render(); }
    else if ((x = v('pra')) != null) { var r = G.baris[+x], o = {}; Object.keys(PERANAN).forEach(function (p) { o[p] = { nama: D.pelulus[p].nama }; }); pratonton({ t: '0123456789abcdef0123456789abcdef', nama: r.nama, kelas: r.kelas, butir: r.butir, ic: r.ic.replace(/[\s\-]/g, ''), no: r.no.toUpperCase(), tarikh: r.tarikh || G.tarikh }, lencana(G.lencana).template, o, 'PRATONTON'); }
    else if (b.hasAttribute('data-hantar')) hantar();
    else if ((x = v('status')) != null) { F.status = x; render(); }
    else if ((x = v('lihat'))) { var s = sijil(x); if (s.status === 'SIAP' && s.drive) lihatPDF(s); else if (D.template[s.template]) pratonton(s, s.template, J.oleh(s, D.cap), s.status === 'BATAL' ? 'BATAL' : 'BELUM SAH'); }
    else if ((x = v('betul'))) dlgBetul(sijil(x));
    else if ((x = v('batal'))) dlgBatal(sijil(x));
    else if ((x = v('edit'))) sunting(x);
    else if (b.hasAttribute('data-balik')) { if (!bolehTinggal()) return; E = null; render(); }
    else if (b.hasAttribute('data-simpan-t')) simpanTemplate();
    else if ((x = v('kod'))) dlgKod(x, '');
    else if (b.hasAttribute('data-lupa')) dlgLupa();
    else if ((x = v('salin'))) navigator.clipboard.writeText(x).then(function () { b.textContent = 'Disalin'; });
  });
  document.addEventListener('change', function (e) {
    var t = e.target, v = function (n) { return t.getAttribute && t.getAttribute('data-' + n); }, x;
    if ((x = v('s-pilih')) != null) { H.pilih[kunciSheet(H.baris[+x])] = t.checked; kemasSheet(); }
    else if ((x = v('s-calon')) != null) { var ks = kunciSheet(H.baris[+x]); if (t.value === '') delete H.murid[ks]; else H.murid[ks] = +t.value; H.pilih[ks] = true; var ci = $('[data-s-ic="' + x + '"]'), lama = t.value !== '' && icLama(H.baris[+x].calon[+t.value]); if (ci && !ci.value && lama) { ci.value = J.ic(lama); H.ic[ks] = lama; } kemasSheet(); }
    else if (t.id === 'g-lencana') { G.lencana = t.value; G.baris.forEach(function (r) { r.ulang = false; }); semak(); render(); semakMuat(); }
    else if (t.id === 'g-tarikh') { G.tarikh = t.value; G.baris.forEach(function (r, i) { var d = $('[data-tarikh="' + i + '"]'); if (d && !r.tarikh) d.value = G.tarikh; }); }
    else if (t.id === 'f-lencana') { F.lencana = t.value; render(); }
    else if (t.id === 'e-fail' && t.files[0]) failBaru(t.files[0]);
    else if (t.id === 'l-fail' && t.files[0]) luarFail(t.files[0]);
    else if ((x = v('calon')) != null) { var r = G.baris[+x], c = r.calon[+t.value]; if (t.value !== '' && c) { r.nama = c.nama; r.kelas = c.kelas; r.ic = r.ic || icLama(c); } semak(); render(); semakMuat(); }
    else if ((x = v('taip')) != null) { var n = G.baris[+x], no = +x; post({ action: 'padan', nama: [t.value] }).then(function (p) { var h = p.hasil[0]; if (G.baris[no] !== n) return; n.taip = t.value; n.nama = h.murid ? h.murid.nama : ''; n.kelas = h.murid ? h.murid.kelas : ''; n.ic = n.ic || icLama(h.murid); n.calon = h.calon || []; semak(); render(); semakMuat(); }).catch(salah); }
    else if ((x = v('no')) != null) { G.baris[+x].no = t.value; semak(); kemasBaris(); }
    else if ((x = v('ic')) != null) { G.baris[+x].ic = t.value; semak(); kemasBaris(); }
    else if ((x = v('butir')) != null) { G.baris[+x].butir = t.value; semak(); kemasBaris(); }
    else if ((x = v('tarikh')) != null) G.baris[+x].tarikh = t.value;
    else if ((x = v('ulang')) != null) { G.baris[+x].ulang = t.checked; semak(); kemasBaris(); }
  });
  document.addEventListener('input', function (e) {
    var x = e.target.getAttribute('data-s-ic'); if (e.target.id === 'l-nama') luarKelas();
    if (x != null) { var k = kunciSheet(H.baris[+x]); H.ic[k] = e.target.value; H.pilih[k] = true; kemasSheet(); }
  });
  document.addEventListener('input', function (e) { var t = e.target, n = t.getAttribute && t.getAttribute('data-no'); if (t.id === 'f-q') { F.q = t.value; clearTimeout(giliran); giliran = setTimeout(function () { var el = $('#senarai'); if (el) el.innerHTML = jadualSenarai(tapis()); }, 120); } else if (t.id === 'g-teks') G.teks = t.value; else if (n != null) G.baris[+n].no = t.value; else if (t.getAttribute && t.getAttribute('data-ic') != null) G.baris[+t.getAttribute('data-ic')].ic = t.value; else if (t.getAttribute && t.getAttribute('data-butir') != null) G.baris[+t.getAttribute('data-butir')].butir = t.value; });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (f.closest('dialog')) return; e.preventDefault();
    if (f.id === 'f-masuk') { kod = $('#kod').value.trim(); var b = $('button', f); b.disabled = true; b.textContent = 'Sebentar…'; muat().then(function () { A.simpan('pg_kod', kod); }).catch(salah); }
    else if (f.id === 'f-luar') luarHantar();
    else if (f.id === 'f-tampal') { var l = window.bacaTampal($('#g-teks').value); if (!l.length) { mesej = A.notis('salah', 'Tampal senarai dahulu.'); render(); return; } padan(l); }
    else if (f.id === 'f-satu') padan([{ nama: $('#g-nama').value, ic: $('#g-ic').value, no: $('#g-no').value }]).then(function () { var n = $('#g-nama'); if (n) n.focus(); });
    else if (f.hasAttribute('data-rahsia')) tukarRahsia(f, function (k, t) { if (k) { kod = k; A.simpan('pg_kod', k); } mesej = A.notis('baik', t); render(); window.scrollTo(0, 0); });
    else if (f.hasAttribute('data-emel')) {
      var p = f.getAttribute('data-emel'), em = $('input', f).value.trim(), k = $('button', f);
      if (!KOD || KOD.p !== p) { dlgKod(p, em); return; }
      k.disabled = true; KOD.emel = em; hantarKod(p, em, KOD.kod).then(function (r) { D.pelulus[p].emel = em; mesej = A.notis('baik', r.mesej); render(); }).catch(salah);
    }
  });
  window.addEventListener('beforeunload', function (e) { if ((E && E.ubah) || G.baris.length) { e.preventDefault(); e.returnValue = ''; } });
  if (kod) { render(); muat().catch(salah); } else render();
})();
