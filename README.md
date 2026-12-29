# Holly.Ai

Aplicativo Android de companhias de IA: personagens com personalidade, conversas com ações em *asteriscos*, voz em três idiomas, estúdio de arte, celular fictício do personagem e **atualizações OTA automáticas** — sem loja de aplicativos.

> **18+** — somente para adultos. Todo o conteúdo é ficcional e gerado por IA; os personagens são adultos.

---

## Download e links estáveis

Todos os links abaixo apontam **sempre para a última versão publicada**:

| O quê | URL |
|---|---|
| Site oficial (Cloudflare Pages) | https://holly-ai.pages.dev/ |
| Espelho (GitHub Pages) | https://moonxy7.github.io/Holly.AI/ |
| Download do APK | https://github.com/mooNXy7/Holly.AI/releases/latest/download/Holly.Ai-latest.apk |
| Manifesto OTA | https://github.com/mooNXy7/Holly.AI/releases/latest/download/update.json |
| Releases | https://github.com/mooNXy7/Holly.AI/releases |
| Código | https://github.com/mooNXy7/Holly.AI |

- Requisitos: Android 10+ (API 29), arm64/armv7 (APK universal), ~3,4 MB.
- O APK é assinado com a chave `holly` (fora do repositório) e verificado com `apksigner verify`.
- Instalação manual: baixe o `.apk`, permita "instalar de fontes desconhecidas" para o navegador e abra o arquivo.

---

## Estrutura do repositório

```
Holly.AI/
├── app/                         # código do aplicativo Android
│   ├── AndroidManifest.xml      # versão (versionCode/versionName) e permissões
│   ├── src/ai/holly/app/        # MainActivity.java (WebView + bridges) · OtaProvider.java
│   ├── assets/                  # WebView app (HTML/CSS/JS) + ota_config.js
│   └── res/                     # ícones e estilos
├── docs/                        # site oficial (GitHub Pages / Cloudflare Pages)
│   ├── index.html · style.css · app.js
│   ├── assets/                  # ícones do site
│   └── _headers                 # headers para Cloudflare Pages
├── ota/
│   ├── notes.json               # notas da próxima release (pt/en/es)
│   └── update.example.json      # schema do manifesto OTA
├── scripts/
│   ├── build.sh                 # compila, alinha e assina o APK → dist/
│   └── publish_release.py       # cria release no GitHub + assets + update.json
├── .github/workflows/release.yml # CI: tag v* → build → release + OTA
├── CHANGELOG.md
└── README.md
```

---

## Sistema OTA

### Como funciona

1. O app lê `manifestUrl` de `app/assets/ota_config.js`:
   ```
   https://github.com/mooNXy7/Holly.AI/releases/latest/download/update.json
   ```
2. Ao iniciar (`autoCheck: true`), compara `versionCode` do manifesto com o do APK instalado.
3. Se `manifest.versionCode > atual`, baixa o `apkUrl`, mostra progresso e valida **tamanho + SHA-256**.
4. Instala por cima da versão anterior via `OtaProvider` (`FileProvider` interno).
5. O caminho manual é **Eu → Atualizações** (também permite colar outra URL de manifesto).

O endpoint `releases/latest/download/update.json` é **estável**: o GitHub redireciona sempre para o asset `update.json` da release não-prerelease mais recente. O mesmo vale para `Holly.Ai-latest.apk`.

### Manifesto (`update.json`)

| campo | tipo | descrição |
|---|---|---|
| `versionCode` | int | inteiro crescente; é o que dispara a atualização |
| `versionName` | string | ex.: `5.4.1` |
| `apkUrl` | string | URL absoluta do APK versionado |
| `sha256` | hex 64 | hash do APK (obrigatório) |
| `size` | int | bytes do APK |
| `releasedAt` | ISO-8601 | data de publicação |
| `notes` | `{pt, en, es}` | notas exibidas no popup de atualização |

### Ciclo de uma release

1. Ajuste `versionCode`/`versionName` em `app/AndroidManifest.xml` e `sourceVersion*` em `app/assets/ota_config.js`.
2. Escreva as notas em `ota/notes.json`.
3. `bash scripts/build.sh` → `dist/Holly.Ai-<versão>.apk`.
4. `GH_TOKEN=... python3 scripts/publish_release.py` → cria `v<versão>` com os assets:
   - `Holly.Ai-<versão>.apk` (versionado, usado pelo OTA)
   - `Holly.Ai-latest.apk` (alias estável, usado pelo botão do site)
   - `update.json` (manifesto lido pelo app)
