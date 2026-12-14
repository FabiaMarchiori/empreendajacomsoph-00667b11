const database = () => new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open("supplier-preview-44-media", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("images");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("images", mode);
      const request = action(transaction.objectStore("images"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? new Error("Não foi possível gravar a imagem de teste."));
    });
  } finally { db.close(); }
}

export function imageBlob(key: string): Promise<Blob | undefined> {
  return run("readonly", store => store.get(key));
}

export function putImage(key: string, blob: Blob) {
  return run("readwrite", store => store.add(blob, key));
}
