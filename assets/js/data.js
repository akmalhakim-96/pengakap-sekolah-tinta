// Muat kandungan: benih dalam repo → simpanan telefon → Google Sheet.
import { SHEET_ID } from './config.js';
import { TAB, urlTab, bacaTab } from './sheet.js';
const KUNCI = 'pengakap_kandungan_v2';

/** Data Sheet mengganti benih, satu bahagian pada satu masa. Bahagian yang tiada atau rosak kekal benih. */
export function gabung(benih, sheet) {
  const d = { ...benih };
  for (const { medan } of Object.values(TAB)) if (Array.isArray(sheet?.[medan])) d[medan] = sheet[medan];
  return d;
}

const simpanan = () => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch { return null; } };

async function bacaSheet() {
  const o = {};
  await Promise.all(Object.entries(TAB).map(async ([nama, t]) => {
    try {
      const r = await fetch(urlTab(SHEET_ID, nama));
      const s = r.ok ? bacaTab(await r.text(), nama) : null;
      if (s) o[t.medan] = s;
    } catch (e) { console.warn(`Tab ${nama} tidak dapat dibaca, guna salinan terakhir.`, e.message); }
  }));
  return o;
}

export async function muat(papar) {
  const benih = await fetch('data/kandungan.json').then(r => r.json());
  if (!SHEET_ID) return papar(benih);
  const lama = simpanan();
  papar(gabung(benih, lama));
  const baru = { ...lama, ...await bacaSheet() };
  const kunci = o => JSON.stringify(Object.values(TAB).map(t => o?.[t.medan]));
  if (kunci(baru) === kunci(lama)) return;
  try { localStorage.setItem(KUNCI, JSON.stringify(baru)); } catch { /* telefon penuh: abaikan */ }
  papar(gabung(benih, baru));
}

export const muatInfo = () => fetch('data/info.json').then(r => r.json());

/** Alamat gambar Drive (kongsi "Anyone with the link"). */
export const gambar = (id, w = 800) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}`;
