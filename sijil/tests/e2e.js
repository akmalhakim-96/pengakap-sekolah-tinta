/* Ujian hujung ke hujung dalam mod contoh (Kod.gs sebenar atas servis tiruan). Perlu Playwright.  node tests/e2e.js [folder tangkap layar] */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), A = require('node:assert/strict');
const AKAR = path.join(__dirname, '..'), KELUAR = process.argv[2] || '';
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let f = path.join(AKAR, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html'; if (!path.extname(f)) f += '.html';   // seperti GitHub Pages
  fs.readFile(f, (e, d) => { if (!e && f.endsWith('config.js')) d = String(d).replace(/API_URL: '[^']*'/, "API_URL: ''");   // JANGAN sentuh sistem sebenar
    r.writeHead(e ? 404 : 200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
/** PDF satu muka surat A4 melintang sebagai template. */
function pdfUji() {
  const o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count 1/Kids[3 0 R]>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Contents 4 0 R/Resources<<>>>>'], s = '0.1 0.4 0.25 RG 8 w 20 20 802 555 re S';
  o.push(`<</Length ${s.length}>>\nstream\n${s}\nendstream`); let t = '%PDF-1.4\n', x = [];
  o.forEach((v, i) => { x.push(t.length); t += `${i + 1} 0 obj\n${v}\nendobj\n`; }); const m = t.length;
  return Buffer.from(t + `xref\n0 5\n0000000000 65535 f \n${x.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 5/Root 1 0 R>>\nstartxref\n${m}\n%%EOF`);
}
(async () => {
  await new Promise(ok => server.listen(0, ok));
  const U = `http://localhost:${server.address().port}/`, b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 850 }, acceptDownloads: true }), ralat = [];
  c.setDefaultTimeout(15000); await c.addInitScript(() => { if (!localStorage.getItem('pengakap_bahasa')) localStorage.setItem('pengakap_bahasa', 'bm'); });
  const buka = async (url, w) => { const p = await c.newPage(); if (w) await p.setViewportSize({ width: w, height: 844 }); p.on('pageerror', e => ralat.push(url + ': ' + e.message)); p.on('request', q => { if (/script\.google/.test(q.url())) ralat.push('memanggil sistem sebenar: ' + q.url().slice(0, 40)); }); p.on('dialog', d => d.accept()); await p.goto(U + url); return p; };
  const gambar = (p, n) => KELUAR ? p.screenshot({ path: path.join(KELUAR, n + '.png'), fullPage: true }) : null, langkah = s => console.log('✓ ' + s);
  const lebar = async (p, n) => A.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ': tiada skrol mendatar');

  // 1. Template daripada PDF; seret kotak nama; simpan
  const u = await buka('urus'); await u.fill('#kod', 'salah'); await u.click('form button'); await u.waitForSelector('.notis-salah'); await u.fill('#kod', 'contoh-admin'); await u.click('form button'); await u.click('[data-tab=template]'); await u.click('[data-edit=L02]');
  await u.setInputFiles('#e-fail', { name: 't.pdf', mimeType: 'application/pdf', buffer: pdfUji() }); await u.waitForSelector('[data-kotak=nama]');
  const kotak = u.locator('[data-kotak=nama]'), k0 = await kotak.boundingBox(); await u.mouse.move(k0.x + k0.width / 2, k0.y + k0.height / 2); await u.mouse.down(); await u.mouse.move(k0.x + k0.width / 2 + 40, k0.y + k0.height / 2 - 50, { steps: 5 }); await u.mouse.up();
  const k1 = await kotak.boundingBox(); A.ok(Math.abs(k1.y - k0.y + 50) < 3 && Math.abs(k1.x - k0.x - 40) < 3, 'kotak ikut tetikus');
  await u.keyboard.press('ArrowDown'); await gambar(u, 'e-sunting'); await u.click('[data-simpan-t]'); await u.waitForSelector('.notis-baik'); langkah('template PDF dimuat naik, kotak dialih, disimpan');

  // 2. Jana 40 sijil dengan tampalan; dua nama perlu perhatian
  const murid = await u.evaluate(() => [...new Set([...document.querySelectorAll('#murid option')].map(o => o.value))]).catch(() => []); await u.click('[data-tab=jana]');
  const nama = (murid.length ? murid : await u.evaluate(() => [...new Set([...document.querySelectorAll('#murid option')].map(o => o.value))])).filter(n => !/SENAMA/.test(n)).slice(-40); A.equal(nama.length, 40);
  await u.selectOption('#g-lencana', 'L02'); await u.fill('#g-teks', 'Bil\tNama Murid\tKad Pengenalan\tNo Sijil\n' + nama.map((n, i) => `${i + 1}\t${i === 3 ? n.replace('BIN', 'BIIN').replace(/.$/, '') : n}\t000000-00-${String(1000 + i)}\tW-${String(i + 1).padStart(4, '0')}`).join('\n')); await u.click('#f-tampal button');
  await u.waitForSelector('.jadual tbody tr:nth-child(40)'); A.equal(await u.locator('.baris-salah').count(), 1); await u.click('[data-hantar]'); await u.waitForSelector('.notis-salah', { state: 'attached' });
  await u.selectOption('[data-calon="3"]', { index: 1 }); await u.locator('[data-no="5"]').fill('W-0001'); await u.locator('[data-no="7"]').focus(); await u.keyboard.press('Tab'); await u.locator('.tajuk h2').click(); A.equal(await u.locator('.baris-salah').count(), 2, 'no. berulang ditanda'); await u.locator('[data-no="5"]').fill('W-0006'); await u.locator('.tajuk h2').click();
  await u.waitForFunction(() => !document.querySelector('.baris-salah')); await u.click('[data-pra="0"]'); await u.waitForFunction(() => { const k = document.querySelector('dialog canvas'); return k && k.width === 1600; }); await gambar(u, 'e-pratonton'); await u.click('dialog [data-tutup]');
  await u.click('[data-hantar]'); await u.waitForSelector('.notis-baik'); A.match(await u.innerText('.notis-baik'), /^40 sijil/); langkah('40 sijil dijana dan dihantar');

  // 3. Pelulus baharu: Sir jana kod → Pemimpin Unit aktifkan, tandatangan, tolak 1, lulus selebihnya
  await u.click('[data-tab=pelulus]'); await u.fill('#em-COORDINATOR', 'coordinator@contoh.test'); await u.click('[data-emel=COORDINATOR] button'); await u.fill('#k-god', 'salah'); await u.click('dialog [type=submit]'); await u.waitForSelector('dialog .notis-salah'); await u.fill('#k-god', 'contoh-god'); await u.click('dialog [type=submit]'); await u.waitForSelector('.notis-baik:has-text("coordinator@contoh.test")'); const kod = await u.innerText('.kod-besar code'); await gambar(u, 'e-kod');
  const l = await buka('lulus', 390); await l.click('[data-peranan=COORDINATOR]'); await l.click('[data-mod]'); await l.fill('#kod', kod); await l.fill('#kata', 'password-baharu'); await l.fill('#ulang', 'password-lain'); await l.click('[type=submit]'); await l.waitForSelector('.notis-salah');
  await l.fill('#kod', kod); await l.fill('#kata', 'password-baharu'); await l.fill('#ulang', 'password-baharu'); await l.click('[type=submit]'); await l.fill('#nama', 'coordinator baharu rekaan'); await l.locator('#ttd').scrollIntoViewIfNeeded(); const t = await l.locator('#ttd').boundingBox();
  await l.mouse.move(t.x + 30, t.y + 60); await l.mouse.down(); for (let i = 1; i < 20; i++) await l.mouse.move(t.x + 30 + i * 13, t.y + 60 + 30 * Math.sin(i)); await l.mouse.up(); await gambar(l, 'e-ttd'); await l.click('[data-ttd-semak]'); await l.click('[data-ttd-simpan]'); await l.waitForSelector('.baris');
  await lebar(l, 'lulus'); await l.locator('.baris li', { hasText: 'W-0002' }).locator('input').check(); await l.click('[data-tolak]'); await l.fill('#sebab', 'Ejaan nama'); await l.click('[data-tolak-ya]'); await l.waitForSelector('.notis-baik:has-text("1 sijil ditolak")'); await l.click('[data-semua]'); await l.click('[data-lulus]'); await l.waitForSelector('.kosong'); await gambar(l, 'e-lulus-kosong'); langkah('Pemimpin Unit: kod, password, tandatangan, tolak 1, lulus selebihnya');

  // 4. Sir betulkan yang ditolak; Pemimpin Unit lulus; Guru Besar lulus semua → PDF disimpan
  await u.click('[data-segar]'); await u.click('[data-tab=senarai]'); await u.click('[data-status=DITOLAK]'); await u.fill('#f-q', 'W-0002'); await u.click('[data-betul]'); await u.fill('#b-no', 'W-0002A'); await gambar(u, 'e-betul'); await u.click('dialog [type=submit]'); await u.waitForSelector('.notis-baik');
  await l.click('[data-segar]'); await l.click('[data-semua]'); await l.click('[data-lulus]'); await l.waitForSelector('.notis-baik:has-text("1 sijil diluluskan")');
  const p = await buka('lulus', 390); await p.evaluate(() => localStorage.setItem('pg_peranan', 'PRINCIPAL')); await p.reload(); await p.fill('#kata', 'contoh-lulus'); await p.click('[type=submit]'); await p.click('[data-semua]'); const bil = +(await p.innerText('[data-lulus]')).match(/\d+/)[0]; A.ok(bil >= 42); await p.click('[data-lulus]');
  await p.waitForFunction(() => / PDF sijil disimpan/.test(document.querySelector('#drive')?.textContent || ''), null, { timeout: 90000 }); A.equal(+(await p.innerText('#drive')).match(/\d+/)[0], bil); langkah(`Guru Besar lulus ${bil} sijil; ${bil} PDF disimpan`);

  // 5. Ibu bapa: cari, lihat, muat turun; QR batal
  const i = await buka('', 390); await i.fill('#q', nama[1]); await i.click('#cari button'); await i.waitForSelector('.murid'); A.match(await i.innerText('.murid'), /W-0002A/); await lebar(i, 'ibu bapa');
  await i.locator('.sijil-murid li', { hasText: 'W-0002A' }).locator('a').click(); await i.fill('#ic', '000000000000'); await i.click('#buka button'); await i.waitForSelector('.notis-salah'); await i.fill('#ic', '000000-00-1001'); await i.click('#buka button'); await i.waitForSelector('#sijil-imej canvas'); await lebar(i, 'sijil'); await gambar(i, 'e-sah'); const [turun] = await Promise.all([i.waitForEvent('download'), i.click('#turun')]); A.match(turun.suggestedFilename(), /W-0002A\.pdf$/); if (KELUAR) await turun.saveAs(path.join(KELUAR, 'sijil.pdf')); const pautan = i.url();
  await u.click('[data-segar]'); await u.click('[data-tab=senarai]'); await u.click('[data-status=SIAP]'); await u.fill('#f-q', 'W-0002A'); await u.click('[data-batal]'); await u.fill('#x-god', 'contoh-god'); await u.click('dialog [type=submit]'); await u.waitForSelector('.notis-baik'); await i.goto(pautan); await i.waitForSelector('.cap-tidak'); A.match(await i.innerText('.cap-tidak'), /dibatalkan/i); langkah('ibu bapa muat turun PDF; sijil batal ditunjukkan pada QR');

  // Sijil luar: gambar → PDF → rekod murid
  await u.click('[data-tab=muatnaik]'); await u.selectOption('#l-lencana', { label: 'PKK · Lencana Keris Gangsa' }); await u.fill('#l-nama', nama[2]); await u.fill('#l-ic', '000000-00-7777'); const png = await u.evaluate(() => { const k = document.createElement('canvas'); k.width = 1200; k.height = 1700; const c = k.getContext('2d'); c.fillStyle = '#fd6'; c.fillRect(0, 0, 1200, 1700); return k.toDataURL('image/png').split(',')[1]; });
  await u.setInputFiles('#l-fail', { name: 'keris.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await u.waitForSelector('#l-pra canvas'); await gambar(u, 'e-luar'); await u.click('#f-luar [type=submit]'); await u.waitForSelector('.notis-baik:has-text("rekod murid")'); await u.fill('#f-q', nama[2]); await u.locator('#senarai tr', { hasText: 'Keris Gangsa' }).locator('[data-lihat]').click(); await u.waitForSelector('[data-turun]:not([disabled])'); await u.click('dialog [data-tutup]');
  await i.goto(U); await i.fill('#q', nama[2]); await i.click('#cari button'); await i.waitForSelector('.murid:has-text("Keris Gangsa")'); A.ok(!/·\s*$/.test(await i.locator('.sijil-murid li', { hasText: 'Keris Gangsa' }).locator('small').innerText()), 'tiada titik tergantung tanpa no. sijil'); langkah('sijil luar dimuat naik terus ke rekod murid');
  // Dari Google Sheet: pilih semua yang sedia, betulkan nama, isi kad pengenalan, hantar
  await u.click('[data-tab=sheet]'); await u.waitForSelector('[data-s]'); await gambar(u, 'e-sheet'); A.equal(await u.locator('[data-hantar-sheet]').isDisabled(), true); await u.click('[data-pilih-sedia]'); await u.waitForSelector('[data-hantar-sheet]:has-text("3 sijil")');
  const cuban = u.locator('[data-s]', { hasText: 'S-004' }), luqman = u.locator('[data-s]', { hasText: 'S-005' }); await luqman.locator('[data-s-ic]').fill('00000000'); await u.waitForSelector('[data-hantar-sheet]:has-text("3 sijil")'); await luqman.locator('[data-s-ic]').fill('000000-00-4321'); await u.waitForSelector('[data-hantar-sheet]:has-text("4 sijil")');
  await cuban.locator('select').selectOption({ index: 1 }); const icCuban = cuban.locator('[data-s-ic]'); if (!(await icCuban.inputValue())) await icCuban.fill('000000-00-4322'); await u.waitForSelector('[data-hantar-sheet]:has-text("5 sijil")'); await u.click('[data-hantar-sheet]'); await u.waitForSelector('.notis-baik'); await gambar(u, 'e-sheet-hantar'); const hs = await u.innerText('.notis-baik'); console.log('  ' + hs); A.match(hs, /^\d sijil dihantar/); langkah('Sheet: dipilih, dilengkapkan dan dihantar');
  // Password: tukar kod admin & God Master, lupa kod admin
  const tukar = async (skop, j, god, baru) => { await u.fill(`${skop} #r-god-${j}`, god); await u.fill(`${skop} #r-baru-${j}`, baru); await u.fill(`${skop} #r-ulang-${j}`, baru); await u.click(`${skop} [data-rahsia=${j}] [type=submit]`); };
  await u.click('[data-tab=password]'); await gambar(u, 'e-password'); await tukar('main', 'GOD_MASTER', 'contoh-god', 'god-baharu-1'); await u.waitForSelector('.notis-baik:has-text("God Master sudah ditukar")'); await tukar('main', 'KOD_ADMIN', 'god-baharu-1', 'admin-baharu-1'); await u.waitForSelector('.notis-baik:has-text("Kod admin sudah ditukar")');
  await u.click('[data-keluar]'); await u.click('[data-lupa]'); await tukar('dialog', 'KOD_ADMIN', 'god-baharu-1', 'admin-baharu-2'); await u.waitForSelector('[data-tab=jana]'); langkah('God Master menukar kod admin dan God Master; lupa kod admin');
  // 6. Telefon & bahasa: tiada teks BM yang tertinggal dalam English
  for (const x of ['sheet', 'jana', 'muatnaik', 'senarai', 'template', 'pelulus', 'password']) { await u.setViewportSize({ width: 390, height: 844 }); await u.click(`[data-tab=${x}]`); if (x === 'sheet') await u.waitForSelector('[data-s]'); await lebar(u, 'urus ' + x); await gambar(u, 'e-m-' + x); }
  const tinggal = new Set(), kutip = async q => (await q.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, 4); let n; while ((n = w.nextNode())) { const e = n.parentElement; if (!e.closest('[data-asal],script,style,textarea,[data-bahasa],code') && e.getClientRects().length) o.push(n.data.trim()); } return o; })).filter(s => !/menu Sijil Pengakap/.test(s)).forEach(s => { if (/\b(sijil|anda|untuk|dan|yang|murid|tiada|belum|nama|pilih|kod|lencana|tarikh|semua|menunggu)\b/i.test(s)) tinggal.add(s); });
  await u.click('[data-lang=en]'); for (const x of ['sheet', 'jana', 'muatnaik', 'senarai', 'template', 'pelulus', 'password']) { await u.click(`[data-tab=${x}]`); if (x === 'sheet') await u.waitForSelector('[data-s]'); await kutip(u); } await u.click('[data-tab=template]'); await u.click('[data-edit=L02]'); await u.waitForSelector('.kotak'); await kutip(u); await gambar(u, 'e-m-sunting'); await lebar(u, 'sunting');
  await p.reload(); await p.waitForSelector('main h1'); await kutip(p); await i.goto(U); await i.waitForSelector('.murid,.kosong'); await kutip(i); A.deepEqual([...tinggal], [], 'teks BM tertinggal dalam English');
  await i.click('[data-lang=ar]'); A.equal(await i.evaluate(() => document.documentElement.dir), 'rtl'); await lebar(i, 'Arab'); await gambar(i, 'e-arab'); langkah('390 px, English dan Arab');
  A.deepEqual(ralat, []); await b.close(); server.close(); console.log('SEMUA LULUS');
})().catch(e => { console.error('GAGAL:', e.message); process.exit(1); });
