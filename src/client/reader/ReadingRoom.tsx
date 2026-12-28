// /read/:id: the reader with its companion. Camera, pdf.js and AI help exist only under this route.
import { useEffect, useState } from 'react'
import type { User } from '../../shared/types.ts'
import type { Library } from '../books/useLibrary.ts'
import { openBook } from '../books/useUpload.ts'
import { loadSample } from '../samples/loadSample.ts'
import { sampleFor } from '../samples/samples.ts'
import { Companion } from '../companion/Companion.tsx'
import type { ReaderSnapshot } from '../contract.ts'
import { navigate } from '../router/path.ts'
import { Waiting } from '../ui/Waiting.tsx'
import { AddAgain } from './AddAgain.tsx'
import { Reader } from './Reader.tsx'
import { getFile } from './storage/books.ts'

type Props = { library: Library; user: User; docId: string; onLogout: () => void }

export default function ReadingRoom({ library, user, docId, onLogout }: Props) {
  const [snapshot, setSnapshot] = useState<ReaderSnapshot | null>(null)
  const key = `${user.id}:${docId}`
  // Don't ask for the camera for a book this device cannot open.
  const [found, setFound] = useState<{ key: string; here: boolean }>()
  useEffect(() => {
    void getFile(key).then(async (file) => {
      // A sample comes from our own site the first time it is opened.
      const sample = !file && sampleFor(docId)
      const added = sample && (await loadSample(sample).then((f) => library.addFiles([f]), () => undefined))
      setFound({ key, here: Boolean(file || added) })
    })
  }, [key])

  // Switching books keeps the room (and camera) while the next file is looked up.
  if (!found) return <Waiting />
  if (found.key === key && !found.here) {
    const add = async (file: File) => {
      await library.addFiles([file])
      setFound({ key, here: true })
    }
    return <AddAgain key={key} docId={docId} book={library.books.find((b) => b.docId === docId)} onFile={add} />
  }
  return (
    <Reader
      library={library}
      bookKey={key}
      email={user.email}
      onOpen={(key) => openBook(key.slice(user.id.length + 1))}
      onBack={() => navigate('/')}
      onLogout={onLogout}
      onSnapshot={setSnapshot}
      companion={<Companion snapshot={snapshot} />}
    />
  )
}
