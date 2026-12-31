import { muat, gambar } from './data.js';
import { $, papanSeterusnya, pautanHebahan, dikemas, mukaKad } from './paparan.js';
import { esc, hebahanAktif, hariIni, formatTarikh, kumpulTahun, kumpulTakwim, seterusnya, bezaHari } from './logik.js';
import { DAFTAR_BUKA } from './config.js';
import { IKON } from './seni.js';

const ringkas = (t, n) => t.length > n ? t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…' : t;
const PANTAS = [
  ['takwim', 'takwim.html', 'Takwim'], ['seragam', 'info.html#seragam', 'Pakaian seragam'], ['lencana', 'lencana.html', 'Lencana'], ['sijil', 'sijil/', 'Semak sijil'],
  ['semak', 'https://datastudio.google.com/reporting/80c7b22c-60cd-4e00-aac1-5cf8477b29f9/page/KpZYF', 'Semak keahlian'], ['daftar', 'daftar.html', 'Daftar 2027', DAFTAR_BUKA ? 'Dibuka' : 'Belum dibuka'],
];
$('#pantas').innerHTML = PANTAS.map(([k, u, n, cip]) => `<a href="${u}"${u.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}>${IKON[k]}<b>${n}</b>${cip ? `<small>${cip}</small>` : ''}</a>`).join('');

// ===== Sepanduk =====
const rel = $('#rel'), titik = $('#titik'), jeda = $('#jeda'), diam = matchMedia('(prefers-reduced-motion:reduce)');
let kini = 0, henti = diam.matches, jam, sendiri = 0;
const slaid = () => [...rel.children];
function ke(i, lembut = true) { const n = slaid().length; kini = (i + n) % n; sendiri = Date.now() + 900; rel.scrollTo({ left: kini * rel.clientWidth, behavior: lembut && !diam.matches ? 'smooth' : 'instant' }); tanda(); }
function tanda() {
  slaid().forEach((s, i) => { s.inert = i !== kini; s.classList.toggle('kini', i === kini); });
  [...titik.children].forEach((b, i) => b.setAttribute('aria-current', i === kini));
  jeda.classList.toggle('henti', henti); jeda.setAttribute('aria-label', henti ? 'Mainkan sepanduk' : 'Hentikan pertukaran sepanduk');
}
function mula() { clearInterval(jam); if (!henti) jam = setInterval(() => { if (!document.hidden && !rel.matches(':hover') && !rel.contains(document.activeElement)) ke(kini + 1); }, 7000); }
let tunggu;
const semakSlaid = () => { const i = Math.round(rel.scrollLeft / rel.clientWidth); if (i !== kini) { kini = i; tanda(); } };
// Semasa dileret, teks slaid baharu mula masuk sebaik separuh jalan; semasa bertukar sendiri, tunggu hingga berhenti.
rel.addEventListener('scroll', () => { if (Date.now() > sendiri) semakSlaid(); clearTimeout(tunggu); tunggu = setTimeout(semakSlaid, 120); }, { passive: true });
rel.addEventListener('touchstart', mula, { passive: true });
rel.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); ke(kini + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ke(kini - 1); } });
titik.onclick = e => { const b = e.target.closest('button'); if (b) { ke([...titik.children].indexOf(b)); mula(); } };
jeda.onclick = () => { henti = !henti; tanda(); mula(); };
new ResizeObserver(() => ke(kini, false)).observe(rel);

