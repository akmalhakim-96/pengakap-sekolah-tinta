// Fungsi tulen (tiada DOM) supaya mudah diuji.
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Hanya https atau halaman laman ini; selain itu kosong. */
export function urlSelamat(u) {
  u = String(u ?? '').trim();
  if (/^https:\/\/[^\s"'<>]+$/i.test(u)) return u;
  if (/^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(u)) return u;
  return '';
}

/** Tarikh hari ini di Malaysia, "2027-04-02". */
export const hariIni = (t = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(t);

const pecah = iso => String(iso || '').split('-').map(Number);
export const namaBulan = n => BULAN[n - 1] || '';
export function namaHari(iso) {
  const [y, m, d] = pecah(iso);
  return d ? HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] : '';
}

/** "2 April 2027", "11 – 13 November 2022", "2024". */
export function formatTarikh(iso, akhir) {
  const [y, m, d] = pecah(iso);
  if (!y) return '';
  if (!m) return String(y);
  if (!d) return `${BULAN[m - 1]} ${y}`;
  const [y2, m2, d2] = pecah(akhir);
  if (!d2 || akhir === iso) return `${d} ${BULAN[m - 1]} ${y}`;
  if (y !== y2) return `${d} ${BULAN[m - 1]} ${y} – ${d2} ${BULAN[m2 - 1]} ${y2}`;
  if (m !== m2) return `${d} ${BULAN[m - 1]} – ${d2} ${BULAN[m2 - 1]} ${y}`;
  return `${d} – ${d2} ${BULAN[m - 1]} ${y}`;
}

export const bezaHari = (dari, ke) => Math.round((Date.parse(ke) - Date.parse(dari)) / 864e5);
export function teksBeza(n) {
  return n < 0 ? '' : n === 0 ? 'Hari ini' : n === 1 ? 'Esok' : `${n} hari lagi`;
}

/** Hebahan yang sudah mula dan belum tamat, terbaharu dahulu. */
export function hebahanAktif(senarai, hari) {
  return (senarai || [])
    .filter(h => h.tajuk && (!h.mula || h.mula <= hari) && (!h.tamat || h.tamat >= hari))
    .sort((a, b) => String(b.mula || '').localeCompare(String(a.mula || '')));
}

/** Satu entri setiap tarikh + aktiviti; unit di tempat yang sama digabung. */
export function kumpulTakwim(senarai, unit = '') {
  const peta = new Map();
  for (const t of senarai || []) {
    if (!t.tarikh) continue;
    if (unit && t.unit && t.unit !== unit) continue;
    const k = [t.tarikh, t.aktiviti, t.masa, t.catatan].join('|');
    if (!peta.has(k)) peta.set(k, { tarikh: t.tarikh, tarikhAkhir: t.tarikhAkhir || '', aktiviti: t.aktiviti || 'Perjumpaan', masa: t.masa || '', catatan: t.catatan || '', jenis: t.jenis || '', lokasi: [] });
    const e = peta.get(k);
    const l = e.lokasi.find(x => x.tempat === (t.tempat || ''));
    if (l) { if (t.unit && !l.unit.includes(t.unit)) l.unit.push(t.unit); }
    else e.lokasi.push({ tempat: t.tempat || '', unit: t.unit ? [t.unit] : [] });
  }
  return [...peta.values()].sort((a, b) => a.tarikh.localeCompare(b.tarikh));
}

export const seterusnya = (kumpulan, hari) => kumpulan.find(e => (e.tarikhAkhir || e.tarikh) >= hari) || null;

/** [{tahun, senarai}] terbaharu dahulu. Tarikh tahun sahaja berada di hujung tahunnya. */
export function kumpulTahun(aktiviti) {
  const peta = new Map();
  for (const a of aktiviti || []) {
    const th = String(a.tarikh || '').slice(0, 4) || 'Lain-lain';
    if (!peta.has(th)) peta.set(th, []);
    peta.get(th).push(a);
  }
  return [...peta].sort((a, b) => b[0].localeCompare(a[0]))
    .map(([tahun, senarai]) => ({ tahun, senarai: senarai.sort((a, b) => String(b.tarikh).localeCompare(String(a.tarikh))) }));
}

/** Teks sel → [{tajuk, item:[{teks, sub:[]}]}]. "# " = tajuk kecil, "- " = pecahan. */
export function huraiSyarat(teks) {
  const hasil = [];
  let k = null;
  for (const baris of String(teks || '').split(/\r?\n/)) {
    const b = baris.trim();
    if (!b) continue;
    if (b.startsWith('#')) { k = { tajuk: b.replace(/^#+\s*/, ''), item: [] }; hasil.push(k); continue; }
    if (!k) { k = { tajuk: '', item: [] }; hasil.push(k); }
    if (/^[-•]\s*/.test(b) && k.item.length) k.item[k.item.length - 1].sub.push(b.replace(/^[-•]\s*/, ''));
    else k.item.push({ teks: b.replace(/^(\d+[.)]|[-•])\s*/, ''), sub: [] });
  }
  return hasil;
}

/** No. MyKad/MyKid → {lahir: "2017-03-05", jantina}. Selain 12 nombor yang sah: null. */
export function bacaKp(kp, hari = hariIni()) {
  const n = String(kp || '').replace(/[\s-]/g, '');
  if (!/^\d{12}$/.test(n)) return null;
  const abad = Number(n.slice(0, 2)) > Number(hari.slice(2, 4)) ? '19' : '20', lahir = `${abad}${n.slice(0, 2)}-${n.slice(2, 4)}-${n.slice(4, 6)}`, t = new Date(lahir + 'T00:00:00Z');
  if (isNaN(t) || t.toISOString().slice(0, 10) !== lahir) return null;
  return { lahir, jantina: Number(n[11]) % 2 ? 'LELAKI' : 'PEREMPUAN' };
}
