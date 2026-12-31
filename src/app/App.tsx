import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from '../features/auth/LoginPage'
import { RequireAuth } from '../features/auth/RequireAuth'
import { PostLoginPage } from '../features/users/PostLoginPage'
import { PlaceholderPage } from '../shared/components/PlaceholderPage'
import { AuthenticatedLayout } from './AuthenticatedLayout'
import { CreateProfessionalAccountPage } from '../features/users/CreateProfessionalAccountPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AuthenticatedLayout />}>
          <Route index element={<PostLoginPage />} />
          <Route path="pt" element={<PlaceholderPage title="Home del PT" />} />
          <Route path="pt/crear-organizacion" element={<PlaceholderPage title="Crear organización" />} />
          <Route path="alumno" element={<PlaceholderPage title="Home del Alumno" />} />
          <Route path="registro/alumno" element={<PlaceholderPage title="Registro de alumno" />} />
          <Route path="registro/profesional" element={<CreateProfessionalAccountPage />} />
          <Route path="invitacion" element={<PlaceholderPage title="Invitación" />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App