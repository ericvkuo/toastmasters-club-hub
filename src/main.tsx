import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { applyTheme } from '@/lib/theme'
import { club } from '@/lib/config'
import { I18nProvider } from '@/lib/i18n'
import { AuthProvider } from '@/lib/auth'

// Inject the club theme + set the document title from config (no hardcoding).
applyTheme()
document.title = club.identity.shortNameEn

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </I18nProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
