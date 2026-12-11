import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../constants.js'
import EventsPage from '../pages/EventsPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import MyBookingsPage from '../pages/MyBookingsPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import { ProtectedRoute } from './ProtectedRoute.jsx'

/** Top-level route table for the application. */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      <Route
        path={ROUTES.HOME}
        element={
          <ProtectedRoute>
            <EventsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.BOOKINGS}
        element={
          <ProtectedRoute>
            <MyBookingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  )
}
