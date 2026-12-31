import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { Screen } from '../../shared/components/Screen'
import { logDevError } from '../../shared/logDevError'
import { getInvitationToken } from '../auth/invitation'
import { RoleChooserPage } from './RoleChooserPage'
import { userService } from './userService'
import type { CurrentUser, CurrentUserResult } from './userService'

type Outcome = { attempt: number; result: CurrentUserResult } | { attempt: number; error: true }

function homeFor(user: CurrentUser): string {
  if (user.role === 'Alumn') return '/alumno'
  return user.organizationId == null ? '/pt/crear-organizacion' : '/pt'
}

// Landing route after login: asks the backend who the user is (GET /me) and routes accordingly.
export function PostLoginPage() {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  useEffect(() => {
    let cancelled = false
    userService
      .getCurrentUser()
      .then((result) => {
        if (!cancelled) setOutcome({ attempt, result })
      })
      .catch((error: unknown) => {
        logDevError('userService.getCurrentUser', error)
        if (!cancelled) setOutcome({ attempt, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  if (!outcome || outcome.attempt !== attempt) {
    return (
      <Screen>
        <p role="status">Cargando tu cuenta…</p>
      </Screen>
    )
  }

  if ('error' in outcome) {
    return (
      <Screen>
        <p role="alert">No pudimos cargar tu cuenta. Probá de nuevo.</p>
        <button type="button" className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
          Reintentar
        </button>
      </Screen>
    )
  }

  if (outcome.result.status === 'found') {
    return <Navigate to={homeFor(outcome.result.user)} replace />
  }

  // No account linked to this identity yet.
  return getInvitationToken() ? <Navigate to="/invitacion" replace /> : <RoleChooserPage />
}
