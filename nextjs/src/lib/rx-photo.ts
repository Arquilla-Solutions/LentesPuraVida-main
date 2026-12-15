// The receta photo a customer picks in the lens panel. The order backend has no file upload (orders are JSON
// in D1), so the photo never leaves the phone: it is kept in IndexedDB by cart line, and after the order the
// confirmation page offers to share it straight to WhatsApp (Web Share API). Everything here fails soft.
const DB = "lpv_rx";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  try {
    const db = await open();
    return await new Promise<T | null>((resolve) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export const savePhoto = (id: string, file: File) => run("readwrite", (s) => s.put(file, id));
export const getPhoto = (id: string) => run<File>("readonly", (s) => s.get(id));
export const dropPhoto = (id: string) => run("readwrite", (s) => s.delete(id));
/** Removes photos of lines that are no longer in the cart or the last order. */
export async function prunePhotos(keep: string[]) {
  const keys = (await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys())) ?? [];
  await Promise.all(keys.filter((k) => !keep.includes(String(k))).map((k) => dropPhoto(String(k))));
}
