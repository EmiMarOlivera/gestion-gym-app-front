import { httpUserService } from './httpUserService'
import { mockUserService } from './mockUserService'
import type { UserService } from './userService.types'

export type { CurrentUser, CurrentUserResult, UserRole, UserService } from './userService.types'

export const userService: UserService = import.meta.env.VITE_USE_MOCK_API === 'true' ? mockUserService : httpUserService
