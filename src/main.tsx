import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MsalProvider } from '@azure/msal-react'
import './index.css'
import App from './app/App.tsx'
import { AuthProvider } from './features/auth/AuthProvider'
import { bootstrapAuth } from './features/auth/bootstrapAuth'
import { msalInstance } from './features/auth/msalInstance'
import { captureMockScenarioFromUrl } from './features/users/mockUserService'

// Dev only: remember ?mock= before the login redirect drops the query string.
captureMockScenarioFromUrl()

// MSAL is initialized and any pending redirect is completed before the first render.
void bootstrapAuth().then((initialNotice) => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <AuthProvider initialNotice={initialNotice}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </MsalProvider>
    </StrictMode>,
  )
})