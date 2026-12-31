import { ApiError, apiFetch } from '../../shared/api/apiClient'
import type {
  CreateProfessionalAccountRequest,
  CreateProfessionalAccountResult,
  CurrentUser,
  CurrentUserResult,
  UserRole,
  UserService,
} from './userService.types'

const ROLES: readonly UserRole[] = ['PersonalTrainer', 'Alumn']

function isCurrentUser(value: unknown): value is CurrentUser {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<Record<keyof CurrentUser, unknown>>
  return typeof candidate.role === 'string' && (ROLES as readonly string[]).includes(candidate.role)
}

export const httpUserService: UserService = {
  async getCurrentUser(): Promise<CurrentUserResult> {
    try {
      const body = await apiFetch<unknown>('/me')
      if (!isCurrentUser(body)) {
        throw new Error('Unexpected /me response shape')
      }
      return { status: 'found', user: body }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return { status: 'not-found' }
      }
      throw error
    }
  },
   // CU3: POST /users/professional
  async createProfessionalAccount(data: CreateProfessionalAccountRequest): Promise<CreateProfessionalAccountResult> {
    try {
      const body = await apiFetch<unknown>('/users/professional', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!isCurrentUser(body)) {
        throw new Error('Unexpected POST /users/professional response shape')
      }
      return { status: 'created', user: body }
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        return { status: 'email-taken' }
      }
      throw error
    }
  },
}
