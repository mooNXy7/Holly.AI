// Holly.Ai v5.4.10 — polimento: select do app, loader coração, imagem em segundo plano.
(function () {
  var extra = {
    pt: {
      'imagine.background': 'Segundo plano',
      'imagine.bg_pill': 'Gerando imagem em segundo plano',
      'imagine.bg_done': 'Sua imagem está pronta',
      'imagine.bg_error': 'Não deu pra gerar a imagem',
      'imagine.bg_open': 'Toque para ver',
      'me.about': "v5.4.10 · Só para +18 · Todos os personagens são adultos fictícios. Conversas e imagens ficam salvas apenas no seu aparelho."
    },
    en: {
      'imagine.background': 'Background',
      'imagine.bg_pill': 'Generating image in background',
      'imagine.bg_done': 'Your image is ready',
      'imagine.bg_error': "Couldn't generate the image",
      'imagine.bg_open': 'Tap to view',
      'me.about': "v5.4.10 · 18+ only · All characters are fictional adults. Chats and images stay on your device only."
    },
    es: {
      'imagine.background': 'Segundo plano',
      'imagine.bg_pill': 'Generando imagen en segundo plano',
      'imagine.bg_done': 'Tu imagen está lista',
      'imagine.bg_error': 'No se pudo generar la imagen',
      'imagine.bg_open': 'Toca para ver',
      'me.about': "v5.4.10 · Solo para +18 · Todos los personajes son adultos ficticios. Las conversaciones e imágenes se guardan solo en tu dispositivo."
    }
  };
  window.HOLLY_I18N = window.HOLLY_I18N || {};
  Object.keys(extra).forEach(function (lg) {
    var base = window.HOLLY_I18N[lg] || (window.HOLLY_I18N[lg] = {});
    Object.keys(extra[lg]).forEach(function (k) { base[k] = extra[lg][k]; });
  });
})();
