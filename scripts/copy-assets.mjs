// Copies the files the browser loads at run time from node_modules into public/, so they are served
// from our own origin without living in the source tree. Runs before dev, build and deploy.
import { cpSync, rmSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))

const SKIP = new Set(['README.md', 'index.d.ts', 'package.json']) // package files nothing loads

const COPIES = [
  ...['cmaps', 'standard_fonts', 'wasm', 'iccs'].map((dir) => [`pdfjs-dist/${dir}`, `pdfjs/${dir}`]),
  ['webgazer/dist/mediapipe/face_mesh', 'mediapipe/face_mesh'],
  ['webgazer/dist/webgazer.js', 'vendor/webgazer.js'],
  ['webgazer/LICENSE.md', 'vendor/webgazer-LICENSE.md'],
]

// Start clean, so files dropped by a package upgrade don't linger.
for (const dir of ['pdfjs', 'mediapipe', 'vendor']) rmSync(`public/${dir}`, { recursive: true, force: true })

for (const [from, to] of COPIES) {
  cpSync(`node_modules/${from}`, `public/${to}`, { recursive: true, filter: (file) => !SKIP.has(basename(file)) })
}
