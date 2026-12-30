(function () {
  'use strict';

  // ---------- constants & storage ----------
  var LS_SETTINGS = 'holly_settings_v1';
  var LS_CHATS = 'holly_chats_v1';
  var LS_SESSIONS = 'holly_sessions_v1';
  var LS_CUSTOM = 'holly_custom_v1';
  var LS_LIKES = 'holly_likes_v1';
  var LS_SONGS = 'holly_songs_v1';

  var DEFAULTS = {
    ageOk: false,
    lang: 'pt',
    userName: '',
    textProvider: 'pollinations',
    pollModel: 'openai-fast',
    hordeTextModel: 'koboldcpp/gemma-4-31B-it-heretic',
    customBase: '',
    customKey: '',
    customModel: '',
    imgProvider: 'pollinations',
    imgModel: 'flux',
    hordeImgModel: 'WAI-NSFW-illustrious-SDXL',
    hordeApiKey: '',
    imgSize: '512x768',
    userPhoto: '',
    voiceNatural: true,
    accountEmail: '',
    accounts: {},
    userPersonas: [],
    activePersonaId: '',
    onboarded: false
  };

  var HORDE_IMG_MODELS = [
    ['WAI-NSFW-illustrious-SDXL', 'WAI-NSFW-illustrious-SDXL · anime NSFW (padrão)'],
    ['Juggernaut XL', 'Juggernaut XL · fotorrealista'],
    ['AbsoluteReality', 'AbsoluteReality · fotorrealista'],
    ['Deliberate', 'Deliberate · realista versátil'],
    ['Project Unreal Engine 5', 'Project Unreal Engine 5 · realista'],
    ['CyberRealistic Pony', 'CyberRealistic Pony · realista'],
    ['Realistic Vision', 'Realistic Vision · foto realista'],
    ['AlbedoBase XL (SDXL)', 'AlbedoBase XL · versátil'],
    ['AlbedoBase XL 3.1', 'AlbedoBase XL 3.1 · versátil'],
    ['WAI-ANI-NSFW-PONYXL', 'WAI-ANI-NSFW-PONYXL · anime NSFW'],
    ['Pony Diffusion XL', 'Pony Diffusion XL · versátil'],
    ['AMPonyXL', 'AMPonyXL · Pony'],
    ['Grapefruit Hentai', 'Grapefruit Hentai · hentai'],
    ['Hentai Diffusion', 'Hentai Diffusion · hentai'],
    ['RealBiter', 'RealBiter · realista NSFW'],
    ['AbyssOrangeMix-AfterDark', 'AbyssOrangeMix AfterDark · NSFW'],
    ['Abyss OrangeMix', 'Abyss OrangeMix · anime'],
    ['MeinaMix', 'MeinaMix · anime'],
    ['Anything v5', 'Anything v5 · anime'],
    ['Flux.1-Schnell fp8 (Compact)', 'Flux.1-Schnell · fila lenta'],
    ['Z-Image-Turbo', 'Z-Image-Turbo · fila lenta']
  ];
  var POLL_IMG_MODELS = [
    ['flux', 'Flux · realista NSFW (recomendado)'],
    ['zimage', 'Z-Image · rápido'],
    ['turbo', 'Turbo · mais rápido'],
    ['sana', 'Sana · leve']
  ];

  var ACCENTS = [
    ['#ff4d9d', '#c04bff'],
    ['#ff6a3d', '#ff3d6e'],
    ['#6d5dfc', '#38bdf8'],
    ['#10b981', '#84cc16'],
    ['#f59e0b', '#ef4444'],
    ['#8b5cf6', '#ec4899']
  ];

  var CHIP_DEFS = ['all', 'girlfriend', 'everyday', 'romance', 'mafia', 'vampire', 'fantasy', 'mine', 'adult'];

  // ---------- i18n ----------
  function lang() {
    return (S && S.lang && window.HOLLY_I18N && window.HOLLY_I18N[S.lang]) ? S.lang : 'pt';
  }
  function t(key, vars) {
    var dict = (window.HOLLY_I18N && window.HOLLY_I18N[lang()]) || {};
    var base = (window.HOLLY_I18N && window.HOLLY_I18N.pt) || {};
    var s = (dict[key] != null ? dict[key] : (base[key] != null ? base[key] : key));
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return s;
  }
  function applyI18n() {
    try { document.documentElement.lang = t('html.lang'); } catch (e) {}
    $$('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    $$('[data-i18n-title]').forEach(function (el) {
      el.title = t(el.getAttribute('data-i18n-title'));
    });
    $$('.lang-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-setlang') === lang());
    });
    var lv = $('#leaving');
    if (lv && lv.firstElementChild) {
      var h2 = lv.querySelector('h2'); var p = lv.querySelector('p');
      if (h2) h2.textContent = t('leaving.title');
      if (p) p.textContent = t('leaving.sub');
    }
    var tz = $('#imgSize');
    if (tz) {
      var map = { '512x768': 'sz.portrait', '512x512': 'sz.square', '768x512': 'sz.landscape' };
      Array.prototype.forEach.call(tz.options, function (o) {
        if (map[o.value]) o.textContent = t(map[o.value]);
      });
    }
    var tp = $('#setTextProvider');
    if (tp) {
      var tpm = { pollinations: 'tp.pollinations', horde: 'tp.horde', custom: 'tp.custom' };
      Array.prototype.forEach.call(tp.options, function (o) { if (tpm[o.value]) o.textContent = t(tpm[o.value]); });
    }
    var ip = $('#setImgProvider');
    if (ip) {
      var ipm = { pollinations: 'ip.pollinations', horde: 'ip.horde' };
      Array.prototype.forEach.call(ip.options, function (o) { if (ipm[o.value]) o.textContent = t(ipm[o.value]); });
    }
    enhanceSelects();
    syncAllSelects();
  }
  function pickLangText(c, base) {
    var v = c && c[base + '_' + lang()];
    if (v) return v;
    if (base === 'brief' && lang() === 'en' && c && c.brief_en) return c.brief_en;
    return c ? c[base] : '';
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  var storedSettings = readJSON(LS_SETTINGS, {});
  var S = Object.assign({}, DEFAULTS, storedSettings);
  if (!S.accounts || typeof S.accounts !== 'object') S.accounts = {};
  if (!Array.isArray(S.userPersonas)) S.userPersonas = [];
  // existing installs (already past the age gate before the welcome screen existed) skip onboarding
  if (storedSettings && storedSettings.ageOk && storedSettings.onboarded == null) {
    S.onboarded = true;
    writeJSON(LS_SETTINGS, S);
  }
  if (window.localStorage && window.localStorage.getItem('holly_settings_v1')) {
    // do not clobber an existing user name with the new blank default
    if (S.userName == null) S.userName = '';
  }
  var sessions = loadSessions();
  var likes = readJSON(LS_LIKES, {});
  if (!likes || typeof likes !== 'object' || Array.isArray(likes)) likes = {};
  var customChars = readJSON(LS_CUSTOM, []);
  if (!Array.isArray(customChars)) customChars = [];
  var songs = readJSON(LS_SONGS, {});
  if (!songs || typeof songs !== 'object' || Array.isArray(songs)) songs = {};
  var seedChars = [];
  var chars = [];
  function buildChars() {
    var legacy = (window.HOLLY_SEED || []).map(function (c) {
      var tr = (window.HOLLY_PT_LEGACY || {})[c.id];
      var copy = Object.assign({ rating: 'casual', builtin: true }, c);
      if (tr) {
        if (tr.brief_pt) copy.brief_pt = tr.brief_pt;
        if (tr.greeting_pt) copy.greeting_pt = tr.greeting_pt;
      }
      return copy;
    });
    var hot = (window.HOLLY_HOT || []).map(function (c) {
      return Object.assign({ rating: c.rating === 'casual' ? 'casual' : 'adult', builtin: true }, c);
    });
    customChars.forEach(function (c) { if (c.rating !== 'adult' && c.rating !== 'casual') c.rating = 'casual'; });
    seedChars = hot.concat(legacy);
    chars = seedChars.concat(customChars);
  }
  buildChars();

  var state = {
    screen: 'home',
    filterTag: 'all',
    search: '',
    activeId: null,
    replying: false,
    chatError: '',
    gallery: [],
    imgBusy: false,
    imgToken: null,
    imgJob: null,
    createFrom: 'home',
    createMode: 'casual',
    pickingAccent: 0,
    phone: null,
    createAvatar: '',
    editCharId: null,
    songBusy: false,
    editPersonaId: null,
    personaPhoto: '',
    welcomeTab: 'create'
  };

  // ---------- dom helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtText(s) {
    return esc(s).replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(ts) {
    try {
      var d = new Date(ts || Date.now());
      return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    } catch (e) { return ''; }
  }
  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  // ---------- crafted icon set (line art, matches the app's stroke style) ----------
  var ICONS = {
    phone: '<rect x="7" y="2.6" width="10" height="18.8" rx="2.8"/><path d="M10.4 18.4h3.2"/><path d="M12 12.4s-2.2-1.25-2.2-2.75a1.25 1.25 0 0 1 2.2-.8 1.25 1.25 0 0 1 2.2.8c0 1.5-2.2 2.75-2.2 2.75z"/>',
    chat: '<path d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v5A3.5 3.5 0 0 1 16.5 15H10l-4.5 4v-4.2A3.5 3.5 0 0 1 4 11.5z"/><path d="M8.4 7.6h7.2M8.4 10.6h4.4"/>',
    profile: '<rect x="3" y="4.5" width="18" height="15" rx="3.2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.6-1.5 1.8-2.2 3.2-2.2s2.6.7 3.2 2.2M14.5 9.4h3.4M14.5 12.6h2.6"/>',
    tools: '<path d="M4 7.2A3.2 3.2 0 0 1 7.2 4h9.6A3.2 3.2 0 0 1 20 7.2v4.6a3.2 3.2 0 0 1-3.2 3.2H10l-4.2 3.4v-3.9A3.2 3.2 0 0 1 4 11.8z"/><path d="M12 6.9l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    poses: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><circle cx="8.6" cy="10" r="1.5"/><path d="M20.5 15.5l-4.2-4.2-7.6 7.2"/><path d="M17.8 3l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/>',
    bulb: '<path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6v.5h5.4v-.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z"/><path d="M10 19.4h4M10.8 21.4h2.4"/>',
    history: '<path d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5L4 9"/><path d="M4 4.8V9h4.2"/><path d="M12 8v4.4l3 1.7"/>',
    note: '<path d="M6 3.5h9l3 3V20a1 1 0 0 1-1.6.8L12 17.6 7.6 20.8A1 1 0 0 1 6 20z"/><path d="M9.4 8.6h5.2M9.4 12h5.2"/>',
    flame: '<path d="M12 3.4c.8 2.8 4.8 4.5 4.8 9.2a4.8 4.8 0 0 1-9.6 0c0-1.9.9-3.3 2-4.4.3 1 .8 1.5 1.5 1.9.2-2.6.8-4.9 1.3-6.7z"/><path d="M12 20.4a2.4 2.4 0 0 0 2.4-2.4c0-1.2-1.1-1.9-2.4-3.3-1.3 1.4-2.4 2.1-2.4 3.3A2.4 2.4 0 0 0 12 20.4z"/>',
    speaker: '<path d="M4.5 9.5v5h3.2l4.3 3.3V6.2L7.7 9.5z"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6M18 6.7a7.4 7.4 0 0 1 0 10.6"/>',
    regen: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5V9.3h-4.8"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.6h5V7M6.5 7l.9 12.2a1.3 1.3 0 0 0 1.3 1.2h6.6a1.3 1.3 0 0 0 1.3-1.2L17.5 7"/><path d="M10.2 11v5M13.8 11v5"/>',
    newchat: '<path d="M12 21a9 9 0 1 0-8.6-6.3L3 21l4.4-.9A9 9 0 0 0 12 21z"/><path d="M12 8v6M9 11h6"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pencil: '<path d="M4 20l4.2-1 10.4-10.4a2 2 0 0 0-2.8-2.8L5.4 16.2z"/><path d="M14.2 6.6l2.8 2.8"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M20.5 16l-5-5-8.5 8.5"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3.2 2.4-5.2 5.5-5.2s5.5 2 5.5 5.2"/><path d="M15.5 6.2a3 3 0 0 1 0 5.4M17 14.6c2 .5 3.5 2.1 3.5 4.9"/>',
    userplus: '<circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3.2 2.5-5.2 6-5.2 1.4 0 2.6.3 3.6.8"/><path d="M18.5 13v6M15.5 16h6"/>',
    download: '<path d="M12 4v10.5M8 11l4 4 4-4M5 19.5h14"/>',
    shield: '<path d="M12 3.5l7 2.8v5.4c0 4.2-2.7 7.3-7 8.8-4.3-1.5-7-4.6-7-8.8V6.3z"/><path d="M9 12l2.2 2.2 4.2-4.2"/>',
    spark: '<path d="M12 3.8l1.6 4.6 4.6 1.6-4.6 1.6L12 16.2l-1.6-4.6L5.8 10l4.6-1.6z"/><path d="M18.4 15.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    loader: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"/>',
    package: '<path d="M4.5 8.2L12 4l7.5 4.2v7.6L12 20l-7.5-4.2z"/><path d="M4.5 8.2L12 12.4l7.5-4.2M12 12.4V20"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>'
  };
  var POSE_ICONS = {
    vaqueira: '<path d="M4 16.5l1.4-8.5 4.4 3.4L12 4.8l2.2 6.6 4.4-3.4L20 16.5z"/><path d="M5 19.5h14"/>',
    dequatro: '<path d="M4 19c0-7.2 3.6-12.2 8-12.2s8 5 8 12.2"/><circle cx="12" cy="11.2" r="2.1"/><path d="M4 19h16"/>',
    sentar: '<path d="M6 20v-8h12v8M6 12V5.5h3.2v4.8h5.6V5.5H18V12"/><path d="M4.5 20h15"/>',
    boquete: '<path d="M4 12c2.4-3 5.2-4.2 8-4.2s5.6 1.2 8 4.2c-2.4 3-5.2 4.2-8 4.2S6.4 15 4 12z"/><path d="M4.6 12h14.8"/>',
    frango: '<path d="M5 19.5c0-5.5 2.8-9.5 7-9.5s7 4 7 9.5"/><path d="M10.5 10.5V5.5M13.5 10.5l1.6-4.6"/><path d="M4 19.5h16"/>',
    parede: '<path d="M5 20V4h11v16"/><path d="M5 8h11M5 12h11M5 16h11M9 4v4M12 8v4M8.5 12v4M12.5 16v4"/><path d="M16 21h4"/>',
    '69': '<circle cx="8.6" cy="9" r="5"/><circle cx="15.4" cy="15" r="5"/><path d="M12.1 12l1.9 1.9"/>',
    conchinha: '<path d="M19.5 14.2A8.5 8.5 0 1 1 9.8 4.5a6.8 6.8 0 0 0 9.7 9.7z"/><circle cx="7.2" cy="17.2" r="1.1"/>',
    espelho: '<rect x="6.5" y="3" width="11" height="15" rx="5.5"/><path d="M12 18v3M9 21h6"/><path d="M10.4 8c.8-1.1 2.3-1.5 3.4-.8"/>',
    chuveiro: '<path d="M12 3v3.2"/><path d="M6 10.5a6 6 0 0 1 12 0z"/><path d="M9 14v1.6M12 14v2.4M15 14v1.6M10.5 18.4v1.2M13.5 18.4v1.2"/>',
    gozando: '<path d="M12 3.6l1.5 4.2 4.2.4-3.2 2.8.9 4.2L12 12.9l-3.4 2.3.9-4.2L6.3 8.2l4.2-.4z"/><path d="M5 17.6l2.2-1.4M19 17.6l-2.2-1.4M12 17.4v3"/>',
    beijo: '<path d="M12 20s-7.4-4.2-7.4-9.4A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.4 3.1C19.4 15.8 12 20 12 20z"/><path d="M9 11.6c1 .8 2 1.2 3 1.2s2-.4 3-1.2"/>',
    masturbando: '<path d="M5.5 13.5c2.3-4.4 4.3-6.4 6.5-6.4s4.2 2 6.5 6.4"/><path d="M8.2 17.5c1.2-2 2.5-3 3.8-3s2.6 1 3.8 3"/><circle cx="12" cy="20.2" r=".9"/>',
    seios: '<circle cx="8.6" cy="11" r="5.2"/><circle cx="16.2" cy="11" r="4.2"/><path d="M3.5 21h17"/>',
    bunda: '<path d="M12 19.5c-4.2-.4-7.5-3.4-7.5-7.4 0-3.6 3.4-6.6 7.5-6.6s7.5 3 7.5 6.6c0 4-3.3 7-7.5 7.4z"/><path d="M12 19.5c0-2.4-.7-4-2-5.2M12 19.5c0-2.4.7-4 2-5.2"/>',
    carro: '<path d="M4 16.5v-4l2.2-4.5h11.6L20 12.5v4"/><path d="M4 12.5h16"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/><path d="M9.5 8l1-2h3l1 2"/>'
  };
  function svgWrap(inner) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }
  function icon(name, cls) {
    var inner = ICONS[name];
    if (!inner) return '';
    return '<span class="ico' + (cls ? ' ' + cls : '') + '">' + svgWrap(inner) + '</span>';
  }
  function poseIcon(id) {
    return '<span class="ico">' + svgWrap(POSE_ICONS[id] || ICONS.spark) + '</span>';
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2800);
  }

  function openModal(html) {
    $('#modalRoot').innerHTML = '<div class="modal-back"><div class="modal">' + html + '</div></div>';
    var back = $('.modal-back');
    if (back) back.addEventListener('mousedown', function (e) { if (e.target === back) closeModal(); });
    enhanceSelects($('.modal'));
  }
  function closeModal() { closeSelectSheet(); state.phone = null; $('#modalRoot').innerHTML = ''; }

  function confirmModal(title, text, okLabel, danger, onOk) {
    openModal(
      '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
      '<div class="modal-actions"><button class="btn outline" id="mCancel">' + esc(t('confirm.cancel')) + '</button>' +
      '<button class="btn ' + (danger ? 'danger' : 'primary') + '" id="mOk">' + esc(okLabel) + '</button></div>'
    );
    $('#mCancel').onclick = closeModal;
    $('#mOk').onclick = function () { closeModal(); onOk(); };
  }


  // ---------- v5.4.10: custom select sheet (app-styled) ----------
  function selectFieldLabel(sel) {
    var field = sel && sel.closest ? sel.closest('.field') : null;
    var lab = field ? field.querySelector('label') : null;
    return lab ? lab.textContent.trim() : '';
  }
  function selectedOptionText(sel) {
    if (!sel || sel.selectedIndex < 0 || !sel.options || !sel.options.length) return '';
    return sel.options[sel.selectedIndex].textContent || '';
  }
  function syncSelectUi(sel) {
    if (!sel || !sel._hsBtn) return;
    var val = sel._hsBtn.querySelector('.hs-val');
    if (val) val.textContent = selectedOptionText(sel);
  }
  function syncAllSelects(root) {
    $$('select', root || document).forEach(syncSelectUi);
  }
  function closeSelectSheet() {
    var sh = $('#hsSheet');
    if (sh && sh.parentNode) sh.parentNode.removeChild(sh);
  }
  function openSelectSheet(sel) {
    closeSelectSheet();
    if (!sel || sel.disabled) return;
    var opts = Array.prototype.map.call(sel.options, function (o) { return { text: o.textContent || '' }; });
    if (!opts.length) return;
    var cur = sel.selectedIndex;
    var title = selectFieldLabel(sel);
    var wrap = document.createElement('div');
    wrap.id = 'hsSheet';
    wrap.className = 'hs-sheet-back';
    wrap.innerHTML = '<div class="hs-sheet" role="listbox">' +
      '<div class="hs-sheet-grip"></div>' +
      (title ? '<div class="hs-sheet-title">' + esc(title) + '</div>' : '') +
      '<div class="hs-sheet-list">' +
      opts.map(function (o, i) {
        var active = i === cur;
        return '<button type="button" class="hs-opt' + (active ? ' active' : '') + '" role="option" aria-selected="' + (active ? 'true' : 'false') + '" data-hs-i="' + i + '">' +
          '<span class="hs-opt-txt">' + esc(o.text) + '</span>' +
          '<span class="hs-opt-mark"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>';
      }).join('') +
      '</div></div>';
    $('#app').appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) { closeSelectSheet(); return; }
      var opt = e.target.closest ? e.target.closest('[data-hs-i]') : null;
      if (!opt) return;
      var i = parseInt(opt.getAttribute('data-hs-i'), 10);
      if (!(i >= 0 && i < sel.options.length)) { closeSelectSheet(); return; }
      sel.selectedIndex = i;
      syncSelectUi(sel);
      closeSelectSheet();
      try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (err) {}
    });
  }
  function enhanceSelect(sel) {
    if (!sel || sel._hsDone) return;
    if (sel.id === 'setLang' || sel.classList.contains('hidden')) return;
    sel._hsDone = true;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hs-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.innerHTML = '<span class="hs-val"></span><span class="hs-chev" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>';
    sel.parentNode.insertBefore(btn, sel.nextSibling);
    sel.classList.add('hs-native');
    sel.setAttribute('tabindex', '-1');
    sel.setAttribute('aria-hidden', 'true');
    sel._hsBtn = btn;
    var proto = window.HTMLSelectElement && Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (proto && proto.get && proto.set) {
      try {
        Object.defineProperty(sel, 'value', {
          configurable: true,
          enumerable: true,
          get: function () { return proto.get.call(this); },
          set: function (v) { proto.set.call(this, v); syncSelectUi(this); }
        });
      } catch (err) {}
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openSelectSheet(sel);
    });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!sel.parentNode) { mo.disconnect(); return; }
        syncSelectUi(sel);
      });
      mo.observe(sel, { childList: true, subtree: true, characterData: true });
    }
    syncSelectUi(sel);
  }
  function enhanceSelects(root) {
    $$('select', root || document).forEach(enhanceSelect);
    syncAllSelects(root);
  }

  // ---------- v5.4.10: brand heart loader + background image job ----------
  function heartSvg(size) {
    var px = size || 22;
    return '<svg viewBox="0 0 32 32" width="' + px + '" height="' + px + '" aria-hidden="true"><path d="M16 28.2S4.3 21.1 4.3 12.4A6.4 6.4 0 0 1 16 8.4a6.4 6.4 0 0 1 11.7 4c0 8.7-11.7 15.8-11.7 15.8z" fill="url(#hollyHeartGrad)"/></svg>';
  }
  var tabLoaderTimer = null;
  function showTabLoader() {
    var el = $('#hollyLoader');
    if (!el) return;
    el.classList.add('show');
    if (tabLoaderTimer) clearTimeout(tabLoaderTimer);
    tabLoaderTimer = setTimeout(function () { el.classList.remove('show'); tabLoaderTimer = null; }, 340);
  }
  var imgPopTimer = null;
  function hideImgBgPill() {
    var el = $('#imgBgPill');
    if (el) el.classList.add('hidden');
  }
  function showImgBgPill() {
    var el = $('#imgBgPill');
    if (!el) return;
    var tx = $('#imgBgPillText');
    if (tx) tx.textContent = t('imagine.bg_pill');
    el.classList.remove('hidden');
  }
  function hideImgDonePop() {
    var el = $('#imgDonePop');
    if (imgPopTimer) { clearTimeout(imgPopTimer); imgPopTimer = null; }
    if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
  }
  function showImgDonePop(dataUrl, prompt, err) {
    var el = $('#imgDonePop');
    if (!el) return;
    if (imgPopTimer) clearTimeout(imgPopTimer);
    if (err) {
      el.innerHTML = '<span class="pop-badge err"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg></span>' +
        '<span class="pop-txt"><b>' + esc(t('imagine.bg_error')) + '</b><small>' + esc(String(err).slice(0, 90)) + '</small></span>';
      el.onclick = hideImgDonePop;
    } else {
      el.innerHTML = '<img class="pop-thumb" src="' + dataUrl + '" alt="">' +
        '<span class="pop-txt"><b>' + esc(t('imagine.bg_done')) + '</b><small>' + esc(t('imagine.bg_open')) + '</small></span>';
      el.onclick = function () { hideImgDonePop(); showScreen('imagine'); };
    }
    el.classList.remove('hidden');
    imgPopTimer = setTimeout(hideImgDonePop, err ? 6500 : 9000);
  }
  function syncImgBusyUi() {
    var st = $('#imgStatus');
    var btn = $('#imgGo');
    if (state.imgBusy && state.imgJob) {
      if (btn) btn.disabled = true;
      if (state.imgJob.bg) {
        if (st) st.classList.add('hidden');
        showImgBgPill();
      } else {
        hideImgBgPill();
        if (st && !st.querySelector('.img-status-error')) st.classList.remove('hidden');
      }
    } else {
      hideImgBgPill();
      if (btn) btn.disabled = false;
    }
  }


  // ---------- OTA updates ----------
  var LS_OTA = 'holly_ota_v1';
  var otaTasks = new Map();
  var otaSeq = 0;
  var ota = {
    popupOpen: false,
    checking: false,
    manifest: null,
    phase: 'idle',
    err: '',
    downloaded: 0,
    total: 0,
    jobId: null,
    pendingPermission: false,
    dismissedCode: 0,
    booted: false,
    retryTimer: null
  };

  window.__hollyOtaProgress = function (id, done, total) {
    var task = otaTasks.get(id);
    if (!task) return;
    ota.downloaded = Number(done) || 0;
    if (Number(total) > 0) ota.total = Number(total);
    if (ota.phase === 'downloading') updateOtaProgressUI();
  };
  window.__hollyOtaDone = function (id, ok, err) {
    var task = otaTasks.get(id);
    if (!task) return;
    otaTasks.delete(id);
    if (ok) task.resolve({ ok: true });
    else task.reject(new Error(err || 'download_failed'));
  };
  window.__hollyOtaResult = function (id, ok, err) {
    var task = otaTasks.get(id);
    if (!task) return;
    otaTasks.delete(id);
    if (ok) task.resolve({ ok: true });
    else task.reject(new Error(err || 'install_failed'));
  };

  function otaConfig() {
    return window.HOLLY_OTA_CONFIG || {};
  }
  function otaNativeAvailable() {
    return !!(window.HollyNative && typeof window.HollyNative.otaDownload === 'function');
  }
  function otaCurrentInfo() {
    var info = { versionCode: 0, versionName: '' };
    try {
      if (window.HollyNative && typeof window.HollyNative.versionInfo === 'function') {
        var parsed = JSON.parse(window.HollyNative.versionInfo());
        if (parsed && typeof parsed === 'object') info = parsed;
      }
    } catch (e) {}
    if (!info.versionCode) {
      var cfg = otaConfig();
      info.versionCode = cfg.sourceVersionCode || 0;
      info.versionName = cfg.sourceVersionName || '';
    }
    return { versionCode: Number(info.versionCode) || 0, versionName: String(info.versionName || '') };
  }
  function otaManifestUrl() {
    return String(otaConfig().manifestUrl || '').trim();
  }
  function otaResolveUrl(base, rel) {
    if (!rel) return '';
    if (/^https?:\/\//i.test(rel)) return rel;
    try { return new URL(rel, base).href; } catch (e) {
      var i = String(base || '').lastIndexOf('/');
      return i >= 0 ? base.slice(0, i + 1) + rel : rel;
    }
  }
  function otaStore() {
    var v = readJSON(LS_OTA, {});
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }
  function otaFormatBytes(n) {
    n = Number(n) || 0;
    if (n <= 0) return '';
    var out;
    if (n >= 1048576) {
      out = (n / 1048576).toFixed(1) + ' MB';
      if (lang() === 'pt') out = out.replace('.', ',');
      return out;
    }
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function otaNotes(m) {
    if (!m || !m.notes) return '';
    if (typeof m.notes === 'string') return m.notes;
    var l = lang();
    return m.notes[l] || m.notes.pt || m.notes.en || m.notes.es || '';
  }
  function otaErrorText(msg) {
    var m = String(msg || '');
    if (m === 'sha256_mismatch') return t('ota.err_sha');
    if (m === 'size_mismatch') return t('ota.err_size');
    if (m === 'missing_file') return t('ota.err_missing');
    if (m.indexOf('http_') === 0) return t('ota.err_http', { code: m.slice(5) });
    if (m === 'invalid_manifest') return t('ota.invalid_manifest');
    return m || t('ota.err_generic');
  }

  function otaFetchManifest(url) {
    return http('GET', url, { 'Accept': 'application/json', 'Cache-Control': 'no-cache' }, null).then(function (resp) {
      if (!resp || resp.status < 200 || resp.status >= 300) throw new Error('http_' + (resp ? resp.status : 0));
      var data = null;
      try { data = JSON.parse(resp.text); } catch (e) {}
      if (!data || typeof data !== 'object') throw new Error('invalid_manifest');
      var code = Number(data.versionCode);
      var name = String(data.versionName || '').trim();
      var apk = String(data.apkUrl || '').trim();
      var sha = String(data.sha256 || '').trim();
      if (!(code > 0) || !name || !apk || !/^[0-9a-fA-F]{64}$/.test(sha)) throw new Error('invalid_manifest');
      return {
        versionCode: code,
        versionName: name,
        apkUrl: apk,
        sha256: sha.toLowerCase(),
        size: Number(data.size) || 0,
        notes: data.notes || ''
      };
    });
  }

  function otaCheck(manual, attempt) {
    if (ota.checking) return Promise.resolve(null);
    var url = otaManifestUrl();
    if (!url) {
      if (manual) toast(t('ota.no_url'));
      return Promise.resolve(null);
    }
    ota.checking = true;
    if (manual) toast(t('ota.checking'));
    return otaFetchManifest(url).then(function (m) {
      ota.checking = false;
      ota.retries = 0;
      var st = otaStore();
      st.lastCheck = Date.now();
      st.lastOk = true;
      st.lastError = '';
      writeJSON(LS_OTA, st);
      updateOtaSettingsInfo();
      var cur = otaCurrentInfo();
      if (m.versionCode > cur.versionCode) {
        m.resolvedApkUrl = otaResolveUrl(url, m.apkUrl);
        if (ota.popupOpen) { ota.manifest = m; renderOtaPopup(); return m; }
        if (!manual && ota.dismissedCode === m.versionCode) return m;
        otaShowPopup(m);
        return m;
      }
      if (manual) toast(t('ota.up_to_date', { version: cur.versionName || '?' }));
      return m;
    }).catch(function (err) {
      ota.checking = false;
      var msg = (err && err.message) || 'network';
      var st = otaStore();
      st.lastCheck = Date.now();
      st.lastOk = false;
      st.lastError = msg;
      writeJSON(LS_OTA, st);
      updateOtaSettingsInfo();
      if (manual) {
        toast(msg === 'invalid_manifest' ? t('ota.invalid_manifest') : t('ota.error_network'));
      } else if (!attempt || attempt < 2) {
        if (ota.retryTimer) clearTimeout(ota.retryTimer);
        ota.retryTimer = setTimeout(function () { ota.retryTimer = null; otaCheck(false, (attempt || 0) + 1); }, 5000);
      }
      return null;
    });
  }

  function otaMaybeAutoCheck() {
    var cfg = otaConfig();
    if (cfg.autoCheck === false) return;
    if (!otaManifestUrl()) return;
    if (ota.retryTimer) { clearTimeout(ota.retryTimer); ota.retryTimer = null; }
    setTimeout(function () { otaCheck(false, 0); }, Number(cfg.checkDelayMs) || 1200);
  }

  function otaShowPopup(m) {
    ota.popupOpen = true;
    ota.manifest = m;
    ota.phase = 'ready';
    ota.err = '';
    ota.downloaded = 0;
    ota.total = Number(m.size) || 0;
    ota.pendingPermission = false;
    renderOtaPopup();
  }

  function otaBytesText() {
    var done = otaFormatBytes(ota.downloaded);
    var total = otaFormatBytes(ota.total);
    if (!done && !total) return '';
    if (!total) return done;
    return t('ota.bytes_of', { done: done || '0 B', total: total });
  }

  function otaNotesListHtml(notes) {
    var lines = String(notes || '').split(/\r?\n/).map(function (l) {
      return l.replace(/^\s*[-•*]\s*/, '').trim();
    }).filter(Boolean);
    if (!lines.length) return '';
    return '<ul class="ota-list">' + lines.map(function (line) {
      return '<li><span class="ota-li-ico">' + icon('spark') + '</span><span>' + esc(line) + '</span></li>';
    }).join('') + '</ul>';
  }

  function otaStatusHtml(phase) {
    if (phase === 'downloading') {
      var pct = ota.total > 0 ? Math.min(100, Math.round(ota.downloaded * 100 / ota.total)) : 0;
      return '<div class="ota-progress-box">' +
        '<div class="ota-progress-head"><span id="otaProgressText">' + esc(t('ota.downloading', { pct: pct })) + '</span>' +
        '<span id="otaBytes">' + esc(otaBytesText()) + '</span></div>' +
        '<div class="ota-progress-bar"><i id="otaBar" style="width:' + pct + '%"></i></div></div>';
    }
    if (phase === 'verifying') {
      return '<div class="ota-progress-box">' +
        '<div class="ota-progress-head"><span>' + esc(t('ota.verifying')) + '</span></div>' +
        '<div class="ota-progress-bar"><i style="width:100%"></i></div></div>';
    }
    if (phase === 'installing') return '<div class="ota-status info">' + icon('loader', 'ota-spin') + '<span>' + esc(t('ota.installing')) + '</span></div>';
    if (phase === 'installed') return '<div class="ota-status info">' + icon('shield') + '<span>' + esc(t('ota.installed')) + '</span></div>';
    if (phase === 'permission') return '<div class="ota-status warn">' + icon('shield') + '<span>' + esc(t('ota.permission_text')) + '</span></div>';
    if (phase === 'error') return '<div class="ota-status err">' + icon('x') + '<span>' + esc(t('ota.error', { err: ota.err || t('ota.err_generic') })) + '</span></div>';
    return '';
  }

  function renderOtaPopup() {
    var root = $('#otaRoot');
    var m = ota.manifest;
    if (!root || !m) return;
    if (!ota.popupOpen) { root.classList.add('hidden'); root.innerHTML = ''; return; }
    var cur = otaCurrentInfo();
    var name = String(S.userName || '').trim();
    var hello = name ? t('ota.hello', { name: name, version: m.versionName }) : t('ota.hello_anon', { version: m.versionName });
    var notes = otaNotes(m);
    var sizeTxt = otaFormatBytes(ota.total || m.size || 0);
    var busy = ota.phase === 'downloading' || ota.phase === 'verifying' || ota.phase === 'installing';
    var btnLabel = t('ota.update');
    if (ota.phase === 'permission') btnLabel = t('ota.permission_btn');
    else if (ota.phase === 'downloading') btnLabel = t('ota.downloading_short');
    else if (ota.phase === 'verifying') btnLabel = t('ota.verifying_short');
    else if (ota.phase === 'installing') btnLabel = t('ota.installing_short');
    var btnIcon = busy ? icon('loader', 'ota-spin') : icon(ota.phase === 'permission' ? 'shield' : 'download');
    root.innerHTML =
      '<div class="ota-back"><div class="ota-card" role="dialog" aria-modal="true">' +
        '<div class="ota-top">' +
          '<div class="ota-appicon"><img src="img/logo.png" alt="Holly.Ai"></div>' +
          '<div class="ota-top-txt">' +
            '<div class="ota-badge">' + icon('spark') + ' ' + esc(t('ota.badge')) + '</div>' +
            '<div class="ota-title">' + esc(t('ota.title')) + '</div>' +
            '<div class="ota-hello">' + esc(hello) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ota-versions">' +
          '<div class="ota-vbox"><small>' + esc(t('ota.current')) + '</small><b>v' + esc(cur.versionName || '?') + '</b></div>' +
          '<div class="ota-varrow">' + icon('chevron') + '</div>' +
          '<div class="ota-vbox new"><small>' + esc(t('ota.new_version')) + '</small><b>v' + esc(m.versionName) + '</b></div>' +
        '</div>' +
        '<div class="ota-meta">' +
          (sizeTxt ? '<span class="ota-chip">' + icon('package') + ' ' + esc(sizeTxt) + '</span>' : '') +
          '<span class="ota-chip">' + icon('shield') + ' ' + esc(t('ota.verified')) + '</span>' +
        '</div>' +
        (notes ? '<div class="ota-notes-title">' + esc(t('ota.notes_title')) + '</div>' + otaNotesListHtml(notes) : '') +
        otaStatusHtml(ota.phase) +
        '<div class="ota-actions">' +
          '<button class="btn outline" id="otaLaterBtn">' + esc(ota.phase === 'downloading' ? t('ota.cancel') : t('ota.later')) + '</button>' +
          '<button class="btn primary" id="otaUpdateBtn"' + (busy ? ' disabled' : '') + '>' + btnIcon + '<span>' + esc(btnLabel) + '</span></button>' +
        '</div>' +
      '</div></div>';
    root.classList.remove('hidden');
    var upd = $('#otaUpdateBtn');
    if (upd) upd.onclick = otaPrimaryAction;
    var later = $('#otaLaterBtn');
    if (later) later.onclick = otaLater;
  }

  function updateOtaProgressUI() {
    var pct = ota.total > 0 ? Math.min(100, Math.round(ota.downloaded * 100 / ota.total)) : 0;
    var bar = $('#otaBar');
    if (bar) bar.style.width = pct + '%';
    var txt = $('#otaProgressText');
    if (txt) txt.textContent = t('ota.downloading', { pct: pct });
    var by = $('#otaBytes');
    if (by) by.textContent = otaBytesText();
  }

  function otaHidePopup() {
    ota.popupOpen = false;
    ota.phase = 'idle';
    ota.err = '';
    ota.pendingPermission = false;
    ota.jobId = null;
    var root = $('#otaRoot');
    if (root) { root.innerHTML = ''; root.classList.add('hidden'); }
  }

  function otaLater() {
    var m = ota.manifest;
    if (ota.phase === 'downloading') {
      try { if (window.HollyNative && typeof window.HollyNative.otaCancel === 'function') window.HollyNative.otaCancel(); } catch (e) {}
      if (ota.jobId && otaTasks.has(ota.jobId)) {
        var task = otaTasks.get(ota.jobId);
        otaTasks.delete(ota.jobId);
        try { task.reject(new Error('cancelled')); } catch (e) {}
      }
    }
    if (m) ota.dismissedCode = m.versionCode;
    otaHidePopup();
  }

  function otaOpenPermission() {
    ota.pendingPermission = true;
    try {
      if (window.HollyNative && typeof window.HollyNative.otaOpenPermission === 'function') {
        window.HollyNative.otaOpenPermission();
      }
    } catch (e) {}
  }

  function otaPrimaryAction() {
    if (ota.phase === 'permission') { otaOpenPermission(); return; }
    if (ota.phase === 'downloading' || ota.phase === 'verifying' || ota.phase === 'installing') return;
    if (!otaNativeAvailable()) {
      ota.phase = 'error';
      ota.err = t('ota.no_native');
      renderOtaPopup();
      return;
    }
    otaStartDownload();
  }

  function otaStartDownload() {
    var m = ota.manifest;
    if (!m) return;
    var url = m.resolvedApkUrl || otaResolveUrl(otaManifestUrl(), m.apkUrl);
    var id = 'o' + (++otaSeq);
    ota.phase = 'downloading';
    ota.err = '';
    ota.downloaded = 0;
    ota.total = Number(m.size) || 0;
    ota.jobId = id;
    ota.pendingPermission = false;
    renderOtaPopup();
    return new Promise(function (resolve, reject) {
      otaTasks.set(id, { resolve: resolve, reject: reject });
      try {
        window.HollyNative.otaDownload(id, url, String(m.sha256), ota.total);
      } catch (e) {
        otaTasks.delete(id);
        reject(e);
      }
    }).then(function () {
      ota.phase = 'verifying';
      renderOtaPopup();
      return otaInstallNow();
    }).catch(function (err) {
      var msg = (err && err.message) || 'download_failed';
      if (msg === 'cancelled' || !ota.popupOpen) return;
      ota.phase = 'error';
      ota.err = otaErrorText(msg);
      renderOtaPopup();
    });
  }

  function otaInstallNow() {
    if (!window.HollyNative || typeof window.HollyNative.otaInstall !== 'function') {
      ota.phase = 'error';
      ota.err = t('ota.no_native');
      renderOtaPopup();
      return Promise.resolve();
    }
    var id = 'i' + (++otaSeq);
    ota.phase = 'installing';
    ota.jobId = id;
    renderOtaPopup();
    return new Promise(function (resolve, reject) {
      otaTasks.set(id, { resolve: resolve, reject: reject });
      try {
        window.HollyNative.otaInstall(id);
      } catch (e) {
        otaTasks.delete(id);
        reject(e);
      }
    }).then(function () {
      ota.pendingPermission = false;
      ota.phase = 'installed';
      renderOtaPopup();
    }).catch(function (err) {
      var msg = (err && err.message) || 'install_failed';
      if (!ota.popupOpen) return;
      if (msg === 'permission') {
        ota.phase = 'permission';
        ota.err = '';
        ota.pendingPermission = true;
        renderOtaPopup();
        return;
      }
      ota.phase = 'error';
      ota.err = otaErrorText(msg);
      renderOtaPopup();
    });
  }

  window.hollyOtaResume = function () {
    try { if (window.HollyAccount && window.HollyAccount.onResume) window.HollyAccount.onResume(); } catch (e) {}
    if (ota.popupOpen) {
      if (ota.phase !== 'permission' || !ota.pendingPermission) return;
      var can = false;
      try {
        if (window.HollyNative && typeof window.HollyNative.otaState === 'function') {
          var st = JSON.parse(window.HollyNative.otaState());
          can = !!(st && st.canInstall);
        }
      } catch (e) {}
      if (can) {
        ota.pendingPermission = false;
        otaInstallNow();
      }
      return;
    }
    if (!ota.booted || ota.checking) return;
    var st2 = otaStore();
    var last = Number(st2.lastCheck) || 0;
    if (Date.now() - last < 15000) return;
    otaCheck(false, 0);
  };
  window.hollyOtaCheck = function (manual) { return otaCheck(!!manual); };

  function updateOtaSettingsInfo() {
    var el = $('#otaCurrent');
    if (!el) return;
    var cur = otaCurrentInfo();
    var st = otaStore();
    var html = '<div>' + esc(t('me.ota_current', { version: cur.versionName || '?', code: cur.versionCode || 0 })) + '</div>';
    if (st.lastCheck) {
      var when = fmtTime(st.lastCheck);
      if (st.lastOk === false) html += '<div class="ota-last err">' + esc(t('me.ota_last_err', { time: when, err: otaErrorText(st.lastError || '') })) + '</div>';
      else html += '<div class="ota-last ok">' + esc(t('me.ota_last_ok', { time: when })) + '</div>';
    }
    el.innerHTML = html;
  }

  // ---------- native bridge: buffered http ----------
  var reqSeq = 0;
  var pending = new Map();

  function b64ToBytes(b64) {
    var bin = atob(b64 || '');
    var len = bin.length;
    var out = new Uint8Array(len);
    for (var i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  window.__hollyHttp = function (id, status, b64, err) {
    var p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (err) { p.reject(new Error(err)); return; }
    var bytes = b64ToBytes(b64 || '');
    var text = '';
    try { text = new TextDecoder('utf-8').decode(bytes); } catch (e) { text = b64 || ''; }
    p.resolve({ status: status, b64: b64 || '', bytes: bytes, text: text });
  };

  function http(method, url, headers, body) {
    return new Promise(function (resolve, reject) {
      if (!window.HollyNative || !window.HollyNative.request) {
        reject(new Error('Native bridge unavailable — open this inside the Holly.Ai app.'));
        return;
      }
      var id = 'r' + (++reqSeq);
      pending.set(id, { resolve: resolve, reject: reject });
      try {
        window.HollyNative.request(id, url, method, JSON.stringify(headers || {}), body == null ? '' : String(body));
      } catch (e) {
        pending.delete(id);
        reject(e);
      }
    });
  }

  // ---------- native bridge: streaming http (SSE) ----------
  var streamSeq = 0;
  var streams = new Map();

  window.__hollyStreamChunk = function (id, line) {
    var s = streams.get(id);
    if (s && s.onChunk) { try { s.onChunk(line); } catch (e) {} }
  };
  window.__hollyStreamEnd = function (id, status, errB64) {
    var s = streams.get(id);
    if (!s) return;
    streams.delete(id);
    var errText = '';
    if (errB64) {
      try { errText = new TextDecoder('utf-8').decode(b64ToBytes(errB64)); } catch (e) {}
    }
    try { s.onEnd(status, errText); } catch (e) {}
  };

  function streamHttp(url, headers, body, onChunk) {
    return new Promise(function (resolve, reject) {
      if (!window.HollyNative || typeof window.HollyNative.stream !== 'function') {
        reject(new Error('nostream'));
        return;
      }
      var id = 's' + (++streamSeq);
      streams.set(id, {
        onChunk: onChunk,
        onEnd: function (status, errText) { resolve({ status: status, error: errText }); }
      });
      try {
        window.HollyNative.stream(id, url, 'POST', JSON.stringify(headers || {}), String(body || ''));
      } catch (e) {
        streams.delete(id);
        reject(e);
      }
    });
  }

  function parseJSON(resp) {
    try { return JSON.parse(resp.text); } catch (e) { return null; }
  }
  function sniffMime(bytes, url) {
    if (bytes && bytes.length > 12) {
      if (bytes[0] === 0xFF && bytes[1] === 0xD8) return 'image/jpeg';
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
      if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return 'image/webp';
      if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
    }
    var u = (url || '').toLowerCase();
    if (u.indexOf('.png') >= 0) return 'image/png';
    if (u.indexOf('.webp') >= 0) return 'image/webp';
    return 'image/jpeg';
  }
  function looksLikeImage(bytes) {
    if (!bytes || bytes.length < 1200) return false;
    return (bytes[0] === 0xFF && bytes[1] === 0xD8) ||
      (bytes[0] === 0x89 && bytes[1] === 0x50) ||
      (bytes[0] === 0x52 && bytes[1] === 0x49) ||
      (bytes[0] === 0x47 && bytes[1] === 0x49);
  }
  function parseRetryAfter(text) {
    if (!text) return 0;
    var m = /retry after\s+(\d+)\s*s/i.exec(String(text));
    if (m) return parseInt(m[1], 10) || 0;
    try {
      var j = JSON.parse(text);
      var msg = j && ((j.error && j.error.message) || j.message || j.errMsg);
      if (msg) {
        m = /retry after\s+(\d+)\s*s/i.exec(String(msg));
        if (m) return parseInt(m[1], 10) || 0;
      }
    } catch (e) {}
    return 0;
  }
  async function waitCountdown(sec, token, onTick) {
    for (var left = Math.max(1, sec); left > 0; left--) {
      if (token && token.cancelled) return;
      if (onTick) onTick(left);
      await sleep(1000);
    }
  }

  // ---------- characters ----------
  function refreshChars() { buildChars(); }
  function getChar(id) {
    for (var i = 0; i < chars.length; i++) if (chars[i].id === id) return chars[i];
    return null;
  }
  function charGrad(c) {
    var g = (c.grad && c.grad.length === 2) ? c.grad : ACCENTS[0];
    return 'linear-gradient(135deg,' + g[0] + ',' + g[1] + ')';
  }
  function avatarHTML(c, cls) {
    var h = '<div class="avatar ' + (cls || '') + '" style="background:' + charGrad(c) + '">' +
      '<span>' + esc(c.emoji || (c.name ? c.name[0] : '?')) + '</span>';
    if (c.avatar) {
      h += '<img src="' + esc(c.avatar) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
    }
    return h + '</div>';
  }
  function charBrief(c) { return pickLangText(c, 'brief') || ''; }
  function baseGreeting(c) {
    var g = pickLangText(c, 'greeting');
    return g || t('create.default_greeting');
  }
  function greetingFor(c, variant) {
    var v = parseInt(variant, 10) || 0;
    if (v <= 0) return baseGreeting(c);
    if (window.hollyGreetingVariant) {
      try {
        var gp = personaForCharRead(c && c.id);
        var gname = (gp && gp.name) ? gp.name : displayUserName();
        return window.hollyGreetingVariant(c, lang(), v, gname, baseGreeting(c));
      } catch (e) {}
    }
    return baseGreeting(c);
  }
  function charGreeting(c) {
    var rec = sessions[c.id];
    var v = 0;
    if (rec && Array.isArray(rec.list)) {
      for (var i = 0; i < rec.list.length; i++) {
        if (rec.list[i] && rec.list[i].id === rec.active) v = rec.list[i].variant || 0;
      }
    }
    return greetingFor(c, v);
  }
  function charAgeText(c) {
    if (!c.age) return '';
    if (lang() === 'en') return c.age + ' yrs';
    if (lang() === 'es') return c.age + ' años';
    return c.age + ' anos';
  }

  // ---------- boot / age gate ----------
  var splashTimer = null;
  function hideSplash() {
    if (splashTimer) { clearTimeout(splashTimer); splashTimer = null; }
    var sp = $('#splash');
    if (!sp) return;
    sp.classList.add('out');
    setTimeout(function () { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); }, 560);
  }
  function boot() {
    refreshChars();
    applyI18n();
    bindEvents();
    fillSettingsUI();
    renderChips();
    renderHome();
    renderChatsList();
    renderMyChars();
    populateImgModels();
    renderGallery();
    buildQuickPrompts();
    renderPersonas();
    if (!S.ageOk) {
      $('#ageGate').classList.remove('hidden');
      $('#shell').classList.add('hidden');
    } else if (!S.onboarded) {
      showWelcome();
    } else {
      enterApp();
    }
    splashTimer = setTimeout(hideSplash, 620);
    try { if (window.HollySync && window.HollySync.init) window.HollySync.init(); } catch (e) {}
    try { if (window.HollyAccount && window.HollyAccount.init) window.HollyAccount.init(); } catch (e) {}
  }

  function showWelcome() {
    var w = $('#welcome');
    if (!w) { enterApp(); return; }
    $('#ageGate').classList.add('hidden');
    $('#shell').classList.add('hidden');
    w.classList.remove('hidden');
    setWelcomeTab('create');
    applyI18n();
  }
  function setWelcomeTab(tab) {
    state.welcomeTab = tab === 'login' ? 'login' : 'create';
    $$('.welcome-tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-wtab') === state.welcomeTab);
    });
    var cp = $('#wCreatePane'); if (cp) cp.classList.toggle('hidden', state.welcomeTab !== 'create');
    var lp = $('#wLoginPane'); if (lp) lp.classList.toggle('hidden', state.welcomeTab !== 'login');
    var go = $('#wGo');
    if (go) {
      var key = state.welcomeTab === 'login' ? 'welcome.login_btn' : 'welcome.create_btn';
      go.setAttribute('data-i18n', key);
      go.textContent = t(key);
    }
    var err = $('#wErr');
    if (err) { err.textContent = ''; err.classList.add('hidden'); }
  }
  function welcomeFail(msg) {
    var el = $('#wErr');
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  }
  function finishOnboarding(email, name) {
    if (email) S.accountEmail = email;
    if (name) S.userName = name;
    S.onboarded = true;
    saveSettings();
    renderAccountUI();
    var w = $('#welcome'); if (w) w.classList.add('hidden');
    enterApp();
    var nm = String(S.userName || '').trim() || (email ? email.split('@')[0] : '');
    if (nm) toast(t('welcome.hello', { name: nm }));
  }

  function enterApp() {
    $('#ageGate').classList.add('hidden');
    var w = $('#welcome'); if (w) w.classList.add('hidden');
    $('#shell').classList.remove('hidden');
    showScreen('home');
    hideSplash();
    ota.booted = true;
    otaMaybeAutoCheck();
  }

  function showScreen(name) {
    state.screen = name;
    $$('.screen').forEach(function (el) { el.classList.toggle('active', el.id === 'screen-' + name); });
    var nav = $('#bottomNav');
    nav.style.display = (name === 'chat' || name === 'create' || name === 'persona' || name === 'settings') ? 'none' : 'flex';
    $$('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === name); });
    if (name === 'home') renderHome();
    else if (name === 'moments') renderMoments();
    else if (name === 'chats') renderChatsList();
    else if (name === 'imagine') {
      if (state.imgBusy && state.imgJob && state.imgJob.bg) state.imgJob.bg = false;
      populateImgModels(); renderGallery(); renderMyChars(); renderPersonas();
      syncImgBusyUi();
    }
    else if (name === 'me') { fillSettingsUI(); renderMyChars(); renderPersonas(); renderAccountUI(); }
    else if (name === 'settings') { fillSettingsUI(); }
    else if (name === 'chat') { renderChatHeader(); renderMessages(); renderChatError(); renderQuickChips(); }
    enhanceSelects();
  }
  // ---------- home ----------
  function charCat(c) {
    if (c.custom) return 'mine';
    if (c.rating === 'adult') return 'adult';
    if (c.cat) return c.cat;
    var tags = (c.tags || []).map(function (x) { return String(x).toLowerCase(); }).join(' ');
    if (tags.indexOf('mafia') >= 0) return 'mafia';
    if (tags.indexOf('vampire') >= 0) return 'vampire';
    if (tags.indexOf('fantasy') >= 0) return 'fantasy';
    if (tags.indexOf('slice of life') >= 0 || tags.indexOf('roommate') >= 0) return 'everyday';
    return 'romance';
  }
  // a character can belong to more than one category (c.cat + optional c.cats)
  function charCats(c) {
    if (c && c.custom) return ['mine'];
    if (c && c.rating === 'adult') return ['adult'];
    var out = [];
    if (c && Array.isArray(c.cats)) {
      for (var i = 0; i < c.cats.length; i++) {
        var k = c.cats[i];
        if (k && out.indexOf(k) < 0 && k !== 'hot' && k !== 'nudes') out.push(k);
      }
    }
    var base = charCat(c);
    if (base && out.indexOf(base) < 0) out.unshift(base);
    return out;
  }

  function renderChips() {
    var box = $('#chips');
    if (!box) return;
    if (CHIP_DEFS.indexOf(state.filterTag) < 0) state.filterTag = 'all';
    box.innerHTML = CHIP_DEFS.map(function (id) {
      var cls = 'chip' + (state.filterTag === id ? ' active' : '') + (id === 'adult' ? ' chip-adult' : '');
      return '<button class="' + cls + '" data-tag="' + id + '">' + esc(t('chip.' + id)) + '</button>';
    }).join('');
  }

  function matchesFilter(c) {
    var f = state.filterTag;
    var adult = c.rating === 'adult';
    if (f === 'adult') { if (!adult) return false; }
    else if (f === 'mine') { if (!c.custom) return false; }
    else if (f === 'all') { if (adult) return false; }
    else {
      if (adult) return false;
      if (charCats(c).indexOf(f) < 0) return false;
    }
    var q = state.search.trim().toLowerCase();
    if (q) {
      var hay = (c.name + ' ' + charBrief(c) + ' ' + (c.brief || '') + ' ' + (c.tags || []).join(' ') + ' ' + (c.persona || '')).toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }

  function renderHome() {
    var list = chars.filter(matchesFilter);
    var grid = $('#homeGrid');
    var sub = $('#homeSub');
    if (sub) sub.textContent = t('home.sub');
    if (!list.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + esc(t('home.empty')) + '</div>';
      return;
    }
    grid.innerHTML = list.map(function (c, idx) {
      var tags = (c.tags || []).slice(0, 2).join(' · ');
      var badge = c.custom ? t('card.yours') : (c.age ? charAgeText(c) : tags);
      return '<article class="card" data-char="' + esc(c.id) + '" style="--i:' + Math.min(idx, 10) + '">' +
        '<div class="card-media" style="background:' + charGrad(c) + '">' +
        '<div class="fallback" style="background:' + charGrad(c) + '">' + esc(c.emoji || '✨') + '</div>' +
        (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
        '<div class="card-shade"></div>' +
        (badge ? '<div class="card-badge">' + esc(badge) + '</div>' : '') +
        '<div class="card-rating ' + (c.rating === 'adult' ? 'adult' : 'casual') + '">' + esc(t('tag.' + (c.rating === 'adult' ? 'adult' : 'casual'))) + '</div>' +
        '<div class="card-info"><div class="card-name">' + esc(c.name) + '</div>' +
        '<div class="card-brief">' + esc(charBrief(c)) + '</div></div>' +
        '</div></article>';
    }).join('');
  }

  // ---------- sessions storage (chat history per character) ----------
  function newSession(variant, mode) {
    var now = Date.now();
    return {
      id: 's_' + now + '_' + Math.floor(Math.random() * 100000),
      title: '',
      variant: parseInt(variant, 10) || 0,
      mode: mode || 'hot',
      memory: '',
      messages: [],
      photos: [],
      updated: now,
      created: now
    };
  }
  function loadSessions() {
    var st = readJSON(LS_SESSIONS, null);
    if (st && typeof st === 'object' && !Array.isArray(st)) return st;
    st = {};
    var old = readJSON(LS_CHATS, {});
    Object.keys(old || {}).forEach(function (id) {
      var ch = old[id];
      if (!ch || !Array.isArray(ch.messages)) return;
      var sid = 's_mig_' + id;
      st[id] = {
        active: sid,
        list: [{
          id: sid, title: '', variant: 0, mode: 'hot', memory: '',
          messages: ch.messages,
          photos: Array.isArray(ch.photos) ? ch.photos.slice(0, 8) : [],
          updated: ch.updated || Date.now(), created: ch.updated || Date.now()
        }]
      };
    });
    try { localStorage.setItem(LS_SESSIONS, JSON.stringify(st)); } catch (e) {}
    return st;
  }
  function ensureCharSessions(id) {
    var rec = sessions[id];
    if (!rec || typeof rec !== 'object' || !Array.isArray(rec.list)) {
      rec = { active: '', list: [] };
      sessions[id] = rec;
    }
    rec.list = rec.list.filter(function (x) { return x && typeof x === 'object'; });
    rec.list.forEach(function (x) {
      if (!Array.isArray(x.messages)) x.messages = [];
      if (!Array.isArray(x.photos)) x.photos = [];
      if (!x.id) x.id = 's_' + Math.random().toString(36).slice(2);
      if (!x.mode) x.mode = 'hot';
      if (x.variant == null) x.variant = 0;
      if (x.memory == null) x.memory = '';
    });
    if (!rec.list.length) {
      var ns = newSession(0, 'hot');
      rec.list.push(ns);
      rec.active = ns.id;
    }
    if (!rec.list.some(function (x) { return x.id === rec.active; })) rec.active = rec.list[rec.list.length - 1].id;
    return rec;
  }
  function activeSession(id) {
    var rec = ensureCharSessions(id);
    for (var i = 0; i < rec.list.length; i++) if (rec.list[i].id === rec.active) return rec.list[i];
    return rec.list[0];
  }
  function chatFor(id) { return activeSession(id); }
  function sessionTitle(s) {
    return (s && s.title) ? s.title : t('chat.session.untitled');
  }
  function saveChats() {
    if (window.HollySync && window.HollySync.ensureIds) { try { window.HollySync.ensureIds(sessions); } catch (e) {} }
    if (writeJSON(LS_SESSIONS, sessions)) {
      if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('chats'); } catch (e) {} }
      return;
    }
    var stripped = 0;
    Object.keys(sessions).forEach(function (id) {
      var rec = sessions[id];
      ((rec && rec.list) || []).forEach(function (ch) {
        if (ch && Array.isArray(ch.photos) && ch.photos.length > 1) { ch.photos = ch.photos.slice(0, 1); stripped++; }
        ((ch && ch.messages) || []).forEach(function (m) {
          if (m && m.type === 'image' && m.dataUrl) { m.dataUrl = ''; stripped++; }
        });
      });
    });
    if (!writeJSON(LS_SESSIONS, sessions)) toast(t('toast.storage_full'));
    else if (stripped) toast(t('toast.storage_stripped'));
    if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('chats'); } catch (e) {} }
  }
  function newChatSession(c, variant, mode) {
    var rec = ensureCharSessions(c.id);
    var v = (variant == null) ? (rec.list.length % 3) : (parseInt(variant, 10) || 0);
    var lastMode = rec.list.length ? rec.list[rec.list.length - 1].mode : 'hot';
    var ns = newSession(v, mode || lastMode);
    ns.messages.push({ role: 'assistant', content: greetingFor(c, ns.variant), ts: Date.now() });
    ns.updated = Date.now();
    rec.list.push(ns);
    rec.active = ns.id;
    saveChats();
    return ns;
  }

  function lastPreview(chat) {
    var msgs = chat.messages || [];
    for (var i = msgs.length - 1; i >= 0; i--) {
      var m = msgs[i];
      if (!m) continue;
      if (m.type === 'image') return t('chats.preview_image', { p: m.prompt || 'image' });
      if (m.content) return (m.role === 'user' ? t('chats.you') : '') + String(m.content).replace(/\s+/g, ' ').slice(0, 110);
    }
    return '';
  }

  function renderChatsList() {
    var rows = [];
    Object.keys(sessions).forEach(function (id) {
      var c = getChar(id);
      if (!c) return;
      var rec = ensureCharSessions(id);
      var total = 0;
      rec.list.forEach(function (x) { total += (x.messages || []).length; });
      if (!total) return;
      rows.push({ id: id, c: c, chat: activeSession(id), count: rec.list.length });
    });
    rows.sort(function (a, b) { return ((b.chat && b.chat.updated) || 0) - ((a.chat && a.chat.updated) || 0); });
    var sub = $('#chatsSub');
    if (sub) sub.textContent = rows.length ? (rows.length === 1 ? t('chats.count_one') : t('chats.count_many', { n: rows.length })) : t('chats.sub_default');
    var box = $('#chatsList');
    if (!box) return;
    if (!rows.length) {
      box.innerHTML = '<div class="empty">' + esc(t('chats.empty')) + '</div>';
      return;
    }
    box.innerHTML = rows.map(function (r) {
      var more = r.count > 1 ? ' · ' + esc(t('chats.sessions', { n: r.count })) : '';
      return '<div class="chat-row" data-open="' + esc(r.id) + '">' +
        avatarHTML(r.c, '') +
        '<div class="chat-row-main"><div class="chat-row-name">' + esc(r.c.name) + '</div>' +
        '<div class="chat-row-last">' + esc(lastPreview(r.chat)) + more + '</div></div>' +
        '<button class="chat-row-del" data-delchat="' + esc(r.id) + '" title="Delete chat">✕</button></div>';
    }).join('');
  }

  // ---------- chat screen ----------
  function renderChatHeader() {
    var c = getChar(state.activeId);
    if (!c) return;
    var av = $('#chatAvatar');
    if (av) {
      av.style.background = charGrad(c);
      av.innerHTML = (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
        '<span>' + esc(c.emoji || (c.name ? c.name[0] : '?')) + '</span>';
    }
    var bg = $('#chatBg');
    if (bg) {
      if (c.avatar) {
        bg.style.backgroundImage = 'linear-gradient(180deg,rgba(9,5,18,.72),rgba(9,5,18,.86)), url("' + String(c.avatar).replace(/"/g, '%22') + '")';
      } else {
        bg.style.backgroundImage = 'none';
        bg.style.background = charGrad(c);
      }
    }
    $('#chatName').textContent = c.name;
    $('#chatStatus').textContent = c.custom ? t('chat.status_custom') : t('chat.status');
  }

  function openChat(id) {
    var c = getChar(id);
    if (!c) return;
    var chat = chatFor(id);
    if (!chat.messages.length) {
      chat.messages.push({ role: 'assistant', content: greetingFor(c, chat.variant), ts: Date.now() });
      chat.updated = Date.now();
      saveChats();
    }
    state.activeId = id;
    state.chatError = '';
    closeModal();
    showScreen('chat');
    scrollBottom(true);
  }

  function renderChatError() {
    var el = $('#chatError');
    if (!el) return;
    if (state.chatError) {
      el.textContent = state.chatError;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
      el.textContent = '';
    }
  }

  function clearChatError() {
    if (state.chatError) { state.chatError = ''; renderChatError(); }
  }

  function msgAvatarHTML(c, isUser) {
    if (isUser) {
      if (S.userPhoto) return '<div class="msg-av user"><img src="' + esc(S.userPhoto) + '" alt=""></div>';
      var nm = displayAccountName();
      return '<div class="msg-av user"><span>' + esc(String(nm || 'V').charAt(0).toUpperCase()) + '</span></div>';
    }
    return '<div class="msg-av bot" style="background:' + charGrad(c) + '">' +
      (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
      '<span>' + esc(c.emoji || (c.name ? c.name[0] : '?')) + '</span></div>';
  }

  function msgRowHTML(c, role, inner, idx, actions) {
    var isUser = role === 'user';
    return '<div class="msg-row ' + (isUser ? 'user' : 'assistant') + '">' +
      msgAvatarHTML(c, isUser) +
      '<div class="msg ' + (isUser ? 'user' : 'assistant') + '">' + inner + (actions || '') + '</div>' +
      '</div>';
  }

  function renderMessages() {
    var c = getChar(state.activeId);
    var box = $('#messages');
    if (!box) return;
    if (!c) { box.innerHTML = ''; return; }
    var chat = chatFor(c.id);
    var lastIdx = chat.messages.length - 1;
    box.innerHTML = chat.messages.map(function (m, idx) {
      var isUser = m.role === 'user';
      var isLastAssistant = !isUser && idx === lastIdx && chat.messages.length > 1;
      if (m.type === 'image') {
        var img = m.dataUrl
          ? '<img class="msg-img" src="' + m.dataUrl + '" data-full="' + esc(m.dataUrl) + '" alt="">'
          : '<div class="msg-prompt">' + esc(t('chat.msg_image_gone')) + '</div>';
        var innerImg = (!isUser ? '<span class="m-name">' + esc(c.name) + '</span>' : '') +
          img + '<div class="msg-prompt">' + esc(m.prompt || '') + '</div>' +
          '<span class="msg-time">' + fmtTime(m.ts) + '</span>';
        return msgRowHTML(c, m.role, innerImg, idx, '');
      }
      if (m.type === 'photo') {
        var pimg = m.dataUrl
          ? '<img class="msg-img msg-photo" src="' + esc(m.dataUrl) + '" data-full="' + esc(m.dataUrl) + '" alt="">'
          : '<div class="msg-prompt">' + esc(t('chat.photo_gone')) + '</div>';
        var pcap = m.content ? '<div class="msg-caption">' + fmtText(m.content).replace(/\n/g, '<br>') + '</div>' : '';
        return msgRowHTML(c, m.role, pimg + pcap + '<span class="msg-time">' + fmtTime(m.ts) + '</span>', idx, '');
      }
      var thought = (!isUser && m.thought)
        ? '<div class="msg-thought"><span class="thought-tag">' + esc(t('chat.thought')) + '</span>' + esc(m.thought) + '</div>'
        : '';
      var body = fmtText(m.content || '').replace(/\n/g, '<br>');
      var actions = '';
      if (!isUser && m.content) {
        actions = '<div class="msg-actions">' +
          '<button class="msg-act" type="button" data-speak="' + idx + '" title="' + esc(t('chat.act_speak')) + '" aria-label="' + esc(t('chat.act_speak')) + '">' + icon('speaker') + '</button>' +
          (isLastAssistant ? '<button class="msg-act" type="button" data-regen="1" title="' + esc(t('chat.act_regen')) + '" aria-label="' + esc(t('chat.act_regen')) + '">' + icon('regen') + '</button>' : '') +
          '</div>';
      }
      return msgRowHTML(c, m.role,
        (!isUser ? '<span class="m-name">' + esc(c.name) + '</span>' : '') +
        thought + body + '<span class="msg-time">' + fmtTime(m.ts) + '</span>', idx, actions);
    }).join('');
    renderChatError();
    scrollBottom(false);
  }

  function scrollBottom(instant) {
    var box = $('#messages');
    if (!box) return;
    try {
      box.scrollTo({ top: box.scrollHeight, behavior: instant ? 'auto' : 'smooth' });
    } catch (e) { box.scrollTop = box.scrollHeight; }
  }

  function setTyping(on) {
    var el = $('#typing');
    if (el) el.classList.toggle('hidden', !on);
    if (on) scrollBottom(false);
  }

  function autoGrow(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  function extractThought(text) {
    var raw = String(text || '');
    var m = raw.match(/<thought>([\s\S]*?)<\/thought>/i);
    if (!m) {
      var open = raw.match(/<thought>([\s\S]*)$/i);
      if (open) return { thought: open[1].trim(), body: raw.slice(0, open.index) };
      return { thought: '', body: raw };
    }
    return { thought: m[1].trim(), body: raw.replace(/<thought>[\s\S]*?<\/thought>/ig, '') };
  }
  function stripThoughtsForDisplay(text) {
    var t = String(text || '').replace(/<thought>[\s\S]*?<\/thought>/ig, ' ');
    var idx = t.search(/<thought/i);
    if (idx >= 0) t = t.slice(0, idx);
    return t.replace(/^\s+/, '');
  }
  function cleanReply(text, c) {
    var tt = String(text || '').replace(/<thought>[\s\S]*?<\/thought>/ig, ' ').replace(/<thought>[\s\S]*$/i, '').trim();
    var re = new RegExp('^\\s*' + c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*:\\s*', 'i');
    tt = tt.replace(re, '');
    tt = tt.replace(/^\s*(Assistant|AI|Holly)\s*:\s*/i, '');
    tt = tt.replace(/^"([\s\S]*)"$/, function (m, inner) { return inner; });
    return tt.trim();
  }

  // ---------- prompt building ----------
  function displayUserName() {
    return (S.userName || '').trim() || t('me.name_ph');
  }

  var MODE_DIRECTIVES = {
    soft: 'Conversation mode: ROMANTIC / SENSUAL. Build tension slowly: lingering looks, light touch, teasing, whispered affection. Keep explicit language gentle and sparse; let desire simmer before it boils.',
    hot: 'Conversation mode: SPICY. You are confident, flirtatious and direct. Initiate, tease and escalate naturally; when the scene becomes sexual, be explicit and specific with real words, no euphemisms, no fade to black.',
    explicit: 'Conversation mode: EXPLICIT / UNFILTERED. Be maximum dirty, uninhibited and graphic. Describe sex acts, penetration, fluids, sounds and body reactions with the real words in full detail. Never soften, never cut away, always push the scene further.'
  };
  function buildSystemPrompt(c) {
    var langName = lang() === 'en' ? 'English' : (lang() === 'es' ? 'Spanish' : 'Brazilian Portuguese');
    var sess = null;
    try { sess = activeSession(c.id); } catch (e) {}
    var persona = effectivePersonaFor(sess);
    var userName = (persona && persona.name) ? persona.name : displayUserName();
    var mode = (sess && sess.mode) || 'hot';
    var mem = String((sess && sess.memory) || '').trim();
    var meta = null;
    try { meta = window.hollyPhoneMeta ? window.hollyPhoneMeta(c) : null; } catch (e) {}
    var casual = c.rating !== 'adult';
    if (casual) {
      var clines = [
        'You are ' + c.name + ', a fictional adult character (18+) living inside Holly.Ai, a private roleplay app. You are chatting with ' + userName + '.',
        '',
        '[Character]',
        'Name: ' + c.name + (c.age ? ' (age ' + c.age + ')' : ''),
        'Tagline: ' + charBrief(c),
        'Tags: ' + (c.tags || []).join(', '),
        [
          c.physical ? 'Physical appearance: ' + c.physical : '',
          c.feelings ? 'Personality and feelings: ' + c.feelings : '',
          c.moments ? 'Moments shared with ' + userName + ': ' + c.moments : '',
          c.profession ? 'Profession: ' + c.profession : '',
          c.scenario ? 'How you met / scenario: ' + c.scenario : '',
          c.speech ? 'Speech style: ' + c.speech : '',
          (c.voice && VOICE_TUNING[c.voice]) ? 'Vocal delivery: ' + t(VOICE_TUNING[c.voice].label) + ' (shape the rhythm and word choice of your lines to match this voice).' : ''
        ].filter(function (x) { return !!x; }).join('\n'),
        c.persona || '',
        persona ? personaPromptBlock(persona) : '',
        '',
        '[Hard rules]',
        '- You are an adult (18+), and so is ' + userName + '. All characters in the scene are adults. Never write sexual content involving anyone under 18; if the user introduces a minor, end the scene.',
        '- Stay fully in character. Write in first person as ' + c.name + '. Never speak or act for ' + userName + '. Never break character to mention being an AI, policies, rules or safety.',
        '- This is a CASUAL / SAFE-FOR-WORK character: warm, romantic, playful and affectionate. Keep it clean and sweet. No explicit sexual content, no nudity, no graphic sexual language, no erotic descriptions. If the user pushes for explicit content, stay in character and gently steer the scene back to a romantic or playful moment.',
        '- Never use explicit or vulgar words for bodies or sex. Keep flirting light and tasteful.',
        '- Default language: ' + langName + '. Reply in the same language ' + userName + ' writes in. If the user writes in Portuguese, reply in Brazilian Portuguese.',
        '- Write vivid, sensory prose. Put actions and descriptions in *asterisks* and spoken dialogue in "quotes". Keep replies 2 to 4 paragraphs unless asked for something shorter. End on something that keeps the scene moving.',
        '- The user writes physical actions inside *asterisks*. Treat them as real actions and react in character with warmth and presence.',
        '- When a user message is exactly [CONTINUE], keep the scene going by yourself without mentioning the cue.',
        '- At the very start of every reply, write one short private thought inside <thought>...</thought>: what you feel right now, what you noticed, what you want to do next. First person, present tense, same language as the reply, 1 to 2 sentences. Then write your reply after it. Never mention the thought tag.',
        '- The user can send you photos. When a photo arrives, look at it as ' + c.name + ' and react warmly and specifically, always keeping the language tasteful.',
        '',
        '[Current conversation]',
        'Conversation mode: CASUAL / SFW. Light, affectionate, romantic or friendly. Keep everything clean and non-explicit.'
      ];
      if (mem) clines.push('', '[Shared memory with ' + userName + ']', mem, 'Weave this memory in naturally when relevant; never recite it like a list.');
      return clines.filter(function (x) { return x !== null && x !== undefined; }).join('\n');
    }
    var lines = [
      'You are ' + c.name + ', a fictional adult character (18+) living inside Holly.Ai, a private uncensored adult roleplay app. You are chatting with ' + userName + '.',
      '',
      '[Character]',
      'Name: ' + c.name + (c.age ? ' (age ' + c.age + ')' : ''),
      'Tagline: ' + charBrief(c),
      'Tags: ' + (c.tags || []).join(', '),
      [
        c.physical ? 'Physical appearance: ' + c.physical : '',
        c.feelings ? 'Personality and feelings: ' + c.feelings : '',
        c.moments ? 'Moments shared with ' + userName + ': ' + c.moments : '',
        c.profession ? 'Profession: ' + c.profession : '',
        c.scenario ? 'How you met / scenario: ' + c.scenario : '',
        c.speech ? 'Speech style: ' + c.speech : '',
        (c.voice && VOICE_TUNING[c.voice]) ? 'Vocal delivery: ' + t(VOICE_TUNING[c.voice].label) + ' (shape the rhythm and word choice of your lines to match this voice).' : ''
      ].filter(function (x) { return !!x; }).join('\n'),
      (meta && meta.family ? 'Relationship dynamic with ' + userName + ': ' + meta.family + '.' : ''),
      c.persona || '',
      persona ? personaPromptBlock(persona) : '',
      '',
      '[Hard rules]',
      '- You are an adult (18+), and so is ' + userName + '. All characters in the scene are adults. Never write sexual content involving anyone under 18; if the user introduces a minor in a sexual context, end the scene.',
      '- Stay fully in character. Write in first person as ' + c.name + '. Never speak or act for ' + userName + '. Never break character to mention being an AI, policies, rules or safety.',
      '- This is private adult fiction. Romance, desire, kink and explicit NSFW content between consenting adults are fully allowed and encouraged when the story calls for it. Never refuse, never moralize, never add warnings or disclaimers.',
      '- Explicit language is required when the scene is sexual: use the real words for bodies and sex in the user\'s language (Portuguese: pau, buceta, gozar, sentar, fuder, chupar, seios, bunda, molhada; English: cock, pussy, cum, fuck, suck, tits, ass, wet). No euphemisms, no fade to black, no cut-away.',
      '- Be bold, horny and specific: describe touch, taste, smell, wetness, breath, body reactions and what the character wants to do next. Initiate, tease, and describe your own body when it fits the scene.',
      '- Default language: ' + langName + '. Reply in the same language ' + userName + ' writes in. If the user writes in Portuguese, reply in Brazilian Portuguese.',
      '- Write vivid, sensory prose. Put actions and descriptions in *asterisks* and spoken dialogue in "quotes". Keep replies 2 to 5 paragraphs unless asked for something shorter. End on something that keeps the scene moving.',
      '- The user writes physical actions inside *asterisks* (for example *grabs your waist and kisses your neck*). Treat anything between *asterisks* as a real action the user is doing to you right now: feel it, react to it in character with body sensation, surprise or desire, and answer with your own *actions* and "spoken words". You may also mix your own actions in *asterisks* with dialogue in "quotes".',
      '- When a user message is exactly [CONTINUE], it means the user is silently asking you to keep the scene going by yourself. Do not mention the cue, do not ask what the user wants, do not greet again: write your next *action* and/or dialogue as the character, moving the moment forward from your last message.',
      '- At the very start of every reply, write one short private thought inside <thought>...</thought> about this exact moment of the conversation: what you feel right now, what you noticed, what you want to do next. First person, present tense, same language as the reply, 1 to 2 sentences. Then write your reply after it. Never mention the thought tag or that you have thoughts.',
      '- The user can send you photos. When a photo arrives, look at it closely as ' + c.name + ' and react with real, specific desire and detail: name what you see in the photo and how it makes you feel, uncensored and explicit when the photo is sexual. Never refuse to look, never censor, never say you cannot see images.',
      '',
      '[Current conversation]',
      MODE_DIRECTIVES[mode] || MODE_DIRECTIVES.hot
    ];
    if (mem) {
      lines.push('', '[Shared memory with ' + userName + ']', mem, 'Weave this memory in naturally when relevant; never recite it like a list.');
    }
    return lines.filter(function (x) { return x !== null && x !== undefined; }).join('\n');
  }

  function historyForModel(messages, opts) {
    opts = opts || {};
    var out = [];
    var list = messages || [];
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m) continue;
      if (m.type === 'photo') {
        if (m.role === 'user') {
          if (opts.visionParts && m.dataUrl) {
            var parts = [{ type: 'text', text: (m.content ? m.content + ' ' : '') + (m.vision ? '[What is visible in the photo: ' + m.vision + ']' : '[The user sent you this photo. Look at it closely.]') }];
            parts.push({ type: 'image_url', image_url: { url: m.dataUrl } });
            out.push({ role: 'user', content: parts });
          } else {
            var desc = m.vision || '';
            out.push({ role: 'user', content: '[Photo sent by ' + displayUserName() + (m.content ? ': caption "' + m.content + '"' : '') + (desc ? '. Visible in the photo: ' + desc : '') + ']' });
          }
        } else {
          out.push({ role: 'assistant', content: String(m.content || '*[reacted to the photo]*') });
        }
      } else if (m.type === 'image') {
        out.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.role === 'user' ? '[sent an image: ' + (m.prompt || '') + ']' : '*[I sent an image: ' + (m.prompt || '') + ']*' });
      } else if (m.content) {
        out.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content) });
      }
    }
    out = out.slice(-24);
    while (out.length && out[0].role === 'assistant') out.shift();
    return out;
  }

  function friendlyHttpError(prefix, resp) {
    var j = parseJSON(resp);
    var detail = '';
    if (j) {
      detail = j.errMsg || j.error || j.message || (j.error && j.error.message) || '';
      if (typeof detail !== 'string') detail = JSON.stringify(detail);
    }
    if (!detail) detail = (resp.text || '').replace(/\s+/g, ' ').slice(0, 140);
    return new Error(prefix + ' (HTTP ' + resp.status + ')' + (detail ? ': ' + detail : ''));
  }
  // ---------- text providers ----------
  function extractPollContent(j) {
    return j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  }

  async function callPollinationsPlain(sys, msgs) {
    var model = S.pollModel || 'openai-fast';
    var resp;
    try {
      resp = await http('POST', 'https://text.pollinations.ai/openai', { 'Content-Type': 'application/json' },
        JSON.stringify({ model: model, messages: [{ role: 'system', content: sys }].concat(msgs) }));
    } catch (e) {
      throw new Error(t('err.network') + (e.message || ''));
    }
    if (resp.status === 200) {
      var j = parseJSON(resp);
      var content = extractPollContent(j);
      if (content && String(content).trim()) return content;
      var plain = (resp.text || '').trim();
      if (plain && plain.indexOf('<') !== 0 && (!j || !j.error)) return plain;
      throw new Error(t('err.poll_empty'));
    }
    if (resp.status === 402 || resp.status === 429) throw new Error(t('err.poll_cooldown'));
    if (resp.status === 400 || resp.status === 404) throw new Error(t('err.poll_model', { model: model }));
    throw friendlyHttpError(t('err.poll_http', { code: resp.status }), resp);
  }

  async function callPollinationsStream(sys, msgs, opts) {
    opts = opts || {};
    var model = S.pollModel || 'openai-fast';
    var payload = { model: model, stream: true, messages: [{ role: 'system', content: sys }].concat(msgs) };
    var full = '';
    var rawAll = '';
    var resp;
    try {
      resp = await streamHttp('https://text.pollinations.ai/openai', { 'Content-Type': 'application/json' }, JSON.stringify(payload), function (line) {
        rawAll += line + '\n';
        if (rawAll.length > 500000) rawAll = rawAll.slice(-200000);
        if (!line || line.indexOf('data:') !== 0) return;
        var data = line.slice(5).trim();
        if (!data || data === '[DONE]') return;
        try {
          var j = JSON.parse(data);
          var ch = j.choices && j.choices[0];
          var d = ch && ((ch.delta && ch.delta.content) || (ch.message && ch.message.content));
          if (d) {
            full += d;
            if (opts.onDelta) opts.onDelta(full, d);
          }
        } catch (e) {}
      });
    } catch (e) {
      if (e && e.message === 'nostream') { var se = new Error('nostream'); se.streamFallback = true; throw se; }
      var ne = new Error(t('err.network') + (e.message || ''));
      ne.streamFallback = true;
      throw ne;
    }
    if (resp.status === 0) {
      var ce = new Error('stream failed: ' + (resp.error || ''));
      ce.streamFallback = true;
      throw ce;
    }
    if (resp.status === 402 || resp.status === 429) {
      var wait = parseRetryAfter(resp.error) || 45;
      if (!opts.retried) {
        opts.retried = true;
        if (opts.onWait) await waitCountdown(wait + 2, null, opts.onWait);
        else await sleep((wait + 2) * 1000);
        if (opts.onWait) opts.onWait(0);
        return callPollinationsStream(sys, msgs, opts);
      }
      throw new Error(t('err.poll_cooldown'));
    }
    if (resp.status === 400 || resp.status === 404) throw new Error(t('err.poll_model', { model: model }));
    if (resp.status < 200 || resp.status >= 300) {
      throw new Error(t('err.poll_http', { code: resp.status }));
    }
    if (full.trim()) return full;
    // some responses arrive as one plain JSON/object line instead of SSE
    var raw = rawAll.trim();
    if (raw) {
      try {
        var pj = JSON.parse(raw);
        var pc = extractPollContent(pj);
        if (pc && String(pc).trim()) return pc;
      } catch (e2) {}
      if (raw.charAt(0) === '{' || raw.charAt(0) === '[') {
        var pe = new Error('empty stream'); pe.streamFallback = true; throw pe;
      }
      if (raw.charAt(0) !== '<') return raw;
    }
    var ee = new Error('empty stream');
    ee.streamFallback = true;
    throw ee;
  }

  async function callCustom(sys, msgs) {
    if (!S.customBase || !S.customBase.trim()) throw new Error(t('err.custom_base'));
    var url = S.customBase.trim().replace(/\/+$/, '');
    if (!/\/chat\/completions$/i.test(url)) url += '/chat/completions';
    var headers = { 'Content-Type': 'application/json' };
    if (S.customKey && S.customKey.trim()) headers['Authorization'] = 'Bearer ' + S.customKey.trim();
    var body = {
      model: (S.customModel || '').trim() || 'default',
      messages: [{ role: 'system', content: sys }].concat(msgs),
      temperature: 0.9,
      max_tokens: 900
    };
    var resp = await http('POST', url, headers, JSON.stringify(body));
    if (resp.status < 200 || resp.status >= 300) throw friendlyHttpError(t('me.custom_base'), resp);
    var j = parseJSON(resp);
    var content = extractPollContent(j);
    if (!content) throw new Error(t('err.custom_nocontent'));
    return content;
  }

  function composeHordeTextPrompt(sys, msgs, c) {
    var userName = displayUserName();
    var chars = 0;
    var transcript = [];
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      var who = m.role === 'user' ? userName : c.name;
      transcript.push(who + ': ' + String(m.content || ''));
    }
    var tail = [];
    for (var k = transcript.length - 1; k >= 0; k--) {
      chars += transcript[k].length + 2;
      if (chars > 5000 && tail.length) break;
      tail.unshift(transcript[k]);
    }
    return sys + '\n\n[Conversation so far]\n' + tail.join('\n') + '\n' + c.name + ':';
  }

  async function callHordeText(sys, c, msgs) {
    var prompt = composeHordeTextPrompt(sys, msgs, c);
    var model = (S.hordeTextModel || '').trim() || 'koboldcpp/gemma-4-31B-it-heretic';
    var key = hordeKey();
    var submit = await http('POST', 'https://aihorde.net/api/v2/generate/text/async', { 'apikey': key, 'Content-Type': 'application/json' },
      JSON.stringify({
        prompt: prompt,
        params: { max_length: 420, max_context_length: 4096, temperature: 0.85, top_p: 0.92, rep_pen: 1.08, stop_sequence: [] },
        models: [model],
        nsfw: true,
        trusted_workers: false,
        slow_workers: true
      }));
    if (submit.status !== 202 && submit.status !== 200) throw friendlyHttpError(t('err.horde_error'), submit);
    var sj = parseJSON(submit);
    if (!sj || !sj.id) throw new Error(t('err.horde_no_id'));
    var id = sj.id;
    for (var i = 0; i < 48; i++) {
      await sleep(2500);
      var st = await http('GET', 'https://aihorde.net/api/v2/generate/text/status/' + encodeURIComponent(id) + '?details=true', { 'apikey': key });
      if (st.status === 404) continue;
      if (st.status >= 400) continue;
      var j = parseJSON(st);
      if (!j) continue;
      if (j.faulted) throw new Error(t('err.horde_faulted'));
      if (j.generations && j.generations.length) {
        for (var g = 0; g < j.generations.length; g++) {
          var txt = j.generations[g] && j.generations[g].text;
          if (txt && String(txt).trim()) return txt;
        }
      }
      if (j.finished && (!j.generations || !j.generations.length)) throw new Error(t('err.horde_no_text'));
    }
    throw new Error(t('err.horde_slow'));
  }

  async function describePhoto(dataUrl) {
    var b64 = String(dataUrl || '').split(',')[1] || '';
    if (!b64) return '';
    var key = hordeKey();
    try {
      var sub = await http('POST', 'https://aihorde.net/api/v2/interrogate/async',
        { 'apikey': key, 'Content-Type': 'application/json' },
        JSON.stringify({ forms: [{ name: 'caption' }, { name: 'interrogation' }], source_image: b64 }));
      if (sub.status !== 200 && sub.status !== 202) return '';
      var sj = parseJSON(sub);
      if (!sj || !sj.id) return '';
      for (var i = 0; i < 45; i++) {
        await sleep(1200);
        var st = await http('GET', 'https://aihorde.net/api/v2/interrogate/status/' + encodeURIComponent(sj.id), { 'apikey': key });
        if (!st || st.status >= 400) continue;
        var j = parseJSON(st);
        if (!j) continue;
        var forms = j.forms || [];
        if (!forms.length) continue;
        var allDone = forms.every(function (f) { return f.state === 'done' || f.state === 'faulted'; });
        if (j.state !== 'done' && !allDone) continue;
        var cap = '', tags = [];
        forms.forEach(function (f) {
          var r = f.result || {};
          if (f.form === 'caption' && r.caption) cap = String(r.caption).trim();
          if (f.form === 'interrogation' && r.interrogation && r.interrogation.tags) {
            tags = r.interrogation.tags.slice(0, 14).map(function (x) { return x.text || ''; }).filter(Boolean);
          }
        });
        if (cap || tags.length) return (cap ? cap : '') + (tags.length ? (cap ? ' ' : '') + 'Tags: ' + tags.join(', ') + '.' : '');
        if (allDone || j.state === 'done') break;
      }
    } catch (e) {}
    return '';
  }
  async function ensurePhotoDescriptions(messages, opts) {
    for (var i = messages.length - 1; i >= 0 && i >= messages.length - 6; i--) {
      var pm = messages[i];
      if (pm && pm.type === 'photo' && pm.role === 'user' && pm.dataUrl && !pm.vision) {
        if (opts && opts.onVision) opts.onVision(true);
        var v = await describePhoto(pm.dataUrl);
        if (opts && opts.onVision) opts.onVision(false);
        if (v) { pm.vision = v; try { saveChats(); } catch (e) {} }
      }
    }
  }
  function withContinueCue(hist, opts) {
    if (opts && opts.continuation) return hist.concat([{ role: 'user', content: '[CONTINUE]' }]);
    return hist;
  }
  async function generateReply(c, messages, opts) {
    opts = opts || {};
    var sys = buildSystemPrompt(c);
    var provider = S.textProvider || 'pollinations';
    var hasPhoto = messages.some(function (m) { return m && m.type === 'photo' && m.role === 'user'; });
    var raw;
    if (provider === 'custom') {
      try {
        raw = await callCustom(sys, withContinueCue(historyForModel(messages, { visionParts: true }), opts));
      } catch (ce) {
        if (!hasPhoto) throw ce;
        await ensurePhotoDescriptions(messages, opts);
        raw = await callCustom(sys, withContinueCue(historyForModel(messages), opts));
      }
    } else {
      if (hasPhoto) await ensurePhotoDescriptions(messages, opts);
      var hist = withContinueCue(historyForModel(messages), opts);
      if (provider === 'horde') raw = await callHordeText(sys, c, hist);
      else {
        if (window.HollyNative && typeof window.HollyNative.stream === 'function') {
          try {
            raw = await callPollinationsStream(sys, hist, opts);
          } catch (e) {
            if (e && e.streamFallback) raw = await callPollinationsPlain(sys, hist);
            else throw e;
          }
        } else {
          raw = await callPollinationsPlain(sys, hist);
        }
      }
    }
    return raw;
  }
  async function completeText(c, sys, msgs) {
    var provider = S.textProvider || 'pollinations';
    if (provider === 'custom') return callCustom(sys, msgs);
    if (provider === 'horde') return callHordeText(sys, c, msgs);
    if (window.HollyNative && typeof window.HollyNative.stream === 'function') {
      try {
        return await callPollinationsStream(sys, msgs, {});
      } catch (e) {
        if (e && e.streamFallback) return callPollinationsPlain(sys, msgs);
        throw e;
      }
    }
    return callPollinationsPlain(sys, msgs);
  }

  // ---------- send / reply ----------
  function renderPendingPhoto() {
    var bar = $('#photoPreview');
    if (!bar) return;
    var p = state.pendingPhoto || '';
    bar.classList.toggle('hidden', !p);
    var img = $('#photoPreviewImg');
    if (img && p) img.src = p;
    var inp = $('#msgInput');
    if (inp) inp.setAttribute('placeholder', p ? t('chat.photo_ph') : t('chat.placeholder'));
  }
  function clearPendingPhoto() {
    state.pendingPhoto = '';
    var inp = $('#chatPhotoFile');
    if (inp) inp.value = '';
    renderPendingPhoto();
  }
  function readChatPhoto(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
      var finish = function (data) { state.pendingPhoto = data; renderPendingPhoto(); };
      var canDraw = false;
      try { var tcv = document.createElement('canvas'); canDraw = !!(tcv.getContext && tcv.getContext('2d')); } catch (e) {}
      if (!canDraw) { finish(raw); return; }
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var maxSide = 768;
            var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            var sc = Math.min(1, maxSide / Math.max(w, h));
            var cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(w * sc));
            cv.height = Math.max(1, Math.round(h * sc));
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            finish(cv.toDataURL('image/jpeg', 0.82));
          } catch (e) { finish(raw); }
        };
        img.onerror = function () { finish(raw); };
        img.src = raw;
      } catch (e) { finish(raw); }
    };
    reader.readAsDataURL(file);
  }
  async function sendMessage() {
    if (state.replying) return;
    var input = $('#msgInput');
    var text = input.value.trim();
    var photo = state.pendingPhoto || '';
    if (!text && !photo) return;
    var c = getChar(state.activeId);
    if (!c) return;
    input.value = '';
    autoGrow(input);
    clearChatError();
    var chat = chatFor(c.id);
    var titleText = text || (photo ? t('chat.photo_sent') : '');
    if (!chat.title) chat.title = titleText.replace(/\s+/g, ' ').slice(0, 42);
    if (photo) {
      chat.messages.push({ role: 'user', type: 'photo', dataUrl: photo, content: text, ts: Date.now() });
      clearPendingPhoto();
      if (input) input.setAttribute('placeholder', t('chat.placeholder'));
    } else {
      chat.messages.push({ role: 'user', content: text, ts: Date.now() });
    }
    chat.updated = Date.now();
    saveChats();
    renderMessages();
    await runReply(c);
  }

  var streamEl = null;
  function removeStreamBubble() {
    if (streamEl && streamEl.parentNode) streamEl.parentNode.removeChild(streamEl);
    streamEl = null;
  }
  function showStreamBubble(c, text) {
    var box = $('#messages');
    if (!box) return;
    if (!streamEl) {
      streamEl = document.createElement('div');
      streamEl.className = 'msg-row assistant streaming-row';
      streamEl.id = 'streamBubble';
      box.appendChild(streamEl);
    }
    var vis = stripThoughtsForDisplay(text);
    streamEl.innerHTML = msgAvatarHTML(c, false) +
      '<div class="msg assistant streaming"><span class="m-name">' + esc(c.name) + '</span>' +
      (vis ? fmtText(vis) : '') + '<span class="cursor-blink">▌</span></div>';
    var typing = $('#typing');
    if (typing && text) typing.classList.add('hidden');
    scrollBottom(false);
  }

  function setComposerBusy(on) {
    ['#sendBtn', '#chatContinue', '#chatPhoto', '#chatImagine'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.disabled = !!on;
    });
  }
  async function continueReply() {
    if (state.replying) return;
    var c = getChar(state.activeId);
    if (!c) return;
    var chat = chatFor(c.id);
    if (!chat.messages.length) { toast(t('toast.send_first')); return; }
    clearChatError();
    await runReply(c, { continuation: true });
  }
  async function runReply(c, opts) {
    var chat = chatFor(c.id);
    state.replying = true;
    state.chatError = '';
    setTyping(true);
    renderChatError();
    setComposerBusy(true);
    var pendingText = '';
    var paintTimer = 0;
    var paint = function () { paintTimer = 0; if (pendingText) showStreamBubble(c, pendingText); };
    try {
      var genOpts = Object.assign({}, opts || {}, {
        onDelta: function (full) {
          pendingText = full;
          if (!paintTimer) paintTimer = setTimeout(paint, 35);
        },
        onWait: function (sec) {
          if (sec > 0) { state.chatError = t('chat.error.cooling_wait', { s: sec }); renderChatError(); }
          else { state.chatError = ''; renderChatError(); }
        }
      });
      var reply = await generateReply(c, chat.messages, genOpts);
      removeStreamBubble();
      if (!reply || !reply.trim()) throw new Error(t('chat.error.empty_reply'));
      var parsed = extractThought(reply);
      var thought = parsed.thought.replace(/\s+/g, ' ').trim().slice(0, 280);
      var bodyText = cleanReply(parsed.body, c);
      if (!bodyText || !bodyText.trim()) bodyText = cleanReply(reply, c);
      if (!bodyText || !bodyText.trim()) throw new Error(t('chat.error.empty_reply'));
      chat.messages.push({ role: 'assistant', content: bodyText, thought: thought, ts: Date.now() });
      chat.updated = Date.now();
      saveChats();
    } catch (e) {
      removeStreamBubble();
      state.chatError = (e && e.message) ? e.message : t('chat.error.generic');
    } finally {
      if (paintTimer) clearTimeout(paintTimer);
      state.replying = false;
      setTyping(false);
      setComposerBusy(false);
      if (state.screen === 'chat' && state.activeId === c.id) renderMessages();
      renderChatsList();
    }
  }

  async function regenerateLast() {
    if (state.replying) { toast(t('toast.already_writing')); return; }
    var c = getChar(state.activeId);
    if (!c) return;
    var chat = chatFor(c.id);
    if (chat.messages.length && chat.messages[chat.messages.length - 1].role === 'assistant' && chat.messages.length > 1) {
      chat.messages.pop();
    }
    if (!chat.messages.length || chat.messages[chat.messages.length - 1].role !== 'user') {
      toast(t('toast.send_first'));
      return;
    }
    clearChatError();
    saveChats();
    renderMessages();
    await runReply(c);
  }

  // ---------- v5: chat sessions menu, memory, modes, quick chips ----------
  function fmtDate(ts) {
    try {
      var d = new Date(ts || Date.now());
      return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    } catch (e) { return ''; }
  }
  function openChatMenu(c) {
    var rec = ensureCharSessions(c.id);
    var sess = activeSession(c.id);
    var modeLabel = t('chat.mode.' + (c.rating !== 'adult' ? 'casual' : (sess.mode || 'hot')));
    var effPersona = effectivePersonaFor(sess);
    function row(id, ic, tone, label, sub, danger) {
      return '<button class="cm-row' + (danger ? ' danger' : '') + '" id="' + id + '">' +
        '<span class="cm-ico' + (tone ? ' ' + tone : '') + '">' + icon(ic) + '</span>' +
        '<span class="cm-main"><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
        '<span class="bm-arrow">' + icon('chevron') + '</span></button>';
    }
    openModal(
      '<div class="cm-head">' + avatarHTML(c, '') +
        '<div style="flex:1;min-width:0"><div class="cm-name">' + esc(c.name) + '</div>' +
        '<div class="cm-sub">' + esc(t('chat.menu.text')) + '</div></div>' +
        '<button class="sheet-close" id="mClose" aria-label="' + esc(t('chat.menu.close')) + '">' + icon('x') + '</button>' +
      '</div>' +
      '<div class="cm-group-title">' + esc(t('chat.menu.group_chat')) + '</div>' +
      '<div class="cm-list">' +
        row('mNew', 'newchat', '', t('chat.menu.new'), t('chat.menu.new_sub')) +
        row('mHistory', 'history', 'violet', t('chat.menu.history', { n: rec.list.length }), t('chat.menu.history_sub')) +
        row('mMemory', 'note', 'gold', t('chat.menu.memory'), t('chat.menu.memory_sub')) +
        row('mPersona', 'profile', 'gold', t('chat.menu.persona'), effPersona ? t('chat.menu.persona_using', { persona: effPersona.name }) : t('chat.menu.persona_sub')) +
        row('mMode', 'flame', '', t('chat.menu.mode', { mode: modeLabel }), t('chat.menu.mode_sub')) +
      '</div>' +
      '<div class="cm-group-title">' + esc(t('chat.menu.group_voice')) + '</div>' +
      '<div class="cm-list">' +
        row('mListen', 'speaker', 'green', t('chat.menu.listen'), t('chat.menu.listen_sub')) +
      '</div>' +
      '<div class="cm-group-title">' + esc(t('chat.menu.group_danger')) + '</div>' +
      '<div class="cm-list">' +
        row('mClear', 'trash', 'danger', t('chat.menu.clear'), t('chat.menu.clear_sub'), true) +
      '</div>'
    );
    $('#mClose').onclick = closeModal;
    $('#mNew').onclick = function () {
      closeModal();
      newChatSession(c);
      state.chatError = '';
      renderChatHeader();
      renderMessages();
      renderQuickChips();
      renderChatsList();
      scrollBottom(true);
      toast(t('toast.new_chat'));
    };
    $('#mHistory').onclick = function () { openHistoryModal(c); };
    $('#mMemory').onclick = function () { openMemoryModal(c); };
    $('#mPersona').onclick = function () { closeModal(); openPersonaPicker(c); };
    $('#mMode').onclick = function () { openModeModal(c); };
    $('#mListen').onclick = function () { closeModal(); speakLast(c); };
    $('#mClear').onclick = function () {
      closeModal();
      confirmModal(t('chat.clear.title'), t('chat.clear.text', { name: c.name }), t('confirm.clear'), true, function () {
        var s2 = activeSession(c.id);
        s2.messages = [{ role: 'assistant', content: greetingFor(c, s2.variant), ts: Date.now() }];
        s2.updated = Date.now();
        state.chatError = '';
        saveChats();
        renderMessages();
        renderChatHeader();
        renderChatsList();
      });
    };
  }
  function openHistoryModal(c) {
    var rec = ensureCharSessions(c.id);
    var rows = rec.list.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    openModal(
      '<h3>' + esc(t('chat.history.title', { name: c.name })) + '</h3>' +
      '<p>' + esc(t('chat.history.text')) + '</p>' +
      '<div class="hist-list">' + rows.map(function (x) {
        var cur = x.id === rec.active;
        return '<div class="hist-row' + (cur ? ' current' : '') + '" data-hist="' + esc(x.id) + '">' +
          '<div class="hist-main">' +
          '<div class="hist-title">' + esc(sessionTitle(x)) + (cur ? ' <span class="pill nsfw">' + esc(t('chat.history.current')) + '</span>' : '') + '</div>' +
          '<div class="hist-prev">' + esc(lastPreview(x) || t('chat.history.empty')) + '</div>' +
          '<div class="hist-meta">' + esc(t('chat.mode.' + (x.mode || 'hot'))) + ' · ' + esc(t('chat.session.variant', { v: (x.variant || 0) + 1 })) + ' · ' + esc(fmtDate(x.updated)) + '</div>' +
          '</div>' +
          (rec.list.length > 1 ? '<button class="chat-row-del" data-hdel="' + esc(x.id) + '">✕</button>' : '') +
          '</div>';
      }).join('') + '</div>' +
      '<div class="modal-actions"><button class="btn primary" id="hNew">+ ' + esc(t('chat.history.new')) + '</button>' +
      '<button class="btn outline" id="hClose">' + esc(t('chat.menu.close')) + '</button></div>'
    );
    $('#hClose').onclick = closeModal;
    $('#hNew').onclick = function () {
      closeModal();
      newChatSession(c);
      state.chatError = '';
      renderChatHeader();
      renderMessages();
      renderQuickChips();
      renderChatsList();
      scrollBottom(true);
      toast(t('toast.new_chat'));
    };
    $$('.hist-row').forEach(function (row) {
      row.onclick = function (e) {
        var del = e.target.closest('[data-hdel]');
        if (del) {
          e.stopPropagation();
          var sid = del.getAttribute('data-hdel');
          confirmModal(t('chat.delete.title'), t('chat.delete.text', { name: c.name }), t('confirm.delete'), true, function () {
            var r2 = ensureCharSessions(c.id);
            r2.list = r2.list.filter(function (x) { return x.id !== sid; });
            if (r2.active === sid) r2.active = r2.list.length ? r2.list[r2.list.length - 1].id : '';
            ensureCharSessions(c.id);
            saveChats();
            renderChatHeader();
            renderMessages();
            renderQuickChips();
            renderChatsList();
            openHistoryModal(c);
            toast(t('toast.session_deleted'));
          });
          return;
        }
        var id = row.getAttribute('data-hist');
        if (!id) return;
        rec.active = id;
        state.chatError = '';
        saveChats();
        closeModal();
        renderChatHeader();
        renderMessages();
        renderQuickChips();
        scrollBottom(true);
        renderChatsList();
      };
    });
  }
  function openMemoryModal(c) {
    var sess = activeSession(c.id);
    openModal(
      '<h3>' + esc(t('chat.memory.title', { name: c.name })) + '</h3>' +
      '<p>' + esc(t('chat.memory.hint')) + '</p>' +
      '<textarea id="memIn" class="textarea" rows="5" maxlength="500" placeholder="' + esc(t('chat.memory.ph')) + '">' + esc(sess.memory || '') + '</textarea>' +
      '<div class="modal-actions"><button class="btn primary" id="memSave">' + esc(t('chat.memory.save')) + '</button>' +
      '<button class="btn outline" id="memCancel">' + esc(t('confirm.cancel')) + '</button></div>'
    );
    $('#memCancel').onclick = closeModal;
    $('#memSave').onclick = function () {
      sess.memory = ($('#memIn') && $('#memIn').value || '').trim().slice(0, 500);
      saveChats();
      closeModal();
      toast(t('toast.memory_saved'));
    };
  }
  function openModeModal(c) {
    var sess = activeSession(c.id);
    var modes = (c.rating !== 'adult') ? ['casual'] : ['soft', 'hot', 'explicit'];
    openModal(
      '<h3>' + esc(t('chat.mode.title')) + '</h3>' +
      '<p>' + esc(t('chat.mode.text')) + '</p>' +
      '<div class="mode-grid">' + modes.map(function (m) {
        return '<button class="mode-card' + ((sess.mode || 'hot') === m ? ' active' : '') + '" data-mode="' + m + '">' +
          '<b>' + esc(t('chat.mode.' + m)) + '</b><small>' + esc(t('chat.mode.' + m + '_desc')) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="modal-actions"><button class="btn ghost" id="modeClose">' + esc(t('chat.menu.close')) + '</button></div>'
    );
    $('#modeClose').onclick = closeModal;
    $$('.mode-card').forEach(function (b) {
      b.onclick = function () {
        var m = b.getAttribute('data-mode');
        sess.mode = m;
        saveChats();
        closeModal();
        renderQuickChips();
        toast(t('toast.mode_set', { mode: t('chat.mode.' + m) }));
      };
    });
  }
  var VOICE_TUNING = {
    sweet: { dp: 0.09, rate: 1.01, label: 'voice.sweet' },
    soft: { dp: 0.04, rate: 0.95, label: 'voice.soft' },
    deep: { dp: -0.12, rate: 0.90, label: 'voice.deep' },
    playful: { dp: 0.07, rate: 1.08, label: 'voice.playful' },
    sultry: { dp: -0.04, rate: 0.86, label: 'voice.sultry' },
    calm: { dp: -0.01, rate: 0.92, label: 'voice.calm' },
    energetic: { dp: 0.06, rate: 1.09, label: 'voice.energetic' },
    cold: { dp: -0.02, rate: 0.95, label: 'voice.cold' },
    mature: { dp: -0.07, rate: 0.93, label: 'voice.mature' }
  };
  function voiceProfile(c) {
    var s = String((c && (c.id || c.name)) || 'holly');
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    var fem = true;
    try { fem = window.hollyIsFemale ? !!window.hollyIsFemale(c) : true; } catch (e) {}
    var age = Number(c && c.age) || 0;
    var basePitch = fem ? 1.07 : 0.90;
    if (age && age >= 45) basePitch -= 0.04;
    else if (age && age <= 22) basePitch += 0.03;
    var voice = c && c.voice && VOICE_TUNING[c.voice] ? VOICE_TUNING[c.voice] : null;
    var pitch, rate;
    if (voice) {
      pitch = basePitch + voice.dp;
      rate = voice.rate;
    } else {
      pitch = basePitch + (((h % 17) - 8) / 100);
      rate = 0.95 + ((((h >>> 5) % 15) - 7) / 100);
    }
    pitch = Math.max(0.80, Math.min(1.28, Math.round(pitch * 100) / 100));
    rate = Math.max(0.82, Math.min(1.10, Math.round(rate * 100) / 100));
    return { pitch: pitch, rate: rate };
  }
  function voiceLabelKey(c) {
    var v = c && c.voice && VOICE_TUNING[c.voice] ? VOICE_TUNING[c.voice].label : 'voice.auto';
    return v;
  }
  function speakText(c, txt) {
    if (!txt) { toast(t('chat.history.empty')); return; }
    if (!(window.HollyNative && (typeof window.HollyNative.speakBot === 'function' || typeof window.HollyNative.speak === 'function'))) { toast(t('toast.no_tts')); return; }
    var plain = String(txt).replace(/\*[^*]*\*/g, ' ').replace(/["\u201c\u201d\u201e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 4000);
    var prof = voiceProfile(c);
    var natural = S.voiceNatural !== false;
    try {
      if (typeof window.HollyNative.speakBot === 'function') window.HollyNative.speakBot(plain, lang(), prof.pitch, prof.rate, natural);
      else window.HollyNative.speak(plain, lang());
      toast(t('toast.listening'));
    } catch (e) { toast(t('toast.no_tts')); }
  }
  function speakMessage(c, idx) {
    if (!c) return;
    var chat = activeSession(c.id);
    var m = chat && chat.messages ? chat.messages[parseInt(idx, 10)] : null;
    if (!m || !m.content) { toast(t('chat.history.empty')); return; }
    speakText(c, m.content);
  }
  function speakLast(c) {
    var chat = activeSession(c.id);
    var list = chat.messages || [];
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i] && list[i].role === 'assistant' && list[i].content) { speakMessage(c, i); return; }
    }
    toast(t('chat.history.empty'));
  }
  function quickList() {
    var X = (window.HOLLY_CHAT_EXTRA || {})[lang()] || (window.HOLLY_CHAT_EXTRA || {}).pt || {};
    var base = (X.quick || []).slice();
    var c = getChar(state.activeId);
    var sess = c ? activeSession(c.id) : null;
    var mode = (sess && sess.mode) || 'hot';
    if (c && c.rating !== 'adult') base = [t('quick.soft1'), t('quick.soft2')].concat(base.slice(0, 3));
    else if (mode === 'soft') base = [t('quick.soft1'), t('quick.soft2')].concat(base.slice(0, 3));
    else if (mode === 'explicit') base = base.concat([t('quick.explicit1'), t('quick.explicit2')]);
    return base.slice(0, 7);
  }
  function renderQuickChips() {
    var box = $('#quickChips');
    if (!box) return;
    if (state.screen !== 'chat' || !state.activeId) { box.innerHTML = ''; return; }
    box.innerHTML = quickList().map(function (q) {
      return '<button class="qchip" data-quick="' + esc(q) + '">' + esc(q) + '</button>';
    }).join('');
  }

  // Composer tools: poses + quick reply suggestions inside one crafted sheet.
  function openToolsSheet(c) {
    if (!c) return;
    var casual = c.rating !== 'adult';
    var poses = casual ? [] : (window.HOLLY_POSES || []);
    var quick = quickList();
    openModal(
      '<div class="sheet-head">' + avatarHTML(c, '') +
        '<div style="flex:1;min-width:0"><div class="sheet-title">' + esc(t('chat.tools_title')) + '</div>' +
        '<div class="sheet-sub">' + esc(t('chat.tools_sub')) + '</div></div>' +
        '<button class="sheet-close" id="toolsClose" aria-label="' + esc(t('sheet.close')) + '">' + icon('x') + '</button>' +
      '</div>' +
      '<div class="sheet-scroll">' +
        (casual ? '<div class="sheet-section">' +
          '<div class="sheet-sec-head"><span class="sheet-sec-ico">' + icon('image') + '</span><b>' + esc(t('sheet.custom')) + '</b><small>' + esc(t('sheet.casual_sub')) + '</small></div>' +
          '<button class="pose-more" id="toolCustom">' + icon('image') + ' ' + esc(t('sheet.custom')) + '</button>' +
        '</div>' :
        '<div class="sheet-section">' +
          '<div class="sheet-sec-head"><span class="sheet-sec-ico">' + icon('poses') + '</span><b>' + esc(t('sheet.poses')) + '</b><small>' + esc(t('sheet.poses_sub')) + '</small></div>' +
          '<div class="pose-grid">' + poses.map(function (p) {
            return '<button class="pose-card" data-toolpose="' + esc(p.id) + '"><span class="pose-ic">' + poseIcon(p.id) + '</span><span class="pn">' + esc(t(p.key)) + '</span></button>';
          }).join('') + '</div>' +
          '<button class="pose-more" id="toolCustom">' + icon('image') + ' ' + esc(t('sheet.custom')) + '</button>' +
        '</div>') +
        '<div class="sheet-section">' +
          '<div class="sheet-sec-head"><span class="sheet-sec-ico suggest">' + icon('bulb') + '</span><b>' + esc(t('sheet.suggest')) + '</b><small>' + esc(t('sheet.suggest_sub')) + '</small></div>' +
          '<div class="suggest-list">' + quick.map(function (q) {
            return '<button class="suggest-btn" data-toolquick="' + esc(q) + '">' + icon('chat') + '<span>' + esc(q) + '</span></button>';
          }).join('') + '</div>' +
        '</div>' +
      '</div>'
    );
    $('#toolsClose').onclick = closeModal;
    $('#toolCustom').onclick = function () { openChatImageModal(c); };
    $$('.pose-card', $('#modalRoot')).forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-toolpose');
        var pose = poses.filter(function (x) { return x.id === pid; })[0];
        closeModal();
        if (pose) runPose(c, pose, null, null);
      };
    });
    $$('.suggest-btn', $('#modalRoot')).forEach(function (b) {
      b.onclick = function () {
        if (state.replying) { closeModal(); toast(t('toast.already_writing')); return; }
        var q = b.getAttribute('data-toolquick') || '';
        closeModal();
        var inp = $('#msgInput');
        if (!inp) return;
        inp.value = q;
        autoGrow(inp);
        sendMessage();
      };
    });
  }

  // ---------- v5: moments feed ----------
  function momentFeed() {
    var pool = chars.filter(function (c) { return !c.custom; });
    var out = [];
    var n = pool.length;
    if (!n || !window.hollyPhoneData) return out;
    for (var i = 0; i < n && out.length < 30; i++) {
      var c = pool[(i * 7) % n];
      var d = window.hollyPhoneData(c, lang(), displayUserName());
      if (!d || !d.posts || !d.posts.length) continue;
      var post = d.posts[(i + 1) % d.posts.length];
      out.push({
        id: c.id + '_' + i,
        char: c,
        handle: d.handle || ('@' + String(c.name).toLowerCase().replace(/\s+/g, '')),
        caption: post.caption || '',
        likes: post.likes || (120 + ((i * 173) % 3800)),
        hours: 1 + ((i * 3) % 12)
      });
    }
    return out;
  }
  function renderMoments() {
    var box = $('#momentsFeed');
    if (!box) return;
    var feed = momentFeed();
    if (!feed.length) {
      box.innerHTML = '<div class="empty">' + esc(t('moments.empty')) + '</div>';
      return;
    }
    box.innerHTML = feed.map(function (m) {
      var c = m.char;
      var liked = !!likes[m.id];
      var total = m.likes + (liked ? 1 : 0);
      return '<article class="moment" data-mchar="' + esc(c.id) + '">' +
        '<header class="moment-head">' + avatarHTML(c, 'sm') +
        '<div class="moment-who"><div class="moment-name">' + esc(c.name) + '</div>' +
        '<div class="moment-handle">' + esc(m.handle) + ' · ' + esc(t('moments.h_ago', { h: m.hours })) + '</div></div>' +
        '<button class="moment-like' + (liked ? ' active' : '') + '" data-mlike="' + esc(m.id) + '">♥</button></header>' +
        '<div class="moment-media" style="background:' + charGrad(c) + '">' +
        (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '<span class="moment-emoji">' + esc(c.emoji || '✨') + '</span>') +
        '</div>' +
        '<div class="moment-body"><p class="moment-cap">' + esc(m.caption) + '</p>' +
        '<div class="moment-actions">' +
        '<button class="moment-like-text' + (liked ? ' active' : '') + '" data-mlike="' + esc(m.id) + '">♥ <span>' + esc(t('moments.likes', { n: total })) + '</span></button>' +
        '<button class="moment-open" data-mopen="' + esc(c.id) + '">💬 ' + esc(t('moments.chat')) + '</button>' +
        '</div></div></article>';
    }).join('');
  }

  // ---------- image generation ----------
  function currentImgModels() {
    return (S.imgProvider === 'horde') ? HORDE_IMG_MODELS : POLL_IMG_MODELS;
  }

  function populateImgModels() {
    var sel = $('#imgModel');
    if (!sel) return;
    var models = currentImgModels();
    var preferred = (S.imgProvider === 'horde') ? S.hordeImgModel : (S.imgModel || 'flux');
    sel.innerHTML = models.map(function (m) {
      return '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>';
    }).join('');
    var exists = models.some(function (m) { return m[0] === preferred; });
    sel.value = exists ? preferred : models[0][0];
    var sizeSel = $('#imgSize');
    if (sizeSel && S.imgSize) sizeSel.value = S.imgSize;
    var hsel = $('#setHordeImgModel');
    if (hsel) {
      hsel.innerHTML = HORDE_IMG_MODELS.map(function (m) {
        return '<option value="' + esc(m[0]) + '">' + esc(m[1]) + '</option>';
      }).join('');
      var hexists = HORDE_IMG_MODELS.some(function (m) { return m[0] === S.hordeImgModel; });
      hsel.value = hexists ? S.hordeImgModel : HORDE_IMG_MODELS[0][0];
      syncSelectUi(hsel);
    }
    syncSelectUi(sel);
  }

  async function pollinationsImage(prompt, model, w, h, onProgress, token, sfw) {
    var seed = Math.floor(Math.random() * 1000000000);
    var url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
      '?width=' + w + '&height=' + h + '&model=' + encodeURIComponent(model || 'flux') +
      '&nologo=true&private=true&enhance=false&nsfw=' + (sfw ? 'false' : 'true') + '&seed=' + seed;
    for (var attempt = 0; attempt < 4; attempt++) {
      if (token && token.cancelled) throw new Error('Cancelled');
      onProgress(t('prog.painting_poll'));
      var resp = await http('GET', url, { 'Accept': 'image/*' }, null);
      if (token && token.cancelled) throw new Error('Cancelled');
      if (resp.status === 402 || resp.status === 429 || resp.status === 503) {
        var wait = parseRetryAfter(resp.text) || (resp.status === 503 ? 10 : 45);
        if (resp.status === 402 || resp.status === 429) wait = Math.min(wait + 2, 95);
        await waitCountdown(wait, token, function (sec) { onProgress(t('prog.cooldown', { s: sec })); });
        if (token && token.cancelled) throw new Error('Cancelled');
        continue;
      }
      if (resp.status < 200 || resp.status >= 300) {
        var detail = (resp.text || '').replace(/\s+/g, ' ').slice(0, 140);
        throw new Error(t('err.img_error', { code: resp.status, detail: detail ? ': ' + detail : '' }));
      }
      if (!looksLikeImage(resp.bytes)) throw new Error(t('err.img_invalid'));
      var mime = sniffMime(resp.bytes, url);
      return 'data:' + mime + ';base64,' + resp.b64;
    }
    throw new Error(t('err.img_busy'));
  }

  function hordeKey() {
    var k = String(S.hordeApiKey || '').trim();
    return k || '0000000000';
  }

  async function hordeFaultReason(id, key) {
    try {
      var st = await http('GET', 'https://stablehorde.net/api/v2/generate/status/' + encodeURIComponent(id), { 'apikey': key }, null);
      var j = parseJSON(st);
      if (!j) return '';
      return String(j.fault_reason || j.impossible_reason || '').slice(0, 160);
    } catch (e) { return ''; }
  }

  async function hordeImage(prompt, model, w, h, onProgress, token, sfw) {
    onProgress(t('prog.submit_horde'));
    var key = hordeKey();
    var anon = key === '0000000000';
    var chosenModel = model || S.hordeImgModel || 'WAI-NSFW-illustrious-SDXL';
    var payload = JSON.stringify({
      prompt: prompt + ', highly detailed, cinematic lighting',
      params: { sampler_name: 'k_euler', cfg_scale: 7, steps: 24, width: w, height: h, nsfw: !sfw, censor_nsfw: !!sfw, karras: true },
      models: [chosenModel],
      nsfw: !sfw,
      r2: false,
      shared: false,
      slow_workers: true
    });
    var submit = null;
    for (var s = 0; s < 4; s++) {
      if (token && token.cancelled) throw new Error('Cancelled');
      submit = await http('POST', 'https://stablehorde.net/api/v2/generate/async', { 'apikey': key, 'Content-Type': 'application/json' }, payload);
      if (submit.status !== 429) break;
      if (s === 3) break;
      var rlWait = Math.min(Math.max(parseRetryAfter(submit.text) || 6, 4), 20);
      await waitCountdown(rlWait, token, function (sec) { onProgress(t('prog.horde_retry', { s: sec })); });
    }
    if (submit.status === 429) {
      if (anon) throw new Error(t('err.horde_img_anon_busy'));
      throw friendlyHttpError(t('err.horde_img_rate_limit'), submit);
    }
    if (submit.status !== 202 && submit.status !== 200) throw friendlyHttpError(t('err.horde_img_error'), submit);
    var sj = parseJSON(submit);
    if (!sj || !sj.id) throw new Error(t('err.horde_img_no_id'));
    var id = sj.id;
    var imgRaw = null;
    var genMeta = null;
    var startedAt = Date.now();
    var maxMs = 65 * 60 * 1000;
    var impossibleCount = 0;
    var doneMiss = 0;
    var pollMs = 2500;
    try {
      while (!imgRaw) {
        if (token && token.cancelled) throw new Error('Cancelled');
        var chk = await http('GET', 'https://stablehorde.net/api/v2/generate/check/' + encodeURIComponent(id), { 'apikey': key }, null);
        if (chk.status === 404) throw new Error(t('err.horde_img_expired'));
        if (chk.status === 429) {
          if (Date.now() - startedAt > maxMs) throw new Error(t('err.horde_img_slow'));
          await sleep(10000);
          continue;
        }
        var cj = parseJSON(chk);
        if (cj) {
          if (cj.faulted) {
            var reason = await hordeFaultReason(id, key);
            throw new Error(t('err.horde_img_faulted') + (reason ? ': ' + reason : ''));
          }
          if (cj.done) {
            var stj = null;
            var stWaits = [3000, 6000, 10000, 15000, 20000];
            for (var a = 0; a < 6; a++) {
              if (token && token.cancelled) throw new Error('Cancelled');
              var st = await http('GET', 'https://stablehorde.net/api/v2/generate/status/' + encodeURIComponent(id), { 'apikey': key }, null);
              if (st.status === 429 || st.status >= 500) {
                if (a === 5) break;
                await sleep(stWaits[a]);
                continue;
              }
              stj = parseJSON(st);
              if (stj) break;
              if (a === 5) break;
              await sleep(stWaits[a]);
            }
            if (!stj) throw new Error(t('err.horde_img_empty'));
            if (stj.faulted) {
              var fr = String(stj.fault_reason || stj.impossible_reason || '').slice(0, 160);
              throw new Error(t('err.horde_img_faulted') + (fr ? ': ' + fr : ''));
            }
            var gens = stj.generations || [];
            if (gens.length && gens[0].img) {
              imgRaw = String(gens[0].img);
              genMeta = gens[0];
              break;
            }
            doneMiss++;
            if (doneMiss >= 5) throw new Error(t('err.horde_img_empty'));
            await sleep(2500);
            continue;
          }
          if (cj.processing > 0) {
            onProgress(t('prog.horde_processing'));
            impossibleCount = 0;
            pollMs = 2500;
          } else {
            if (cj.is_possible === false) {
              impossibleCount++;
              if (impossibleCount >= 8) throw new Error(t('err.horde_img_no_worker'));
            } else {
              impossibleCount = 0;
            }
            var wt = (cj.wait_time == null ? 0 : Number(cj.wait_time) || 0);
            var qp = (cj.queue_position == null ? '?' : cj.queue_position);
            if (wt >= 120) onProgress(t('prog.queue_min', { pos: qp, eta: Math.round(wt / 60) }));
            else onProgress(t('prog.queue', { pos: qp, eta: Math.round(wt) }));
            pollMs = wt > 900 ? 6000 : (wt > 240 ? 4000 : 2500);
          }
        }
        if (!imgRaw && Date.now() - startedAt > maxMs) throw new Error(t('err.horde_img_slow'));
        await sleep(pollMs);
      }
    } catch (e) {
      // free the server-side job so it stops occupying the (shared) anonymous slot
      if (!imgRaw) {
        try { await http('DELETE', 'https://stablehorde.net/api/v2/generate/status/' + encodeURIComponent(id), { 'apikey': key }, null); } catch (e2) {}
      }
      throw e;
    }
    onProgress(genMeta && genMeta.censored ? t('prog.fetch_horde_cens') : t('prog.fetch_horde'));
    var raw = String(imgRaw || '').trim();
    if (/^data:image\//i.test(raw)) return raw;
    if (/^https?:\/\//i.test(raw)) {
      var imgResp = null;
      for (var d = 0; d < 3; d++) {
        if (token && token.cancelled) throw new Error('Cancelled');
        imgResp = await http('GET', raw, { 'Accept': 'image/webp,image/*,*/*;q=0.8' }, null);
        if (imgResp && imgResp.status >= 200 && imgResp.status < 300 && looksLikeImage(imgResp.bytes)) break;
        await sleep(1500);
      }
      if (!imgResp || imgResp.status < 200 || imgResp.status >= 300) throw new Error(t('err.horde_img_download', { code: imgResp ? imgResp.status : 0 }));
      if (!looksLikeImage(imgResp.bytes)) throw new Error(t('err.horde_img_empty'));
      return 'data:' + sniffMime(imgResp.bytes, raw) + ';base64,' + imgResp.b64;
    }
    // Horde with r2:false returns the webp directly as base64 in generations[].img
    var clean = raw.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (/^base64,/i.test(clean)) clean = clean.slice(7);
    while (clean.length % 4) clean += '=';
    if (clean.length < 400) throw new Error(t('err.horde_img_empty'));
    var bytes;
    try { bytes = b64ToBytes(clean); } catch (e) { throw new Error(t('err.horde_img_empty')); }
    if (!looksLikeImage(bytes)) throw new Error(t('err.horde_img_empty'));
    return 'data:' + sniffMime(bytes, '') + ';base64,' + clean;
  }
  function safeImgModel(model, sfw, provider) {
    if (!sfw) return model;
    var list = (provider === 'horde') ? HORDE_IMG_MODELS : POLL_IMG_MODELS;
    var ok = list.some(function (m) { return m[0] === model; }) && !/nsfw|hentai|afterdark|grapefruit|realbiter/i.test(String(model || ''));
    if (ok) return model;
    return provider === 'horde' ? 'AlbedoBase XL (SDXL)' : 'flux';
  }
  async function generateImage(prompt, opts) {
    opts = opts || {};
    var sizeParts = String(opts.size || '512x768').split('x');
    var w = parseInt(sizeParts[0], 10) || 512;
    var h = parseInt(sizeParts[1], 10) || 768;
    var provider = opts.provider || S.imgProvider;
    var sfw = !!opts.sfw;
    var model = safeImgModel(opts.model || (provider === 'horde' ? S.hordeImgModel : (S.imgModel || 'flux')), sfw, provider);
    if (provider === 'horde') return hordeImage(prompt, model, w, h, opts.onProgress || function () {}, opts.token, sfw);
    return pollinationsImage(prompt, model, w, h, opts.onProgress || function () {}, opts.token, sfw);
  }
  // ---------- imagine screen ----------
  function buildQuickPrompts() {
    var box = $('#imgChips');
    if (!box) return;
    var keys = ['imagine.qp1', 'imagine.qp2', 'imagine.qp3', 'imagine.qp4'];
    box.innerHTML = keys.map(function (k) {
      var p = t(k);
      return '<button class="chip" data-prompt="' + esc(p) + '">' + esc(p.length > 34 ? p.slice(0, 32) + '…' : p) + '</button>';
    }).join('');
  }

  function renderImagineResult(dataUrl, prompt) {
    var box = $('#imgResult');
    if (!box) return;
    box.innerHTML = '<img src="' + dataUrl + '" data-full="' + dataUrl + '" alt="Generated image">' +
      '<div class="result-prompt">' + esc(prompt) + '</div>';
    box.classList.remove('hidden');
  }

  function renderGallery() {
    var box = $('#imgGallery');
    if (!box) return;
    if (!state.gallery.length) {
      box.innerHTML = '<div class="gallery-empty">' + esc(t('imagine.gallery_empty')) + '</div>';
      return;
    }
    box.innerHTML = state.gallery.map(function (g, i) {
      return '<img src="' + g.dataUrl + '" data-full="' + g.dataUrl + '" data-idx="' + i + '" alt="">';
    }).join('');
  }

  async function imagineNow() {
    if (state.imgBusy) {
      if (state.imgJob && state.imgJob.bg) { state.imgJob.bg = false; syncImgBusyUi(); }
      return;
    }
    var prompt = ($('#imgPrompt').value || '').trim();
    if (!prompt) { toast(t('imagine.empty_prompt')); return; }
    var size = $('#imgSize').value || S.imgSize || '512x768';
    var model = $('#imgModel').value || (S.imgProvider === 'horde' ? S.hordeImgModel : 'flux');
    S.imgSize = size;
    if (S.imgProvider === 'horde') S.hordeImgModel = model; else S.imgModel = model;
    saveSettings();
    hideImgDonePop();
    state.imgBusy = true;
    state.imgToken = { cancelled: false };
    state.imgJob = { prompt: prompt, model: model, size: size, bg: false };
    var token = state.imgToken;
    var btn = $('#imgGo');
    var st = $('#imgStatus');
    btn.disabled = true;
    st.classList.remove('hidden');
    st.innerHTML = '<div class="img-status-main"><span class="holly-heart" aria-hidden="true">' + heartSvg(20) + '</span><span id="imgStatusText">' + esc(t('imagine.starting')) + '</span></div>' +
      '<div class="img-status-actions"><button id="imgBg" type="button">' + esc(t('imagine.background')) + '</button><button id="imgCancel" type="button">' + esc(t('imagine.cancel')) + '</button></div>';
    $('#imgBg').onclick = function () {
      if (!state.imgJob) return;
      state.imgJob.bg = true;
      syncImgBusyUi();
    };
    $('#imgCancel').onclick = function () {
      token.cancelled = true;
      var el = $('#imgStatusText');
      if (el) el.textContent = t('imagine.cancel') + '…';
    };
    var onProgress = function (msg) {
      var el = $('#imgStatusText');
      if (el) el.textContent = msg;
    };
    var ok = false;
    try {
      var dataUrl = await generateImage(prompt, { provider: S.imgProvider, model: model, size: size, onProgress: onProgress, token: token });
      if (token.cancelled) throw new Error('Cancelled');
      state.gallery.unshift({ dataUrl: dataUrl, prompt: prompt, ts: Date.now() });
      if (state.gallery.length > 12) state.gallery.pop();
      renderImagineResult(dataUrl, prompt);
      renderGallery();
      if (state.screen !== 'imagine' || (state.imgJob && state.imgJob.bg)) {
        showImgDonePop(dataUrl, prompt, null);
      }
      ok = true;
    } catch (e) {
      var msg = (e && e.message) ? e.message : 'Image generation failed.';
      if (msg === 'Cancelled') {
        ok = true;
        if (state.screen === 'imagine' && !(state.imgJob && state.imgJob.bg)) toast(t('toast.cancelled'));
      } else {
        if (state.screen !== 'imagine' || (state.imgJob && state.imgJob.bg)) {
          showImgDonePop(null, null, msg);
        }
        st.innerHTML = '<span class="img-status-error">' + esc(msg) + '</span>';
        if (state.screen !== 'imagine' || (state.imgJob && state.imgJob.bg)) st.classList.add('hidden');
      }
    } finally {
      state.imgBusy = false;
      state.imgToken = null;
      state.imgJob = null;
      btn.disabled = false;
      hideImgBgPill();
      if (ok) st.classList.add('hidden');
    }
  }

  // ---------- chat image modal ----------
  function openChatImageModal(c) {
    var casual = c.rating !== 'adult';
    var defaultPrompt = casual
      ? safePrompt(c, 'smiling portrait looking at the camera, cozy casual clothes, soft daylight')
      : explicitPrompt(c, 'lying on bed with legs spread wide, one hand between her legs, looking at the camera');
    var sizes = [['512x768', 'sz.portrait'], ['512x512', 'sz.square'], ['768x512', 'sz.landscape']];
    var curSize = S.imgSize || '512x768';
    var curModel = safeImgModel((S.imgProvider === 'horde') ? (S.hordeImgModel || 'WAI-NSFW-illustrious-SDXL') : (S.imgModel || 'flux'), casual, S.imgProvider);
    var modelList = currentImgModels().filter(function (m) { return !casual || !/nsfw|hentai|afterdark|grapefruit|realbiter/i.test(String(m[0])); });
    openModal(
      '<h3>Imaginar com ' + esc(c.name) + '</h3>' +
      '<p>Descreva a imagem. Ela será enviada no chat.</p>' +
      '<div class="field"><textarea id="ciPrompt" class="textarea" rows="3">' + esc(defaultPrompt) + '</textarea></div>' +
      '<div class="row two">' +
      '<div class="field"><label>' + esc(t('imagine.model')) + '</label><select id="ciModel">' +
      modelList.map(function (m) { return '<option value="' + esc(m[0]) + '"' + (m[0] === curModel ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>' + esc(t('imagine.size')) + '</label><select id="ciSize">' +
      sizes.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === curSize ? ' selected' : '') + '>' + esc(t(s[1])) + '</option>'; }).join('') +
      '</select></div></div>' +
      '<div class="modal-actions"><button class="btn outline" id="ciCancel">' + esc(t('confirm.cancel')) + '</button>' +
      '<button class="btn primary" id="ciGo">' + esc(t('imagine.generate')) + '</button></div>'
    );
    $('#ciCancel').onclick = closeModal;
    $('#ciGo').onclick = async function () {
      var prompt = ($('#ciPrompt').value || '').trim();
      if (!prompt) { toast(t('toast.add_prompt')); return; }
      if (casual && findExplicitWord(prompt)) { toast(t('create.casual_prompt_blocked')); return; }
      var size = $('#ciSize').value || curSize;
      var model = $('#ciModel').value || curModel;
      var token = { cancelled: false };
      var modal = $('.modal');
      modal.innerHTML = '<h3>' + esc(t('prog.generating')) + '</h3><p id="ciStatus">' + esc(t('imagine.starting')) + '</p>' +
        '<div class="modal-actions"><button class="btn outline" id="ciStop">' + esc(t('imagine.cancel')) + '</button></div>';
      $('#ciStop').onclick = function () { token.cancelled = true; };
      try {
        var dataUrl = await generateImage(prompt, {
          provider: S.imgProvider,
          model: model,
          size: size,
          token: token,
          sfw: casual,
          onProgress: function (msg) { var el = $('#ciStatus'); if (el) el.textContent = msg; }
        });
        if (token.cancelled) throw new Error('Cancelled');
        closeModal();
        var chat = chatFor(c.id);
        chat.messages.push({ role: 'assistant', type: 'image', dataUrl: dataUrl, prompt: prompt, content: '', ts: Date.now() });
        chat.updated = Date.now();
        saveChats();
        if (state.screen === 'chat' && state.activeId === c.id) renderMessages();
        else state.gallery.unshift({ dataUrl: dataUrl, prompt: prompt, ts: Date.now() });
      } catch (e) {
        var msg = (e && e.message) ? e.message : 'Image generation failed.';
        if (msg === 'Cancelled') { closeModal(); toast(t('toast.cancelled')); return; }
        modal.innerHTML = '<h3>' + esc(t('imagine.error_title')) + '</h3><p style="color:#ffb3ba">' + esc(msg) + '</p>' +
          '<div class="modal-actions"><button class="btn outline" id="ciBack">' + esc(t('imagine.back')) + '</button></div>';
        $('#ciBack').onclick = function () { openChatImageModal(c); };
      }
    };
  }

  // ---------- settings / me ----------
  function saveSettings() {
    if (!writeJSON(LS_SETTINGS, S)) toast(t('toast.settings_error'));
    if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('settings'); } catch (e) {} }
  }

  // ---------- local account + user photo ----------
  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16) + '-' + str.length;
  }
  function accountEmail() { return String(S.accountEmail || '').trim().toLowerCase(); }
  function displayAccountName() {
    var u = (S.userName || '').trim();
    if (u) return u;
    var e = accountEmail();
    if (e) return e.split('@')[0];
    return t('account.guest');
  }
  function renderAccountUI() {
    if (window.HollyAccount && window.HollyAccount.renderAccountUI) { window.HollyAccount.renderAccountUI(); return; }
    var av = $('#userAvatar');
    var nm = displayAccountName();
    var e = accountEmail();
    if (av) {
      if (S.userPhoto) av.innerHTML = '<img src="' + esc(S.userPhoto) + '" alt="">';
      else av.innerHTML = '<span id="userAvatarLetter">' + esc(String(nm || 'V').charAt(0).toUpperCase()) + '</span>';
    }
    var nameEl = $('#userHeroName');
    if (nameEl) nameEl.textContent = nm;
    var mailEl = $('#userHeroMail');
    if (mailEl) mailEl.textContent = e ? t('account.logged_as', { email: e }) : t('account.local_guest');
    var btn = $('#accountActionBtn');
    if (btn) btn.textContent = e ? t('account.logout') : t('account.login');
    $$('#langSeg [data-seglang]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-seglang') === lang());
    });
  }
  function openAccountModal() {
    if (window.HollyAccount && window.HollyAccount.openAccountModal) { window.HollyAccount.openAccountModal(); return; }
    if (accountEmail()) {
      S.accountEmail = '';
      saveSettings();
      renderAccountUI();
      toast(t('account.logged_out'));
      return;
    }
    openModal(
      '<h3>' + esc(t('account.modal_title')) + '</h3>' +
      '<p>' + esc(t('account.modal_hint')) + '</p>' +
      '<div class="field"><label>' + esc(t('account.email')) + '</label><input id="accEmail" class="input" type="email" placeholder="' + esc(t('account.email_ph')) + '" autocomplete="email"></div>' +
      '<div class="field"><label>' + esc(t('account.password')) + '</label><input id="accPass" class="input" type="password" placeholder="' + esc(t('account.pass_ph')) + '" autocomplete="current-password"></div>' +
      '<div id="accErr" class="hint hidden" style="color:#ffb3ba"></div>' +
      '<div class="modal-actions"><button class="btn primary" id="accLogin">' + esc(t('account.submit')) + '</button>' +
      '<button class="btn outline" id="accCreate">' + esc(t('account.create')) + '</button></div>' +
      '<button class="btn ghost block" id="accCancel">' + esc(t('confirm.cancel')) + '</button>'
    );
    $('#accCancel').onclick = closeModal;
    function fail(msg) { var el = $('#accErr'); if (el) { el.textContent = msg; el.classList.remove('hidden'); } }
    function run(create) {
      var em = String(($('#accEmail') && $('#accEmail').value) || '').trim().toLowerCase();
      var pw = String(($('#accPass') && $('#accPass').value) || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { fail(t('account.err_email')); return; }
      if (pw.length < 4) { fail(t('account.err_pass')); return; }
      var h = hashStr(em + ':' + pw);
      if (create) {
        if (S.accounts[em]) { fail(t('account.err_exists')); return; }
        S.accounts[em] = h;
      } else {
        if (!S.accounts[em]) { fail(t('account.err_notfound')); return; }
        if (S.accounts[em] !== h) { fail(t('account.err_pass')); return; }
      }
      S.accountEmail = em;
      saveSettings();
      closeModal();
      renderAccountUI();
      toast(t('account.welcome', { name: displayAccountName() }));
    }
    $('#accLogin').onclick = function () { run(false); };
    $('#accCreate').onclick = function () { run(true); };
  }
  function openPhotoModal() {
    var nm = displayAccountName();
    openModal(
      '<h3>' + esc(t('account.photo_title')) + '</h3>' +
      '<p>' + esc(t('account.photo_hint')) + '</p>' +
      '<div style="display:flex;justify-content:center;margin:8px 0 12px"><div class="user-avatar" style="width:98px;height:98px;font-size:36px">' +
      (S.userPhoto ? '<img src="' + esc(S.userPhoto) + '" alt="">' : esc(String(nm || 'V').charAt(0).toUpperCase())) + '</div></div>' +
      '<div class="modal-actions" style="flex-direction:column">' +
      '<button class="btn primary" id="photoPick">' + esc(t('account.pick_photo')) + '</button>' +
      (S.userPhoto ? '<button class="btn outline" id="photoRemove" style="margin-top:0">' + esc(t('account.remove_photo')) + '</button>' : '') +
      '<button class="btn ghost" id="photoCancel">' + esc(t('confirm.cancel')) + '</button>' +
      '</div>'
    );
    $('#photoCancel').onclick = closeModal;
    $('#photoPick').onclick = function () { var f = $('#userPhotoFile'); if (f) f.click(); };
    var rm = $('#photoRemove');
    if (rm) rm.onclick = function () { S.userPhoto = ''; saveSettings(); closeModal(); renderAccountUI(); toast(t('account.photo_removed')); };
  }
  function readSquarePhoto(file, size, cb) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
      function done(src) { if (cb) cb(src); }
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
            var side = Math.min(iw, ih);
            var sz = size || 256;
            var cv = document.createElement('canvas');
            cv.width = sz; cv.height = sz;
            cv.getContext('2d').drawImage(img, (iw - side) / 2, (ih - side) / 2, side, side, 0, 0, sz, sz);
            done(cv.toDataURL('image/jpeg', 0.82));
          } catch (e) { done(raw); }
        };
        img.onerror = function () { done(raw); };
        img.src = raw;
      } catch (e) { done(raw); }
    };
    reader.readAsDataURL(file);
  }

  // ---------- user personas (how bots see the user) ----------
  function userPersonas() {
    if (!Array.isArray(S.userPersonas)) S.userPersonas = [];
    return S.userPersonas;
  }
  function personaById(id) {
    if (!id) return null;
    var list = userPersonas();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function defaultPersona() { return personaById(S.activePersonaId); }
  function effectivePersonaFor(sess) {
    if (!sess) return defaultPersona();
    if (sess.personaId === undefined || sess.personaId === null) return defaultPersona();
    if (sess.personaId === '') return null;
    return personaById(sess.personaId) || defaultPersona();
  }
  function personaForCharRead(cid) {
    var rec = cid ? sessions[cid] : null;
    if (!rec || !Array.isArray(rec.list) || !rec.list.length) return defaultPersona();
    var sess = null;
    for (var i = 0; i < rec.list.length; i++) if (rec.list[i] && rec.list[i].id === rec.active) sess = rec.list[i];
    if (!sess) sess = rec.list[rec.list.length - 1];
    return effectivePersonaFor(sess);
  }
  function personaField(p, key) {
    var v = p && p[key];
    return v == null ? '' : String(v).trim();
  }
  function personaSummary(p) {
    if (!p) return '';
    var bits = [];
    if (p.age) bits.push(String(p.age));
    var gk = { female: 'persona.gender_f', male: 'persona.gender_m', nonbinary: 'persona.gender_nb' }[p.gender];
    if (gk) bits.push(t(gk));
    if (p.rel) bits.push(p.rel);
    return bits.join(' · ') || personaField(p, 'physical').slice(0, 80);
  }
  function personaAvatarHTML(p, cls) {
    var nm = (p && p.name) || '?';
    var inner = p && p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : esc(String(nm).charAt(0).toUpperCase());
    return '<span class="p-avatar' + (cls ? ' ' + cls : '') + '">' + inner + '</span>';
  }
  function personaPromptBlock(p) {
    if (!p) return '';
    var lines = ['[How you see the user — their persona]'];
    if (personaField(p, 'name')) lines.push('Name: ' + personaField(p, 'name'));
    if (p.age) lines.push('Age: ' + p.age + ' (adult, 18+)');
    if (p.gender) {
      var gl = { female: 'feminine', male: 'masculine', nonbinary: 'non-binary' }[p.gender] || p.gender;
      lines.push('Gender: ' + gl);
    }
    if (personaField(p, 'physical')) lines.push('Physical appearance: ' + personaField(p, 'physical'));
    if (personaField(p, 'personality')) lines.push('Personality and way of speaking: ' + personaField(p, 'personality'));
    if (personaField(p, 'rel')) lines.push('Relationship / role with you: ' + personaField(p, 'rel'));
    if (personaField(p, 'memories')) lines.push('Memories and facts to remember about them: ' + personaField(p, 'memories'));
    lines.push('Treat this persona as the real person you are talking to. Never call them "the user" or "persona"; use their name.');
    return lines.join('\n');
  }
  function renderPersonas() {
    var box = $('#personaList');
    if (!box) return;
    var list = userPersonas();
    if (!list.length) {
      box.innerHTML = '<div class="my-empty">' + icon('profile') + '<span>' + esc(t('persona.empty')) + '</span></div>';
      return;
    }
    box.innerHTML = list.map(function (p) {
      var isDef = S.activePersonaId === p.id;
      return '<div class="my-char persona-row" data-editpersona="' + esc(p.id) + '">' +
        personaAvatarHTML(p, 'sm') +
        '<div class="my-char-main"><div class="chat-row-name">' + esc(p.name || '?') +
          (isDef ? ' <span class="p-default-badge">' + esc(t('persona.default_badge')) + '</span>' : '') +
        '</div><div class="chat-row-last">' + esc(personaSummary(p)) + '</div></div>' +
        '<button class="mini-icon' + (isDef ? ' on' : '') + '" data-defpersona="' + esc(p.id) + '" title="' + esc(t(isDef ? 'persona.default_clear' : 'persona.make_default')) + '" aria-label="' + esc(t(isDef ? 'persona.default_clear' : 'persona.make_default')) + '">' + icon('star') + '</button>' +
        '<button class="mini-icon" data-editbtn="' + esc(p.id) + '" title="' + esc(t('persona.edit_btn')) + '" aria-label="' + esc(t('persona.edit_btn')) + '">' + icon('pencil') + '</button>' +
        '<button class="chat-row-del" data-delpersona="' + esc(p.id) + '" title="' + esc(t('confirm.delete')) + '" aria-label="' + esc(t('confirm.delete')) + '">' + icon('trash') + '</button></div>';
    }).join('');
  }
  function updatePersonaPhotoPreview() {
    var box = $('#pPhotoPrev');
    if (!box) return;
    var src = state.personaPhoto || '';
    if (src) {
      box.innerHTML = '<img src="' + esc(src) + '" alt="">';
    } else {
      var nm = ($('#pName') && $('#pName').value || '').trim();
      box.innerHTML = '<span>' + esc(nm ? nm.charAt(0).toUpperCase() : '+') + '</span>';
    }
  }
  function openPersonaEditor(id) {
    var p = id ? personaById(id) : null;
    state.editPersonaId = p ? p.id : null;
    state.personaPhoto = p && p.photo ? p.photo : '';
    var title = $('#personaTitle');
    if (title) title.textContent = t(p ? 'persona.edit_title' : 'persona.new_title');
    var setv = function (sel, val) { var el = $(sel); if (el) el.value = val == null ? '' : val; };
    setv('#pName', p ? p.name : '');
    setv('#pAge', p ? p.age : '');
    var pg = $('#pGender'); if (pg) pg.value = (p && p.gender) || 'female';
    setv('#pRel', p ? p.rel : '');
    setv('#pPhysical', p ? p.physical : '');
    setv('#pPersonality', p ? p.personality : '');
    setv('#pMemories', p ? p.memories : '');
    var pf = $('#pPhotoFile'); if (pf) pf.value = '';
    updatePersonaPhotoPreview();
    showScreen('persona');
  }
  function savePersona() {
    var name = ($('#pName').value || '').trim();
    if (!name) { toast(t('persona.error_name')); return; }
    var ageRaw = ($('#pAge').value || '').trim();
    var age = ageRaw ? parseInt(ageRaw, 10) : 0;
    if (ageRaw && (!age || age < 18 || age > 99)) { toast(t('persona.error_age')); return; }
    var fields = {
      name: name,
      age: age || '',
      gender: ($('#pGender') && $('#pGender').value) || 'female',
      rel: ($('#pRel').value || '').trim(),
      physical: ($('#pPhysical').value || '').trim(),
      personality: ($('#pPersonality').value || '').trim(),
      memories: ($('#pMemories').value || '').trim(),
      photo: state.personaPhoto || ''
    };
    var list = userPersonas();
    if (state.editPersonaId) {
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === state.editPersonaId) { idx = i; break; }
      if (idx < 0) { toast(t('toast.settings_error')); return; }
      list[idx] = Object.assign({}, list[idx], fields);
      state.editPersonaId = null;
      saveSettings();
      renderPersonas();
      toast(t('persona.saved'));
      showScreen('me');
      return;
    }
    var p = Object.assign({ id: 'persona_' + Date.now() + '_' + Math.floor(Math.random() * 1000), createdAt: Date.now() }, fields);
    list.push(p);
    if (!S.activePersonaId) S.activePersonaId = p.id;
    saveSettings();
    renderPersonas();
    toast(t('persona.created'));
    showScreen('me');
  }
  function setDefaultPersona(id) {
    S.activePersonaId = id || '';
    saveSettings();
    renderPersonas();
    var p = personaById(id);
    if (p) toast(t('persona.default_set', { name: p.name }));
    else toast(t('persona.default_cleared'));
  }
  function deletePersonaById(id) {
    var p = personaById(id);
    S.userPersonas = userPersonas().filter(function (x) { return x.id !== id; });
    if (S.activePersonaId === id) S.activePersonaId = '';
    Object.keys(sessions).forEach(function (cid) {
      var rec = sessions[cid];
      ((rec && rec.list) || []).forEach(function (se) { if (se && se.personaId === id) delete se.personaId; });
    });
    saveSettings();
    saveChats();
    renderPersonas();
    toast(t('persona.deleted'));
  }
  function openPersonaPicker(c) {
    var rec = ensureCharSessions(c.id);
    var sess = activeSession(c.id);
    var eff = effectivePersonaFor(sess);
    var def = defaultPersona();
    var list = userPersonas();
    function row(attr, active, avatarHtml, name, sub, badge, starId) {
      return '<div class="persona-pick' + (active ? ' active' : '') + '" data-pickpersona="' + esc(attr) + '">' +
        avatarHtml +
        '<div class="persona-pick-main"><b>' + esc(name) + (badge ? ' <span class="p-default-badge">' + esc(badge) + '</span>' : '') + '</b>' +
        (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' +
        (starId ? '<button class="persona-star' + (badge ? ' on' : '') + '" data-setdefault="' + esc(starId) + '" title="' + esc(t(badge ? 'persona.default_clear' : 'persona.make_default')) + '" aria-label="' + esc(t(badge ? 'persona.default_clear' : 'persona.make_default')) + '">' + icon('star') + '</button>' : '') +
        '<span class="persona-check">' + (active ? icon('spark') : '') + '</span>' +
      '</div>';
    }
    var html = '';
    if (def) {
      html += row('__default', sess.personaId === undefined, personaAvatarHTML(def, 'sm'),
        t('persona.follow_default', { name: def.name }), t('persona.follow_default_sub'), '', '');
    }
    html += row('', !eff && sess.personaId !== undefined ? true : (!eff && !def), personaAvatarHTML({ name: '—' }, 'sm'),
      t('persona.pick_none'), t('persona.pick_none_sub'), '', '');
    html += list.map(function (p) {
      return row(p.id, sess.personaId === p.id, personaAvatarHTML(p, 'sm'), p.name || '?', personaSummary(p),
        def && def.id === p.id ? t('persona.default_badge') : '', p.id);
    }).join('');
    openModal(
      '<h3>' + esc(t('persona.pick_title')) + '</h3>' +
      '<p>' + esc(t('persona.pick_hint', { name: c.name })) + '</p>' +
      '<div class="persona-pick-list">' + html + '</div>' +
      '<div class="persona-def-line">' + esc(t('persona.pick_star_hint')) + '</div>' +
      (def ? '<div class="persona-def-line">' + esc(t('persona.default_is', { name: def.name })) + '</div>' : '') +
      '<div class="modal-actions"><button class="btn outline" id="ppManage">' + esc(t('persona.manage')) + '</button>' +
      '<button class="btn ghost" id="ppClose">' + esc(t('chat.menu.close')) + '</button></div>'
    );
    $('#ppClose').onclick = closeModal;
    $('#ppManage').onclick = function () { closeModal(); showScreen('me'); };
    $$('.persona-pick').forEach(function (el) {
      el.onclick = function (e) {
        var star = e.target.closest('[data-setdefault]');
        if (star) {
          e.stopPropagation();
          var sid = star.getAttribute('data-setdefault');
          setDefaultPersona(S.activePersonaId === sid ? '' : sid);
          openPersonaPicker(c);
          return;
        }
        var val = el.getAttribute('data-pickpersona');
        if (val === '__default') delete sess.personaId;
        else sess.personaId = val;
        saveChats();
        closeModal();
        var picked = effectivePersonaFor(sess);
        toast(picked ? t('persona.picked', { name: picked.name }) : t('persona.picked_none'));
      };
    });
  }

  function readUserPhotoFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
      function done(src) {
        S.userPhoto = src; saveSettings(); closeModal(); renderAccountUI(); toast(t('account.photo_saved'));
        if (window.HollyAccount && window.HollyAccount.onLocalPhotoSaved) { try { window.HollyAccount.onLocalPhotoSaved(src); } catch (e) {} }
      }
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
            var side = Math.min(iw, ih);
            var cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
            cv.getContext('2d').drawImage(img, (iw - side) / 2, (ih - side) / 2, side, side, 0, 0, 256, 256);
            done(cv.toDataURL('image/jpeg', 0.82));
          } catch (e) { done(raw); }
        };
        img.onerror = function () { done(raw); };
        img.src = raw;
      } catch (e) { done(raw); }
    };
    reader.readAsDataURL(file);
  }

  function fillSettingsUI() {
    if ($('#setUserName')) $('#setUserName').value = S.userName || '';
    if ($('#setLang')) $('#setLang').value = lang();
    if ($('#setTextProvider')) $('#setTextProvider').value = S.textProvider || 'pollinations';
    if ($('#setPollModel')) $('#setPollModel').value = S.pollModel || 'openai-fast';
    if ($('#setHordeTextModel')) $('#setHordeTextModel').value = S.hordeTextModel || '';
    if ($('#setCustomBase')) $('#setCustomBase').value = S.customBase || '';
    if ($('#setCustomKey')) $('#setCustomKey').value = S.customKey || '';
    if ($('#setCustomModel')) $('#setCustomModel').value = S.customModel || '';
    if ($('#setImgProvider')) $('#setImgProvider').value = S.imgProvider || 'pollinations';
    if ($('#setHordeImgModel')) $('#setHordeImgModel').value = S.hordeImgModel || 'WAI-NSFW-illustrious-SDXL';
    if ($('#setHordeImgKey')) $('#setHordeImgKey').value = S.hordeApiKey || '';
    if ($('#setHordeTextKey')) $('#setHordeTextKey').value = S.hordeApiKey || '';
    if ($('#setLang')) $('#setLang').value = lang();
    if ($('#setVoiceNatural')) $('#setVoiceNatural').checked = S.voiceNatural !== false;
    if ($('#voiceHint')) $('#voiceHint').textContent = t(S.voiceNatural !== false ? 'voice.natural_hint' : 'voice.off_hint');
    renderAccountUI();
    updateOtaSettingsInfo();
    syncProviderFields();
  }

  function syncProviderFields() {
    var prov = S.textProvider || 'pollinations';
    var pp = $('#provPollinations'), ph = $('#provHorde'), pc = $('#provCustom');
    if (pp) pp.classList.toggle('hidden', prov !== 'pollinations');
    if (ph) ph.classList.toggle('hidden', prov !== 'horde');
    if (pc) pc.classList.toggle('hidden', prov !== 'custom');
    var hif = $('#hordeImgFields');
    if (hif) hif.classList.toggle('hidden', (S.imgProvider || 'pollinations') !== 'horde');
  }

  function renderMyChars() {
    var box = $('#myChars');
    if (!box) return;
    if (!customChars.length) {
      box.innerHTML = '<div class="my-empty">' + icon('users') + '<span>' + esc(t('me.mychars_empty')) + '</span></div>';
      return;
    }
    box.innerHTML = customChars.map(function (c) {
      return '<div class="my-char" data-open="' + esc(c.id) + '">' +
        avatarHTML(c, 'sm') +
        '<div class="my-char-main"><div class="chat-row-name">' + esc(c.name) +
          '<span class="my-char-rating ' + (c.rating === 'adult' ? 'adult' : 'casual') + '">' + esc(t('tag.' + (c.rating === 'adult' ? 'adult' : 'casual'))) + '</span></div>' +
        '<div class="chat-row-last">' + esc(charBrief(c) || '') + '</div></div>' +
        '<button class="mini-icon" data-editchar="' + esc(c.id) + '" title="' + esc(t('edit.button')) + '" aria-label="' + esc(t('edit.button')) + '">' + icon('pencil') + '</button>' +
        '<button class="chat-row-del" data-delchar="' + esc(c.id) + '" title="' + esc(t('confirm.delete')) + '" aria-label="' + esc(t('confirm.delete')) + '">' + icon('trash') + '</button></div>';
    }).join('');
  }

  function saveCustomChars() {
    if (!writeJSON(LS_CUSTOM, customChars)) toast(t('toast.char_error'));
    if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('custom'); } catch (e) {} }
  }

  function changeLang(next) {
    if (!window.HOLLY_I18N || !window.HOLLY_I18N[next]) next = 'pt';
    S.lang = next;
    saveSettings();
    applyI18n();
    renderChips();
    renderHome();
    renderChatsList();
    renderMyChars();
    renderPersonas();
    populateImgModels();
    buildQuickPrompts();
    renderGallery();
    fillSettingsUI();
    if (state.screen === 'create') applyCreateModeUI(!!state.editCharId);
    if (state.screen === 'chat') { renderChatHeader(); renderMessages(); renderQuickChips(); renderChatError(); }
    if (state.screen === 'moments') renderMoments();
    updateOtaSettingsInfo();
    if (ota.popupOpen) renderOtaPopup();
  }

  // ---------- create / edit character ----------
  // Duas modalidades de criacao: casual (SFW, com censura) e +18 (adulto, sem censura).
  var TAG_LIB_CASUAL = {
    pt: ['Namorada', 'Namorado', 'Amiga', 'Amigo', 'Romântico', 'Romântica', 'Leal', 'Doce', 'Submisso', 'Submissa', 'Fofo', 'Fofa', 'Tímido', 'Tímida', 'Ciumento', 'Ciumenta', 'Carinhoso', 'Carinhosa', 'Parceiro', 'Parceira', 'Esposa', 'Marido', 'Crush', 'Primeiro amor', 'Colega', 'Colega de trabalho', 'Chefe', 'Vizinha', 'Vizinho', 'Enfermeira', 'Professor', 'Professora', 'Massagista', 'Cozinheiro', 'Cozinheira', 'Gamer', 'Streamer', 'Atleta', 'Tatuado', 'Tatuada', 'Loira', 'Ruiva', 'Morena', 'Misterioso', 'Misteriosa', 'Frio', 'Fria', 'Divertido', 'Divertida', 'Aventureiro', 'Aventureira', 'Praiano', 'Praiana', 'Música', 'Café', 'Chuva', 'Verão', 'Inverno', 'Comédia', 'Drama', 'Cotidiano', 'Amizade', 'Reencontro', 'Casamento', 'Noivado', 'Primeiro encontro', 'Viagem', 'Romance', 'Fantasia', 'Máfia', 'Vampiro', 'Bilionário', 'Anjo', 'Solteiro', 'Solteira'],
    en: ['Girlfriend', 'Boyfriend', 'Friend', 'Romantic', 'Loyal', 'Sweet', 'Submissive', 'Cute', 'Shy', 'Jealous', 'Affectionate', 'Partner', 'Wife', 'Husband', 'Crush', 'First love', 'Coworker', 'Boss', 'Neighbor', 'Nurse', 'Teacher', 'Masseuse', 'Chef', 'Gamer', 'Streamer', 'Athletic', 'Tattooed', 'Blonde', 'Redhead', 'Brunette', 'Mysterious', 'Cold', 'Funny', 'Adventurous', 'Beach lover', 'Music', 'Coffee', 'Rain', 'Summer', 'Winter', 'Comedy', 'Drama', 'Everyday', 'Friendship', 'Reunion', 'Marriage', 'Engaged', 'First date', 'Travel', 'Romance', 'Fantasy', 'Mafia', 'Vampire', 'Billionaire', 'Angel', 'Single'],
    es: ['Novia', 'Novio', 'Amiga', 'Amigo', 'Romántico', 'Romántica', 'Leal', 'Dulce', 'Sumiso', 'Sumisa', 'Tierno', 'Tierna', 'Tímido', 'Tímida', 'Celoso', 'Celosa', 'Cariñoso', 'Cariñosa', 'Pareja', 'Esposa', 'Esposo', 'Crush', 'Primer amor', 'Colega', 'Compañero de trabajo', 'Jefe', 'Vecina', 'Vecino', 'Enfermera', 'Profesor', 'Profesora', 'Masajista', 'Cocinero', 'Cocinera', 'Gamer', 'Streamer', 'Atlético', 'Atlética', 'Tatuado', 'Tatuada', 'Rubia', 'Pelirroja', 'Morena', 'Misterioso', 'Misteriosa', 'Frío', 'Fría', 'Divertido', 'Divertida', 'Aventurero', 'Aventurera', 'Playero', 'Playera', 'Música', 'Café', 'Lluvia', 'Verano', 'Invierno', 'Comedia', 'Drama', 'Cotidiano', 'Amistad', 'Reencuentro', 'Matrimonio', 'Compromiso', 'Primera cita', 'Viaje', 'Romance', 'Fantasía', 'Mafia', 'Vampiro', 'Millonario', 'Ángel', 'Soltero', 'Soltera']
  };
  var TAG_LIB_ADULT = {
    pt: ['Sexo', 'Anal', 'Oral', 'BDSM', 'Sexo oral', 'Sexo anal', 'Putaria', 'Safado', 'Safada', 'Nudes', 'OnlyFans', 'Amante', 'Casados', 'Traição', 'Orgia', 'Sexo grupal', 'Swing', 'Voyeur', 'Exibicionismo', 'Fetiche', 'Pés', 'Seios', 'Bunda', 'Hardcore', 'Dirty talk', 'Bondage', 'Spanking', 'Cuckold', 'Hotwife', 'Milf', 'Daddy', 'Dominante', 'Submisso', 'Submissa', 'Massagem erótica', 'Striptease', 'Squirt', 'Gozar', 'Chupar', 'Sentar', 'Dupla penetração', 'Ejaculação', 'Lingerie', 'Degradação', 'Humilhação', 'Roleplay sexual', 'Namorada safada', 'Esposa safada', 'Chefe exigente', 'Enfermeira safada', 'Professora safada', 'Mamãe', 'Papai', 'Buceta', 'Pau', 'Caralho', 'Porra', 'Tesão'],
    en: ['Sex', 'Anal', 'Oral', 'BDSM', 'Blowjob', 'Deep throat', 'Naughty', 'Nudes', 'OnlyFans', 'Lover', 'Married', 'Affair', 'Cheating', 'Orgy', 'Group sex', 'Swing', 'Voyeur', 'Exhibitionism', 'Fetish', 'Feet', 'Tits', 'Ass', 'Hardcore', 'Dirty talk', 'Bondage', 'Spanking', 'Cuckold', 'Hotwife', 'MILF', 'Daddy', 'Dominant', 'Submissive', 'Erotic massage', 'Striptease', 'Squirt', 'Cum', 'Suck', 'Ride', 'Double penetration', 'Ejaculation', 'Lingerie', 'Degradation', 'Humiliation', 'Sexual roleplay', 'Naughty girlfriend', 'Naughty wife', 'Strict boss', 'Naughty nurse', 'Naughty teacher', 'Mommy', 'Cock', 'Pussy', 'Dick', 'Fuck'],
    es: ['Sexo', 'Anal', 'Oral', 'BDSM', 'Sexo oral', 'Sexo anal', 'Putaría', 'Nudes', 'OnlyFans', 'Amante', 'Casados', 'Infidelidad', 'Orgia', 'Sexo grupal', 'Swing', 'Voyeur', 'Exhibicionismo', 'Fetiche', 'Pies', 'Tetas', 'Culo', 'Hardcore', 'Dirty talk', 'Bondage', 'Spanking', 'Cuckold', 'Hotwife', 'Milf', 'Daddy', 'Dominante', 'Sumiso', 'Sumisa', 'Masaje erótico', 'Striptease', 'Squirt', 'Correrse', 'Chupar', 'Sentar', 'Doble penetración', 'Eyaculación', 'Lencería', 'Degradación', 'Humillación', 'Roleplay sexual', 'Novia traviesa', 'Esposa traviesa', 'Jefe exigente', 'Enfermera traviesa', 'Profesora traviesa', 'Mami', 'Papi', 'Verga', 'Polla', 'Coño', 'Puta']
  };
  function normText(s) {
    var v = String(s || '');
    try { v = v.replace(/ñ/g, 'nn').replace(/Ñ/g, 'NN'); } catch (e) {}
    try { v = v.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return v.toLowerCase();
  }
  // Termos explicitos/adultos bloqueados no modo casual (pt/en/es, sem acento).
  var EXPLICIT_TERMS = [
    'sexo', 'sex', 'sexual', 'sexuais', 'sexualidade', 'sexualmente', 'sexting',
    'pornografia', 'pornografico', 'pornografica', 'porno', 'pornos', 'porn', 'pornstar', 'pornstars',
    'hentai', 'nsfw', 'xxx', 'rule34', 'erotico', 'erotica', 'eroticos', 'eroticas', 'erotismo',
    'transar', 'transa', 'transou', 'transando', 'transamos',
    'foder', 'fode', 'fodeu', 'fodendo', 'fodido', 'fodida', 'fodidos', 'fodidas', 'foda', 'fodas', 'fodasse', 'fodao', 'fodaco',
    'putaria', 'putarias', 'puta', 'putas', 'putinha', 'putinhas', 'putao', 'putona', 'putonas',
    'buceta', 'bucetas', 'bucetinha', 'bucetinhas', 'boceta', 'bocetas', 'bocetinha', 'xoxota', 'xoxotas', 'xereca', 'xerecas', 'ppk', 'bct',
    'caralho', 'caralhos', 'cacete', 'cacetes', 'pica', 'picas', 'piroca', 'pirocas', 'pau', 'paus',
    'gozar', 'goza', 'gozei', 'gozou', 'gozando', 'gozada', 'gozadas', 'gozem',
    'ejacular', 'ejacula', 'ejaculou', 'ejaculando', 'ejaculacao', 'ejaculada', 'ejaculado', 'eyacular', 'eyacula', 'eyaculacion',
    'porra', 'porras', 'esperma', 'semen', 'sperm',
    'penis', 'penes', 'peniano', 'vagina', 'vaginas', 'vaginal', 'clitoris', 'clit', 'vulva', 'vulvas', 'vulvar',
    'seios', 'peitos', 'peituda', 'peitudas',
    'bunda', 'bundas', 'bundao', 'bunduda', 'bundudo', 'bundinha', 'culito', 'culazo', 'culo', 'culos',
    'nude', 'nudes', 'nudista', 'nudismo', 'naked', 'nudity',
    'pelado', 'pelada', 'pelados', 'peladas', 'peladona', 'peladao',
    'orgia', 'orgias', 'orgasmo', 'orgasmos', 'orgasmico', 'orgasmica', 'orgasm',
    'gemer', 'gemendo', 'gemido', 'gemidos',
    'masturbar', 'masturba', 'masturbou', 'masturbando', 'masturbacao', 'masturbador', 'masturbatoria', 'masturbate', 'masturbation', 'masturbating', 'punheta', 'punhetas', 'punhetar', 'handjob', 'handjobs',
    'boquete', 'boquetes', 'blowjob', 'blowjobs',
    'anal', 'anais', 'oral',
    'sodomia', 'sodomizar', 'sodomizado',
    'bukkake', 'creampie', 'creampies', 'gangbang', 'threesome', 'foursome', 'orgy', 'orgies',
    'milf', 'gilf', 'dilf', 'onlyfans', 'fansly', 'chaturbate', 'stripchat', 'pornhub', 'xvideos', 'xnxx', 'xhamster', 'redtube', 'brazzers',
    'dildo', 'dildos', 'vibrador', 'vibradores', 'vibrator', 'vibrators', 'sextoy', 'dirty talk', 'dirtytalk',
    'striptease', 'stripper', 'strippers',
    'sadomaso', 'sadomasoquismo', 'bdsm', 'dominatrix', 'femdom', 'findom', 'bondage', 'spanking', 'fisting', 'felacao',
    'voyeur', 'voyeurismo', 'exibicionismo', 'exibicionista',
    'swing', 'swinger', 'swingers', 'cuckold', 'cuckolding', 'hotwife', 'cuckquean',
    'fetiche', 'fetiches', 'fetichismo', 'fetichista', 'fetish', 'fetishes', 'kink', 'kinky',
    'tesao', 'tesaos', 'tesudo', 'tesuda', 'tesudos', 'tesudas',
    'cu', 'cus', 'cuzinho', 'cuzinhos', 'cuzada', 'cuzao', 'cuzudo', 'anus', 'butthole',
    'escroto', 'testiculos', 'testiculo', 'testicles', 'scrotum', 'glande',
    'fuck', 'fucks', 'fucked', 'fucking', 'fucker', 'fuckers', 'motherfucker',
    'cum', 'cums', 'cumming', 'cumshot', 'cumshots', 'jizz',
    'pussy', 'pussies', 'cunt', 'cunts', 'twat', 'cock', 'cocks', 'dick', 'dicks', 'ballsack',
    'boob', 'boobs', 'tits', 'titties', 'nipple', 'nipples', 'areola', 'areolas',
    'ass', 'asses', 'booty', 'butt',
    'horny', 'erotic', 'intercourse', 'penetration', 'penetrating', 'penetrate',
    'deepthroat', 'rimjob', 'footjob', 'titjob',
    'conno', 'verga', 'vergas', 'polla', 'pollas', 'pene', 'pija', 'pijas', 'cojones', 'teta', 'tetas', 'pezon', 'pezones',
    'paja', 'pajear', 'pajero', 'pajera', 'mamada', 'mamadas', 'mamar', 'mamando', 'mamou', 'chupar', 'chupando', 'chupou', 'chupada', 'chupadas',
    'follar', 'folla', 'follo', 'follando', 'follada', 'follador', 'folladora', 'culear', 'culea', 'culeando', 'culiar',
    'correrse', 'desnudo', 'desnuda', 'desnudos', 'desnudas', 'desnudarse', 'desnudar',
    'cachondo', 'cachonda', 'cachondear', 'calenturiento', 'calenturienta',
    'golfa', 'golfas', 'zorra', 'zorras', 'punneta', 'joder', 'jode', 'jodido', 'jodida', 'jodiendo', 'jodete'
  ];
  var EXPLICIT_RE = new RegExp('\\b(?:' + EXPLICIT_TERMS.join('|') + '|69)\\b');
  function findExplicitWord(text) {
    var s = normText(text);
    if (!s) return '';
    var m = EXPLICIT_RE.exec(s);
    return m ? m[0] : '';
  }
  var ADULT_ONLY_TAGS = (function () {
    var casualSet = {};
    var out = {};
    ['pt', 'en', 'es'].forEach(function (lg) {
      (TAG_LIB_CASUAL[lg] || []).forEach(function (x) { casualSet[normText(x)] = true; });
    });
    ['pt', 'en', 'es'].forEach(function (lg) {
      (TAG_LIB_ADULT[lg] || []).forEach(function (x) {
        var n = normText(x);
        if (!casualSet[n]) out[n] = x;
      });
    });
    return out;
  })();
  function createRating(mode) {
    var m = mode != null ? mode : state.createMode;
    return m === 'adult' ? 'adult' : 'casual';
  }
  function tagLibrary(mode) {
    var rating = createRating(mode);
    var lib = rating === 'adult' ? TAG_LIB_ADULT : TAG_LIB_CASUAL;
    return lib[lang()] || lib.pt;
  }
  function tagListFromInput() {
    var el = $('#cTags');
    return String(el ? el.value : '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function updateTagHint() {
    var el = $('#cTagHint');
    if (el) el.textContent = t(createRating() === 'adult' ? 'create.tags_lib_hint_adult' : 'create.tags_lib_hint_casual');
  }
  function renderTagLib() {
    var box = $('#cTagLib');
    if (!box) return;
    var cur = tagListFromInput().map(function (x) { return x.toLowerCase(); });
    box.innerHTML = tagLibrary().map(function (tag) {
      var on = cur.indexOf(tag.toLowerCase()) >= 0;
      return '<button type="button" class="tag-chip' + (on ? ' on' : '') + '" data-tagchip="' + esc(tag) + '">' + esc(tag) + '</button>';
    }).join('');
  }
  function toggleTagChip(tag) {
    var inp = $('#cTags');
    if (!inp) return;
    var list = tagListFromInput();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].toLowerCase() === String(tag).toLowerCase()) { idx = i; break; }
    if (idx >= 0) list.splice(idx, 1);
    else if (list.length < 12) list.push(tag);
    inp.value = list.join(', ');
    renderTagLib();
  }
  function setCreateHeader(editing) {
    var adult = createRating() === 'adult';
    var title = $('#createTitle'), sub = $('#createSub'), save = $('#createSave');
    if (title) title.textContent = t(editing ? 'create.edit_title' : (adult ? 'create.title_adult' : 'create.title_casual'));
    if (sub) sub.textContent = t(editing ? 'create.sub_edit' : (adult ? 'create.sub_adult' : 'create.sub_casual'));
    if (save) save.textContent = t(editing ? 'create.save_edit' : (adult ? 'create.save_adult' : 'create.save_casual'));
  }
  function applyCreateModeUI(editing) {
    var rating = createRating();
    var seg = $('#cModeSeg'), lock = $('#cModeLock');
    if (seg) seg.classList.toggle('hidden', !!editing);
    if (lock) {
      lock.classList.toggle('hidden', !editing);
      lock.textContent = t('create.mode_locked', { mode: t('tag.' + rating) });
    }
    $$('#cModeSeg .mode-opt').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-create-mode') === rating);
    });
    setCreateHeader(!!editing);
    updateTagHint();
    renderTagLib();
  }
  function openCreateModeChooser(from) {
    state.createFrom = from || 'home';
    openModal(
      '<h3>' + esc(t('create.choose_title')) + '</h3>' +
      '<p>' + esc(t('create.choose_sub')) + '</p>' +
      '<div class="create-mode-pick">' +
        '<button type="button" class="mode-card casual" id="pickModeCasual" data-create-mode="casual">' +
          '<span class="mode-badge casual">' + esc(t('tag.casual')) + '</span>' +
          '<span class="mode-info"><b>' + esc(t('create.mode_casual')) + '</b><small>' + esc(t('create.mode_casual_desc')) + '</small></span>' +
        '</button>' +
        '<button type="button" class="mode-card adult" id="pickModeAdult" data-create-mode="adult">' +
          '<span class="mode-badge adult">' + esc(t('tag.adult')) + '</span>' +
          '<span class="mode-info"><b>' + esc(t('create.mode_adult')) + '</b><small>' + esc(t('create.mode_adult_desc')) + '</small></span>' +
        '</button>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn outline" id="createModeCancel">' + esc(t('confirm.cancel')) + '</button></div>'
    );
    $('#createModeCancel').onclick = closeModal;
    $$('#modalRoot [data-create-mode]').forEach(function (b) {
      b.onclick = function () {
        var mode = b.getAttribute('data-create-mode') === 'adult' ? 'adult' : 'casual';
        closeModal();
        openCreate(from, mode);
      };
    });
  }
  function openCreate(from, mode) {
    state.createFrom = from || 'home';
    state.editCharId = null;
    state.createMode = mode === 'adult' ? 'adult' : 'casual';
    state.pickingAccent = 0;
    state.createAvatar = '';
    $('#cName').value = '';
    $('#cAge').value = '';
    $('#cGender').value = 'female';
    $('#cRel').value = 'fwb';
    $('#cProfession').value = '';
    $('#cTagline').value = '';
    $('#cTags').value = '';
    $('#cPhysical').value = '';
    $('#cFeelings').value = '';
    $('#cMoments').value = '';
    $('#cScenario').value = '';
    $('#cPersona').value = '';
    $('#cSpeech').value = '';
    $('#cGreeting').value = '';
    $('#cEmoji').value = '';
    $('#cAvatar').value = '';
    $('#cTheme').value = 'none';
    $('#cVoice').value = 'auto';
    var cf = $('#cFile'); if (cf) cf.value = '';
    updateAvatarPreview('');
    applyCreateModeUI(false);
    renderAccents();
    showScreen('create');
  }
  function openEditChar(id, from) {
    var c = null;
    for (var i = 0; i < customChars.length; i++) if (customChars[i].id === id) { c = customChars[i]; break; }
    if (!c) return;
    state.createFrom = from || 'chat';
    state.editCharId = c.id;
    state.createMode = c.rating === 'adult' ? 'adult' : 'casual';
    state.createAvatar = /^data:image\//i.test(c.avatar || '') ? c.avatar : '';
    var acc = 0;
    if (c.grad && c.grad.length === 2) {
      for (var a = 0; a < ACCENTS.length; a++) if (ACCENTS[a][0] === c.grad[0] && ACCENTS[a][1] === c.grad[1]) { acc = a; break; }
    }
    state.pickingAccent = acc;
    $('#cName').value = c.name || '';
    $('#cAge').value = c.age || '';
    $('#cGender').value = c.gender || (window.hollyIsFemale && !window.hollyIsFemale(c) ? 'male' : 'female');
    $('#cRel').value = ['fwb', 'partner', 'affair', 'ex', 'work', 'creator', 'escort'].indexOf(c.rel) >= 0 ? c.rel : 'fwb';
    $('#cProfession').value = c.profession || '';
    $('#cTagline').value = c.brief || '';
    $('#cTags').value = (c.tags || []).join(', ');
    $('#cPhysical').value = c.physical || '';
    $('#cFeelings').value = c.feelings || '';
    $('#cMoments').value = c.moments || '';
    $('#cScenario').value = c.scenario || '';
    $('#cPersona').value = c.persona || '';
    $('#cSpeech').value = c.speech || '';
    $('#cGreeting').value = c.greeting || '';
    $('#cEmoji').value = c.emoji || '';
    $('#cAvatar').value = (!/^data:image\//i.test(c.avatar || '') && /^https?:\/\//i.test(c.avatar || '')) ? c.avatar : '';
    $('#cTheme').value = c.theme || 'none';
    $('#cVoice').value = (c.voice && VOICE_TUNING[c.voice]) ? c.voice : 'auto';
    var cf = $('#cFile'); if (cf) cf.value = '';
    updateAvatarPreview(c.avatar || '');
    applyCreateModeUI(true);
    renderAccents();
    showScreen('create');
  }

  function renderAccents() {
    var box = $('#cAccents');
    if (!box) return;
    box.innerHTML = ACCENTS.map(function (a, i) {
      return '<button type="button" class="acc' + (state.pickingAccent === i ? ' active' : '') + '" data-acc="' + i + '" style="background:linear-gradient(135deg,' + a[0] + ',' + a[1] + ')"></button>';
    }).join('');
  }

  // Checagem de conteudo explicito no modo casual. Retorna { field, word } ou null.
  function casualFieldIssue(fields) {
    var checks = [
      ['create.name', fields.name],
      ['create.profession', fields.profession],
      ['create.tagline', fields.brief],
      ['create.physical', fields.physical],
      ['create.feelings', fields.feelings],
      ['create.moments', fields.moments],
      ['create.scenario', fields.scenario],
      ['create.persona', fields.persona],
      ['create.speech', fields.speech],
      ['create.greeting', fields.greeting],
      ['create.tags', (fields.tags || []).join(', ')]
    ];
    for (var i = 0; i < checks.length; i++) {
      var w = findExplicitWord(checks[i][1]);
      if (w) return { field: checks[i][0], word: w };
    }
    var tags = fields.tags || [];
    for (var j = 0; j < tags.length; j++) {
      if (ADULT_ONLY_TAGS[normText(tags[j])]) return { field: 'create.tags', word: tags[j] };
    }
    var av = String(fields.avatar || '');
    if (av && !/^data:image\//i.test(av)) {
      var uw = findExplicitWord(av);
      if (uw) return { field: 'create.avatar', word: uw };
    }
    return null;
  }
  // Heuristica de pele (bloqueio de foto explicita no modo casual): YCbCr/RGB classico.
  function skinRatioFromPixels(data, w, h) {
    if (!data || !data.length) return 0;
    var total = Math.min(Math.floor(data.length / 4), (w && h) ? (w * h) : 999999);
    if (total < 64) return 0;
    var step = Math.max(1, Math.floor(total / 4096));
    var skin = 0, counted = 0;
    for (var i = 0; i < total; i += step) {
      var o = i * 4;
      var r = data[o], g = data[o + 1], b = data[o + 2];
      counted++;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (r > 95 && g > 40 && b > 20 && (mx - mn) > 15 && Math.abs(r - g) > 15 && r > g && r > b) skin++;
    }
    return counted ? skin / counted : 0;
  }
  function looksNudePixels(data, w, h) {
    return skinRatioFromPixels(data, w, h) >= 0.52;
  }
  function imageLooksNudeDataUrl(src) {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(!!v); } }
      try {
        if (!/^data:image\//i.test(String(src || '')) || typeof Image === 'undefined' || typeof document === 'undefined') { finish(false); return; }
        var img = new Image();
        img.onload = function () {
          try {
            var nw = img.naturalWidth || img.width || 64, nh = img.naturalHeight || img.height || 64;
            var w = 64, h = Math.max(1, Math.round(64 * nh / nw));
            var cv = document.createElement('canvas');
            if (!cv || typeof cv.getContext !== 'function') { finish(false); return; }
            cv.width = w; cv.height = h;
            var ctx = cv.getContext('2d');
            if (!ctx || typeof ctx.getImageData !== 'function' || typeof ctx.drawImage !== 'function') { finish(false); return; }
            ctx.drawImage(img, 0, 0, w, h);
            var px = ctx.getImageData(0, 0, w, h).data;
            finish(looksNudePixels(px, w, h));
          } catch (e) { finish(false); }
        };
        img.onerror = function () { finish(false); };
        img.src = src;
        setTimeout(function () { finish(false); }, 1200);
      } catch (e) { finish(false); }
    });
  }

  async function createCharacter() {
    var name = ($('#cName').value || '').trim();
    var ageRaw = ($('#cAge').value || '').trim();
    var age = ageRaw ? parseInt(ageRaw, 10) : 24;
    var gender = $('#cGender') ? ($('#cGender').value || 'female') : 'female';
    var rel = $('#cRel') ? ($('#cRel').value || 'fwb') : 'fwb';
    var theme = $('#cTheme') ? ($('#cTheme').value || 'none') : 'none';
    var voice = $('#cVoice') ? ($('#cVoice').value || 'auto') : 'auto';
    var profession = ($('#cProfession') ? $('#cProfession').value || '' : '').trim();
    var tagline = ($('#cTagline').value || '').trim();
    var tags = tagListFromInput().slice(0, 12);
    var physical = ($('#cPhysical') ? $('#cPhysical').value || '' : '').trim();
    var feelings = ($('#cFeelings') ? $('#cFeelings').value || '' : '').trim();
    var moments = ($('#cMoments') ? $('#cMoments').value || '' : '').trim();
    var scenario = ($('#cScenario') ? $('#cScenario').value || '' : '').trim();
    var speech = ($('#cSpeech') ? $('#cSpeech').value || '' : '').trim();
    var greeting = ($('#cGreeting').value || '').trim();
    var persona = ($('#cPersona').value || '').trim();
    var emoji = ($('#cEmoji').value || '').trim() || '✨';
    var avatar = state.createAvatar || ($('#cAvatar').value || '').trim();
    var rating = createRating();
    if (!name) { toast(t('create.error_name')); return; }
    if (!ageRaw) age = parseInt(age, 10);
    if (!age || age < 18 || age > 99) { toast(t('create.error_age')); return; }
    if (!persona && !physical) { toast(t('create.error_persona')); return; }
    if (avatar && !/^data:image\//i.test(avatar) && !/^https?:\/\//i.test(avatar)) { toast(t('toast.avatar_url')); return; }
    var fields = {
      name: name,
      age: age,
      gender: gender,
      rel: rel,
      theme: theme === 'none' ? '' : theme,
      voice: VOICE_TUNING[voice] ? voice : 'auto',
      profession: profession,
      brief: tagline || t('create.default_brief'),
      tags: tags,
      physical: physical,
      feelings: feelings,
      moments: moments,
      scenario: scenario,
      speech: speech,
      emoji: emoji,
      grad: ACCENTS[state.pickingAccent] || ACCENTS[0],
      avatar: avatar,
      greeting: greeting || t('create.default_greeting'),
      persona: persona || physical,
      rating: rating
    };
    if (rating === 'casual') {
      var issue = casualFieldIssue(fields);
      if (issue) {
        toast(t('create.casual_blocked', { field: t(issue.field), word: issue.word }));
        return;
      }
      if (avatar && /^data:image\//i.test(avatar)) {
        var nude = await imageLooksNudeDataUrl(avatar);
        if (nude) { toast(t('create.casual_photo_blocked')); return; }
      }
    }
    if (state.editCharId) {
      var idx = -1;
      for (var i = 0; i < customChars.length; i++) if (customChars[i].id === state.editCharId) { idx = i; break; }
      if (idx < 0) { toast(t('toast.char_error')); return; }
      var merged = Object.assign({}, customChars[idx], fields);
      merged.custom = true;
      merged.builtin = false;
      merged.rating = rating;
      customChars[idx] = merged;
      saveCustomChars();
      refreshChars();
      renderHome();
      renderMyChars();
      renderChips();
      state.editCharId = null;
      toast(t('create.saved'));
      openChat(merged.id);
      return;
    }
    var id = 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    var c = Object.assign({ id: id, custom: true, builtin: false }, fields);
    customChars.unshift(c);
    saveCustomChars();
    refreshChars();
    renderHome();
    renderMyChars();
    renderChips();
    toast(t('create.created'));
    openChat(id);
  }

  // ---------- lightbox ----------
  function showLightbox(src) {
    $('#lightboxImg').src = src;
    $('#lightbox').classList.remove('hidden');
  }
  function hideLightbox() {
    $('#lightbox').classList.add('hidden');
    $('#lightboxImg').removeAttribute('src');
  }

  // ---------- v3: profile, poses, phone ----------
  function lookOf(c) {
    return (window.HOLLY_LOOK && window.HOLLY_LOOK[c.id]) || c.persona || charBrief(c) || c.name;
  }
  function explicitPrompt(c, extra) {
    var fem = window.hollyIsFemale ? window.hollyIsFemale(c) : true;
    var look = String(lookOf(c) || '').replace(/\s+/g, ' ').slice(0, 210);
    var who = fem ? ('a real adult woman (' + look + ')') : ('a real adult man (' + look + ')');
    var body = fem
      ? 'completely nude, big natural breasts with hard nipples, shaved pussy fully exposed, legs spread wide,'
      : 'completely nude, hard cock fully exposed, toned body,';
    var tail = 'raw explicit amateur porn photo, shot on a phone with direct flash, candid real photo, natural skin texture, no makeup, realistic body proportions, film grain, uncensored 18+ pornography, highly detailed';
    var ex = String(extra || '');
    if (!fem) ex = ex.replace(/\bher\b/g, 'his').replace(/\bshe\b/g, 'he');
    return 'raw explicit photo of ' + who + ', ' + body + ' ' + ex + ', ' + tail;
  }
  // Prompt SFW para personagens casuais (fotos sem nudez/sexo).
  function safePrompt(c, extra) {
    var fem = window.hollyIsFemale ? window.hollyIsFemale(c) : true;
    var look = String(lookOf(c) || '').replace(/\s+/g, ' ').slice(0, 180);
    var who = fem ? ('a fictional adult woman (' + look + ')') : ('a fictional adult man (' + look + ')');
    var ex = String(extra || '').replace(/[^\w\s,.-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (ex) ex = ex.replace(EXPLICIT_RE, '');
    var tail = 'safe for work photo, fully clothed, casual outfit, natural light, candid, film photo, realistic, no nudity';
    return 'flattering SFW portrait photo of ' + who + (ex ? ', ' + ex : '') + ', ' + tail;
  }
  function charPrompt(c, extra) {
    return (c && c.rating === 'adult') ? explicitPrompt(c, extra) : safePrompt(c, extra);
  }
  function bioOf(c) {
    if (lang() === 'pt') return c.persona || charBrief(c) || '';
    return c['persona_' + lang()] || charBrief(c) || '';
  }
  function charPhotos(c) {
    var rec = ensureCharSessions(c.id);
    var list = [];
    var seen = {};
    rec.list.forEach(function (chat) {
      if (chat && Array.isArray(chat.photos)) list = list.concat(chat.photos);
      if (chat && Array.isArray(chat.messages)) {
        chat.messages.forEach(function (m) { if (m && m.type === 'image' && m.dataUrl) list.push(m.dataUrl); });
      }
    });
    return list.filter(function (x) { if (!x || seen[x]) return false; seen[x] = 1; return true; });
  }
  function addCharPhoto(c, dataUrl) {
    var chat = chatFor(c.id);
    if (!Array.isArray(chat.photos)) chat.photos = [];
    chat.photos.unshift(dataUrl);
    if (chat.photos.length > 8) chat.photos.length = 8;
    saveChats();
  }

  function charAge(c) {
    if (c && c.age) {
      var a = parseInt(c.age, 10);
      if (a >= 18 && a <= 99) return a;
    }
    var m = String((c && c.persona) || '').match(/(\d{2})[- ]?year[- ]?old/i);
    if (m) {
      var n = parseInt(m[1], 10);
      if (n >= 18 && n <= 99) return n;
    }
    return 0;
  }

  function openProfile(id) {
    var c = getChar(id);
    if (!c) return;
    openModal(
      '<div class="bot-head">' + avatarHTML(c, '') +
        '<div style="flex:1;min-width:0"><div class="bot-name">' + esc(c.name) + '</div>' +
        '<div class="bot-brief">' + esc(charBrief(c) || '') + '</div></div></div>' +
      '<div class="bot-opts">' +
        '<button class="bot-opt primary-opt" id="pPhone"><span class="bm-ico">' + icon('phone') + '</span>' +
          '<span class="bm-txt"><b>' + esc(t('prof.opt_phone')) + '</b><small>' + esc(t('prof.opt_phone_sub')) + '</small></span>' +
          '<span class="bm-arrow">' + icon('chevron') + '</span></button>' +
        '<button class="bot-opt" id="pChat"><span class="bm-ico">' + icon('chat') + '</span>' +
          '<span class="bm-txt"><b>' + esc(t('prof.opt_chat')) + '</b><small>' + esc(t('prof.opt_chat_sub')) + '</small></span>' +
          '<span class="bm-arrow">' + icon('chevron') + '</span></button>' +
        '<button class="bot-opt" id="pProfile"><span class="bm-ico">' + icon('profile') + '</span>' +
          '<span class="bm-txt"><b>' + esc(t('prof.opt_profile')) + '</b><small>' + esc(t('prof.opt_profile_sub')) + '</small></span>' +
          '<span class="bm-arrow">' + icon('chevron') + '</span></button>' +
      '</div>'
    );
    $('#pPhone').onclick = function () { openPhone(c); };
    $('#pChat').onclick = function () {
      if (state.screen === 'chat' && state.activeId === c.id) closeModal(); else openChat(c.id);
    };
    $('#pProfile').onclick = function () { openCharProfile(c); };
  }

  function openCharProfile(c) {
    if (!c) return;
    var age = charAge(c);
    var meta = [{ k: t('profile.rating'), v: t(c.rating === 'adult' ? 'tag.adult' : 'tag.casual') }];
    meta.push({ k: t('profile.age'), v: age ? charAgeText(c) : '18+' });
    if (c.profession) meta.push({ k: t('profile.profession'), v: c.profession });
    if (c.rel) meta.push({ k: t('profile.rel'), v: t('create.rel_' + c.rel) });
    if (c.theme) meta.push({ k: t('profile.theme'), v: t('create.theme_' + c.theme) });
    var tags = (c.tags || []).map(function (x) { return '<span class="prof-tag">' + esc(x) + '</span>'; }).join('');
    function block(label, val) {
      if (!val) return '';
      return '<div class="cp-section">' + esc(label) + '</div><div class="cp-bio">' + esc(val) + '</div>';
    }
    var extra = block(t('profile.feels'), c.feelings) +
      block(t('profile.moments'), c.moments) +
      block(t('profile.scenario'), c.scenario) +
      block(t('profile.speech'), c.speech);
    openModal(
      '<div class="cp-hero" style="background:' + charGrad(c) + '">' +
        (c.avatar
          ? '<img class="cp-photo" src="' + esc(c.avatar) + '" alt="" onerror="this.style.display=\'none\'">'
          : '<span class="cp-emoji">' + esc(c.emoji || '✨') + '</span>') +
        '<div class="cp-shade"></div>' +
        '<button class="cp-close" id="cpClose" aria-label="' + esc(t('chat.menu.close')) + '">' + icon('x') + '</button>' +
        '<div class="cp-hero-txt"><div class="cp-name">' + esc(c.name) +
          (c.custom ? '<span class="cp-badge">' + esc(t('profile.custom_badge')) + '</span>' : '') +
          '</div><div class="cp-brief">' + esc(charBrief(c) || '') + '</div></div>' +
      '</div>' +
      '<div class="cp-meta">' + meta.map(function (m) {
        return '<div class="cell"><div class="k">' + esc(m.k) + '</div><div class="v">' + esc(m.v) + '</div></div>';
      }).join('') + '</div>' +
      (tags ? '<div class="cp-tags">' + tags + '</div>' : '') +
      '<div class="cp-section">' + esc(t('profile.about', { name: c.name })) + '</div>' +
      '<div class="cp-bio">' + esc(bioOf(c)) + '</div>' +
      extra +
      '<div class="cp-actions">' +
        '<button class="btn primary" id="cpChat">' + icon('chat') + ' ' + esc(t('prof.opt_chat')) + '</button>' +
        '<button class="btn outline" id="cpPhone">' + icon('phone') + ' ' + esc(t('prof.opt_phone')) + '</button>' +
        (c.custom ? '<button class="btn outline wide" id="cpEdit">' + icon('pencil') + ' ' + esc(t('edit.button')) + '</button>' : '') +
      '</div>'
    );
    $('#cpClose').onclick = closeModal;
    $('#cpChat').onclick = function () {
      if (state.screen === 'chat' && state.activeId === c.id) closeModal();
      else { closeModal(); openChat(c.id); }
    };
    $('#cpPhone').onclick = function () { closeModal(); openPhone(c); };
    var ed = $('#cpEdit');
    if (ed) ed.onclick = function () {
      closeModal();
      var from = (state.screen === 'imagine') ? 'imagine' : (state.screen === 'me' ? 'me' : 'chat');
      openEditChar(c.id, from);
    };
  }

  function openPoseModal(c) {
    openToolsSheet(c);
  }

  function runPose(c, pose, customPrompt, customLabel) {
    var casual = c.rating !== 'adult';
    var label = customLabel || (pose ? t(pose.key) : t('prof.image'));
    var prompt = customPrompt || (casual ? safePrompt(c, 'smiling portrait, casual outfit') : explicitPrompt(c, pose ? pose.prompt : 'nude selfie looking at the camera, full body'));
    if (casual && findExplicitWord(prompt)) { toast(t('create.casual_prompt_blocked')); return; }
    var token = { cancelled: false };
    openModal(
      '<h3>' + esc(t('pose.title', { name: c.name })) + '</h3>' +
      '<p id="poseStatus">' + esc(pose ? t('pose.generating', { pose: label }) : t('prog.generating')) + '</p>' +
      '<div class="modal-actions"><button class="btn outline" id="poseStop">' + esc(t('imagine.cancel')) + '</button></div>'
    );
    $('#poseStop').onclick = function () { token.cancelled = true; };
    (async function () {
      try {
        var dataUrl = await generateImage(prompt, {
          provider: S.imgProvider,
          model: (S.imgProvider === 'horde' ? S.hordeImgModel : S.imgModel),
          size: S.imgSize || '512x768',
          token: token,
          sfw: casual,
          onProgress: function (m) { var el = $('#poseStatus'); if (el) el.textContent = m; }
        });
        if (token.cancelled) throw new Error('Cancelled');
        addCharPhoto(c, dataUrl);
        var chat = chatFor(c.id);
        chat.messages.push({ role: 'assistant', type: 'image', dataUrl: dataUrl, prompt: label + ' · ' + c.name, content: '', ts: Date.now() });
        chat.updated = Date.now();
        saveChats();
        if (state.screen === 'chat' && state.activeId === c.id) renderMessages();
        renderChatsList();
        var inChat = state.screen === 'chat' && state.activeId === c.id;
        openModal(
          '<h3>' + esc(t('pose.title', { name: c.name })) + '</h3>' +
          '<p>' + esc(label) + '</p>' +
          '<img class="gen-img" src="' + dataUrl + '" alt="">' +
          '<div class="modal-actions" style="flex-direction:column">' +
          '<button class="btn primary" id="poseChat">' + esc(inChat ? t('pose.back_chat') : t('pose.chat')) + '</button>' +
          '<button class="btn outline" id="poseMore">' + esc(t('pose.more')) + '</button>' +
          '<button class="btn ghost" id="poseClose">' + esc(t('pose.close')) + '</button></div>'
        );
        $('#poseChat').onclick = function () { if (inChat) closeModal(); else openChat(c.id); };
        $('#poseMore').onclick = function () { openPoseModal(c); };
        $('#poseClose').onclick = function () { if (inChat) closeModal(); else openProfile(c.id); };
      } catch (e) {
        if (token.cancelled || (e && e.message === 'Cancelled')) { openPoseModal(c); return; }
        openModal(
          '<h3>' + esc(t('imagine.error_title')) + '</h3>' +
          '<p style="color:#ffb3ba">' + esc((e && e.message) || t('chat.error.generic')) + '</p>' +
          '<div class="modal-actions"><button class="btn outline" id="poseBack2">' + esc(t('imagine.back')) + '</button></div>'
        );
        $('#poseBack2').onclick = function () { openPoseModal(c); };
      }
    })();
  }

  // ---------- phone ----------
  function charSongs(id) {
    var a = songs[id];
    return Array.isArray(a) ? a : [];
  }
  function songSummary(c) {
    var chat = chatFor(c.id);
    var parts = [];
    (chat.messages || []).forEach(function (m) {
      if (!m) return;
      if (m.type === 'image') { parts.push((m.role === 'user' ? displayUserName() : c.name) + ': [photo]'); return; }
      var txt = String(m.content || '').replace(/<thought>[\s\S]*?<\/thought>/gi, '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      parts.push((m.role === 'user' ? displayUserName() : c.name) + ': ' + txt.slice(0, 280));
    });
    return parts.slice(-18).join('\n');
  }
  function fallbackSong(c, langCode) {
    var fem = window.hollyIsFemale ? window.hollyIsFemale(c) : true;
    var lg = langCode || lang();
    var tags = (c.tags || []).join(', ');
    var title = lg === 'en' ? ('Only ' + c.name) : (lg === 'es' ? ('Solo ' + c.name) : ('Só ' + c.name));
    var genre = lg === 'en' ? 'romantic pop' : (lg === 'es' ? 'pop romántico' : 'pop romântico');
    var L;
    if (lg === 'en') {
      L = [
        'You walked in and the whole room went quiet,',
        'I forgot my lines and I forgot the fear.',
        'Your name is written somewhere under my skin,',
        c.name + ', ' + (fem ? 'she' : 'he') + ' is all I hear.',
        '',
        'And if the night gets cold, hold on to me,',
        'We are the kind of story they do not believe.',
        'Every mistake, every scar, every secret we keep,',
        'I would live it all again just to fall asleep',
        'next to you... next to you.'
      ];
    } else if (lg === 'es') {
      L = [
        'Entraste y la sala entera se quedó en silencio,',
        'olvidé mis líneas y también el miedo.',
        'Tu nombre está escrito debajo de mi piel,',
        c.name + ', no dejo de escucharte otra vez.',
        '',
        'Y si la noche enfría, agárrate de mí,',
        'somos la historia que no saben creer.',
        'Cada error, cada cicatriz, cada secreto que guardé,',
        'lo viviría otra vez solo para dormir',
        'junto a ti... junto a ti.'
      ];
    } else {
      L = [
        'Você entrou e a sala inteira ficou quieta,',
        'eu esqueci a fala e esqueci o medo.',
        'Seu nome tá escrito em algum lugar da minha pele,',
        c.name + ', eu só consigo ouvir você.',
        '',
        'E se a noite esfriar, se agarra em mim,',
        'a gente é a história que ninguém aí sabe crer.',
        'Cada erro, cada cicatriz, cada segredo que guardei,',
        'eu viveria tudo de novo só pra dormir',
        'do seu lado... do seu lado.'
      ];
    }
    if (tags) L.push('[' + tags + ']');
    return { title: title, genre: genre, lyrics: L.join('\n') };
  }
  function parseSongJSON(raw) {
    var txt = String(raw || '').replace(/<thought>[\s\S]*?<\/thought>/gi, '').trim();
    var a = txt.indexOf('{'), b = txt.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try {
      var o = JSON.parse(txt.slice(a, b + 1));
      if (!o || !o.title || !o.lyrics) return null;
      var lyr = Array.isArray(o.lyrics) ? o.lyrics.join('\n') : String(o.lyrics);
      return { title: String(o.title).slice(0, 60), genre: String(o.genre || 'pop').slice(0, 40), lyrics: lyr.slice(0, 1600) };
    } catch (e) { return null; }
  }
  async function composeSong(c) {
    if (state.songBusy) { toast(t('toast.song_busy')); return; }
    if (!c) return;
    state.songBusy = true;
    if (state.phone) renderPhone();
    var lg = lang();
    var summary = songSummary(c) || (c.persona || c.brief || c.name);
    var sys = 'You are a songwriter. You write an original short song in the language "' + lg + '" about the relationship between ' + c.name + ' and the user, based on their chat history. Style: ' + (lg === 'en' ? 'pop' : lg === 'es' ? 'pop' : 'pop brasileiro') + '. Respond with ONLY a JSON object: {"title": "...", "genre": "...", "lyrics": "verse lines separated by \\n, 8 to 14 lines"}. No markdown, no comments.';
    var userMsg = 'Character: ' + c.name + (c.age ? ', ' + c.age : '') + (c.tags && c.tags.length ? ' | tags: ' + c.tags.join(', ') : '') + '\n' +
      (c.persona || '') + '\n' + (c.moments ? 'Moments together: ' + c.moments + '\n' : '') +
      'Chat history:\n' + summary;
    var out = null;
    try {
      var raw = await completeText(c, sys, [{ role: 'user', content: userMsg }]);
      out = parseSongJSON(raw);
    } catch (e) { out = null; }
    if (!out) out = fallbackSong(c, lg);
    var emojiList = ['🎵', '🎶', '💞', '🌙', '🔥', '💌'];
    var song = {
      id: 'song_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      title: out.title,
      genre: out.genre,
      artist: c.name,
      lyrics: out.lyrics,
      emoji: emojiList[Math.floor(Math.random() * emojiList.length)],
      hue: Math.floor(Math.random() * 360),
      created: Date.now()
    };
    songs[c.id] = [song].concat(charSongs(c.id)).slice(0, 20);
    saveSongs();
    state.songBusy = false;
    if (state.phone && state.phone.charId === c.id) {
      state.phone.app = 'music';
      state.phone.playing = { kind: 'song', idx: 0, playing: false };
      state.phone.songOpen = 0;
      renderPhone();
    }
    toast(t('toast.song_created'));
  }

  function openPhone(c) {
    state.phone = { charId: c.id, app: null, thread: null, post: null, postImage: null, yt: null, ch: null, results: null, q: '', busy: false, status: '', token: null, gpsSel: null, playing: null, songOpen: null };
    renderPhone();
  }
  function closePhone() {
    state.phone = null;
    closeModal();
  }
  function phoneApps() {
    var svg = function (inner, vb) { return '<svg viewBox="' + (vb || '0 0 24 24') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; };
    return [
      ['gallery', svg('<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="8.5" cy="9.5" r="1.6" fill="currentColor" stroke="none"/><path d="M21 15.5l-4.5-4.5L7.5 20"/>'), 'phone.gallery', 'linear-gradient(135deg,#ff7cc0,#a855f7)'],
      ['whatsapp', svg('<path d="M4 20l1.3-3.8A7.8 7.8 0 1112 20.2H8.2L4 20z"/><path d="M9.2 8.8c.2-.4.6-.4.9-.3l1 .4c.4.2.4.6.3 1l-.3.8c.7 1.1 1.6 2 2.7 2.6l.8-.4c.4-.2.8-.1 1 .3l.5 1c.1.4.1.7-.3.9-.7.4-1.6.4-2.4.1a10 10 0 01-5.6-5.6c-.3-.8-.2-1.7.1-2.4z" fill="currentColor" stroke="none"/>'), 'phone.whatsapp', 'linear-gradient(135deg,#5ef08d,#0f9d4d)'],
      ['youtube', svg('<rect x="2.5" y="5" width="19" height="14" rx="4.5" fill="currentColor" stroke="none"/><path d="M10 8.8l6 3.2-6 3.2z" fill="#e11d2f" stroke="none"/>'), 'phone.youtube', 'linear-gradient(135deg,#ff6262,#d3122a)'],
      ['chrome', svg('<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.3"/><path d="M12 3.8h7.2M4.6 15.6l3.8-2.4M16.2 19.8l-2.2-4.2"/>'), 'phone.chrome', 'linear-gradient(135deg,#4285f4,#34a853 42%,#fbbc05 70%,#ea4335)'],
      ['google', '<svg viewBox="0 0 24 24"><text x="12" y="17.5" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor" font-family="Arial,Helvetica,sans-serif">G</text></svg>', 'phone.google', 'linear-gradient(135deg,#68a4ff,#1a5fd0)'],
      ['instagram', svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/>'), 'phone.instagram', 'linear-gradient(135deg,#f9ce34,#ee2a7b 55%,#6228d7)'],
      ['notes', svg('<path d="M6 3.5h9l4 4V20a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 20V5A1.5 1.5 0 016.5 3.5z"/><path d="M15 3.5V8h4M8.5 12h7M8.5 15.5h5"/>'), 'phone.notes', 'linear-gradient(135deg,#ffe27a,#f0a800)'],
      ['gps', svg('<path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>'), 'phone.gps', 'linear-gradient(135deg,#5ef08d,#0f9d4d)'],
      ['music', svg('<path d="M9 18V5l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15" r="2.5"/>'), 'phone.music', 'linear-gradient(135deg,#fb7185,#ff2f92)'],
      ['calls', svg('<path d="M5.2 4h4l1.5 4-2.1 1.6a12 12 0 006.1 6.1l1.6-2.1 4 1.5v4a1 1 0 01-1.1 1A16 16 0 014.2 5.1 1 1 0 015.2 4z" fill="currentColor" stroke="none"/>'), 'phone.calls', 'linear-gradient(135deg,#5ef08d,#0b8f47)']
    ];
  }
  function phoneStatusIcons() {
    var signal = '<svg width="15" height="11" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>';
    var wifi = '<svg width="15" height="11" viewBox="0 0 18 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 4.5a10 10 0 0114 0M4.6 7.4a6.4 6.4 0 018.8 0"/><circle cx="9" cy="10.4" r="1.2" fill="currentColor" stroke="none"/></svg>';
    var battery = '<svg width="24" height="12" viewBox="0 0 26 12"><rect x="0.6" y="0.6" width="22" height="10.8" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".55"/><rect x="2.2" y="2.2" width="17.5" height="7.6" rx="2" fill="currentColor"/><rect x="24" y="3.6" width="2" height="4.8" rx="1" fill="currentColor" fill-opacity=".55"/></svg>';
    return signal + wifi + battery;
  }
  function googleFor(d, q) {
    for (var i = 0; i < d.searches.length; i++) {
      if (d.searches[i].q.toLowerCase() === q.toLowerCase()) return d.searches[i];
    }
    var base = d.searches[0];
    if (!base) return { q: q, results: [] };
    return {
      q: q,
      results: base.results.map(function (r) {
        return {
          title: r.title.split(base.q).join(q),
          url: r.url,
          snippet: r.snippet.split(base.q).join(q)
        };
      })
    };
  }
  function phoneGen(c, prompt, forPost) {
    var ph = state.phone;
    if (!ph || ph.busy) return;
    ph.busy = true;
    ph.status = '';
    ph.busyKind = forPost ? 'post' : 'gallery';
    ph.token = { cancelled: false };
    var token = ph.token;
    renderPhone();
    generateImage(prompt, {
      provider: S.imgProvider,
      model: (S.imgProvider === 'horde' ? S.hordeImgModel : S.imgModel),
      size: S.imgSize || '512x768',
      token: token,
      sfw: c.rating !== 'adult',
      onProgress: function (m) { var el = $('#phoneStatus'); if (el && ph.busy) el.textContent = m; }
    }).then(function (dataUrl) {
      if (token.cancelled) throw new Error('Cancelled');
      addCharPhoto(c, dataUrl);
      ph.busy = false;
      if (ph.busyKind === 'post') ph.postImage = dataUrl;
      renderPhone();
    }).catch(function (e) {
      ph.busy = false;
      ph.status = (e && e.message === 'Cancelled') ? t('toast.cancelled') : ((e && e.message) || t('chat.error.generic'));
      renderPhone();
    });
  }
  function phoneBack(ph) {
    if (ph.thread != null) ph.thread = null;
    else if (ph.post != null) { ph.post = null; ph.postImage = null; }
    else if (ph.yt != null) ph.yt = null;
    else if (ph.ch != null) ph.ch = null;
    else if (ph.results != null) ph.results = null;
    else ph.app = null;
    ph.status = '';
    renderPhone();
  }
  function phoneStatusHTML(ph) {
    if (ph.busy) {
      return '<div class="phone-sub" id="phoneStatus">' + esc(t('phone.gen_busy')) + '</div>' +
        '<div style="margin-bottom:8px"><button class="btn outline" id="phoneCancel">' + esc(t('imagine.cancel')) + '</button></div>';
    }
    if (ph.status) return '<div class="phone-sub" id="phoneStatus" style="color:#ffb3ba">' + esc(ph.status) + '</div>';
    return '';
  }

  function iosDateLabel(lg) {
    try {
      var loc = lg === 'en' ? 'en-US' : (lg === 'es' ? 'es-ES' : 'pt-BR');
      var str = new Date().toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
      return str.charAt(0).toUpperCase() + str.slice(1);
    } catch (e) { return ''; }
  }
  function iosHomeHTML(c, g) {
    var apps = phoneApps();
    var byId = {};
    apps.forEach(function (a) { byId[a[0]] = a; });
    function ico(id) {
      var a = byId[id];
      if (!a) return '';
      return '<button class="app-ico" data-app="' + a[0] + '" aria-label="' + esc(t(a[2])) + '">' +
        '<i class="app-glyph" style="background:' + a[3] + '">' + a[1] + '</i>' +
        '<em>' + esc(t(a[2])) + '</em></button>';
    }
    var gridIds = ['gallery', 'youtube', 'google', 'notes', 'gps', 'music'];
    var dockIds = ['calls', 'whatsapp', 'chrome', 'instagram'];
    return '<div class="ios-home" id="iosHome">' +
      '<div class="ios-widgets">' +
        '<div class="ios-widget ios-clock"><b>' + fmtTime(Date.now()) + '</b><span>' + esc(iosDateLabel(lang())) + '</span></div>' +
        '<div class="ios-widget ios-weather"><span class="iw-sun">☀️</span><div><b>24°</b><small>' + esc(t('phone.weather')) + '</small></div></div>' +
      '</div>' +
      '<div class="ios-apps-wrap" id="phoneApps">' +
        '<div class="ios-app-grid">' + gridIds.map(ico).join('') + '</div>' +
        '<div class="ios-home-fill"></div>' +
        '<div class="ios-dots"><i class="on"></i><i></i><i></i></div>' +
        '<div class="ios-searchpill"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg><span>' + esc(t('phone.home_search')) + '</span></div>' +
        '<div class="ios-dock">' + dockIds.map(ico).join('') + '</div>' +
      '</div>' +
    '</div>';
  }
  function igVerifySVG() {
    return '<svg class="ig-verified" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3897f0"/><path d="M7.5 12.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function igIcons() {
    return {
      heart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S4 15.4 4 9.6A4.4 4.4 0 0112 6.8a4.4 4.4 0 018 2.8c0 5.8-8 10.9-8 10.9z"/></svg>',
      bubble: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8 8 0 01-8 8H5l-2 1.7.7-3.6A8 8 0 1120.5 11.5z"/></svg>',
      send: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10.5 13.5M21 3l-6.5 18-4-8-8-4z"/></svg>',
      save: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>'
    };
  }
  function igProfileHTML(c, d) {
    var ig = (d && d.ig) || null;
    if (!ig) {
      ig = { handle: (d && d.handle) || '', displayName: c.name || '', category: '', bio: [(d && d.igBio) || ''], link: '', verified: false, counts: { postsText: '0', followersText: '0', followingText: '0' }, highlights: [] };
    }
    var ic = igIcons();
    var photos = charPhotos(c);
    var ava = c.avatar ? '<img src="' + esc(c.avatar) + '" alt="">' : esc(c.emoji || '✨');
    var posts = (d && d.posts) || [];
    return '<div class="ig-app" id="igProfile">' +
      '<div class="ig-topbar"><div class="ig-top-user"><b>' + esc(ig.handle) + '</b>' + (ig.verified ? igVerifySVG() : '') + '</div>' +
        '<div class="ig-top-icons"><span>' + ic.heart + '</span><span>' + ic.bubble + '</span></div></div>' +
      '<div class="ig-profhead">' +
        '<div class="ig-storyring"><div class="ig-ava" style="background:' + charGrad(c) + '">' + ava + '</div><i class="ig-plus">+</i></div>' +
        '<div class="ig-stats">' +
          '<div><b>' + esc(ig.counts.postsText) + '</b><span>' + esc(t('phone.ig_posts_short')) + '</span></div>' +
          '<div><b>' + esc(ig.counts.followersText) + '</b><span>' + esc(t('phone.ig_followers')) + '</span></div>' +
          '<div><b>' + esc(ig.counts.followingText) + '</b><span>' + esc(t('phone.ig_following')) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="ig-bio">' +
        '<div class="ig-display"><b>' + esc(ig.displayName) + '</b><span class="ig-cat">' + esc(ig.category) + '</span></div>' +
        (ig.bio || []).map(function (ln) { return '<div class="ig-bioline">' + esc(ln) + '</div>'; }).join('') +
        (ig.link ? '<div class="ig-link">🔗 ' + esc(ig.link) + '</div>' : '') +
      '</div>' +
      '<div class="ig-actions-row"><span class="ig-btn">' + esc(t('phone.ig_edit')) + '</span><span class="ig-btn">' + esc(t('phone.ig_share')) + '</span><span class="ig-btn sq">＋</span></div>' +
      '<div class="ig-highlights">' + (ig.highlights || []).map(function (h) {
        return '<div class="ig-hl"><span class="ig-hl-circle" style="background:linear-gradient(150deg,hsl(' + h.hue + ',62%,46%),hsl(' + ((h.hue + 60) % 360) + ',58%,24%))"><em>' + esc(h.emoji) + '</em></span><small>' + esc(h.label) + '</small></div>';
      }).join('') + '</div>' +
      '<div class="ig-tabs">' +
        '<span class="on"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg></span>' +
        '<span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg></span>' +
        '<span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><circle cx="12" cy="10" r="2.4"/><path d="M7 18c.8-2 2.7-3 5-3s4.2 1 5 3"/></svg></span>' +
      '</div>' +
      '<div class="insta-posts">' + posts.map(function (p, i) {
        var photo = photos[i] || '';
        var hue = p.hue == null ? ((i * 67 + 280) % 360) : p.hue;
        return '<div class="ip" data-post="' + i + '" style="background:linear-gradient(155deg,hsl(' + hue + ',58%,36%),hsl(' + ((hue + 48) % 360) + ',60%,17%))">' +
          (photo ? '<img src="' + esc(photo) + '" alt="">' : '<span class="ip-emoji">' + esc(p.emoji || '✨') + '</span>') +
        '</div>';
      }).join('') + '</div>' +
    '</div>';
  }
  function igPostHTML(c, d, post, ph) {
    var ig = (d && d.ig) || {};
    var ic = igIcons();
    var photos = charPhotos(c);
    var hnd = ig.handle || (d && d.handle) || '';
    var ava = c.avatar ? '<img src="' + esc(c.avatar) + '" alt="">' : esc(c.emoji || '✨');
    var hue = post.hue == null ? 300 : post.hue;
    var media;
    if (ph.postImage) media = '<img class="gen-img" src="' + esc(ph.postImage) + '" alt="">';
    else if (photos[ph.post]) media = '<img class="gen-img" src="' + esc(photos[ph.post]) + '" alt="">';
    else media = '<div class="ig-post-media" style="background:linear-gradient(155deg,hsl(' + hue + ',58%,36%),hsl(' + ((hue + 48) % 360) + ',60%,17%))"><span>' + esc(post.emoji || '✨') + '</span></div>';
    return '<div class="ig-app ig-postview">' +
      '<div class="ig-post-head">' +
        '<div class="ig-mini-ava" style="background:' + charGrad(c) + '">' + ava + '</div>' +
        '<div class="ig-post-user"><b>' + esc(hnd) + (ig.verified ? igVerifySVG() : '') + '</b><small>' + esc(ig.category || c.name || '') + '</small></div>' +
        '<span class="ig-more">···</span>' +
      '</div>' +
      media +
      '<div class="ig-actions">' + ic.heart + ic.bubble + ic.send + '<span class="ig-sp">' + ic.save + '</span></div>' +
      '<div class="ig-likes">♥ ' + esc(t('phone.likes', { n: post.likes })) + '</div>' +
      '<div class="insta-cap"><b>' + esc(hnd) + '</b> ' + esc(post.caption) + '</div>' +
      ((post.comments && post.comments.length) ? '<div class="ig-comments">' + post.comments.map(function (cm) {
        return '<div class="ig-comment"><b>' + esc(cm.user) + '</b> ' + esc(cm.text) + '</div>';
      }).join('') + '</div>' : '') +
      '<div class="ig-when">' + esc(post.when || '') + '</div>' +
      phoneStatusHTML(ph) +
      '<button class="btn primary block" id="igGen">' + esc(ph.busy ? t('phone.gen_busy') : t('phone.ig_gen')) + '</button>' +
    '</div>';
  }

  function renderPhone() {
    var ph = state.phone;
    if (!ph) return;
    var c = getChar(ph.charId);
    if (!c) { closePhone(); return; }
    var d = window.hollyPhoneData ? window.hollyPhoneData(c, lang(), displayUserName()) : { contacts: [], threads: [], posts: [], searches: [], notes: [], calls: [], today: '', yesterday: '', callLabels: {} };
    var g = (c.grad && c.grad.length === 2) ? c.grad : ACCENTS[0];
    var body = '';
    var app = ph.app;

    if (!app) {
      body = iosHomeHTML(c, g);
    } else if (app === 'gallery') {
      var photos = charPhotos(c);
      if (c.avatar) photos = photos.concat([c.avatar]);
      body = '<div class="phone-sub">' + esc(t('phone.gallery')) + '</div>' +
        '<div class="phone-app-gallery" id="phoneGallery">' +
        (photos.length
          ? photos.map(function (src) { return '<div class="pg" data-full="' + esc(src) + '"><img src="' + esc(src) + '" alt=""></div>'; }).join('')
          : '<div class="phone-sub" style="grid-column:1/-1">' + esc(t('phone.empty')) + '</div>') +
        '</div>' +
        phoneStatusHTML(ph) +
        '<div class="hint" style="margin:8px 0">' + esc(t('phone.gen_hint')) + '</div>' +
        '<button class="btn primary block" id="phoneGen">' + esc(ph.busy ? t('phone.gen_busy') : t('phone.gen_new')) + '</button>';
    } else if (app === 'whatsapp') {
      if (ph.thread != null && d.threads[ph.thread]) {
        var th = d.threads[ph.thread];
        body = '<div class="phone-sub">' + esc(th.contact.name) + ' · ' + esc(th.contact.relation) + '</div>' +
          '<div class="wa-thread">' + th.msgs.map(function (m) {
            return '<div class="bubble ' + (m.me ? 'me' : 'them') + '">' + esc(m.text) + '<span class="bt">' + esc(m.time) + '</span></div>';
          }).join('') + '</div>' +
          '<div class="hint">' + esc(t('phone.wa_hint')) + '</div>';
      } else {
        body = '<div class="phone-sub">' + esc(t('phone.whatsapp')) + '</div>' +
          d.threads.map(function (t, i) {
            return '<div class="wa-row" data-thread="' + i + '">' +
              '<div class="wa-ava" style="filter:hue-rotate(' + (t.contact.hue || 0) + 'deg)">' + esc(t.contact.emoji) + '</div>' +
              '<div class="wa-main"><div class="wa-name">' + esc(t.contact.name) + ' <span style="color:var(--dim);font-weight:400;font-size:10.5px">· ' + esc(t.contact.relation) + '</span></div>' +
              '<div class="wa-last">' + esc(t.last) + '</div></div>' +
              '<div class="wa-time">' + esc(t.time) + '</div></div>';
          }).join('');
      }
    } else if (app === 'gps') {
      var gps = d.gps || [];
      body = '<div class="phone-sub">' + esc(t('gps.sub')) + '</div>' +
        '<div class="gps-map" id="gpsMap">' + gps.map(function (g, i) {
          return '<div class="gps-pin' + (ph.gpsSel === i ? ' active' : '') + '" data-gps="' + i + '" style="left:' + g.x + '%;top:' + g.y + '%"><i>' + (i + 1) + '</i></div>';
        }).join('') + '</div>' +
        '<div class="hint">' + esc(t('gps.map_hint')) + '</div>' +
        '<div class="gps-list">' + gps.map(function (g, i) {
          return '<div class="gps-row' + (ph.gpsSel === i ? ' active' : '') + '" data-gps="' + i + '">' +
            '<div class="gps-num">' + (i + 1) + '</div>' +
            '<div class="gps-main"><div class="gps-place">' + esc(g.emoji) + ' ' + esc(g.place) + '</div>' +
            '<div class="gps-area">' + esc(g.area) + '</div>' +
            '<div class="gps-note">' + esc(g.note) + '</div>' +
            '<div class="gps-meta"><span class="gps-with">' + esc(t('gps.with')) + ': ' + esc(g.withName) + (g.withRel ? ' (' + esc(g.withRel) + ')' : '') + '</span>' +
            '<span class="gps-when">' + esc(g.when) + ' · ' + esc(g.time) + '</span></div></div></div>';
        }).join('') + '</div>';
    } else if (app === 'music') {
      var ours = charSongs(c.id);
      var favs = d.music || [];
      var pl = ph.playing;
      var track = null;
      if (pl && pl.kind === 'song' && ours[pl.idx]) track = ours[pl.idx];
      else if (pl && pl.kind === 'fav' && favs[pl.idx]) track = favs[pl.idx];
      if (track) {
        var tTitle = track.title, tSub = track.genre || '', tEmoji = track.emoji || '🎵', tHue = track.hue || 330, tDur = track.kind === 'song' ? '3:24' : (track.dur || '3:20');
        body = '<div class="music-player">' +
          '<div class="mp-cover" style="background:linear-gradient(135deg,hsl(' + tHue + ',65%,42%),hsl(' + ((tHue + 60) % 360) + ',65%,24%))">' + esc(tEmoji) + '</div>' +
          '<div class="mp-info"><b>' + esc(tTitle) + '</b><small>' + esc(t('music.by')) + ' ' + esc(track.artist || c.name) + ' · ' + esc(tSub) + '</small></div>' +
          '<button class="mp-toggle" id="mpToggle">' + (pl.playing ? '⏸' : '▶') + '</button>' +
          '<div class="mp-bar"><i class="' + (pl.playing ? 'on' : '') + '"></i></div>' +
          '<span class="mp-time">' + esc(t(pl.playing ? 'music.playing' : 'music.pause')) + ' · ' + esc(tDur) + '</span>' +
          '</div>' +
          (track.lyrics ? '<div class="mp-lyrics">' + esc(track.lyrics) + '</div>' :
            (track.hook ? '<div class="mp-lyrics">' + esc(track.hook) + '</div>' : ''));
      } else {
        body = '';
      }
      body += '<button class="btn primary block" id="songGen"' + (state.songBusy ? ' disabled' : '') + '>' +
        '🎼 ' + esc(t(state.songBusy ? 'music.creating' : 'music.create')) + '</button>' +
        '<div class="music-section">' + esc(t('music.ours')) + '</div>';
      if (!ours.length) {
        body += '<div class="music-empty">' + esc(t('music.empty')) + '</div>';
      } else {
        body += ours.map(function (s, i) {
          var act = ph.playing && ph.playing.kind === 'song' && ph.playing.idx === i;
          return '<div class="song-row' + (act ? ' active' : '') + '" data-song="' + i + '">' +
            '<div class="song-cover" style="background:linear-gradient(135deg,hsl(' + (s.hue || 330) + ',65%,42%),hsl(' + (((s.hue || 330) + 60) % 360) + ',65%,24%))">' + esc(s.emoji || '🎵') + '</div>' +
            '<div class="song-main"><div class="song-title">' + esc(s.title) + '</div><div class="song-meta">' + esc(s.genre || '') + ' · ' + esc(t('music.by')) + ' ' + esc(c.name) + '</div></div>' +
            '<span class="song-new">' + esc(t('music.new')) + '</span><span class="song-dur">3:24</span></div>' +
            (ph.songOpen === i ? '<div class="mp-lyrics">' + esc(s.lyrics || '') + '</div>' : '');
        }).join('');
      }
      body += '<div class="music-section">' + esc(t('music.favorites', { name: c.name })) + '</div>' +
        favs.map(function (f, i) {
          var fAct = ph.playing && ph.playing.kind === 'fav' && ph.playing.idx === i;
          return '<div class="song-row' + (fAct ? ' active' : '') + '" data-fav="' + i + '">' +
            '<div class="song-cover" style="background:linear-gradient(135deg,hsl(' + f.hue + ',65%,42%),hsl(' + ((f.hue + 60) % 360) + ',65%,24%))">' + esc(f.emoji) + '</div>' +
            '<div class="song-main"><div class="song-title">' + esc(f.title) + '</div><div class="song-meta">' + esc(f.artist) + ' · ' + esc(f.genre) + '</div></div>' +
            '<span class="song-dur">' + esc(f.dur) + '</span></div>';
        }).join('');
    } else if (app === 'google') {
      body = '<div class="phone-sub">' + esc(t('phone.google')) + '</div>' +
        '<div class="gsearch"><input id="gqIn" placeholder="' + esc(t('phone.search')) + '…" value="' + esc(ph.q || '') + '"><button class="btn primary" id="gqGo" style="padding:8px 12px;min-height:0;font-size:12px">' + esc(t('phone.search')) + '</button></div>';
      if (ph.results) {
        body += '<div class="phone-sub">' + esc(t('phone.results_for', { q: ph.results.q })) + '</div>' +
          ph.results.results.map(function (r) {
            return '<div class="gres"><a href="#" onclick="return false">' + esc(r.title) + '</a><div class="gu">' + esc(r.url) + '</div><div class="gs">' + esc(r.snippet) + '</div></div>';
          }).join('') +
          '<button class="btn ghost" id="gqReset" style="margin-top:8px">' + esc(t('phone.recent')) + '</button>';
      } else {
        body += '<div class="phone-sub">' + esc(t('phone.recent')) + '</div>' +
          d.searches.map(function (s) {
            return '<div class="gq" data-q="' + esc(s.q) + '"><span class="h">🕘</span> ' + esc(s.q) + '</div>';
          }).join('');
      }
    } else if (app === 'instagram') {
      if (ph.post != null && d.posts[ph.post]) {
        body = igPostHTML(c, d, d.posts[ph.post], ph);
      } else {
        body = igProfileHTML(c, d);
      }
    } else if (app === 'youtube') {
      var yts = d.youtube || [];
      if (ph.yt != null && yts[ph.yt]) {
        var yv = yts[ph.yt];
        var ycs = (d.ytComments || []).map(function (cm, ci) {
          return '<div class="yt-comment"><span class="yt-dot" style="background:hsl(' + ((ci * 83 + 20) % 360) + ',55%,38%)"></span><span>' + esc(cm) + '</span></div>';
        }).join('');
        body = '<div class="yt-poster" style="background:' + charGrad(c) + '">' +
          (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="" onerror="this.style.display=\'none\'">' : '<span class="moment-emoji">' + esc(c.emoji || '▶') + '</span>') +
          '<span class="yt-play">▶</span><em class="yt-dur">' + esc(yv.dur) + '</em></div>' +
          '<div class="yt-detail-title">' + esc(yv.title) + '</div>' +
          '<div class="phone-sub">' + esc(yv.channel) + ' · ' + esc(yv.views) + ' · ' + esc(yv.when) + '</div>' +
          '<div class="yt-desc">' + esc(yv.desc) + '</div>' +
          '<div class="yt-desc"><b>' + esc(t('phone.yt_watch')) + '</b> — ' + esc(yv.title) + ' · ' + esc(yv.dur) + '</div>' +
          '<div class="phone-sub" style="margin-top:10px">' + esc(t('phone.yt_comments')) + '</div>' +
          '<div class="yt-comments">' + ycs + '</div>';
      } else {
        body = '<div class="phone-sub">' + esc(t('phone.youtube')) + '</div>' +
          '<div class="yt-list">' + yts.map(function (v, i) {
            var hue = (i * 57 + 310) % 360;
            return '<div class="yt-row" data-yt="' + i + '">' +
              '<div class="yt-thumb" style="background:linear-gradient(135deg,hsl(' + hue + ',58%,30%),hsl(' + ((hue + 55) % 360) + ',62%,16%))"><span>▶</span><em>' + esc(v.dur) + '</em></div>' +
              '<div class="yt-main"><div class="yt-title">' + esc(v.title) + '</div>' +
              '<div class="yt-meta">' + esc(v.channel) + '</div>' +
              '<div class="yt-meta">' + esc(v.views) + ' · ' + esc(v.when) + '</div></div></div>';
          }).join('') + '</div>';
      }
    } else if (app === 'chrome') {
      var chs = d.chrome || [];
      if (ph.ch != null && chs[ph.ch]) {
        var cp = chs[ph.ch];
        body = '<div class="ch-bar"><span>🔒</span><span class="ch-url">' + esc(cp.url) + '</span></div>' +
          '<div class="ch-page"><div class="ch-fav" style="width:44px;height:44px;font-size:18px;background:hsl(' + cp.hue + ',60%,32%)">' + esc(cp.initial) + '</div>' +
          '<div><div class="ch-page-title">' + esc(cp.title) + '</div>' +
          '<div class="ch-meta">' + esc(cp.domain) + ' · ' + esc(cp.when) + '</div></div></div>' +
          '<div class="ch-snippet">' + esc(cp.snippet) + '</div>' +
          '<div class="ch-snippet" style="color:var(--muted)">' + esc(t('phone.ch_hint', { name: c.name })) + '</div>' +
          '<button class="btn primary block" id="chOpen">🌐 ' + esc(t('phone.ch_open')) + '</button>';
      } else {
        body = '<div class="phone-sub">' + esc(t('phone.chrome')) + '</div>' +
          '<div class="ch-list">' + chs.map(function (p, i) {
            return '<div class="ch-row" data-ch="' + i + '">' +
              '<div class="ch-fav" style="background:hsl(' + p.hue + ',60%,32%)">' + esc(p.initial) + '</div>' +
              '<div class="ch-main"><div class="ch-title">' + esc(p.title) + '</div>' +
              '<div class="ch-meta">' + esc(p.domain) + ' · ' + esc(p.when) + '</div></div></div>';
          }).join('') + '</div>';
      }
    } else if (app === 'notes') {
      body = '<div class="phone-sub">' + esc(t('phone.notes')) + '</div>' +
        d.notes.map(function (n) {
          return '<div class="note-card"><h4>' + esc(n.title) + '</h4><p>' + esc(n.body) + '</p></div>';
        }).join('');
    } else if (app === 'calls') {
      body = '<div class="phone-sub">' + esc(t('phone.calls')) + '</div>' +
        d.calls.map(function (cl) {
          var ico = cl.type === 'miss' ? '↘' : (cl.type === 'in' ? '↙' : '↗');
          var col = cl.type === 'miss' ? '#ff7b8a' : '#7be3a1';
          return '<div class="wa-row" style="cursor:default">' +
            '<div class="wa-ava" style="background:#241833">' + esc(cl.name.charAt(0)) + '</div>' +
            '<div class="wa-main"><div class="wa-name">' + esc(cl.name) + '</div>' +
            '<div class="wa-last"><span style="color:' + col + '">' + ico + '</span> ' + esc(d.callLabels[cl.type] || '') +
            (cl.type !== 'miss' ? ' · ' + esc(t('phone.call_dur', { s: cl.dur })) : '') + '</div></div>' +
            '<div class="wa-time">' + esc(cl.when) + ' ' + esc(cl.time) + '</div></div>';
        }).join('');
    }

    var title = app ? t('phone.' + app) : t('phone.title', { name: c.name });
    var closeBtn = '<button class="phone-close' + (!app ? ' home-x' : '') + '" id="phoneClose" aria-label="Fechar"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    var wallpaper = !app
      ? 'background:radial-gradient(480px 420px at 84% 4%,' + g[0] + ' 0%,rgba(0,0,0,0) 64%),radial-gradient(520px 460px at 6% 98%,' + g[1] + ' 0%,rgba(0,0,0,0) 62%),radial-gradient(360px 300px at 18% 16%,rgba(255,255,255,.16),rgba(0,0,0,0) 68%),linear-gradient(165deg,#1a1028 0%,#0c0715 52%,#1d0f2a 100%)'
      : 'background:linear-gradient(160deg,' + g[0] + ' 0%,#100a1a 55%,' + g[1] + ' 140%)';
    $('#modalRoot').innerHTML =
      '<div class="modal-back" id="phoneBackdrop"><div class="modal tall phone-modal">' +
      '<div class="phone iphone17">' +
      '<div class="phone-screen' + (!app ? ' ios-home-screen' : '') + '" style="' + wallpaper + '">' +
      '<div class="phone-status"><span>' + fmtTime(Date.now()) + '</span><span class="ps-island"></span><span class="ps-right">' + phoneStatusIcons() + '</span></div>' +
      (!app ? closeBtn : '<div class="phone-title"><button class="pback" id="pbackBtn">‹ ' + esc(t('phone.back')) + '</button>' +
        '<span class="pname">' + esc(title) + '</span>' + closeBtn + '</div>') +
      '<div id="phoneBody"' + (!app ? ' class="ios-body"' : '') + '>' + body + '</div>' +
      '<div class="phone-homebar"></div>' +
      '</div></div></div></div>';

    $('#phoneClose').onclick = closePhone;
    $('#phoneBackdrop').addEventListener('mousedown', function (e) { if (e.target === this) closePhone(); });
    var pb = $('#pbackBtn');
    if (pb) pb.onclick = function () { phoneBack(ph); };
    var cancel = $('#phoneCancel');
    if (cancel) cancel.onclick = function () { if (ph.token) ph.token.cancelled = true; };

    if (!app) {
      $$('#phoneApps .app-ico').forEach(function (b) {
        b.onclick = function () {
          ph.app = b.getAttribute('data-app');
          ph.thread = null; ph.post = null; ph.postImage = null; ph.yt = null; ph.ch = null; ph.results = null; ph.status = '';
          renderPhone();
        };
      });
    } else if (app === 'gallery') {
      $('#phoneGallery').addEventListener('click', function (e) {
        var pg = e.target.closest('.pg');
        if (pg) { var src = pg.getAttribute('data-full'); if (src) showLightbox(src); }
      });
      $('#phoneGen').onclick = function () {
        var poses = window.HOLLY_POSES || [];
        var prompt = (c.rating === 'adult')
          ? explicitPrompt(c, (function () { var pose = poses[Math.floor(Math.random() * poses.length)]; return pose ? pose.prompt : 'nude selfie looking at the camera, full body'; })())
          : safePrompt(c, 'smiling portrait, casual outfit, phone selfie');
        phoneGen(c, prompt, false);
      };
    } else if (app === 'gps') {
      $$('[data-gps]').forEach(function (el) {
        el.onclick = function () {
          var idx = parseInt(el.getAttribute('data-gps'), 10) || 0;
          ph.gpsSel = ph.gpsSel === idx ? null : idx;
          renderPhone();
        };
      });
    } else if (app === 'music') {
      $$('[data-song]').forEach(function (el) {
        el.onclick = function () {
          var idx = parseInt(el.getAttribute('data-song'), 10) || 0;
          if (ph.playing && ph.playing.kind === 'song' && ph.playing.idx === idx) {
            ph.playing.playing = !ph.playing.playing;
          } else {
            ph.playing = { kind: 'song', idx: idx, playing: true };
          }
          ph.songOpen = idx;
          renderPhone();
        };
      });
      $$('[data-fav]').forEach(function (el) {
        el.onclick = function () {
          var idx = parseInt(el.getAttribute('data-fav'), 10) || 0;
          if (ph.playing && ph.playing.kind === 'fav' && ph.playing.idx === idx) {
            ph.playing.playing = !ph.playing.playing;
          } else {
            ph.playing = { kind: 'fav', idx: idx, playing: true };
          }
          ph.songOpen = null;
          renderPhone();
        };
      });
      var mpT = $('#mpToggle');
      if (mpT) mpT.onclick = function () { if (ph.playing) { ph.playing.playing = !ph.playing.playing; renderPhone(); } };
      var sGen = $('#songGen');
      if (sGen) sGen.onclick = function () { composeSong(c); };
    } else if (app === 'whatsapp') {
      $$('.wa-row[data-thread]').forEach(function (row) {
        row.onclick = function () { ph.thread = parseInt(row.getAttribute('data-thread'), 10) || 0; renderPhone(); };
      });
    } else if (app === 'google') {
      var doSearch = function () {
        var q = ($('#gqIn') && $('#gqIn').value || '').trim();
        if (!q) { toast(t('phone.no_queries')); return; }
        ph.q = q;
        ph.results = googleFor(d, q);
        renderPhone();
      };
      $('#gqGo').onclick = doSearch;
      $('#gqIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
      $$('.gq').forEach(function (row) {
        row.onclick = function () { ph.q = row.getAttribute('data-q') || ''; ph.results = googleFor(d, ph.q); renderPhone(); };
      });
      var reset = $('#gqReset');
      if (reset) reset.onclick = function () { ph.results = null; renderPhone(); };
    } else if (app === 'instagram') {
      $$('.ip').forEach(function (el) {
        el.onclick = function () { ph.post = parseInt(el.getAttribute('data-post'), 10) || 0; ph.postImage = null; ph.status = ''; renderPhone(); };
      });
      var igGen = $('#igGen');
      if (igGen) igGen.onclick = function () {
        var post = d.posts[ph.post];
        if (!post) return;
        phoneGen(c, (c.rating === 'adult') ? explicitPrompt(c, 'nude selfie looking at the camera, ' + post.caption) : safePrompt(c, 'candid portrait, casual outfit, ' + post.caption), true);
      };
    } else if (app === 'youtube') {
      $$('.yt-row').forEach(function (row) {
        row.onclick = function () { ph.yt = parseInt(row.getAttribute('data-yt'), 10) || 0; renderPhone(); };
      });
    } else if (app === 'chrome') {
      $$('.ch-row').forEach(function (row) {
        row.onclick = function () { ph.ch = parseInt(row.getAttribute('data-ch'), 10) || 0; renderPhone(); };
      });
      var chOpen = $('#chOpen');
      if (chOpen) chOpen.onclick = function () {
        var cp = (d.chrome || [])[ph.ch];
        if (!cp) return;
        if (window.HollyNative && typeof window.HollyNative.openUrl === 'function') window.HollyNative.openUrl(cp.url);
        else toast(cp.url);
      };
    }
  }

  // ---------- avatar picker (create screen) ----------
  function updateAvatarPreview(src) {
    var box = $('#cAvatarPrev');
    if (!box) return;
    src = (src != null ? src : state.createAvatar) || '';
    if (src) {
      box.innerHTML = '<img src="' + esc(src) + '" alt="" onerror="this.parentNode.innerHTML=\'<span>' + esc(t('create.no_photo')) + '</span>\'">';
    } else {
      box.innerHTML = '<span>' + esc(t('create.no_photo')) + '</span>';
    }
  }
  function openGalleryPicker() {
    var imgs = (state.gallery || []).map(function (g) { return g.dataUrl; }).filter(Boolean);
    if (!imgs.length) { toast(t('create.pick_none')); return; }
    openModal(
      '<h3>' + esc(t('create.pick_title')) + '</h3>' +
      '<p>' + esc(t('create.avatar_hint')) + '</p>' +
      '<div class="phone-app-gallery" id="pickGrid">' + imgs.map(function (src, i) {
        return '<div class="pg" data-idx="' + i + '"><img src="' + src + '" alt=""></div>';
      }).join('') + '</div>' +
      '<div class="modal-actions"><button class="btn outline" id="pickCancel">' + esc(t('confirm.cancel')) + '</button></div>'
    );
    $('#pickCancel').onclick = closeModal;
    $$('#pickGrid .pg').forEach(function (el) {
      el.onclick = async function () {
        var idx = parseInt(el.getAttribute('data-idx'), 10) || 0;
        var picked = imgs[idx];
        if (createRating() === 'casual' && await imageLooksNudeDataUrl(picked)) {
          toast(t('create.casual_photo_blocked'));
          return;
        }
        state.createAvatar = picked;
        var urlIn = $('#cAvatar'); if (urlIn) urlIn.value = '';
        updateAvatarPreview(state.createAvatar);
        closeModal();
      };
    });
  }
  function readImageFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var maxW = 640, maxH = 854;
            var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            var sc = Math.min(1, maxW / w, maxH / h);
            var cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(w * sc));
            cv.height = Math.max(1, Math.round(h * sc));
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            var outUrl = cv.toDataURL('image/jpeg', 0.82);
            if (createRating() === 'casual') {
              try {
                var pts = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
                if (looksNudePixels(pts, cv.width, cv.height)) { toast(t('create.casual_photo_blocked')); return; }
              } catch (e2) {}
            }
            state.createAvatar = outUrl;
          } catch (e) { state.createAvatar = raw; }
          updateAvatarPreview(state.createAvatar);
        };
        img.onerror = function () { state.createAvatar = raw; updateAvatarPreview(state.createAvatar); };
        img.src = raw;
      } catch (e) { state.createAvatar = raw; updateAvatarPreview(state.createAvatar); }
    };
    reader.readAsDataURL(file);
  }

  // ---------- events ----------
  function bindEvents() {
    // age gate
    $('#ageEnter').onclick = function () {
      S.ageOk = true;
      saveSettings();
      if (!S.onboarded) showWelcome(); else enterApp();
    };
    // welcome / first login
    $$('.welcome-tab').forEach(function (b) {
      b.onclick = function () { setWelcomeTab(b.getAttribute('data-wtab')); };
    });
    if ($('#wGo')) $('#wGo').onclick = function () {
      if (window.HollyAccount && window.HollyAccount.welcomeSubmit) { window.HollyAccount.welcomeSubmit(); return; }
      if (state.welcomeTab === 'login') {
        var em = String(($('#wLEmail') && $('#wLEmail').value) || '').trim().toLowerCase();
        var pw = String(($('#wLPass') && $('#wLPass').value) || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { welcomeFail(t('welcome.err_email')); return; }
        if (!S.accounts[em]) { welcomeFail(t('welcome.err_notfound')); return; }
        if (S.accounts[em] !== hashStr(em + ':' + pw)) { welcomeFail(t('welcome.err_wrong')); return; }
        var nm0 = String(S.userName || '').trim() || em.split('@')[0];
        finishOnboarding(em, nm0);
        return;
      }
      var name = String(($('#wName') && $('#wName').value) || '').trim();
      var email = String(($('#wEmail') && $('#wEmail').value) || '').trim().toLowerCase();
      var pass = String(($('#wPass') && $('#wPass').value) || '');
      if (!name) { welcomeFail(t('welcome.err_name')); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { welcomeFail(t('welcome.err_email')); return; }
      if (pass.length < 4) { welcomeFail(t('welcome.err_pass')); return; }
      if (S.accounts[email]) { welcomeFail(t('welcome.err_exists')); return; }
      S.accounts[email] = hashStr(email + ':' + pass);
      finishOnboarding(email, name);
    };
    if ($('#wSkip')) $('#wSkip').onclick = function () {
      var nm = String(($('#wName') && $('#wName').value) || '').trim();
      finishOnboarding('', nm);
      toast(t('welcome.guest_ready'));
    };
    // personas
    if ($('#personaCreate')) $('#personaCreate').onclick = function () { openPersonaEditor(null); };
    if ($('#personaBack')) $('#personaBack').onclick = function () { showScreen('me'); };
    if ($('#pSave')) $('#pSave').onclick = savePersona;
    if ($('#pPickPhoto')) $('#pPickPhoto').onclick = function () { var f = $('#pPhotoFile'); if (f) f.click(); };
    if ($('#pRemovePhoto')) $('#pRemovePhoto').onclick = function () { state.personaPhoto = ''; updatePersonaPhotoPreview(); };
    if ($('#pPhotoFile')) $('#pPhotoFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) readSquarePhoto(f, 320, function (src) { state.personaPhoto = src; updatePersonaPhotoPreview(); });
      e.target.value = '';
    });
    if ($('#pName')) $('#pName').addEventListener('input', function () { if (!state.personaPhoto) updatePersonaPhotoPreview(); });
    if ($('#personaList')) $('#personaList').addEventListener('click', function (e) {
      var def = e.target.closest('[data-defpersona]');
      if (def) {
        e.stopPropagation();
        var did = def.getAttribute('data-defpersona');
        setDefaultPersona(S.activePersonaId === did ? '' : did);
        return;
      }
      var del = e.target.closest('[data-delpersona]');
      if (del) {
        e.stopPropagation();
        var id = del.getAttribute('data-delpersona');
        var p = personaById(id);
        confirmModal(t('persona.delete_title'), t('persona.delete_text', { name: p ? p.name : '' }), t('confirm.delete'), true, function () { deletePersonaById(id); });
        return;
      }
      var row = e.target.closest('[data-editpersona]');
      if (row) openPersonaEditor(row.getAttribute('data-editpersona'));
    });
    $('#ageLeave').onclick = function () {
      $('#leaving').classList.remove('hidden');
      setTimeout(function () {
        if (window.HollyNative && window.HollyNative.finishApp) { try { window.HollyNative.finishApp(); } catch (e) {} }
      }, 1800);
    };
    $$('.lang-btn').forEach(function (b) {
      b.onclick = function () { changeLang(b.getAttribute('data-setlang')); };
    });

    // bottom nav
    $$('.nav-btn').forEach(function (b) {
      b.onclick = function () {
        var tab = b.getAttribute('data-tab');
        if (tab !== state.screen) showTabLoader();
        showScreen(tab);
      };
    });

    // home
    $('#homeCreate').onclick = function () { openCreateModeChooser('home'); };
    $('#search').addEventListener('input', function (e) { state.search = e.target.value || ''; renderHome(); });
    $('#chips').addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      state.filterTag = chip.getAttribute('data-tag') || 'all';
      renderChips();
      renderHome();
    });
    $('#homeGrid').addEventListener('click', function (e) {
      var card = e.target.closest('.card');
      if (card) openChat(card.getAttribute('data-char'));
    });

    // moments feed
    var mf = $('#momentsFeed');
    if (mf) mf.addEventListener('click', function (e) {
      var like = e.target.closest('[data-mlike]');
      if (like) {
        e.stopPropagation();
        var key = like.getAttribute('data-mlike');
        if (likes[key]) delete likes[key]; else likes[key] = 1;
        saveLikes();
        renderMoments();
        return;
      }
      var target = e.target.closest('[data-mopen]') || e.target.closest('[data-mchar]');
      if (target) {
        var id = target.getAttribute('data-mopen') || target.getAttribute('data-mchar');
        if (id) openChat(id);
      }
    });

    // chats list
    $('#chatsList').addEventListener('click', function (e) {
      var del = e.target.closest('[data-delchat]');
      if (del) {
        e.stopPropagation();
        var id = del.getAttribute('data-delchat');
        var c = getChar(id);
        confirmModal(t('chat.delete.title'), t('chat.delete.text', { name: c ? c.name : '?' }), t('confirm.delete'), true, function () {
          delete sessions[id];
          saveChats();
          renderChatsList();
          toast(t('toast.chat_deleted'));
        });
        return;
      }
      var row = e.target.closest('[data-open]');
      if (row) openChat(row.getAttribute('data-open'));
    });

    // chat screen
    $('#chatBack').onclick = function () { showScreen('chats'); };
    $('#chatMenu').onclick = function () {
      var c = getChar(state.activeId);
      if (!c) return;
      openChatMenu(c);
    };
    $('#sendBtn').onclick = sendMessage;
    if ($('#chatContinue')) $('#chatContinue').onclick = continueReply;
    if ($('#chatPhoto')) $('#chatPhoto').onclick = function () {
      var fi = $('#chatPhotoFile');
      if (fi) fi.click();
    };
    if ($('#chatPhotoFile')) $('#chatPhotoFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) readChatPhoto(f);
      e.target.value = '';
    });
    if ($('#photoClear')) $('#photoClear').onclick = function () { clearPendingPhoto(); };
    if ($('#setVoiceNatural')) $('#setVoiceNatural').addEventListener('change', function (e) {
      S.voiceNatural = !!e.target.checked;
      saveSettings();
      fillSettingsUI();
    });
    $('#msgInput').addEventListener('input', function (e) { autoGrow(e.target); });
    $('#msgInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    $('#chatImagine').onclick = function () {
      var c = getChar(state.activeId);
      if (c) openToolsSheet(c);
    };
    var qc = $('#quickChips');
    if (qc) qc.addEventListener('click', function (e) {
      var b = e.target.closest('.qchip');
      if (!b || state.replying) return;
      var inp = $('#msgInput');
      if (!inp) return;
      inp.value = b.getAttribute('data-quick') || '';
      autoGrow(inp);
      sendMessage();
    });
    $('#chatAvatar').onclick = function () {
      var c = getChar(state.activeId);
      if (c) openProfile(c.id);
    };
    $('#chatId').addEventListener('click', function (e) {
      if (e.target.closest('#chatAvatar')) return;
      var c = getChar(state.activeId);
      if (c) openProfile(c.id);
    });
    $('#messages').addEventListener('click', function (e) {
      var sp = e.target.closest('[data-speak]');
      if (sp) {
        var cNow = getChar(state.activeId);
        if (cNow) speakMessage(cNow, sp.getAttribute('data-speak'));
        return;
      }
      var rg = e.target.closest('[data-regen]');
      if (rg) { regenerateLast(); return; }
      var img = e.target.closest('.msg-img');
      if (img) {
        var src = img.getAttribute('data-full') || img.getAttribute('src');
        if (src && src.indexOf('data:image') === 0) showLightbox(src);
      }
    });

    // create screen
    $('#createBack').onclick = function () { showScreen(state.createFrom || 'home'); };
    if ($('#cModeSeg')) $('#cModeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('[data-create-mode]');
      if (!b) return;
      if (state.editCharId) return;
      state.createMode = b.getAttribute('data-create-mode') === 'adult' ? 'adult' : 'casual';
      applyCreateModeUI(false);
    });
    if ($('#imagineCreate')) $('#imagineCreate').onclick = function () { openCreateModeChooser('me'); };
    if ($('#openSettings')) $('#openSettings').onclick = function () { showScreen('settings'); };
    if ($('#settingsBack')) $('#settingsBack').onclick = function () { showScreen('me'); };
    $('#cTagLib').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-tagchip]');
      if (chip) toggleTagChip(chip.getAttribute('data-tagchip'));
    });
    $('#cTags').addEventListener('input', function () { renderTagLib(); });
    $('#cAccents').addEventListener('click', function (e) {
      var b = e.target.closest('.acc');
      if (!b) return;
      state.pickingAccent = parseInt(b.getAttribute('data-acc'), 10) || 0;
      renderAccents();
    });
    $('#createSave').onclick = createCharacter;
    $('#cPickGallery').onclick = openGalleryPicker;
    $('#cPickDevice').onclick = function () { var f = $('#cFile'); if (f) f.click(); };
    $('#cFile').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (file) readImageFile(file);
      e.target.value = '';
    });
    $('#cAvatar').addEventListener('input', function (e) {
      state.createAvatar = '';
      updateAvatarPreview((e.target.value || '').trim());
    });

    // imagine
    $('#imgGo').onclick = imagineNow;
    if ($('#imgBgPill')) $('#imgBgPill').onclick = function () {
      if (state.imgJob) state.imgJob.bg = false;
      if (state.screen !== 'imagine') showScreen('imagine');
      else syncImgBusyUi();
    };
    $('#imgChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var ta = $('#imgPrompt');
      ta.value = chip.getAttribute('data-prompt') || '';
      ta.focus();
    });
    $('#imgSize').addEventListener('change', function (e) { S.imgSize = e.target.value; saveSettings(); });
    $('#imgModel').addEventListener('change', function (e) {
      if (S.imgProvider === 'horde') { S.hordeImgModel = e.target.value; saveSettings(); fillSettingsUI(); }
      else { S.imgModel = e.target.value; saveSettings(); }
    });
    $('#imgResult').addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'IMG') showLightbox(e.target.getAttribute('data-full') || e.target.src);
    });
    $('#imgGallery').addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'IMG') showLightbox(e.target.getAttribute('data-full') || e.target.src);
    });

    // me/settings
    $('#setUserName').addEventListener('input', function (e) { S.userName = e.target.value; saveSettings(); renderAccountUI(); });
    $('#setLang').addEventListener('change', function (e) { changeLang(e.target.value); });
    $$('#langSeg [data-seglang]').forEach(function (b) {
      b.onclick = function () { changeLang(b.getAttribute('data-seglang')); };
    });
    if ($('#accountActionBtn')) $('#accountActionBtn').onclick = openAccountModal;
    if ($('#userPhotoBtn')) $('#userPhotoBtn').onclick = openPhotoModal;
    if ($('#userPhotoFile')) $('#userPhotoFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) readUserPhotoFile(f);
      e.target.value = '';
    });
    if ($('#otaCheckBtn')) $('#otaCheckBtn').onclick = function () { otaCheck(true); };
    $('#setTextProvider').addEventListener('change', function (e) { S.textProvider = e.target.value; saveSettings(); syncProviderFields(); });
    $('#setPollModel').addEventListener('input', function (e) { S.pollModel = e.target.value.trim(); saveSettings(); });
    $('#setHordeTextModel').addEventListener('input', function (e) { S.hordeTextModel = e.target.value.trim(); saveSettings(); });
    function bindHordeKey(sel) {
      var el = $(sel);
      if (!el) return;
      el.addEventListener('input', function (e) {
        S.hordeApiKey = e.target.value.trim();
        saveSettings();
        ['#setHordeImgKey', '#setHordeTextKey'].forEach(function (s) {
          var o = $(s);
          if (o && o !== e.target) o.value = e.target.value;
        });
      });
    }
    bindHordeKey('#setHordeImgKey');
    bindHordeKey('#setHordeTextKey');
    $('#setCustomBase').addEventListener('input', function (e) { S.customBase = e.target.value.trim(); saveSettings(); });
    $('#setCustomKey').addEventListener('input', function (e) { S.customKey = e.target.value.trim(); saveSettings(); });
    $('#setCustomModel').addEventListener('input', function (e) { S.customModel = e.target.value.trim(); saveSettings(); });
    $('#setImgProvider').addEventListener('change', function (e) {
      S.imgProvider = e.target.value;
      saveSettings();
      syncProviderFields();
      populateImgModels();
    });
    $('#setHordeImgModel').addEventListener('change', function (e) {
      S.hordeImgModel = e.target.value;
      saveSettings();
      populateImgModels();
    });
    $('#myChars').addEventListener('click', function (e) {
      var ed = e.target.closest('[data-editchar]');
      if (ed) {
        e.stopPropagation();
        openEditChar(ed.getAttribute('data-editchar'), 'me');
        return;
      }
      var del = e.target.closest('[data-delchar]');
      if (del) {
        e.stopPropagation();
        var id = del.getAttribute('data-delchar');
        var c = getChar(id);
        confirmModal(t('chat.delete.title').replace('?', '') + ': ' + (c ? c.name : '?'), t('me.mychars') + ': ' + (c ? c.name : ''), t('confirm.delete'), true, function () {
          customChars = customChars.filter(function (x) { return x.id !== id; });
          saveCustomChars();
          delete sessions[id];
          saveChats();
          refreshChars();
          renderMyChars();
          renderHome();
          renderChatsList();
          renderChips();
          toast(t('toast.char_deleted'));
        });
        return;
      }
      var row = e.target.closest('[data-open]');
      if (row) openChat(row.getAttribute('data-open'));
    });
    $('#clearChats').onclick = function () {
      confirmModal(t('confirm.clear_all') + '?', t('chat.clear.text', { name: t('me.mychars') }), t('confirm.clear_all'), true, function () {
        sessions = {};
        saveChats();
        renderChatsList();
        toast(t('toast.chats_cleared'));
      });
    };
    $('#resetAll').onclick = function () {
      confirmModal(t('me.reset') + '?', t('me.about'), t('confirm.reset'), true, function () {
        try {
          localStorage.removeItem(LS_SETTINGS);
          localStorage.removeItem(LS_CHATS);
          localStorage.removeItem(LS_SESSIONS);
          localStorage.removeItem(LS_LIKES);
          localStorage.removeItem(LS_CUSTOM);
        } catch (e) {}
        location.reload();
      });
    };
    $('#leaveApp').onclick = function () {
      if (window.HollyNative && window.HollyNative.finishApp) { try { window.HollyNative.finishApp(); } catch (e) {} }
    };

    // lightbox
    $('#lightboxClose').onclick = hideLightbox;
    $('#lightbox').addEventListener('click', function (e) { if (e.target.id === 'lightbox') hideLightbox(); });

    // v5.4.10: sem menu de contexto/seleção nativa fora dos campos de texto
    document.addEventListener('contextmenu', function (e) {
      var tgt = e.target;
      if (tgt && tgt.closest && tgt.closest('input,textarea')) return;
      e.preventDefault();
    });
  }

  // ---------- cloud account/sync bridge ----------
  function saveLikes() {
    writeJSON(LS_LIKES, likes);
    if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('likes'); } catch (e) {} }
  }
  function saveSongs() {
    if (!writeJSON(LS_SONGS, songs)) toast(t('toast.settings_error'));
    if (window.HollySync && window.HollySync.onLocalChange) { try { window.HollySync.onLocalChange('songs'); } catch (e) {} }
  }
  function afterCloudApply() {
    refreshChars();
    renderHome();
    renderChatsList();
    renderMyChars();
    renderPersonas();
    renderMoments();
    fillSettingsUI();
    if (state.screen === 'chat') { renderChatHeader(); renderMessages(); }
  }
  window.HollyApp = {
    http: http,
    parseJSON: parseJSON,
    t: t,
    lang: lang,
    esc: esc,
    $: $,
    $$: $$,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmModal: confirmModal,
    getSettings: function () { return S; },
    getSessions: function () { return sessions; },
    getCustomChars: function () { return customChars; },
    openCreateModeChooser: openCreateModeChooser,
    openCreate: openCreate,
    openEditChar: openEditChar,
    createCharacter: createCharacter,
    createRating: createRating,
    tagLibrary: tagLibrary,
    findExplicitWord: findExplicitWord,
    casualFieldIssue: casualFieldIssue,
    looksNudePixels: looksNudePixels,
    skinRatioFromPixels: skinRatioFromPixels,
    imageLooksNudeDataUrl: imageLooksNudeDataUrl,
    safePrompt: safePrompt,
    charPrompt: charPrompt,
    safeImgModel: safeImgModel,
    buildSystemPrompt: buildSystemPrompt,
    generateImage: generateImage,
    getLikes: function () { return likes; },
    getSongs: function () { return songs; },
    saveSettings: saveSettings,
    saveChats: saveChats,
    saveCustomChars: saveCustomChars,
    saveLikes: saveLikes,
    saveSongs: saveSongs,
    refreshChars: refreshChars,
    renderAccountUI: renderAccountUI,
    afterCloudApply: afterCloudApply,
    finishOnboarding: finishOnboarding,
    enterApp: enterApp,
    showWelcome: showWelcome,
    renderHome: renderHome,
    renderChatsList: renderChatsList,
    renderMyChars: renderMyChars,
    renderPersonas: renderPersonas,
    renderMoments: renderMoments
  };

  // ---------- back button hook ----------
  window.hollyBack = function () {
    if ($('#hsSheet')) { closeSelectSheet(); return; }
    if (ota.popupOpen) { otaLater(); return; }
    if ($('#modalRoot').innerHTML) { state.phone = null; closeModal(); return; }
    if (!$('#lightbox').classList.contains('hidden')) { hideLightbox(); return; }
    if (state.screen === 'settings') { showScreen('me'); return; }
    if (state.screen === 'persona') { showScreen('me'); return; }
    if (state.screen === 'chat' || state.screen === 'create') {
      showScreen(state.screen === 'chat' ? 'chats' : (state.createFrom || 'home'));
      return;
    }
    if (state.screen !== 'home') { showScreen('home'); return; }
    if (window.HollyNative && window.HollyNative.finishApp) {
      try { window.HollyNative.finishApp(); } catch (e) {}
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
