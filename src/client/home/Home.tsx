// Signed-in home: the shared layout, with the reader's next step and shelf.
import type { User } from '../../shared/types.ts'
import { AppFrame } from '../app/AppFrame.tsx'
import type { Library } from '../books/useLibrary.ts'
import { useUpload } from '../books/useUpload.ts'
import { HomeSections } from '../site/HomeSections.tsx'
import { HomeHero } from './HomeHero.tsx'
import { ShelfRow } from './ShelfRow.tsx'
import './home.css'

export function Home({ library, user }: { library: Library; user: User }) {
  const { books, loaded, message } = library
  const upload = useUpload(library, user.id)
  return (
    <AppFrame onFiles={upload}>
      {message && <p className="wrap app-message" role="status">{message}</p>}
      {/* All at once: sections drawn before the books arrive would jump down the page. */}
      {loaded && (
        <HomeSections
          signedIn
          hero={<HomeHero current={books[0]} name={user.name} onFiles={upload} />}
          shelf={books.length > 0 && <ShelfRow books={books} />}
        />
      )}
    </AppFrame>
  )
}
