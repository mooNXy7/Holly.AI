// Holly.Ai v5.4.6 — chat bubble actions (voice + regenerate) and version label.
(function () {
  var extra = {
    pt: {
      'me.about': "v5.4.6 · Só para +18 · Todos os personagens são adultos fictícios. Conversas e imagens ficam salvas apenas no seu aparelho.",
      'chat.act_speak': "Ouvir em voz alta",
      'chat.act_regen': "Gerar outra resposta"
    },
    en: {
      'me.about': "v5.4.6 · 18+ only · All characters are fictional adults. Chats and images are stored only on this device.",
      'chat.act_speak': "Read aloud",
      'chat.act_regen': "Regenerate reply"
    },
    es: {
      'me.about': "v5.4.6 · Solo +18 · Todos los personajes son adultos ficticios. Conversaciones e imágenes se guardan solo en tu dispositivo.",
      'chat.act_speak': "Leer en voz alta",
      'chat.act_regen': "Generar otra respuesta"
    }
  };
  window.HOLLY_I18N = window.HOLLY_I18N || {};
  Object.keys(extra).forEach(function (lg) {
    var base = window.HOLLY_I18N[lg] || (window.HOLLY_I18N[lg] = {});
    Object.keys(extra[lg]).forEach(function (k) { base[k] = extra[lg][k]; });
  });
})();
