import { Screen } from './Screen'

export function LoadingScreen({ message = 'Cargando…' }: { message?: string }) {
  return (
    <Screen standalone>
      <p role="status">{message}</p>
    </Screen>
  )
}
