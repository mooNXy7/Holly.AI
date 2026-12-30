# Instalação do APK de teste

## Artefato

- Arquivo: `dist/Holly.Ai-5.4.11-test.apk`
- Package: `ai.holly.app.test` (instala ao lado do app de produção `ai.holly.app`, sem substituí-lo).
- Label: `Holly.Ai Test`
- versionName: `5.4.11-test` / versionCode: `21`
- Activity principal: `ai.holly.app.MainActivity`
- Provider de OTA: authority `ai.holly.app.test.ota`; OTA desligado nesse build (`ota_config.js` gerado pelo script com `manifestUrl: ''`, `autoCheck: false`).
- Assinatura: mesmo keystore de produção (`holly.keystore`, alias `holly`), V1+V2.
- Deep link: `hollyai://auth-callback` (intent-filter VIEW/BROWSABLE).

Regerar o APK a partir da branch:

```bash
cd ~/work/Holly.AI
bash scripts/build_test.sh
```

O script compila `app/assets`, `app/res`, `app/src`, injeta o `AndroidManifest.xml` de teste em `build/test_app`, gera `classes.dex` com `d8`, alinha com `zipalign` e assina com `apksigner`. A produção (`app/AndroidManifest.xml`, `docs/`, `ota/`) não é alterada.

## Instalação manual

Não há `adb` neste ambiente e o MCP Android não faz upload de arquivo; a instalação é manual.

1. Copie `dist/Holly.Ai-5.4.11-test.apk` para o aparelho (cabo, nuvem ou `adb install -r` de outra máquina).
2. No aparelho, permita “instalar apps desconhecidos” para o app de onde o arquivo será aberto.
3. Abra o APK e confirme a instalação. O ícone “Holly.Ai Test” aparece separado do “Holly.Ai”.
4. Opcional, via `adb` de outra máquina:
   ```bash
   adb install -r dist/Holly.Ai-5.4.11-test.apk
   ```
5. Para abrir o app direto: `adb shell am start -n ai.holly.app.test/ai.holly.app.MainActivity`.

## Verificação de metadados

Com `aapt`:

```bash
aapt dump badging dist/Holly.Ai-5.4.11-test.apk | head -5
```

Saída esperada: `package: name='ai.holly.app.test' versionCode='21' versionName='5.4.11-test'`, `application-label:'Holly.Ai Test'`, launchable activity `ai.holly.app.MainActivity`.

## Teste do deep link no aparelho

Com o app instalado, abrir o link (o Supabase envia o e-mail com o redirect configurado):

```bash
adb shell am start -a android.intent.action.VIEW -d "hollyai://auth-callback#access_token=...&refresh_token=...&expires_in=3600&type=recovery" ai.holly.app.test
```

O app deve abrir e mostrar o modal de nova senha. O link também pode ser colado no campo de recuperação do app.

## Desinstalação

Desinstalar “Holly.Ai Test” não afeta o app de produção nem os dados salvos nele. Contas criadas no teste ficam no Supabase; remova pelo painel/API administrativa se necessário.
