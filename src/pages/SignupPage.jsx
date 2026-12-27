import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { toAuthErrorMessage } from '../lib/authErrors'

// Supabaseの初期設定に合わせた最小文字数
const MIN_PASSWORD_LENGTH = 6

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSubmitting(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) {
      setError(toAuthErrorMessage(error))
    } else if (!data.session) {
      // Supabase側でメール確認が有効な場合は、確認が済むまでログイン状態にならない
      setNotice('確認メールを送信しました。メール内のリンクを開いて登録を完了してください。')
    }
    // セッションがある場合は、GuestOnly が物件一覧へ移動させる
    setSubmitting(false)
  }

  return (
    <main className="auth">
      <h1>会員登録</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">メールアドレス</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label htmlFor="password">パスワード({MIN_PASSWORD_LENGTH}文字以上)</label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="message notice" role="status">
            {notice}
          </p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? '登録中...' : '登録する'}
        </button>
      </form>
      <p>
        すでにアカウントをお持ちの方は<Link to="/login">ログイン</Link>
      </p>
    </main>
  )
}
