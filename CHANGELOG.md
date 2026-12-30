# Changelog — Holly.Ai

## v5.6.0 — 2026-12-30 (code 24)

- **Criar personagem em duas modalidades**: os botões de criar abrem a escolha entre **Personagem casual** e **Personagem +18**. A tela de criação mostra o seletor de modalidade (oculto na edição, com aviso de modalidade fixa) e ajusta título, subtítulo, botão e biblioteca de tags.
- **Tags separadas**: `TAG_LIB_CASUAL` (suaves: Namorada, Amiga, Romântico, Leal, Doce, Submisso etc.) e `TAG_LIB_ADULT` (Sexo, Anal, Oral, BDSM, OnlyFans, Nudes etc.), por pt/en/es.
- **Modo casual com censura de palavras**: filtro `EXPLICIT_TERMS` (pt/en/es, sem acento, com limites de palavra) valida nome, profissão, tagline, físico, sentimentos, momentos, cenário, persona, fala, saudação, tags e URL do avatar; tags adultas exclusivas são bloqueadas no casual. Toast indica campo e palavra.
- **Modo casual com censura de fotos**: avatar vindo de upload/galeria passa por heurística de pele (`skinRatioFromPixels`/`looksNudePixels`, bloqueia ≥52% de pele); geração usa `safePrompt` e `safeImgModel` (troca modelo NSFW por `AlbedoBase XL (SDXL)` no Horde ou `flux` no Pollinations), com `nsfw=false`/`censor_nsfw=true`. Prompts explícitos digitados no casual são bloqueados. Colar URL com termo explícito é bloqueado.
- **Modo +18 sem censura**: nenhum filtro de palavras, fotos ou prompts; `explicitPrompt` e `nsfw=true`/`censor_nsfw=false` como antes.
- **Chat por rating**: personagem casual usa prompt de sistema SFW (sem diretiva explícita, redireciona o assunto em vez de recusar), modal de modo só oferece "Casual", chips rápidos suaves, grade de poses explícitas escondida, geração de fotos (galeria do telefone, Instagram, pose) usa prompt SFW; +18 mantém tudo.
- **Persistência**: `rating: 'adult' | 'casual'` salvo em `holly_custom_v1`; `buildChars` preserva adulto e normaliza ausente para casual. Selo casual/+18 em Meus personagens e cards.
- **i18n**: novo `i18n_v64.js` pt/en/es e CSS do seletor/modal/selos.
- **Testes**: `tests/test_create_modes.js` em jsdom real com o app completo — 15/15 (filtro pt/en/es e falsos positivos, campos/tags/URL, heurística de pele, `safeImgModel`, seletor, tags por modo, bloqueios casual, criação casual e +18, persistência, edição travada, prompts de sistema e geração Pollinations/Horde). Relatório em `tests/reports/create_modes_report.json`.
- Validado antes no build de teste `5.6.0-test` (`ai.holly.app.test`, code 24). Build de produção: `Holly.Ai-5.6.0.apk`, code 24.

## v5.5.0 — 2026-12-30

- **Classificação dos 103 bots**: cada personagem recebeu `rating` (`casual` = 48, `adult` = 55). `more-mika-idol` ficou como Casual.
- **Início**: abre mostrando só bots casuais. Chips reorganizados: Todos, Namoradas, Dia a dia, Romance, Máfia, Vampiro, Fantasia, Meus e **+18** (só bots adultos). Categorias antigas "Safados"/"Nudes" saíram da barra.
- **Tag visível**: todo card mostra `Casual` ou `+18`; o perfil do personagem também exibe a faixa.
- **Fotos dos bots casuais**: as 5 imagens explícitas de bots casuais foram substituídas por retratos SFW (Polybuzz), mantendo 512×768 JPEG.
- **Aba "Eu"**: a antiga aba Ajustes virou Eu, com ícone de boneco no mesmo padrão da barra inferior. Perfil no topo, contas logo abaixo, "Seu perfil" (nome), e a área do usuário com **Minhas personas** e **Meus personagens**.
- **Configurações**: nova tela aberta pela engrenagem no canto superior direito da aba Eu. Reúne Idiomas, Voz dos personagens, Estúdio de imagens, Cérebro do chat, Atualizações, Dados e Sobre/Sair. Nada foi apagado nem duplicado.
- **Estúdio de imagens**: a aba Imaginar ficou só com a geração e a galeria.
- **Idiomas**: novas chaves pt/en/es para a navegação e telas reorganizadas.
- Build 5.5.0 / code 23.

