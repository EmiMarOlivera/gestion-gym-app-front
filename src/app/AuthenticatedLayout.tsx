import { useState } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from '../features/auth/useAuth'
import styles from './AuthenticatedLayout.module.css'

export function AuthenticatedLayout() {
  const { logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = () => {
    setIsLoggingOut(true)
    void logout()
  }

  return (
    <>
      <header className={styles.header}>
        <span className={styles.appName}>Gestión Fitness</span>
        <button type="button" className="btn btn-secondary" onClick={handleLogout} disabled={isLoggingOut}>
          Cerrar sesión
        </button>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
