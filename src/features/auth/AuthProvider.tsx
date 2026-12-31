import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { InteractionStatus } from '@azure/msal-browser'
import { useIsAuthenticated, useMsal } from '@azure/msal-react'
import { logDevError } from '../../shared/logDevError'
import { AuthContext } from './authContext'
import type { AuthContextValue } from './authContext'
import { classifyAuthError, setPendingNotice } from './authNotice'
import type { AuthNotice } from './authNotice'
import { loginRequest } from './msalConfig'

interface AuthProviderProps {
  // Notice produced while completing the redirect at startup (see bootstrapAuth).
  initialNotice?: AuthNotice | null
  children: ReactNode
}

export function AuthProvider({ initialNotice = null, children }: AuthProviderProps) {
  const { instance, accounts, inProgress } = useMsal()
  const isAuthenticated = useIsAuthenticated()
  const [notice, setNotice] = useState<AuthNotice | null>(initialNotice)

  const login = useCallback(async () => {
    setNotice(null)
    try {
      await instance.loginRedirect(loginRequest)
    } catch (error) {
      logDevError('auth.login', error)
      setNotice(classifyAuthError(error))
    }
  }, [instance])

  const logout = useCallback(async () => {
    const account = instance.getActiveAccount() ?? accounts[0] ?? null
    try {
      await instance.logoutRedirect({ account })
    } catch (error) {
      logDevError('auth.logout', error)
      // Sign-out could not be completed: wipe everything MSAL stored on this device anyway.
      try {
        await instance.clearCache({ account })
        instance.setActiveAccount(null)
      } catch (clearError) {
        logDevError('auth.logout.clearCache', clearError)
      }
      // Reload so every in-memory MSAL state starts clean; the notice survives via sessionStorage.
      setPendingNotice('signedOutLocal')
      window.location.replace('/login')
    }
  }, [instance, accounts])

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      isLoading: inProgress === InteractionStatus.Startup || inProgress === InteractionStatus.HandleRedirect,
      account: instance.getActiveAccount() ?? accounts[0] ?? null,
      notice,
      login,
      logout,
    }),
    [isAuthenticated, inProgress, instance, accounts, notice, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
