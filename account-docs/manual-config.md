# Configuração manual no Supabase

Tudo abaixo já foi aplicado e verificado no projeto `dibxcnmldbmlbuhsjljp`. Este documento registra o passo a passo para reprodução em outro projeto.

## 1. Migrações SQL

Aplicar em ordem no SQL Editor (ou via Management API `POST /v1/projects/{ref}/database/query`):

1. `supabase/migrations/202612300001_holly_account_core.sql`
2. `supabase/migrations/202612300002_holly_account_guard.sql`

A migração 001 assume que `public.profiles` e a função `public.set_updated_at()` já existem no projeto. `plans`/`subscriptions` não são tocadas.

## 2. Auth (Authentication → Settings)

- **Enable email provider**: ligado.
- **Confirm email**: desligado (`mailer_autoconfirm=true`) — o signup devolve sessão imediatamente. Para exigir confirmação em produção, ligar essa opção: o cliente já trata “não confirmado” (`acc.err_not_confirmed`).
- **Minimum password length**: 6 (igual a `account_config.js`).
- **Refresh token rotation**: ligado.
- **Redirect URLs** (`uri_allow_list`): adicionar `hollyai://auth-callback` (e, se usar link por navegador, a origem HTTPS de produção).
- **Email template “Reset password”**: manter o template padrão com `{{ .ConfirmationURL }}`; o Supabase aplica o `redirect_to` enviado pelo cliente. (No plano gratuito o template não é editável; o fluxo funciona com o padrão + link colado.)
- **SMTP**: o SMTP padrão do Supabase tem limite de ~2 e-mails/hora; para uso real configurar SMTP próprio em Authentication → Settings → SMTP.

## 3. Owner

O Owner é único e controlado por `app_metadata.role`. Para criar/promover no primeiro provisionamento (service role/admin, nunca pelo cliente):

1. Criar o usuário com e-mail confirmado (signup + confirmar, ou admin API `POST /auth/v1/admin/users` com `email_confirm: true`).
2. Promover via SQL administrativo:
   ```sql
   update auth.users
      set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"owner"}'::jsonb,
          email_confirmed_at = coalesce(email_confirmed_at, now())
    where email = 'monteirodelima077@gmail.com';
   -- garante o perfil
   update public.profiles p
      set display_name = coalesce(nullif(p.display_name, ''), 'Owner')
    from auth.users u
   where u.id = p.id and u.email = 'monteirodelima077@gmail.com';
   ```
3. O trigger `enforce_single_owner_trg` impede um segundo owner (erro `only one owner account is allowed`).
4. A senha do Owner não fica no repositório; foi definida no provisionamento e guardada apenas em `~/.config/holly_owner_password` (local, fora do repo/app).

## 4. Chaves no app

`app/assets/account_config.js` contém somente:

- `url` do projeto;
- chave **publishable** (`sb_publishable_...`);
- `redirectUri: 'hollyai://auth-callback'`;
- `passwordMinLength: 6`.

A chave `service_role` e o token da Management API nunca entram no app, no APK ou no repositório; ficam apenas em `~/.config/supabase_service_role` e `~/.config/supabase_token` (permissão 600).

## 5. Verificação rápida

```bash
~/tools/python/bin/python3 tests/test_supabase_live.py
```

Deve terminar com `SUMMARY 56/56 passed, 0 failed` e deixar todos os usuários de teste removidos e exatamente 1 owner.
