// Holly.Ai v5.4.9 — AI Horde image download fix + immersive fullscreen.
(function () {
  var extra = {
    pt: {
      'me.about': "v5.4.9 · Só para +18 · Todos os personagens são adultos fictícios. Conversas e imagens ficam salvas apenas no seu aparelho."
    },
    en: {
      'me.about': "v5.4.9 · 18+ only · All characters are fictional adults. Chats and images stay on your device only."
    },
    es: {
      'me.about': "v5.4.9 · Solo para +18 · Todos los personajes son adultos ficticios. Las conversaciones e imágenes se guardan solo en tu dispositivo."
    }
  };
  window.HOLLY_I18N = window.HOLLY_I18N || {};
  Object.keys(extra).forEach(function (lg) {
    var base = window.HOLLY_I18N[lg] || (window.HOLLY_I18N[lg] = {});
    Object.keys(extra[lg]).forEach(function (k) { base[k] = extra[lg][k]; });
  });
})();
