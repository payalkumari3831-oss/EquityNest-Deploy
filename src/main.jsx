import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import WebErrorBoundary from './components/WebErrorBoundary.jsx'
import { initErrorMonitoring, initGA4 } from './utils/analytics.js'

initGA4()
initErrorMonitoring()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WebErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </WebErrorBoundary>
  </StrictMode>,
)