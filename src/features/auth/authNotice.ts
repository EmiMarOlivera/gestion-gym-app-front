import { AuthError } from '@azure/msal-browser'

export type AuthNotice = 'cancelled' | 'unavailable' | 'signedOutLocal'

export const AUTH_NOTICE_MESSAGES: Record<AuthNotice, string> = {
  cancelled: 'Cancelaste el inicio de sesión. Podés intentarlo de nuevo cuando quieras.',
  unavailable: 'No pudimos conectar con el servicio de acceso. Intentá de nuevo en unos minutos.',
  signedOutLocal: 'Cerraste sesión en este dispositivo.',
}

const CANCEL_CODES = new Set(['access_denied', 'user_cancelled', 'user_canceled'])

// Anything that is not an explicit cancellation is reported as the access service being unavailable.
export function classifyAuthError(error: unknown): Extract<AuthNotice, 'cancelled' | 'unavailable'> {
  if (error instanceof AuthError && CANCEL_CODES.has(error.errorCode)) {
    return 'cancelled'
  }
  return 'unavailable'
}

const PENDING_NOTICE_KEY = 'auth.pendingNotice'

// Used when the page must be reloaded (local sign-out) and the notice has to survive it.
export function setPendingNotice(notice: AuthNotice): void {
  sessionStorage.setItem(PENDING_NOTICE_KEY, notice)
}

export function consumePendingNotice(): AuthNotice | null {
  const value = sessionStorage.getItem(PENDING_NOTICE_KEY)
  sessionStorage.removeItem(PENDING_NOTICE_KEY)
  return value === 'signedOutLocal' ? value : null
}
