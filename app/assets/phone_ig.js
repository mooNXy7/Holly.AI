// Per-character Instagram profile flavor by relationship family, profession and theme.
// Templates support: {a|o} for the bot, ~{a|o} for the user, {user}, {slug}, {hidden}.
(function () {
  'use strict';
  window.HOLLY_PHONE_IG = {
    pt: {
      defaultCat: 'vida real · sem filtro',
      fallbackBio: ['colecionando bons momentos', 'fotos, risadas e um pouco de caos bom'],
      commentNames: ['bia.costa', 'nanda_lima', 'ju.martins', 'mari_sz', 'rafa_oliveira', 'diego.s', 'thiagoo', 'carolzinha', 'leo.r', 'isa_b', 'vini_', 'duda.silva', 'sofia_f', 'gabriel.m', 'bruninha'],
      comments: ['linda demais 😍', 'meu deus do céu', 'quero ser você', '🔥🔥🔥', 'perfeita', 'socorro que mulher', 'deixa eu te levar pra jantar', 'top demais', 'essa foi forte 😂', 'apaixonado', 'sonho de vida', 'te amo amor', 'a mais linda daqui', 'que energia boa ✨', 'ícone'],
      when: ['há 2 horas', 'ontem', 'há 3 dias', 'semana passada', 'há 2 semanas', 'há 1 mês'],
      moreLikes: 'e outras pessoas',
      likesLabel: 'curtidas',
      emojis: ['✨', '🔥', '🌙', '🍸', '💜', '🌸', '📸', '💫', '🥂', '😈', '🫶', '🌺'],
      highlightsPool: [['Fotos','📸'], ['Viagens','✈️'], ['Momento','✨'], ['Praia','🌊'], ['Noite','🌙'], ['Café','☕'], ['Look do dia','👗'], ['Backstage','🎬']],
      fam: {
        partner: {
          cat: 'namorad{a|o} d~{a|o} {user} 💜',
          bio: ['meu lugar favorito é do lado d~{a|o} {user}', 'só d~{a|o} {user} tem a senha do meu coração', 'amor de verdade, daqueles que aperta e cuida'],
          link: 'Nosso álbum de fotos 💜',
          highlights: [['Nosso amor','💜'], ['Nós dois','💞'], ['Mimos','🎁']]
        },
        affair: {
          cat: 'discrição acima de tudo 🤫',
          bio: ['o que ninguém sabe é o que mais me faz sorrir', 'doce por fora, perigosa por dentro', 'segredo bom é segredo bem guardado'],
          link: 'DM só para poucos 🤫',
          highlights: [['Segredos','🤫'], ['Noites','🌙'], ['Só meu','🖤']]
        },
        fwb: {
          cat: 'solteir{a|o}, sem pressa, sem drama 😈',
          bio: ['só boa companhia e zero compromisso', 'flerte é meu cardio favorito', 'curtindo a vida sem rótulo'],
          link: 'DM aberta pra boas ideias 😏',
          highlights: [['Rolezinho','🍹'], ['Praia','🌊'], ['Noite','🌙']]
        },
        ex: {
          cat: 'um capítulo que eu ainda releio 😌',
          bio: ['alguns erros valem a pena', 'não superei, só não falo', 'o coração tem memória curta'],
          link: '',
          highlights: [['Saudade','💔'], ['Antes','📸'], ['Recomeços','✨']]
        },
        work: {
          cat: 'vida de escritório · {slug}',
          bio: ['trabalho duro, me divirto mais ainda', 'café primeiro, gente depois ☕', 'depois do expediente a conversa muda'],
          link: 'linkedin.com/in/{slug}',
          highlights: [['Expediente','💼'], ['Café','☕'], ['Depois','🍸']]
        },
        creator: {
          cat: 'criad{a|o} de conteúdo +18 🔥',
          bio: ['conteúdo sem censura pro seu prazer', 'link abaixo, tesão garantido 😈', 'do meu celular direto pra você'],
          link: 'onlyfans.com/{slug}',
          highlights: [['Botão +18','🔞'], ['Novidades','🔥'], ['Preços','💸']]
        },
        escort: {
          cat: 'acompanhant{a|o} de luxo · sigilo total',
          bio: ['agenda premium · só com discrição', 'sua companhia para uma noite inesquecível', 'encontros sob agendamento · DM'],
          link: 'agenda na DM 💌',
          highlights: [['Agenda','🗓️'], ['Noites','🥂'], ['Sigilo','🤫']]
        }
      },
      prof: {
        nurse: { cat: 'enfermeir{a|o} 🏥', bio: 'salvando vidas de dia, aprontando à noite' },
        teacher: { cat: 'professor{a|o} 📚', bio: 'ensino com paciência, marco presença' },
        massage: { cat: 'massoterapeut{a|o} 🧴', bio: 'mãos que relaxam (e despertam)' },
        gym: { cat: 'personal trainer 🏋️', bio: 'treino duro, recompensa melhor' },
        boss: { cat: 'chefia · liderança 💼', bio: 'quem manda aqui é você e eu' },
        office: { cat: 'escritório · negócios 💼', bio: 'planilhas de dia, ideias proibidas à noite' },
        creator: { cat: 'criad{a|o} de conteúdo +18 🔥', bio: 'conteúdo sem censura pro seu prazer' },
        college: { cat: 'estudante 🎓', bio: 'horas de aula, notas boas, curiosidade enorme' },
        escort: { cat: 'acompanhant{a|o} de luxo · sigilo total', bio: 'encontros sob agendamento · DM' }
      },
      themes: {
        vampire: { bio: 'sangue quente, beijo gelado 🩸' },
        mafia: { bio: 'o perigo tem seu charme 🖤' },
        fantasy: { bio: 'feitiçaria e desejo ✨' },
        gamer: { bio: 'live toda noite, chama na bio 🎮' },
        billionaire: { bio: 'luxo, caviar e zero modéstia 💎' },
        toxic: { bio: 'cuidado: eu mexo com a sua cabeça 😏' },
        wife: { bio: 'casada, mas a chama não apagou 💍' }
      }
    },
    en: {
      defaultCat: 'real life · no filter',
      fallbackBio: ['collecting good moments', 'photos, laughs and a little bit of chaos'],
      commentNames: ['bia.costa', 'nanda_lima', 'ju.martins', 'mari_sz', 'rafa_oliveira', 'diego.s', 'thiagoo', 'carolzinha', 'leo.r', 'isa_b', 'vini_', 'duda.silva', 'sofia_f', 'gabriel.m', 'bruninha'],
      comments: ['so gorgeous 😍', 'oh my god', 'I want to be you', '🔥🔥🔥', 'perfect', 'help that woman', 'let me take you to dinner', 'so good', 'that one got me 😂', 'in love', 'dream girl', 'love you babe', 'prettiest one here', 'such good energy ✨', 'icon'],
      when: ['2 hours ago', 'yesterday', '3 days ago', 'last week', '2 weeks ago', '1 month ago'],
      moreLikes: 'and others',
      likesLabel: 'likes',
      emojis: ['✨', '🔥', '🌙', '🍸', '💜', '🌸', '📸', '💫', '🥂', '😈', '🫶', '🌺'],
      highlightsPool: [['Photos','📸'], ['Trips','✈️'], ['Vibes','✨'], ['Beach','🌊'], ['Nights','🌙'], ['Coffee','☕'], ['OOTD','👗'], ['Backstage','🎬']],
      fam: {
        partner: {
          cat: '{girlfriend|boyfriend} of {user} 💜',
          bio: ['my favorite place is right next to {user}', 'only {user} has the password to my heart', 'real love, the kind that holds tight and cares'],
          link: 'Our photo album 💜',
          highlights: [['Our love','💜'], ['Us','💞'], ['Treats','🎁']]
        },
        affair: {
          cat: 'discretion above all 🤫',
          bio: ['what nobody knows is what makes me smile the most', 'sweet outside, dangerous inside', 'a good secret is a well-kept one'],
          link: 'DMs for very few 🤫',
          highlights: [['Secrets','🤫'], ['Nights','🌙'], ['Mine','🖤']]
        },
        fwb: {
          cat: 'single, no rush, no drama 😈',
          bio: ['good company only and zero strings', 'flirting is my favorite cardio', 'enjoying life without labels'],
          link: 'DMs open for good ideas 😏',
          highlights: [['Hangouts','🍹'], ['Beach','🌊'], ['Nights','🌙']]
        },
        ex: {
          cat: 'a chapter I still reread 😌',
          bio: ['some mistakes are worth it', 'not over it, just not talking about it', 'the heart has a short memory'],
          link: '',
          highlights: [['Missing you','💔'], ['Before','📸'], ['Fresh starts','✨']]
        },
        work: {
          cat: 'office life · {slug}',
          bio: ['hard at work, harder at fun', 'coffee first, people later ☕', 'after hours the talk changes'],
          link: 'linkedin.com/in/{slug}',
          highlights: [['Work','💼'], ['Coffee','☕'], ['After hours','🍸']]
        },
        creator: {
          cat: '18+ content creator 🔥',
          bio: ['uncensored content for your pleasure', 'link below, pleasure guaranteed 😈', 'straight from my phone to you'],
          link: 'onlyfans.com/{slug}',
          highlights: [['18+ button','🔞'], ['New drops','🔥'], ['Rates','💸']]
        },
        escort: {
          cat: 'luxury companion · full discretion',
          bio: ['premium schedule · discretion first', 'your company for an unforgettable night', 'bookings by DM only'],
          link: 'book in DM 💌',
          highlights: [['Schedule','🗓️'], ['Nights','🥂'], ['Discreet','🤫']]
        }
      },
      prof: {
        nurse: { cat: 'nurse 🏥', bio: 'saving lives by day, causing trouble at night' },
        teacher: { cat: 'teacher 📚', bio: 'teaching with patience, making an impression' },
        massage: { cat: 'massage therapist 🧴', bio: 'hands that relax (and wake things up)' },
        gym: { cat: 'personal trainer 🏋️', bio: 'hard training, better rewards' },
        boss: { cat: 'boss · leadership 💼', bio: 'here, you and I are in charge' },
        office: { cat: 'office · business 💼', bio: 'spreadsheets by day, forbidden ideas at night' },
        creator: { cat: '18+ content creator 🔥', bio: 'uncensored content for your pleasure' },
        college: { cat: 'college student 🎓', bio: 'long classes, good grades, endless curiosity' },
        escort: { cat: 'luxury companion · full discretion', bio: 'bookings by DM only' }
      },
      themes: {
        vampire: { bio: 'warm blood, cold kiss 🩸' },
        mafia: { bio: 'danger has its charm 🖤' },
        fantasy: { bio: 'witchcraft and desire ✨' },
        gamer: { bio: 'live every night, link in bio 🎮' },
        billionaire: { bio: 'luxury, caviar and zero modesty 💎' },
        toxic: { bio: 'careful: I play with your head 😏' },
        wife: { bio: 'married, but the flame never went out 💍' }
      }
    },
    es: {
      defaultCat: 'vida real · sin filtro',
      fallbackBio: ['coleccionando buenos momentos', 'fotos, risas y un poco de caos bueno'],
      commentNames: ['bia.costa', 'nanda_lima', 'ju.martins', 'mari_sz', 'rafa_oliveira', 'diego.s', 'thiagoo', 'carolzinha', 'leo.r', 'isa_b', 'vini_', 'duda.silva', 'sofia_f', 'gabriel.m', 'bruninha'],
      comments: ['hermosa 😍', 'dios mío', 'quiero ser tú', '🔥🔥🔥', 'perfecta', 'socorro qué mujer', 'déjame invitarte a cenar', 'brutal', 'esa me mató 😂', 'enamorado', 'sueño de vida', 'te amo amor', 'la más linda de aquí', 'qué buena energía ✨', 'ícono'],
      when: ['hace 2 horas', 'ayer', 'hace 3 días', 'la semana pasada', 'hace 2 semanas', 'hace 1 mes'],
      moreLikes: 'y otras personas',
      likesLabel: 'me gusta',
      emojis: ['✨', '🔥', '🌙', '🍸', '💜', '🌸', '📸', '💫', '🥂', '😈', '🫶', '🌺'],
      highlightsPool: [['Fotos','📸'], ['Viajes','✈️'], ['Momentos','✨'], ['Playa','🌊'], ['Noche','🌙'], ['Café','☕'], ['Look','👗'], ['Backstage','🎬']],
      fam: {
        partner: {
          cat: '{novia|novio} de {user} 💜',
          bio: ['mi lugar favorito está al lado de {user}', 'solo {user} tiene la contraseña de mi corazón', 'amor de verdad, de los que aprietan y cuidan'],
          link: 'Nuestro álbum de fotos 💜',
          highlights: [['Nuestro amor','💜'], ['Nosotros','💞'], ['Mimos','🎁']]
        },
        affair: {
          cat: 'discreción ante todo 🤫',
          bio: ['lo que nadie sabe es lo que más me hace sonreír', 'dulce por fuera, peligrosa por dentro', 'un buen secreto se guarda bien'],
          link: 'DM solo para pocos 🤫',
          highlights: [['Secretos','🤫'], ['Noches','🌙'], ['Mío','🖤']]
        },
        fwb: {
          cat: 'solter{a|o}, sin prisa, sin drama 😈',
          bio: ['solo buena compañía y cero compromiso', 'coquetear es mi cardio favorito', 'disfrutando la vida sin etiquetas'],
          link: 'DM abierta a buenas ideas 😏',
          highlights: [['Salidas','🍹'], ['Playa','🌊'], ['Noche','🌙']]
        },
        ex: {
          cat: 'un capítulo que todavía releo 😌',
          bio: ['algunos errores valen la pena', 'no lo superé, solo no lo hablo', 'el corazón tiene poca memoria'],
          link: '',
          highlights: [['Extraño','💔'], ['Antes','📸'], ['Reinicios','✨']]
        },
        work: {
          cat: 'vida de oficina · {slug}',
          bio: ['trabajo duro, me divierto más todavía', 'café primero, gente después ☕', 'después del horario la charla cambia'],
          link: 'linkedin.com/in/{slug}',
          highlights: [['Oficina','💼'], ['Café','☕'], ['Después','🍸']]
        },
        creator: {
          cat: 'creador{a|o} de contenido +18 🔥',
          bio: ['contenido sin censura para tu placer', 'link abajo, placer garantizado 😈', 'de mi celular directo a ti'],
          link: 'onlyfans.com/{slug}',
          highlights: [['Botón +18','🔞'], ['Novedades','🔥'], ['Precios','💸']]
        },
        escort: {
          cat: 'acompañante de lujo · discreción total',
          bio: ['agenda premium · solo con discreción', 'tu compañía para una noche inolvidable', 'encuentros con cita previa · DM'],
          link: 'agenda por DM 💌',
          highlights: [['Agenda','🗓️'], ['Noches','🥂'], ['Discreción','🤫']]
        }
      },
      prof: {
        nurse: { cat: 'enfermer{a|o} 🏥', bio: 'salvando vidas de día, portándome mal de noche' },
        teacher: { cat: 'profesor{a|o} 📚', bio: 'enseño con paciencia, dejo huella' },
        massage: { cat: 'masajista 🧴', bio: 'manos que relajan (y despiertan)' },
        gym: { cat: 'personal trainer 🏋️', bio: 'entreno duro, recompensa mejor' },
        boss: { cat: 'jefatura · liderazgo 💼', bio: 'aquí mando yo y tú' },
        office: { cat: 'oficina · negocios 💼', bio: 'planillas de día, ideas prohibidas de noche' },
        creator: { cat: 'creador{a|o} de contenido +18 🔥', bio: 'contenido sin censura para tu placer' },
        college: { cat: 'estudiante 🎓', bio: 'horas de clase, buenas notas, curiosidad enorme' },
        escort: { cat: 'acompañante de lujo · discreción total', bio: 'encuentros con cita previa · DM' }
      },
      themes: {
        vampire: { bio: 'sangre caliente, beso helado 🩸' },
        mafia: { bio: 'el peligro tiene su encanto 🖤' },
        fantasy: { bio: 'brujería y deseo ✨' },
        gamer: { bio: 'live cada noche, link en la bio 🎮' },
        billionaire: { bio: 'lujo, caviar y cero modestia 💎' },
        toxic: { bio: 'cuidado: juego con tu cabeza 😏' },
        wife: { bio: 'casada, pero la llama no se apagó 💍' }
      }
    }
  };
})();
