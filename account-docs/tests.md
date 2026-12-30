# Testes — como rodar e resultados reais

Todos os testes falam com o Supabase real do projeto. Usuários de teste são criados com e-mails descartáveis `*@example.com` (e um alias `+hollyqa...@gmail.com` para recuperação) e removidos via admin API/trigger de cascade ao final. O Owner nunca é removido.

Requisitos locais: `~/tools/python/bin/python3` (stdlib apenas, sem requests), `~/tools/node/bin/node` v22, arquivos de configuração privados em `~/.config/` (`supabase_url`, `supabase_publishable`, `supabase_service_role`, `supabase_ref`, `supabase_token`, `holly_owner_password`, `github_token`). Nenhum segredo é impresso pelos testes.

## Comandos

```bash
cd ~/work/Holly.AI

# 1. Config do Auth, schema/RLS, ciclo de auth, ataques cross-user, Owner, guarda single-owner, cleanup
~/tools/python/bin/python3 tests/test_supabase_live.py

# 2. sync.js em 4 "aparelhos" (contextos VM com localStorage próprio) contra a API real
~/tools/node/bin/node tests/test_sync_node.js

# 3. account.js (Supabase Auth real, UI em stubs mínimos)
~/tools/node/bin/node tests/test_account_node.js

# 4. Regressão do AI Horde (harness separado)
~/tools/node/bin/node /tmp/test_horde.js
```

Os três primeiros gravam relatórios em `tests/reports/` (`*_report.json`).

## Resultados da última execução

| Suíte | Resultado |
|---|---|
| `tests/test_supabase_live.py` | **56/56 PASS** |
| `tests/test_sync_node.js` | **11/11 PASS** |
| `tests/test_account_node.js` | **15/15 PASS** |
| Harness Horde (`/tmp/test_horde.js`) | **PASS** (`ALL HORDE HARNESS TESTS PASSED`) |
| Build do APK de teste (`scripts/build_test.sh`) | OK (ver `install-test-apk.md`) |

### Cobertura de `test_supabase_live.py`

- Auth config: `mailer_autoconfirm=true`, `hollyai://auth-callback` em `uri_allow_list`, `password_min_length=6`, rotação de refresh ligada.
- Schema: 7 tabelas privadas com RLS ativa e 4 policies cada (`profiles` com 2), trigger single-owner presente.
- Owner: conta existe, única, `role=owner`, e-mail confirmado, perfil criado.
- Auth: signup devolve sessão, perfil automático com `display_name`, senha curta rejeitada (422), signup duplicado sem sessão, login com senha errada falha, login correto devolve tokens, `/user` devolve uid/e-mail, `user_metadata` sem papel de autorização, refresh rotaciona tokens, logout revoga access token (403 depois), login após logout funciona, troca de senha invalida a antiga, recuperação envia link com redirect `hollyai://auth-callback`.
- RLS: A insere nas 7 tabelas; B não lê nenhuma linha de A (7 tabelas + perfil); B não insere com `user_id` de A; B não altera nem apaga persona de A; ninguém apaga `account_migrations`; A não transfere linha para `user_id` de B; `WITH CHECK` bloqueia troca de `user_id`; anon 401; listagem de B só mostra linhas de B.
- Profiles: update de `display_name`/`avatar` funciona; `plan_id` e `email` bloqueados por grant de coluna; B não altera perfil de A; perfil não expõe `role`/plano.
- Owner: login do cofre local, JWT `app_metadata.role=owner`, `rpc/my_role=owner`, RLS impede ver dados de B, `PUT /user` com `app_metadata` retorna 403, não lê perfil de B, signup com `role=owner` não vira owner, `my_role` de usuário comum = `user`, usuário comum não eleva papel em `profiles`, admin API não cria segundo owner (`only one owner account is allowed`), continua existindo exatamente 1 owner.
- Cleanup: rows cascateiam, 0 leftovers, owner único permanece.

### Cobertura de `test_sync_node.js`

1. D1 importa dados legados (4 sessões, 5 mensagens, 2 personagens, 2 personas, 2 curtidas, 1 música) com confirmação; IDs `s_*`/`m_*` atribuídos e persistidos; settings filtradas (sem `customKey`, `hordeApiKey`, `accounts`, `accountEmail`; segredos ausentes do JSON); nuvem com contagens exatas e `account_migrations.status=completed`; músicas em `user_settings.data.songs`.
2. Reimportação é idempotente (`already: true`, nenhuma linha nova, não pergunta de novo).
3. D2 vazio baixa da nuvem: reconstrói contagens, IDs, ordem e conteúdo das mensagens, `thought`, `personaId`, curtidas, personagens, personas, músicas; `afterCloudApply` chamado; `account_migrations` de D2 `completed` com `cloud_pull: true`; segredos locais de D2 intactos.
4. Incremental: nova mensagem em D2 chega em D1 com o mesmo ID.
5. Tombstones: apagar mensagem, curtida e sessão em D2 remove em D1 e grava `deleted_at` nas três linhas.
6. Offline + LWW: push offline falha com fase `offline` sem tocar a nuvem; D2 altera e envia; D1 volta online e vence por ser mais recente; D2 puxa e converge; mensagem escrita offline em D1 sincroniza depois.
7. Sessão 401 forçada → fase `expired`, dados locais intactos; ao recuperar volta a `ok`.
8. Interrupção no meio (falha simulada ao gravar `completed`): linha fica `failed`, dados locais iguais ao estado inicial, raw de sessões já enviado permanece; retry conclui sem duplicar sessões/mensagens/curtidas; terceira chamada não altera.
9. Duas importações simultâneas (`Promise.all`): uma linha por tabela, sem duplicatas.
10. “Agora não”: `local_only`, nada vai para a nuvem, segundo login não pergunta; importação manual envia tudo; aparelho novo puxa 4 sessões/5 mensagens.
11. Login offline mantém dados e fase `offline`; ao voltar online, pergunta e importa.

### Cobertura de `test_account_node.js`

1. `parseAuthUrl` extrai tokens de fragmento, query e erros; 2. `mapError` cobre 8 casos + `minPass()=6`; 3. signup cria sessão, persiste `holly_auth_v1` com refresh/expiração, perfil com nome e `role=user`, nada de token nas settings; 4. perfil atualiza nome/avatar e reflete em `settings`, preservando `customKey`; 5. logout limpa sessão e preserva dados locais, `accountEmail` limpo, toast e `HollySync.onLogout`; 6. senha errada mapeia erro, senha correta restaura sessão/perfil; 7. signup duplicado retorna `acc.err_email_taken`; 8. refresh concorrente: 5 chamadas → 1 refresh, tokens rotacionados; 9. deep link recovery adota sessão e abre modal de nova senha; 10. deep link de erro avisa link expirado e URL externa é ignorada; 11. sessão expirada com refresh inválido limpa auth, avisa `onExpired`, dados locais intactos; 12. troca de senha: antiga falha, nova loga; 13. `sendRecovery` chama `/auth/v1/recover?redirect_to=hollyai%3A%2F%2Fauth-callback`; 14. login do Owner retorna `role=owner` via `my_role`; 15. signOut final não derruba dados locais.

## Observações

- O endpoint `/auth/v1/recover` recusa e-mails `@example.com` (`email_address_invalid`); o teste de recuperação usa alias `+hollyqa...@gmail.com`. O envio real depende do SMTP padrão do Supabase, com limite de taxa (~2/h) no plano gratuito — o teste somente valida que o endpoint aceita o redirect e retorna 200.
- O teste de reuso de refresh token aceita 200 na janela de reuso do Supabase; a rotação foi confirmada pelos tokens novos.
