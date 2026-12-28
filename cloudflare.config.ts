import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'peeppage',
    compatibilityDate: '2026-12-17',
    entrypoint,
    assets: {
      // Unknown URLs reach the Worker, which answers with a real 404 page.
      notFoundHandling: 'none',
      // HTML for app URLs is written by the Worker (titles, meta and public content without JavaScript).
      runWorkerFirst: [
        '/api/*',
        '/',
        '/faq*',
        '/privacy*',
        '/stories*',
        '/signin*',
        '/signup*',
        '/library*',
        '/profile*',
        '/read/*',
        '/robots.txt',
        '/sitemap.xml',
      ],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1(),
      SARVAM_API_KEY: bindings.secret(),
    },
  },
})
