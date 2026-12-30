# Sincronização e migração

Implementação em `app/assets/sync.js`. API pública: `HollySync.init`, `onLocalChange`, `onLogin`, `onLogout`, `onExpired`, `onResume`, `runSync`, `importLocal`, `isImported`, `localHasData`, `countLocal`, `getStatus`, `ensureIds`.

## Modelo

- Dataset local: `settings` (lista branca), `personas`, `custom`, `sessions`, `messages`, `likes`.
- **Settings** (`SETTINGS_KEYS`): só preferências visuais/funcionais. Ficam de fora `accounts`, `accountEmail`, `customKey`, `hordeApiKey`, `userPhoto` (o avatar vai pelo perfil) e qualquer segredo/hash. `songs` (músicas do celular por personagem) vão dentro de `user_settings.data.songs`, com limite de 20 por personagem, `lyrics` ≤ 6000 chars e `title` ≤ 160 chars.
- **IDs estáveis**: sessões sem `id` recebem `s_<ts>_<rand>` e mensagens sem `id` recebem `m_<ts>_<rand>` em `ensureIds`, persistidos via `saveChats` antes do push. O mesmo vale para personas (`id`), personagens (`id`) e `moment_key` de curtidas.
- **Imagens**: data URLs são limitadas a `MAX_IMG_CHARS = 220000` (fotos de sessão: no máximo 4). O que passar do limite é descartado do payload da nuvem, não do armazenamento local.
- **Fingerprints**: hash FNV-1a do dataset canônico (`canon`) por entidade. `pushDiff` envia somente o que mudou em relação ao último snapshot (`state.fp`), em lotes via `POST ...?on_conflict=...` (upsert):
  - `user_settings` (`on_conflict=user_id`)
  - `user_personas`, `custom_characters`, `chat_sessions` (`on_conflict=user_id,id`)
  - `chat_messages` (`on_conflict=user_id,session_id,id`)
  - `character_likes` (`on_conflict=user_id,moment_key`)
- **Tombstones**: entidades que existiam no snapshot anterior e sumiram do local são enviadas com `deleted_at = now()` (sessões, mensagens, personas, personagens, curtidas). `pullAll` aplica tombstones e ignora linhas com `deleted_at`.
- **Pull incremental**: `GET` por tabela com `updated_at > lastPullAt` (inicial sem filtro), `order=updated_at.asc`, paginação `limit=500`, atualizando `lastPullAt`. Datas futuras/relógio torto são tratadas por LWW: o push acontece antes do pull na mesma rodada; cada linha local carrega `updated_at` da nuvem para decisão.
- **Conflitos**: LWW (last-write-wins) por linha; `updated_at` do servidor é a referência. Em push, o upsert sobrescreve a linha remota; no pull, a linha remota sobrescreve a local quando tem `updated_at` mais novo que o último pull ou quando o fingerprint local não mudou.
- **Disparo**: `runSync` com mutex (`syncPromise`), debounce de 1,4 s em alterações locais (`onLocalChange`), polling a cada 60 s, no evento `online`, no `onResume` (retomada do WebView/OTA) e no login. Um único sync em voo por vez.
- **Indicador**: `getStatus()` → `{ phase, lastOk, lastError, localOnly, expired, canImport }`; fases `idle`, `syncing`, `ok`, `offline`, `error`, `expired`, `local_only`, `pending_migration`. `onSyncStatus` é repassado ao painel da conta.

## Migração

Chaves locais reconhecidas: `holly_settings_v1`, `holly_sessions_v1`, `holly_custom_v1`, `holly_likes_v1`, `holly_songs_v1` (e `holly_chats_v1` em instalações antigas).

1. `onLogin` consulta `account_migrations` do `device_id` (PK `user_id, device_id`).
   - Linha `completed`: dispositivo já vinculado → `runSync`.
   - Sem linha e com dados locais (`countLocal()` > 0): pergunta via `confirmImport(counts)`.
     - **“Importar”**: `importLocal()`.
     - **“Agora não”**: grava `holly_mig_skip_v1`, estado `localOnly`, fase `local_only`; não pergunta de novo nesse aparelho. O painel permite importar manualmente depois (`HollySync.importLocal()` limpa a dispensa).
   - Sem linha e sem dados locais: aparelho novo → `pullAll(true)` e marca `account_migrations` como `completed` com `cloud_pull: true`.
2. `importLocal`:
   - marca a linha `in_progress`;
   - monta o dataset (IDs atribuídos, settings filtradas) e faz upsert em ordem: settings → personas → personagens → sessões → mensagens → curtidas;
   - **verifica na nuvem** (`verifyCloud`): relê `user_settings`, `user_personas`, `custom_characters`, `chat_sessions`, `chat_messages`, `character_likes` e confere cada id/contagem enviado (incluindo músicas); qualquer ausência lança `verify_*_missing`;
   - só então grava `status = completed` com `counts` e persiste `imported/initialized`; os dados locais nunca são apagados nem limpos antes dessa confirmação.
3. **Retentativa idempotente**: se cair no meio (rede/erro), a linha fica `failed` e os dados locais continuam intactos; novo `importLocal` reenvia por upsert (mesmas chaves) sem duplicar linhas e conclui a verificação. Linha já `completed` responde `{ ok: true, already: true }` sem alterar nada.
4. **Concorrência**: chamadas simultâneas de `importLocal` compartilham o mutex interno; o resultado continua sendo 1 linha por entidade e 1 linha de migração.
5. **Offline**: durante o login sem rede, nada é decidido, o estado fica `offline`, os dados locais permanecem e o sync roda quando a conexão volta.

## Ciclo de vida

- `init()`: gera/lê `holly_device_id`, registra listener `online` e polling de 60 s.
- `onLogout()`: cancela debounce, zera estado de sync do usuário; dados locais preservados.
- `onExpired()`: fase `expired`; dados locais preservados.
- `onResume()`: sincroniza ao retomar o app/WebView.
