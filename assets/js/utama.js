import { muat, gambar } from './data.js';
import { $, papanSeterusnya, pautanHebahan, dikemas } from './paparan.js';
import { esc, hebahanAktif, hariIni, formatTarikh, kumpulTahun } from './logik.js';

/** Kad gambar di atas: hanya gambar landskap daripada lima aktiviti terbaharu yang bergambar. */
function wira(aktiviti) {
  const g = aktiviti.filter(a => a.gambar?.length).slice(0, 5).flatMap(a => a.gambar.slice(0, 4).map(id => [id, a]));
  const el = $('#foto-wira'), img = el.querySelector('img'); let i = 0;
  clearInterval(wira.jam);
  if (!g.length) return;
  const tukar = (cuba = 0) => {
    if (cuba >= g.length) return;
    const [id, a] = g[i++ % g.length], im = new Image();
    im.onerror = () => tukar(cuba + 1);
    im.onload = () => {
      if (im.naturalWidth <= im.naturalHeight) return tukar(cuba + 1);
      img.style.opacity = 0;
      setTimeout(() => { img.src = im.src; el.querySelector('span').textContent = a.tajuk; el.href = 'aktiviti.html#' + encodeURIComponent(a.id); el.hidden = false; img.style.opacity = 1; }, el.hidden ? 0 : 600);
    };
    im.src = gambar(id, 1000);
  };
  tukar();
  if (g.length > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) wira.jam = setInterval(() => tukar(), 7000);
}

muat(d => {
  papanSeterusnya($('#papan'), d.takwim);
  const h = hebahanAktif(d.hebahan, hariIni());
  $('#hebahan').innerHTML = h.length
    ? h.slice(0, 4).map(x => `<li><h3>${esc(x.tajuk)}</h3><p>${esc(x.keterangan)}</p>${pautanHebahan(x.pautan)}</li>`).join('')
    : '<li><p>Tiada hebahan buat masa ini. Lihat <a href="takwim.html" style="margin:0">takwim</a> untuk tarikh perjumpaan.</p></li>';
  const semua = kumpulTahun(d.aktiviti).flatMap(t => t.senarai);
  $('#terkini').innerHTML = semua.slice(0, 3).map(a => `<a href="aktiviti.html#${encodeURIComponent(a.id)}">${a.gambar?.length ? `<img src="${gambar(a.gambar[0], 700)}" alt="" loading="lazy">` : ''}<time class="halus">${formatTarikh(a.tarikh, a.tarikhAkhir)}</time><h3>${esc(a.tajuk)}</h3><p class="halus">${esc(a.keterangan.length > 130 ? a.keterangan.slice(0, 127).replace(/\s+\S*$/, '') + '…' : a.keterangan)}</p></a>`).join('');
  const tanya = d.ibubapa || [];
  $('#ibu-bapa').hidden = !tanya.length;
  $('#soalan').innerHTML = tanya.map(x => `<details class="undang tanya"><summary>${esc(x.soalan)}</summary><div><p>${esc(x.jawapan)}</p></div></details>`).join('');
  wira(semua);
  dikemas(d);
});
