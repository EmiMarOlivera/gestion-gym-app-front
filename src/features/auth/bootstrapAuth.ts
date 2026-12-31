import { EventType } from '@azure/msal-browser'
import type { AuthenticationResult } from '@azure/msal-browser'
import { logDevError } from '../../shared/logDevError'
import { classifyAuthError, consumePendingNotice } from './authNotice'
import type { AuthNotice } from './authNotice'
import { captureInvitationFromUrl } from './invitation'
import { msalInstance } from './msalInstance'

// Runs before the first render: initializes MSAL, completes a pending redirect and sets the active account.
// Returns a notice to show on /login when the redirect came back with an error (e.g. user cancelled).
export async function bootstrapAuth(): Promise<AuthNotice | null> {
  captureInvitationFromUrl()
  let notice = consumePendingNotice()

  msalInstance.addEventCallback((event) => {
    if (event.eventType === EventType.LOGIN_SUCCESS) {
      const account = (event.payload as AuthenticationResult | null)?.account
      if (account) msalInstance.setActiveAccount(account)
    }
  })

  try {
    await msalInstance.initialize()
    const result = await msalInstance.handleRedirectPromise()
    if (result?.account) {
      msalInstance.setActiveAccount(result.account)
    } else if (!msalInstance.getActiveAccount()) {
      const [firstAccount] = msalInstance.getAllAccounts()
      if (firstAccount) msalInstance.setActiveAccount(firstAccount)
    }
  } catch (error) {
    logDevError('auth.bootstrap', error)
    notice = classifyAuthError(error)
  }

  return notice
}
