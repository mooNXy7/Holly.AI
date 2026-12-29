// Per-character "phone" engine: relationship-aware WhatsApp / Google / Instagram / Notes / Calls.
// Pools: phone_data_pt.js / phone_data_en.js / phone_data_es.js (window.HOLLY_PHONE_DB).
(function () {
  'use strict';

  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  // {a|o} -> first when gender===true (feminine), second otherwise
  function gsel(str, female) {
    return String(str).replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (m, a, b) { return female ? a : b; });
  }
  function gpick(str, female) {
    var s = String(str);
    if (s.indexOf('|') < 0) return s;
    var p = s.split('|');
    return female ? p[0] : p[1];
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function makeRng(seed) {
    var x = seed >>> 0;
    return function () { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function norm(s) {
    try { s = String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { s = String(s); }
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function shuffled(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var FEMALE_LEGACY = { 'toxic-girlfriend': 1, 'aoi': 1, 'lara': 1, 'seina': 1, 'popular-girl': 1 };
  var MALE_LEGACY = {
    'alexander': 1, 'damyan': 1, 'robber': 1, 'axel': 1, 'dante': 1, 'mafia-husband': 1, 'nick': 1,
    'ayden': 1, 'vampire': 1, 'alex': 1, 'gamer-boyfriend': 1, 'noah': 1, 'haru': 1, 'panic-attack': 1,
    'silas': 1, 'soren': 1
  };

  function isFemale(c) {
    var id = String(c.id || '');
    if (id.indexOf('hot-') === 0) return true;
    if (id.indexOf('custom_') === 0 || c.custom) {
      if (c.gender === 'female') return true;
      if (c.gender === 'male') return false;
      if (typeof c.female === 'boolean') return c.female;
      var txt = ((c.brief || '') + ' ' + (c.greeting || '') + ' ' + (c.persona || '') + ' ' + (c.physical || '') + ' ' + (c.feelings || '') + ' ' + (c.moments || '')).toLowerCase();
      var f = (txt.match(/\b(ela|mulher|garota|menina|esposa|namorada|amiga|sogra|cunhada|mãe|irmã|loira|morena|ruiva|buceta|seios|bunda|gostosa)\b/g) || []).length;
      var m = (txt.match(/\b(ele|homem|garoto|marido|namorado|amigo|primo|pau|cock|guy)\b/g) || []).length;
      // check the character's own name/brief for a masculine self-description
      var selfTxt = ((c.brief || '') + ' ' + (c.persona || '')).toLowerCase();
      var mself = (selfTxt.match(/\b(homem|garoto|rapaz|marido|namorado|menino|pai|irmão|tio|primo|ele é)\b/g) || []).length;
      if (mself > 0 && f <= mself) return false;
      if (m > f + 1) return false;
      return f >= m;
    }
    if (FEMALE_LEGACY[id]) return true;
    if (MALE_LEGACY[id]) return false;
    return true;
  }
  window.hollyIsFemale = isFemale;

  // Explicit role map: what each bot actually is in relation to the user.
  var IDMAP = {
    'hot-namorada-anal': ['partner'],
    'hot-esposa': ['partner'],
    'hot-esposa-querendo': ['partner'],
    'hot-esposa-vergonha': ['partner'],
    'hot-amiga-banho': ['fwb'],
    'hot-vizinha-janela': ['fwb'],
    'hot-sentar-na-cara': ['fwb'],
    'hot-loira-onlyfans': ['creator'],
    'hot-chefe-mesa': ['work'],
    'hot-enfermeira': ['fwb'],
    'hot-professora': ['fwb'],
    'hot-ex-namorada': ['ex'],
    'hot-amiga-mae': ['fwb'],
    'hot-garota-luxo': ['escort'],
    'hot-egirl-call': ['creator'],
    'hot-cunhada': ['affair', 'irma', 'cunhado'],
    'hot-massagista': ['fwb'],
    'hot-personal': ['fwb'],
    'hot-atriz-porno': ['fwb'],
    'hot-milf': ['fwb'],
    'hot-loira-praia': ['fwb'],
    'hot-morena-funk': ['fwb'],
    'hot-gostosa-academia': ['fwb'],
    'hot-ruiva-escritorio': ['work'],
    'hot-asiatica-massagem': ['fwb'],
    'hot-sogra': ['affair', 'filha', 'genro'],
    'hot-amiga-carro': ['fwb'],
    'hot-esposa-amigo': ['affair', 'marido', 'amigo_do_marido'],
    'hot-amiga-faculdade': ['fwb'],
    'hot-amiga-piscina': ['fwb'],
    'hot-amiga-melhor': ['fwb'],
    'hot-vizinha-varanda': ['fwb'],
    'hot-esposa-corno': ['affair', 'marido', 'vizinho'],
    'hot-amiga-bebada': ['fwb'],
    'hot-colega-trabalho': ['work'],
    'hot-amiga-banho-junta': ['fwb'],
    'mafia-husband': ['partner'],
    'toxic-girlfriend': ['partner'],
    'gamer-boyfriend': ['partner'],
    'noah': ['partner'],
    'haru': ['partner'],
    'popular-girl': ['partner'],
    'soren': ['ex']
  };

  var KINKS = [
    ['face', /sentar[ -]na[ -]cara/i],
    ['anal', /\banal\b/i],
    ['shower', /banho|chuveiro/i],
    ['car', /carro|volante|carona/i],
    ['pool', /piscina|praia|veraneio|biqu[ií]ni|varanda/i],
    ['office', /escrit[oó]rio|reuni[aã]o|colega de trabalho|chefe|mesa/i],
    ['gym', /academia|personal|treino|fitness|malhar/i],
    ['college', /faculdade|aula/i],
    ['massage', /massagista|massagem/i],
    ['nurse', /enfermeira|plant[aã]o|hospital/i],
    ['party', /beb[aá]da|bêbada|festa|vinho|drunk|borrach/i],
    ['neighbor', /vizinha|varanda|janela|neighbor|vecin/i],
    ['creator', /onlyfans|privacy|pack|egirl|e-girl|atriz|porn|creator/i],
    ['milf', /milf|madura|sogra|mãe da amiga|amiga-mae/i],
    ['four', /de quatro|quatro|bunda arrebitada/i]
  ];

  function metaOf(c) {
    var id = String(c.id || '');
    var txt = (id + ' ' + (c.brief || '') + ' ' + (c.persona || '') + ' ' + (c.tags || []).join(' ') + ' ' +
      (c.profession || '') + ' ' + (c.physical || '') + ' ' + (c.feelings || '') + ' ' + (c.moments || '') + ' ' +
      (c.scenario || '') + ' ' + (c.speech || '') + ' ' + (c.theme || '')).toLowerCase();
    var m = { family: 'fwb', hidden: '', theme: '', prof: '', kink: '', userRelKey: '' };

    if (c.rel && /^(fwb|partner|affair|ex|work|creator|escort)$/.test(String(c.rel))) {
      m.family = String(c.rel);
      if (m.family === 'affair') {
        if (/sogra/.test(txt)) { m.hidden = 'filha'; m.userRelKey = 'genro'; }
        else if (/cunhada/.test(txt)) { m.hidden = 'irma'; m.userRelKey = 'cunhado'; }
        else { m.hidden = 'marido'; }
      }
    } else if (IDMAP[id]) {
      m.family = IDMAP[id][0];
      if (IDMAP[id][1]) m.hidden = IDMAP[id][1];
      if (IDMAP[id][2]) m.userRelKey = IDMAP[id][2];
    } else if (id.indexOf('custom_') === 0 || c.custom) {
      if (/sogra/.test(txt)) { m.family = 'affair'; m.hidden = 'filha'; m.userRelKey = 'genro'; }
      else if (/cunhada/.test(txt)) { m.family = 'affair'; m.hidden = 'irma'; m.userRelKey = 'cunhado'; }
      else if (/esposa do|esposa de outro|amante|casada|trai[cç]|corno/.test(txt)) { m.family = 'affair'; m.hidden = 'marido'; }
      else if (/namorad|espos|noiv|marido/.test(txt)) m.family = 'partner';
      else if (/\bex\b|ex-namor|ex namor/.test(txt)) m.family = 'ex';
      else if (/onlyfans|privacy|pack|criadora|influencer|egirl/.test(txt)) m.family = 'creator';
      else if (/acompanhante|garota de programa|\bescort\b/.test(txt)) m.family = 'escort';
      else if (/chefe|colega|escrit[oó]rio|reuni[aã]o/.test(txt)) m.family = 'work';
      else m.family = 'fwb';
    }

    if (c.theme && /^(vampire|mafia|fantasy|gamer|billionaire|toxic|wife)$/.test(String(c.theme))) m.theme = String(c.theme);
    else if (/vampir/.test(txt)) m.theme = 'vampire';
    else if (/m[aá]fia|criminal|mafia|robber|roub/.test(txt)) m.theme = 'mafia';
    else if (/fantasy|god of death|deus da morte|god\b|deusa/.test(txt)) m.theme = 'fantasy';
    else if (/gamer|streamer|youtuber/.test(txt)) m.theme = 'gamer';
    else if (/billionaire|bilion|bilion[aá]ri/.test(txt)) m.theme = 'billionaire';
    else if (/esposa|casada|wife|husband|marido/.test(txt)) m.theme = 'wife';
    else if (/toxic|manipul|ciument|jealous/.test(txt)) m.theme = 'toxic';

    if (/enfermeira|plant[aã]o|hospital|nurse/.test(txt)) m.prof = 'nurse';
    else if (/professora|teacher/.test(txt)) m.prof = 'teacher';
    else if (/massagista|massagem|massage/.test(txt)) m.prof = 'massage';
    else if (/personal|academia|gym|fitness/.test(txt)) m.prof = 'gym';
    else if (/chefe|boss/.test(txt)) m.prof = 'boss';
    else if (/colega|escrit[oó]rio|reuni[aã]o|office/.test(txt)) m.prof = 'office';
    else if (/onlyfans|privacy|egirl|atriz|porn|creator|pack/.test(txt)) m.prof = 'creator';
    else if (/faculdade|college/.test(txt)) m.prof = 'college';
    else if (/motel|hotel|garota de programa|acompanhante|escort/.test(txt)) m.prof = 'escort';

    for (var i = 0; i < KINKS.length; i++) {
      if (KINKS[i][1].test(txt) && !m.kink) m.kink = KINKS[i][0];
    }
    return m;
  }
  window.hollyPhoneMeta = metaOf;

  // For male bots: turn leftover feminine self-words masculine and user references feminine.
  var MALE_FIX = {
    pt: [
      [/\bcalcinha(s)?\b/g, 'cueca$1'], [/\bbuceta\b/g, 'pau'], [/\bbiqu[ií]ni\b/g, 'sunga'], [/\blingerie\b/g, 'cueca'],
      [/\bpelada(s)?\b/g, 'pelado$1'], [/\bnua(s)?\b/g, 'nu$1'], [/\bmolhad[ao]s?\b/g, 'molhado'],
      [/\bdeitad[ao]\b/g, 'deitado'], [/\bpront[ao]\b/g, 'pronto'], [/\bsozinh[ao]\b/g, 'sozinho'],
      [/\bsentad[ao]\b/g, 'sentado'], [/\bsafad[ao]\b/g, 'safado'], [/\bgostosa(s)?\b/g, 'gostoso$1'],
      [/\bbêbada\b/g, 'bêbado'], [/\bcansad[ao]\b/g, 'cansado'], [/\btoda(s)?\b/g, 'todo$1'],
      [/\bele\b/g, 'ela'], [/\bEle\b/g, 'Ela'], [/\bdele\b/g, 'dela'], [/\bDele\b/g, 'Dela'],
      [/\bnamorado\b/g, 'namorada'], [/\bNamorado\b/g, 'Namorada'], [/\bum gostoso\b/g, 'uma gostosa']
    ],
    es: [
      [/\bbragas\b/g, 'calzoncillos'], [/\bco[ñn]o\b/g, 'polla'], [/\bbikini\b/g, 'bañador'], [/\blencer[ií]a\b/g, 'ropa interior'],
      [/\bdesnuda(s)?\b/g, 'desnudo$1'], [/\bmojada(s)?\b/g, 'mojado$1'], [/\bsola(s)?\b/g, 'solo$1'],
      [/\blista(s)?\b/g, 'listo$1'], [/\bcansada(s)?\b/g, 'cansado$1'], [/\btoda(s)?\b/g, 'todo$1'],
      [/\bcaliente\b/g, 'caliente'], [/\bél\b/g, 'ella'], [/\bÉl\b/g, 'Ella'], [/\bde él\b/g, 'de ella'],
      [/\bnovio\b/g, 'novia'], [/\bNovio\b/g, 'Novia'], [/\bun buenorro\b/g, 'una buena']
    ],
    en: [
      [/\bhe\b/g, 'she'], [/\bHe\b/g, 'She'], [/\bhim\b/g, 'her'], [/\bHim\b/g, 'Her'], [/\bhis\b/g, 'her'],
      [/\bboyfriend\b/g, 'girlfriend'], [/\bBoyfriend\b/g, 'Girlfriend']
    ]
  };
  function maleFix(str, lang) {
    var rules = MALE_FIX[lang];
    if (!rules) return str;
    var out = String(str);
    for (var i = 0; i < rules.length; i++) out = out.replace(rules[i][0], rules[i][1]);
    return out;
  }
  // Gender-aware template fill for other modules (chat opener variations, etc.).
  window.hollyGenderText = function (str, female, lang) {
    var o = gsel(str, !!female);
    return female ? o : maleFix(o, lang);
  };

  window.hollyPhoneData = function (c, lang, userName) {
    var DB = (window.HOLLY_PHONE_DB || {});
    var L = DB[lang] || DB.pt;
    if (!L) return { contacts: [], threads: [], posts: [], searches: [], notes: [], calls: [], today: '', yesterday: '', callLabels: {} };
    var meta = metaOf(c);
    var F = (L.fam && L.fam[meta.family]) || L.fam.fwb;
    var fem = isFemale(c);
    var rng = makeRng(hash(String(c.id || c.name || 'holly')) + (lang === 'pt' ? 0 : lang === 'en' ? 7919 : 104729));
    var pick = function (arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; };
    var vars = {};
    function botLine(s) { var o = fill(gsel(s, fem), vars); return fem ? o : maleFix(o, lang); }
    function userLine(s) { return fill(gsel(s, !fem), vars); }
    function contactLine(s, gender) { return fill(gsel(s, gender), vars); }
    function igTpl(s) {
      if (s == null) return '';
      var t = String(s).replace(/~\{([^{}|]*)\|([^{}]*)\}/g, function (m, a, b) { return !fem ? a : b; });
      return botLine(t);
    }

    var uname = String(userName || '').trim();
    if (/^(você|voce|you|tú|tu|yo)$/i.test(uname)) uname = '';
    vars = {
      name: c.name || '',
      user: uname || L.anonUser,
      hidden: (L.hidden[meta.hidden] && L.hidden[meta.hidden].label) || ''
    };
    var hiddenLabel = vars.hidden || (L.hidden && L.hidden.marido && L.hidden.marido.label) || '';

    // contacts
    var contactNames = shuffled(L.names, rng);
    var contacts = [];
    var usedNames = {};
    function addContact(name, relation, emoji, hue) {
      contacts.push({ name: name, relation: relation, emoji: emoji || String(name).charAt(0), hue: hue == null ? Math.floor(rng() * 360) : hue });
      usedNames[name] = 1;
    }
    function nextName(pool) {
      for (var i = 0; i < pool.length; i++) if (!usedNames[pool[i]]) return pool[i];
      return pool[0];
    }
    var userLabel = fill(gsel(pick(F.userLabels), !fem), vars);
    var relRaw = gsel(F.userRel, !fem);
    var relTxt = meta.userRelKey && L.relations && L.relations[meta.userRelKey]
      ? L.relations[meta.userRelKey]
      : (relRaw.indexOf('|') >= 0 ? relRaw.split('|')[fem ? 0 : 1] : relRaw);
    addContact(userLabel, relTxt, '💖', 330);

    var friendName = nextName(F.friendNames || contactNames);
    addContact(friendName, gsel(F.friendRel, true), undefined, 280);

    var extraName = null;
    if (meta.family === 'affair') {
      extraName = nextName(L.hidden[meta.hidden].names || contactNames);
      addContact(extraName, hiddenLabel, meta.hidden === 'marido' ? '💍' : '👤', 20);
    } else if (F.extraRel && F.extraNames) {
      extraName = nextName(F.extraNames);
      addContact(extraName, gsel(F.extraRel, true), undefined, 200);
    }
    var otherPool = contactNames.slice(0, 8).map(function (n) { return { name: n, relation: gsel(pick(L.genericRelations), true), hue: Math.floor(rng() * 360) }; });
    otherPool.forEach(function (o) { if (contacts.length < 8) contacts.push(o); });

    // threads
    var threads = [];
    function mkThread(contact, script, contactGender) {
      var hour = 19 + Math.floor(rng() * 5);
      var minute = Math.floor(rng() * 55);
      var msgs = script.map(function (row, idx) {
        var tot = minute + idx * 3;
        var txt = row[0] === 'me' ? botLine(row[1]) : contactLine(row[1], contactGender);
        return { me: row[0] === 'me', text: txt, time: pad((hour + Math.floor(tot / 60)) % 24) + ':' + pad(tot % 60) };
      });
      var lastMsg = msgs[msgs.length - 1];
      return { contact: contact, last: lastMsg.text, time: lastMsg.time, msgs: msgs };
    }
    threads.push(mkThread(contacts[0], pick(F.userScripts), !fem));
    threads.push(mkThread(contacts[1], pick(F.friendScripts), true));
    if (meta.family === 'affair') {
      threads.push(mkThread(contacts[2], pick(L.hidden[meta.hidden].scripts), meta.hidden !== 'marido'));
      if (F.extraScripts && F.extraScripts.length) {
        var gossip = { name: nextName(F.extraNames || contactNames), relation: gsel(F.extraRel || L.genericRelations[0], true), emoji: '🤫', hue: Math.floor(rng() * 360) };
        contacts.push(gossip);
        threads.push(mkThread(gossip, pick(F.extraScripts), true));
      }
    } else if (F.extraScripts && F.extraScripts.length && extraName) {
      threads.push(mkThread(contacts[2], pick(F.extraScripts), true));
    }

    // google searches (written by the bot)
    var queryPool = (F.google || []).slice();
    if (meta.prof && L.prof[meta.prof]) queryPool = queryPool.concat(L.prof[meta.prof].q || []);
    if (meta.kink && L.kinks[meta.kink]) queryPool.push(L.kinks[meta.kink].q);
    if (meta.theme && L.themes[meta.theme] && L.themes[meta.theme].q) queryPool.push(L.themes[meta.theme].q);
    var querySet = {}, queries = [];
    shuffled(queryPool, rng).forEach(function (q) {
      q = botLine(q);
      if (!querySet[q] && queries.length < 5) { querySet[q] = 1; queries.push(q); }
    });
    var searches = queries.map(function (q) {
      var titles = shuffled(L.resT, rng).slice(0, 3);
      var snips = shuffled(L.resS, rng);
      var slugQ = norm(q).slice(0, 28);
      var results = titles.map(function (title, idx) {
        return {
          title: fill(title, { q: q }),
          url: 'https://' + (idx === 0 ? 'www' : (idx === 1 ? 'blog' : 'forum')) + '.' + slugQ + '.com/' + (idx === 0 ? 'resultados' : (idx === 1 ? 'guia' : 'topico')),
          snippet: fill(snips[idx % snips.length], { q: q })
        };
      });
      return { q: q, results: results };
    });

    // instagram
    var slug = norm(c.name || 'holly').replace(/-/g, '');
    var handle = '@' + (slug || 'holly') + '_' + (100 + Math.floor(rng() * 890));
    var igRng = makeRng(hash('ig:' + String(c.id || c.name || 'holly')) + (lang === 'pt' ? 0 : (lang === 'en' ? 3571 : 7919)));
    vars.slug = slug;
    var igX = ((window.HOLLY_PHONE_IG || {})[lang]) || ((window.HOLLY_PHONE_IG || {}).pt) || {};
    var famIg = (igX.fam && igX.fam[meta.family]) || {};
    var profIg = (igX.prof && igX.prof[meta.prof]) || {};
    var themeIg = (igX.themes && igX.themes[meta.theme]) || {};
    function fmtCount(n, lg) {
      if (lg === 'en') {
        if (n >= 1000000) return String(Math.round(n / 100000) / 10).replace(/\.0$/, '') + 'M';
        if (n >= 1000) return String(Math.round(n / 100) / 10).replace(/\.0$/, '') + 'K';
        return String(n);
      }
      if (n >= 1000000) return String(Math.round(n / 100000) / 10).replace('.', ',') + ' mi';
      if (n >= 1000) return String(Math.round(n / 100) / 10).replace('.', ',') + ' mil';
      return String(n);
    }
    var caps = (F.captions || []).slice();
    if (meta.kink && L.kinks[meta.kink] && L.kinks[meta.kink].c) caps.push(L.kinks[meta.kink].c);
    if (meta.theme && L.themes[meta.theme] && L.themes[meta.theme].c) caps.push(L.themes[meta.theme].c);
    var igEmojis = igX.emojis || ['✨'];
    var igWhen = igX.when || [''];
    var igComments = igX.comments || [];
    var igCommentNames = igX.commentNames || [];
    var posts = shuffled(caps, rng).slice(0, 6).map(function (cap, idx) {
      var cmUsers = shuffled(igCommentNames, igRng);
      var cmTexts = shuffled(igComments, igRng);
      var cmCount = 2 + Math.floor(igRng() * 2);
      var comments = [];
      for (var ci = 0; ci < cmCount && ci < cmUsers.length && ci < cmTexts.length; ci++) {
        comments.push({ user: cmUsers[ci], text: igTpl(cmTexts[ci]) });
      }
      return {
        caption: botLine(cap),
        likes: 800 + Math.floor(igRng() * 14000),
        comments: comments,
        when: igWhen[idx % igWhen.length] || '',
        emoji: igEmojis[Math.floor(igRng() * igEmojis.length)] || '✨',
        hue: Math.floor(igRng() * 360)
      };
    });
    var useProfCat = !!(profIg.cat && (meta.family === 'fwb' || meta.family === 'work' || meta.family === 'college' || !famIg.cat));
    var igCategory = igTpl((useProfCat ? profIg.cat : (famIg.cat || profIg.cat)) || igX.defaultCat || '');
    var famLines = (famIg.bio || []).map(igTpl);
    var profLine = (profIg.bio && meta.prof !== 'creator') ? igTpl(profIg.bio) : '';
    var bioLines = famLines.slice();
    if (profLine && useProfCat) bioLines.splice(1, 0, profLine);
    else if (profLine && bioLines.indexOf(profLine) < 0) bioLines.push(profLine);
    if (themeIg.bio) {
      var themeLine = igTpl(themeIg.bio);
      if (bioLines.indexOf(themeLine) < 0) bioLines.push(themeLine);
    }
    if (!bioLines.length) bioLines = (igX.fallbackBio || []).map(igTpl);
    bioLines = bioLines.slice(0, 3);
    var igLink = famIg.link ? igTpl(famIg.link) : '';
    var hlDefs = [];
    function addHl(label, emoji) {
      if (!label) return;
      var lab = igTpl(label);
      for (var hi = 0; hi < hlDefs.length; hi++) if (hlDefs[hi].label === lab) return;
      hlDefs.push({ label: lab, emoji: emoji || '✨', hue: Math.floor(igRng() * 360) });
    }
    (famIg.highlights || []).forEach(function (h) { addHl(h[0], h[1]); });
    (igX.highlightsPool || []).forEach(function (h) { if (hlDefs.length < 5) addHl(h[0], h[1]); });
    var igRnd = function (a, b) { return a + Math.floor(igRng() * (b - a + 1)); };
    var followerCount, postCount, followingCount;
    if (meta.family === 'creator' || meta.family === 'escort') {
      followerCount = igRnd(38000, 480000); postCount = igRnd(180, 940); followingCount = igRnd(80, 420);
    } else if (meta.family === 'partner') {
      followerCount = igRnd(900, 14000); postCount = igRnd(48, 320); followingCount = igRnd(120, 640);
    } else {
      followerCount = igRnd(600, 24000); postCount = igRnd(36, 520); followingCount = igRnd(110, 890);
    }
    var igData = {
      handle: handle,
      displayName: c.name || '',
      category: igCategory,
      bio: bioLines,
      link: igLink,
      verified: !!(meta.prof === 'creator' || meta.family === 'creator' || igRng() < 0.22),
      counts: {
        posts: postCount, followers: followerCount, following: followingCount,
        postsText: fmtCount(postCount, lang),
        followersText: fmtCount(followerCount, lang),
        followingText: fmtCount(followingCount, lang)
      },
      highlights: hlDefs,
      posts: posts
    };
    var bio = (c.brief || '');
    if (meta.family === 'creator' || meta.prof === 'creator') bio += ' · ' + (L.creatorBio || '');

    // notes
    var notePool = (F.notes || []).slice();
    if (meta.kink && L.kinks[meta.kink] && L.kinks[meta.kink].n) notePool.unshift(L.kinks[meta.kink].n);
    if (meta.theme && L.themes[meta.theme] && L.themes[meta.theme].n) notePool.unshift(L.themes[meta.theme].n);
    if (meta.prof && L.prof[meta.prof] && L.prof[meta.prof].n) notePool.unshift(pick(L.prof[meta.prof].n));
    var notes = shuffled(notePool, rng).slice(0, 4).map(function (n) {
      return { title: botLine(n.t), body: botLine(n.b) };
    });

    // calls
    var calls = [];
    var callContacts = [userLabel, friendName];
    if (extraName) callContacts.push(extraName);
    callContacts = callContacts.concat(shuffled(contactNames, rng).slice(0, 4));
    for (var k = 0; k < 6; k++) {
      var type = k === 3 ? 'miss' : (rng() < 0.55 ? 'in' : 'out');
      var dur = type === 'miss' ? 0 : 12 + Math.floor(rng() * 780);
      calls.push({
        name: callContacts[k % callContacts.length],
        type: type,
        dur: dur,
        when: k < 3 ? L.today : L.yesterday,
        time: pad(9 + Math.floor(rng() * 12)) + ':' + pad(Math.floor(rng() * 60))
      });
    }

    // YouTube watch history + Chrome recent pages (phone_extra_*.js)
    var X = ((window.HOLLY_PHONE_EXTRA || {})[lang]) || ((window.HOLLY_PHONE_EXTRA || {}).pt) || {};
    function domainOf(u) {
      var d = '';
      try { d = new URL(u).hostname; } catch (e) { d = String(u).replace(/^https?:\/\//, '').split('/')[0]; }
      return String(d || '').replace(/^www\./, '');
    }
    var ytItems = [], ytSeen = {};
    function addYt(list) {
      (list || []).forEach(function (e) {
        if (!e || e.length < 5 || ytItems.length >= 8) return;
        var title = botLine(e[0]);
        if (ytSeen[title]) return;
        ytSeen[title] = 1;
        ytItems.push({
          title: title,
          channel: e[1],
          dur: e[2],
          views: e[3],
          when: e[4],
          desc: fill(X.ytDesc || '', { name: c.name || '', title: title, channel: e[1] }),
          comments: X.ytComments || []
        });
      });
    }
    var famFirst = (meta.family === 'affair' || meta.family === 'partner' || meta.family === 'ex');
    if (famFirst) addYt(X.ytFam && X.ytFam[meta.family]);
    addYt(X.ytKink && X.ytKink[meta.kink]);
    addYt(X.ytProf && X.ytProf[meta.prof]);
    addYt(X.ytTheme && X.ytTheme[meta.theme]);
    if (!famFirst) addYt(X.ytFam && X.ytFam[meta.family]);
    var genYt = shuffled(X.ytGeneric || [], rng);
    for (var yi = 0; yi < genYt.length && ytItems.length < 8; yi++) addYt([genYt[yi]]);
    // last resort: cycle other pools if still short
    if (ytItems.length < 8) {
      var extraYt = [];
      ['ytFam', 'ytProf', 'ytKink', 'ytTheme'].forEach(function (k) {
        var grp = X[k] || {};
        Object.keys(grp).forEach(function (g) { (grp[g] || []).forEach(function (e) { extraYt.push(e); }); });
      });
      extraYt = shuffled(extraYt, rng);
      for (var yj = 0; yj < extraYt.length && ytItems.length < 8; yj++) addYt([extraYt[yj]]);
    }

    var chromeItems = [], chromeSeen = {};
    function addChrome(list) {
      (list || []).forEach(function (e) {
        if (!e || e.length < 4 || chromeItems.length >= 8) return;
        var title = botLine(e[0]);
        if (chromeSeen[title]) return;
        chromeSeen[title] = 1;
        var dom = domainOf(e[1]);
        chromeItems.push({
          title: title,
          url: e[1],
          domain: dom,
          when: e[2],
          snippet: botLine(e[3]),
          hue: hash(String(e[1])) % 360,
          initial: (dom.charAt(0) || '?').toUpperCase()
        });
      });
    }
    if (famFirst) addChrome(X.chromeFam && X.chromeFam[meta.family]);
    addChrome(X.chromeKink && X.chromeKink[meta.kink]);
    addChrome(X.chromeProf && X.chromeProf[meta.prof]);
    addChrome(X.chromeTheme && X.chromeTheme[meta.theme]);
    if (!famFirst) addChrome(X.chromeFam && X.chromeFam[meta.family]);
    var genChrome = shuffled(X.chromeGeneric || [], rng);
    for (var ci = 0; ci < genChrome.length && chromeItems.length < 8; ci++) addChrome([genChrome[ci]]);
    if (chromeItems.length < 8) {
      var extraChrome = [];
      ['chromeFam', 'chromeProf', 'chromeKink', 'chromeTheme'].forEach(function (k) {
        var grp = X[k] || {};
        Object.keys(grp).forEach(function (g) { (grp[g] || []).forEach(function (e) { extraChrome.push(e); }); });
      });
      extraChrome = shuffled(extraChrome, rng);
      for (var cj = 0; cj < extraChrome.length && chromeItems.length < 8; cj++) addChrome([extraChrome[cj]]);
    }

    // GPS: places visited recently + who the bot was with
    var gpsItems = [];
    var G = ((window.HOLLY_PHONE_GPS || {})[lang]) || ((window.HOLLY_PHONE_GPS || {}).pt) || { cats: {} };
    var gc = G.cats || {};
    var gcats = ['generic'];
    function addGcat(k) { if (k && gc[k] && gcats.indexOf(k) < 0) gcats.push(k); }
    addGcat(meta.family); addGcat(meta.prof); addGcat(meta.kink); addGcat(meta.theme);
    var gRaw = [], gSeen = {};
    function takeGps(arr, max) {
      var n = 0;
      shuffled((arr || []).slice(), rng).forEach(function (e) {
        if (n >= max || gRaw.length >= 10 || !e || e.length < 3) return;
        if (gSeen[e[0]]) return;
        gSeen[e[0]] = 1; gRaw.push(e); n++;
      });
    }
    for (var gi = 1; gi < gcats.length && gRaw.length < 10; gi++) takeGps(gc[gcats[gi]], 2);
    takeGps(gc.generic, 10 - gRaw.length);
    Object.keys(gc).forEach(function (k) { if (gRaw.length < 10) takeGps(gc[k], 10 - gRaw.length); });
    gRaw = shuffled(gRaw, rng).slice(0, 10);
    var userContact = contacts[0] || { name: uname || '', relation: '' };
    var friendContact = contacts[1] || { name: '', relation: '' };
    var hiddenContact = null;
    if (hiddenLabel) {
      for (var hi = 2; hi < contacts.length; hi++) {
        if (contacts[hi] && contacts[hi].relation === hiddenLabel) { hiddenContact = contacts[hi]; break; }
      }
    }
    var soloWord = fem ? (G.soloF || 'Sozinha') : (G.soloM || 'Sozinho');
    var withUser = { name: uname || userContact.name, rel: userContact.relation, solo: false };
    var withFriend = { name: friendContact.name, rel: friendContact.relation, solo: false };
    var withSolo = { name: soloWord, rel: '', solo: true };
    var withHidden = hiddenContact ? { name: hiddenContact.name, rel: hiddenContact.relation, solo: false } : withSolo;
    function otherWith() {
      if (contacts.length > 2) {
        var oc = contacts[2 + Math.floor(rng() * Math.max(1, contacts.length - 2))] || contacts[2];
        if (oc && oc.name) return { name: oc.name, rel: oc.relation || '', solo: false };
      }
      return withFriend;
    }
    gRaw.forEach(function (e, i) {
      var w;
      if (i === 0) w = withUser;
      else if (i === 1) w = withSolo;
      else if (i === 2) w = withFriend;
      else if (hiddenContact && i === 3) w = withHidden;
      else if (i === 4) w = withUser;
      else if (hiddenContact && i === 5) w = withHidden;
      else if (i === 6) w = withSolo;
      else w = rng() < 0.45 ? otherWith() : (rng() < 0.5 ? withFriend : withSolo);
      var whenLabel;
      if (i === 0) whenLabel = (G.today || '') + ' · ' + pad(8 + Math.floor(rng() * 12)) + ':' + pad(Math.floor(rng() * 60));
      else if (i < 3) whenLabel = (G.yesterday || '') + ' · ' + pad(8 + Math.floor(rng() * 14)) + ':' + pad(Math.floor(rng() * 60));
      else whenLabel = (G.days || [''])[Math.floor(rng() * (G.days ? G.days.length : 1))] || '';
      gpsItems.push({
        place: botLine(e[0]),
        area: botLine(e[1]),
        note: botLine(e[2]),
        emoji: e[3] || '📍',
        withName: w.name,
        withRel: w.rel,
        solo: !!w.solo,
        when: whenLabel,
        time: pad(8 + Math.floor(rng() * 14)) + ':' + pad(Math.floor(rng() * 60)),
        x: Math.round(10 + rng() * 80),
        y: Math.round(12 + rng() * 74),
        hue: hash(String(e[0]) + i) % 360
      });
    });

    // Music: per-bot favorite songs
    var favs = [];
    var MX = ((window.HOLLY_PHONE_MUSIC || {})[lang]) || ((window.HOLLY_PHONE_MUSIC || {}).pt) || { cats: {} };
    var mc = MX.cats || {};
    var mrng = makeRng(hash('music:' + String(c.id || c.name || 'holly')) + (lang === 'pt' ? 0 : lang === 'en' ? 2741 : 5501));
    var mcats = ['generic'];
    function addMcat(k) { if (k && mc[k] && mcats.indexOf(k) < 0) mcats.push(k); }
    addMcat(meta.family); addMcat(meta.theme); addMcat(meta.kink); addMcat(meta.prof);
    var mRaw = [], mSeen = {};
    function takeMusic(arr, max) {
      var n = 0;
      shuffled((arr || []).slice(), mrng).forEach(function (e) {
        if (n >= max || mRaw.length >= 8 || !e || e.length < 4) return;
        if (mSeen[e[0]]) return;
        mSeen[e[0]] = 1; mRaw.push(e); n++;
      });
    }
    for (var mi = 1; mi < mcats.length && mRaw.length < 8; mi++) takeMusic(mc[mcats[mi]], 2);
    takeMusic(mc.generic, 8 - mRaw.length);
    Object.keys(mc).forEach(function (k) { if (mRaw.length < 8) takeMusic(mc[k], 8 - mRaw.length); });
    mRaw = shuffled(mRaw, mrng).slice(0, 8);
    var hooks = MX.hooks || [''];
    mRaw.forEach(function (e, i) {
      favs.push({
        id: 'fav_' + i,
        title: botLine(e[0]),
        artist: botLine(e[1]),
        genre: botLine(e[2]),
        dur: e[3],
        emoji: e[4] || '🎵',
        hue: Math.floor(mrng() * 360),
        hook: hooks[Math.floor(mrng() * hooks.length)] || ''
      });
    });

    return {
      meta: meta, female: fem,
      contacts: contacts,
      threads: threads,
      handle: handle,
      igBio: bio,
      ig: igData,
      posts: posts,
      searches: searches,
      notes: notes,
      calls: calls,
      youtube: ytItems,
      chrome: chromeItems,
      gps: gpsItems,
      music: favs,
      ytComments: X.ytComments || [],
      today: L.today,
      yesterday: L.yesterday,
      callLabels: { in: L.callIn, out: L.callOut, miss: L.callMiss }
    };
  };
})();
