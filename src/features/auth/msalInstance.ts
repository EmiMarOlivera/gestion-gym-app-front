import { PublicClientApplication } from '@azure/msal-browser'
import { msalConfig } from './msalConfig'

// Created once for the whole app, outside React.
export const msalInstance = new PublicClientApplication(msalConfig)
