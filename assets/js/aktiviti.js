import { muat, gambar } from './data.js';
import { $, bukaGaleri, dikemas, idVideo, mukaKad } from './paparan.js';
import { mukaAktiviti } from './seni.js';
import { esc, kumpulTahun, formatTarikh, urlSelamat } from './logik.js';
let peta = new Map(), ikutPautan = !!location.hash;
// Susun atur berubah apabila gambar tiba: kekal pada aktiviti dalam pautan sehingga pengguna menatal sendiri.
for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { ikutPautan = false; }, { once: true, passive: true });
function kad(a) {
  const g = a.gambar || [], v = idVideo(a.video), u = urlSelamat(a.pautan);
  return `<article class="kad" id="${esc(a.id)}">${g.length ? `<button class="muka" data-a="${esc(a.id)}" data-i="0" aria-label="Buka ${g.length} gambar ${esc(a.tajuk)}">${mukaKad(a)}</button>` : `<div class="muka">${mukaKad(a)}</div>`}
  <div class="kad-isi"><time>${formatTarikh(a.tarikh, a.tarikhAkhir)}</time><h3>${esc(a.tajuk)}</h3><p>${esc(a.keterangan)}</p>
  ${g.length > 1 ? `<div class="foto-kecil">${g.slice(1, 5).map((id, i) => `<button data-a="${esc(a.id)}" data-i="${i + 1}" aria-label="Buka gambar ${i + 2} daripada ${g.length}"><img src="${gambar(id, 300)}" alt="" loading="lazy">${i === 3 && g.length > 5 ? `<span class="lagi">+${g.length - 5}</span>` : ''}</button>`).join('')}</div>` : ''}
  ${v || u ? `<div class="tindakan">${v ? `<button class="butang" data-v="${v}">Tonton video</button>` : ''}${u ? `<a class="butang kosong" href="${esc(u)}" target="_blank" rel="noopener">Buka bahan</a>` : ''}</div>` : ''}</div></article>`;
}
$('#seni').innerHTML = ['Kem', 'Ikatan', 'Bendera'].map(t => `<span>${mukaAktiviti(t)}</span>`).join('');
document.addEventListener('click', e => {
  const g = e.target.closest('[data-a]'), v = e.target.closest('[data-v]');
  if (g) { const a = peta.get(g.dataset.a); bukaGaleri(a.gambar, +g.dataset.i, a.tajuk); }
  if (v) { const f = document.createElement('iframe'); f.className = 'video'; f.allow = 'autoplay; fullscreen; encrypted-media'; f.title = 'Video aktiviti'; f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.v}?autoplay=1`; v.closest('.kad').querySelector('.muka').replaceWith(f); v.remove(); }
});
muat(d => {
  peta = new Map(d.aktiviti.map(a => [String(a.id), a]));
  const t = kumpulTahun(d.aktiviti);
  $('#tahun-tab').innerHTML = t.map(x => `<a href="#tahun-${esc(x.tahun)}">${esc(x.tahun)}</a>`).join('');
  $('#senarai').innerHTML = t.map(x => `<section class="tahun" id="tahun-${esc(x.tahun)}"><h2>${esc(x.tahun)}</h2><div class="kad-grid">${x.senarai.map(kad).join('')}</div></section>`).join('');
  if (ikutPautan) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }));
  dikemas(d);
});
