import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

import {
  appDevtoolsConfig,
  normalizeStoredDevtoolsSettings,
  shouldRenderDevtools,
} from '@/shared/lib/devtools-config'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Miru Tax' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const renderDevtools = shouldRenderDevtools(import.meta.env.DEV)

  if (renderDevtools && typeof window !== 'undefined') {
    normalizeStoredDevtoolsSettings(window.localStorage)
  }

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {renderDevtools
          ? (
              <TanStackDevtools
                config={appDevtoolsConfig}
                plugins={[
                  {
                    name: 'Tanstack Router',
                    render: <TanStackRouterDevtoolsPanel />,
                  },
                ]}
              />
            )
          : null}
        <Scripts />
      </body>
    </html>
  )
}
