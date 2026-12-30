# Banco de dados

Projeto Supabase: `dibxcnmldbmlbuhsjljp.supabase.co`. As migrações ficam em `supabase/migrations/` e foram aplicadas nessa ordem. O escopo de `plans`/`subscriptions` não foi tocado.

## Tabelas

| Tabela | Chave | Finalidade | Campos de dados |
|---|---|---|---|
| `public.profiles` (já existia) | `id` | Perfil público do usuário | ganhou coluna `avatar text`; update só em `display_name` e `avatar` |
| `public.user_settings` | `user_id` | Preferências e dados leves | `data jsonb` (sem segredos/API keys) |
| `public.user_personas` | `(user_id, id)` | Personas | `data jsonb`, `deleted_at` |
| `public.custom_characters` | `(user_id, id)` | Personagens criados | `data jsonb`, `deleted_at` |
| `public.chat_sessions` | `(user_id, id)` | Metadados das conversas por personagem | `character_id`, `title`, `variant`, `mode`, `memory`, `persona_id`, `photos jsonb`, `extra jsonb`, `deleted_at` |
| `public.chat_messages` | `(user_id, session_id, id)` | Mensagens | `role`, `type`, `content`, `prompt`, `thought`, `ts bigint`, `data jsonb`, `deleted_at`; FK composta `(user_id, session_id) → chat_sessions` |
| `public.character_likes` | `(user_id, moment_key)` | Curtidas nos “moments” | `deleted_at` |
| `public.account_migrations` | `(user_id, device_id)` | Controle de importação local → nuvem | `status` (`in_progress`/`completed`/`failed`), `counts jsonb`, `error`, `started_at`, `completed_at` |

Todas as tabelas privadas têm `updated_at` mantido pelo trigger `set_updated_at()` já existente no projeto e índices em `(user_id, updated_at)` para o pull incremental. `chat_sessions` também tem índice por `(user_id, character_id)` e `chat_messages` por `(user_id, session_id)`.

## RLS e grants

- `anon` não tem acesso: `revoke all` de `anon`, `public` e `authenticated`, depois `grant select, insert, update, delete on table ... to authenticated` (exceto `account_migrations`, que não tem `delete`).
- Cada tabela privada tem 4 policies (`*_select_own`, `*_insert_own`, `*_update_own`, `*_delete_own`), sempre com `(select auth.uid()) = user_id` e `with check` no insert/update. Sem policy para `anon`.
- `profiles`: 2 policies já existentes (select/update do próprio id) e grants de coluna `update (display_name, avatar)` — tentativa de alterar `plan_id`, `email` ou qualquer outra coluna retorna 403/42501.
- `account_migrations`: select/insert/update próprios, sem delete (histórico). O cliente atualiza por upsert em `user_id,device_id`.

## Papel do usuário

- `public.my_role()` é `stable`, `security invoker`, `set search_path = ''`, lê apenas o JWT: `auth.jwt() -> 'app_metadata' ->> 'role'`, com fallback `'user'`. Executável só por `authenticated`.
- `app_metadata` só é gravado por `service_role`/admin API; `user_metadata` (controlado no signup) não influencia papel.
- Segunda migração cria `public.enforce_single_owner()` e o trigger `enforce_single_owner_trg` em `auth.users` (`before insert or update of raw_app_meta_data`): se outro usuário já tem `app_metadata.role = 'owner'`, levanta `only one owner account is allowed`. Bloqueia até promoção via admin API.

## Owner

- Conta: `monteirodelima077@gmail.com`, `app_metadata.role = 'owner'`, e-mail confirmado, perfil `display_name = Owner`.
- Não pode ser promovido por signup (`data.role` cai em `user_metadata`), não pode ser alterado pelo próprio cliente (`PUT /auth/v1/user` com `app_metadata` retorna 403), não existe segundo owner.
- O Owner continua sujeito às policies de `auth.uid() = user_id`: não lê conversas nem perfil de outros usuários.
