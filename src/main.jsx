import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import WebErrorBoundary from './components/WebErrorBoundary.jsx'
import { initErrorMonitoring, initGA4 } from './utils/analytics.js'

initGA4()
initErrorMonitoring()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WebErrorBoundary>
      <App />
    </WebErrorBoundary>
  </StrictMode>,
)