5. A próxima abertura do app (ou **Eu → Atualizações**) já enxerga a versão nova.

---

## Build local

Dependências: JDK 17, `android.jar` da API 34, `aapt` (v1), `d8`, `zipalign`, `apksigner` e Python 3.

```bash
bash scripts/build.sh
```

O script detecta automaticamente o toolchain em `~/tools` (ambiente deste aparelho) ou o Android SDK padrão (`ANDROID_HOME`, layout do GitHub Actions). Overrides disponíveis:

| variável | default |
|---|---|
| `HOLLY_JAVA_HOME` | `JAVA_HOME` / `~/tools/amazon-corretto-17…` |
| `HOLLY_ANDROID_JAR` | `~/tools/android-34/android.jar` ou `$ANDROID_HOME/platforms/android-34/android.jar` |
| `HOLLY_AAPT` / `HOLLY_D8` / `HOLLY_ZIPALIGN` / `HOLLY_APKSIGNER` | autodetectados |
| `HOLLY_KEYSTORE` | `./holly.keystore` |
| `HOLLY_KS_PASS` / `HOLLY_KEY_PASS` | `hollypass` |
| `HOLLY_KEY_ALIAS` | `holly` |

Saída: `dist/Holly.Ai-<versão>.apk` (ignorado pelo git).

---

## Publicar release

### Pela sua máquina

```bash
export GH_TOKEN=$(cat ~/.config/github_token)   # PAT com escopo repo
bash scripts/build.sh
python3 scripts/publish_release.py
```

O script imprime as URLs finais, o SHA-256 e é idempotente (reexecutar atualiza o release e troca os assets do mesmo nome).

### Pela CI (GitHub Actions)

Workflow `.github/workflows/release.yml` — dispara em `push` de tag `v*` ou manualmente (`workflow_dispatch`).

Cadastre os secrets em **Settings → Secrets and variables → Actions**:

| secret | valor |
|---|---|
| `HOLLY_KEYSTORE_B64` | `base64 -w0 holly.keystore` (chave de assinatura em base64) |
| `HOLLY_KS_PASS` | senha do keystore |
| `HOLLY_KEY_PASS` | senha da chave (pode ser igual à do keystore) |
| `HOLLY_KEY_ALIAS` | `holly` |

Depois:

```bash
git tag v5.4.2 && git push origin v5.4.2
```

O workflow compila, assina, publica o release e sobe os três assets.

---

## Site oficial

O site é estático e vive em `docs/`. A publicação principal é o **Cloudflare Pages** em **https://holly-ai.pages.dev/** (projeto `holly-ai`, conectado ao GitHub: Production branch `main`, Framework preset `None`, Build command vazio, Build output directory `docs`). O **GitHub Pages** em https://moonxy7.github.io/Holly.AI/ serve de espelho automático da mesma pasta `/docs`.

- Todo push em `main` redeploya os dois.
- `docs/_headers` é aplicado pelo Cloudflare Pages (CSP, `X-Frame-Options`, `Permissions-Policy`, `Referrer-Policy`, `nosniff`, cache imutável em `/assets/*`).
- Para domínio próprio: Cloudflare Dashboard → projeto `holly-ai` → *Custom domains* → adicionar o domínio.

O arquivo `docs/_headers` aplica CSP, `nosniff`, cache de assets e política de referrer no Cloudflare Pages (no GitHub Pages ele é ignorado sem efeito).

O site busca os dados da release atual ao vivo em `api.github.com` (versão, tamanho, notas, SHA-256 e histórico) e o botão de download aponta para o alias estável `Holly.Ai-latest.apk`. **O OTA não depende do domínio do site**: o manifesto fica no GitHub Releases, então trocar de host ou domínio não quebra a atualização dos apps instalados.

---

## Segurança

- `holly.keystore`, tokens e artefatos de build estão no `.gitignore` — nunca comite a chave de assinatura.
- O token do GitHub fica fora do repositório (`~/.config/github_token`, chmod 600) e a CI usa apenas os secrets do repositório.
- O manifesto OTA exige SHA-256 válido antes de instalar; o app recusa APK com hash ou tamanho divergentes.

## Licença

Proprietário — © 2026 mooNXy7. Todos os direitos reservados.
