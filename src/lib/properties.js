import { supabase } from './supabase'

// 物件テーブルの操作をまとめたファイル
// 「自分の物件だけ」という制限はデータベース側のRLSで行うため、ここでは絞り込まない
const COLUMNS = 'id, name, rent, area, layout'

// 一覧取得(SELECT):新しく登録した順
export async function fetchProperties() {
  const { data, error } = await supabase
    .from('properties')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// 新規登録(INSERT):登録者(user_id)はデータベース側で自動的に入る
export async function createProperty(values) {
  const { data, error } = await supabase
    .from('properties')
    .insert(values)
    .select(COLUMNS)
    .single()
  if (error) throw error
  return data
}

// 編集(UPDATE):対象が見つからない場合は single() がエラーを返す
export async function updateProperty(id, values) {
  const { data, error } = await supabase
    .from('properties')
    .update(values)
    .eq('id', id)
    .select(COLUMNS)
    .single()
  if (error) throw error
  return data
}

// 削除(DELETE)
export async function deleteProperty(id) {
  const { error } = await supabase.from('properties').delete().eq('id', id)
  if (error) throw error
}

// エラーを画面表示用の日本語メッセージに変換する
export function toPropertyErrorMessage(error, action) {
  if (error.code === 'PGRST205') {
    return '物件テーブルがまだ作成されていません。supabase/migrations のSQLを実行してください。'
  }
  if (error.code === 'PGRST116') {
    return '対象の物件が見つかりません。既に削除された可能性があります。'
  }
  return `物件を${action}できませんでした。時間をおいてお試しください。`
}
