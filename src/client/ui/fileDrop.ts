import type { DragEvent } from 'react'

/** Props that let an element accept dropped files. */
export const fileDrop = (onFiles: (files: File[]) => void) => ({
  onDragOver: (event: DragEvent) => event.preventDefault(),
  onDrop: (event: DragEvent) => {
    event.preventDefault()
    onFiles(Array.from(event.dataTransfer.files))
  },
})
