const INVITATION_KEY = 'auth.invitationToken'
const VALID_TOKEN = /^[A-Za-z0-9._~+/=-]{1,2048}$/

// The query string is lost when Entra redirects back, so the token is kept for the tab's lifetime.
export function captureInvitationFromUrl(search: string = window.location.search): void {
  const token = new URLSearchParams(search).get('invitation')
  if (token && VALID_TOKEN.test(token)) {
    sessionStorage.setItem(INVITATION_KEY, token)
  }
}

export function getInvitationToken(): string | null {
  return sessionStorage.getItem(INVITATION_KEY)
}
