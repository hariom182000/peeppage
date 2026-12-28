```txt
npm install
npm run dev
```

```txt
npm run deploy
```

Bindings are declared in `cloudflare.config.ts`. To generate the `Env` type from it, run:

```txt
npm run typecheck
```

Then pass `Env` as the generic when instantiating `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: Env }>()
```

## Approving reader stories

Signed-in readers can submit a story. It is stored as `pending` and is public only after you approve it.
There is no admin screen; run SQL.

Locally (needs the `sqlite3` command; `[0-9a-f]*` skips Miniflare's `metadata.sqlite`):

```txt
DB=$(ls .cloudflare/state/v3/d1/miniflare-D1DatabaseObject/[0-9a-f]*.sqlite)
sqlite3 "$DB" "SELECT id, display_name, body FROM stories WHERE status = 'pending'"
sqlite3 "$DB" "UPDATE stories SET status = 'approved' WHERE id = 'STORY_ID'"
```

On the deployed database (find its ID with `npx cf d1 list`):

```txt
npx cf d1 query DATABASE_ID --sql "SELECT id, display_name, body FROM stories WHERE status = 'pending'"
npx cf d1 query DATABASE_ID --sql "UPDATE stories SET status = 'approved' WHERE id = 'STORY_ID'"
```

To reject one, `DELETE FROM stories WHERE id = 'STORY_ID'`.

## Public pages and SEO

`/`, `/faq`, `/stories`, `/signin` and `/signup` are rendered to HTML by the Worker (`src/server/site/`)
with the same React components the browser then hydrates. Titles and descriptions are in
`src/shared/pages.ts`, the FAQ in `src/shared/faq.ts`, and the share image is `public/og.png`.
Canonical URLs, `robots.txt` and `sitemap.xml` use the origin of the request.

`public/pdfjs`, `public/mediapipe` and `public/vendor` are generated: `scripts/copy-assets.mjs` copies them from
`node_modules` before `dev`, `build` and `deploy` (or run `pnpm run assets`). Don't edit them.

## Checks

`pnpm run check` type-checks and then runs `scripts/smoke.mjs`, which clicks through the front-end preview in
headless Chrome. `pnpm run deploy:demo` will not publish if it fails. It does not cover the backend, eye
tracking or AI help. Design rules are in `DESIGN.md`.

## Structure

```txt
src/
  index.ts          Worker entry: mounts the API and the pages
  shared/           Request and response contract, page titles, FAQ
  server/
    auth/           Accounts and sessions
    account/        Profile and account deletion
    books/          Reading progress
    stories/        Reader stories
    site/           Server-rendered HTML, robots.txt, sitemap
    ai/             Sarvam: gate, check-in, assist
    db/             D1 schema
  client/
    router/         History-based routing and page titles
    site/           Public pages: home, FAQ, stories, header and footer (art/: the drawn reading glasses)
    auth/           Sign in and sign up
    app/            Signed-in shell
    home/           Continue reading and the shelf
    library/        All books: search, sort, remove
    profile/        Details, totals, theme, delete account
    books/          The reader's books and uploads
    thumbs/         First-page covers, cached on the device
    reader/         PDF view, attention and gaze tracking, local storage
    companion/      Interruptions, voice check-in, help cards
    ui/             Shared pieces
```

AI features need `SARVAM_API_KEY=...` in `.dev.vars`.

## Privacy, limits and licence

- Privacy policy: `src/client/site/PrivacyPage.tsx` (a draft; needs legal review and a contact address).
- AI spending caps, one per kind of model: `LIMITS` in `src/server/ai/budget.ts`.
- When to step in is decided in the browser (`src/client/companion/schedule.ts`); the decision model only
  rates how hard each page's paragraphs are.
- Licence: GPL-3.0-or-later (`LICENSE`), as required by WebGazer. Anyone you give the app to must be able to
  get its source.
