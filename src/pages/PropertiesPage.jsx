import { useEffect, useState } from 'react'
import PropertyFormDialog from '../components/PropertyFormDialog'
import { useAuth } from '../contexts/AuthContext'
import { deleteProperty, fetchProperties, toPropertyErrorMessage } from '../lib/properties'
import { supabase } from '../lib/supabase'

export default function PropertiesPage() {
  const { session } = useAuth()
  const userId = session.user.id
  // null は読み込みが終わっていない状態を表す
  const [properties, setProperties] = useState(null)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  // フォームの状態:null=閉じている、{ property: null }=新規登録、{ property }=編集
  const [form, setForm] = useState(null)

  // 画面を開いたとき、またはユーザーが変わったときに一覧を取得する
  useEffect(() => {
    let ignore = false
    setProperties(null)
    setError('')
    fetchProperties()
      .then((data) => {
        if (!ignore) setProperties(data)
      })
      .catch((error) => {
        if (!ignore) setError(toPropertyErrorMessage(error, '取得'))
      })
    // 画面を離れた後に届いた結果は反映しない
    return () => {
      ignore = true
    }
  }, [userId])

  // 保存した物件を一覧に反映する(編集なら置き換え、新規なら先頭に追加)
  function handleSaved(saved) {
    setProperties((prev) =>
      form.property
        ? prev.map((property) => (property.id === saved.id ? saved : property))
        : [saved, ...prev],
    )
    setForm(null)
  }

  async function handleDelete(property) {
    if (!window.confirm(`「${property.name}」を削除しますか?この操作は取り消せません。`)) return
    setError('')
    setDeletingId(property.id)
    try {
      await deleteProperty(property.id)
      setProperties((prev) => prev.filter(({ id }) => id !== property.id))
    } catch (error) {
      setError(toPropertyErrorMessage(error, '削除'))
    }
    setDeletingId(null)
  }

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
        <div className="page-title">
          <h1>物件一覧</h1>
          {properties && (
            <button type="button" onClick={() => setForm({ property: null })}>
              物件を登録
            </button>
          )}
        </div>
        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        {!properties && !error && (
          <p className="loading" role="status">
            読み込み中...
          </p>
        )}
        {properties?.length === 0 && (
          <p className="empty">まだ物件がありません。「物件を登録」から追加してください。</p>
        )}
        {properties?.length > 0 && (
          <ul className="cards">
            {properties.map((property) => (
              <li key={property.id} className="card">
                <h2>{property.name}</h2>
                <dl>
                  <dt>家賃</dt>
                  <dd className="rent">{property.rent.toLocaleString('ja-JP')}円/月</dd>
                  <dt>エリア</dt>
                  <dd>{property.area}</dd>
                  <dt>間取り</dt>
                  <dd>{property.layout}</dd>
                </dl>
                <div className="card-actions">
                  <button
                    type="button"
                    className="secondary"
                    aria-label={`${property.name}を編集`}
                    disabled={deletingId === property.id}
                    onClick={() => setForm({ property })}
                  >
                    編集
                  </button>
                  <button
                    type="button"
                    className="secondary danger"
                    aria-label={`${property.name}を削除`}
                    disabled={deletingId === property.id}
                    onClick={() => handleDelete(property)}
                  >
                    {deletingId === property.id ? '削除中...' : '削除'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      {form && (
        <PropertyFormDialog
          property={form.property}
          onSaved={handleSaved}
          onClose={() => setForm(null)}
        />
      )}
    </>
  )
}
