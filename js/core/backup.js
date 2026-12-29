// Whole-app backup as one JSON file, photos included when they can be read.
import { COLLECTIONS, list, save, remove, status } from './store.js';
import { toDataUrl, fromDataUrl } from './media.js';
import { today } from './dates.js';

export async function exportAll() {
  const out = { app: 'ascend', version: 1, exportedAt: new Date().toISOString(), collections: {}, photos: {} };
  for (const c of COLLECTIONS) out.collections[c] = Object.fromEntries(list(c).map(({ id, ...d }) => [id, d]));
  let missing = 0;
  for (const p of list('photos')) try { out.photos[p.asset] = await toDataUrl(await status.backend.getPhoto(p.asset)); } catch { missing++; }
  await status.backend.saveFile(`ascend-backup-${today()}.json`, JSON.stringify(out));
  return missing;
}
export async function readBackup(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { throw new Error('This file is not a valid backup.'); }
  if (d?.app !== 'ascend' || typeof d.collections !== 'object') throw new Error('This file is not an ASCEND backup.');
  return d;
}
export const backupSize = d => Object.values(d.collections).reduce((n, c) => n + Object.keys(c).length, 0);
export async function importAll(d) {
  const ids = {};
  for (const [old, url] of Object.entries(d.photos || {})) ids[old] = await status.backend.putPhoto(fromDataUrl(url));
  for (const c of COLLECTIONS) for (const [id, doc] of Object.entries(d.collections[c] || {})) if (doc && typeof doc === 'object' && !Array.isArray(doc)) {
    if (c === 'photos') { if (!ids[doc.asset]) continue; save(c, id, { ...doc, asset: ids[doc.asset] }); } else save(c, id, doc);
  }
}
export async function eraseAll() {
  for (const p of list('photos')) await status.backend.dropPhoto(p.asset).catch(() => {});
  for (const c of COLLECTIONS) for (const { id } of list(c)) remove(c, id);
}
