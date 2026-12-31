// Technical details (e.g. raw MSAL errors) are only logged during development, never shown to users.
export function logDevError(context: string, error: unknown): void {
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error)
  }
}
