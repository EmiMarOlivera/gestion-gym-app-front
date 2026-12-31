import type {
  CreateProfessionalAccountRequest,
  CreateProfessionalAccountResult,
  CurrentUserResult,
  UserService,
} from './userService.types'

export type MockScenario = 'pt' | 'pt-no-org' | 'alumno' | 'none' | 'error'

const SCENARIOS: readonly MockScenario[] = ['pt', 'pt-no-org', 'alumno', 'none', 'error']
const SCENARIO_KEY = 'mock.scenario'
const DEFAULT_SCENARIO: MockScenario = 'pt'

// CU3: outcome of the professional account creation, chosen with ?mockCreate=
export type MockCreateScenario = 'created' | 'email-taken' | 'error'

const CREATE_SCENARIOS: readonly MockCreateScenario[] = ['created', 'email-taken', 'error']
const CREATE_SCENARIO_KEY = 'mock.createScenario'
const DEFAULT_CREATE_SCENARIO: MockCreateScenario = 'created'

function isScenario(value: string | null): value is MockScenario {
  return value !== null && (SCENARIOS as readonly string[]).includes(value)
}

function isCreateScenario(value: string | null): value is MockCreateScenario {
  return value !== null && (CREATE_SCENARIOS as readonly string[]).includes(value)
}

// Dev only: ?mock=pt|pt-no-org|alumno|none|error and ?mockCreate=created|email-taken|error.
// Remembered for the tab because the login redirect drops the query string.
export function captureMockScenarioFromUrl(search: string = window.location.search): void {
  if (!import.meta.env.DEV) return
  const params = new URLSearchParams(search)
    const value = params.get('mock')
  const scenario = SCENARIOS.find((s) => s === value)
  if (scenario) {
    sessionStorage.setItem(SCENARIO_KEY, scenario)
  }
  const createValue = params.get('mockCreate')
  const createScenario = CREATE_SCENARIOS.find((s) => s === createValue)
  if (createScenario) {
    sessionStorage.setItem(CREATE_SCENARIO_KEY, createScenario)
  }
}

function currentScenario(): MockScenario {
  if (!import.meta.env.DEV) return DEFAULT_SCENARIO
  const stored = sessionStorage.getItem(SCENARIO_KEY)
  return isScenario(stored) ? stored : DEFAULT_SCENARIO
}

function currentCreateScenario(): MockCreateScenario {
  if (!import.meta.env.DEV) return DEFAULT_CREATE_SCENARIO
  const stored = sessionStorage.getItem(CREATE_SCENARIO_KEY)
  return isCreateScenario(stored) ? stored : DEFAULT_CREATE_SCENARIO
}

const SIMULATED_LATENCY_MS = 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS))
}

export const mockUserService: UserService = {
  async getCurrentUser(): Promise<CurrentUserResult> {
    await simulateLatency()

    switch (currentScenario()) {
      case 'pt':
        return {
          status: 'found',
          user: { id: 'mock-pt', role: 'PersonalTrainer', displayName: 'PT de prueba', organizationId: 'mock-org' },
        }
      case 'pt-no-org':
        return {
          status: 'found',
          user: { id: 'mock-pt', role: 'PersonalTrainer', displayName: 'PT de prueba', organizationId: null },
        }
      case 'alumno':
        return { status: 'found', user: { id: 'mock-alumno', role: 'Alumn', displayName: 'Alumno de prueba' } }
      case 'none':
        return { status: 'not-found' }
      case 'error':
        throw new Error('Simulated /me failure')
    }
  },

  // CU3: simulated POST /users/professional
  async createProfessionalAccount(data: CreateProfessionalAccountRequest): Promise<CreateProfessionalAccountResult> {
    await simulateLatency()

    switch (currentCreateScenario()) {
      case 'created':
        return {
          status: 'created',
          user: { id: 'mock-new-pt', role: 'PersonalTrainer', displayName: data.fullName, organizationId: null },
        }
      case 'email-taken':
        return { status: 'email-taken' }
      case 'error':
        throw new Error('Simulated account creation failure')
    }
  },
}
