// Muat kandungan: benih dalam repo → simpanan telefon → Google Sheet (jika disambung).
import { API_URL } from './config.js';
const KUNCI = 'pengakap_kandungan_v1';
const BAHAGIAN = ['hebahan', 'takwim', 'aktiviti', 'organisasi', 'lencana'];

/** Data Sheet mengganti benih, satu bahagian pada satu masa. Bahagian yang tiada atau rosak kekal benih. */
export function gabung(benih, sheet) {
  const d = { ...benih };
  if (sheet && sheet.ok) for (const b of BAHAGIAN) if (Array.isArray(sheet[b])) d[b] = sheet[b];
  if (sheet && sheet.ok && Array.isArray(sheet.program)) d.takwim = d.takwim.concat(sheet.program);
  if (sheet && sheet.dikemas) d.dikemas = sheet.dikemas;
  return d;
}

const simpanan = () => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch { return null; } };

export async function muat(papar) {
  const benih = await fetch('data/kandungan.json').then(r => r.json());
  const lama = API_URL ? simpanan() : null;
  papar(gabung(benih, lama));
  if (!API_URL) return;
  try {
    const baru = await fetch(API_URL).then(r => r.json());
    if (!baru.ok) return;
    const teks = JSON.stringify(baru);
    if (teks === JSON.stringify(lama)) return;
    try { localStorage.setItem(KUNCI, teks); } catch { /* telefon penuh: abaikan */ }
    papar(gabung(benih, baru));
  } catch (e) { console.warn('Sheet tidak dapat dibaca, guna kandungan simpanan.', e); }
}

export const muatInfo = () => fetch('data/info.json').then(r => r.json());

/** Alamat gambar Drive (kongsi "Anyone with the link"). */
export const gambar = (id, w = 800) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}`;
