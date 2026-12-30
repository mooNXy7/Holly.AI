# Autenticação e conta

Cliente: `app/assets/account.js` (ES5, sem dependências). Config pública em `app/assets/account_config.js` (URL do projeto + chave publishable; nenhum segredo no app).

## Chaves locais

| Chave | Conteúdo |
|---|---|
| `holly_auth_v1` | Sessão Supabase: `access_token`, `refresh_token`, `expires_at`, `user {id,email}`, `profile`. Nunca é misturada às settings sincronizadas. |
| `holly_sync_v1` | Estado da sincronização (fingerprints, `lastPullAt`, `localOnly`, `imported`, `initialized`, `userId`). |
| `holly_device_id` | UUID local do aparelho. |
| `holly_mig_skip_v1` | Marca “Agora não” para não repetir a pergunta de importação. |

As contas locais antigas (`holly_settings_v1.accounts` com hash) não são mais usadas no fluxo de boas-vindas; o botão de pular continua permitindo o fluxo local/visitante. Hash nunca sai do aparelho e nunca é migrado.

## Fluxos

- **Cadastro** (`signUp`): valida nome, e-mail e senha ≥ 6 no cliente (`passwordMinLength`), chama `POST /auth/v1/signup` com `data.display_name`, persiste a sessão e o trigger do banco preenche `profiles.display_name`. E-mail duplicado retorna `user_already_exists` → mensagem `acc.err_email_taken`. Com `mailer_autoconfirm=true` o signup devolve tokens na hora.
- **Login** (`signIn`): `POST /auth/v1/token?grant_type=password`. Credencial inválida → `acc.err_bad_credentials`; não confirmado → `acc.err_not_confirmed`; rate limit → `acc.err_rate_limit`.
- **Sessão**: `loadSession`/`persist` em `holly_auth_v1`. `ensureFresh` renova quando faltam ≤ 30 s para expirar.
- **Refresh**: `refreshSession` usa mutex (`refreshPromise`) — chamadas concorrentes aguardam o mesmo refresh. Em falha de rede o erro é propagado; em 400/401 de refresh inválido a sessão é limpa.
- **Requisições** (`apiFetch`): injeta `apikey`, `Authorization: Bearer <token>` e `Content-Type`; em 401 tenta um refresh forçado e repete uma vez; se falhar, dispara `onExpired` (HorlySync recebe `expired`, indicador muda, dados locais intactos) e lança erro com `authExpired`.
- **Logout** (`signOut`): chama `POST /auth/v1/logout`, limpa `holly_auth_v1`, `hollySync.onLogout()`, avisa `HollySync`; as settings, conversas, personas, personagens, curtidas e músicas locais permanecem.
- **Perfil** (`fetchProfile`): lê `profiles` filtrando `id = uid` + `rpc/my_role`. `updateProfile` faz `PATCH /rest/v1/profiles?id=eq.<uid>` com `display_name` e/ou `avatar` e reflete em `settings.userName`/`settings.userPhoto`. Campos exibidos: nome, e-mail, avatar, data de criação, UUID.
- **Troca de senha** (`updatePassword`): `PUT /auth/v1/user` com `{ password }`; a senha antiga deixa de logar.
- **Recuperação** (`sendRecovery`): `POST /auth/v1/recover?redirect_to=hollyai://auth-callback`. O e-mail usa o template padrão do Supabase (`{{ .ConfirmationURL }}`), que respeita o `redirect_to` permitido em `uri_allow_list` (`hollyai://auth-callback`). O cliente também aceita link colado.
- **Deep link Android**: `MainActivity` recebe `VIEW`/`BROWSABLE` com scheme `hollyai`, guarda o link e expõe via `HollyNative.consumeAuthLink()`; `onNewIntent` cobre o app já aberto; `onPageFinished` reenvia o link pendente. No JS, `parseAuthUrl` lê fragmento/query (`access_token`, `refresh_token`, `expires_in`, `type`, `error`, `error_description`), `handleAuthLink` adota a sessão (inclusive `type=recovery`, abrindo o modal de nova senha) e `window.hollyAuthDeepLink` é o ponto de entrada. URLs que não são `hollyai://auth-callback` são ignoradas.
- **Erros**: `mapError` traduz respostas do Supabase para chaves `acc.err_*` em PT/EN/ES (`i18n_account.js`).
