// Teks CSV daripada Google Sheet → objek kandungan. Fungsi tulen (tiada DOM).

// [tajuk lajur, medan, jenis]. t = tarikh, g = senarai gambar. Lajur dicari ikut tajuk, bukan kedudukan.
export const TAB = {
  HEBAHAN: { medan: 'hebahan', wajib: 'tajuk', lajur: [['TAJUK', 'tajuk'], ['KETERANGAN', 'keterangan'], ['TARIKH MULA', 'mula', 't'], ['TARIKH TAMAT', 'tamat', 't'], ['PAUTAN', 'pautan']] },
  TAKWIM: { medan: 'takwim', wajib: 'tarikh', lajur: [['TARIKH', 'tarikh', 't'], ['UNIT', 'unit'], ['TEMPAT', 'tempat'], ['AKTIVITI', 'aktiviti'], ['MASA', 'masa'], ['CATATAN', 'catatan'], ['TARIKH AKHIR', 'tarikhAkhir', 't']] },
  AKTIVITI: { medan: 'aktiviti', wajib: 'tajuk', lajur: [['TARIKH', 'tarikh', 't'], ['TARIKH AKHIR', 'tarikhAkhir', 't'], ['TAJUK', 'tajuk'], ['KETERANGAN', 'keterangan'], ['GAMBAR', 'gambar', 'g'], ['VIDEO YOUTUBE', 'video'], ['PAUTAN', 'pautan'], ['KOD', 'id']] },
  ORGANISASI: { medan: 'organisasi', wajib: 'jawatan', lajur: [['BAHAGIAN', 'bahagian'], ['JAWATAN', 'jawatan'], ['NAMA', 'nama']] },
  'IBU BAPA': { medan: 'ibubapa', wajib: 'soalan', lajur: [['SOALAN', 'soalan'], ['JAWAPAN', 'jawapan']] },
  LENCANA: { medan: 'lencana', wajib: 'kod', lajur: [['KOD', 'kod'], ['PERINGKAT', 'peringkat'], ['NAMA', 'nama'], ['PENERANGAN', 'penerangan'], ['SYARAT', 'syarat'], ['PDF', 'pdf']] },
};

export const urlTab = (id, nama) => `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(nama)}`;

export function huraiCsv(t) {
  const baris = []; let r = [], s = '', petik = false;
  t = String(t).replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (petik) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else petik = false; } else s += c; }
    else if (c === '"') petik = true;
    else if (c === ',') { r.push(s); s = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(s); s = ''; baris.push(r); r = []; }
    else s += c;
  }
  if (s || r.length) { r.push(s); baris.push(r); }
  return baris;
}

const BLN = { jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12 };
/** "2/4/2027", "2-Apr-2027", "2 April 2027", "2027-04-02", "2024" → ISO. Hari dahulu, kemudian bulan. Tidak faham → ''. */
export function tarikhIso(x) {
  const t = String(x || '').trim(); let m;
  const iso = (y, b, h) => {
    y = +y; b = +b; h = +h; if (y < 100) y += 2000;
    return b >= 1 && b <= 12 && new Date(Date.UTC(y, b - 1, h)).getUTCDate() === h ? `${y}-${String(b).padStart(2, '0')}-${String(h).padStart(2, '0')}` : '';
  };
  if (/^\d{4}$/.test(t)) return t;
  if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return iso(m[1], m[2], m[3]);
  if ((m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/))) return iso(m[3], m[2], m[1]);
  if ((m = t.match(/(\d{1,2})[\s-]+([A-Za-z]{3})[A-Za-z]*[\s\-,]+(\d{4}|\d{2})$/))) return iso(m[3], BLN[m[2].toLowerCase()] || 0, m[1]);
  return '';
}

/** Pautan Drive (satu atau banyak, dipisah koma, ruang atau baris) → ID fail. Pautan folder diabaikan. */
export function idGambar(x) {
  const id = String(x || '').split(/[\s,;]+/).map(t => (t.match(/\/d\/([\w-]{20,})/) || t.match(/[?&]id=([\w-]{20,})/) || t.match(/^([\w-]{25,})$/) || [])[1]).filter(Boolean);
  return [...new Set(id)];
}

const kodDari = (o, i) => ((o.tajuk || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'aktiviti') + '-' + (String(o.tarikh).slice(0, 4) || i);

/** CSV satu tab → senarai objek, atau null jika ini bukan tab yang dijangka (Google memberi tab pertama apabila nama tab tiada). */
export function bacaTab(csv, nama) {
  const T = TAB[nama], v = huraiCsv(csv), tajuk = (v[0] || []).map(x => x.trim().toUpperCase());
  const ke = T.lajur.map(l => tajuk.indexOf(l[0]));
  if (ke[0] < 0 || ke[1] < 0 || ke[T.lajur.findIndex(l => l[1] === T.wajib)] < 0) return null;
  const guna = new Set();
  return v.slice(1).map((r, n) => {
    const o = {};
    T.lajur.forEach(([, medan, jenis], i) => {
      const x = ke[i] < 0 ? '' : String(r[ke[i]] ?? '').trim();
      o[medan] = jenis === 't' ? tarikhIso(x) : jenis === 'g' ? idGambar(x) : x;
    });
    if (nama === 'AKTIVITI' && o.tajuk) { const asas = o.id || kodDari(o, n); let k = asas, i = 2; while (guna.has(k)) k = asas + '-' + i++; guna.add(k); o.id = k; }
    return o;
  }).filter(o => o[T.wajib]);
}
