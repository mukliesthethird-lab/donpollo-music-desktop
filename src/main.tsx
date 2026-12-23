import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'

const LazyApp = React.lazy(() => import('./App.tsx'))
const LazyLyricsOverlay = React.lazy(() =>
  import('./components/LyricsOverlay.tsx').then((m) => ({ default: m.LyricsOverlay }))
)
const LazyDynamicIsland = React.lazy(() =>
  import('./components/DynamicIsland.tsx').then((m) => ({ default: m.DynamicIsland }))
)

const isLyricsOverlay = window.location.hash === '#/lyrics-overlay';
const isDynamicIsland = window.location.hash === '#/dynamic-island';

ReactDOM.createRoot(document.getElementById('app')!).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      {isDynamicIsland ? <LazyDynamicIsland /> : isLyricsOverlay ? <LazyLyricsOverlay /> : <LazyApp />}
    </Suspense>
  </React.StrictMode>,
)
