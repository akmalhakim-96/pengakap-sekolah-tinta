// Bahagian paparan yang dikongsi beberapa halaman.
import { esc, urlSelamat, formatTarikh, namaHari, bezaHari, teksBeza, kumpulTakwim, seterusnya, hariIni } from './logik.js';
import { gambar } from './data.js';
import { mukaAktiviti } from './seni.js';
export const $ = s => document.querySelector(s);

export function papanSeterusnya(el, takwim, unit = '') {
  const hari = hariIni(), e = seterusnya(kumpulTakwim(takwim, unit), hari);
  if (!e) {
    el.innerHTML = '<div class="papan"><div class="papan-dalam"><p class="label">Perjumpaan seterusnya</p><p class="tarikh">Akan diumumkan</p><p style="margin-top:.8rem">Tarikh baharu akan dipaparkan di sini sebaik sahaja takwim dikemas kini.</p></div></div>';
    return;
  }
  const anak = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  el.innerHTML = `<div class="papan"><div class="papan-dalam"><p class="label">${esc(e.aktiviti === 'Perjumpaan' ? 'Perjumpaan seterusnya' : e.aktiviti)}, ${namaHari(e.tarikh)}</p>
    <p class="tarikh">${formatTarikh(e.tarikh, e.tarikhAkhir)}</p>
    <p class="baki">${teksBeza(Math.max(0, bezaHari(hari, e.tarikh)))}</p>${e.masa ? `<p style="margin-top:.6rem">${esc(e.masa)}</p>` : ''}
    <ul class="arah">${e.lokasi.map(l => `<li><b>${esc(l.tempat || 'Tempat akan diumumkan')}</b>${anak}<span>${esc(l.unit.join(' dan ') || 'Semua ahli')}</span></li>`).join('')}</ul></div></div>`;
}

export function pautanHebahan(u) {
  const a = urlSelamat(u);
  return a ? `<a href="${esc(a)}"${a.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}>Maklumat lanjut</a>` : '';
}

export const idVideo = v => { const s = String(v || '').trim(); return (s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/) || [])[1] || ''; };
/** Muka kad: gambar pertama, atau lukisan ikut tajuk. `url` menukar ID gambar kepada alamat (pratonton admin guna gambar tempatan). */
export function mukaKad(a, url = gambar) {
  const g = a.gambar || [];
  return g.length ? `<img src="${esc(url(g[0], 800))}" alt="" loading="lazy">${g.length > 1 ? `<span class="bil">${g.length} gambar</span>` : ''}` : mukaAktiviti(a.tajuk);
}
/** Paparan gambar skrin penuh: anak panah, leret dan Esc. */
export function bukaGaleri(ids, i, tajuk) {
  const d = document.createElement('dialog');
  d.className = 'lihat'; d.setAttribute('aria-label', 'Gambar ' + tajuk);
  d.innerHTML = '<img alt=""><button class="tutup" aria-label="Tutup">×</button><button class="anak kiri" aria-label="Gambar sebelum">‹</button><button class="anak kanan" aria-label="Gambar seterusnya">›</button><p></p>';
  const img = d.querySelector('img'), p = d.querySelector('p');
  const ke = n => { i = (n + ids.length) % ids.length; img.src = gambar(ids[i], 1600); img.alt = `${tajuk}, gambar ${i + 1}`; p.textContent = `${tajuk} (${i + 1} / ${ids.length})`; };
  d.querySelectorAll('.anak').forEach(b => { b.hidden = ids.length < 2; });
  d.querySelector('.kiri').onclick = () => ke(i - 1);
  d.querySelector('.kanan').onclick = () => ke(i + 1);
  d.querySelector('.tutup').onclick = () => d.close();
  d.onkeydown = e => { if (e.key === 'ArrowLeft') ke(i - 1); if (e.key === 'ArrowRight') ke(i + 1); };
  let x0 = null;
  d.ontouchstart = e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; };
  d.ontouchend = e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) ke(i + (dx < 0 ? 1 : -1)); };
  d.onclose = () => d.remove();
  document.body.append(d); ke(i); d.showModal();
}

export function dikemas(d) {
  const el = $('#dikemas');
  if (el && d.dikemas) el.textContent = 'Dikemas kini ' + formatTarikh(d.dikemas);
}
