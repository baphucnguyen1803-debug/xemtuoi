import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import App from './App'
import { stripQueryBeforeSend } from './lib/analytics'
import { basenameRouter } from './lib/duong-dan'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basenameRouter()}>
      <App />
      <Analytics beforeSend={stripQueryBeforeSend} />
    </BrowserRouter>
  </StrictMode>,
)
