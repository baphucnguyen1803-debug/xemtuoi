import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { coDoLuotXem, stripQueryBeforeSend } from './lib/analytics'
import { basenameRouter } from './lib/duong-dan'
import './styles/global.css'

// Nạp theo yêu cầu để bản Pages không kéo mã Vercel Analytics.
const Analytics = coDoLuotXem()
  ? lazy(() => import('@vercel/analytics/react').then((m) => ({ default: m.Analytics })))
  : null

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basenameRouter()}>
      <App />
      {Analytics ? (
        <Suspense fallback={null}>
          <Analytics beforeSend={stripQueryBeforeSend} />
        </Suspense>
      ) : null}
    </BrowserRouter>
  </StrictMode>,
)
