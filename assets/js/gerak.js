// Gerakan laman: tajuk naik huruf demi huruf, kandungan muncul bila ditatal, kiraan hari berputar, hiasan terapung.
// Semuanya hiasan sahaja. Tanpa skrip ini, atau dengan "kurangkan gerakan", kandungan terus dipapar seperti biasa.
const akar = document.documentElement;
const SASARAN = '.kad,.hari,.hebahan li,.langkah li,.pantas a,.papan,.lencana-btn,.peringkat header,.carta li,.sekawan p,.undang,.lambang,.senarai-nom li,.ikrar-kad,.model img,.barang tr,.medan-emas .pasukan img,.kepala-seksyen a';
const TAJUK = '#isi h1,#isi h2,.malam .ikrar';

/** Pecahkan tajuk kepada perkataan (dan huruf untuk h1). Pembaca skrin tetap mendengar ayat asal. */
function pecah(el) {
  if (el.childElementCount || el.closest('dialog') || !el.textContent.trim()) return false;
  const teks = el.textContent, huruf = el.tagName === 'H1'; let n = 0;
  const asal = document.createElement('span'); asal.className = 'sr'; asal.textContent = teks;
  const hias = document.createElement('span'); hias.setAttribute('aria-hidden', 'true');
  teks.trim().split(/\s+/).forEach((k, i) => {
    if (i) hias.append(' ');
    const kata = document.createElement('span'); kata.className = 'kt';
    for (const h of huruf ? [...k] : [k]) { const s = document.createElement('span'); s.className = 'hf'; s.style.setProperty('--n', n++); s.textContent = h; kata.append(s); }
    hias.append(kata);
  });
  el.replaceChildren(asal, hias); el.classList.add('pecah', huruf ? 'ikut-huruf' : 'ikut-kata');
  return true;
}

function kira(b) {
  const akhir = +b.textContent; if (!(akhir > 1)) return;
  const mula = performance.now(), t = () => { const x = Math.min(1, (performance.now() - mula) / 1500); b.textContent = Math.round(akhir * (1 - (1 - x) ** 4)); if (x < 1 && b.isConnected) requestAnimationFrame(t); };
  b.style.minWidth = b.offsetWidth + 'px'; b.textContent = 0; t();
}

function hiasan(p) {
  const d = document.createElement('div'); d.className = 'hias'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = [[6, 26, 17, 0], [21, 14, 13, -6], [38, 34, 21, -11], [55, 18, 15, -3], [70, 42, 24, -15], [84, 20, 14, -9], [94, 30, 19, -5]].map(([x, s, t, l]) => `<i style="left:${x}%;width:${s}px;height:${s}px;animation-duration:${t}s;animation-delay:${l}s"></i>`).join('');
  p.prepend(d);
}

/** Penanda kecil yang berjalan di atas laluan lencana mengikut tatalan (komputer sahaja; laluan tidak dipapar pada telefon). */
function pejalan(peta) {
  const p = document.createElement('div'); p.className = 'pejalan'; p.setAttribute('aria-hidden', 'true');
  let d = '', titik = [], minta = false;
  const lukis = () => {
    minta = false; const jalan = peta.querySelector('svg path');
    if (!jalan || !jalan.getClientRects().length) { p.remove(); return; }
    if (!p.isConnected) peta.append(p);
    if (jalan.getAttribute('d') !== d) { d = jalan.getAttribute('d'); const L = jalan.getTotalLength(); titik = Array.from({ length: 401 }, (_, i) => { const q = jalan.getPointAtLength(L * i / 400); return [q.x, q.y]; }); }
    const y = innerHeight * .55 - peta.getBoundingClientRect().top, [a, b] = titik.find(q => q[1] >= y) || titik.at(-1);
    p.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;
  };
  const jadual = () => { if (!minta) { minta = true; requestAnimationFrame(lukis); } };
  addEventListener('scroll', jadual, { passive: true }); new ResizeObserver(jadual).observe(peta); return jadual;
}

if (akar.classList.contains('gerak')) {
  // Data Google Sheet melukis semula kandungan yang sama: yang sudah muncul tidak diulang.
  const sudah = new Set(), cap = e => e.tagName + e.className + e.textContent;
  let dikira = false, langkah;
  const nampak = new IntersectionObserver(E => {
    let n = 0;
    for (const e of E) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      const t = e.target; nampak.unobserve(t); sudah.add(t.dataset.cap); delete t.dataset.cap;
      if (t.classList.contains('pecah')) { t.classList.add('kini'); t.classList.remove('tunggu'); continue; }
      t.style.setProperty('--n', Math.min(n++, 8)); t.classList.replace('tunggu', 'timbul');
      t.addEventListener('animationend', x => { if (x.target === t) t.classList.remove('timbul'); });
    }
  }, { rootMargin: '0px 0px -5% 0px' });
  const jauh = new IntersectionObserver(E => { for (const e of E) e.target.classList.toggle('jauh', !e.isIntersecting); }, { rootMargin: '80px' });
  const sedia = punca => {
    const cari = s => [...(punca.matches?.(s) ? [punca] : []), ...punca.querySelectorAll(s)];
    for (const e of cari(TAJUK)) {
      const c = cap(e); if (e.classList.contains('pecah') || !pecah(e)) continue;
      if (e.closest('.slaid')) continue; // digerakkan oleh kelas .kini pada slaid
      if (sudah.has(c)) e.classList.add('siap'); else { e.dataset.cap = c; e.classList.add('tunggu'); nampak.observe(e); }
    }
    for (const e of cari(SASARAN)) {
      if (e.dataset.cap || e.closest('dialog')) continue;
      const c = cap(e); if (sudah.has(c)) continue;
      e.dataset.cap = c; e.classList.add('tunggu'); nampak.observe(e);
    }
    if (!dikira) for (const b of cari('.kira b')) { dikira = true; kira(b); }
  };
  const isi = document.getElementById('isi');
  document.querySelectorAll('.pentas').forEach(hiasan);
  sedia(isi);
  document.querySelectorAll('.sepanduk,.pentas,.medan-navy,.malam,.jalur-kata,.skaf').forEach(e => jauh.observe(e));
  const peta = document.getElementById('peta'); if (peta) { langkah = pejalan(peta); langkah(); }
  new MutationObserver(M => {
    for (const m of M) for (const n of m.addedNodes) if (n.nodeType === 1 && n.isConnected && !n.closest('.pecah,.hias,.pejalan,svg')) sedia(n);
    langkah?.();
  }).observe(isi, { childList: true, subtree: true });
  akar.classList.add('gerak-siap');

  // Tetikus: lapisan banner utama bergerak sedikit supaya nampak dalam.
  const kem = document.querySelector('.s-kem');
  if (kem && matchMedia('(hover:hover) and (pointer:fine)').matches) kem.addEventListener('pointermove', e => {
    kem.style.setProperty('--x', (e.clientX / innerWidth - .5).toFixed(3));
  }, { passive: true });
}
