import { ADMIN_URL } from './config.js';
import { gambar } from './data.js';
import { esc, formatTarikh, hariIni } from './logik.js';
import { tarikhIso, idGambar } from './sheet.js';

const $ = s => document.querySelector(s), isi = $('#isi');
const UNIT = ['', 'Pengakap Kanak-Kanak', 'Pengakap Muda', 'Pengakap Remaja'];
// [lajur, label, jenis, bantuan]
const BAHAGIAN = {
  HEBAHAN: { nama: 'Hebahan', satu: 'hebahan', medan: [['TAJUK', 'Tajuk'], ['KETERANGAN', 'Keterangan', 'panjang'], ['TARIKH MULA', 'Mula dipapar', 'tarikh', 'Kosong: terus dipapar.'], ['TARIKH TAMAT', 'Tamat', 'tarikh', 'Hilang sendiri selepas tarikh ini.'], ['PAUTAN', 'Pautan (jika ada)', 'url']] },
  AKTIVITI: { nama: 'Aktiviti dan gambar', satu: 'aktiviti', medan: [['TAJUK', 'Tajuk'], ['TARIKH', 'Tarikh', 'tarikh'], ['TARIKH AKHIR', 'Hingga (jika lebih sehari)', 'tarikh'], ['KETERANGAN', 'Cerita ringkas', 'panjang', 'Jangan tulis nama penuh murid.'], ['GAMBAR', 'Gambar', 'gambar'], ['VIDEO YOUTUBE', 'Video YouTube (jika ada)', 'url'], ['PAUTAN', 'Pautan lain (jika ada)', 'url']] },
  TAKWIM: { nama: 'Takwim', satu: 'program', medan: [['AKTIVITI', 'Nama program'], ['TARIKH', 'Tarikh', 'tarikh'], ['TARIKH AKHIR', 'Hingga (jika lebih sehari)', 'tarikh'], ['MASA', 'Masa'], ['UNIT', 'Unit', 'unit'], ['TEMPAT', 'Tempat'], ['CATATAN', 'Catatan', 'panjang']] },
  LENCANA: { nama: 'Nota lencana', tanpaTambah: true, medan: [['PENERANGAN', 'Penerangan', 'panjang'], ['SYARAT', 'Syarat', 'tinggi', 'Satu baris satu syarat. Mula dengan # untuk tajuk kecil, dan - untuk pecahan.'], ['PDF', 'Pautan PDF', 'url']] },
  ORGANISASI: { nama: 'Carta organisasi', satu: 'jawatan', medan: [['BAHAGIAN', 'Bahagian', 'bahagian'], ['JAWATAN', 'Jawatan'], ['NAMA', 'Nama', '', 'Murid: nama panggilan sahaja. Kosong: jawatan tidak dipapar.']] },
  'IBU BAPA': { nama: 'Soalan ibu bapa', satu: 'soalan', medan: [['SOALAN', 'Soalan'], ['JAWAPAN', 'Jawapan', 'panjang']] },
};
let kod = localStorage.getItem('pengakap_admin') || '', info = null, ke = null;

async function api(action, data = {}) {
  let r;
  try { r = await fetch(ADMIN_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, kod, ...data }) }).then(x => x.json()); }
  catch { throw new Error('Tidak dapat dihubungi. Semak internet dan cuba lagi.'); }
  if (!r.ok) throw new Error(r.ralat || 'Ralat tidak diketahui.');
  return r;
}
function mesej(t, ralat) { const m = $('#mesej'); m.textContent = t; m.className = 'ad-mesej' + (ralat ? ' ralat' : ''); m.hidden = false; clearTimeout(mesej.j); mesej.j = setTimeout(() => { m.hidden = true; }, ralat ? 7000 : 3500); }
function laman(tajuk, html, balik) { $('#tajuk').textContent = tajuk; isi.innerHTML = html; ke = balik; $('#balik').hidden = !balik; $('#keluar').hidden = !info; scrollTo(0, 0); }
/** Jalankan kerja sambil butang dimatikan; ralat dipapar. */
async function kerja(b, teks, f) { const asal = b?.textContent; if (b) { b.disabled = true; b.textContent = teks; } try { return await f(); } catch (e) { mesej(e.message, true); if (/Kod admin tidak sah/.test(e.message)) keluar(); } finally { if (b?.isConnected) { b.disabled = false; b.textContent = asal; } } }
function keluar() { kod = ''; info = null; localStorage.removeItem('pengakap_admin'); masuk(); }

