# PeepPage

A PDF reading companion that notices when you drift and helps you read the book yourself. Hono and React on
Cloudflare Workers, with D1 for data and Sarvam AI for help. The PDF file and camera video stay in the browser.

**[Watch the demo video](https://drive.google.com/file/d/1hp-jt3Jjlr8qRYRl9acvA1cuV8aI4_-E/view?usp=sharing)** · [Try it live](https://peeppage.hariworksfor.workers.dev)

## Set up locally

You need:

- Node 22.19 or newer (tested with 25.8)
- [pnpm](https://pnpm.io/installation) (tested with 11.21)
- A [Sarvam AI](https://dashboard.sarvam.ai) API key, for the AI features
- Google Chrome, for `pnpm run check`

```sh
pnpm install
echo 'SARVAM_API_KEY=your-key' > .dev.vars   # gitignored; never commit it
pnpm run typecheck                           # also generates the Env types
```

No Cloudflare account is needed to run locally. The D1 database is simulated on your machine
(`.cloudflare/state`), and its tables are created on the first request.

## Run locally

```sh
pnpm run dev
```

Open the address it prints (usually http://localhost:5173), create an account and open one of the sample
books. Accounts made locally exist only on your machine.

- The camera works on `localhost`. Allow it when asked, then calibrate on the nine dots.
- AI calls use real Sarvam credits, even locally. The caps are in `src/server/ai/budget.ts`.
- To explain passages in your own language, choose it in Profile.
- Without a key, reading, notes and the sample books' prepared words still work.

## Sarvam products used

All calls are made by the Worker (`src/server/ai/sarvam/`), so the key never reaches the browser.

| Product | Model | Used for |
|---|---|---|
| Chat completion | `sarvam-105b` | Ask, page notes (hard words, suggested and recall questions), help with a passage |
| Chat completion, conversational | `sarvam-105b-conversations` | Explaining a passage, the check-in question and its feedback |
| Decision model | `sarvam-prism` | Rating how hard each paragraph is |
| Translation | `sarvam-translate:v1` | Explanations and answers in the reader's language |
| Text to speech (Bulbul) | `bulbul:v4-flash` | Speaking explanations, answers and check-in questions |
| Speech to text (Saaras) | `saaras:v4` | Spoken questions and spoken check-in answers |

### By feature track

| Track | Route | Chat 105b | Conversations | Prism | Translate | Bulbul | Saaras |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Page notes, loaded ahead | `/api/ai/notes` | ✓ | | | | | |
| Difficulty, loaded ahead | `/api/ai/difficulty` | | | ✓ | | | |
| Help with a passage | `/api/ai/assist` | ✓ | | | | | |
| Ask | `/api/ai/ask` | ✓ | | | ✓ | ✓ | |
| Ask by voice | `/api/ai/ask/hear` | | | | | | ✓ |
| Explain in your language | `/api/ai/explain` | | ✓ | | ✓ | ✓ | |
| Check-in question | `/api/ai/checkin/question` | | ✓ | | | ✓ | |
| Check-in answer | `/api/ai/checkin/answer` | | ✓ | | | | ✓ |

Translation and speech are used only where needed: translation for a language other than English, speech
when a voice is wanted and available for that language.

Eye and face tracking use no Sarvam product: WebGazer and MediaPipe run in the browser.

## Deploy

```sh
npx cf auth login
pnpm run deploy
read -s KEY   # paste the Sarvam key, so it stays out of your shell history
npx cf workers secrets update SARVAM_API_KEY --script-name peeppage --type secret_text --text "$KEY"
```

The secret is set once and kept across later deploys.

## Types

Bindings are declared in `cloudflare.config.ts`. `pnpm run typecheck` regenerates the `Env` type from it;
pass that as the generic when instantiating `Hono`:

```ts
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

`pnpm run check` type-checks, runs the attention and scheduling cases (`scripts/attention.mjs`), then
`scripts/smoke.mjs`, which clicks through the front-end preview in headless Chrome (set `CHROME` to its path if
it is not in the usual macOS place). `pnpm run deploy:demo` will not publish if it fails. It does not cover the backend, eye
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
    ai/             Sarvam: ask, explain, notes, difficulty, assist, check-in, limits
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

## Privacy, limits and licence

- Privacy policy: `src/client/site/PrivacyPage.tsx` (a draft; needs legal review and a contact address).
- AI spending caps, one per kind of model: `LIMITS` in `src/server/ai/budget.ts`.
- When to step in is decided by rules in the browser (`src/client/companion/schedule.ts`); the decision model
  only rates how hard each page's paragraphs are.
- Licence: GPL-3.0-or-later (`LICENSE`), as required by WebGazer. Anyone you give the app to must be able to
  get its source.