## v5.4.12 — 2026-12-30

- Aba Imaginar: corrigida a caixa de seleção de “Tamanho” (e “Modelo”) que vazava para fora da tela e permitia arrastar a tela para o lado, criando uma borda. As colunas agora usam `minmax(0,1fr)` com `min-width:0`, os botões de seleção são limitados à largura da coluna com ellipsis, e as telas bloqueiam rolagem horizontal com padding lateral respeitando a área segura.
- Build 5.4.12 / code 22.

## v5.4.11 — 2026-12-30

Conta na nuvem (Supabase Auth + Postgres + sincronização entre aparelhos). Build 5.4.11 / code 21. A versão de teste `5.4.11-test` (`ai.holly.app.test`) foi validada em paralelo antes de subir para a produção.

- **Conta real**: cadastro com nome/e-mail/senha (mínimo 6, e-mail duplicado tratado), login, sessão persistente em `holly_auth_v1` com refresh automático e mutex para chamadas concorrentes, tratamento de sessão expirada mantendo os dados locais, logout preservando conversas/personas/arquivos locais, perfil (nome, e-mail, avatar, data de criação, UUID) e troca de senha.
- **Recuperação de senha**: `POST /auth/v1/recover` com redirect `hollyai://auth-callback`; o app recebe o deep link (inclusive com o app já aberto), adota a sessão de recuperação e abre o modal de nova senha; link colado também funciona; erros de link expirado são traduzidos.
- **Nuvem e RLS**: tabelas `user_settings`, `user_personas`, `custom_characters`, `chat_sessions`, `chat_messages`, `character_likes`, `account_migrations`, todas com RLS `auth.uid() = user_id` e policies separadas de select/insert/update/delete; `profiles` ganha `avatar` com update restrito a `display_name`/`avatar`. `my_role()` lê apenas `app_metadata`; trigger `enforce_single_owner_trg` garante um único Owner (`monteirodelima077@gmail.com`) e bloqueia promoção por signup/cliente.
- **Sincronização**: push incremental por fingerprint, pull paginado por `updated_at`, tombstones via `deleted_at`, conflitos por LWW, mutex/debounce/polling, indicador de estado, modo offline com retry. Segredos e chaves de API (`accounts`, `accountEmail`, `customKey`, `hordeApiKey`, hashes) nunca são enviados; avatar vai pelo perfil; músicas do celular sincronizam em `user_settings.data.songs` com limites.
- **Migração dos dados locais**: detecção de `holly_settings_v1`, `holly_sessions_v1`, `holly_custom_v1`, `holly_likes_v1`, `holly_songs_v1`/`holly_chats_v1`; confirmação do usuário (“Importar”/“Agora não” persistido); importação com IDs estáveis, verificação de leitura na nuvem antes de concluir, retentativa idempotente e preservação dos dados locais até a verificação.
- **Android**: intent-filter `hollyai://auth-callback` com `onNewIntent`, ponte `HollyNative.consumeAuthLink`, authority dinâmica do `OtaProvider`.
- **Testes executados**: 56/56 Supabase ao vivo (schema/RLS/ataques cross-user/Owner/guardas), 11/11 sincronização/migração em 4 aparelhos simulados, 15/15 cliente de conta, harness Horde OK. Relatórios em `tests/reports/`.
- **Build de produção**: `scripts/build.sh` gera `dist/Holly.Ai-5.4.11.apk` (package `ai.holly.app`, code 21, OTA ligado). O build de teste continua disponível por `scripts/build_test.sh` (`dist/Holly.Ai-5.4.11-test.apk`, package `ai.holly.app.test`).
- Documentação em `account-docs/` (banco, auth, sync/migração, testes, instalação do APK, configuração manual).

## v5.4.10 — 2026-12-29

