// Renders the public pages to HTML with the same components the browser hydrates.
import { renderToString } from 'react-dom/server'
import type { Story } from '../../shared/types.ts'
import { ServerPath } from '../../client/router/path.ts'
import { PublicRoutes } from '../../client/site/PublicRoutes.tsx'

export const renderPublic = (path: string, stories: Story[] | undefined) =>
  renderToString(
    <ServerPath value={path}>
      <PublicRoutes viewer={null} stories={stories} />
    </ServerPath>,
  )
