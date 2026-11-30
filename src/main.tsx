import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'

const LazyApp = React.lazy(() => import('./App.tsx'))
const LazyLyricsOverlay = React.lazy(() =>
  import('./components/LyricsOverlay.tsx').then((m) => ({ default: m.LyricsOverlay }))
)

const isLyricsOverlay = window.location.hash === '#/lyrics-overlay';

ReactDOM.createRoot(document.getElementById('app')!).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      {isLyricsOverlay ? <LazyLyricsOverlay /> : <LazyApp />}
    </Suspense>
  </React.StrictMode>,
)
