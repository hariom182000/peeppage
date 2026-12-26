import type { ReactNode } from 'react'

/** A file picker that looks like whatever its className says. */
export function UploadButton({ onFiles, className, label, children }: {
  onFiles: (files: File[]) => void
  className: string
  label?: string
  children: ReactNode
}) {
  return (
    <label className={`upload ${className}`}>
      {children}
      <input
        type="file"
        accept="application/pdf,.pdf"
        multiple
        aria-label={label}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />
    </label>
  )
}
