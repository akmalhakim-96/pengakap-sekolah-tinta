import { muat, muatInfo } from './data.js';
import { $, dikemas } from './paparan.js';
import { esc } from './logik.js';
import { DAFTAR_BUKA } from './config.js';
const S = 'assets/img/seragam/';
muatInfo().then(i => {
  const seragam = kod => {
    const s = i.seragam.find(x => x.kod === kod);
    $('#pilih-seragam').innerHTML = i.seragam.map(x => `<button data-k="${x.kod}" aria-pressed="${x === s}">${x.nama}</button>`).join('');
    $('#isi-seragam').innerHTML = `<div class="seragam"><div class="model">${s.gambar.map(g => `<img src="${S + g}.webp" alt="Ilustrasi pakaian seragam ${s.nama}">`).join('')}</div><div><table class="barang"><tbody>${s.barang.map(([a, b, c]) => `<tr><td><b>${a}</b>${b ? `<small>${b}</small>` : ''}</td><td>${c}</td></tr>`).join('')}</tbody></table>
    <p class="halus" style="margin-top:.8rem">Harga ialah rujukan daripada poster pembekal. Semak harga semasa sebelum membeli.</p>
    <div class="tindakan" style="margin-top:1.1rem"><a class="butang gelap" href="${i.kedai.web}" target="_blank" rel="noopener">Beli dalam talian</a><a class="butang kosong" href="${i.kedai.peta}" target="_blank" rel="noopener">Peta ke kedai</a></div><p class="halus" style="margin-top:.8rem">${i.kedai.nama}, ${i.kedai.alamat}</p>
    <p style="margin-top:1.2rem"><b>Poster penuh:</b> ${s.poster.map(([f, n]) => `<a href="${S + f}.webp" target="_blank">${n}</a>`).join(', ')}</p></div></div>`;
  };
  $('#pilih-seragam').onclick = e => { const b = e.target.closest('button'); if (b) seragam(b.dataset.k); };
  seragam('pkk');
  $('#isi-borang').innerHTML = (DAFTAR_BUKA ? '<a class="butang" href="daftar.html">Daftar ahli 2027</a>' : '') + i.borang.map(b => `<a class="butang kosong" href="${b.url}" target="_blank" rel="noopener">${b.nama}</a>`).join('') + `<a class="butang kosong" href="${i.semak}" target="_blank" rel="noopener">Semak keahlian</a>`;
  $('#isi-undang').innerHTML = i.undang.map((u, n) => `<details class="undang"><summary><span>${n + 1}</span>${u.nama}</summary><div><p>${u.bunyi}</p><ul>${u.tafsir.map(t => `<li>${t}</li>`).join('')}</ul></div></details>`).join('');
  $('#isi-lambang').innerHTML = i.lambang.map(l => `<div class="lambang"><img src="${l.gambar}" alt="Lambang ${l.nama}" width="170" height="170" loading="lazy" style="object-fit:contain"><div><h3>${l.nama}</h3><p style="margin-top:.4rem;max-width:65ch">${l.pengenalan}</p><dl>${l.maksud.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>`).join('');
  $('#isi-visi').innerHTML = i.visi.map(v => `<div><h3>${v.nama}</h3><p class="halus">${v.penuh}</p><p style="margin-top:.9rem"><b>Visi 2023.</b> ${v.visi}</p><p style="margin-top:.9rem"><b>Misi.</b> ${v.misi}</p></div>`).join('');
  for (const k of ['tujuan', 'kaedah']) $('#isi-' + k).innerHTML = i[k].map(t => `<li>${t}</li>`).join('');
  if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
});
muat(d => {
  const P = d.organisasi.filter(o => o.bahagian === 'Pemimpin' && o.nama);
  $('#isi-carta').innerHTML = P.map((o, i) => `<li${i < 3 ? ' class="ketua"' : ''}><i aria-hidden="true">${esc(o.nama.replace(/^(Puan|Encik|Cik|Sir|Ust|Ustaz|Ustazah|Tc)\.? /i, '').charAt(0))}</i><div><b>${esc(o.nama)}</b><span>${esc(o.jawatan)}</span></div></li>`).join('');
  // Jawatan murid hanya dipapar apabila sudah diisi.
  $('#isi-sekawan').innerHTML = ['Pengakap Kanak-Kanak', 'Pengakap Muda', 'Pengakap Remaja'].map(b => {
    const s = d.organisasi.filter(o => o.bahagian === b && o.nama);
    return s.length ? `<h3 style="margin-top:2rem">${b}</h3><div class="sekawan">${s.map(o => `<p><b>${esc(o.nama)}</b><br><span class="halus">${esc(o.jawatan)}</span></p>`).join('')}</div>` : '';
  }).join('');
  dikemas(d);
});
