/* /lulus: Coordinator Kokurikulum dan Principal.
   Kali pertama: Kod Khas → password sendiri → nama & tandatangan. Selepas itu: semak, Lulus atau Tolak (banyak sekali gus). */
(function () {
  'use strict';
  var A = window.Asas, J = window.Sijil, $ = A.$, esc = A.esc, app = $('#app');
  var PERANAN = { COORDINATOR: 'Coordinator Kokurikulum', PRINCIPAL: 'Principal' };
  var sesi = A.ambil('pg_sesi'), peranan = '', aktif = false, D = null, pilih = {}, tolak = null, ubah = false, sibuk = false, mesej = '', garis = [], nama = '', laluanSah = '', teksDrive = '';
  try { peranan = localStorage.getItem('pg_peranan') || ''; } catch (e) { /* abaikan */ }

  function post(b) { return A.API.post(Object.assign({ sesi: sesi }, b)); }
  function flash() { var m = mesej; mesej = ''; return m; }
  function setSesi(s) { sesi = s || ''; A.simpan('pg_sesi', sesi); }
  function ralat(e) {
    sibuk = false;
    if (e.message === 'SESI_TAMAT') { setSesi(''); D = null; mesej = A.notis('salah', 'Sesi tamat. Masuk semula.'); } else mesej = A.notis('salah', e.message);
    render(); window.scrollTo(0, 0);
  }
  var drive = J.keDrive({
    senarai: function () { return D ? D.simpan : []; }, template: function () { return D.template; }, cap: function () { return D.cap; }, ambil: function (id) { return post({ action: 'templateImej', id: id }); },
    hantar: function (t, pdf) { return post({ action: 'sijilFail', t: t, pdf: pdf }); }, papar: function (x) { teksDrive = x; var el = $('#drive'); if (el) { el.textContent = x; el.hidden = !x; } }
  });
  function muat() {
    return post({ action: 'lulusData' }).then(function (d) {
      D = d; peranan = d.peranan; pilih = {}; tolak = null; sibuk = false; if (perluTtd()) isiBorang(); render(); drive();
    });
  }
  function perluTtd() { return !D.ttd || !D.nama || ubah; }
  function isiBorang() { nama = D.nama || ''; garis = (D.ttd || '').split('M').filter(Boolean).map(function (g) { return g.split('L').map(function (t) { return t.split(' ').map(Number); }); }); }

  // ---------- Log masuk ----------
  function viewMasuk() {
    if (!peranan) return '<div class="kad sempit"><h1>Anda ialah</h1><div class="susun">' + Object.keys(PERANAN).map(function (p) { return '<button type="button" class="btn btn-garis btn-besar" data-peranan="' + p + '">' + PERANAN[p] + '</button>'; }).join('') + '</div></div>';
    return '<form class="kad sempit" id="' + (aktif ? 'f-aktif' : 'f-masuk') + '"><h1>' + PERANAN[peranan] + '</h1><input type="text" name="username" value="' + peranan + '" autocomplete="username" hidden>' +
      (aktif ? '<label for="kod">Kod Khas daripada Sir Akmal</label><input id="kod" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required><label for="kata">Password baharu (minimum 8 aksara)</label><input id="kata" type="password" autocomplete="new-password" minlength="8" required><label for="ulang">Ulang password baharu</label><input id="ulang" type="password" autocomplete="new-password" minlength="8" required>'
        : '<label for="kata">Password</label><input id="kata" type="password" autocomplete="current-password" required>') +
      '<button class="btn btn-hijau btn-besar" type="submit">' + (aktif ? 'Simpan password & masuk' : 'Masuk') + '</button><button type="button" class="btn btn-teks" data-mod>' + (aktif ? 'Sudah ada password' : 'Kali pertama atau lupa password') + '</button><button type="button" class="btn btn-teks" data-tukar>Tukar jawatan</button></form>';
  }
  // ---------- Tandatangan ----------
  function viewTtd() {
    return '<div class="kad sempit"><h1>Nama dan tandatangan anda</h1><p class="nota">Isi sekali sahaja. Dicetak pada setiap sijil yang anda luluskan.</p><label for="nama">Nama penuh</label><input id="nama" maxlength="60" autocomplete="name" autocapitalize="characters" spellcheck="false" value="' + esc(nama) + '">' +
      '<p class="label">Tandatangan dalam kotak ini</p><canvas id="ttd" width="800" height="260" aria-label="Tandatangan dalam kotak ini"></canvas><div class="tindakan"><button type="button" class="btn btn-hijau" data-ttd-semak>Semak & simpan</button><button type="button" class="btn btn-garis" data-ttd-padam>Padam</button>' +
      (D.ttd && D.nama ? '<button type="button" class="btn btn-teks" data-ttd-batal>Batal</button>' : '') + '</div></div>';
  }
  function laluan(jarak) {
    return garis.map(function (g) {
      var l = null, o = '';
      g.forEach(function (p, i) { if (l && i < g.length - 1 && Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < jarak) return; o += (l ? 'L' : 'M') + p[0] + ' ' + p[1]; l = p; });
      return g.length === 1 ? o + 'L' + g[0][0] + ' ' + g[0][1] : o;
    }).join('');
  }
  function lukisTtd() { var c = $('#ttd').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 400, 130); c.strokeStyle = '#12235A'; c.lineWidth = 3.5; c.lineCap = c.lineJoin = 'round'; if (garis.length) c.stroke(new Path2D(laluan(1))); }
  function sediaTtd() {
    var k = $('#ttd'), tekan = false; if (!k) return; lukisTtd();
    var titik = function (e) { var b = k.getBoundingClientRect(), had = function (v, m) { return Math.max(0, Math.min(m, Math.round(v))); }; return [had((e.clientX - b.left) / b.width * 400, 400), had((e.clientY - b.top) / b.height * 130, 130)]; };
    k.addEventListener('pointerdown', function (e) { e.preventDefault(); tekan = true; try { k.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } garis.push([titik(e)]); lukisTtd(); });
    k.addEventListener('pointermove', function (e) { if (tekan) { garis[garis.length - 1].push(titik(e)); lukisTtd(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { k.addEventListener(n, function () { tekan = false; }); });
  }
  function semakTtd() {
    var j = 3; nama = nama.replace(/\s+/g, ' ').trim().toUpperCase();
    if (nama.length < 3) { mesej = A.notis('salah', 'Isi nama penuh anda dahulu.'); render(); $('#nama').focus(); return; }
    do { laluanSah = laluan(j); j += 2; } while (laluanSah.length > 6000 && j < 40);
    if (laluanSah.length < 60) { mesej = A.notis('salah', 'Kotak tandatangan masih kosong.'); render(); return; }
    A.dialog('<h2>Betulkah nama dan tandatangan ini?</h2><p class="nota">Beginilah ia dicetak pada sijil.</p><div class="ttd-kad"><svg viewBox="0 0 400 130" role="img" aria-label="Tandatangan dalam kotak ini"><path d="' + laluanSah + '"/></svg><strong data-asal>' + esc(nama) + '</strong><span>' + PERANAN[peranan] + '</span></div><div class="tindakan"><button type="button" class="btn btn-hijau" data-ttd-simpan>Ya, simpan</button><button type="button" class="btn btn-garis" data-tutup>Ubah semula</button></div>');
  }
  // ---------- Senarai ----------
  function dipilih() { return Object.keys(pilih).filter(function (t) { return pilih[t]; }); }
  function kumpulan() { var o = {}, l = []; D.menunggu.forEach(function (s) { var k = s.unit + ' · ' + s.lencana; if (!o[k]) { o[k] = []; l.push(k); } o[k].push(s); }); return l.map(function (k) { return [k, o[k]]; }); }
  function viewSenarai() {
    var k = D.kira, n = D.menunggu.length;
    return '<div class="isi"><p id="drive" class="notis notis-baik" role="status"' + (teksDrive ? '' : ' hidden') + '>' + esc(teksDrive) + '</p><div class="tajuk"><div><h1>' + (n ? n + ' sijil menunggu kelulusan anda' : 'Tiada sijil menunggu') + '</h1><p class="nota"><span>' + (peranan === 'PRINCIPAL' ? 'Menunggu Coordinator: ' + k.coordinator : 'Menunggu Principal: ' + k.principal) + '</span> · <span>Siap: ' + k.siap + '</span>' + (k.ditolak ? ' · <span>Ditolak: ' + k.ditolak + '</span>' : '') + '</p></div>' +
      '<div class="tindakan">' + (n ? '<button type="button" class="btn btn-garis" data-semua>' + (dipilih().length === n ? 'Buang pilihan' : 'Pilih semua') + '</button>' : '') + '<button type="button" class="btn btn-garis" data-segar>Muat semula</button></div></div>' +
      (n ? '' : '<p class="kosong">' + (peranan === 'PRINCIPAL' ? 'Sijil baharu keluar di sini selepas Coordinator meluluskannya.' : 'Sijil baharu keluar di sini selepas Sir Akmal menghantarnya.') + '</p>') +
      kumpulan().map(function (g) {
        return '<section class="kumpulan"><h2 data-asal>' + esc(g[0]) + '</h2><ul class="baris">' + g[1].map(function (s) {
          return '<li><label><input type="checkbox" data-t="' + s.t + '"' + (pilih[s.t] ? ' checked' : '') + '><span data-asal><strong>' + esc(s.nama) + '</strong><small>' + esc([s.butir, s.kelas, s.no, J.tarikh(s.tarikh, 'bm')].filter(Boolean).join(' · ')) + '</small></span></label><button type="button" class="btn btn-garis btn-kecil" data-lihat="' + s.t + '">Lihat</button></li>';
        }).join('') + '</ul></section>';
      }).join('') + '<p><button type="button" class="btn btn-teks" data-ttd-ubah>Tukar nama atau tandatangan</button></p><div id="bar"></div></div>';
  }
  function kemasBar() {
    var el = $('#bar'), n = D ? dipilih().length : 0; if (!el) return;
    el.className = n ? 'bar-tindakan' : ''; var x = sibuk ? ' disabled' : '';
    el.innerHTML = !n ? '' : tolak != null ? '<label for="sebab">Sebab ditolak</label><input id="sebab" maxlength="200" placeholder="cth. ejaan nama salah" value="' + esc(tolak) + '"><div class="tindakan"><button type="button" class="btn btn-merah" data-tolak-ya' + x + '>Tolak ' + n + ' sijil</button><button type="button" class="btn btn-garis" data-tolak-batal>Batal</button></div>'
      : '<div class="tindakan"><button type="button" class="btn btn-hijau btn-besar" data-lulus' + x + '>' + (sibuk ? 'Menyimpan…' : 'Lulus ' + n + ' sijil') + '</button><button type="button" class="btn btn-garis btn-besar" data-tolak' + x + '>Tolak</button></div>';
  }
  function render() {
    app.innerHTML = flash() + (!sesi || !D ? viewMasuk() : perluTtd() ? viewTtd() : viewSenarai()) + (sesi && D ? '<p class="keluar"><button type="button" class="btn btn-teks" data-keluar>Log keluar</button></p>' : '');
    sediaTtd(); kemasBar();
  }
  // Sijil penuh, dengan tandatangan yang akan dicetak. Sebelum / Seterusnya untuk semak satu demi satu.
  function lihat(t) {
    var l = kumpulan().reduce(function (a, g) { return a.concat(g[1]); }, []), i = l.findIndex(function (s) { return s.t === t; }), d = A.dialog('<div class="lihat"><p class="nota lihat-kira"></p><canvas class="kanvas"></canvas><div class="tindakan"><button type="button" class="btn btn-garis" data-ke="-1">Sebelum</button><button type="button" class="btn btn-garis" data-ke="1">Seterusnya</button><label class="pilih-ini"><input type="checkbox"> <span>Pilih sijil ini</span></label><button type="button" class="btn btn-hijau" data-tutup>Tutup</button></div></div>', true);
    function papar() {
      var s = l[i], o = J.oleh(s, D.cap); o[peranan] = { nama: D.nama, ttd: D.ttd };
      $('.lihat-kira', d).textContent = (i + 1) + ' daripada ' + l.length; $('[data-ke="-1"]', d).disabled = !i; $('[data-ke="1"]', d).disabled = i === l.length - 1; $('input', d).checked = !!pilih[s.t];
      Promise.all([J.template(s.template, function (id) { return post({ action: 'templateImej', id: id }); }), J.siap()]).then(function (r) { if (l[i] === s) J.lukis($('canvas', d), r[0], D.template[s.template].susun, s, o, 1600); }).catch(function (e) { $('.lihat-kira', d).textContent = e.message; });
    }
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-ke]'); if (b) { i += +b.getAttribute('data-ke'); papar(); } });
    $('input', d).addEventListener('change', function (e) { pilih[l[i].t] = e.target.checked; });
    d.addEventListener('close', render);
    papar();
  }
  function putus(tindakan) {
    sibuk = true; kemasBar();
    post({ action: 'lulusPutus', tindakan: tindakan, t: dipilih(), sebab: tolak || '' }).then(function (r) { mesej = A.notis('baik', r.mesej); return muat(); }).then(function () { window.scrollTo(0, 0); }).catch(ralat);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var ada = function (n) { return b.hasAttribute('data-' + n); };
    if (ada('keluar')) { setSesi(''); D = null; ubah = false; teksDrive = ''; render(); }
    else if (ada('peranan')) { peranan = b.getAttribute('data-peranan'); try { localStorage.setItem('pg_peranan', peranan); } catch (x) { /* abaikan */ } render(); }
    else if (ada('tukar')) { peranan = ''; aktif = false; render(); }
    else if (ada('mod')) { aktif = !aktif; render(); }
    else if (ada('ttd-padam')) { garis = []; lukisTtd(); }
    else if (ada('ttd-ubah')) { ubah = true; isiBorang(); render(); window.scrollTo(0, 0); }
    else if (ada('ttd-batal')) { ubah = false; render(); }
    else if (ada('ttd-semak')) semakTtd();
    else if (ada('ttd-simpan')) { b.disabled = true; b.textContent = 'Menyimpan…'; post({ action: 'lulusTtd', ttd: laluanSah, nama: nama }).then(function (r) { ubah = false; mesej = A.notis('baik', r.mesej); return muat(); }).catch(ralat).then(function () { var d = $('dialog'); if (d) d.close(); }); }
    else if (ada('segar')) { b.disabled = true; muat().catch(ralat); }
    else if (ada('semua')) { var isi = dipilih().length !== D.menunggu.length; pilih = {}; if (isi) D.menunggu.forEach(function (s) { pilih[s.t] = 1; }); render(); }
    else if (ada('lihat')) lihat(b.getAttribute('data-lihat'));
    else if (ada('lulus')) putus('LULUS');
    else if (ada('tolak')) { tolak = ''; kemasBar(); $('#sebab').focus(); }
    else if (ada('tolak-batal')) { tolak = null; kemasBar(); }
    else if (ada('tolak-ya')) { if (!tolak.trim()) { $('#sebab').focus(); return; } putus('TOLAK'); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'sebab') tolak = e.target.value; else if (e.target.id === 'nama') nama = e.target.value; });
  document.addEventListener('change', function (e) { var t = e.target.getAttribute('data-t'); if (t) { pilih[t] = e.target.checked; kemasBar(); } });
  document.addEventListener('submit', function (e) {
    e.preventDefault(); if (sibuk) return;
    var kata = $('#kata').value, b = $('button[type=submit]', e.target);
    if (aktif && kata !== $('#ulang').value) { mesej = A.notis('salah', 'Dua password itu tidak sama.'); render(); return; }
    sibuk = true; b.disabled = true; b.textContent = 'Sebentar…';
    A.API.post(aktif ? { action: 'lulusAktif', peranan: peranan, kodSekali: $('#kod').value, kata: kata } : { action: 'lulusMasuk', peranan: peranan, kata: kata }).then(function (r) { setSesi(r.sesi); aktif = false; return muat(); }).catch(ralat);
  });
  if (sesi) muat().catch(ralat); else render();
})();
