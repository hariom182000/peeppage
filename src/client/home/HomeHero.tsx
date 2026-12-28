import { greeting, lastOpened } from '../books/format.ts'
import { percentRead, type ShelfBook } from '../books/merge.ts'
import { openBook } from '../books/useUpload.ts'
import { Link } from '../router/Link.tsx'
import { Hero } from '../site/Hero.tsx'
import { BookCover } from '../thumbs/BookCover.tsx'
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

const showSamples = () => document.getElementById('classics')?.scrollIntoView({ behavior: 'smooth' })

function HeroActions({ current, onFiles }: Pick<Props, 'current' | 'onFiles'>) {
  if (!current) {
    return (
      <div className="actions">
        <button className="btn btn-primary btn-large" onClick={showSamples}>Try a ten-minute read</button>
        <UploadButton className="btn btn-quiet btn-large" onFiles={onFiles}>
          <Icon name="upload" size={18} />
          Add your own PDF
        </UploadButton>
      </div>
    )
  }
  const { docId, title, updatedAt, pageCount, lastPage } = current
  const percent = percentRead(current)
  return (
    <>
      <article className="resume">
        <div className="resume-cover"><BookCover book={current} /></div>
        <div className="resume-body">
          <h2 title={title}>{title}</h2>
          {pageCount > 0 && (
            <>
              <p><strong>Page {lastPage}</strong> of {pageCount} · {percent}% read</p>
              <span className="progress"><span style={{ width: `${percent}%` }} /></span>
            </>
          )}
          <p className="resume-when">{lastOpened(updatedAt)}</p>
          <button className="btn btn-primary" onClick={() => openBook(docId)}>
            {updatedAt ? 'Continue reading' : 'Start reading'}
            <Icon name="right" size={18} />
          </button>
        </div>
      </article>
      <div className="actions">
        <Link className="btn btn-quiet btn-large" href="/library">My library</Link>
      </div>
    </>
  )
}
