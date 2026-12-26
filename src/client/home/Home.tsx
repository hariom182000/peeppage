// Signed-in home: the public home page, plus the reader's next step and shelf.
import type { User } from '../../shared/types.ts'
import { AppFrame } from '../app/AppFrame.tsx'
import type { Library } from '../books/useLibrary.ts'
import { useUpload } from '../books/useUpload.ts'
import { FaqPreview } from '../site/FaqPreview.tsx'
import { HowItWorks } from '../site/HowItWorks.tsx'
import { StoriesPreview } from '../site/StoriesPreview.tsx'
import { HomeHero } from './HomeHero.tsx'
import { ShelfRow } from './ShelfRow.tsx'
import './home.css'

export function Home({ library, user }: { library: Library; user: User }) {
  const { books, loaded, message } = library
  const upload = useUpload(library, user.id)
  return (
    <AppFrame onFiles={upload}>
      {/* All at once: sections drawn before the books arrive would jump down the page. */}
      {loaded && (
        <>
          <HomeHero current={books[0]} name={user.name} onFiles={upload} />
          {message && <p className="wrap app-message" role="status">{message}</p>}
          {books.length > 0 && <ShelfRow books={books} />}
          <HowItWorks />
          <StoriesPreview />
          <FaqPreview />
        </>
      )}
    </AppFrame>
  )
}
