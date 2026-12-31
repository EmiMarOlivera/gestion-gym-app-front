import { Link } from 'react-router'
import { Screen } from '../../shared/components/Screen'

export function RoleChooserPage() {
  return (
    <Screen>
      <h1>Elegí cómo querés registrarte</h1>
      <Link to="/registro/alumno" className="btn btn-primary">
        Soy alumno
      </Link>
      <Link to="/registro/profesional" className="btn btn-primary">
        Soy profesional
      </Link>
    </Screen>
  )
}
