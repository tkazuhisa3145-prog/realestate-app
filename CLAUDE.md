# CLAUDE.md

このファイルは、Claude Code がこのリポジトリで作業する際のガイドです。

## 概要

Supabase認証付きの不動産管理Webアプリ(React + Vite、JavaScript)。
ログインしたユーザーが、自分の物件(物件名・家賃・エリア名・間取り)を登録・表示・編集・削除できる。

リポジトリ: https://github.com/tkazuhisa3145-prog/realestate-app

## コマンド

- `npm install` — 依存パッケージのインストール
- `npm run dev` — 開発サーバーの起動(http://localhost:5173)
- `npm run build` — `dist/` への本番ビルド
- `npm run preview` — ビルド結果の確認

テストとリントは未導入。

## 認証と画面遷移の仕組み

- `src/contexts/AuthContext.jsx` が `onAuthStateChange` でセッションを監視し、`useAuth()` で提供する。
- 画面遷移は `src/components/RouteGuards.jsx` に集約している。`RequireAuth` は未ログインを `/login` へ、`GuestOnly` はログイン済みを `/properties` へ移動させる。
- そのため、ログイン・登録・ログアウトの処理側では `navigate()` を呼ばない。セッションが変われば自動で遷移する。
- ログインが必要な画面は、`src/App.jsx` の `RequireAuth` の中にルートを追加する。
- 会員登録は、Supabaseのメール確認が無効(即ログイン)でも有効(確認メールの案内を表示)でも動くようにしている。
- 認証エラーの日本語メッセージは `src/lib/authErrors.js` で管理する。

## 物件データ

- テーブルとRLSの定義は `supabase/migrations/` のSQL。Supabase管理画面の SQL Editor で手動実行する(CLIは未導入)。
- 実行済みのSQLは書き換えず、変更するときは新しい日時のファイルを追加する。
- 「自分の物件のみ」の制限はRLSで行う。React側では `user_id` の絞り込みも送信もしない(登録時はDBの既定値 `auth.uid()` が入る)。
- テーブル操作は `src/lib/properties.js` にまとめ、画面から直接 `supabase.from()` を呼ばない。列を増やすときは同ファイルの `COLUMNS` も更新する。
- 登録と編集は `src/components/PropertyFormDialog.jsx` を共用する。

## デプロイ情報

- 本番URL：https://realestate-app-gamma-sepia.vercel.app
- Supabaseプロジェクト名：realestate-app

## 公開(Vercel)

- `main` へのプッシュで本番サイトに自動デプロイされる。プッシュ前に `npm run build` と画面の動作を確認すること。
- `vercel.json` で、どのURLでも `index.html` を返す(画面遷移は React Router が行うため)。
- 環境変数はVercel側で管理し、現在は Production にのみ登録している。ビルド時に埋め込まれるため、変更後は再デプロイが必要。
- CLIでデプロイするときのアップロード除外は `.vercelignore` で管理する(`.env` を除外)。

## 環境変数と機密情報

- `.env` に `VITE_SUPABASE_URL` と `VITE_SUPABASE_PUBLISHABLE_KEY` を設定する(雛形は `.env.example`)。
- `.env` はコミットしない。このリポジトリは公開されているため、顧客の個人情報やパスワードも含めないこと。
- `VITE_` で始まる値はブラウザに公開される。Supabaseの Secret key / service_role key は絶対に使わない。
- 画面側のログイン判定だけではデータは守れない。Supabaseにテーブルを作るときは、必ず RLS(行レベルセキュリティ)を有効にする。

## 規約

- コード内のコメントと画面の文言は日本語で書く。

## 開発環境

- Windows 11 / PowerShell。
- プロジェクトのパスに日本語(`ドキュメント`)が含まれ、OneDrive の同期対象になっている。パスは必ず引用符で囲むこと。
