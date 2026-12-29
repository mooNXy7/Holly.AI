// Holly.Ai v5.4.7 — AI Horde: long queue wait, optional API key and new models.
(function () {
  var extra = {
    pt: {
      'me.about': "v5.4.7 · Só para +18 · Todos os personagens são adultos fictícios. Conversas e imagens ficam salvas apenas no seu aparelho.",
      'me.horde_key': "Chave do AI Horde (opcional)",
      'me.horde_key_hint': "Sem chave, o Horde usa a fila anônima: prioridade mínima e cota compartilhada com todos os anônimos. Crie uma conta grátis em aihorde.net/register e cole a chave aqui — a fila fica só sua e anda mais rápido.",
      'me.horde_hint': "Workers da comunidade. A chave anônima tem prioridade mínima e divide a cota com todos os anônimos; com a chave grátis de aihorde.net/register a fila anda mais rápido.",
      'me.horde_img_hint': "O app acompanha a posição na fila e espera o tempo que precisar, mostrando a previsão em minutos. Dá para cancelar quando quiser.",
      'prog.horde_processing': "Um worker pegou seu pedido — renderizando…",
      'prog.horde_retry': "Horde ocupado — tentando de novo em {s}s…",
      'prog.queue_min': "Na fila — posição {pos} · previsão ~{eta} min",
      'err.horde_img_faulted': "A geração do Horde falhou. Tente outro modelo ou de novo.",
      'err.horde_img_slow': "O pedido passou de 1 hora na fila do Horde. Tente um modelo mais rápido ou use Pollinations.",
      'err.horde_img_expired': "O pedido expirou no Horde. Envie de novo.",
      'err.horde_img_no_worker': "Nenhum worker consegue gerar esse modelo agora. Escolha outro modelo do Horde ou use Pollinations.",
      'err.horde_img_anon_busy': "O Horde recusou por limite anônimo (todos os anônimos dividem a mesma cota). Tente de novo em instantes ou use uma chave grátis em aihorde.net/register.",
      'err.horde_img_rate_limit': "O Horde está limitando os pedidos agora. Tente de novo em instantes."
    },
    en: {
      'me.about': "v5.4.7 · 18+ only · All characters are fictional adults. Chats and images are stored only on this device.",
      'me.horde_key': "AI Horde API key (optional)",
      'me.horde_key_hint': "Without a key, Horde puts you in the anonymous queue: lowest priority and a quota shared with every anonymous user. Create a free account at aihorde.net/register and paste the key here — your own queue moves faster.",
      'me.horde_hint': "Community workers. The anonymous key has the lowest priority and shares its quota with all anonymous users; a free key from aihorde.net/register moves you faster.",
      'me.horde_img_hint': "The app tracks queue position and waits as long as it takes, showing the estimate in minutes. Cancel whenever you want.",
      'prog.horde_processing': "A worker picked up your request — rendering…",
      'prog.horde_retry': "Horde busy — retrying in {s}s…",
      'prog.queue_min': "In queue — position {pos} · ~{eta} min estimate",
      'err.horde_img_faulted': "Horde generation failed. Try another model or try again.",
      'err.horde_img_slow': "The request sat in the Horde queue for over an hour. Try a faster model or use Pollinations.",
      'err.horde_img_expired': "The Horde request expired. Send it again.",
      'err.horde_img_no_worker': "No worker can generate this model right now. Pick another Horde model or use Pollinations.",
      'err.horde_img_anon_busy': "Horde refused it on the anonymous limit (all anonymous users share one quota). Try again shortly or use a free key from aihorde.net/register.",
      'err.horde_img_rate_limit': "Horde is rate-limiting requests right now. Try again shortly."
    },
    es: {
      'me.about': "v5.4.7 · Solo +18 · Todos los personajes son adultos ficticios. Conversaciones e imágenes se guardan solo en tu dispositivo.",
      'me.horde_key': "Clave de AI Horde (opcional)",
      'me.horde_key_hint': "Sin clave, Horde usa la cola anónima: prioridad mínima y cuota compartida con todos los anónimos. Crea una cuenta gratis en aihorde.net/register y pega la clave aquí — tu cola avanza más rápido.",
      'me.horde_hint': "Workers de la comunidad. La clave anónima tiene prioridad mínima y comparte la cuota con todos los anónimos; con la clave gratis de aihorde.net/register la cola avanza más rápido.",
      'me.horde_img_hint': "La app sigue la posición en la cola y espera el tiempo que haga falta, mostrando la previsión en minutos. Puedes cancelar cuando quieras.",
      'prog.horde_processing': "Un worker tomó tu pedido — renderizando…",
      'prog.horde_retry': "Horde ocupado — reintentando en {s}s…",
      'prog.queue_min': "En cola — posición {pos} · previsión ~{eta} min",
      'err.horde_img_faulted': "La generación de Horde falló. Prueba otro modelo o inténtalo de nuevo.",
      'err.horde_img_slow': "El pedido pasó más de 1 hora en la cola de Horde. Prueba un modelo más rápido o usa Pollinations.",
      'err.horde_img_expired': "El pedido expiró en Horde. Envíalo de nuevo.",
      'err.horde_img_no_worker': "Ningún worker puede generar ese modelo ahora. Elige otro modelo de Horde o usa Pollinations.",
      'err.horde_img_anon_busy': "Horde lo rechazó por el límite anónimo (todos los anónimos comparten la misma cuota). Inténtalo en unos segundos o usa una clave gratis de aihorde.net/register.",
      'err.horde_img_rate_limit': "Horde está limitando los pedidos ahora. Inténtalo en unos segundos."
    }
  };
  window.HOLLY_I18N = window.HOLLY_I18N || {};
  Object.keys(extra).forEach(function (lg) {
    var base = window.HOLLY_I18N[lg] || (window.HOLLY_I18N[lg] = {});
    Object.keys(extra[lg]).forEach(function (k) { base[k] = extra[lg][k]; });
  });
})();
