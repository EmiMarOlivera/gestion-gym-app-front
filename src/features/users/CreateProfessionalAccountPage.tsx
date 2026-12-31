import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router' // nuevo: useNavigate
import { Screen } from '../../shared/components/Screen'
import { logDevError } from '../../shared/logDevError' // nuevo
import { useAuth } from '../auth/useAuth'
import { userService } from './userService' // nuevo

type FormErrors = { fullName?: string; phone?: string }
type ServerError = 'email-taken' | 'error' | null // nuevo

function validate(fullName: string, phone: string): FormErrors {
  const errors: FormErrors = {}

  if (fullName.trim().length < 2) {
    errors.fullName = 'Ingresá tu nombre completo.'
  }

  const digits = phone.replace(/\D/g, '')
  const hasValidCharacters = /^\+?[\d\s]+$/.test(phone.trim())
  if (!hasValidCharacters || digits.length < 8 || digits.length > 15) {
    errors.phone = 'Ingresá un teléfono válido: solo números, puede empezar con +.'
  }

  return errors
}

export function CreateProfessionalAccountPage() {
  const { account, logout } = useAuth() 
  const navigate = useNavigate() 
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false) 
  const [serverError, setServerError] = useState<ServerError>(null) 

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (submitting) return

    const found = validate(fullName, phone)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // nuevo: envío a la API
    setSubmitting(true)
    setServerError(null)
    try {
      const result = await userService.createProfessionalAccount({
        fullName: fullName.trim(),
        phone: phone.trim(),
      })
      if (result.status === 'created') {
        navigate('/pt/crear-organizacion', { replace: true })
        return
      }
      setServerError('email-taken')
    } catch (error) {
      logDevError('userService.createProfessionalAccount', error)
      setServerError('error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Screen>
      <h1>Crear cuenta de profesional</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={account?.username ?? ''} readOnly />
        </label>
        <label>
          Nombre completo
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={errors.fullName ? true : undefined}
          />
          {errors.fullName && <p className="field-error" role="alert">{errors.fullName}</p>}
        </label>
        <label>
          Teléfono
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={errors.phone ? true : undefined}
          />
          {errors.phone && <p className="field-error" role="alert">{errors.phone}</p>}
        </label>

        {/* nuevo: E2 */}
        {serverError === 'email-taken' && (
          <div className="form-alert" role="alert">
            <p>
              Este email ya tiene una cuenta, y cada cuenta tiene un solo rol. Si ya te registraste con otro método,
              cerrá sesión e ingresá con esa cuenta.
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => void logout()}>
              Cerrar sesión
            </button>
          </div>
        )}

        {/* nuevo: ER1 */}
        {serverError === 'error' && (
          <div className="form-alert" role="alert">
            <p>No pudimos crear tu cuenta. Probá de nuevo.</p>
          </div>
        )}

        <div className="form-actions">
          <Link to="/" className="btn btn-secondary">Volver</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Screen>
  )
}