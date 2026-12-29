// YouTube watch history + Chrome recent pages for the bot phone (ES).
(function () {
  window.HOLLY_PHONE_EXTRA = window.HOLLY_PHONE_EXTRA || {};
  window.HOLLY_PHONE_EXTRA.es = {
    ytDesc: 'Video guardado en la lista privada de {name}. {title} — de {channel}.',
    ytComments: ['Lo vi hasta el final 😳', '¿Me haces eso? jaja', 'preciosa 🔥', 'el mejor video del canal', 'lo guardé para después 😈'],
    ytFam: {
      partner: [
        ['Cómo hacer que tu hombre se corra más fuerte', 'Consejos de Cama', '12:48', '1,8 M', 'hace 2 días'],
        ['Cena romántica + postre en la cama', 'Cocina del Amor', '09:21', '430 mil', 'hace 1 semana']
      ],
      affair: [
        ['Cómo esconder chats de tu marido', 'Modo Secreto', '07:14', '2,3 M', 'hace 3 días'],
        ['Moteles con espejo: los 10 mejores', 'Ruta Picante', '15:30', '890 mil', 'hace 1 semana']
      ],
      fwb: [
        ['Cómo mandar un nude sin parecer desesperada', 'Solo Entre Amigas', '08:05', '1,1 M', 'hace 4 días'],
        ['Señales de que tu amigo quiere acostarse contigo', 'Verdad Desnuda', '10:42', '670 mil', 'hace 2 días']
      ],
      ex: [
        ['Cómo superar a un ex (o no)', 'Corazón Travieso', '14:20', '1,5 M', 'hace 5 días'],
        ['Mensajes a las 2 a. m.: ¿por qué aún piensas en él?', 'Psicoanálisis Caliente', '11:08', '510 mil', 'hace 1 semana']
      ],
      work: [
        ['Cómo pedir aumento sin perder el empleo', 'Carrera Sin Filtro', '13:17', '980 mil', 'hace 3 días'],
        ['Seducción en la oficina: guía práctica', 'Horas Extra', '09:55', '740 mil', 'hace 1 semana']
      ],
      creator: [
        ['Probando un vibrador nuevo en OnlyFans', 'Rubia Traviesa', '21:34', '3,2 M', 'hoy'],
        ['Cómo grabar contenido +18 en el celular sin perder calidad', 'Creator +18', '16:27', '1,7 M', 'hace 2 días']
      ],
      escort: [
        ['Noche con una escort de lujo: cómo funciona', 'Guía de la Noche', '18:02', '820 mil', 'hace 4 días'],
        ['Motel con espejo y jacuzzi', 'Ruta de Lujo', '12:11', '450 mil', 'hace 1 semana']
      ]
    },
    ytProf: {
      nurse: [['Turno de noche en el hospital: vlog', 'Enfermería Real', '20:15', '1,2 M', 'hace 3 días']],
      teacher: [['Cómo captar la atención de la clase', 'Aula Abierta', '11:40', '330 mil', 'hace 1 semana']],
      massage: [['Masaje tántrico paso a paso', 'Manos de Seda', '24:10', '1,6 M', 'hace 2 días']],
      gym: [['Entrenamiento de glúteos en casa', 'Cuerpo Dulce', '15:05', '2,1 M', 'hace 1 día']],
      boss: [['Cómo vestir como jefa', 'Estilo Ejecutivo', '09:12', '290 mil', 'hace 5 días']],
      office: [['POV: tu compañero te agarra en el escritorio', 'Oficina Picante', '18:44', '1,3 M', 'hace 2 días']],
      creator: [['Rutina de modelo de OnlyFans', 'Creator +18', '22:00', '2,8 M', 'hace 1 día']],
      college: [['Fiesta universitaria que salió mal', 'Campus Travieso', '13:22', '960 mil', 'hace 4 días']],
      escort: [['Maquillaje para la noche', 'Make de Lujo', '10:30', '380 mil', 'hace 1 semana']]
    },
    ytKink: {
      face: [['Las mejores poses para correrse en la cara', 'Cama Sin Rosto', '14:11', '2,4 M', 'hace 2 días']],
      anal: [['Primera vez anal sin dolor', 'Solo Placer', '17:50', '3,5 M', 'hace 3 días']],
      shower: [['Sexo en la ducha sin golpearse', 'Baño Mojado', '08:12', '1,1 M', 'hace 4 días']],
      car: [['Sexo en el coche sin ser pillados', 'Ruta Prohibida', '09:44', '2,0 M', 'hace 2 días']],
      pool: [['Follando en la piscina de madrugada', 'Verano Travieso', '12:30', '1,4 M', 'hace 5 días']],
      office: [['Correrse en el escritorio de la oficina', 'Horas Extra', '16:40', '1,9 M', 'hace 3 días']],
      gym: [['Sexo después del entrenamiento', 'Sudor y Deseo', '13:18', '1,5 M', 'hace 4 días']],
      college: [['Residencia femenina: orgía', 'Campus +18', '20:02', '2,7 M', 'hace 1 semana']],
      massage: [['Masaje con final feliz', 'Manos de Seda', '19:36', '2,2 M', 'hace 2 días']],
      nurse: [['Enfermera traviesa en el turno', 'Turno +18', '18:05', '1,8 M', 'hace 3 días']],
      party: [['Después de la fiesta: sexo borracho', 'Resaca Dulce', '15:22', '1,2 M', 'hace 4 días']],
      neighbor: [['Pillé a mi vecina desnuda en la ventana', 'Edificio de Al Lado', '10:55', '2,5 M', 'hace 2 días']],
      creator: [['POV correrse en la cara de la creadora', 'Creator +18', '22:47', '3,8 M', 'hoy']],
      milf: [['MILF experimentada da clase de sexo', 'Maduras Traviesas', '21:20', '3,1 M', 'hace 3 días']],
      four: [['A cuatro patas: cómo hacerla correrse', 'Cama Sin Filtro', '13:33', '2,9 M', 'hace 4 días']]
    },
    ytTheme: {
      wife: [['Cómo calentar el matrimonio después de los 30', 'Parejas +18', '16:12', '1,6 M', 'hace 3 días']],
      vampire: [['Drácula: documental prohibido', 'Noches de Sangre', '25:40', '980 mil', 'hace 1 semana']],
      mafia: [['La mafia italiana por dentro', 'Crimen Real', '32:10', '1,8 M', 'hace 2 semanas']],
      fantasy: [['Los dioses del amor en la mitología', 'Mundo Fantástico', '14:50', '620 mil', 'hace 1 semana']],
      gamer: [['Gameplay comentado + reacción', 'PlayZone', '28:14', '2,3 M', 'hace 2 días']],
      billionaire: [['Rutina de un millonario excéntrico', 'Lujo Sin Límite', '12:08', '1,1 M', 'hace 4 días']],
      toxic: [['Relación tóxica: cómo detectarla', 'Psicología del Amor', '11:25', '1,9 M', 'hace 1 semana']]
    },
    ytGeneric: [
      ['POV: llego a casa con hambre de ti', 'Plato del Día', '06:44', '1,4 M', 'hace 2 días'],
      ['Playlist para follar: 1 hora', 'Noche Caliente', '58:10', '4,2 M', 'hace 1 semana'],
      ['Cómo correrse por primera vez', 'Educación +18', '09:16', '2,6 M', 'hace 3 días'],
      ['Selfi: luz, ángulo y pose sensual', 'Nudes & Luz', '07:52', '1,3 M', 'hace 2 días'],
      ['Consejos para una noche caliente en casa', 'Casa +18', '11:04', '980 mil', 'hace 4 días'],
      ['ASMR: susurros, respiración y gemidos', 'Voz Mojada', '33:20', '5,1 M', 'hace 1 semana']
    ],
    chromeFam: {
      partner: [
        ['cómo hacer que él se corra más - Google', 'https://www.google.com/search?q=como+hacer+que+el+se+corra+mas', 'hace 10 min', 'Preguntas y respuestas sobre posiciones, oral y ritmo.'],
        ['Lencería fina 40% off - Tienda', 'https://www.shop.com/lenceria', 'hace 1 h', 'Colección de lencería, bodys y conjuntos de encaje.'],
        ['Receta de cena romántica - Recetas', 'https://www.recetas.com/cena-romantica', 'ayer', 'Recetas fáciles para una noche especial.']
      ],
      affair: [
        ['Moteles cerca de mí - Google', 'https://www.google.com/search?q=hotel+motel+cerca+de+mi', 'hace 5 min', 'Los mejores moteles con jacuzzi y espejos.'],
        ['cómo borrar el historial de Chrome - Google', 'https://www.google.com/search?q=borrar+historial+chrome', 'hace 20 min', 'Paso a paso para borrar historial, caché y cookies.'],
        ['Gmail - Bandeja de entrada', 'https://mail.google.com/mail/u/0/', 'hace 2 h', '3 mensajes sin leer · 12 archivados.']
      ],
      fwb: [
        ['Instagram', 'https://www.instagram.com/', 'hace 15 min', 'Mensajes directos · 2 nuevos.'],
        ['cómo mandar un nude sin miedo - Google', 'https://www.google.com/search?q=como+mandar+un+nude', 'hace 1 h', 'Consejos de luz, ángulo y atrevimiento.'],
        ['Spotify', 'https://open.spotify.com/', 'ayer', 'Sonando: Sexy Playlist · 47 canciones.']
      ],
      ex: [
        ['su instagram - Google', 'https://www.google.com/search?q=su+instagram', 'hace 30 min', 'Perfil · 312 publicaciones · Cuenta pública.'],
        ['¿él todavía piensa en mí? - Google', 'https://www.google.com/search?q=el+todavia+piensa+en+mi', 'ayer', 'Respuestas de psicólogos y relatos anónimos.'],
        ['Tinder', 'https://tinder.com/', 'hace 2 días', '12 likes nuevos · 3 conversaciones.']
      ],
      work: [
        ['LinkedIn', 'https://www.linkedin.com/feed/', 'hace 40 min', '3 invitaciones · 2 mensajes de reclutadores.'],
        ['Gmail', 'https://mail.google.com/', 'hace 2 h', 'Proyecto Q4 · reunión mañana a las 9.'],
        ['Google Sheets', 'https://docs.google.com/spreadsheets/u/0/', 'ayer', 'Hoja de metas · Ventas de octubre.']
      ],
      creator: [
        ['xVideos - Amateur', 'https://www.xvideos.com/amateur', 'hace 5 min', 'Los videos amateur más vistos de hoy.'],
        ['OnlyFans - Mi página', 'https://onlyfans.com/my/statements', 'hace 12 min', 'Ganancias del mes · 2.417 suscriptores.'],
        ['Privacy - Mi cuenta', 'https://privacy.com.br/', 'hace 30 min', 'Nuevo paquete de fotos programado para las 22 h.']
      ],
      escort: [
        ['Moteles de lujo - Google', 'https://www.google.com/search?q=moteles+de+lujo', 'hace 20 min', 'Suites con jacuzzi, espejo y servicio a la habitación.'],
        ['Booking.com - Hoteles', 'https://www.booking.com/', 'ayer', 'Habitación doble · centro · reservada para esta noche.'],
        ['Telegram Web', 'https://web.telegram.org/', 'hace 1 h', 'Mensajes · clientes VIP.']
      ]
    },
    chromeProf: {
      nurse: [['Turnos - Hospital', 'https://hospital.local/turnos', 'hace 3 h', 'Tus turnos: noche, libre, noche.']],
      teacher: [['Planificación de clases - Google Drive', 'https://drive.google.com/', 'hace 4 h', 'Plan de clase · curso de 3.º.']],
      massage: [['Curso de masaje tántrico', 'https://cursosdemasaje.com/tantrico', 'ayer', 'Lección 4: tacto, respiración y clímax.']],
      gym: [['Entrenamiento de glúteos - YouTube', 'https://www.youtube.com/results?search_query=entrenamiento+gluteos', 'hace 2 h', 'Videos de 20 min en casa.']],
      boss: [['Estilo ejecutivo femenino - Google', 'https://www.google.com/search?q=estilo+ejecutivo+femenino', 'ayer', 'Blazers, tacones y accesorios de poder.']],
      office: [['Google Calendar', 'https://calendar.google.com/', 'hace 1 h', 'Reunión 17 h · sala 3 · luego libre.']],
      creator: [['OnlyFans - Estadísticas', 'https://onlyfans.com/my/statements', 'hace 10 min', 'Suscriptores activos: 1.204 · mensajes: 87.']],
      college: [['Portal del alumno - Facultad', 'https://alumno.facultad.edu/', 'ayer', 'Notas y faltas · examen el viernes.']],
      escort: [['Maquillaje de fiesta - paso a paso', 'https://www.youtube.com/maquillaje-fiesta', 'hace 3 h', 'Ojo dorado y labios rojos.']]
    },
    chromeKink: {
      face: [['cómo sentarse en la cara - Google', 'https://www.google.com/search?q=como+sentarse+en+la+cara', 'hace 45 min', 'Técnicas, respiración y posiciones.']],
      anal: [['cómo hacer anal sin dolor - Google', 'https://www.google.com/search?q=anal+sin+dolor', 'hace 1 h', 'Lubricante, preparación y ritmo.']],
      shower: [['sexo en la ducha consejos - Google', 'https://www.google.com/search?q=sexo+en+la+ducha', 'ayer', 'Seguridad, apoyo y agua tibia.']],
      car: [['sexo en el coche: lugares seguros - Google', 'https://www.google.com/search?q=sexo+en+el+coche', 'ayer', 'Parkings, cristales empañados y espacio.']],
      pool: [['sexo en la piscina - Google', 'https://www.google.com/search?q=sexo+en+la+piscina', 'hace 2 días', 'Cloro, lubricante al agua y discreción.']],
      office: [['seducción en la oficina - Google', 'https://www.google.com/search?q=seduccion+en+la+oficina', 'hace 2 h', 'Señales, miradas y mensajes atrevidos.']],
      gym: [['sexo después del gimnasio - Google', 'https://www.google.com/search?q=sexo+despues+del+gimnasio', 'ayer', 'Hormonas, energía y recuperación.']],
      college: [['fiesta universitaria +18 - Google', 'https://www.google.com/search?q=fiesta+universitaria+18', 'hace 3 días', 'Fiestas, residencias e historias.']],
      massage: [['masaje erótico paso a paso - Google', 'https://www.google.com/search?q=masaje+erotico', 'hace 2 h', 'Aceites, tacto suave y final feliz.']],
      nurse: [['disfraz de enfermera - Tienda', 'https://www.shop.com/disfraz-enfermera', 'ayer', 'Bata corta, medias y estetoscopio.']],
      party: [['consejos para la resaca - Google', 'https://www.google.com/search?q=resaca+consejos', 'ayer', 'Agua, vitaminas y descanso.']],
      neighbor: [['cortina abierta: vecina desnuda - Google', 'https://www.google.com/search?q=vecina+desnuda', 'hace 1 h', 'Relatos y fetiche de exhibicionismo.']],
      creator: [['xVideos - Mis estadísticas', 'https://www.xvideos.com/stats', 'hace 20 min', 'Visualizaciones del mes: 1,4 M.']],
      milf: [['mujeres maduras traviesas - Google', 'https://www.google.com/search?q=madura+traviesa', 'ayer', 'Contenido y relatos de mujeres expertas.']],
      four: [['postura a cuatro patas: guía - Google', 'https://www.google.com/search?q=postura+a+cuatro+patas', 'hace 1 h', 'Cómo encajar, ritmo y estímulo.']]
    },
    chromeTheme: {
      wife: [['matrimonio caliente - Google', 'https://www.google.com/search?q=matrimonio+caliente', 'hace 3 h', 'Consejos para parejas de muchos años.']],
      vampire: [['Drácula: historia y mitos - Wikipedia', 'https://es.wikipedia.org/wiki/Dr%C3%A1cula', 'hace 1 día', 'Vlad el Empalador y el mito del vampiro.']],
      mafia: [['Mafia italiana - Wikipedia', 'https://es.wikipedia.org/wiki/Mafia_italiana', 'hace 2 días', 'Cosa Nostra, Camorra y Ndrangheta.']],
      fantasy: [['Dioses del amor - Wikipedia', 'https://es.wikipedia.org/wiki/Afrodita', 'hace 2 días', 'Afrodita, Eros y rituales de la Antigüedad.']],
      gamer: [['Twitch', 'https://www.twitch.tv/', 'hace 1 h', 'Canales en vivo · 3 amigos transmitiendo.']],
      billionaire: [['lujo discreto - Google', 'https://www.google.com/search?q=lujo+discreto', 'ayer', 'Yates, jets y discreción.']],
      toxic: [['relación tóxica - Google', 'https://www.google.com/search?q=relacion+toxica', 'ayer', 'Señales de manipulación y celos.']]
    },
    chromeGeneric: [
      ['Google', 'https://www.google.com/', 'hace 5 min', 'Búsqueda rápida.'],
      ['YouTube', 'https://www.youtube.com/', 'hace 20 min', 'Videos recomendados para ti.'],
      ['WhatsApp Web', 'https://web.whatsapp.com/', 'hace 1 h', 'Conectado · mensajes sincronizados.'],
      ['Netflix', 'https://www.netflix.com/', 'hace 2 h', 'Seguir viendo: serie para adultos.'],
      ['Glovo / delivery', 'https://glovoapp.com/', 'ayer', 'Último pedido: cena para dos.'],
      ['ChatGPT', 'https://chatgpt.com/', 'ayer', 'Chats recientes: ideas de provocación y fantasías.']
    ]
  };
})();
