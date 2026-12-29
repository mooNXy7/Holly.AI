(function () {
  window.HOLLY_PHONE_DB = window.HOLLY_PHONE_DB || {};
  window.HOLLY_PHONE_DB.es = {
    anonUser: 'amor',
    names: ['Rafael', 'Bruno', 'Thiago', 'Diego', 'Leo', 'Marcos', 'Vini', 'Caio', 'Bia', 'Nanda', 'Jú', 'Mari', 'Isa', 'Duda', 'Carla', 'Paula', 'Renata', 'Igor', 'Pedro', 'Sofía', 'Lorena', 'Carol', 'Bianca', 'Tati'],
    genericRelations: ['amigo', 'primo', 'colega', 'vecino', 'peluquera', 'entrenador'],
    resT: ['{q} — resultados, fotos y videos', 'Todo sobre "{q}" — guía completa', '{q}: lo que dicen los expertos', 'Foro: "{q}" — relatos reales'],
    resS: ['Descubre trucos y relatos sobre {q}. Contenido adulto.', 'Guía en español sobre {q}, actualizada hoy.', 'Usuarios cuentan cómo {q} cambió su noche.', 'Respuesta directa: sí, funciona — y es más fácil de lo que parece.'],
    today: 'Hoy', yesterday: 'Ayer', callIn: 'Recibida', callOut: 'Realizada', callMiss: 'Perdida', creatorBio: 'contenido +18 en el link de la bio 🔥',
    relations: { genro: 'yerno', cunhado: 'cuñado', amigo_do_marido: 'amigo del marido', vizinho: 'vecino' },
    hidden: {
      marido: {
        label: 'Marido', names: ['Igor', 'Rogelio', 'Marcelo', 'Fabián'],
        scripts: [
          [['them', 'Amor, ¿dónde estás?'], ['me', 'En el supermercado, vida. Ya vuelvo'], ['them', 'Estás tardando…'], ['me', 'Fila enorme. Te amo, ¿sí?'], ['them', 'Yo también te amo']],
          [['them', '¿Viste mi mensaje?'], ['me', 'Perdón, estaba en la ducha'], ['them', 'Está bien. Vuelve pronto a casa'], ['me', 'Ya estoy saliendo 😘']]
        ]
      },
      filha: {
        label: 'Hija', names: ['Lorena', 'Bianca', 'Mia'],
        scripts: [
          [['them', 'Mamá, ¿estás en casa?'], ['me', 'Sí, hija, solo acostada un rato'], ['them', 'Voy a pasar más tarde'], ['me', 'Hoy no hace falta, amor. Tengo dolor de cabeza'], ['them', 'Que te mejores, te quiero']]
        ]
      },
      irma: {
        label: 'Hermana', names: ['Carol', 'Paula', 'Lu'],
        scripts: [
          [['them', 'Hermanita, ¿dónde estás?'], ['me', 'En casa, ¿por qué?'], ['them', 'Vine a visitarte'], ['me', 'Ay… estoy saliendo ahora, olvidé avisarte'], ['them', '¿Otra vez? Estás rara']]
        ]
      }
    },
    fam: {
      partner: {
        userLabels: ['Amor 💖', 'Mi amor ❤️', 'Vida 🔥', '{user} 💍'],
        userRel: 'novi{a|o}',
        userScripts: [
          [['them', 'Hola amor, ¿qué estás haciendo?'], ['me', 'Acostad{a|o} en la cama, sin nada… pensando en ti'], ['them', '¿Ah sí? ¿Pensando en qué?'], ['me', 'En tu boca en mí. Ya estoy excitad{a|o} solo de recordarlo'], ['them', 'Ya voy para allá'], ['me', 'Corre, amor. Te espero con las piernas abiertas']],
          [['them', 'Amor, ya llegué a casa'], ['me', 'Tardaste… estoy en el cuarto sin ropa'], ['them', 'Ya subo'], ['me', 'Trae las manos, te quiero tod{a|o} para mí'], ['them', 'Me vas a matar 😈']],
          [['them', 'Te extraño'], ['me', 'Yo también, amor. Mándame una foto de tu cuerpo'], ['them', 'Listo, mira'], ['me', 'Dios mío… voy a tener que aliviarme ahora'], ['them', 'Déjame cuidarte hoy']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú', 'Mari', 'Isa'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿Y cómo va la relación?'], ['me', 'Muy bien… no se me va de la cabeza'], ['them', '¿Todavía folláis todos los días?'], ['me', 'Solo paro para comer. Est{a|o} novi{a|o} es una bendición'], ['them', 'Qué envidia, aprovecha']],
          [['them', 'Estás más feliz últimamente'], ['me', 'Es él/ella. Estoy enganchad{a|o}'], ['them', '¿A qué?'], ['me', 'A su boca en mí. Me da escalofríos solo hablar de eso'], ['them', 'Me das envidia 😂']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô', 'Lu', 'Duda'],
        extraScripts: [
          [['them', 'Amig{a|o}, desapareciste'], ['me', 'Es este amor… me tiene ocupad{a|o}'], ['them', 'Sé cómo es. ¿Te trata bien?'], ['me', 'Muy bien. Y me folla como nadie'], ['them', 'Entonces todo bien']]
        ],
        google: ['cómo hacer que él acabe más fuerte', 'posiciones nuevas para probar con mi pareja', 'sorpresa sexual para mi novio', 'lencería nueva para usar hoy', 'cómo hablar sucio sin trabarme', 'qué piensa un hombre cuando le mando un desnudo'],
        notes: [
          { t: 'Comprar', b: 'Preservativos, lubricante y esa lencería que él arranca con los dientes.' },
          { t: 'Esta noche', b: 'Llega a las 22h. Dejar la cama lista y el cuerpo preparado.' },
          { t: 'Deseo', b: 'Sentarme en la cara de {user} hasta que me ruegue que pare.' },
          { t: 'Recordar', b: 'Mandar un desnudo a medias solo para verlo sonrojarse.' }
        ],
        captions: ['mi amor tiene suerte 🔥', 'acostad{a|o} esperándote 🍑', 'buenas noches de alguien enamorad{a|o}', 'solo tú puedes ver el resto 😈', 'dices que soy la mejor', 'el amor de verdad da ganas', 'en casa esperándote']
      },
      affair: {
        userLabels: ['Secreto 🤫', '{user} 🖤', 'Solo mío 😈'],
        userRel: 'amante',
        userScripts: [
          [['them', '¿Se fue?'], ['me', 'Se fue ahora. Cerré la puerta'], ['them', 'Entonces ya voy'], ['me', 'Ven. Estoy en cuatro patas en la cama, mojad{a|o} de espera'], ['them', 'No te pongas nada'], ['me', 'Ya me lo quité todo 😈']],
          [['them', '¿Hoy se puede?'], ['me', 'Hoy sí. Él/ella solo vuelve mañana'], ['them', 'Te quiero en el suelo del salón'], ['me', 'Te espero con las piernas abiertas']],
          [['them', 'Te extraño'], ['me', 'Yo también. Mi cuerpo te pide a gritos'], ['them', '¿Y él/ella?'], ['me', 'Duerme a mi lado, pero yo solo pienso en ti']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿¡Lo/la estás engañando?!'], ['me', 'No sé… solo sé que no puedo parar'], ['them', 'Dios mío, cuidado'], ['me', 'Lo sé. Pero solo él/ella me hace acabar así']],
          [['them', '¿Dónde estás?'], ['me', 'En casa, a su lado'], ['them', '¿Y el otro?'], ['me', 'Mándame mensaje. Y yo contestando 😈']]
        ],
        extraRel: 'amig{a|o} que sabe', extraNames: ['Isa', 'Rô', 'Lu'],
        extraScripts: [
          [['them', '¿Y {hidden}? ¿No desconfía?'], ['me', 'No. Lo borro todo'], ['them', 'Tu cara dura es impresionante'], ['me', 'El deseo es más grande. No puedo parar']]
        ],
        google: ['cómo borrar conversaciones de WhatsApp', 'motel cerca de mí', 'cómo esconder que engaño', 'excusa para salir de casa', 'hotel por horas barato', 'cómo esconder el olor de otro'],
        notes: [
          { t: 'Borrar', b: 'Limpiar los mensajes y el historial antes de dormir.' },
          { t: 'Excusa', b: '"Estoy en el supermercado" es la de siempre. Buscar otra.' },
          { t: 'Hoy', b: 'Se fue de viaje. Viene {user}. Cerrar la puerta y no abrir a nadie.' },
          { t: 'Cuidado', b: 'No dejar marcas en el cuello. {hidden} no puede sospechar.' }
        ],
        captions: ['fin de semana entero solo mío 😈', 'lo que no se ve no se juzga', 'un secreto es un secreto 🤫', 'la mejor mentira es la que nadie cuestiona', 'dulce por fuera, guarra por dentro', 'lo que {hidden} no sabe no duele']
      },
      fwb: {
        userLabels: ['{user} 🔥', 'Guap{a|o} 😈', 'Bebé 🔥'],
        userRel: 'rollo',
        userScripts: [
          [['them', '¿Qué estás haciendo?'], ['me', 'Acostad{a|o}, sin nada… porque no estás aquí'], ['them', '¿Quieres que vaya?'], ['me', 'Sí. Trae el recuerdo de cómo se siente dentro de mí'], ['them', 'Ya voy']],
          [['them', 'Hola, ¿desaparecid{a|o}?'], ['me', 'Estaba ocupad{a|o}… de una forma que te gustaría'], ['them', '¿Ah sí? Cuéntame'], ['me', 'Mejor te lo muestro en persona']],
          [['them', 'Mándame una foto'], ['me', 'Solo si vienes a buscarla'], ['them', 'Voy'], ['me', 'Corre, que ya estoy list{a|o}']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú', 'Mari', 'Duda'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿Estás saliendo con alguien?'], ['me', 'Estoy liad{a|o} con alguien buenísimo que vive cerca'], ['them', 'Qué travies{a|o}'], ['me', 'Travies{a|o} es él/ella. Me dejó llen{a|o} de marcas'], ['them', 'Cuidado, no te enamores']],
          [['them', 'Tienes cara de haber follado'], ['me', 'Follé mucho. Voy a repetir hoy'], ['them', 'Jaja, ¿quién es?'], ['me', 'Luego cuento. Por ahora es mi secreto']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô', 'Lu'],
        extraScripts: [
          [['them', '¿Y qué hiciste anoche?'], ['me', 'Me quedé con alguien hasta el amanecer'], ['them', '¡Vaya! ¿Fue bueno?'], ['me', 'El mejor sexo del mes. Repetición confirmada']]
        ],
        google: ['cómo poner a un hombre caliente por mensaje', '¿la vaquera es la mejor posición?', 'cómo hacerme squirt', 'qué responder cuando manda un desnudo', 'lugar escondido para follar', 'cómo parecer guarra sin parecer desesperada'],
        notes: [
          { t: 'Deseo', b: 'Sentarme en la cara de {user} y no parar hasta que ruegue.' },
          { t: 'Hoy', b: 'Viene esta noche. Dejar la puerta abierta y la ropa interior a un lado.' },
          { t: 'Foto', b: 'Probar la luz del espejo antes de mandar el próximo desnudo.' },
          { t: 'Secreto', b: 'Nadie puede saber que me mojo solo de recordarle.' }
        ],
        captions: ['sola en casa, ¿alguien se ofrece? 🔥', 'pose favorita nueva 🍑', 'me desperté así… ven a darme los buenos días', 'todavía no me quité las bragas 😈', 'entrenamiento de hoy: sentarme 🥵', '¿quién me folla esta noche?', 'mojad{a|o} solo de pensarte', 'en cuatro frente al espejo, sin filtro']
      },
      ex: {
        userLabels: ['Ex 🔥', '{user} ❤️‍🔥', 'Mi error favorito 😈'],
        userRel: 'ex',
        userScripts: [
          [['them', 'No debí haberte escrito'], ['me', 'Me escribiste y ya estoy excitad{a|o}'], ['them', 'No tienes remedio'], ['me', 'Tú tampoco. Ven y lo arreglamos'], ['them', 'Ya voy']],
          [['them', 'Extraño tu boca'], ['me', '¿Solo la boca?'], ['them', 'No…'], ['me', 'Entonces ven a buscarme tod{a|o}'], ['them', 'Si voy, no voy a querer irme']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿¡Volviste con tu ex?!'], ['me', 'Solo estoy follando con él/ella. Nada serio'], ['them', 'Ya… te veo escribiendo con sonrisa'], ['me', 'Cállate']],
          [['them', 'Deja de responderle'], ['me', 'Solo una vez más'], ['them', 'Eso dijiste ayer'], ['me', 'Lo sé 😭']]
        ],
        extraRel: 'amiga', extraNames: ['Isa', 'Rô'],
        extraScripts: [
          [['them', 'No es buena idea'], ['me', 'Lo sé. Pero el sexo es demasiado bueno'], ['them', 'Terminan y vuelven cada semana'], ['me', 'Esta vez es solo follar']]
        ],
        google: ['cómo olvidar a un ex', 'por qué el sexo con el ex es mejor', 'mensaje para mi ex estando borracha', 'cómo evitar volver con mi ex', 'qué hacer si mi ex todavía me desea'],
        notes: [
          { t: 'No responder', b: 'Si escribe a medianoche, apagar el teléfono.' },
          { t: 'Confesión', b: 'Todavía extraño cómo me follaba {user}.' },
          { t: 'Hoy', b: 'Si llama, voy. Sé que voy.' },
          { t: '¿Bloquear?', b: 'Tal vez mañana. Hoy no.' }
        ],
        captions: ['algunos errores valen la pena 😈', 'extrañar es un fastidio', 'no lo superé, solo no hablo de eso', '¿reencontrarnos? 🤭', 'sabes dónde encontrarme', 'terminamos y volvemos, y me encanta']
      },
      work: {
        userLabels: ['{user} 😈', 'Fulano del trabajo 🔥', 'No es mi jefe 💼'],
        userRel: 'colega',
        userScripts: [
          [['them', 'Estoy sol{a|o} en la sala de reuniones'], ['me', 'Haz lo que te dije'], ['them', '¿Cierro con llave?'], ['me', 'Ciérrala. Y quítate las bragas, ya voy']],
          [['them', '¿Ya se fue el jefe?'], ['me', 'Se fue. Ven, te espero con tacones'], ['them', '¿Me dejarás trabajar después?'], ['me', 'Ni loc{a|o}']]
        ],
        friendNames: ['Bia', 'Nanda', 'Mari'],
        friendRel: 'colega chismosa',
        friendScripts: [
          [['them', 'Ustedes dos siempre susurrando'], ['me', 'Solo organizando reuniones'], ['them', '¿Reuniones sin ropa?'], ['me', 'Jaja, cállate'], ['them', 'Cuidado, aquí todo el mundo ve']]
        ],
        extraRel: 'colega de trabajo', extraNames: ['Rafael', 'Diego', 'Vini'],
        extraScripts: [
          [['them', 'Cuidado con las cámaras'], ['me', 'Sé dónde no alcanzan'], ['them', 'Estás loc{a|o}'], ['me', 'Y te encanta']]
        ],
        google: ['cómo esconder conversaciones en el trabajo', 'miedo de que me pillen en la oficina', 'qué vestir para seducir en el trabajo', 'lugar escondido en la empresa para follar', 'cómo actuar después de acostarme con un colega'],
        notes: [
          { t: 'Trabajo', b: 'Salir antes hoy. La puerta de la sala de reuniones tiene seguro.' },
          { t: 'Cuidado', b: 'No dejar las bragas en la mesa otra vez.' },
          { t: 'Reunión', b: 'Agendar "alineación" a las 18h cuando todos se vayan.' },
          { t: 'Secreto', b: 'Nadie en la oficina puede saber de {user}.' }
        ],
        captions: ['día de reunión… pero solo una cosa en la cabeza', 'tacones altos y sin bragas 💼', '¿trabajando o provocando?', 'fin del turno, inicio del resto', 'secreto de oficina 🤫']
      },
      creator: {
        userLabels: ['{user} 🔥', 'Mi suscriptor favorito 😈', 'Fan número 1 💸'],
        userRel: 'suscriptor',
        userScripts: [
          [['them', 'Te mandé mensaje en tu página'], ['me', 'Lo vi… ¿quieres el pack nuevo?'], ['them', 'Quiero más que eso'], ['me', 'Paga una videollamada y lo hago frente a la cámara solo para ti']],
          [['them', 'Estoy durísimo viéndote'], ['me', '¿Sí?'], ['them', 'Mucho'], ['me', 'Entonces córrete viendo lo que acabo de mandar']]
        ],
        friendNames: ['Bia', 'Nanda', 'Isa'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿Rompiste récord esta semana?'], ['me', 'Sí. El pack en cuatro patas vendió muchísimo'], ['them', 'Eres una guarra'], ['me', 'Trabajo con lo que amo 😈']]
        ],
        extraRel: 'fan', extraNames: ['Rafael', 'Bruno', 'Diego'],
        extraScripts: [
          [['them', 'Hola, compré el pack'], ['me', 'Hola guapo, ¿te gustó?'], ['them', 'Mucho. ¿Hay video?'], ['me', 'Hay videollamada privada. Cuesta caro 😈']]
        ],
        google: ['cuánto se gana en onlyfans', 'cómo esconder la cara en privacy', 'ideas de contenido explícito que vende', 'buena luz para grabar desnudos', 'cómo responder a un fan que pide más'],
        notes: [
          { t: 'Grabar', b: 'Pack de vaquera después de la ducha. Luz rosa.' },
          { t: 'Contenido', b: 'Publicar la foto en cuatro patas al espejo y cobrar más.' },
          { t: 'Fans', b: 'Responder a los 5 que pagaron la videollamada.' },
          { t: 'Meta', b: 'Romper el récord de ventas y comprar el vibrador nuevo.' }
        ],
        captions: ['contenido nuevo en privado 🔥', 'suscríbete para verme todo 💸', 'hoy hay pack explícito', 'solo quien paga ve el resto 😈', 'récord de ventas, gracias 🥵', 'cámara encendida, ropa apagada', 'vaquera especial para suscriptores']
      },
      escort: {
        userLabels: ['{user} 💋', 'Cliente 🔥', 'Mi favorito 😈'],
        userRel: 'cliente',
        userScripts: [
          [['them', '¿Estás disponible esta noche?'], ['me', 'Para ti siempre. Manda la señal'], ['them', 'Listo. ¿Qué incluye?'], ['me', 'Todo lo que viste en las fotos y más']],
          [['them', 'Te quiero encima'], ['me', 'Entonces prepárate. Subo en 20 minutos'], ['them', 'Apúrate'], ['me', 'No te pongas nada. A mí tampoco me gusta esperar']]
        ],
        friendNames: ['Bia', 'Nanda', 'Jú'],
        friendRel: 'mejor amig{a|o}',
        friendScripts: [
          [['them', '¿Qué tal anoche?'], ['me', 'El cliente pagó bien y aun así rogó por más'], ['them', 'Cuidado con los locos'], ['me', 'Los manejo. Por locos cobro extra']]
        ],
        extraRel: 'cliente', extraNames: ['Rafael', 'Bruno', 'Marcos'],
        extraScripts: [
          [['them', '¿Nos vemos esta noche?'], ['me', 'Tal vez. Primero la señal'], ['them', 'Mandando ahora'], ['me', 'Entonces soy toda tuya por una hora']]
        ],
        google: ['cuánto cobrar por sesión', 'hotel por horas cerca de mí', 'cliente que no quiere pagar por adelantado', 'cómo ser discreta', 'qué ponerme para una cita'],
        notes: [
          { t: 'Agenda', b: 'Cliente de las 23h confirmado. Pedir la señal primero.' },
          { t: 'Comprar', b: 'Lencería, tacones y perfume nuevo.' },
          { t: 'Reglas', b: 'Sin besos en la boca. Pernoctar cuesta el doble.' },
          { t: 'Hoy', b: 'Dos clientes. Guardar energía para el segundo.' }
        ],
        captions: ['disponible esta noche 💋', 'tacones nuevos, misma actitud', 'agenda abierta 🔥', 'discreta, cara, inolvidable', 'favorita de los clientes', 'una hora puede cambiar tu noche', 'sin compromiso, solo placer']
      }
    },
    prof: {
      nurse: { q: ['turno largo hoy', 'cómo aliviar el estrés del turno', 'uniforme de enfermera corto', '¿follar en el hospital da problemas?'], n: [{ t: 'Turno', b: 'Llevar uniforme extra para después… y bragas rojas.' }] },
      teacher: { q: ['profesora fingiendo que no ve el interés del alumno', 'cómo seducir a un alumno', 'gafas de profesora sexy', '¿la nota puede convertirse en otra cosa?'], n: [{ t: 'Examen', b: 'El alumno puede "recuperar" la nota después de clase.' }] },
      massage: { q: ['masaje con final feliz', 'aceite esencial para masaje erótico', 'cómo hacer masaje tántrico', 'cliente buenorro en la camilla'], n: [{ t: 'Camilla', b: 'Aceite nuevo, vela y toalla caliente. Va a volver.' }] },
      gym: { q: ['¿un entrenador puede salir con su cliente?', 'estiramiento que acaba en sexo', 'leggings sin bragas en el gimnasio', 'entrenamiento de glúteos para montar mejor'], n: [{ t: 'Entreno', b: 'Series pesadas de sentadillas. Después "estiramiento" con el cliente.' }] },
      boss: { q: ['follar con un subordinado en el trabajo', 'cómo seducir al becario', 'en la oficina manda la jefa', '¿despido o sexo?'], n: [{ t: 'Oficina', b: 'Cerrar la puerta y decirle al becario que "haga horas extra".' }] },
      office: { q: ['cómo esconder conversaciones en el trabajo', 'miedo de que me pillen en la oficina', 'lugar escondido en la empresa para follar', 'almuerzo de trabajo que acabó en otra cosa'], n: [{ t: 'Almuerzo', b: 'Salir antes del turno y volver con la ropa arrugada.' }] },
      creator: { q: ['cuánto se gana en onlyfans', 'ideas de contenido explícito', 'cómo esconder la cara en privacy'], n: [{ t: 'Grabación', b: 'Luz, cámara y nada más.' }] },
      college: { q: ['profesor bueno en la facultad', 'cómo seducir a un compañero de clase', 'estudiar anatomía en la práctica', 'follar en la biblioteca'], n: [{ t: 'Facultad', b: 'La clase termina temprano. Biblioteca por la tarde.' }] },
      escort: { q: ['cuánto cobrar por sesión', 'hotel por horas cerca de mí', 'cliente que no quiere pagar por adelantado', 'cómo ser discreta'], n: [{ t: 'Agenda', b: 'Cliente de las 23h confirmado. Pedir la señal.' }] }
    },
    kinks: {
      anal: { q: 'cómo hacer anal sin dolor', n: { t: 'Comprar', b: 'Lubricante nuevo. Hoy toca anal.' }, c: 'preparad{a|o} para ti 🍑' },
      shower: { q: '¿follar en la ducha es mejor?', n: { t: 'Baño', b: 'Dejar la toalla en el suelo — no hará falta.' }, c: 'ducha encendida 🚿' },
      car: { q: 'follar en el coche sin llamar la atención', n: { t: 'Coche', b: 'Aparcar en lo oscuro cerca de casa.' }, c: 'asiento de atrás 🚗' },
      pool: { q: 'follar dentro de la piscina', n: { t: 'Piscina', b: 'Bikini de repuesto. El otro se queda en el suelo.' }, c: 'mojad{a|o} de piscina 💦' },
      office: { q: 'follar a escondidas en la oficina', n: { t: 'Oficina', b: 'Mejor fuera del ángulo de la cámara.' }, c: 'entre reunión y reunión' },
      face: { q: 'sentarme en la cara de mi pareja', n: { t: 'Hoy', b: 'Sentarme en la cara de {user} hasta que ruegue.' }, c: 'siéntate aquí 👅' },
      gym: { q: 'sexo después del entrenamiento', n: { t: 'Gimnasio', b: 'Entreno fuerte, ducha después… juntos.' }, c: 'sudor del entreno 💦' },
      college: { q: 'follar a escondidas en la facultad', n: { t: 'Clase', b: 'Saltarse la clase para estudiar otra cosa.' }, c: 'alumna del año 📚' },
      massage: { q: 'masaje con final feliz', n: { t: 'Aceite', b: 'Comprar aceite de masaje y vela.' }, c: 'relájate, yo me encargo 🧴' },
      nurse: { q: 'follar en el turno del hospital', n: { t: 'Turno', b: 'Sala de descanso vacía a las 3am.' }, c: 'turno de noche 🏥' },
      party: { q: 'mensaje de borracha para mandar', n: { t: 'Resaca', b: 'No escribir después de beber. O sí.' }, c: 'borrach{a|o} y caliente 🍷' },
      neighbor: { q: 'cómo provocar al vecino sin ser obvia', n: { t: 'Balcón', b: 'Tomar sol desnud{a|o} después de las 15h.' }, c: 'vecino, mira para acá ☀️' },
      creator: { q: 'cuánto cobrar por un pack explícito', n: { t: 'Pack', b: 'Grabar la vaquera y publicarla en privado.' }, c: 'pack nuevo en privado 🔥' },
      milf: { q: '¿las mujeres maduras son mejores?', n: { t: 'Edad', b: 'La experiencia no se compra.' }, c: 'experimentada y sin paciencia 😈' },
      four: { q: 'mejor posición en cuatro', n: { t: 'Espejo', b: 'Ponerse en cuatro frente al espejo.' }, c: 'en cuatro 🍑' }
    },
    themes: {
      vampire: { q: '¿puede un vampiro entrar en una iglesia?', n: { t: 'Sed', b: 'Beber de {user} antes del amanecer.' }, c: 'sed de ti 🩸' },
      mafia: { q: 'cómo lavar dinero sin que te pillen', n: { t: 'Reunión', b: '"Resolver" un asunto a medianoche.' }, c: 'peligro y deseo 🖤' },
      fantasy: { q: '¿funciona un hechizo de deseo?', n: { t: 'Ritual', b: 'Invocar a {user} en el altar antes de la luna llena.' }, c: 'magia de verdad ✨' },
      gamer: { q: 'mejor setup gamer barato', n: { t: 'Directo', b: 'Directo hoy 22h. Después, videollamada privada.' }, c: 'directo hoy 22h 🎮' },
      billionaire: { q: 'cuál es el avión más caro del mundo', n: { t: 'Cena', b: 'Reservar el restaurante entero otra vez.' }, c: 'vida de lujo 💎' },
      toxic: { q: 'cómo saber si él me quiere', n: { t: 'Celos', b: 'Publicar foto con otro solo para ver si corre.' }, c: 'no me mereces 😏' },
      wife: { q: 'cómo poner picante al matrimonio', n: { t: 'Matrimonio', b: 'Mi marido ya no aguanta. Hoy toca sorpresa.' }, c: 'casada y hambrienta 😈' }
    }
  };
})();
