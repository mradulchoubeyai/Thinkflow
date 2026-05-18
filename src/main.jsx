import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { WhiteLabelProvider } from './context/WhiteLabelContext'
import './index.css'

// 🔒 Block React DevTools in production (hides component structure)
if (import.meta.env.PROD) {
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { isDisabled: true }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <WhiteLabelProvider>
          <App />
        </WhiteLabelProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)