- Polimento: removida a barra azul de seleção de texto do navegador (mantida apenas nos campos de digitação) e o menu de contexto fora dos campos.
- Seletores com a identidade do app: todos os `<select>` visíveis viram um botão estilizado que abre uma folha de opções em gradiente (criar personagem, persona, estúdio de imagens, chat de imagem, ajustes de provedor/modelo).
- Geração de imagens: botão “Segundo plano” no status; a geração continua enquanto você usa o app, um chip discreto no canto mostra o andamento e um pop-up pequeno avisa quando a imagem fica pronta (toque para abrir no Estúdio).
- Nova animação de carregamento com o coração da marca (gradiente rosa/roxo) no status de geração, no chip de segundo plano e na troca de abas.
- Build 5.4.10 / code 20.

## v5.4.9 — 2026-12-29

- Tela cheia: revertida a mudança imersiva da 5.4.8. O app volta ao layout da 5.4.7 (barras de sistema visíveis, sem elementos soltos).
- Estúdio de imagens / AI Horde: mantida a correção do erro "A imagem gerada veio vazia" — `r2:false` com imagem em base64 na resposta de status, suporte a link/base64/data URL, retry do status com 429/5xx e espera crescente, novas tentativas quando `generations` ainda vem vazio.
- Build 5.4.9 / code 19.

## v5.4.8 — 2026-12-29

- Estúdio de imagens / AI Horde: corrigido o erro "A imagem gerada veio vazia" depois que o worker terminava a renderização. O pedido passa a levar a imagem em base64 na própria resposta de status (r2 desligado) e o app aceita link http(s), data URL ou base64 cru; a consulta de status tem novas tentativas em 429/5xx e quando a lista de imagens ainda vem vazia.
- Tela cheia imersiva em todo o app: barra de status e barra de navegação escondidas (arrastar da borda mostra por instantes), layout até o entalhe/borda do aparelho com recuo do recorte da câmera e da barra de gestos aplicado por CSS (`--inset-t` / `--inset-b` via `window.hollyInsets`).
- Build 5.4.8 / code 18.

## v5.4.7 — 2026-12-29

- Estúdio de imagens / AI Horde: fim do corte de 5 minutos na fila. O app acompanha a posição, mostra a previsão em minutos e espera o tempo que precisar (até 1 hora), com intervalo de consulta adaptativo e mensagem quando um worker pega o pedido.
- AI Horde: ao cancelar, dar erro ou desistir, o pedido é cancelado no servidor (DELETE) em vez de ficar ocupando a fila anônima.
- AI Horde: campo opcional de chave da API em Eu → Estúdio de imagens e em Eu → Cérebro do chat (conta grátis em aihorde.net/register) — sai da fila anônima e da cota compartilhada; usada também no texto e na descrição de fotos.
- AI Horde: retentativa automática quando o Horde devolve 429 no envio, tratamento de pedido expirado (404), `is_possible=false` e motivo de falha (`fault_reason`), além de 3 tentativas no download da imagem.
- Novos modelos do Horde no seletor: Juggernaut XL, AbsoluteReality, Deliberate, Project Unreal Engine 5, AlbedoBase XL 3.1, Hentai Diffusion, RealBiter, Abyss Orange Mix e outros; rótulos corrigidos.
- Pollinations mantido como estava (1 imagem a cada 45 s, espera e retenta sozinho).

## v5.4.6 — 2026-12-29

- Chat: mensagens agora mostram a foto do bot (esquerda) e a foto do usuário (direita) ao lado de cada balão.
- Chat: ícone de voz em cada mensagem do personagem lê o texto em voz alta; botão de regenerar a última resposta fica no balão (saiu do menu ⋯).
- Home: chips de categorias voltam a rolar na horizontal em uma única linha.
- Privacidade: removidos o campo de endereço do update.json e qualquer menção/botão do GitHub no app e no site; OTA consome o manifesto oficial em `holly-ai.pages.dev/update.json`.
- Site: dados de release e histórico passam a vir de `update.json` e `history.json` locais (sem API do GitHub).

## v5.4.5 — 2026-12-29

