export type UserRole = 'PersonalTrainer' | 'Alumn'

// Response of GET /me when the identity is linked to an account.
export interface CurrentUser {
  id: string
  role: UserRole
  displayName?: string
  // Only meaningful for PersonalTrainer; null means the PT has not created an organization yet.
  organizationId?: string | null
}

export type CurrentUserResult =
  | { status: 'found'; user: CurrentUser }
  // 404: the identity has no account linked yet.
  | { status: 'not-found' }

// Body of POST /users/professional. Email and oid come from the token, not from the form.
export interface CreateProfessionalAccountRequest {
  fullName: string
  phone: string
}

export type CreateProfessionalAccountResult =
  // 201: the account was created (without organization yet).
  | { status: 'created'; user: CurrentUser }
  // 409: the email already has an account (CU3 E2).
  | { status: 'email-taken' }

// Any other failure is thrown by the implementation.
export interface UserService {
  getCurrentUser(): Promise<CurrentUserResult>
  createProfessionalAccount(data: CreateProfessionalAccountRequest): Promise<CreateProfessionalAccountResult>
}

