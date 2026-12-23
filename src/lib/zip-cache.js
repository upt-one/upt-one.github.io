// the feed zips as sharepoint sent them, one entry per file name: { version, bytes }.
// every call rejects when the browser denies storage. the caller treats that as a miss.
const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open('kpi-dashboard', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('zips');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const run = async (mode, work) => {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('zips', mode);
      const request = work(tx.objectStore('zips'));
      tx.oncomplete = () => resolve(request?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
};

// the page waits on this one, so a browser that never answers counts as a miss after a second
export const getZip = (name) => Promise.race([
  run('readonly', zips => zips.get(name)),
  new Promise((_, reject) => setTimeout(reject, 1000, new Error('storage did not answer'))),
]);
export const putZip = (name, version, bytes) => run('readwrite', zips => zips.put({ version, bytes }, name));
// drop files the listing no longer has
export const keepOnly = (names) => run('readwrite', zips => {
  const keys = zips.getAllKeys();
  keys.onsuccess = () => keys.result.filter(k => !names.includes(k)).forEach(k => zips.delete(k));
});