- 26 novos bots com temas cotidianos em `seed_life.js`: Natal com sua namorada, conhecendo os pais dela, mudança para o primeiro apartamento, dia de chuva, praia, acampamento, aniversário surpresa, réveillon, cozinhando juntos, aeroporto, picnic, além de barista, livraria, florista, padaria, roommate, corrida, estudos, cachorro, feira, churrasco e mais.
- Categorias novas na tela inicial: **Namoradas** e **Cotidiano**, com `Safados` e `Nudes` separados; suporte a múltiplas categorias por bot (`cats`), mais de 100 personagens no total.
- Textos limpos: removidas menções de que o app ou o conteúdo são gerados por IA (tela de idade, boas-vindas, Eu → Sobre, site e mensagens de erro/legenda).
- Site atualizado: nova seção de destaques, mais de 100 companheiros e categorias; versão 5.4.5 / code 15.

## v5.4.4 — 2026-12-29

- Personas do usuário: em **Imaginar**, crie e edite personas com foto, idade, gênero, relação, aparência física, personalidade e memórias. A persona define como os bots veem você.
- Menu do chat (⋯) ganhou a opção **Persona**: escolha uma persona para a conversa atual, siga a padrão ou use "Sem persona"; a estrela define a persona padrão para todas as conversas.
- Prompt do sistema agora inclui o bloco da persona (nome, aparência, jeito, memórias) e saudações usam o nome da persona.
- Nova tela de boas-vindas no primeiro login, no estilo visual do app: criar conta (nome, e-mail, senha) ou entrar, com dados salvos localmente; quem já usava o app não passa por ela.
- Persona padrão automática na primeira persona criada; remover a persona limpa as referências nas conversas.

## v5.4.3 — 2026-12-29

- Aviso de atualização automática reforçado: o popup aparece em toda abertura do app e ao voltar de segundo plano (antes só checava no boot).
- Verificação re-tenta sozinha em caso de falha de rede e o "Depois" não é mais guardado entre aberturas (só vale para a sessão).
- Eu → Atualizações mostra a hora e o resultado da última verificação.
- Atualização do app pelo popup agora entrega esta correção; a partir dela todo update futuro aparece sozinho ao abrir.

## v5.4.2 — 2026-12-29

- Criação de personagens movida para a aba **Imaginar**: crie, edite e veja seus bots ali (saiu de Ajustes).
- Compositor ganhou o botão de **Poses e respostas**: abre uma folha organizada com poses ilustradas (ícones próprios) e sugestões de resposta que enviam no toque.
- Toque no nome do bot repaginado: **Celular**, **Conversar** e o novo **Perfil do Personagem** (foto, idade, relação, profissão, tags e história).
- Menu de três pontinhos do chat reconstruído com ícones artesanais e seções (Conversa / Voz e resposta / Cuidado). Criação de música saiu do menu e vive só no celular do bot.
- Popup de atualização OTA com identidade visual do app, versão atual → nova, lista do que mudou, barra de progresso com bytes e instalação automática.

## v5.4.1 — 2026-12-29

- Sistema de atualização OTA automático ativado: o app agora consulta o manifesto oficial, baixa a nova versão com verificação SHA-256 e instala por cima da anterior.
- Estreia do site oficial com download sempre apontando para a última versão, histórico de releases e notas de atualização.
- Repositório público com código do app, scripts de build/publicação e workflow de release.

## v5.4.0 — 2026-12-23

- Criação de personagens muito mais rica (idade, gênero, profissão, características físicas, sentimentos, momentos juntos, cenário, estilo de fala, relação, universo e voz, além de biblioteca de tags).
- Edição completa de qualquer personagem criado por você.
- Aplicativo de Localização no celular do bot, mostrando onde ele esteve e com quem.
- Aplicativo de Música com as favoritas de cada bot e a opção de o bot compor uma música original sobre vocês dois a partir do histórico da conversa.
- Compreensão de ações escritas entre `*asteriscos*` com reação em cena.
- Botão `>>>` no compositor para o bot continuar a conversa sozinho.

## v5.3.0 — 2026-12-23

- Versão anterior publicada apenas como APK assinado (em `dist/` local).

## v5.2.0 — 2026-12-23

- Versão anterior publicada apenas como APK assinado (em `dist/` local).

## v5.1.0 — 2026-12-23

- Versão anterior publicada apenas como APK assinado (em `dist/` local).
