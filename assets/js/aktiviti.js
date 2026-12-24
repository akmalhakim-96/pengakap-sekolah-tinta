import { muat, gambar } from './data.js';
import { $, bukaGaleri, dikemas } from './paparan.js';
import { esc, kumpulTahun, formatTarikh, urlSelamat } from './logik.js';
let peta = new Map(), ikutPautan = !!location.hash;
// Susun atur berubah apabila gambar tiba: kekal pada aktiviti dalam pautan sehingga pengguna menatal sendiri.
for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { ikutPautan = false; }, { once: true, passive: true });
const idVideo = v => { const s = String(v || '').trim(); return (s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/) || [])[1] || ''; };
function kad(a) {
  const g = a.gambar || [], had = innerWidth <= 760 ? 6 : 9, v = idVideo(a.video), u = urlSelamat(a.pautan);
  return `<article class="catatan" id="${esc(a.id)}"><time>${formatTarikh(a.tarikh, a.tarikhAkhir)}</time><h3>${esc(a.tajuk)}</h3><p>${esc(a.keterangan)}</p>
  ${g.length ? `<div class="foto-grid">${g.slice(0, had).map((id, i) => `<button data-a="${esc(a.id)}" data-i="${i}" aria-label="Buka gambar ${i + 1} daripada ${g.length}"><img src="${gambar(id, i ? 400 : 800)}" alt="" loading="lazy">${i === had - 1 && g.length > had ? `<span class="lagi">+${g.length - had}</span>` : ''}</button>`).join('')}</div>` : ''}
  ${v || u ? `<div class="tindakan">${v ? `<button class="butang gelap" data-v="${v}">Tonton video</button>` : ''}${u ? `<a class="butang kosong" href="${esc(u)}" target="_blank" rel="noopener">Buka bahan</a>` : ''}</div>` : ''}</article>`;
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-a]'), v = e.target.closest('[data-v]');
  if (g) { const a = peta.get(g.dataset.a); bukaGaleri(a.gambar, +g.dataset.i, a.tajuk); }
  if (v) { const f = document.createElement('iframe'); f.className = 'video'; f.allow = 'autoplay; fullscreen; encrypted-media'; f.title = 'Video aktiviti'; f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.v}?autoplay=1`; v.closest('.tindakan').after(f); v.remove(); }
});
muat(d => {
  peta = new Map(d.aktiviti.map(a => [String(a.id), a]));
  const t = kumpulTahun(d.aktiviti);
  $('#tahun-tab').innerHTML = t.map(x => `<a href="#tahun-${esc(x.tahun)}">${esc(x.tahun)}</a>`).join('');
  $('#senarai').innerHTML = t.map(x => `<section class="tahun" id="tahun-${esc(x.tahun)}"><h2>${esc(x.tahun)}</h2><div>${x.senarai.map(kad).join('')}</div></section>`).join('');
  if (ikutPautan) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }));
  dikemas(d);
});
