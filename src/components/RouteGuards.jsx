import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Loading() {
  return (
    <p className="loading" role="status">
      読み込み中...
    </p>
  )
}

// ログイン必須の画面用:未ログインならログイン画面へ移動する
export function RequireAuth() {
  const { session, loading } = useAuth()
  // セッションの確認前に判定すると、ログイン済みでもログイン画面へ飛ばされてしまう
  if (loading) return <Loading />
  return session ? <Outlet /> : <Navigate to="/login" replace />
}

// ログイン・会員登録画面用:ログイン済みなら物件一覧へ移動する
export function GuestOnly() {
  const { session, loading } = useAuth()
  if (loading) return <Loading />
  return session ? <Navigate to="/properties" replace /> : <Outlet />
}
