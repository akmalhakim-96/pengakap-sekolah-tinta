import { ADMIN_URL, DAFTAR_BUKA } from './config.js';
import { bacaKp, esc, formatTarikh, hariIni } from './logik.js';

const f = document.querySelector('#borang'), $ = s => f.querySelector(s), m = n => f.elements[n];
const idBaharu = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
let id = idBaharu();   // kekal sehingga berjaya, supaya hantar semula tidak menjadi dua rekod
m('TARIKH LAHIR').max = hariIni();
if (DAFTAR_BUKA) { f.hidden = false; document.querySelector('#pengenalan').textContent = 'Diisi oleh ibu bapa atau penjaga. Satu borang untuk seorang anak. Sediakan kad pengenalan atau MyKid anak.'; }

m('NOMBOR KAD PENGENALAN').addEventListener('input', e => {
  const k = bacaKp(e.target.value); if (!k) return;
  m('TARIKH LAHIR').value = k.lahir; m('JANTINA').value = k.jantina;
  bersih(m('TARIKH LAHIR')); bersih($('[name=JANTINA]'));
});
const lama = () => f.querySelectorAll('.lama').forEach(x => { x.hidden = m('KEAHLIAN').value !== 'AHLI LAMA'; m('PANGKAT').required = !x.hidden; });
f.addEventListener('change', e => { if (e.target.name === 'KEAHLIAN') lama(); });
f.addEventListener('input', e => { bersih(e.target); ralat(''); });

const tempat = el => el.closest('.pilih') || el.closest('label');
function bersih(el) { const t = tempat(el); el.classList.remove('salah'); el.removeAttribute('aria-invalid'); t?.querySelector('.ralat-medan')?.remove(); }
function tanda(el, teks) { bersih(el); el.classList.add('salah'); el.setAttribute('aria-invalid', 'true'); tempat(el).insertAdjacentHTML('beforeend', `<span class="ralat-medan">${teks}</span>`); }
function semak(el) {
  const v = el.value.trim();
  if (el.type === 'radio') return m(el.name).value ? '' : 'Pilih satu.';
  if (!v) return el.required ? 'Perlu diisi.' : '';
  if (el.name === 'NOMBOR KAD PENGENALAN') { const k = v.replace(/[\s-]/g, ''); return (/^\d+$/.test(k) ? bacaKp(k) : /^[a-z0-9]{5,20}$/i.test(k)) ? '' : 'Semak semula. Kad pengenalan ada 12 nombor.'; }
  if (el.type === 'date') return el.validity.valid ? '' : 'Semak semula tarikh ini.';
  if (el.type === 'tel') return /^0\d{8,10}$/.test(v.replace(/\D/g, '').replace(/^60/, '0')) ? '' : 'Semak semula nombor telefon.';
  if (el.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Semak semula emel.';
  return '';
}
function ralat(t) { const r = document.querySelector('#ralat'); r.textContent = t; r.hidden = !t; }

f.addEventListener('submit', e => {
  e.preventDefault(); ralat('');
  const lihat = new Set(), salah = [];
  for (const el of f.querySelectorAll('input,select,textarea')) {
    if (el.name === 'laman' || lihat.has(el.name)) continue; lihat.add(el.name);
    const t = semak(el); if (t) { tanda(el, t); salah.push(el); } else bersih(el);
  }
  if (salah.length) { ralat(`${salah.length} bahagian perlu disemak.`); salah[0].focus(); tempat(salah[0]).scrollIntoView({ block: 'center' }); return; }
  bukaTtd();
});

// ===== Tandatangan: dibuka selepas semua medan sah. Setiap kali dibuka, tandatangan bermula kosong. =====
const q = s => document.querySelector(s), dlg = q('#ttd'), kanvas = q('#kanvas'), cx = kanvas.getContext('2d');
let panjang = 0, akhir = null;
function padamTtd() {
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, kanvas.width, kanvas.height);
  cx.strokeStyle = cx.fillStyle = '#1B1F55'; cx.lineWidth = 5; cx.lineCap = cx.lineJoin = 'round';
  panjang = 0; akhir = null; q('#ttd-petunjuk').hidden = false; ralatTtd('');
}
function ralatTtd(t) { const r = q('#ttd-ralat'); r.textContent = t; r.hidden = !t; }
const titik = e => { const k = kanvas.getBoundingClientRect(); return [(e.clientX - k.left) * kanvas.width / k.width, (e.clientY - k.top) * kanvas.height / k.height]; };
kanvas.addEventListener('pointerdown', e => {
  if (akhir) return;
  e.preventDefault(); kanvas.setPointerCapture(e.pointerId); akhir = { id: e.pointerId, p: titik(e) };
  cx.beginPath(); cx.arc(...akhir.p, 2.5, 0, 7); cx.fill(); q('#ttd-petunjuk').hidden = true;
});
kanvas.addEventListener('pointermove', e => {
  if (akhir?.id !== e.pointerId) return;
  for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = titik(x); cx.beginPath(); cx.moveTo(...akhir.p); cx.lineTo(...p); cx.stroke(); panjang += Math.hypot(p[0] - akhir.p[0], p[1] - akhir.p[1]); akhir.p = p; }
});
for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, e => { if (akhir?.id === e.pointerId) { akhir = null; ralatTtd(''); } });   // bukan semasa menulis: kotak akan beralih
function bukaTtd() {
  padamTtd(); q('#ttd-anak').textContent = m('NAMA').value.trim().toUpperCase(); q('#ttd-nama').textContent = m('NAMA PENJAGA').value.trim().toUpperCase(); q('#ttd-tarikh').textContent = formatTarikh(hariIni());
  dlg.showModal();
}
let sibuk = false;
q('#ttd-padam').onclick = padamTtd;
q('#ttd-balik').onclick = () => dlg.close();
dlg.addEventListener('cancel', e => { if (sibuk) e.preventDefault(); });
q('#ttd-hantar').onclick = async () => {
  if (panjang < 150) return ralatTtd('Sila tandatangan dalam kotak dahulu.');
  const data = Object.fromEntries([...new FormData(f)].filter(([k]) => k !== 'laman'));
  data['TARIKH LAHIR'] = data['TARIKH LAHIR'].split('-').reverse().join('/');
  if (data.KEAHLIAN !== 'AHLI LAMA') data.PANGKAT = 'TIADA';
  const b = q('#ttd-hantar'), semua = dlg.querySelectorAll('button'), ttd = kanvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  sibuk = true; kanvas.style.pointerEvents = 'none'; semua.forEach(x => { x.disabled = true; }); b.textContent = 'Menghantar…'; ralatTtd('');
  try {
    let r;
    try { r = await fetch(ADMIN_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'daftar', id, ttd, laman: m('laman').value, data }) }).then(x => x.json()); }
    catch { throw new Error('Borang belum dihantar. Semak internet dan tekan Hantar sekali lagi. Isian anda masih ada.'); }
    if (!r.ok) throw new Error(r.ralat || 'Borang belum dihantar. Cuba sekali lagi.');
    dlg.close(); siap(r.rujukan, data.NAMA.trim().toUpperCase());
  } catch (x) { ralatTtd(x.message); }
  finally { sibuk = false; kanvas.style.pointerEvents = ''; semua.forEach(x => { x.disabled = false; }); b.textContent = 'Hantar pendaftaran'; }
};

