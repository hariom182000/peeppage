import { createContext, type ReactNode, useContext } from 'react'
import { SiteFooter } from '../site/SiteFooter.tsx'
import { SiteHeader } from '../site/SiteHeader.tsx'
import { fileDrop } from '../ui/fileDrop.ts'
import { Icon } from '../ui/icons.tsx'
import { UploadButton } from '../ui/UploadButton.tsx'
import './app.css'

// Provided once by SignedApp, so pages don't each have to pass it through.
export const Logout = createContext<() => void>(() => {})

/** Header, footer and drop-a-PDF-anywhere for signed-in pages. */
export function AppFrame({ onFiles, children }: { onFiles: (files: File[]) => void; children: ReactNode }) {
  const logout = useContext(Logout)
  return (
    <div className="page" {...fileDrop(onFiles)}>
      <SiteHeader signedIn>
        <button className="btn btn-quiet" onClick={logout}>Log out</button>
        <UploadButton className="btn btn-primary" onFiles={onFiles}>
          <Icon name="upload" size={16} />
          Add PDF
        </UploadButton>
      </SiteHeader>
      <main>{children}</main>
      <SiteFooter signedIn />
    </div>
  )
}
