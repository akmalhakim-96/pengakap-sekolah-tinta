import { muat, muatInfo } from './data.js';
import { $, dikemas } from './paparan.js';
import { esc, huraiSyarat, urlSelamat } from './logik.js';
const LALUAN = [
  { n: 1, tajuk: 'Lencana Keahlian', nota: 'Bermula di sini.', kumpulan: ['Keahlian'] },
  { n: 2, tajuk: 'Lencana Wajib', nota: 'Pilih satu.', kumpulan: ['Wajib'] },
  { n: 3, tajuk: 'Keris Gangsa', nota: 'Lencana kemajuan pertama.', kumpulan: ['Keris Gangsa'] },
  { n: 4, tajuk: 'Kegemaran', nota: 'Pilih dua.', kumpulan: ['Kegemaran'] },
  { n: 5, tajuk: 'Keris Perak', nota: 'Lencana kemajuan kedua.', kumpulan: ['Keris Perak'] },
  { n: 6, tajuk: 'Pengetahuan', nota: 'Pilih dua.', kumpulan: ['Pengetahuan'] },
  { n: 7, tajuk: 'Perkhidmatan', nota: 'Pilih dua.', kumpulan: ['Perkhidmatan'] },
  { n: 8, tajuk: 'Keris Emas dan Rambu', nota: 'Penghujung laluan Pengakap Kanak-Kanak.', kumpulan: ['Keris Emas'] },
];
const UTAMA = ['Keahlian', 'Keris Gangsa', 'Keris Perak', 'Keris Emas'];
let D = null;
const ada = l => !!(l.syarat || l.pdf);
const butang = l => `<button class="lencana-btn${UTAMA.includes(l.peringkat) ? ' utama' : ''}${ada(l) ? '' : ' belum'}" data-k="${esc(l.kod)}"><img src="assets/img/lencana/${encodeURIComponent(l.kod)}.webp" alt="" loading="lazy" onerror="this.src='assets/img/lencana/keahlian.webp'"><b>${esc(l.nama)}</b>${ada(l) ? '' : '<span class="belum-teks">Akan datang</span>'}</button>`;

function garis() {
  const p = $('#peta'), svg = p.querySelector('svg'); if (!svg || !p.offsetWidth) return;
  const r0 = p.getBoundingClientRect();
  const t = [...p.querySelectorAll('.nombor')].map(e => { const r = e.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2, e.closest('.peringkat').getBoundingClientRect().bottom - r0.top]; });
  let d = `M${t[0][0]} ${t[0][1]}`;
  for (let i = 1; i < t.length; i++) { const [x, y] = t[i], b = t[i - 1][2] + 22, x0 = t[i - 1][0], lebar = p.offsetWidth; // turun di tepi kad, melintas di ruang antara peringkat
    const tepi = x0 < lebar / 2 ? x0 - 46 : x0 - 46; d += ` C${tepi} ${t[i - 1][1] + 20} ${tepi} ${b - 60} ${tepi + 26} ${b} S${x} ${b - 12} ${x} ${y}`; }
  svg.setAttribute('viewBox', `0 0 ${p.offsetWidth} ${p.offsetHeight}`);
  svg.innerHTML = `<path d="${d}" stroke="#fff" stroke-width="13" opacity=".75"/><path d="${d}" stroke="#1C5652" stroke-width="5" stroke-dasharray="1 13"/>`;
}
function lukis() {
  $('#peta').innerHTML = '<svg aria-hidden="true"></svg>' + LALUAN.map(p => {
    const s = D.lencana.filter(l => p.kumpulan.includes(l.peringkat));
    return s.length ? `<section class="peringkat"><header><span class="nombor"><span>${p.n}</span></span><div><h2>${p.tajuk}</h2><p class="halus">${p.nota}</p></div></header><div class="lencana-grid">${s.map(butang).join('')}</div></section>` : '';
  }).join('');
  garis();
}
function buka(kod) {
  const l = D.lencana.find(x => x.kod === kod), h = $('#helaian'); if (!l) return;
  const u = urlSelamat(l.pdf), s = huraiSyarat(l.syarat); let n = 0;
  h.innerHTML = `<button class="tutup" aria-label="Tutup">×</button><div class="helaian-atas"><img src="assets/img/lencana/${encodeURIComponent(l.kod)}.webp" alt=""><div><h2 id="hel-nama">${esc(l.nama)}</h2><p>${esc(l.peringkat)}</p></div></div>
  <div class="helaian-isi"><p>${esc(l.penerangan)}</p>${s.length ? '' : '<p>Tanya Pemimpin jika anda mahu mula mengusahakan lencana ini sekarang.</p>'}
  ${s.map(k => { const mula = k.tajuk ? 1 : n + 1; n += k.item.length; return `<div>${k.tajuk ? `<h3 style="margin-bottom:.6rem">${esc(k.tajuk)}</h3>` : ''}<ol start="${mula}">${k.item.map(i => `<li>${esc(i.teks)}${i.sub.length ? `<ul>${i.sub.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol></div>`; }).join('')}
  ${u ? `<div class="tindakan"><a class="butang" href="${esc(u)}" target="_blank" rel="noopener">Buka nota dan buku log (PDF)</a></div><p class="halus">Jika diminta log masuk, gunakan akaun sekolah.</p>` : ''}</div>`;
  h.querySelector('.tutup').onclick = () => h.close();
  h.showModal(); h.scrollTop = 0;
  history.replaceState(null, '', '#' + kod);
}
$('#peta').onclick = e => { const b = e.target.closest('[data-k]'); if (b) buka(b.dataset.k); };
$('#helaian').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
$('#helaian').onclose = () => history.replaceState(null, '', location.pathname);
$('#unit').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const pm = b.dataset.u === 'pm';
  for (const x of $('#unit').children) x.setAttribute('aria-pressed', x === b);
  $('#peta').hidden = pm; $('#peta').style.display = pm ? 'none' : ''; $('#muda').hidden = !pm; if (!pm) garis();
};
new ResizeObserver(() => garis()).observe($('#peta'));
let pertama = true;
muat(d => { D = d; if (!$('#helaian').open) lukis(); if (pertama && location.hash) buka(decodeURIComponent(location.hash.slice(1))); pertama = false; dikemas(d); });
muatInfo().then(i => {
  $('#muda').innerHTML = `<h2>Pengakap Muda</h2><p style="margin:.7rem 0 1.6rem;max-width:60ch">Selepas Lencana Keahlian, Pengakap Muda maju melalui tiga peringkat: Usaha, Maju dan Jaya. Nota setiap lencana akan datang.</p><ol class="senarai-nom" style="max-width:560px;margin-bottom:2rem">${i.muda.peringkat.map(([a, b]) => `<li><span><b>${a}</b><br><span class="halus">${b}</span></span></li>`).join('')}</ol><img src="assets/img/seragam/lencana-pm.webp" alt="Poster semua lencana Pengakap Muda, termasuk Lencana Usaha, Maju, Jaya dan lencana kepandaian" loading="lazy" style="border-radius:14px;width:min(100%,620px)">`;
});
