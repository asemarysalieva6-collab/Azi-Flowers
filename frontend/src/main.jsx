import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import AppProviders from './context/AppProviders.jsx'
import './styles/base.css'
import './styles/enhancements.css'
import './styles/admin.css'
import './styles/admin-app.css'
import './styles/features.css'
import './styles/account.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
