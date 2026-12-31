import { InteractionRequiredAuthError } from '@azure/msal-browser'
import { apiRequest, loginRequest } from './msalConfig'
import { msalInstance } from './msalInstance'

// Once a redirect starts the page is going away, so callers must never continue.
function pendingForever(): Promise<never> {
  return new Promise<never>(() => undefined)
}

// Returns an access token for the API using MSAL's cache. Falls back to a redirect when interaction is needed.
export async function getAccessToken(): Promise<string> {
  if (apiRequest.scopes.length === 0) {
    throw new Error('VITE_API_SCOPE is not configured')
  }

  const account = msalInstance.getActiveAccount() ?? msalInstance.getAllAccounts()[0]
  if (!account) {
    // No session (expired or signed out): start a fresh login.
    await msalInstance.loginRedirect(loginRequest)
    return pendingForever()
  }

  try {
    const result = await msalInstance.acquireTokenSilent({ ...apiRequest, account })
    return result.accessToken
  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      await msalInstance.acquireTokenRedirect({ ...apiRequest, account })
      return pendingForever()
    }
    throw error
  }
}