const slaidHtml = (kelas, tajuk, teks, tindakan, seni) => `<article class="slaid ${kelas}"><div class="bekas"><div class="kata"><h2>${tajuk}</h2><p>${teks}</p><div class="tindakan">${tindakan}</div></div><div class="slaid-seni" aria-hidden="true">${seni}</div></div></article>`;
const SERAGAM = '<div class="pasukan"><img src="assets/img/seragam/pkk-hormat.webp" alt=""><img src="assets/img/seragam/pm-perempuan.webp" alt=""><img src="assets/img/seragam/pkk-lelaki.webp" alt=""></div>';
const LENCANA = '<div class="terapung"><img src="assets/img/lencana/gangsa.webp" alt=""><img src="assets/img/lencana/emas.webp" alt=""><img src="assets/img/lencana/perak.webp" alt=""></div>';
const PAPAN_NOTIS = '<svg class="notis" viewBox="0 0 420 340"><path d="M70 330V60M350 330V60" stroke="#6B4423" stroke-width="22" stroke-linecap="round"/><rect x="24" y="44" width="372" height="226" rx="16" fill="#8A5A2E"/><rect x="42" y="62" width="336" height="190" rx="8" fill="#C98F4E"/><g class="kertas-notis"><path d="M66 84h132v142H66z" fill="#fff"/><path d="M84 112h96M84 134h96M84 156h70" stroke="#6EC4C5" stroke-width="9" stroke-linecap="round"/><circle cx="132" cy="88" r="9" fill="#CF2A30"/></g><path d="m222 80 134 8-6 66-134-8z" fill="#F5BF1F"/><path d="m242 104 88 5M241 124l60 4" stroke="#103B39" stroke-width="9" stroke-linecap="round"/><circle cx="290" cy="86" r="8" fill="#1B1F55"/><path d="m226 168 120-6 3 68-120 6z" fill="#D2EBE8"/><path d="m287 178 16 22-16 22-16-22z" fill="#1B1F55"/><circle cx="288" cy="168" r="8" fill="#CF2A30"/></svg>';
let lukisan = '';
function sepanduk(d, H, semua) {
  const foto = semua.find(a => a.gambar?.length);
  // Hebahan tentang tarikh perjumpaan sudah ada pada slaid pertama; dua hebahan terbaharu yang lain jadi sepanduk.
  const S = H.filter(h => h.pautan !== 'takwim.html').slice(0, 2).map(h => slaidHtml('s-notis', esc(h.tajuk), esc(ringkas(h.keterangan, 150)), pautanHebahan(h.pautan).replace('<a ', '<a class="butang" ') || '<a class="butang" href="#hebahan">Baca hebahan</a>', PAPAN_NOTIS));
  if (foto) S.push(slaidHtml('s-foto', esc(foto.tajuk), esc(ringkas(foto.keterangan, 130)), `<a class="butang" href="aktiviti.html#${encodeURIComponent(foto.id)}">Lihat gambar</a>`, `<div class="bingkai"><img src="${gambar(foto.gambar[0], 1200)}" alt=""></div>`));
  S.push(DAFTAR_BUKA ? slaidHtml('s-daftar', 'Pendaftaran ahli 2027 sudah dibuka', 'Ibu bapa boleh mendaftarkan anak terus dari telefon.', '<a class="butang gelap" href="daftar.html">Daftar sekarang</a>', SERAGAM)
    : slaidHtml('s-daftar', 'Pendaftaran ahli 2027 belum dibuka', 'Tarikhnya akan dimaklumkan di laman ini. Sementara itu, lihat pakaian seragam yang perlu disediakan.', '<a class="butang gelap" href="info.html#seragam">Lihat pakaian seragam</a>', SERAGAM));
  S.push(slaidHtml('s-lencana', 'Kumpul lencana hingga Keris Emas', 'Setiap lencana ada syarat dan notanya. Lihat apa yang anak boleh usahakan dahulu.', '<a class="butang" href="lencana.html">Lihat laluan lencana</a>', LENCANA));
  const html = S.join(''); if (html === lukisan) return; lukisan = html;
  while (rel.children.length > 1) rel.lastElementChild.remove();
  rel.insertAdjacentHTML('beforeend', html);
  titik.innerHTML = slaid().map((s, i) => `<button aria-label="Sepanduk ${i + 1}: ${esc(s.querySelector('h1,h2').textContent)}"></button>`).join('');
  jeda.hidden = false; ke(Math.min(kini, slaid().length - 1), false); mula();
}

muat(d => {
  const hari = hariIni(), H = hebahanAktif(d.hebahan, hari), semua = kumpulTahun(d.aktiviti).flatMap(t => t.senarai), n = seterusnya(kumpulTakwim(d.takwim), hari);
  const baki = n ? Math.max(0, bezaHari(hari, n.tarikh)) : 0;
  $('#kira').innerHTML = n ? `<a class="kira" href="takwim.html"><span>${esc(n.aktiviti === 'Perjumpaan' ? 'Perjumpaan seterusnya' : n.aktiviti)}</span><b>${baki > 1 ? baki : baki ? 'Esok' : 'Hari ini'}</b>${baki > 1 ? '<i>hari lagi</i>' : ''}<strong>${formatTarikh(n.tarikh, n.tarikhAkhir)}</strong></a>` : '';
  papanSeterusnya($('#papan'), d.takwim);
  $('#hebahan').innerHTML = H.length
    ? H.slice(0, 4).map(x => `<li><h3>${esc(x.tajuk)}</h3><p>${esc(x.keterangan)}</p>${pautanHebahan(x.pautan)}</li>`).join('')
    : '<li><p>Tiada hebahan buat masa ini. Lihat <a href="takwim.html" style="margin:0">takwim</a> untuk tarikh perjumpaan.</p></li>';
  $('#terkini').innerHTML = semua.slice(0, 3).map(a => `<a class="kad" href="aktiviti.html#${encodeURIComponent(a.id)}"><div class="muka">${mukaKad(a)}</div><div class="kad-isi"><time>${formatTarikh(a.tarikh, a.tarikhAkhir)}</time><h3>${esc(a.tajuk)}</h3><p>${esc(ringkas(a.keterangan, 130))}</p></div></a>`).join('');
  const tanya = d.ibubapa || [];
  $('#ibu-bapa').hidden = !tanya.length;
  $('#soalan').innerHTML = tanya.map(x => `<details class="undang tanya"><summary>${esc(x.soalan)}</summary><div><p>${esc(x.jawapan)}</p></div></details>`).join('');
  sepanduk(d, H, semua);
  dikemas(d);
});
