-- Holly Account — schema base
-- Aplica sobre o projeto Holly.AI (ref dibxcnmldbmlbuhsjljp).
-- Não altera plans/subscriptions (escopo de monetização fica para depois).

-- ---------------------------------------------------------------------------
-- profiles: avatar + permissões de coluna (cliente só edita display_name/avatar)
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists avatar text;

revoke all on table public.profiles from anon, public, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, avatar) on table public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- user_settings: preferências pessoais (sem segredos/API keys)
-- ---------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- user_personas: personas do usuário
-- ---------------------------------------------------------------------------
create table if not exists public.user_personas (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);
create index if not exists user_personas_user_updated_idx on public.user_personas(user_id, updated_at);

-- ---------------------------------------------------------------------------
-- custom_characters: personagens criados pelo usuário
-- ---------------------------------------------------------------------------
create table if not exists public.custom_characters (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);
create index if not exists custom_characters_user_updated_idx on public.custom_characters(user_id, updated_at);

-- ---------------------------------------------------------------------------
-- chat_sessions: metadados das conversas por personagem
-- ---------------------------------------------------------------------------
create table if not exists public.chat_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  character_id text not null,
  title text not null default '',
  variant integer not null default 0,
  mode text not null default 'hot',
  memory text not null default '',
  persona_id text,
  photos jsonb not null default '[]'::jsonb,
  extra jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);
create index if not exists chat_sessions_user_updated_idx on public.chat_sessions(user_id, updated_at);
create index if not exists chat_sessions_user_char_idx on public.chat_sessions(user_id, character_id);

-- ---------------------------------------------------------------------------
-- chat_messages: mensagens das conversas
-- ---------------------------------------------------------------------------
create table if not exists public.chat_messages (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  id text not null,
  role text not null,
  type text,
  content text,
  prompt text,
  thought text,
  ts bigint,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, session_id, id),
  constraint chat_messages_session_fk foreign key (user_id, session_id)
    references public.chat_sessions(user_id, id) on delete cascade
);
create index if not exists chat_messages_user_updated_idx on public.chat_messages(user_id, updated_at);
create index if not exists chat_messages_user_session_idx on public.chat_messages(user_id, session_id);

-- ---------------------------------------------------------------------------
-- character_likes: curtidas (moments) por usuário
-- ---------------------------------------------------------------------------
create table if not exists public.character_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  moment_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, moment_key)
);
create index if not exists character_likes_user_updated_idx on public.character_likes(user_id, updated_at);

-- ---------------------------------------------------------------------------
-- account_migrations: controle de importação local -> nuvem
-- ---------------------------------------------------------------------------
create table if not exists public.account_migrations (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  local_fingerprint text,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed', 'failed')),
  counts jsonb not null default '{}'::jsonb,
  error text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id)
);
create index if not exists account_migrations_user_updated_idx on public.account_migrations(user_id, updated_at);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at before update on public.user_settings
  for each row execute function public.set_updated_at();

drop trigger if exists user_personas_set_updated_at on public.user_personas;
create trigger user_personas_set_updated_at before update on public.user_personas
  for each row execute function public.set_updated_at();

drop trigger if exists custom_characters_set_updated_at on public.custom_characters;
create trigger custom_characters_set_updated_at before update on public.custom_characters
  for each row execute function public.set_updated_at();

drop trigger if exists chat_sessions_set_updated_at on public.chat_sessions;
create trigger chat_sessions_set_updated_at before update on public.chat_sessions
  for each row execute function public.set_updated_at();

drop trigger if exists chat_messages_set_updated_at on public.chat_messages;
create trigger chat_messages_set_updated_at before update on public.chat_messages
  for each row execute function public.set_updated_at();

drop trigger if exists character_likes_set_updated_at on public.character_likes;
create trigger character_likes_set_updated_at before update on public.character_likes
  for each row execute function public.set_updated_at();

drop trigger if exists account_migrations_set_updated_at on public.account_migrations;
create trigger account_migrations_set_updated_at before update on public.account_migrations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- my_role(): papel lido do app_metadata (não editável pelo cliente)
-- ---------------------------------------------------------------------------
create or replace function public.my_role()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'role', ''), 'user');
$$;
revoke all on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;

-- ---------------------------------------------------------------------------
-- RLS + grants (somente authenticated, sempre auth.uid() = user_id)
-- ---------------------------------------------------------------------------
do $$
declare
  tbl text;
  tables text[] := array[
    'user_settings',
    'user_personas',
    'custom_characters',
    'chat_sessions',
    'chat_messages',
    'character_likes',
    'account_migrations'
  ];
begin
  foreach tbl in array tables loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('revoke all on table public.%I from anon, public, authenticated', tbl);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_select_own', tbl);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', tbl || '_select_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_insert_own', tbl);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl || '_insert_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_update_own', tbl);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl || '_update_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_delete_own', tbl);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', tbl || '_delete_own', tbl);
  end loop;
end $$;

-- account_migrations é histórico: cliente não apaga
revoke delete on table public.account_migrations from authenticated;
drop policy if exists account_migrations_delete_own on public.account_migrations;
