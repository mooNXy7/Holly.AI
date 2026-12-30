# Holly Account — documentação técnica

Implementação da conta na nuvem (Supabase Auth + Postgres + sincronização entre aparelhos) criada na branch `feature/holly-account`. A produção v5.4.10 (`main`) não foi alterada; o app de teste roda como variante paralela `ai.holly.app.test`.

## Índice

| Arquivo | Conteúdo |
|---|---|
| [database.md](database.md) | Schema das tabelas, RLS, grants, `my_role()`, trava de owner único. |
| [auth.md](auth.md) | Cadastro, login, sessão, refresh, logout, perfil, recuperação de senha, deep link Android. |
| [sync-migration.md](sync-migration.md) | Modelo de sincronização, tombstones, LWW, importação dos dados locais, verificação na nuvem, estados e indicador. |
| [tests.md](tests.md) | Suítes executadas, como rodar, resultados reais e relatórios. |
| [install-test-apk.md](install-test-apk.md) | Instalação manual do APK de teste ao lado do app de produção. |
| [manual-config.md](manual-config.md) | Passo a passo do painel Supabase, templates, redirect e promoção do Owner. |

## Arquivos da branch

- `supabase/migrations/202612300001_holly_account_core.sql` — tabelas, triggers, RLS, `my_role()`.
- `supabase/migrations/202612300002_holly_account_guard.sql` — trigger `enforce_single_owner_trg`.
- `app/assets/account_config.js` — URL e chave publishable (públicas).
- `app/assets/i18n_account.js` — textos PT/EN/ES.
- `app/assets/account.js` — cliente de autenticação/UI da conta.
- `app/assets/sync.js` — sincronização, migração e verificação.
- `app/assets/app.js` — hooks mínimos (`window.HollyApp`, notificações de alteração local, delegação de boas-vindas).
- `app/src/ai/holly/app/MainActivity.java`, `OtaProvider.java`, `app/AndroidManifest.xml` — deep link `hollyai://auth-callback`, authority dinâmica do provider.
- `scripts/build_test.sh` — gera `dist/Holly.Ai-5.4.11-test.apk`.
- `tests/test_supabase_live.py`, `tests/test_sync_node.js`, `tests/test_account_node.js` — testes reais.
- `tests/reports/*.json` — saída das execuções.
