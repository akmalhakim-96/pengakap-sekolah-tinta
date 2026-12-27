// Google tiruan minimum untuk admin-script/Kod.gs.
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
export function mula(buku, prop) {
  const cache = {}, drive = [], emel = [];
  const fail = {}, folder = { getId: () => 'F', createFolder: () => folder, createFile: b => { drive.push(b.n); const id = 'G'.repeat(26) + String(drive.length).padStart(4, '0'); fail[id] = b.x; return { getId: () => id }; } };
  const helai = v => { const s = {
    v, getMaxRows: () => 1000, getLastRow: () => { let n = v.length; while (n && v[n - 1].every(x => !x)) n--; return n; }, insertRowsAfter() {}, setFrozenRows() {}, deleteRow: n => { v.splice(n - 1, 1); },
    getDataRange: () => ({ getDisplayValues: () => { const w = Math.max(1, ...v.map(r => r.length)); return (v.length ? v : [[]]).map(r => Array.from({ length: w }, (_, i) => String(r[i] ?? ''))); } }),
    getRange: (r, c, h = 1, w = 1) => { const j = { setNumberFormat: () => j, setWrap: () => j, setFontWeight: () => j, setValue: x => { while (v.length < r) v.push([]); v[r - 1][c - 1] = x; return j; }, getDisplayValues: () => Array.from({ length: h }, (_, a) => Array.from({ length: w }, (_, b) => String(v[r - 1 + a]?.[c - 1 + b] ?? ''))), setValues: x => { if (x.length !== h || x.some(y => y.length !== w)) throw new Error('saiz julat'); x.forEach((y, a) => { while (v.length < r + a) v.push([]); y.forEach((z, b) => { v[r - 1 + a][c - 1 + b] = z; }); }); return j; } }; return j; } }; return s; };
  const S = Object.fromEntries(Object.entries(buku).map(([id, t]) => [id, Object.fromEntries(Object.entries(t).map(([n, v]) => [n, helai(v)]))]));
  const c = vm.createContext({ console: { log() {}, error() {} }, 
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k] ?? null, setProperty: (k, v) => { prop[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, getUi() { throw new Error('x'); }, create: () => { S.BARU = {}; return { getId: () => 'BARU', insertSheet: n => (S.BARU[n] = helai([])) }; }, openById: id => { if (!S[id]) throw new Error('tiada akses'); return { getSheets: () => Object.values(S[id]), getSheetByName: n => S[id][n] || null, insertSheet: n => (S[id][n] = helai([])) }; } },
    Utilities: { sleep() {}, formatDate: () => '01/01/2027 08:00', getUuid: () => 'u' + Math.random(), DigestAlgorithm: { MD5: 'md5', SHA_256: 'sha256' }, Charset: {}, computeDigest: (a, t) => [...createHash(a).update(t).digest()].map(x => x > 127 ? x - 256 : x), base64Encode: b => Buffer.from(b.map(x => x & 255)).toString('base64'), base64Decode: t => [...Buffer.from(t, 'base64')].map(x => x > 127 ? x - 256 : x), newBlob: (x, j, n) => ({ x, n, getDataAsString: () => Buffer.from(x.map(b => b & 255)).toString('latin1') }) },
    DriveApp: { createFolder: () => folder, getFolderById: () => folder, getFileById: id => ({ moveTo() {}, getBlob: () => ({ getBytes: () => fail[id] }) }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => prop.TALIAN === 'putus' ? 500 : 200, getContent: () => [...readFileSync(new URL('../admin-script/ppm-1a.pdf', import.meta.url))].map(x => x > 127 ? x - 256 : x) }) },
    ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create() {} }) }) }) }) }, Session: { getEffectiveUser: () => ({ getEmail: () => 'sir@contoh.test' }) }, MailApp: { sendEmail: m => emel.push(m) },
    ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) } });
  vm.runInContext(readFileSync(new URL('../admin-script/Kod.gs', import.meta.url), 'utf8').replace(/^const DAFTAR_BUKA = \w+;/m, `const DAFTAR_BUKA = ${!prop.TUTUP};`), c);
  return { c, S, prop, drive, fail, emel, post: b => JSON.parse(c.doPost({ postData: { contents: typeof b === 'string' ? b : JSON.stringify({ kod: 'BETUL', ...b }) } })) };
}
