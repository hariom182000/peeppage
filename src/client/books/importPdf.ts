import { getLocal, putFile, putLocal } from '../reader/storage/books.ts'

export async function fingerprint(bytes: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}

const titleOf = (fileName: string) => fileName.replace(/\.pdf$/i, '').trim().slice(0, 200) || 'Untitled'

/** Stores a PDF on this device. Null means it isn't a PDF; `persisted` is false if it's only in memory. */
export async function importPdf(owner: string, file: File) {
  if (!(await file.slice(0, 1024).text()).includes('%PDF')) return null
  const docId = await fingerprint(await file.arrayBuffer())
  const key = `${owner}:${docId}`
  const persisted = await putFile(key, file)
  if (!(await getLocal(key))) {
    await putLocal({
      key, owner, docId,
      title: titleOf(file.name),
      pageCount: 0, lastPage: 1, scrollRatio: 0, secondsRead: 0, updatedAt: 0,
    })
  }
  return { key, persisted }
}
