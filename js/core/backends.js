// Two interchangeable storage backends with the same small interface:
//   subscribe(collection, next(Map, confirmed), error)  set(collection, id, data)  remove(collection, id)
//   putPhoto(blob) -> id   photoUrl(id) -> url   getPhoto(id) -> Blob   dropPhoto(id)   saveFile(name, text)

export async function claudeBackend() {
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const id = user && await user.id();
  if (!db || !id) return null;
  const col = c => db.collection(`data/users/${id}/lists/${c}`);
  // Photo and file support can arrive later than the data, so they are resolved on use.
  const need = async (name, msg) => { const x = await claude.use(name); if (!x) throw new Error(msg); return x; };
  const assets = () => need('assets', 'Photos cannot be stored in this view.');
  return {
    kind: 'claude',
    subscribe: (c, next, error) => col(c).onSnapshot(s => next(new Map(s.docs.map(d => [d.id, d.data()])), !s.metadata.fromCache), error),
    set: (c, i, d) => col(c).doc(i).set(d),
    remove: (c, i) => col(c).doc(i).delete(),
    putPhoto: async b => (await (await assets()).upload(b)).id,
    photoUrl: async i => '/_blob/' + i,
    getPhoto: async i => { const r = await fetch('/_blob/' + i); if (!r.ok) throw new Error('Photo unavailable'); return r.blob(); },
    dropPhoto: async i => { await (await assets()).delete(i); },
    saveFile: async (filename, data) => { await (await need('downloads', 'Saving files is not available in this view.')).save({ filename, data }); },
  };
}

const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
export async function localBackend() {
  const open = indexedDB.open('ascend', 1);
  open.onupgradeneeded = () => { open.result.createObjectStore('docs'); open.result.createObjectStore('photos'); };
  const db = await req(open);
  const write = (store, f) => new Promise((ok, no) => {
    const t = db.transaction(store, 'readwrite'); f(t.objectStore(store));
    t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('Storage write failed'));
  });
  const read = (store, f) => req(f(db.transaction(store).objectStore(store)));
  navigator.storage?.persist?.().catch(() => {});
  const listeners = {}, urls = new Map();
  const chan = 'BroadcastChannel' in self ? new BroadcastChannel('ascend') : null;
  const load = async c => {
    const r = IDBKeyRange.bound(c + '/', c + '0', false, true);
    const t = db.transaction('docs').objectStore('docs');
    const [k, v] = await Promise.all([req(t.getAllKeys(r)), req(t.getAll(r))]);
    return new Map(k.map((x, i) => [x.slice(c.length + 1), v[i]]));
  };
  if (chan) chan.onmessage = async e => listeners[e.data]?.(await load(e.data), true);
  return {
    kind: 'local',
    subscribe: (c, next, error) => { listeners[c] = next; load(c).then(m => next(m, true)).catch(error); },
    set: async (c, i, d) => { await write('docs', s => s.put(d, `${c}/${i}`)); chan?.postMessage(c); },
    remove: async (c, i) => { await write('docs', s => s.delete(`${c}/${i}`)); chan?.postMessage(c); },
    // Bytes, not Blobs: older iOS versions lose Blobs kept in IndexedDB.
    putPhoto: async b => { const i = crypto.randomUUID(), buf = await b.arrayBuffer(); await write('photos', s => s.put({ buf, type: b.type }, i)); return i; },
    getPhoto: async i => { const x = await read('photos', s => s.get(i)); if (!x) throw new Error('Photo not found'); return new Blob([x.buf], { type: x.type }); },
    async photoUrl(i) { if (!urls.has(i)) urls.set(i, URL.createObjectURL(await this.getPhoto(i))); return urls.get(i); },
    dropPhoto: async i => { await write('photos', s => s.delete(i)); URL.revokeObjectURL(urls.get(i)); urls.delete(i); },
    saveFile: async (name, text) => {
      const file = new File([text], name, { type: 'application/json' });
      const touch = matchMedia('(pointer:coarse)').matches;
      if (touch && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    },
  };
}
