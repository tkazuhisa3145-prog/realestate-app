import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestOnly, RequireAuth } from './components/RouteGuards'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import PropertiesPage from './pages/PropertiesPage'

export default function App() {
  return (
    <Routes>
      {/* 未ログインの人だけが見られる画面 */}
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      {/* ログインが必要な画面 */}
      <Route element={<RequireAuth />}>
        <Route path="/properties" element={<PropertiesPage />} />
      </Route>
      {/* それ以外のURLは物件一覧へ(未ログインならさらにログイン画面へ移動する) */}
      <Route path="*" element={<Navigate to="/properties" replace />} />
    </Routes>
  )
}
