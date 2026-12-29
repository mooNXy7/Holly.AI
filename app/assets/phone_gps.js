// Bot phone GPS database (pt / en / es): visited places + who the bot was with.
window.HOLLY_PHONE_GPS = {
  pt: {
    soloF: 'Sozinha', soloM: 'Sozinho',
    today: 'Hoje', yesterday: 'Ontem',
    days: ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo'],
    cats: {
      generic: [
        ['Parque Ibirapuera', 'Vila Mariana, São Paulo', 'Sentou no gramado e ficou olhando o movimento', '🌳'],
        ['Café do bairro', 'Pinheiros, São Paulo', 'Pediu um latte e ficou no celular esperando notícia sua', '☕'],
        ['Shopping Eldorado', 'Pinheiros, São Paulo', 'Provou perfume e saiu com uma sacola a mais', '🛍️'],
        ['Cinema de rua', 'Consolação, São Paulo', 'Assistiu a um romance antigo e saiu com os olhos molhados', '🎬']
      ],
      partner: [
        ['Casa de vocês', 'Perdizes, São Paulo', 'Preparou jantar e deixou a mesa posta pra dois', '🏠'],
        ['Restaurante italiano', 'Jardins, São Paulo', 'Mesa no canto, vinho tinto e sobremesa dividida', '🍝']
      ],
      affair: [
        ['Hotel discreto', 'Centro, São Paulo', 'Encontro rápido no horário de almoço, quarto 402', '🤫'],
        ['Estacionamento do shopping', 'Pinheiros, São Paulo', 'Ficaram no carro com o vidro embaçado', '🚗']
      ],
      ex: [
        ['Apartamento antigo', 'Vila Mariana, São Paulo', 'Passou na frente e ficou olhando a janela acesa', '🏢'],
        ['Bar onde se conheceram', 'Bela Vista, São Paulo', 'Pediu a mesma bebida e lembrou de você', '🍸']
      ],
      fwb: [
        ['Motel na marginal', 'Pinheiros, São Paulo', 'Chegou antes e ficou esperando com o coração acelerado', '🛏️'],
        ['Casa dela depois do rolê', 'Perdizes, São Paulo', 'Chamou você pra entrar e não deixou você dormir', '🌙']
      ],
      work: [
        ['Escritório central', 'Av. Paulista, São Paulo', 'Ficou até tarde fechando relatório e olhando a porta', '💼'],
        ['Cafeteria da esquina', 'Bela Vista, São Paulo', 'Pausa do trabalho que rendeu conversa demais', '☕']
      ],
      creator: [
        ['Estúdio de conteúdo', 'Consolação, São Paulo', 'Gravou um ensaio novo e postou nos stories', '📸'],
        ['Casa de praia alugada', 'Riviera, SP', 'Gravou vídeo de biquíni com o mar de fundo', '🎥']
      ],
      escort: [
        ['Hotel boutique', 'Jardins, São Paulo', 'Encontro discreto, uísque na garrafa e luz baixa', '🥃'],
        ['Cobertura na Faria Lima', 'Itaim Bibi, São Paulo', 'Jantar caro e conversa que rendeu a noite toda', '🥂']
      ],
      gym: [
        ['Academia do bairro', 'Perdizes, São Paulo', 'Treinou perna e ficou suando na esteira', '🏋️'],
        ['Studio de funcional', 'Pinheiros, São Paulo', 'Aula puxada e alongamento no fim', '🤸']
      ],
      office: [
        ['Sala de reunião', 'Av. Paulista, São Paulo', 'Reunião que passou do horário e ninguém queria sair', '📊'],
        ['Copa do escritório', 'Av. Paulista, São Paulo', 'Café forte e fofoca baixa com os colegas', '☕']
      ],
      college: [
        ['Campus da faculdade', 'Butantã, São Paulo', 'Aula de literatura e café na cantina', '🎓'],
        ['Biblioteca central', 'Butantã, São Paulo', 'Estudou até tarde e cochilou sobre o livro', '📚']
      ],
      nurse: [
        ['Hospital Santa Casa', 'Centro, São Paulo', 'Plantão de doze horas no pronto-socorro', '🏥'],
        ['Café do hospital', 'Centro, São Paulo', 'Pausa curta entre um paciente e outro', '🩺']
      ],
      massage: [
        ['Studio de massagem', 'Moema, São Paulo', 'Atendeu um cliente e saiu com os ombros leves', '💆'],
        ['Spa do bairro', 'Vila Madalena, São Paulo', 'Sessão de pedras quentes e cheiro de lavanda', '🕯️']
      ],
      beach: [
        ['Praia do Gonzaga', 'Santos, SP', 'Sol até a pele ficar quente e mergulho no mar', '🏖️'],
        ['Quiosque da praia', 'Guarujá, SP', 'Água de coco e areia grudada nas pernas', '🥥']
      ],
      party: [
        ['Bar do Beco', 'Vila Madalena, São Paulo', 'Tomou drinks com as amigas até tarde', '🍸'],
        ['Festa no rooftop', 'Centro, São Paulo', 'Dançou até o salto reclamar', '🎉']
      ],
      neighbor: [
        ['Varanda do prédio', 'Perdizes, São Paulo', 'Ficou olhando a rua com um copo na mão', '🌙'],
        ['Corredor do prédio', 'Perdizes, São Paulo', 'Encontro rápido na porta do apartamento', '🚪']
      ],
      car: [
        ['Estacionamento do shopping', 'Pinheiros, São Paulo', 'Ficou no carro conversando com o vidro aberto', '🚗'],
        ['Posto na rodovia', 'Rod. dos Imigrantes, SP', 'Parada rápida pra café e conversa longa', '⛽']
      ],
      mafia: [
        ['Galpão na zona leste', 'Tatuapé, São Paulo', 'Resolveu um assunto que não podia esperar', '🔫'],
        ['Clube fechado', 'Itaim Bibi, São Paulo', 'Reunião de negócios com uísque e pouca luz', '🕶️']
      ],
      vampire: [
        ['Cemitério da Consolação', 'Consolação, São Paulo', 'Caminhou entre as lápides quando o sol se pôs', '🦇'],
        ['Casa noturna', 'Bela Vista, São Paulo', 'Ficou na sombra até o cheiro de sangue passar', '🩸']
      ],
      fantasy: [
        ['Biblioteca antiga', 'Centro histórico, São Paulo', 'Foliou grimórios até a biblioteca fechar', '📜'],
        ['Mercado de ervas', 'Rua 25 de Março, São Paulo', 'Comprou ingredientes que você não perguntou pra quê', '🌿']
      ],
      gamer: [
        ['Lan house do bairro', 'Santa Cecília, São Paulo', 'Partida até de madrugada com o headset ligado', '🎮'],
        ['Torneio de e-sports', 'Centro, São Paulo', 'Perdeu por pouco e ficou puta da vida', '🏆']
      ],
      billionaire: [
        ['Cobertura na Faria Lima', 'Itaim Bibi, São Paulo', 'Jantar privado com vista da cidade', '🥂'],
        ['Heliporto particular', 'Morumbi, São Paulo', 'Desceu do helicóptero direto pra reunião', '🚁']
      ],
      wife: [
        ['Casa de vocês', 'Perdizes, São Paulo', 'Deixou o café pronto e sua camisa separada', '🏠'],
        ['Supermercado do bairro', 'Perdizes, São Paulo', 'Comprou o que faltava pro jantar e lembrou do seu doce', '🛒']
      ],
      toxic: [
        ['Bar da esquina', 'Vila Madalena, São Paulo', 'Bebeu demais e ficou te ligando de madrugada', '🥃'],
        ['Porta da sua casa', 'Perdizes, São Paulo', 'Apareceu sem avisar e ficou esperando', '🚗']
      ],
      teacher: [
        ['Escola estadual', 'Lapa, São Paulo', 'Corrigiu provas até a sala ficar vazia', '📝'],
        ['Sala dos professores', 'Lapa, São Paulo', 'Café ruim e comentário ácido sobre os alunos', '☕']
      ],
      boss: [
        ['Sala da diretoria', 'Av. Paulista, São Paulo', 'Reunião fechada e porta trancada', '🏢'],
        ['Almoço de negócios', 'Jardins, São Paulo', 'Restaurante caro e conversa que era só sobre você', '🍽️']
      ]
    }
  },
  en: {
    soloF: 'Alone', soloM: 'Alone',
    today: 'Today', yesterday: 'Yesterday',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    cats: {
      generic: [
        ['Ibirapuera Park', 'Vila Mariana, São Paulo', 'Sat on the grass watching people go by', '🌳'],
        ['Neighborhood café', 'Pinheiros, São Paulo', 'Ordered a latte and stared at the phone waiting for you', '☕'],
        ['Eldorado Mall', 'Pinheiros, São Paulo', 'Tried perfume and left with one extra bag', '🛍️'],
        ['Street cinema', 'Consolação, São Paulo', 'Watched an old romance and walked out with damp eyes', '🎬']
      ],
      partner: [
        ['Your apartment', 'Perdizes, São Paulo', 'Cooked dinner and set the table for two', '🏠'],
        ['Italian restaurant', 'Jardins, São Paulo', 'Corner table, red wine and one shared dessert', '🍝']
      ],
      affair: [
        ['Discreet hotel', 'Centro, São Paulo', 'Quick lunch-hour meetup in room 402', '🤫'],
        ['Mall parking lot', 'Pinheiros, São Paulo', 'Stayed in the car until the windows fogged up', '🚗']
      ],
      ex: [
        ['Old apartment', 'Vila Mariana, São Paulo', 'Walked past and looked up at the lit window', '🏢'],
        ['Bar where you met', 'Bela Vista, São Paulo', 'Ordered the same drink and thought about you', '🍸']
      ],
      fwb: [
        ['Motel by the highway', 'Pinheiros, São Paulo', 'Arrived early and waited with a racing heart', '🛏️'],
        ['Her place after the party', 'Perdizes, São Paulo', 'Pulled you inside and wouldn\'t let you sleep', '🌙']
      ],
      work: [
        ['Main office', 'Av. Paulista, São Paulo', 'Stayed late finishing reports and watching the door', '💼'],
        ['Corner coffee shop', 'Bela Vista, São Paulo', 'Work break that turned into way too much talking', '☕']
      ],
      creator: [
        ['Content studio', 'Consolação, São Paulo', 'Shot a new set and posted it to stories', '📸'],
        ['Rented beach house', 'Riviera, SP', 'Filmed a bikini clip with the ocean behind her', '🎥']
      ],
      escort: [
        ['Boutique hotel', 'Jardins, São Paulo', 'Discreet date, whiskey on the table and low light', '🥃'],
        ['Faria Lima penthouse', 'Itaim Bibi, São Paulo', 'Expensive dinner and conversation all night long', '🥂']
      ],
      gym: [
        ['Neighborhood gym', 'Perdizes, São Paulo', 'Leg day and sweating on the treadmill', '🏋️'],
        ['Functional studio', 'Pinheiros, São Paulo', 'Hard class and stretching at the end', '🤸']
      ],
      office: [
        ['Meeting room', 'Av. Paulista, São Paulo', 'Meeting ran late and nobody wanted to leave', '📊'],
        ['Office kitchen', 'Av. Paulista, São Paulo', 'Strong coffee and quiet gossip with coworkers', '☕']
      ],
      college: [
        ['College campus', 'Butantã, São Paulo', 'Literature class and coffee at the cafeteria', '🎓'],
        ['Main library', 'Butantã, São Paulo', 'Studied late and fell asleep on the book', '📚']
      ],
      nurse: [
        ['Santa Casa Hospital', 'Centro, São Paulo', 'Twelve-hour shift in the emergency room', '🏥'],
        ['Hospital café', 'Centro, São Paulo', 'Short break between one patient and the next', '🩺']
      ],
      massage: [
        ['Massage studio', 'Moema, São Paulo', 'Took a client and left with lighter shoulders', '💆'],
        ['Neighborhood spa', 'Vila Madalena, São Paulo', 'Hot stone session and lavender in the air', '🕯️']
      ],
      beach: [
        ['Gonzaga Beach', 'Santos, SP', 'Sun until skin got hot and a long swim in the sea', '🏖️'],
        ['Beach kiosk', 'Guarujá, SP', 'Coconut water and sand stuck to her legs', '🥥']
      ],
      party: [
        ['Backstreet Bar', 'Vila Madalena, São Paulo', 'Drank cocktails with friends until late', '🍸'],
        ['Rooftop party', 'Centro, São Paulo', 'Danced until her heels complained', '🎉']
      ],
      neighbor: [
        ['Building balcony', 'Perdizes, São Paulo', 'Stood watching the street with a glass in hand', '🌙'],
        ['Building hallway', 'Perdizes, São Paulo', 'Quick encounter at the apartment door', '🚪']
      ],
      car: [
        ['Mall parking lot', 'Pinheiros, São Paulo', 'Sat in the car talking with the window open', '🚗'],
        ['Highway gas station', 'Rod. dos Imigrantes, SP', 'Quick coffee stop and a long conversation', '⛽']
      ],
      mafia: [
        ['Warehouse on the east side', 'Tatuapé, São Paulo', 'Handled business that could not wait', '🔫'],
        ['Private club', 'Itaim Bibi, São Paulo', 'Business meeting with whiskey and low light', '🕶️']
      ],
      vampire: [
        ['Consolação Cemetery', 'Consolação, São Paulo', 'Walked among the tombstones after sunset', '🦇'],
        ['Night club', 'Bela Vista, São Paulo', 'Stayed in the shadows until the hunger passed', '🩸']
      ],
      fantasy: [
        ['Old library', 'Historic Center, São Paulo', 'Browsed grimoires until closing time', '📜'],
        ['Herb market', 'Rua 25 de Março, São Paulo', 'Bought ingredients she would not explain', '🌿']
      ],
      gamer: [
        ['Local LAN house', 'Santa Cecília, São Paulo', 'Gaming until dawn with the headset on', '🎮'],
        ['E-sports tournament', 'Centro, São Paulo', 'Lost by a hair and stayed furious', '🏆']
      ],
      billionaire: [
        ['Faria Lima penthouse', 'Itaim Bibi, São Paulo', 'Private dinner with the city lights below', '🥂'],
        ['Private helipad', 'Morumbi, São Paulo', 'Stepped off the helicopter straight into a meeting', '🚁']
      ],
      wife: [
        ['Your apartment', 'Perdizes, São Paulo', 'Made coffee and laid out your shirt', '🏠'],
        ['Neighborhood market', 'Perdizes, São Paulo', 'Bought dinner missing items and remembered your sweet tooth', '🛒']
      ],
      toxic: [
        ['Corner bar', 'Vila Madalena, São Paulo', 'Drank too much and kept calling you at 3 a.m.', '🥃'],
        ['Your front door', 'Perdizes, São Paulo', 'Showed up unannounced and just waited', '🚗']
      ],
      teacher: [
        ['Public school', 'Lapa, São Paulo', 'Graded papers until the room went empty', '📝'],
        ['Teachers lounge', 'Lapa, São Paulo', 'Bad coffee and a sharp remark about the students', '☕']
      ],
      boss: [
        ['Director office', 'Av. Paulista, São Paulo', 'Closed-door meeting behind a locked door', '🏢'],
        ['Business lunch', 'Jardins, São Paulo', 'Expensive restaurant and a conversation all about you', '🍽️']
      ]
    }
  },
  es: {
    soloF: 'Sola', soloM: 'Solo',
    today: 'Hoy', yesterday: 'Ayer',
    days: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
    cats: {
      generic: [
        ['Parque Ibirapuera', 'Vila Mariana, São Paulo', 'Se sentó en el pasto mirando la gente pasar', '🌳'],
        ['Café del barrio', 'Pinheiros, São Paulo', 'Pidió un latte y miró el celular esperando noticias tuyas', '☕'],
        ['Centro comercial Eldorado', 'Pinheiros, São Paulo', 'Probó perfumes y salió con una bolsa más', '🛍️'],
        ['Cine de barrio', 'Consolação, São Paulo', 'Vio un romance viejo y salió con los ojos húmedos', '🎬']
      ],
      partner: [
        ['Casa de ustedes', 'Perdizes, São Paulo', 'Preparó la cena y puso la mesa para dos', '🏠'],
        ['Restaurante italiano', 'Jardins, São Paulo', 'Mesa de esquina, vino tinto y un postre compartido', '🍝']
      ],
      affair: [
        ['Hotel discreto', 'Centro, São Paulo', 'Encuentro rápido a la hora del almuerzo, habitación 402', '🤫'],
        ['Estacionamiento del centro comercial', 'Pinheiros, São Paulo', 'Se quedaron en el carro hasta empañar los cristales', '🚗']
      ],
      ex: [
        ['Apartamento viejo', 'Vila Mariana, São Paulo', 'Pasó por delante y miró la ventana encendida', '🏢'],
        ['Bar donde se conocieron', 'Bela Vista, São Paulo', 'Pidió lo mismo y se acordó de ti', '🍸']
      ],
      fwb: [
        ['Motel en la carretera', 'Pinheiros, São Paulo', 'Llegó antes y esperó con el corazón acelerado', '🛏️'],
        ['Su casa después de la fiesta', 'Perdizes, São Paulo', 'Te metió adentro y no te dejó dormir', '🌙']
      ],
      work: [
        ['Oficina central', 'Av. Paulista, São Paulo', 'Se quedó hasta tarde cerrando informes y mirando la puerta', '💼'],
        ['Cafetería de la esquina', 'Bela Vista, São Paulo', 'Pausa de trabajo que dio para hablar demasiado', '☕']
      ],
      creator: [
        ['Estudio de contenido', 'Consolação, São Paulo', 'Grabó una sesión nueva y la subió a historias', '📸'],
        ['Casa de playa alquilada', 'Riviera, SP', 'Grabó un video en bikini con el mar de fondo', '🎥']
      ],
      escort: [
        ['Hotel boutique', 'Jardins, São Paulo', 'Cita discreta, whisky en la mesa y luz baja', '🥃'],
        ['Ático en Faria Lima', 'Itaim Bibi, São Paulo', 'Cena cara y conversación toda la noche', '🥂']
      ],
      gym: [
        ['Gimnasio del barrio', 'Perdizes, São Paulo', 'Entrenó pierna y sudó en la caminadora', '🏋️'],
        ['Estudio funcional', 'Pinheiros, São Paulo', 'Clase dura y estiramientos al final', '🤸']
      ],
      office: [
        ['Sala de reuniones', 'Av. Paulista, São Paulo', 'Reunión que se pasó de hora y nadie quería salir', '📊'],
        ['Cocina de la oficina', 'Av. Paulista, São Paulo', 'Café fuerte y chismes bajos con colegas', '☕']
      ],
      college: [
        ['Campus de la facultad', 'Butantã, São Paulo', 'Clase de literatura y café en la cantina', '🎓'],
        ['Biblioteca central', 'Butantã, São Paulo', 'Estudió hasta tarde y se durmió sobre el libro', '📚']
      ],
      nurse: [
        ['Hospital Santa Casa', 'Centro, São Paulo', 'Turno de doce horas en urgencias', '🏥'],
        ['Café del hospital', 'Centro, São Paulo', 'Pausa corta entre paciente y paciente', '🩺']
      ],
      massage: [
        ['Estudio de masajes', 'Moema, São Paulo', 'Atendió a un cliente y salió con los hombros ligeros', '💆'],
        ['Spa del barrio', 'Vila Madalena, São Paulo', 'Sesión de piedras calientes y olor a lavanda', '🕯️']
      ],
      beach: [
        ['Playa del Gonzaga', 'Santos, SP', 'Sol hasta que la piel se calentó y un buen baño de mar', '🏖️'],
        ['Kiosco de la playa', 'Guarujá, SP', 'Agua de coco y arena pegada en las piernas', '🥥']
      ],
      party: [
        ['Bar del callejón', 'Vila Madalena, São Paulo', 'Tomó cócteles con amigas hasta tarde', '🍸'],
        ['Fiesta en la azotea', 'Centro, São Paulo', 'Bailó hasta que los tacones se quejaron', '🎉']
      ],
      neighbor: [
        ['Balcón del edificio', 'Perdizes, São Paulo', 'Miró la calle con un vaso en la mano', '🌙'],
        ['Pasillo del edificio', 'Perdizes, São Paulo', 'Encuentro rápido en la puerta del apartamento', '🚪']
      ],
      car: [
        ['Estacionamiento del centro comercial', 'Pinheiros, São Paulo', 'Se quedó en el carro hablando con la ventana abierta', '🚗'],
        ['Gasolinera de la carretera', 'Rod. dos Imigrantes, SP', 'Parada rápida por café y una charla larga', '⛽']
      ],
      mafia: [
        ['Galpón de la zona este', 'Tatuapé, São Paulo', 'Resolvió un asunto que no podía esperar', '🔫'],
        ['Club privado', 'Itaim Bibi, São Paulo', 'Reunión de negocios con whisky y poca luz', '🕶️']
      ],
      vampire: [
        ['Cementerio de Consolação', 'Consolação, São Paulo', 'Caminó entre las tumbas cuando cayó el sol', '🦇'],
        ['Club nocturno', 'Bela Vista, São Paulo', 'Se quedó en la sombra hasta que pasó el hambre', '🩸']
      ],
      fantasy: [
        ['Biblioteca antigua', 'Centro histórico, São Paulo', 'Hojéo grimorios hasta que cerraron', '📜'],
        ['Mercado de hierbas', 'Rua 25 de Março, São Paulo', 'Compró ingredientes que no explicó para qué eran', '🌿']
      ],
      gamer: [
        ['Cibercafé del barrio', 'Santa Cecília, São Paulo', 'Partida hasta la madrugada con los auriculares puestos', '🎮'],
        ['Torneo de e-sports', 'Centro, São Paulo', 'Perdió por poco y quedó furiosa', '🏆']
      ],
      billionaire: [
        ['Ático en Faria Lima', 'Itaim Bibi, São Paulo', 'Cena privada con vistas a la ciudad', '🥂'],
        ['Helipuerto privado', 'Morumbi, São Paulo', 'Bajó del helicóptero directo a una reunión', '🚁']
      ],
      wife: [
        ['Casa de ustedes', 'Perdizes, São Paulo', 'Dejó el café listo y tu camisa planchada', '🏠'],
        ['Supermercado del barrio', 'Perdizes, São Paulo', 'Compró lo que faltaba para la cena y recordó tu gusto dulce', '🛒']
      ],
      toxic: [
        ['Bar de la esquina', 'Vila Madalena, São Paulo', 'Bebió de más y te estuvo llamando de madrugada', '🥃'],
        ['Puerta de tu casa', 'Perdizes, São Paulo', 'Apareció sin avisar y se quedó esperando', '🚗']
      ],
      teacher: [
        ['Escuela pública', 'Lapa, São Paulo', 'Corrigió exámenes hasta que el aula quedó vacía', '📝'],
        ['Sala de profesores', 'Lapa, São Paulo', 'Café malo y comentario ácido sobre los alumnos', '☕']
      ],
      boss: [
        ['Despacho de dirección', 'Av. Paulista, São Paulo', 'Reunión a puerta cerrada con seguro puesto', '🏢'],
        ['Almuerzo de negocios', 'Jardins, São Paulo', 'Restaurante caro y conversación solo sobre ti', '🍽️']
      ]
    }
  }
};
