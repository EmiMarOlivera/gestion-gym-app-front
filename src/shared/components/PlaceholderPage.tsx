import { Screen } from './Screen'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <Screen>
      <h1>{title}</h1>
      <p>Esta pantalla todavía está en construcción.</p>
    </Screen>
  )
}
