// Holly.Ai v5.4.5 — bot categories, everyday companions, and copy cleanup (no AI-disclaimer labels).
(function () {
  var extra = {
    pt: {
      'me.about': "v5.4.5 · Só para +18 · Todos os personagens são adultos fictícios. Conversas e imagens ficam salvas apenas no seu aparelho.",
      'splash.sub': "Companhias sem filtro",
      'age.sub': "Companhias sem filtro, histórias e arte",
      'age.text': "Este app é apenas para adultos. Tudo aqui é ficcional. Todos os personagens são adultos (18 anos ou mais). Conversas explícitas e geração de imagens sexuais (+18) vêm ativadas por padrão.",
      'welcome.tag': "Companhias sem filtro — do seu jeito.",
      'chat.memory.hint': "O que o bot deve lembrar sobre vocês? Isso entra em todas as próximas respostas.",
      'chat.error.empty_reply': "O bot devolveu uma resposta vazia. Toque em regerar ou tente de novo.",
      'home.sub': "Com quem você quer estar hoje?",
      'home.search_ph': "Buscar personagens, temas, tags…",
      'chip.all': "Todos",
      'chip.girlfriend': "💕 Namoradas",
      'chip.everyday': "🏠 Cotidiano",
      'chip.hot': "🔥 Safados",
      'chip.nudes': "🍑 Nudes",
      'chip.romance': "Romance",
      'chip.mafia': "Máfia",
      'chip.vampire': "Vampiro",
      'chip.fantasy': "Fantasia",
      'chip.mine': "Meus"
    },
    en: {
      'me.about': "v5.4.5 · 18+ only · All characters are fictional adults. Chats and images are stored only on this device.",
      'splash.sub': "Unfiltered companions",
      'age.sub': "Unfiltered companions, stories and art",
      'age.text': "This app is for adults only. Everything here is fictional. All characters are adults (18 or older). Explicit conversations and NSFW image generation are enabled by default.",
      'welcome.tag': "Unfiltered companions — your way.",
      'chat.memory.hint': "What should the bot remember about you two? This goes into every next reply.",
      'chat.error.empty_reply': "The bot returned an empty reply. Tap regenerate or try again.",
      'home.sub': "Who do you want to be with today?",
      'home.search_ph': "Search characters, themes, tags…",
      'chip.all': "All",
      'chip.girlfriend': "💕 Girlfriends",
      'chip.everyday': "🏠 Everyday",
      'chip.hot': "🔥 Hot",
      'chip.nudes': "🍑 Nudes",
      'chip.romance': "Romance",
      'chip.mafia': "Mafia",
      'chip.vampire': "Vampire",
      'chip.fantasy': "Fantasy",
      'chip.mine': "Mine"
    },
    es: {
      'me.about': "v5.4.5 · Solo +18 · Todos los personajes son adultos ficticios. Conversaciones e imágenes se guardan solo en tu dispositivo.",
      'splash.sub': "Compañías sin filtro",
      'age.sub': "Compañías sin filtro, historias y arte",
      'age.text': "Esta app es solo para adultos. Todo aquí es ficción. Todos los personajes son adultos (18 años o más). Las conversaciones explícitas y la generación de imágenes sexuales (+18) vienen activadas por defecto.",
      'welcome.tag': "Compañías sin filtro — a tu manera.",
      'chat.memory.hint': "¿Qué debe recordar el bot sobre ustedes? Esto entra en todas las próximas respuestas.",
      'chat.error.empty_reply': "El bot devolvió una respuesta vacía. Toca regenerar o inténtalo de nuevo.",
      'home.sub': "¿Con quién quieres estar hoy?",
      'home.search_ph': "Buscar personajes, temas, etiquetas…",
      'chip.all': "Todos",
      'chip.girlfriend': "💕 Novias",
      'chip.everyday': "🏠 Cotidiano",
      'chip.hot': "🔥 Calientes",
      'chip.nudes': "🍑 Desnudos",
      'chip.romance': "Romance",
      'chip.mafia': "Mafia",
      'chip.vampire': "Vampiro",
      'chip.fantasy': "Fantasía",
      'chip.mine': "Míos"
    }
  };
  window.HOLLY_I18N = window.HOLLY_I18N || {};
  Object.keys(extra).forEach(function (lg) {
    var base = window.HOLLY_I18N[lg] || (window.HOLLY_I18N[lg] = {});
    Object.keys(extra[lg]).forEach(function (k) { base[k] = extra[lg][k]; });
  });
})();
