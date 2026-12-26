import { Hono } from 'hono'
import { csrf } from 'hono/csrf'
import { account } from './server/account/routes.ts'
import { ai } from './server/ai/routes.ts'
import { requireUser } from './server/auth/require-user.ts'
import { auth } from './server/auth/routes.ts'
import { books } from './server/books/routes.ts'
import type { AppEnv } from './server/env.ts'
import { fail } from './server/http.ts'
import { page, site } from './server/site/routes.ts'
import { stories } from './server/stories/routes.ts'

const app = new Hono<AppEnv>()

app.use('/api/*', csrf())
app.use('/api/books/*', requireUser)
app.use('/api/ai/*', requireUser)
app.use('/api/account', requireUser)
app.route('/api/auth', auth)
app.route('/api/books', books)
app.route('/api/ai', ai)
app.route('/api/stories', stories)
app.route('/api/account', account)
app.all('/api/*', (c) => fail(c, 'not found', 404))
app.route('/', site)

app.notFound((c) => (c.req.method === 'GET' ? page(c, 404) : c.text('404 Not Found', 404)))

export default app
