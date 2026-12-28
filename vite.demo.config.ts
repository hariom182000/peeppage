// Front-end-only preview: static files, no Worker. `pnpm run deploy:demo` builds and publishes it.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const APP_PATHS = ['/privacy', '/faq', '/stories', '/signin', '/signup', '/library', '/profile', '/read/*']
const OUT = 'dist/demo'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'preview-site',
      transformIndexHtml: (html) => html.replace('/src/client/main.tsx', '/src/client/demo/main.ts'),
      // App URLs all serve the one page; the browser router takes it from there.
      closeBundle: () => writeFileSync(`${OUT}/_redirects`, APP_PATHS.map((path) => `${path} / 200\n`).join('')),
    },
  ],
  resolve: {
    alias: [
      {
        find: /^.*\/auth\/AuthScreen\.tsx$/,
        replacement: fileURLToPath(new URL('src/client/demo/DemoScreen.tsx', import.meta.url)),
      },
    ],
  },
  build: { outDir: OUT },
})
