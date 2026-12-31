import { createContext } from 'react'
import type { AccountInfo } from '@azure/msal-browser'
import type { AuthNotice } from './authNotice'

export interface AuthContextValue {
  isAuthenticated: boolean
  // True while MSAL is starting up or completing a redirect.
  isLoading: boolean
  account: AccountInfo | null
  notice: AuthNotice | null
  login: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
