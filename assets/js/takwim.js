import { muat } from './data.js';
import { $, papanSeterusnya, dikemas } from './paparan.js';
import { esc, hariIni, kumpulTakwim, seterusnya, namaBulan, namaHari, formatTarikh } from './logik.js';
let D = null, unit = '';
function lukis() {
  const hari = hariIni(), k = kumpulTakwim(D.takwim, unit), n = seterusnya(k, hari);
  const nama = [...new Set(D.takwim.map(t => t.unit).filter(Boolean))];
  $('#unit').innerHTML = ['', ...nama].map(u => `<button data-u="${esc(u)}" aria-pressed="${u === unit}">${esc(u || 'Semua')}</button>`).join('');
  papanSeterusnya($('#papan'), D.takwim, unit);
  let bulan = '', html = '';
  for (const e of k) {
    const [y, m, d] = e.tarikh.split('-');
    if (y + m !== bulan) { html += (bulan ? '</div></section>' : '') + `<section class="bulan"><h2>${namaBulan(+m)} ${y}</h2><div class="hari-grid">`; bulan = y + m; }
    const lepas = (e.tarikhAkhir || e.tarikh) < hari;
    html += `<div class="hari${lepas ? ' lepas' : ''}${e === n ? ' berikut' : ''}"><div class="nom"><b>${+d}</b><small>${namaHari(e.tarikh)}</small></div><div><h3>${esc(e.aktiviti)}</h3>${e.tarikhAkhir ? `<p>${formatTarikh(e.tarikh, e.tarikhAkhir)}</p>` : ''}${e.masa ? `<p>${esc(e.masa)}</p>` : ''}<ul>${e.lokasi.map(l => `<li><b>${esc(l.tempat || 'Tempat akan diumumkan')}</b>${l.unit.map(u => `<span class="cip" data-u="${esc(u)}">${esc(u.replace(/^Pengakap /, ''))}</span>`).join('')}</li>`).join('')}</ul>${e.catatan ? `<p class="halus">${esc(e.catatan)}</p>` : ''}</div></div>`;
  }
  $('#senarai').innerHTML = html ? html + '</div></section>' : '<p style="margin-top:2rem">Tiada tarikh untuk unit ini.</p>';
}
$('#unit').onclick = e => { const b = e.target.closest('button'); if (b) { unit = b.dataset.u; lukis(); } };
muat(d => { D = d; lukis(); dikemas(d); });
