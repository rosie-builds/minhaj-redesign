/**
 * Uploaded lesson media (video / PDF) lives in IndexedDB so the demo keeps the
 * file after a reload without needing a storage server. In production the same
 * call is replaced by a Supabase Storage upload that returns a public URL, and
 * the lesson `src` keeps the same shape (`idb:` → `https://…`).
 */
const DB_NAME = 'minhaj-media'
const STORE = 'files'

type Entry = { key: string; name: string; type: string; blob: Blob }

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'key' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

export async function putFile(file: File): Promise<{ src: string; name: string }> {
  const key = `f-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e5).toString(36)}`
  const database = await open()
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put({ key, name: file.name, type: file.type, blob: file } satisfies Entry)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  database.close()
  return { src: `idb:${key}`, name: file.name }
}

export async function getFile(key: string): Promise<Entry | null> {
  const database = await open()
  const entry = await new Promise<Entry | null>((resolve, reject) => {
    const tx = database.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(key)
    request.onsuccess = () => resolve((request.result as Entry) ?? null)
    request.onerror = () => reject(request.error)
  })
  database.close()
  return entry
}

export const isLocalUpload = (src: string) => src.startsWith('idb:')

export async function resolveSrc(src: string): Promise<string> {
  if (!isLocalUpload(src)) return src
  const entry = await getFile(src.slice(4))
  if (!entry) return ''
  return URL.createObjectURL(entry.blob)
}
