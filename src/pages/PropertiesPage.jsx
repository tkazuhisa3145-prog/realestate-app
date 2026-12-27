import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { properties } from '../data/properties'

export default function PropertiesPage() {
  const { session } = useAuth()
  const [error, setError] = useState('')

  async function handleLogout() {
    setError('')
    // この端末だけログアウトする。成功すると RequireAuth がログイン画面へ移動させる
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) setError('ログアウトできませんでした。もう一度お試しください。')
  }

  return (
    <>
      <header className="header">
        <span className="brand">不動産管理</span>
        <span className="user">{session.user.email}</span>
        <button type="button" className="secondary" onClick={handleLogout}>
          ログアウト
        </button>
      </header>
      <main className="properties">
        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        <h1>物件一覧</h1>
        <ul className="cards">
          {properties.map((property) => (
            <li key={property.id} className="card">
              <h2>{property.name}</h2>
              <dl>
                <dt>家賃</dt>
                <dd className="rent">{property.rent.toLocaleString('ja-JP')}円/月</dd>
                <dt>エリア</dt>
                <dd>{property.area}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