function siap(rujukan, nama) {
  const ruang = document.querySelector('#ruang'), tajuk = document.querySelector('h1'), p = document.querySelector('#pengenalan');
  tajuk.textContent = 'Pendaftaran diterima'; p.textContent = `Terima kasih. Pendaftaran ${nama} sudah dihantar kepada Pemimpin.`;
  f.hidden = true; f.style.display = 'none';
  ruang.insertAdjacentHTML('beforeend', `<div class="siap"><div class="papan"><div class="papan-dalam"><span class="label">Nombor rujukan</span><b>${esc(rujukan)}</b></div></div><p>Ambil tangkapan skrin nombor ini untuk simpanan anda.</p><button class="butang gelap" type="button">Daftar anak lain</button><a class="butang kosong" href="info.html#seragam">Lihat pakaian seragam</a></div>`);
  ruang.querySelector('.siap button').onclick = () => {
    // Maklumat penjaga dikekalkan; maklumat anak dikosongkan.
    for (const n of ['NAMA', 'NOMBOR KAD PENGENALAN', 'TARIKH LAHIR', 'KELAS', 'PANGKAT']) m(n).value = '';
    for (const x of f.querySelectorAll('[name=JANTINA],[name=AHLI],[name=KEAHLIAN]')) x.checked = false;
    id = idBaharu(); lama(); ruang.querySelector('.siap').remove(); f.hidden = false; f.style.display = '';
    tajuk.textContent = 'Pendaftaran ahli 2027'; p.textContent = 'Maklumat penjaga dikekalkan. Isi maklumat anak yang seterusnya.'; scrollTo(0, 0); m('NAMA').focus({ preventScroll: true });
  };
  scrollTo(0, 0);
}
