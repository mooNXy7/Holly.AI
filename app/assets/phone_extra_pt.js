// YouTube watch history + Chrome recent pages for the bot phone (PT).
(function () {
  window.HOLLY_PHONE_EXTRA = window.HOLLY_PHONE_EXTRA || {};
  window.HOLLY_PHONE_EXTRA.pt = {
    ytDesc: 'Vídeo salvo na lista privada de {name}. {title} — com {channel}.',
    ytComments: ['Assisti até o final 😳', 'Faz isso comigo? kkk', 'maravilhosa 🔥', 'melhor vídeo do canal', 'salvei pra depois 😈'],
    ytFam: {
      partner: [
        ['Como fazer seu homem gozar mais', 'Dicas de Cama', '12:48', '1,8 mi', 'há 2 dias'],
        ['Receita de jantar romântico + sobremesa na cama', 'Cozinha do Amor', '09:21', '430 mil', 'há 1 semana']
      ],
      affair: [
        ['Como esconder conversas do marido no celular', 'Modo Sigilo', '07:14', '2,3 mi', 'há 3 dias'],
        ['Motéis com espelho: os 10 melhores', 'Roteiro Picante', '15:30', '890 mil', 'há 1 semana']
      ],
      fwb: [
        ['Como mandar nude sem parecer desesperada', 'Só Entre Amigas', '08:05', '1,1 mi', 'há 4 dias'],
        ['Sinais de que seu amigo quer transar com você', 'Verdade Nua', '10:42', '670 mil', 'há 2 dias']
      ],
      ex: [
        ['Como superar um ex (ou não)', 'Coração Safado', '14:20', '1,5 mi', 'há 5 dias'],
        ['Textão de madrugada: por que você ainda pensa nele?', 'Psicanálise da Putaria', '11:08', '510 mil', 'há 1 semana']
      ],
      work: [
        ['Como pedir aumento sem perder o emprego', 'Carreira Sem Filtro', '13:17', '980 mil', 'há 3 dias'],
        ['Sedução no escritório: guia prático', 'Hora Extra', '09:55', '740 mil', 'há 1 semana']
      ],
      creator: [
        ['Testando vibrador novo no OnlyFans', 'Loira Safada', '21:34', '3,2 mi', 'hoje'],
        ['Como gravar conteúdo +18 no celular sem perder qualidade', 'Creator +18', '16:27', '1,7 mi', 'há 2 dias']
      ],
      escort: [
        ['Noite com acompanhante de luxo: como funciona', 'Guia Da Noite', '18:02', '820 mil', 'há 4 dias'],
        ['Motel com espelho e hidromassagem', 'Roteiro de Luxo', '12:11', '450 mil', 'há 1 semana']
      ]
    },
    ytProf: {
      nurse: [['Plantão noturno no hospital: vlog', 'Enfermagem Real', '20:15', '1,2 mi', 'há 3 dias']],
      teacher: [['Como prender a atenção da turma', 'Aula Aberta', '11:40', '330 mil', 'há 1 semana']],
      massage: [['Massagem tântrica passo a passo', 'Mãos de Seda', '24:10', '1,6 mi', 'há 2 dias']],
      gym: [['Treino de glúteo em casa', 'Corpo Doce', '15:05', '2,1 mi', 'há 1 dia']],
      boss: [['Como se vestir para parecer chefe', 'Estilo Executivo', '09:12', '290 mil', 'há 5 dias']],
      office: [['POV: seu colega te pega na mesa', 'Escritório Picante', '18:44', '1,3 mi', 'há 2 dias']],
      creator: [['Rotina de modelo OnlyFans', 'Creator +18', '22:00', '2,8 mi', 'há 1 dia']],
      college: [['Festa universitária que deu errado', 'Campus Safado', '13:22', '960 mil', 'há 4 dias']],
      escort: [['Dicas de maquiagem para a noite', 'Make de Luxo', '10:30', '380 mil', 'há 1 semana']]
    },
    ytKink: {
      face: [['As melhores posições para gozar na cara', 'Cama Sem Rosto', '14:11', '2,4 mi', 'há 2 dias']],
      anal: [['Primeira vez no anal sem dor', 'Só Prazer', '17:50', '3,5 mi', 'há 3 dias']],
      shower: [['Sexo no chuveiro sem bater a cabeça', 'Banho Molhado', '08:12', '1,1 mi', 'há 4 dias']],
      car: [['Sexo no carro sem ser pego', 'Rota Proibida', '09:44', '2,0 mi', 'há 2 dias']],
      pool: [['Transando na piscina de madrugada', 'Verão Safado', '12:30', '1,4 mi', 'há 5 dias']],
      office: [['Gozando na mesa do escritório', 'Hora Extra', '16:40', '1,9 mi', 'há 3 dias']],
      gym: [['Sexo depois do treino', 'Suor e Tesão', '13:18', '1,5 mi', 'há 4 dias']],
      college: [['República feminina: suruba', 'Campus +18', '20:02', '2,7 mi', 'há 1 semana']],
      massage: [['Massagem com final feliz', 'Mãos de Seda', '19:36', '2,2 mi', 'há 2 dias']],
      nurse: [['Enfermeira safada no plantão', 'Plantão +18', '18:05', '1,8 mi', 'há 3 dias']],
      party: [['Depois da festa: sexo bêbado', 'Ressaca Doce', '15:22', '1,2 mi', 'há 4 dias']],
      neighbor: [['Peguei a vizinha pelada na janela', 'Prédio ao Lado', '10:55', '2,5 mi', 'há 2 dias']],
      creator: [['POV gozando na cara da criadora', 'Creator +18', '22:47', '3,8 mi', 'hoje']],
      milf: [['MILF experiente dá aula de sexo', 'Maduras Safadas', '21:20', '3,1 mi', 'há 3 dias']],
      four: [['De quatro: como fazer ela gozar', 'Cama Sem Filtro', '13:33', '2,9 mi', 'há 4 dias']]
    },
    ytTheme: {
      wife: [['Como apimentar o casamento depois dos 30', 'Casais +18', '16:12', '1,6 mi', 'há 3 dias']],
      vampire: [['Drácula: documentário proibido', 'Noites de Sangue', '25:40', '980 mil', 'há 1 semana']],
      mafia: [['Máfia italiana por dentro', 'Crimes Reais', '32:10', '1,8 mi', 'há 2 semanas']],
      fantasy: [['Os deuses do amor na mitologia', 'Mundo Fantástico', '14:50', '620 mil', 'há 1 semana']],
      gamer: [['Gameplay comentado + reação', 'PlayZone', '28:14', '2,3 mi', 'há 2 dias']],
      billionaire: [['Rotina de um bilionário excêntrico', 'Luxo Sem Limite', '12:08', '1,1 mi', 'há 4 dias']],
      toxic: [['Relacionamento tóxico: como perceber', 'Psicologia do Amor', '11:25', '1,9 mi', 'há 1 semana']]
    },
    ytGeneric: [
      ['POV: chego em casa com fome de você', 'Prato do Dia', '06:44', '1,4 mi', 'há 2 dias'],
      ['Música para transar: playlist 1h', 'Noite Quente', '58:10', '4,2 mi', 'há 1 semana'],
      ['Como gozar pela primeira vez', 'Educação +18', '09:16', '2,6 mi', 'há 3 dias'],
      ['Autofoto: luz, ângulo e pose sensual', 'Nudes & Luz', '07:52', '1,3 mi', 'há 2 dias'],
      ['Dicas para uma noite quente em casa', 'Casa +18', '11:04', '980 mil', 'há 4 dias'],
      ['ASMR: sussurros, respiração e gemidos', 'Voz Molhada', '33:20', '5,1 mi', 'há 1 semana']
    ],
    chromeFam: {
      partner: [
        ['como fazer ele gozar mais - Google', 'https://www.google.com/search?q=como+fazer+ele+gozar+mais', 'há 10 min', 'Perguntas e respostas sobre posições, oral e ritmo.'],
        ['Lingerie fina até 40% off - Shopee', 'https://shopee.com.br/lingerie', 'há 1 h', 'Coleção de lingeries, bodys e conjuntos rendados.'],
        ['Receita de jantar romântico - TudoGostoso', 'https://www.tudogostoso.com.br/jantar-romantico', 'ontem', 'Receitas fáceis para uma noite especial.']
      ],
      affair: [
        ['Motéis na minha região - Google', 'https://www.google.com/search?q=motel+perto+de+mim', 'há 5 min', 'Os melhores motéis com hidromassagem e espelho.'],
        ['como apagar histórico do Chrome - Google', 'https://www.google.com/search?q=como+apagar+historico+chrome', 'há 20 min', 'Passo a passo para limpar histórico, cache e cookies.'],
        ['Gmail - Caixa de entrada', 'https://mail.google.com/mail/u/0/', 'há 2 h', '3 mensagens não lidas · 12 arquivadas.']
      ],
      fwb: [
        ['Instagram', 'https://www.instagram.com/', 'há 15 min', 'Mensagens diretas · 2 novas.'],
        ['como mandar nude sem medo - Google', 'https://www.google.com/search?q=como+mandar+nude', 'há 1 h', 'Dicas sobre iluminação, ângulo e ousadia.'],
        ['Spotify', 'https://open.spotify.com/', 'ontem', 'Tocando: Sexy Playlist · 47 músicas.']
      ],
      ex: [
        ['instagram dele - Google', 'https://www.google.com/search?q=instagram+dele', 'há 30 min', 'Perfil · 312 publicações · Conta pública.'],
        ['será que ele ainda pensa em mim - Google', 'https://www.google.com/search?q=sera+que+ele+ainda+pensa+em+mim', 'ontem', 'Respostas de psicólogos e relatos anônimos.'],
        ['Tinder', 'https://tinder.com/', 'há 2 dias', '12 novas curtidas · 3 conversas.']
      ],
      work: [
        ['LinkedIn', 'https://www.linkedin.com/feed/', 'há 40 min', '3 convites de conexão · 2 mensagens de recrutador.'],
        ['Gmail', 'https://mail.google.com/', 'há 2 h', 'Projeto Q4 · reunião amanhã às 9h.'],
        ['Google Sheets', 'https://docs.google.com/spreadsheets/u/0/', 'ontem', 'Planilha de metas · Vendas outubro.']
      ],
      creator: [
        ['xVideos - Amador', 'https://www.xvideos.com/amateur', 'há 5 min', 'Os vídeos amadores mais vistos de hoje.'],
        ['OnlyFans - Minha página', 'https://onlyfans.com/my/statements', 'há 12 min', 'Ganhos do mês · 2.417 assinantes.'],
        ['Privacy - Minha conta', 'https://privacy.com.br/', 'há 30 min', 'Novo pacote de fotos agendado para 22h.']
      ],
      escort: [
        ['Motéis de luxo - Google', 'https://www.google.com/search?q=moteis+de+luxo', 'há 20 min', 'Suítes com hidromassagem, espelho e serviço de quarto.'],
        ['Booking.com - Hotéis', 'https://www.booking.com/', 'ontem', 'Quarto duplo · centro · reserva para hoje à noite.'],
        ['Telegram Web', 'https://web.telegram.org/', 'há 1 h', 'Mensagens · clientes VIP.']
      ]
    },
    chromeProf: {
      nurse: [['Escala de plantão - Hospital', 'https://hospital.local/escala', 'há 3 h', 'Seus turnos desta semana: noite, folga, noite.']],
      teacher: [['Planejamento de aulas - Google Drive', 'https://drive.google.com/', 'há 4 h', 'Plano de aula · turma do 3º ano.']],
      massage: [['Curso de massagem tântrica', 'https://cursosmassagem.com/tantrica', 'ontem', 'Aula 4: toque, respiração e clímax.']],
      gym: [['Treino de glúteo e perna - YouTube', 'https://www.youtube.com/results?search_query=treino+gluteo', 'há 2 h', 'Vídeos de 20 min em casa.']],
      boss: [['Estilo executivo feminino - Google', 'https://www.google.com/search?q=estilo+executivo+feminino', 'ontem', 'Blazers, saltos e acessórios de poder.']],
      office: [['Google Agenda', 'https://calendar.google.com/', 'há 1 h', 'Reunião 17h · sala 3 · depois livre.']],
      creator: [['OnlyFans - Insights', 'https://onlyfans.com/my/statements', 'há 10 min', 'Assinantes ativos: 1.204 · mensagens: 87.']],
      college: [['Portal do aluno - Faculdade', 'https://aluno.faculdade.edu.br/', 'ontem', 'Notas e faltas · prova na sexta.']],
      escort: [['Make de festa - passo a passo', 'https://www.youtube.com/make-de-festa', 'há 3 h', 'Maquiagem de olho dourado e batom vermelho.']]
    },
    chromeKink: {
      face: [['Como sentar na cara do parceiro - Google', 'https://www.google.com/search?q=sentar+na+cara', 'há 45 min', 'Técnicas, respiração e posições.']],
      anal: [['Como fazer anal sem dor - Google', 'https://www.google.com/search?q=anal+sem+dor', 'há 1 h', 'Lubrificante, preparação e ritmo.']],
      shower: [['Sexo no chuveiro dicas - Google', 'https://www.google.com/search?q=sexo+no+chuveiro', 'ontem', 'Segurança, apoio e água morna.']],
      car: [['Sexo no carro: locais seguros - Google', 'https://www.google.com/search?q=sexo+no+carro', 'ontem', 'Estacionamentos, vidro embaçado e espaço.']],
      pool: [['Sexo na piscina dicas - Google', 'https://www.google.com/search?q=sexo+na+piscina', 'há 2 dias', 'Cloro, lubrificante à base de água e discrição.']],
      office: [['Sedução no escritório - Google', 'https://www.google.com/search?q=seduzir+no+trabalho', 'há 2 h', 'Sinais, olhares e mensagens ousadas.']],
      gym: [['Sexo depois do treino - Google', 'https://www.google.com/search?q=sexo+depois+do+treino', 'ontem', 'Hormônios, disposição e recuperação.']],
      college: [['Festa universitária +18 - Google', 'https://www.google.com/search?q=festa+universitaria+18', 'há 3 dias', 'Festas, repúblicas e histórias.']],
      massage: [['Massagem erótica passo a passo - Google', 'https://www.google.com/search?q=massagem+erotica', 'há 2 h', 'Óleos, toque leve e final feliz.']],
      nurse: [['Fantasia de enfermeira - Shopee', 'https://shopee.com.br/fantasia-enfermeira', 'ontem', 'Jaleco curto, meia 7/8 e estetoscópio.']],
      party: [['Ressaca de festa dicas - Google', 'https://www.google.com/search?q=ressaca', 'ontem', 'Água, vitamina e descanso.']],
      neighbor: [['Cortina aberta: vizinha pelada - Google', 'https://www.google.com/search?q=vizinha+pelada', 'há 1 h', 'Relatos e fetiche de exibicionismo.']],
      creator: [['xVideos - Minhas estatísticas', 'https://www.xvideos.com/stats', 'há 20 min', 'Visualizações do mês: 1,4 mi.']],
      milf: [['Mulheres maduras safadas - Google', 'https://www.google.com/search?q=madura+safada', 'ontem', 'Conteúdo e relatos sobre mulheres experientes.']],
      four: [['Posição de quatro: guia - Google', 'https://www.google.com/search?q=posicao+de+quatro', 'há 1 h', 'Como encaixar, ritmo e estímulo.']]
    },
    chromeTheme: {
      wife: [['Casamento quente - Google', 'https://www.google.com/search?q=casamento+quente', 'há 3 h', 'Dicas para casais de longa data.']],
      vampire: [['Drácula: história e mitos - Wikipédia', 'https://pt.wikipedia.org/wiki/Dr%C3%A1cula', 'há 1 dia', 'Vlad III, o Empalador e o mito do vampiro.']],
      mafia: [['Máfia italiana - Wikipédia', 'https://pt.wikipedia.org/wiki/M%C3%A1fia_italiana', 'há 2 dias', 'Cosa Nostra, Camorra e Ndrangheta.']],
      fantasy: [['Deuses do amor - Wikipédia', 'https://pt.wikipedia.org/wiki/Afrodite', 'há 2 dias', 'Afrodite, Eros e rituais da Antiguidade.']],
      gamer: [['Twitch', 'https://www.twitch.tv/', 'há 1 h', 'Canais ao vivo · 3 amigos transmitindo.']],
      billionaire: [['Luxo que não parece luxo - Google', 'https://www.google.com/search?q=luxo+discreto', 'ontem', 'Iates, jatinhos e discrição.']],
      toxic: [['Relacionamento tóxico - Google', 'https://www.google.com/search?q=relacionamento+toxico', 'ontem', 'Sinais de manipulação e ciúmes.']]
    },
    chromeGeneric: [
      ['Google', 'https://www.google.com/', 'há 5 min', 'Pesquisa rápida.'],
      ['YouTube', 'https://www.youtube.com/', 'há 20 min', 'Vídeos recomendados para você.'],
      ['WhatsApp Web', 'https://web.whatsapp.com/', 'há 1 h', 'Conectado · mensagens sincronizadas.'],
      ['Netflix', 'https://www.netflix.com/', 'há 2 h', 'Continuar assistindo: série adulta.'],
      ['iFood - Entrega', 'https://www.ifood.com.br/', 'ontem', 'Pedido anterior: jantar para dois.'],
      ['ChatGPT', 'https://chatgpt.com/', 'ontem', 'Conversas recentes: ideias de provocação e fantasias.']
    ]
  };
})();
