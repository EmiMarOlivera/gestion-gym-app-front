import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthContextValue } from '../features/auth/authContext'
import { useAuth } from '../features/auth/useAuth'
import { userService } from '../features/users/userService'
import type { CurrentUserResult } from '../features/users/userService'
import App from './App'

vi.mock('../features/auth/useAuth')
vi.mock('../features/users/userService',  () => ({ userService: { getCurrentUser: vi.fn() } }))

const login = vi.fn()
const logout = vi.fn()

function setAuth(overrides: Partial<AuthContextValue> = {}) {
  vi.mocked(useAuth).mockReturnValue({
    isAuthenticated: false,
    isLoading: false,
    account: null,
    notice: null,
    login,
    logout,
    ...overrides,
  })
}

function setMe(result: CurrentUserResult) {
  vi.mocked(userService.getCurrentUser).mockResolvedValue(result)
}

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
  setAuth()
})

describe('login and session gate', () => {
  it('sends unauthenticated users to /login, where the only action is "Iniciar sesión"', async () => {
    renderApp('/pt')
    await userEvent.click(await screen.findByRole('button', { name: 'Iniciar sesión' }))
    expect(login).toHaveBeenCalledOnce()
  })

  it('shows the notice on /login', () => {
    setAuth({ notice: 'cancelled' })
    renderApp('/login')
    expect(
      screen.getByText('Cancelaste el inicio de sesión. Podés intentarlo de nuevo cuando quieras.'),
    ).toBeInTheDocument()
  })

  it('redirects authenticated users away from /login', async () => {
    setAuth({ isAuthenticated: true })
    setMe({ status: 'found', user: { id: '1', role: 'Alumn' } })
    renderApp('/login')
    expect(await screen.findByRole('heading', { name: 'Home del Alumno' })).toBeInTheDocument()
  })
})

describe('post-login routing', () => {
  beforeEach(() => setAuth({ isAuthenticated: true }))

  it('sends a PT with an organization to /pt', async () => {
    setMe({ status: 'found', user: { id: '1', role: 'PersonalTrainer', organizationId: 'org-1' } })
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Home del PT' })).toBeInTheDocument()
  })

  it('sends a PT without an organization to /pt/crear-organizacion', async () => {
    setMe({ status: 'found', user: { id: '1', role: 'PersonalTrainer', organizationId: null } })
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Crear organización' })).toBeInTheDocument()
  })

  it('shows the role chooser on 404', async () => {
    setMe({ status: 'not-found' })
    renderApp()
    await userEvent.click(await screen.findByRole('link', { name: 'Soy alumno' }))
    expect(screen.getByRole('heading', { name: 'Registro de alumno' })).toBeInTheDocument()
  })

  it('skips the role chooser when an invitation token was captured', async () => {
    sessionStorage.setItem('auth.invitationToken', 'abc123')
    setMe({ status: 'not-found' })
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Invitación' })).toBeInTheDocument()
  })

  it('shows an inline error and retries', async () => {
    vi.mocked(userService.getCurrentUser).mockRejectedValueOnce(new Error('boom'))
    setMe({ status: 'found', user: { id: '1', role: 'Alumn' } })
    renderApp()
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Home del Alumno' })).toBeInTheDocument()
  })

  it('offers "Cerrar sesión" in the authenticated layout', async () => {
    setMe({ status: 'found', user: { id: '1', role: 'Alumn' } })
    renderApp()
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))
    expect(logout).toHaveBeenCalledOnce()
  })
})