function masuk() {
  laman('Admin Pengakap', ADMIN_URL ? '<form id="f" style="display:grid;gap:.9rem"><label>Kod admin<input name="kod" autocomplete="current-password" autocapitalize="characters" required></label><button class="butang">Masuk</button><p class="ad-bantu">Kali pertama: guna kod dalam emel sekolah. Selepas God Master ditetapkan, kod admin boleh ditukar di bawah.</p></form><button class="butang kosong" id="lupa">Tukar kod dengan God Master</button>' : '<p>Halaman admin belum disambungkan.</p>');
  if ($('#lupa')) $('#lupa').onclick = tukarKod;
  const f = $('#f'); if (f) f.onsubmit = e => { e.preventDefault(); kod = f.kod.value.trim().toUpperCase(); kerja(f.querySelector('button'), 'Menyemak…', async () => { info = await api('masuk'); $('#mesej').hidden = true; localStorage.setItem('pengakap_admin', kod); utama(); }); };
}
function utama() {
  const b = info.bilangan;
  laman('Admin Pengakap', `<button class="butang" data-baharu="AKTIVITI">+ Tambah aktiviti</button><button class="butang kosong" data-baharu="HEBAHAN">+ Tambah hebahan</button>${Object.entries(BAHAGIAN).map(([k, v]) => `<button class="ad-kad" data-tab="${k}"><span><b>${v.nama}</b><small>${b[k]} rekod</small></span><i>Buka</i></button>`).join('')}${info.daftar ? (info.daftar.url ? `<a class="ad-kad" style="text-decoration:none;color:inherit" href="${esc(info.daftar.url)}" target="_blank" rel="noopener"><span><b>Pendaftaran ahli 2027</b><small>${info.daftar.bilangan} borang diterima</small></span><i>Buka Sheet</i></a>${info.daftar.folder ? `<a class="ad-kad" style="text-decoration:none;color:inherit" href="${esc(info.daftar.folder)}" target="_blank" rel="noopener"><span><b>Borang PDF</b><small>Folder PENDAFTARAN 2027</small></span><i>Buka folder</i></a>` : ''}` : '<p class="ad-bantu">Pendaftaran ahli 2027: belum ada borang diterima.</p>') : ''}<a class="butang gelap" href="index.html" target="_blank">Lihat laman ibu bapa</a><button class="butang kosong" id="tk">Tukar kod admin</button><button class="butang kosong" id="kk">Kemas kini kod sistem</button>`);
  $('#tk').onclick = tukarKod;
  $('#kk').onclick = e => { if (confirm('Ambil kod terbaharu daripada GitHub?')) kerja(e.target, 'Mengemas kini…', async () => mesej((await api('kemasKini')).mesej)); };
}
function tukarKod() {
  const g = !info || info.god, m = (n, label, b, w) => `<label>${label}<small><br>${b}</small><input name="${n}" type="password" autocomplete="new-password" ${w ? 'required' : ''} ${n === 'god' ? '' : 'minlength="8"'}></label>`;
  laman('Tukar kod admin', `<form id="f" style="display:grid;gap:1rem">${g ? m('god', 'God Master sekarang', 'Wajib untuk menukar kod.', true) : ''}${m('kodBaru', 'Kod admin baharu', 'Untuk masuk ke halaman ini. Sekurang-kurangnya 8 aksara; huruf besar atau kecil sama sahaja.' + (g ? ' Kosong: kekal.' : ''), !g)}${m('godBaru', g ? 'God Master baharu' : 'God Master', (g ? 'Kosong: kekal.' : 'Untuk menukar kod pada masa depan. Simpan untuk Sir sahaja.') + ' Huruf besar dan kecil dibezakan.', !g)}<label style="display:flex;gap:.6rem;align-items:center"><input type="checkbox" id="tunjuk" style="width:auto">Tunjuk kod</label><button class="butang">Simpan kod</button><p class="ad-bantu">Elakkan kod yang mudah diteka seperti nama sekolah atau 123. Sistem sijil ada kodnya sendiri.</p></form>`, info ? utama : masuk);
  isi.onclick = null;
  const f = $('#f'), v = n => f.elements[n]?.value.trim() || '';
  $('#tunjuk').onchange = e => f.querySelectorAll('input[name]').forEach(i => { i.type = e.target.checked ? 'text' : 'password'; });
  f.onsubmit = e => { e.preventDefault(); kerja(f.querySelector('.butang'), 'Menyimpan…', async () => {
    const r = await api('tukarKod', { god: v('god'), kodBaru: v('kodBaru'), godBaru: v('godBaru') });
    if (v('kodBaru')) { kod = v('kodBaru').toUpperCase(); localStorage.setItem('pengakap_admin', kod); }
    if (info) { info.god = true; utama(); } else masuk();
    mesej(r.mesej);
  }); };
}
const nama = (t, d) => t === 'TAKWIM' ? `${d.AKTIVITI || 'Perjumpaan'}${d.UNIT ? ', ' + d.UNIT : ''}` : t === 'ORGANISASI' ? d.JAWATAN : d.TAJUK || d.NAMA || d.SOALAN;
function kecil(t, d) {
  const tk = x => formatTarikh(tarikhIso(x));
  if (t === 'HEBAHAN') return d['TARIKH TAMAT'] ? 'Tamat ' + tk(d['TARIKH TAMAT']) : 'Tiada tarikh tamat';
  if (t === 'AKTIVITI') { const n = idGambar(d.GAMBAR).length; return tk(d.TARIKH) + (n ? `, ${n} gambar` : ', tiada gambar'); }
  if (t === 'TAKWIM') return `${tk(d.TARIKH)}${d.TEMPAT ? ', ' + d.TEMPAT : ''}${d.SUMBER === 'KOKO' ? ' (takwim koko)' : ''}`;
  if (t === 'LENCANA') return d.SYARAT || d.PDF ? d.PERINGKAT : 'Belum ada nota';
  if (t === 'ORGANISASI') return (d.NAMA || 'Belum diisi') + ', ' + d.BAHAGIAN;
  return d.JAWAPAN.slice(0, 70);
}
async function senarai(t, b) {
  await kerja(b, 'Membuka…', async () => {
    const S = (await api('senarai', { tab: t })).senarai, B = BAHAGIAN[t], hari = hariIni();
    const lepas = r => t === 'HEBAHAN' && r.data['TARIKH TAMAT'] && tarikhIso(r.data['TARIKH TAMAT']) < hari;
    if (t === 'AKTIVITI') S.sort((a, c) => tarikhIso(c.data.TARIKH).localeCompare(tarikhIso(a.data.TARIKH)));
    if (t === 'TAKWIM') S.sort((a, c) => tarikhIso(a.data.TARIKH).localeCompare(tarikhIso(c.data.TARIKH)));
    const kad = r => `<button class="ad-kad${lepas(r) ? ' pudar' : ''}" data-i="${S.indexOf(r)}"><span><b>${esc(nama(t, r.data))}</b><small>${esc(kecil(t, r.data))}</small></span><i>${r.data.SUMBER === 'KOKO' ? '' : 'Ubah'}</i></button>`;
    laman(B.nama, (B.tanpaTambah ? '' : `<button class="butang" data-baharu="${t}">+ Tambah ${B.satu}</button>`) + (t === 'TAKWIM' && info.koko ? '<button class="butang kosong" id="koko">Ambil takwim koko sekarang</button>' : '') + S.filter(r => !lepas(r)).map(kad).join('') + (S.some(lepas) ? '<h2>Sudah tamat</h2>' + S.filter(lepas).map(kad).join('') : ''), utama);
    isi.onclick = e => { const k = e.target.closest('[data-i]'); if (k) { const r = S[+k.dataset.i]; if (r.data.SUMBER === 'KOKO') mesej('Tarikh ini ikut takwim koko. Ubah dalam Sheet takwim koko.', true); else borang(t, r); } };
    if ($('#koko')) $('#koko').onclick = e => kerja(e.target, 'Mengambil…', async () => { const r = await api('takwimKoko'); mesej(`${r.tarikh} tarikh perjumpaan dikemas kini.`); senarai(t); });
  });
}

