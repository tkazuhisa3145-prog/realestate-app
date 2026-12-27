-- 物件テーブルの作成とRLS(行レベルセキュリティ)の設定
-- Supabaseの管理画面の「SQL Editor」に全文を貼り付けて、1回だけ実行する

-- 物件テーブル
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  -- 登録したユーザー。未指定ならログイン中のユーザーが自動で入る
  -- ユーザーを削除すると、そのユーザーの物件も削除される
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  rent integer not null check (rent >= 0),
  area text not null check (btrim(area) <> ''),
  layout text not null check (btrim(layout) <> ''),
  created_at timestamptz not null default now()
);

comment on table public.properties is '物件';
comment on column public.properties.user_id is '登録したユーザーのID';
comment on column public.properties.name is '物件名';
comment on column public.properties.rent is '家賃(月額・円)';
comment on column public.properties.area is 'エリア名';
comment on column public.properties.layout is '間取り(例:1LDK)';
comment on column public.properties.created_at is '登録日時';

-- ユーザーごとの一覧を新しい順に取得するためのインデックス
create index properties_user_id_created_at_idx
  on public.properties (user_id, created_at desc);

-- RLSを有効にする(以下のポリシーで許可した操作以外はすべて拒否される)
alter table public.properties enable row level security;

-- テーブルの操作権限はログイン済みユーザーだけに与える
revoke all on table public.properties from anon, authenticated;
grant select, insert, update, delete on table public.properties to authenticated;

-- 表示:自分が登録した物件のみ
create policy "自分の物件のみ表示できる"
  on public.properties for select to authenticated
  using ((select auth.uid()) = user_id);

-- 登録:自分の物件としてのみ(他人の名義では登録できない)
create policy "自分の物件としてのみ登録できる"
  on public.properties for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- 編集:自分が登録した物件のみ(登録者を他人に変えることもできない)
create policy "自分の物件のみ編集できる"
  on public.properties for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 削除:自分が登録した物件のみ
create policy "自分の物件のみ削除できる"
  on public.properties for delete to authenticated
  using ((select auth.uid()) = user_id);
