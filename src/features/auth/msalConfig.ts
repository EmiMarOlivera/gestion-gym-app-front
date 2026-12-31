import type { Configuration } from '@azure/msal-browser'

const env = import.meta.env

const fromEnv = (value: string | undefined, fallback: string): string => value?.trim() || fallback

const knownAuthorities = env.VITE_MSAL_KNOWN_AUTHORITIES?.split(',')
  .map((authority) => authority.trim())
  .filter(Boolean)

// Microsoft Entra External ID (CIAM) external tenant. Client and tenant IDs are public identifiers.
export const msalConfig: Configuration = {
  auth: {
    clientId: fromEnv(env.VITE_MSAL_CLIENT_ID, 'bc4d4d47-b88c-4351-8aa9-29d08a7b146a'),
    authority: fromEnv(
      env.VITE_MSAL_AUTHORITY,
      'https://gestionfitness.ciamlogin.com/86dd0d07-8013-40a2-9e43-b39865d0218d',
    ),
    knownAuthorities: knownAuthorities?.length ? knownAuthorities : ['gestionfitness.ciamlogin.com'],
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'localStorage', // session must persist until explicit logout (RNF-04)
  },
}

export const loginRequest = {
  scopes: ['openid', 'profile', 'email'],
}

const apiScope = env.VITE_API_SCOPE?.trim()

// Empty when VITE_API_SCOPE is not configured; getAccessToken reports that explicitly.
export const apiRequest = {
  scopes: apiScope ? [apiScope] : [],
}
