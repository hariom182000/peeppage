type Store = 'books' | 'files'

let opening: Promise<IDBDatabase> | undefined

function db() {
  return (opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('peeppage-reader', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('books')
      request.result.createObjectStore('files')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }))
}

export async function run<T>(
  store: Store,
  mode: IDBTransactionMode,
  op: (s: IDBObjectStore) => IDBRequest<T>,
) {
  const tx = (await db()).transaction(store, mode)
  const request = op(tx.objectStore(store))
  return new Promise<T>((resolve, reject) => {
    tx.oncomplete = () => resolve(request.result)
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}