/** Kecilkan gambar dan buang data lokasi sebelum dihantar. */
async function kecilkan(fail) {
  const im = await createImageBitmap(fail, { imageOrientation: 'from-image' }).catch(() => { throw new Error(`"${fail.name}" tidak boleh dibaca. Guna gambar JPG atau PNG.`); });
  const s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}
function borang(t, r) {
  const B = BAHAGIAN[t], K = 'pengakap_draf_' + t, baharu = !r; let draf = null;
  if (baharu) try { draf = JSON.parse(localStorage.getItem(K)); } catch { /* abaikan */ }
  const d = { ...(r?.data || draf || {}) }; let foto = t === 'AKTIVITI' ? idGambar(d.GAMBAR).map(id => ({ id })) : [];
  const medan = ([l, label, jenis, bantu]) => {
    const v = d[l] || '', b = bantu ? `<small><br>${bantu}</small>` : '';
    if (jenis === 'gambar') return '<div><b>Gambar</b><p class="ad-bantu">Gambar yang disiarkan boleh dilihat oleh umum.</p><div class="ad-foto" id="foto"></div></div>';
    if (jenis === 'panjang' || jenis === 'tinggi') return `<label>${label}${b}<textarea name="${l}" class="${jenis}">${esc(v)}</textarea></label>`;
    if (jenis === 'unit' || jenis === 'bahagian') { const o = jenis === 'unit' ? UNIT : ['Pemimpin', ...UNIT.slice(1)]; return `<label>${label}<select name="${l}">${o.map(x => `<option value="${x}"${x === v ? ' selected' : ''}>${x || 'Semua ahli'}</option>`).join('')}</select></label>`; }
    if (jenis === 'tarikh') { const i = tarikhIso(v), penuh = !v || i.length === 10; return `<label>${label}${b}<input name="${l}" type="${penuh ? 'date' : 'text'}" value="${esc(penuh ? i : v)}"></label>`; }
    return `<label>${label}${b}<input name="${l}"${jenis === 'url' ? ' inputmode="url"' : ''} value="${esc(v)}"></label>`;
  };
  const kembali = () => { if (baharu) utama(); else senarai(t); };
  laman(baharu ? 'Tambah ' + B.satu : nama(t, d), `<form id="f" style="display:grid;gap:1rem">${draf ? '<p class="ad-bantu">Draf yang disimpan dalam telefon ini dibuka semula.</p>' : ''}${B.medan.map(medan).join('')}${t === 'AKTIVITI' ? '<button type="button" class="butang kosong" id="tonton">Pratonton</button>' : ''}<button class="butang">${baharu ? 'Siarkan' : 'Simpan perubahan'}</button>${baharu ? '<button type="button" class="butang kosong" id="draf">Simpan draf dalam telefon ini</button>' : t === 'LENCANA' ? '' : '<button type="button" class="butang bahaya" id="padam">Padam</button>'}</form><div id="pra"></div>`, kembali);
  isi.onclick = null;
  const f = $('#f');
  const ambil = () => { const o = {}; for (const [l, , j] of B.medan) if (j !== 'gambar') { const v = f.elements[l].value.trim(); o[l] = j === 'tarikh' && /^\d{4}-\d\d-\d\d$/.test(v) ? v.split('-').reverse().join('/') : v; } return o; };
  const lukis = () => { $('#foto').innerHTML = foto.map((x, i) => `<div><img src="${x.url || gambar(x.id, 300)}" alt="Gambar ${i + 1}"><button type="button" data-x="${i}" aria-label="Buang gambar ${i + 1}">×</button></div>`).join('') + '<label class="ad-tambah"><span>+ Gambar</span><input type="file" accept="image/*" multiple id="pilih" aria-label="Tambah gambar"></label>'; };
  if ($('#foto')) {
    lukis();
    $('#foto').onclick = e => { const x = e.target.closest('[data-x]'); if (x) { foto.splice(+x.dataset.x, 1); lukis(); } };
    $('#foto').onchange = async e => { for (const g of [...e.target.files]) { try { foto.push({ url: await kecilkan(g) }); } catch (x) { mesej(x.message, true); } } lukis(); };
    $('#tonton').onclick = () => { const o = ambil(), g = foto.map(x => x.url || gambar(x.id, 600)); $('#pra').innerHTML = `<h2>Beginilah ibu bapa akan nampak</h2><div class="ad-pratonton"><article class="catatan"><time>${formatTarikh(tarikhIso(o.TARIKH), tarikhIso(o['TARIKH AKHIR']))}</time><h3>${esc(o.TAJUK)}</h3><p>${esc(o.KETERANGAN)}</p>${g.length ? `<div class="foto-grid">${g.slice(0, 6).map(u => `<button type="button"><img src="${u}" alt=""></button>`).join('')}</div>` : ''}</article></div>`; $('#pra').scrollIntoView({ behavior: 'smooth' }); };
  }
  if ($('#draf')) $('#draf').onclick = () => { localStorage.setItem(K, JSON.stringify(ambil())); mesej(foto.length ? 'Teks draf disimpan. Gambar perlu dipilih semula.' : 'Draf disimpan.'); };
  if ($('#padam')) $('#padam').onclick = e => { if (confirm(`Padam "${nama(t, r.data)}" dari laman?`)) kerja(e.target, 'Memadam…', async () => { await api('padam', { tab: t, baris: r.baris, cap: r.cap }); mesej('Sudah dipadam.'); info.bilangan[t]--; senarai(t); }); };
  f.onsubmit = e => {
    e.preventDefault(); const b = f.querySelector('.butang:not([type=button])');
    kerja(b, 'Menyimpan…', async () => {
      const o = ambil();
      if (t === 'HEBAHAN' && baharu && !o['TARIKH MULA']) o['TARIKH MULA'] = hariIni().split('-').reverse().join('/');   // tanpa tarikh mula, hebahan tersusun paling bawah
      if (t === 'AKTIVITI') {
        if (!o.TAJUK || !o.TARIKH) throw new Error('Isi tajuk dan tarikh dahulu.');
        for (const [i, x] of foto.entries()) if (!x.id) { b.textContent = `Menghantar gambar ${i + 1} daripada ${foto.length}…`; x.id = (await api('gambar', { nama: `${tarikhIso(o.TARIKH)} ${o.TAJUK} ${i + 1}`, isi: x.url.split(',')[1] })).id; }
        o.GAMBAR = foto.map(x => `https://drive.google.com/file/d/${x.id}/view`).join('\n');
      }
      await api('simpan', { tab: t, data: o, ...(r && { baris: r.baris, cap: r.cap }) });
      if (baharu) { info.bilangan[t]++; localStorage.removeItem(K); }
      mesej(baharu ? 'Sudah disiarkan.' : 'Perubahan disimpan.'); senarai(t);
    });
  };
}
document.addEventListener('click', e => { const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-baharu]'); if (t) senarai(t.dataset.tab); if (b) borang(b.dataset.baharu); });
$('#balik').onclick = () => ke?.();
$('#keluar').onclick = keluar;
if (kod && ADMIN_URL) { laman('Admin Pengakap', '<p>Membuka…</p>'); api('masuk').then(r => { info = r; utama(); }).catch(e => { mesej(e.message, true); masuk(); }); } else masuk();
