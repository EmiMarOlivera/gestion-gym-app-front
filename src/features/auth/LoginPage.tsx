import { Navigate } from 'react-router'
import { LoadingScreen } from '../../shared/components/LoadingScreen'
import { Screen } from '../../shared/components/Screen'
import { AUTH_NOTICE_MESSAGES } from './authNotice'
import { useAuth } from './useAuth'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { isAuthenticated, isLoading, notice, login } = useAuth()

  if (isLoading) return <LoadingScreen />
  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <Screen standalone>
      <img className={styles.logo} src="/icon.svg" alt="" width={64} height={64} />
      <h1>Gestión Fitness</h1>
      <p className={styles.tagline}>Gestión para personal trainers y sus alumnos.</p>
      {notice && (
        <p className={styles.notice} role="status">
          {AUTH_NOTICE_MESSAGES[notice]}
        </p>
      )}
      <button type="button" className="btn btn-primary" onClick={() => void login()}>
        Iniciar sesión
      </button>
    </Screen>
  )
}
