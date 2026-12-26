import { greeting, lastOpened } from '../books/format.ts'
import { percentRead, type ShelfBook } from '../books/merge.ts'
import { openBook } from '../books/useUpload.ts'
import { Link } from '../router/Link.tsx'
import { Hero } from '../site/Hero.tsx'
import { Icon } from '../ui/icons.tsx'
import { UploadButton } from '../ui/UploadButton.tsx'

type Props = {
  current: ShelfBook | undefined // latest read book
  name: string | undefined
  onFiles: (files: File[]) => void
}

/** The same hero visitors see, with the reader's next step in place of sign-up. */
export function HomeHero({ current, name, onFiles }: Props) {
  const firstName = name?.split(' ')[0]
  return (
    <Hero eyebrow={`${greeting(new Date().getHours())}${firstName ? `, ${firstName}` : ''}`}>
      <HeroActions current={current} onFiles={onFiles} />
      <p className="hero-private">
        Your PDF and camera video never leave your device. <a href="#how">See how it works</a>
      </p>
    </Hero>
  )
}

function HeroActions({ current, onFiles }: Pick<Props, 'current' | 'onFiles'>) {
  if (!current) {
    return (
      <div className="actions">
        <UploadButton className="btn btn-primary btn-large" onFiles={onFiles}>
          <Icon name="upload" size={18} />
          Add your first PDF
        </UploadButton>
        <Link className="btn btn-quiet btn-large" href="/library">My library</Link>
      </div>
    )
  }
  const { docId, title, updatedAt, pageCount, lastPage } = current
  return (
    <>
      <div className="actions">
        <button className="btn btn-primary btn-large" onClick={() => openBook(docId)}>
          {updatedAt ? 'Continue reading' : 'Start reading'}
          <Icon name="right" size={18} />
        </button>
        <Link className="btn btn-quiet btn-large" href="/library">My library</Link>
      </div>
      <p className="hero-current">
        <strong>{title}</strong>
        {pageCount > 0 && ` · page ${lastPage} of ${pageCount}, ${percentRead(current)}%`}
        {` · ${lastOpened(updatedAt).toLowerCase()}`}
      </p>
    </>
  )
}
