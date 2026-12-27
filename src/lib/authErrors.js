// Supabaseのエラーコードと画面に表示する日本語メッセージの対応表
const MESSAGES = {
  invalid_credentials: 'メールアドレスまたはパスワードが正しくありません。',
  email_not_confirmed:
    'メールアドレスの確認が完了していません。確認メールのリンクを開いてください。',
  user_already_exists: 'このメールアドレスは既に登録されています。',
  email_exists: 'このメールアドレスは既に登録されています。',
  email_address_invalid: 'このメールアドレスは使用できません。',
  weak_password: 'パスワードが簡単すぎます。より複雑なものを設定してください。',
  signup_disabled: '現在、新規登録を受け付けていません。',
  over_request_rate_limit: '試行回数が多すぎます。しばらく待ってからお試しください。',
  over_email_send_rate_limit:
    'メールの送信回数が上限に達しました。しばらく待ってからお試しください。',
}

export function toAuthErrorMessage(error) {
  if (error.name === 'AuthRetryableFetchError') {
    return 'サーバーに接続できませんでした。通信環境を確認してください。'
  }
  return MESSAGES[error.code] ?? 'エラーが発生しました。時間をおいてお試しください。'
}
