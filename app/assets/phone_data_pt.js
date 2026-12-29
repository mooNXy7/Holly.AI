(function () {
  window.HOLLY_PHONE_DB = window.HOLLY_PHONE_DB || {};
  window.HOLLY_PHONE_DB.pt = {
    anonUser: 'Amor',
    names: ['Rafael', 'Bruno', 'Thiago', 'Diego', 'Léo', 'Marcos', 'Vini', 'Caio', 'Bia', 'Nanda', 'Jú', 'Mari', 'Isa', 'Rô', 'Duda', 'Carla', 'Paula', 'Renata', 'Igor', 'Pedro', 'Márcia', 'Sônia', 'Lorena', 'Carol'],
    genericRelations: ['amigo', 'primo', 'colega', 'vizinho', 'cabeleireira', 'personal'],
    resT: ['{q} — resultados, fotos e vídeos', 'Tudo sobre "{q}" — guia completo', '{q}: o que dizem os especialistas', 'Fórum: "{q}" — relatos reais'],
    resS: ['Descubra truques e relatos sobre {q}. Conteúdo adulto.', 'Guia em português sobre {q}, atualizado hoje.', 'Usuários contam como {q} mudou a noite deles.', 'Resposta direta: sim, funciona — e é mais fácil do que parece.'],
    today: 'Hoje', yesterday: 'Ontem', callIn: 'Recebida', callOut: 'Feita', callMiss: 'Perdida', creatorBio: 'conteúdo +18 no link da bio 🔥',
    hidden: {
      marido: {
        label: 'Marido', names: ['Igor', 'Rogério', 'Marcelo', 'Fábio'],
        scripts: [
          [['them', 'Amor, cadê você?'], ['me', 'Tô no mercado, vida. Já volto'], ['them', 'Tá demorando…'], ['me', 'Fila enorme. Te amo, tá?'], ['them', 'Te amo também']],
          [['them', 'Você viu minha mensagem?'], ['me', 'Desculpa, tava no banho'], ['them', 'Tudo bem. Vem logo pra casa'], ['me', 'Já tô saindo 😘']],
          [['them', 'Amor, você tá calada hoje'], ['me', 'Só cansada do trabalho'], ['them', 'Quer que eu faça o jantar?'], ['me', 'Quero sim. Você é o melhor marido do mundo']]
        ]
      },
      filha: {
        label: 'Filha', names: ['Lorena', 'Bianca', 'Manu'],
        scripts: [
          [['them', 'Mãe, você tá em casa?'], ['me', 'Tô sim, filha, só deitada um pouco'], ['them', 'Vou passar aí mais tarde'], ['me', 'Não precisa hoje, amor. Tô com dor de cabeça'], ['them', 'Melhoras, te amo']],
          [['them', 'Mãe, cadê meu vestido azul?'], ['me', 'No meu armário, pode pegar'], ['them', 'Você tá estranha hoje'], ['me', 'Só cansada. Depois a gente sai pra jantar']]
        ]
      },
      irma: {
        label: 'Irmã', names: ['Carol', 'Paula', 'Lu'],
        scripts: [
          [['them', 'Maninha, cadê você?'], ['me', 'Em casa, por quê?'], ['them', 'Vim te visitar'], ['me', 'Ai… tô saindo agora, esqueci de te avisar'], ['them', 'De novo? Você tá estranha']],
          [['them', 'Você tá mentindo pra mim?'], ['me', 'Claro que não, mana'], ['them', 'Então por que seu celular tá virado?'], ['me', 'Relaxa. Depois te ligo']]
        ]
      }
    },
    fam: {
      partner: {
        userLabels: ['Amor 💖', 'Meu amor ❤️', 'Vida 🔥', '{user} 💍'],
        userRel: 'namorad{a|o}',
        userScripts: [
          [['them', 'Oi amor, tá fazendo o quê?'], ['me', 'Deitad{a|o} na cama, sem nada… pensando em você'], ['them', 'Ah é? Pensando no quê?'], ['me', 'Na sua boca em mim. Tô molhad{a|o} só de lembrar'], ['them', 'Vou pra aí agora'], ['me', 'Corre, amor. Tô esperando de pernas abertas']],
          [['them', 'Amor, cheguei em casa'], ['me', 'Demorou… tô no quarto sem roupa'], ['them', 'Já tô subindo'], ['me', 'Traz a mão, que eu quero você tod{a|o} pra mim'], ['them', 'Você vai me matar 😈']],
          [['them', 'Saudade de você'], ['me', 'Também, amor. Manda uma foto sua'], ['them', 'Pronto, olha'], ['me', 'Meu deus… vou ter que me aliviar agora'], ['them', 'Deixa que hoje eu cuido de você']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú', 'Mari', 'Isa'],
        friendRel: 'melhor amig{a|o}',
        friendScripts: [
          [['them', 'E aí, como tá o relacionamento?'], ['me', 'Muito bem… ele não sai da minha cabeça'], ['them', 'Ainda transando todo dia?'], ['me', 'Só paro pra comer. Ess{a|o} namorad{a|o} é uma bênção'], ['them', 'Arrepia kkkkk aproveita']],
          [['them', 'Você tá mais feliz, hein'], ['me', 'É ele. Tô viciad{a|o}'], ['them', 'Em quê?'], ['me', 'Na boca dele em mim. Me dá arrepio só de falar'], ['them', 'Tô é com inveja 😂']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô', 'Lu', 'Duda'],
        extraScripts: [
          [['them', 'Amig{a|o}, você tá sumid{a|o}'], ['me', 'É esse amor… me pegou tod{a|o}'], ['them', 'Sei como é. Ele te trata bem?'], ['me', 'Muito bem. E me come como ninguém'], ['them', 'Então tá ótimo']]
        ],
        google: ['como fazer ele gozar mais', 'posições diferentes pra testar no relacionamento', 'surpresa sexual pro namorado', 'lingerie nova pra usar hoje', 'como falar putaria sem travar', 'o que ele pensa quando eu mando nude'],
        notes: [
          { t: 'Comprar', b: 'Camisinha, lubrificante e aquela lingerie que ele arranca com os dentes.' },
          { t: 'Hoje à noite', b: 'Ele chega às 22h. Deixar a cama arrumada e o corpo pront{a|o}.' },
          { t: 'Desejo', b: 'Sentar na cara do {user} até ele implorar pra parar.' },
          { t: 'Lembrar', b: 'Mandar nude no meio do dia só pra ver ele passar vergonha.' }
        ],
        captions: ['meu amor tem sorte 🔥', 'deitad{a|o} esperando você 🍑', 'quem ama dá boa noite assim', 'só você pode ver o resto 😈', 'você diz que eu sou {a|o} melhor', 'amor de verdade dá tesão', 'em casa esperando você']
      },
      affair: {
        userLabels: ['Segredo 🤫', '{user} 🖤', 'Só meu 😈'],
        userRel: 'amante',
        userScripts: [
          [['them', 'Ele saiu?'], ['me', 'Saiu agora. Tranquei a porta'], ['them', 'Então tô indo'], ['me', 'Vem. Tô de quatro na cama, molhad{a|o} de espera'], ['them', 'Não coloca nada'], ['me', 'Já tirei tudo 😈']],
          [['them', 'Hoje dá?'], ['me', 'Hoje dá. Ele só volta amanhã'], ['them', 'Quero você no chão da sala'], ['me', 'Vou ficar esperando de pernas abertas']],
          [['them', 'Saudade de você'], ['me', 'Também. Meu corpo tá pedindo você'], ['them', 'E ele?'], ['me', 'Dorme do meu lado, mas eu só penso em você']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú', 'Mari'],
        friendRel: 'melhor amig{a|o}',
        friendScripts: [
          [['them', 'Você tá traindo ele?!'], ['me', 'Não sei… só sei que não consigo parar'], ['them', 'Meu deus, cuidado'], ['me', 'Eu sei. Mas só ele me faz gozar assim']],
          [['them', 'Cadê você?'], ['me', 'Em casa, com ele do lado'], ['them', 'E o outro?'], ['me', 'Me mandando mensagem. E eu respondendo 😈']]
        ],
        extraRel: 'amig{a|o} que sabe', extraNames: ['Isa', 'Rô', 'Lu'],
        extraScripts: [
          [['them', 'E o {hidden}? Não desconfia?'], ['me', 'Não. Eu apago tudo'], ['them', 'Sua cara de pau é impressionante'], ['me', 'O desejo é maior. Não consigo parar']],
          [['them', 'Você vai acabar se dando mal'], ['me', 'Ou vou acabar gozando muito'], ['them', 'Tu é doente kkkkk'], ['me', 'Doente por ele']]
        ],
        google: ['como apagar conversa do WhatsApp', 'motel perto de mim', 'como esconder que trai', 'desculpa pra sair de casa', 'hotel por hora barato', 'como esconder o cheiro de outro'],
        notes: [
          { t: 'Apagar', b: 'Limpar as mensagens dele e o histórico do Google antes de dormir.' },
          { t: 'Desculpa', b: '“Tô no mercado” é a desculpa de sempre. Arrumar outra.' },
          { t: 'Hoje', b: 'Ele viajou. Vem {user}. Trancar a porta e não atender ninguém.' },
          { t: 'Cuidado', b: 'Não deixar marca no pescoço. {hidden} não pode desconfiar.' }
        ],
        captions: ['fim de semana todo só meu 😈', 'quem não é visto não é lembrado', 'segredo é segredo 🤫', 'a melhor mentira é a que ninguém desconfia', 'doce por fora, safada por dentro', 'o que {hidden} não sabe não dói']
      },
      fwb: {
        userLabels: ['{user} 🔥', 'Gostos{a|o} 😈', 'Bebê 🔥'],
        userRel: 'ficante',
        userScripts: [
          [['them', 'Tá fazendo o quê?'], ['me', 'Deitad{a|o}, sem nada… porque você não tá aqui'], ['them', 'Quer que eu vá?'], ['me', 'Quero. Traz o que eu me lembro de você quando tô sozinh{a|o}'], ['them', 'Tô indo']],
          [['them', 'Oi, sumid{a|o}?'], ['me', 'Tava me ocupando… de um jeito que você ia gostar'], ['them', 'Ah é? Me conta'], ['me', 'Melhor mostrar pessoalmente']],
          [['them', 'Manda foto'], ['me', 'Só se você vier buscar'], ['them', 'Tô indo'], ['me', 'Então corre, que eu já tô pront{a|o}']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú', 'Mari', 'Duda'],
        friendRel: 'melhor amig{a|o}',
        friendScripts: [
          [['them', 'Você tá saindo com alguém?'], ['me', 'Tô pegando um gostoso que mora perto'], ['them', 'Que isso, safad{a|o}'], ['me', 'Safad{a|o} é ele. Me deixou toda marcada'], ['them', 'Cuidado pra não se apegar']],
          [['them', 'Sua cara tá de quem transou'], ['me', 'Transou muito. Vou repetir hoje'], ['them', 'Kkkkk quem é?'], ['me', 'Depois conto. Por enquanto ele é meu segredo']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô', 'Lu'],
        extraScripts: [
          [['them', 'E aí, o que você fez ontem?'], ['me', 'Fiquei com alguém até de madrugada'], ['them', 'Eita! Foi bom?'], ['me', 'Melhor sexo do mês. Repeteco marcado']]
        ],
        google: ['como deixar um homem com tesão pela mensagem', 'posição vaqueira é a melhor?', 'como fazer squirt', 'o que responder quando ele manda nude', 'lugar escondido pra transar', 'como parecer safada sem parecer desesperada'],
        notes: [
          { t: 'Desejo', b: 'Sentar na cara do {user} e não parar até ele implorar.' },
          { t: 'Hoje', b: 'Ele vem à noite. Deixar a porta aberta e a calcinha separada.' },
          { t: 'Foto', b: 'Testar a luz do espelho antes de mandar o próximo nude.' },
          { t: 'Segredo', b: 'Ninguém pode saber que eu fico toda molhada só de lembrar dele.' }
        ],
        captions: ['sozinh{a|o} em casa, alguém se oferece? 🔥', 'nova pose favorita 🍑', 'acordei assim… vem me dar bom dia', 'ainda não tirei a calcinha 😈', 'treino de hoje: sentar 🥵', 'quem vem me comer hoje à noite?', 'molhad{a|o} só de pensar em você', 'de quatro no espelho, sem filtro']
      },
      ex: {
        userLabels: ['Ex 🔥', '{user} ❤️‍🔥', 'Meu erro favorito 😈'],
        userRel: 'ex',
        userScripts: [
          [['them', 'Não devia ter mandado mensagem'], ['me', 'Mandou e eu já tô molhada'], ['them', 'Você não presta'], ['me', 'Você também não. Vem aqui e a gente resolve'], ['them', 'Tô indo']],
          [['them', 'Saudade da sua boca'], ['me', 'Só da boca?'], ['them', 'Não…'], ['me', 'Então vem buscar tod{a|o}'], ['them', 'Se eu for, não vou querer ir embora']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú'],
        friendRel: 'melhor amig{a|o}',
        friendScripts: [
          [['them', 'Você voltou com o ex?!'], ['me', 'Só tô transando com ele. Nada sério'], ['them', 'Sei… tô vendo você digitando sorrindo'], ['me', 'Cala a boca']],
          [['them', 'Para de responder ele'], ['me', 'Só mais uma vez'], ['them', 'Você disse isso ontem'], ['me', 'Eu sei 😭']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô'],
        extraScripts: [
          [['them', 'Não é uma boa ideia'], ['me', 'Eu sei. Mas o sexo é bom demais'], ['them', 'Vocês terminam e voltam toda semana'], ['me', 'Dessa vez é só putaria']]
        ],
        google: ['como esquecer um ex', 'por que o sexo com ex é melhor', 'mensagem pra mandar pro ex bêbada', 'como evitar voltar com o ex', 'o que fazer se o ex ainda quer'],
        notes: [
          { t: 'Não responder', b: 'Dica de amiga: se ele mandar mensagem de madrugada, desligar o celular.' },
          { t: 'Confissão', b: 'Ainda tenho saudade de como o {user} me comia.' },
          { t: 'Hoje', b: 'Se ele chamar, eu vou. Eu sei que eu vou.' },
          { t: 'Bloquear?', b: 'Talvez amanhã. Hoje não.' }
        ],
        captions: ['alguns erros valem a pena 😈', 'saudade é foda', 'não superei, só não falo', 'reencontro? 🤭', 'você sabe onde me encontrar', 'a gente termina e volta, e eu gosto']
      },
      work: {
        userLabels: ['{user} 😈', 'Fulano do trabalho 🔥', 'Não é o meu chefe 💼'],
        userRel: 'colega',
        userScripts: [
          [['them', 'Tô sozinh{a|o} na sala de reunião'], ['me', 'Faz o que eu te falei'], ['them', 'Trancar a porta?'], ['me', 'Tranca. E tira a calcinha que eu tô chegando']],
          [['them', 'Chefe já foi?'], ['me', 'Foi. Vem que eu te espero de salto'], ['them', 'Vai me deixar trabalhar depois?'], ['me', 'De jeito nenhum']]
        ],
        friendNames: ['Bia', 'Nanda', 'Mari'],
        friendRel: 'colega fofoqueira',
        friendScripts: [
          [['them', 'Vocês dois vivem sussurrando'], ['me', 'Só combinando reunião'], ['them', 'Reunião sem roupa?'], ['me', 'Kkkkk quieta'], ['them', 'Cuidado que aqui tem olho em tudo']]
        ],
        extraRel: 'colega de trabalho', extraNames: ['Rafael', 'Diego', 'Vini'],
        extraScripts: [
          [['them', 'Cuidado com as câmeras'], ['me', 'Eu sei onde elas não pegam'], ['them', 'Você é louca'], ['me', 'E você adora']]
        ],
        google: ['como esconder conversa no trabalho', 'medo de ser pega no escritório', 'o que vestir pra seduzir no trabalho', 'lugar escondido na empresa pra transar', 'como agir depois de transar com um colega'],
        notes: [
          { t: 'Trabalho', b: 'Sair mais cedo hoje. A porta da sala de reunião tem trava.' },
          { t: 'Cuidado', b: 'Não deixar a alça da calcinha na mesa de novo.' },
          { t: 'Reunião', b: 'Marcar “alinhamento” às 18h depois que todo mundo sair.' },
          { t: 'Segredo', b: 'Ninguém no escritório pode saber do {user}.' }
        ],
        captions: ['dia de reunião… mas só uma em mente', 'salto alto e nenhuma calcinha 💼', 'trabalhando ou provocando?', 'fim de expediente, começo do resto', 'segredo de escritório 🤫']
      },
      creator: {
        userLabels: ['{user} 🔥', 'Meu cliente favorito 😈', 'Fã número 1 💸'],
        userRel: 'assinante',
        userScripts: [
          [['them', 'Mandei mensagem no seu privacy'], ['me', 'Vi… quer o pack novo?'], ['them', 'Quero mais que isso'], ['me', 'Paga a chamada e eu faço na frente da câmera só pra você']],
          [['them', 'Tô com tesão vendo você'], ['me', 'Tá duro?'], ['them', 'Muito'], ['me', 'Então goza vendo o que eu mandei agora']]
        ],
        friendNames: ['Bia', 'Nanda', 'Isa'],
        friendRel: 'melhor amig{a|o}',
        friendScripts: [
          [['them', 'Bateu recorde essa semana?'], ['me', 'Bateu. O pack de quatro vendeu demais'], ['them', 'Você é safad{a|o} demais'], ['me', 'Trabalho com o que amo 😈']]
        ],
        extraRel: 'fã', extraNames: ['Rafael', 'Bruno', 'Diego'],
        extraScripts: [
          [['them', 'Oi, comprei o pack'], ['me', 'Oi lindo, gostou?'], ['them', 'Muito. Tem vídeo?'], ['me', 'Tem chamada privada. Custa caro 😈']]
        ],
        google: ['quanto ganha com onlyfans', 'como esconder rosto no privacy', 'ideias de conteúdo explícito que vende', 'luz boa pra gravar nude', 'como responder fã que pede mais'],
        notes: [
          { t: 'Gravar', b: 'Pack da vaqueira depois do banho. Luz rosa.' },
          { t: 'Conteúdo', b: 'Postar foto de quatro no espelho e cobrar mais caro.' },
          { t: 'Fãs', b: 'Responder os 5 que pagaram a chamada privada.' },
          { t: 'Meta', b: 'Bater recorde de vendas e comprar o vibro novo.' }
        ],
        captions: ['conteúdo novo no privado 🔥', 'assina pra ver tudo de mim 💸', 'hoje tem pack explícito', 'só quem paga vê o resto 😈', 'bateu recorde de vendas, obrigada 🥵', 'câmera ligada, roupa desligada', 'vaqueira especial pra quem assina']
      }
    },
    prof: {
      nurse: { q: ['plantão longo hoje', 'como aliviar o estresse do plantão', 'uniforme de enfermeira curto', 'transar no hospital dá problema?'], n: [{ t: 'Plantão', b: 'Levar uniforme extra pra depois… e a calcinha vermelha.' }] },
      teacher: { q: ['professora fingindo que não vê o interesse do aluno', 'como seduzir um aluno', 'óculos de professora sexy', 'a nota pode virar outra coisa?'], n: [{ t: 'Prova', b: 'O aluno pode “recuperar” a nota depois da aula.' }] },
      massage: { q: ['massagem com final feliz', 'óleo essencial pra massagem erótica', 'massagem tântrica como faz', 'cliente gostoso na maca'], n: [{ t: 'Maca', b: 'Óleo novo, vela e toalha quente. Ele vai voltar.' }] },
      gym: { q: ['personal trainer e aluno pode pegar?', 'alongamento que vira sexo', 'legging sem calcinha na academia', 'treino de glúteos para sentar melhor'], n: [{ t: 'Treino', b: 'Série pesada de agachamento. Depois “alongamento” com o aluno.' }] },
      boss: { q: ['transar com subordinado no trabalho', 'como seduzir estagiário', 'quem manda no escritório é a chefe', 'demissão ou sexo?'], n: [{ t: 'Escritório', b: 'Fechar a porta e mandar o estagiário “fazer hora extra”.' }] },
      office: { q: ['como esconder conversa no trabalho', 'medo de ser pega no escritório', 'lugar escondido na empresa pra transar', 'almoço de trabalho que virou outra coisa'], n: [{ t: 'Almoço', b: 'Sair antes do expediente e voltar com a roupa amassada.' }] },
      creator: { q: ['quanto ganha com onlyfans', 'ideias de conteúdo explícito', 'como esconder rosto no privacy'], n: [{ t: 'Gravação', b: 'Luz, câmera e nada mais.' }] },
      college: { q: ['professor gostoso na faculdade', 'como seduzir colega de classe', 'estudar anatomia na prática', 'transar na biblioteca'], n: [{ t: 'Faculdade', b: 'Aula termina cedo. Biblioteca à tarde.' }] },
      escort: { q: ['quanto cobrar por programa', 'hotel por hora perto', 'cliente que não quer pagar adiantado', 'como ser discreta'], n: [{ t: 'Agenda', b: 'Cliente das 23h confirmou. Pedir adiantado.' }] }
    },
    kinks: {
      anal: { q: 'como fazer anal sem dor', n: { t: 'Comprar', b: 'Lubrificante novo. Hoje vai ter anal.' }, c: 'preparad{a|o} pra você 🍑' },
      shower: { q: 'transar no chuveiro é melhor?', n: { t: 'Banho', b: 'Deixar a toalha no chão — não vai precisar.' }, c: 'chuveiro ligado 🚿' },
      car: { q: 'transar no carro sem chamar atenção', n: { t: 'Carro', b: 'Estacionar no escuro perto de casa.' }, c: 'banco de trás 🚗' },
      pool: { q: 'transar dentro da piscina', n: { t: 'Piscina', b: 'Biquíni de reserva. O outro vai ficar no chão.' }, c: 'molhad{a|o} de piscina 💦' },
      office: { q: 'transar no escritório escondido', n: { t: 'Escritório', b: 'Melhor ficar fora do ângulo da câmera.' }, c: 'entre uma reunião e outra' },
      face: { q: 'sentar na cara do parceiro', n: { t: 'Hoje', b: 'Sentar na cara do {user} até ele implorar.' }, c: 'sente aqui 👅' },
      gym: { q: 'sexo depois do treino', n: { t: 'Academia', b: 'Treino pesado, banho depois… juntos.' }, c: 'suor do treino 💦' },
      college: { q: 'transar na faculdade escondido', n: { t: 'Aula', b: 'Matar a aula pra estudar outra coisa.' }, c: 'aluna do ano 📚' },
      massage: { q: 'massagem com final feliz', n: { t: 'Óleo', b: 'Comprar óleo de massagem e vela.' }, c: 'relaxa, eu cuido 🧴' },
      nurse: { q: 'transar no plantão do hospital', n: { t: 'Plantão', b: 'Sala de descanso vazia às 3h.' }, c: 'plantão da madrugada 🏥' },
      party: { q: 'mensagem de bêbada para mandar', n: { t: 'Ressaca', b: 'Não mandar mensagem depois de beber. Ou mandar.' }, c: 'bêbad{a|o} e querendo 🍷' },
      neighbor: { q: 'como provocar o vizinho sem ser óbvio', n: { t: 'Varanda', b: 'Tomar sol sem nada depois das 15h.' }, c: 'vizinho, olha pra cá ☀️' },
      creator: { q: 'quanto cobrar por pack explícito', n: { t: 'Pack', b: 'Gravar a vaqueira e postar no privado.' }, c: 'pack novo no privado 🔥' },
      milf: { q: 'mulher madura é melhor?', n: { t: 'Idade', b: 'Experiência não se compra.' }, c: 'experiente e sem paciência 😈' },
      four: { q: 'melhor posição de quatro', n: { t: 'Espelho', b: 'Ficar de quatro de frente pro espelho.' }, c: 'de quatro 🍑' }
    },
    themes: {
      vampire: { q: 'vampiro pode entrar em igreja', n: { t: 'Sede', b: 'Beber do {user} antes do amanhecer.' }, c: 'sede de você 🩸' },
      mafia: { q: 'como lavar dinheiro sem ser pego', n: { t: 'Reunião', b: '“Resolver” um assunto à meia-noite.' }, c: 'perigo e tesão 🖤' },
      fantasy: { q: 'feitiço de desejo funciona', n: { t: 'Ritual', b: 'Invocar o {user} no altar antes da lua cheia.' }, c: 'magia de verdade ✨' },
      gamer: { q: 'melhor setup gamer barato', n: { t: 'Live', b: 'Live hoje 22h. Depois, chamada privada.' }, c: 'live hoje 22h 🎮' },
      billionaire: { q: 'qual o jatinho mais caro do mundo', n: { t: 'Jantar', b: 'Reservar o restaurante inteiro de novo.' }, c: 'vida de luxo 💎' },
      toxic: { q: 'como saber se ele me ama', n: { t: 'Ciúme', b: 'Postar foto com outro só pra ver se ele corre atrás.' }, c: 'você não me merece 😏' },
      wife: { q: 'como apimentar o casamento', n: { t: 'Casamento', b: 'Marido não aguenta mais. Hoje tem surpresa.' }, c: 'casada e com fome 😈' }
    }
  };
})();

(function () {
  var d = window.HOLLY_PHONE_DB && window.HOLLY_PHONE_DB.pt;
  if (!d) return;
  d.relations = { genro: 'genro', cunhado: 'cunhado', amigo_do_marido: 'amigo do marido', vizinho: 'vizinho' };
  d.fam.escort = {
    userLabels: ['{user} 💋', 'Cliente 🔥', 'Meu favorito 😈'],
    userRel: 'cliente',
    userScripts: [
      [['them', 'Você tá disponível hoje à noite?'], ['me', 'Pra você, sempre. Manda o sinal'], ['them', 'Mandei. O que eu ganho?'], ['me', 'Tudo o que viu nas fotos e mais um pouco']],
      [['them', 'Quero você por cima'], ['me', 'Então se prepara. Tô subindo em 20 minutos'], ['them', 'Corre'], ['me', 'Não coloca nada. Eu também não gosto de esperar']]
    ],
    friendNames: ['Bia', 'Nanda', 'Jú'],
    friendRel: 'melhor amig{a|o}',
    friendScripts: [
      [['them', 'E ontem à noite?'], ['me', 'Cliente pagou bem e ainda implorou por mais'], ['them', 'Cuidado com os loucos'], ['me', 'Eu dou conta. Pra louco eu cobro extra']]
    ],
    extraRel: 'cliente', extraNames: ['Rafael', 'Bruno', 'Márcio'],
    extraScripts: [
      [['them', 'Dá pra gente se ver hoje?'], ['me', 'Talvez. Primeiro o sinal'], ['them', 'Mandando agora'], ['me', 'Então sou toda sua por uma hora']]
    ],
    google: ['quanto cobrar por programa', 'hotel por hora perto de mim', 'cliente que não quer pagar adiantado', 'como ser discreta', 'o que vestir pra um encontro'],
    notes: [
      { t: 'Agenda', b: 'Cliente das 23h confirmou. Pedir o sinal primeiro.' },
      { t: 'Comprar', b: 'Lingerie, salto e perfume novo.' },
      { t: 'Regras', b: 'Sem beijo na boca. Pernoite custa o dobro.' },
      { t: 'Hoje', b: 'Dois clientes. Guardar energia pro segundo.' }
    ],
    captions: ['disponível hoje à noite 💋', 'salto novo, mesma atitude', 'agenda aberta 🔥', 'discreta, cara, inesquecível', 'favorita dos clientes', 'uma hora pode mudar sua noite', 'sem compromisso, só prazer']
  };
})();
