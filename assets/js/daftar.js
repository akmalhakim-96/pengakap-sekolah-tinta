import { ADMIN_URL } from './config.js';
import { bacaKp, esc, hariIni } from './logik.js';

const f = document.querySelector('#borang'), $ = s => f.querySelector(s), m = n => f.elements[n];
const idBaharu = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
let id = idBaharu();   // kekal sehingga berjaya, supaya hantar semula tidak menjadi dua rekod
m('TARIKH LAHIR').max = hariIni();

m('NOMBOR KAD PENGENALAN').addEventListener('input', e => {
  const k = bacaKp(e.target.value); if (!k) return;
  m('TARIKH LAHIR').value = k.lahir; m('JANTINA').value = k.jantina;
  bersih(m('TARIKH LAHIR')); bersih($('[name=JANTINA]'));
});
const lama = () => f.querySelectorAll('.lama').forEach(x => { x.hidden = m('KEAHLIAN').value !== 'AHLI LAMA'; });
f.addEventListener('change', e => { if (e.target.name === 'KEAHLIAN') lama(); });
f.addEventListener('input', e => { bersih(e.target); ralat(''); });

const tempat = el => el.closest('.pilih') || el.closest('.kotak') || el.closest('label');
function bersih(el) { const t = tempat(el); el.classList.remove('salah'); el.removeAttribute('aria-invalid'); t?.querySelector('.ralat-medan')?.remove(); }
function tanda(el, teks) { bersih(el); el.classList.add('salah'); el.setAttribute('aria-invalid', 'true'); tempat(el).insertAdjacentHTML('beforeend', `<span class="ralat-medan">${teks}</span>`); }
function semak(el) {
  const v = el.value.trim(), n = v.replace(/\D/g, '').replace(/^60/, '0');
  if (el.type === 'radio') return m(el.name).value ? '' : 'Pilih satu.';
  if (el.type === 'checkbox') return el.checked ? '' : 'Tandakan kotak ini untuk meneruskan.';
  if (!v) return el.required ? 'Perlu diisi.' : '';
  if (el.name === 'NOMBOR KAD PENGENALAN') { const k = v.replace(/[\s-]/g, ''); return (/^\d+$/.test(k) ? bacaKp(k) : /^[a-z0-9]{5,20}$/i.test(k)) ? '' : 'Semak semula. Kad pengenalan ada 12 nombor.'; }
  if (el.type === 'date') return el.validity.valid ? '' : 'Semak semula tarikh ini.';
  if (el.type === 'tel') return /^0\d{8,10}$/.test(n) ? '' : 'Semak semula nombor telefon.';
  if (el.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Semak semula emel.';
  if (el.name === 'POSKOD') return /^\d{5}$/.test(v) ? '' : 'Poskod ada 5 nombor.';
  return '';
}
function ralat(t) { const r = document.querySelector('#ralat'); r.textContent = t; r.hidden = !t; }

f.addEventListener('submit', async e => {
  e.preventDefault(); ralat('');
  const lihat = new Set(), salah = [];
  for (const el of f.querySelectorAll('input,select,textarea')) {
    if (el.name === 'laman' || lihat.has(el.name)) continue; lihat.add(el.name);
    const t = semak(el); if (t) { tanda(el, t); salah.push(el); } else bersih(el);
  }
  if (salah.length) { ralat(`${salah.length} bahagian perlu disemak.`); salah[0].focus(); tempat(salah[0]).scrollIntoView({ block: 'center' }); return; }
  const data = Object.fromEntries([...new FormData(f)].filter(([k]) => k !== 'laman' && k !== 'setuju'));
  data['TARIKH LAHIR'] = data['TARIKH LAHIR'].split('-').reverse().join('/');
  if (data.KEAHLIAN !== 'AHLI LAMA') data['NOMBOR KEAHLIAN'] = data['TAHUN MASUK'] = '';
  const b = $('button'); b.disabled = true; b.textContent = 'Menghantar…';
  try {
    let r;
    try { r = await fetch(ADMIN_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'daftar', id, setuju: m('setuju').checked, laman: m('laman').value, data }) }).then(x => x.json()); }
    catch { throw new Error('Borang belum dihantar. Semak internet dan tekan Hantar sekali lagi. Isian anda masih ada.'); }
    if (!r.ok) throw new Error(r.ralat || 'Borang belum dihantar. Cuba sekali lagi.');
    siap(r.rujukan, data.NAMA.toUpperCase());
  } catch (x) { ralat(x.message); }
  finally { b.disabled = false; b.textContent = 'Hantar pendaftaran'; }
});

function siap(rujukan, nama) {
  const ruang = document.querySelector('#ruang'), tajuk = document.querySelector('h1'), p = document.querySelector('#pengenalan');
  tajuk.textContent = 'Pendaftaran diterima'; p.textContent = `Terima kasih. Pendaftaran ${nama} sudah dihantar kepada Pemimpin.`;
  f.hidden = true; f.style.display = 'none';
  ruang.insertAdjacentHTML('beforeend', `<div class="siap"><div class="papan"><div class="papan-dalam"><span class="label">Nombor rujukan</span><b>${esc(rujukan)}</b></div></div><p>Ambil tangkapan skrin nombor ini untuk simpanan anda.</p><button class="butang gelap" type="button">Daftar anak lain</button><a class="butang kosong" href="info.html#seragam">Lihat pakaian seragam</a></div>`);
  ruang.querySelector('.siap button').onclick = () => {
    // Maklumat penjaga dikekalkan; maklumat anak dikosongkan.
    for (const n of ['NAMA', 'NOMBOR KAD PENGENALAN', 'TARIKH LAHIR', 'KELAS', 'NOMBOR KEAHLIAN', 'TAHUN MASUK']) m(n).value = '';
    for (const x of f.querySelectorAll('[name=JANTINA],[name=AHLI],[name=KEAHLIAN],[name=setuju]')) x.checked = false;
    id = idBaharu(); lama(); ruang.querySelector('.siap').remove(); f.hidden = false; f.style.display = '';
    tajuk.textContent = 'Pendaftaran ahli 2027'; p.textContent = 'Maklumat penjaga dikekalkan. Isi maklumat anak yang seterusnya.'; scrollTo(0, 0); m('NAMA').focus({ preventScroll: true });
  };
  scrollTo(0, 0);
}
