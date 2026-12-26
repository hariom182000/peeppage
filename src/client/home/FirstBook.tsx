import { Spectacles } from '../site/art/Spectacles.tsx'
import { Icon } from '../ui/icons.tsx'
import { UploadButton } from '../ui/UploadButton.tsx'

export function FirstBook({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <section className="first-book">
      <span className="first-glasses"><Spectacles id="first" ink="terracotta" /></span>
      <h2>Your shelf is waiting for its first book.</h2>
      <p className="muted">Choose a PDF, or drop one anywhere on this page. It opens straight away.</p>
      <UploadButton className="btn btn-primary btn-large" onFiles={onFiles}>
        <Icon name="upload" size={18} />
        Add your first PDF
      </UploadButton>
      <p className="muted">The file stays in this browser.</p>
    </section>
  )
}
