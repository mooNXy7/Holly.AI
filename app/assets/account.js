// Holly.Ai — conta na nuvem (Supabase Auth + perfil + recuperacao + deep link).
// Sessao fica em chave propria (holly_auth_v1), fora do settings sincronizado.
(function () {
  'use strict';

  var CFG = window.HOLLY_ACCOUNT_CONFIG || {};
  var AUTH_KEY = 'holly_auth_v1';
  var session = null;
  var refreshPromise = null;
  var expiredNotified = false;
  var lastStatus = null;
  var authBusy = false;

  function A() { return window.HollyApp; }
  function t(k, v) { return A() ? A().t(k, v) : k; }
  function esc(s) { return A() ? A().esc(s) : String(s == null ? '' : s); }
  function $(sel) { return A() ? A().$(sel) : null; }
  function $$(sel) { return A() ? A().$$(sel) : []; }
  function toast(m) { if (A()) A().toast(m); }
  function openModal(h) { if (A()) A().openModal(h); }
  function closeModal() { if (A()) A().closeModal(); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || '')); }
  function minPass() { return (CFG && CFG.passwordMinLength) || 6; }
  function parse(resp) { try { return JSON.parse(resp.text || ''); } catch (e) { return null; } }
  function keyErr(k) { var e = new Error(k); e.i18nKey = k; return e; }
  function nowSec() { return Math.floor(Date.now() / 1000); }

  // ---------- session persistence ----------
  function loadAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.access_token || !s.refresh_token) return null;
      return s;
    } catch (e) { return null; }
  }
  function persist() {
    try {
      if (session) localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      else localStorage.removeItem(AUTH_KEY);
    } catch (e) {}
  }
  function clearSessionLocal(silent) {
    session = null;
    refreshPromise = null;
    persist();
    if (window.HollySync) { try { window.HollySync.onLogout(); } catch (e) {} }
    if (!silent) renderAccountUI();
  }
  function hasSession() { return !!(session && session.access_token && session.user && session.user.id); }
  function userId() { return (session && session.user && session.user.id) || ''; }
  function getSession() { return session; }

  function adoptSession(data) {
    if (!data) throw keyErr('acc.err_generic');
    var tokens = data.session && data.session.access_token ? data.session : data;
    if (!tokens.access_token || !tokens.refresh_token) throw keyErr('acc.err_generic');
    var user = tokens.user || data.user || (session && session.user) || null;
    session = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: tokens.expires_at || (nowSec() + (tokens.expires_in || 3600)),
      user: user ? { id: user.id, email: user.email, created_at: user.created_at } : null,
      profile: (session && session.profile) || null
    };
    expiredNotified = false;
    persist();
    return session;
  }
  function saveTokens(data) {
    var prev = session || {};
    var tokens = data.session && data.session.access_token ? data.session : data;
    session = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || prev.refresh_token,
      expires_at: tokens.expires_at || (nowSec() + (tokens.expires_in || 3600)),
      user: (tokens.user && tokens.user.id) ? { id: tokens.user.id, email: tokens.user.email, created_at: tokens.user.created_at } : prev.user,
      profile: prev.profile || null
    };
    persist();
    return session;
  }

  // ---------- low-level HTTP via native bridge ----------
  async function rawHttp(method, path, headers, body) {
    if (!A() || !A().http) throw keyErr('acc.err_network');
    try {
      return await A().http(method, CFG.url + path, headers || {}, body == null ? '' : String(body));
    } catch (e) {
      var ne = new Error((e && e.message) || 'network');
      ne.network = true;
      throw ne;
    }
  }

  function mapError(resp, data) {
    var msg = '';
    if (data) {
      msg = [data.error_description, data.msg, data.message, data.error, data.code].filter(Boolean).join(' ').toLowerCase();
    }
    if (!msg) msg = String((resp && resp.text) || '').toLowerCase();
    var key = 'acc.err_generic';
    if (/invalid login|invalid credentials|invalid_grant/.test(msg)) key = 'acc.err_bad_credentials';
    else if (/email not confirmed/.test(msg)) key = 'acc.err_not_confirmed';
    else if (/already|exists/.test(msg) && /user|email|account/.test(msg)) key = 'acc.err_email_taken';
    else if (/weak|password.*(short|at least|length|characters)/.test(msg)) key = 'acc.err_pass_short';
    else if (/rate limit|too many|over_email_send/.test(msg)) key = 'acc.err_rate_limit';
    else if (/invalid email|unable to validate email|email address.*invalid/.test(msg)) key = 'acc.err_email';
    else if (/expired|invalid.*token|token.*invalid/.test(msg)) key = 'acc.err_link_expired';
    var e = new Error(key);
    e.i18nKey = key;
    e.status = resp && resp.status;
    e.detail = msg.slice(0, 300);
    return e;
  }
  function errorMsg(e) {
    if (!e) return t('acc.err_generic');
    if (e.i18nKey) return t(e.i18nKey);
    if (e.network) return t('acc.err_network');
    var m = String(e.message || '');
    if (/unknownhost|socket|connect|network|timeout|unreachable|native bridge|offline/i.test(m)) return t('acc.err_network');
    return t('acc.err_generic');
  }

  async function refreshSession(force) {
    if (refreshPromise) return refreshPromise;
    if (!session || !session.refresh_token) return Promise.reject(keyErr('acc.session_expired'));
    if (!force && session.expires_at && session.expires_at > nowSec() + 30) return session;
    refreshPromise = (async function () {
      try {
        var resp = await rawHttp('POST', '/auth/v1/token?grant_type=refresh_token', {
          apikey: CFG.publishableKey, 'Content-Type': 'application/json'
        }, JSON.stringify({ refresh_token: session.refresh_token }));
        var data = parse(resp);
        if (resp.status >= 200 && resp.status < 300 && data && data.access_token) {
          saveTokens(data);
          return session;
        }
        if (resp.status === 400 || resp.status === 401) {
          clearSessionLocal(true);
          if (window.HollySync) { try { window.HollySync.onExpired(); } catch (e) {} }
          if (!expiredNotified) {
            expiredNotified = true;
            toast(t('acc.session_expired'));
          }
          renderAccountUI();
          var ae = new Error('session_expired'); ae.authExpired = true; ae.i18nKey = 'acc.session_expired';
          throw ae;
        }
        throw new Error('refresh_http_' + resp.status);
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function getAccessToken() {
    if (!session || !session.access_token) throw keyErr('acc.session_expired');
    if (session.expires_at && session.expires_at > nowSec() + 30) return session.access_token;
    await refreshSession(false);
    return session.access_token;
  }

  async function apiFetch(path, opts) {
    opts = opts || {};
    var headers = Object.assign({}, opts.headers || {});
    headers.apikey = CFG.publishableKey;
    if (opts.body != null && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    var token = CFG.publishableKey;
    if (!opts.noAuth) token = await getAccessToken();
    headers.Authorization = 'Bearer ' + token;
    var resp = await rawHttp(opts.method || 'GET', path, headers, opts.body);
    if (resp.status === 401 && !opts.noAuth && !opts.retried) {
      await refreshSession(true);
      var opts2 = Object.assign({}, opts, { retried: true });
      return apiFetch(path, opts2);
    }
    return resp;
  }

  // ---------- auth calls ----------
  async function signIn(email, password) {
    var resp = await rawHttp('POST', '/auth/v1/token?grant_type=password', {
      apikey: CFG.publishableKey, 'Content-Type': 'application/json'
    }, JSON.stringify({ email: email, password: password }));
    var data = parse(resp);
    if (resp.status < 200 || resp.status >= 300) throw mapError(resp, data);
    adoptSession(data);
    return session;
  }

  async function signUp(name, email, password) {
    var resp = await rawHttp('POST', '/auth/v1/signup', {
      apikey: CFG.publishableKey, 'Content-Type': 'application/json'
    }, JSON.stringify({ email: email, password: password, data: { display_name: name || '' } }));
    var data = parse(resp);
    if (resp.status < 200 || resp.status >= 300) throw mapError(resp, data);
    if (data && data.access_token) { adoptSession(data); return { loggedIn: true }; }
    if (data && data.session && data.session.access_token) { adoptSession(data); return { loggedIn: true }; }
    if (data && data.user) {
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) throw keyErr('acc.err_email_taken');
      return { loggedIn: false, pendingConfirm: true };
    }
    if (data && (data.id || data.email)) return { loggedIn: false, pendingConfirm: true };
    throw keyErr('acc.err_generic');
  }

  async function ensureUser() {
    if (!session) throw keyErr('acc.session_expired');
    if (session.user && session.user.id) return session.user;
    var resp = await apiFetch('/auth/v1/user', { method: 'GET' });
    if (resp.status < 200 || resp.status >= 300) {
      if (resp.status === 401) throw keyErr('acc.session_expired');
      throw mapError(resp, parse(resp));
    }
    var u = parse(resp);
    if (!u || !u.id) throw keyErr('acc.session_expired');
    session.user = { id: u.id, email: u.email, created_at: u.created_at };
    persist();
    return session.user;
  }

  async function fetchRole() {
    try {
      var resp = await apiFetch('/rest/v1/rpc/my_role', { method: 'POST', body: '{}' });
      if (resp.status >= 200 && resp.status < 300) {
        var v = (resp.text || '').trim();
        try { v = JSON.parse(v); } catch (e) {}
        if (typeof v === 'string' && v) return v;
        if (Array.isArray(v) && v.length) return String(v[0]);
      }
    } catch (e) {}
    return 'user';
  }

  async function fetchProfile() {
    if (!session) return null;
    await ensureUser();
    var uid = userId();
    var resp = await apiFetch('/rest/v1/profiles?select=id,display_name,email,avatar,created_at&id=eq.' + encodeURIComponent(uid), { method: 'GET' });
    if (resp.status >= 200 && resp.status < 300) {
      var arr = parse(resp);
      var row = (Array.isArray(arr) && arr.length) ? arr[0] : null;
      if (row) {
        var role = await fetchRole();
        session.profile = {
          id: row.id, display_name: row.display_name || '', email: row.email || (session.user && session.user.email) || '',
          avatar: row.avatar || '', created_at: row.created_at || '', role: role
        };
        persist();
        return session.profile;
      }
    }
    return session.profile;
  }

  function applyProfileToLocal(fallbackName) {
    if (!A()) return;
    var S = A().getSettings();
    var p = session && session.profile;
    var em = (session && session.user && session.user.email) || (p && p.email) || '';
    if (p && p.display_name) S.userName = p.display_name;
    else if (fallbackName && !String(S.userName || '').trim()) S.userName = fallbackName;
    if (p && p.avatar) S.userPhoto = p.avatar;
    if (em) S.accountEmail = em;
    A().saveSettings();
  }
  async function ensureDisplayName(name) {
    if (!session || !name) return;
    if (session.profile && session.profile.display_name) return;
    try { await updateProfile({ display_name: String(name).trim() }); } catch (e) {}
  }

  async function updateProfile(patch) {
    if (!session) throw keyErr('acc.session_expired');
    var uid = userId();
    var resp = await apiFetch('/rest/v1/profiles?id=eq.' + encodeURIComponent(uid), {
      method: 'PATCH',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(patch)
    });
    if (resp.status < 200 || resp.status >= 300) throw mapError(resp, parse(resp));
    var arr = parse(resp);
    var row = (Array.isArray(arr) && arr.length) ? arr[0] : null;
    if (row) {
      session.profile = Object.assign({}, session.profile || {}, {
        display_name: row.display_name, avatar: row.avatar, email: row.email, created_at: row.created_at
      });
      persist();
    }
    var S = A().getSettings();
    if ('display_name' in patch) S.userName = String(patch.display_name || '');
    if ('avatar' in patch) S.userPhoto = String(patch.avatar || '');
    A().saveSettings();
    renderAccountUI();
    if (A().afterCloudApply) A().afterCloudApply();
  }

  async function updatePassword(pw) {
    var resp = await apiFetch('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: pw }) });
    if (resp.status < 200 || resp.status >= 300) throw mapError(resp, parse(resp));
    return true;
  }

  async function sendRecovery(email) {
    var path = '/auth/v1/recover?redirect_to=' + encodeURIComponent(CFG.redirectUri || 'hollyai://auth-callback');
    var resp = await rawHttp('POST', path, {
      apikey: CFG.publishableKey, 'Content-Type': 'application/json'
    }, JSON.stringify({ email: email }));
    if (resp.status < 200 || resp.status >= 300) throw mapError(resp, parse(resp));
    return true;
  }

  async function signOut() {
    var tok = session && session.access_token;
    if (tok) {
      try {
        await rawHttp('POST', '/auth/v1/logout', {
          apikey: CFG.publishableKey, Authorization: 'Bearer ' + tok
        }, '');
      } catch (e) {}
    }
    clearSessionLocal(true);
    if (A()) {
      var S = A().getSettings();
      S.accountEmail = '';
      A().saveSettings();
    }
    renderAccountUI();
    if (A() && A().afterCloudApply) A().afterCloudApply();
    toast(t('acc.logged_out'));
  }

  // ---------- deep link / recovery ----------
  function parseAuthUrl(url) {
    var out = {};
    if (!url) return out;
    url = String(url);
    var hashIdx = url.indexOf('#');
    var qIdx = url.indexOf('?');
    function parsePart(part) {
      part.split('&').forEach(function (kv) {
        if (!kv) return;
        var i = kv.indexOf('=');
        if (i < 0) return;
        var k = decodeURIComponent(kv.slice(0, i).replace(/\+/g, ' '));
        var v = decodeURIComponent((kv.slice(i + 1) || '').replace(/\+/g, ' '));
        out[k] = v;
      });
    }
    if (qIdx >= 0) {
      var end = hashIdx > qIdx ? hashIdx : url.length;
      parsePart(url.slice(qIdx + 1, end));
    }
    if (hashIdx >= 0) parsePart(url.slice(hashIdx + 1));
    return out;
  }

  async function afterAuthLinkLogin() {
    await fetchProfile();
    applyProfileToLocal();
    var S = A().getSettings();
    var em = (session.user && session.user.email) || (session.profile && session.profile.email) || '';
    var display = (session.profile && session.profile.display_name) || S.userName || (em ? em.split('@')[0] : '');
    if (!S.onboarded) {
      A().finishOnboarding(em, display);
    } else {
      renderAccountUI();
      if (A().afterCloudApply) A().afterCloudApply();
    }
    if (window.HollySync) window.HollySync.onLogin();
  }

  async function handleAuthLink(url) {
    if (!url || String(url).indexOf('hollyai://') !== 0) return false;
    var p = parseAuthUrl(url);
    if (p.error || p.error_description) {
      toast(t('acc.err_link_expired'));
      if (!S_onboarded()) { openAuthModal('login'); }
      return true;
    }
    if (p.access_token && p.refresh_token) {
      try {
        adoptSession({
          access_token: p.access_token,
          refresh_token: p.refresh_token,
          expires_at: p.expires_at ? Number(p.expires_at) : (p.expires_in ? nowSec() + Number(p.expires_in) : nowSec() + 3600),
          user: null
        });
        await ensureUser();
        await fetchProfile();
        applyProfileToLocal();
        if (p.type === 'recovery') {
          if (A().afterCloudApply) A().afterCloudApply();
          renderAccountUI();
          openResetPasswordModal();
          return true;
        }
        await afterAuthLinkLogin();
        return true;
      } catch (e) {
        toast(errorMsg(e));
        return true;
      }
    }
    toast(t('acc.err_link_expired'));
    return true;
  }
  function S_onboarded() { return !!(A() && A().getSettings().onboarded); }
  window.hollyAuthDeepLink = function (url) {
    handleAuthLink(url);
    return true;
  };

  // ---------- UI helpers ----------
  function formatDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso || '');
      var lg = (A() && A().lang) ? A().lang() : 'pt';
      var loc = lg === 'en' ? 'en-US' : (lg === 'es' ? 'es-ES' : 'pt-BR');
      return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) { return String(iso || ''); }
  }
  function fmtTime(ts) {
    try {
      var d = new Date(ts);
      var h = d.getHours(), m = d.getMinutes();
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    } catch (e) { return ''; }
  }
  function readSquare(file, size, cb) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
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
            cb(cv.toDataURL('image/jpeg', 0.82));
          } catch (e) { cb(raw); }
        };
        img.onerror = function () { cb(raw); };
        img.src = raw;
      } catch (e) { cb(raw); }
    };
    reader.readAsDataURL(file);
  }
  function showErr(sel, msg, ok) {
    var el = $(sel);
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('hidden', !msg);
    el.classList.toggle('acc-ok', !!ok);
  }
  function setBusy(btn, busy, label) {
    if (!btn) return;
    btn.disabled = !!busy;
    if (label) btn.textContent = label;
  }
  function isValidEmail(e) { return validEmail(e); }

  // ---------- account panel on Me screen ----------
  function ensureAccountPanel() {
    var me = document.getElementById('screen-me');
    if (!me) return null;
    var panel = document.getElementById('accountPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'accountPanel';
      panel.className = 'panel acc-panel';
      var hero = document.getElementById('profileHero');
      if (hero && hero.parentNode === me) me.insertBefore(panel, hero.nextSibling);
      else me.insertBefore(panel, me.firstChild);
    }
    return panel;
  }
  function renderAccountPanel() {
    var panel = ensureAccountPanel();
    if (!panel) return;
    var S = A().getSettings();
    var p = session && session.profile;
    var email = (session && session.user && session.user.email) || (p && p.email) || '';
    var role = (p && p.role) || 'user';
    var canImport = !!(window.HollySync && window.HollySync.localHasData && window.HollySync.localHasData() && !window.HollySync.isImported());
    var html = '';
    if (session) {
      html += '<div class="panel-title"><span class="pt-ico">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3.2 1.9"/><path d="M19 3v5h-5"/></svg>' +
        '</span><span>' + esc(t('acc.panel_title')) + '</span></div>' +
        '<div class="acc-line"><span class="acc-email">' + esc(email) + '</span>' +
        (role === 'owner' ? '<span class="acc-role owner">' + esc(t('acc.profile_role_owner')) + '</span>' : '') + '</div>' +
        '<div id="accSyncState" class="acc-sync"></div>' +
        '<button class="btn outline block" id="accSyncBtn">' + esc(t('acc.sync_now')) + '</button>' +
        '<button class="btn outline block" id="accProfileBtn">' + esc(t('acc.profile_title')) + '</button>' +
        '<button class="btn outline block" id="accPassBtn">' + esc(t('acc.password_title')) + '</button>' +
        (canImport ? '<button class="btn outline block" id="accImportBtn">' + esc(t('acc.import_again')) + '</button>' : '');
    } else {
      html += '<div class="panel-title"><span class="pt-ico">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3.2 1.9"/><path d="M19 3v5h-5"/></svg>' +
        '</span><span>' + esc(t('acc.panel_title')) + '</span></div>' +
        '<p class="hint">' + esc(t('acc.panel_guest')) + '</p>' +
        '<button class="btn primary block" id="accLoginPanelBtn">' + esc(t('acc.login_cta')) + '</button>';
    }
    panel.innerHTML = html;
    if (session) {
      var sb = $('#accSyncBtn');
      if (sb) sb.onclick = function () {
        if (!window.HollySync) return;
        if (window.HollySync.isImported()) {
          sb.disabled = true;
          window.HollySync.runSync('manual').then(function () { sb.disabled = false; renderSyncState(); }, function () { sb.disabled = false; });
        } else {
          window.HollySync.importLocal().then(function () { renderAccountUI(); });
        }
      };
      var pb = $('#accProfileBtn'); if (pb) pb.onclick = openProfileModal;
      var wb = $('#accPassBtn'); if (wb) wb.onclick = openChangePasswordModal;
      var ib = $('#accImportBtn');
      if (ib) ib.onclick = function () {
        if (!window.HollySync) return;
        ib.disabled = true;
        window.HollySync.importLocal().then(function () { renderAccountUI(); }, function () { ib.disabled = false; });
      };
    } else {
      var lb = $('#accLoginPanelBtn');
      if (lb) lb.onclick = function () { openAuthModal('login'); };
    }
    renderSyncState();
  }
  function renderSyncState() {
    var el = document.getElementById('accSyncState');
    if (!el) return;
    var st = lastStatus || (window.HollySync && window.HollySync.getStatus && window.HollySync.getStatus()) || { phase: 'idle' };
    var txt = '';
    if (st.phase === 'syncing') txt = t('acc.sync_syncing');
    else if (st.phase === 'ok') txt = st.lastOk ? t('acc.sync_ok_at', { time: fmtTime(st.lastOk) }) : t('acc.sync_ok');
    else if (st.phase === 'offline') txt = t('acc.sync_offline');
    else if (st.phase === 'local_only' || st.phase === 'pending_migration') txt = t('acc.sync_local_only');
    else if (st.phase === 'expired') txt = t('acc.sync_expired');
    else if (st.phase === 'error') txt = t('acc.sync_error');
    else txt = session ? t('acc.sync_ok') : '';
    el.textContent = txt;
    el.className = 'acc-sync acc-' + (st.phase || 'idle');
  }
  function onSyncStatus(st) {
    lastStatus = st;
    renderSyncState();
    if (st && st.phase === 'ok') {
      // if the import happened elsewhere, refresh panel buttons visibility
      var panel = document.getElementById('accountPanel');
      if (panel && session) {
        var ib = document.getElementById('accImportBtn');
        var canImport = !!(window.HollySync && window.HollySync.localHasData() && !window.HollySync.isImported());
        if (ib && !canImport) ib.classList.add('hidden');
      }
    }
  }

  // ---------- render hero / main account UI ----------
  function renderAccountUI() {
    if (!A()) return;
    var S = A().getSettings();
    var p = session && session.profile;
    var email = (session && session.user && session.user.email) || (p && p.email) || '';
    var nm = (p && p.display_name) || String(S.userName || '').trim() || (email ? email.split('@')[0] : '') || t('account.guest');
    var av = document.getElementById('userAvatar');
    if (av) {
      var src = S.userPhoto || (p && p.avatar) || '';
      if (src) av.innerHTML = '<img src="' + esc(src) + '" alt="">';
      else av.innerHTML = '<span id="userAvatarLetter">' + esc(String(nm || 'V').charAt(0).toUpperCase()) + '</span>';
    }
    var nameEl = document.getElementById('userHeroName');
    if (nameEl) nameEl.textContent = nm;
    var mailEl = document.getElementById('userHeroMail');
    if (mailEl) mailEl.textContent = email ? (t('account.logged_as', { email: email }) + ' · ' + t('acc.cloud')) : t('account.local_guest');
    var btn = document.getElementById('accountActionBtn');
    if (btn) btn.textContent = session ? t('account.logout') : t('account.login');
    $$('#langSeg [data-seglang]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-seglang') === (A().lang ? A().lang() : S.lang));
    });
    renderAccountPanel();
  }

  function openAccountModal() {
    if (!A()) return;
    if (session) {
      A().confirmModal(t('acc.logout_title'), t('acc.logout_text'), t('account.logout'), true, function () { signOut(); });
      return;
    }
    openAuthModal('login');
  }
  function onLocalPhotoSaved(src) {
    if (!session || !src) return;
    updateProfile({ avatar: src }).catch(function () { toast(t('acc.err_generic')); });
  }

  // ---------- auth modal (login/signup) ----------
  function openAuthModal(tab) {
    var mode = tab === 'create' ? 'create' : 'login';
    var html = '<h3>' + esc(t('account.modal_title')) + '</h3>' +
      '<div class="acc-tabs">' +
      '<button type="button" class="acc-tab' + (mode === 'login' ? ' active' : '') + '" data-ahacc="login">' + esc(t('acc.tab_login')) + '</button>' +
      '<button type="button" class="acc-tab' + (mode === 'create' ? ' active' : '') + '" data-ahacc="create">' + esc(t('acc.tab_signup')) + '</button>' +
      '</div>' +
      '<div id="ahAuthErr" class="acc-err hidden"></div>' +
      (mode === 'create' ? '<div class="field"><label>' + esc(t('acc.name')) + '</label><input id="ahAuthName" class="input" maxlength="40" placeholder="' + esc(t('acc.name_ph')) + '" autocomplete="name"></div>' : '') +
      '<div class="field"><label>' + esc(t('acc.email')) + '</label><input id="ahAuthEmail" class="input" type="email" placeholder="voce@email.com" autocomplete="email"></div>' +
      '<div class="field"><label>' + esc(t('acc.password')) + '</label><input id="ahAuthPass" class="input" type="password" placeholder="' + esc(t('acc.pass_ph')) + '" autocomplete="' + (mode === 'create' ? 'new-password' : 'current-password') + '"></div>' +
      '<div class="modal-actions"><button class="btn primary" id="ahAuthGo">' + esc(t(mode === 'create' ? 'acc.submit_signup' : 'acc.submit_login')) + '</button></div>' +
      (mode === 'login' ? '<button class="btn ghost block" id="ahForgotBtn">' + esc(t('acc.forgot')) + '</button>' : '') +
      '<button class="btn ghost block" id="ahAuthCancel">' + esc(t('acc.cancel')) + '</button>';
    openModal(html);
    var modal = document.querySelector('.modal');
    if (modal) modal.classList.add('tall');
    $$('.acc-tab').forEach(function (b) {
      b.onclick = function () {
        var em = ($('#ahAuthEmail') && $('#ahAuthEmail').value) || '';
        openAuthModal(b.getAttribute('data-ahacc'));
        if (em && $('#ahAuthEmail')) $('#ahAuthEmail').value = em;
      };
    });
    var cancel = $('#ahAuthCancel'); if (cancel) cancel.onclick = closeModal;
    var forgot = $('#ahForgotBtn');
    if (forgot) forgot.onclick = function () { openRecoveryModal(($('#ahAuthEmail') && $('#ahAuthEmail').value) || ''); };
    var go = $('#ahAuthGo');
    if (go) go.onclick = async function () {
      if (authBusy) return;
      var email = String(($('#ahAuthEmail') && $('#ahAuthEmail').value) || '').trim().toLowerCase();
      var pass = String(($('#ahAuthPass') && $('#ahAuthPass').value) || '');
      var name = String(($('#ahAuthName') && $('#ahAuthName').value) || '').trim();
      showErr('#ahAuthErr', '');
      if (mode === 'create' && !name) { showErr('#ahAuthErr', t('acc.err_name')); return; }
      if (!isValidEmail(email)) { showErr('#ahAuthErr', t('acc.err_email')); return; }
      if (pass.length < minPass()) { showErr('#ahAuthErr', t('acc.err_pass_short')); return; }
      authBusy = true; setBusy(go, true, t('welcome.saving'));
      try {
        if (mode === 'create') {
          var r = await signUp(name, email, pass);
          if (!r.loggedIn) { showErr('#ahAuthErr', t('welcome.confirm_email'), true); authBusy = false; setBusy(go, false, t('acc.submit_signup')); return; }
        } else {
          await signIn(email, pass);
        }
        closeModal();
        await handleLoggedInFromModal(email, mode === 'create' ? name : '');
        toast(t('acc.welcome', { name: (session.profile && session.profile.display_name) || name || (A().getSettings().userName) || email.split('@')[0] }));
      } catch (e) {
        showErr('#ahAuthErr', errorMsg(e));
      } finally {
        authBusy = false;
        setBusy(go, false, t(mode === 'create' ? 'acc.submit_signup' : 'acc.submit_login'));
      }
    };
  }

  async function handleLoggedInFromModal(email, name) {
    if (!A()) return;
    try { await fetchProfile(); } catch (e) {}
    await ensureDisplayName(name);
    applyProfileToLocal(name);
    var S = A().getSettings();
    if (!S.onboarded) {
      var display = (session.profile && session.profile.display_name) || name || (session.user && session.user.email) || email || '';
      A().finishOnboarding((session.user && session.user.email) || email, display);
    } else {
      renderAccountUI();
      if (A().afterCloudApply) A().afterCloudApply();
    }
    if (window.HollySync) await window.HollySync.onLogin();
    renderAccountUI();
    if (A().afterCloudApply) A().afterCloudApply();
  }

  // ---------- welcome flow ----------
  async function welcomeSubmit() {
    if (!A() || authBusy) return;
    var activeTab = document.querySelector('.welcome-tab.active');
    var mode = (activeTab && activeTab.getAttribute('data-wtab') === 'login') ? 'login' : 'create';
    var go = $('#wGo');
    var emailEl = mode === 'login' ? $('#wLEmail') : $('#wEmail');
    var passEl = mode === 'login' ? $('#wLPass') : $('#wPass');
    var nameEl = $('#wName');
    var email = String((emailEl && emailEl.value) || '').trim().toLowerCase();
    var pass = String((passEl && passEl.value) || '');
    var name = String((nameEl && nameEl.value) || '').trim();
    welcomeShowErr('');
    if (mode === 'create' && !name) { welcomeShowErr(t('welcome.need_name')); return; }
    if (!isValidEmail(email)) { welcomeShowErr(t('welcome.need_email')); return; }
    if (pass.length < minPass()) { welcomeShowErr(t('welcome.err_pass')); return; }
    var oldLabel = go ? go.textContent : '';
    authBusy = true;
    if (go) { go.disabled = true; go.textContent = t('welcome.saving'); }
    try {
      if (mode === 'create') {
        var r = await signUp(name, email, pass);
        if (!r.loggedIn) {
          welcomeShowErr(t('welcome.confirm_email'), true);
          authBusy = false;
          if (go) { go.disabled = false; go.textContent = oldLabel; }
          return;
        }
      } else {
        await signIn(email, pass);
      }
      try { await fetchProfile(); } catch (e) {}
      await ensureDisplayName(name);
      applyProfileToLocal(name);
      var display = (session.profile && session.profile.display_name) || name ||
        (session.user && session.user.email) || email.split('@')[0];
      var realEmail = (session.user && session.user.email) || email;
      A().finishOnboarding(realEmail, display);
      authBusy = false;
      if (go) { go.disabled = false; go.textContent = oldLabel; }
      if (window.HollySync) {
        try { await window.HollySync.onLogin(); } catch (e) {}
      }
      renderAccountUI();
      if (A().afterCloudApply) A().afterCloudApply();
    } catch (e) {
      welcomeShowErr(errorMsg(e));
      authBusy = false;
      if (go) { go.disabled = false; go.textContent = oldLabel; }
    }
  }
  function welcomeShowErr(msg, ok) {
    var el = document.getElementById('wErr');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('hidden', !msg);
    el.classList.toggle('acc-ok', !!ok);
  }

  // ---------- recovery / reset password ----------
  function openRecoveryModal(email) {
    openModal(
      '<h3>' + esc(t('acc.forgot_title')) + '</h3>' +
      '<p>' + esc(t('acc.forgot_text')) + '</p>' +
      '<div id="ahForErr" class="acc-err hidden"></div>' +
      '<div class="field"><label>' + esc(t('acc.email')) + '</label><input id="ahForEmail" class="input" type="email" value="' + esc(email || '') + '" autocomplete="email"></div>' +
      '<button class="btn primary block" id="ahForSend">' + esc(t('acc.forgot_send')) + '</button>' +
      '<div class="field" style="margin-top:14px"><label>' + esc(t('acc.forgot_paste')) + '</label><input id="ahForLink" class="input" type="url" placeholder="' + esc(t('acc.forgot_paste_ph')) + '"></div>' +
      '<button class="btn outline block" id="ahForUse">' + esc(t('acc.forgot_use')) + '</button>' +
      '<button class="btn ghost block" id="ahForBack">' + esc(t('acc.back')) + '</button>'
    );
    var modal = document.querySelector('.modal'); if (modal) modal.classList.add('tall');
    $('#ahForBack').onclick = function () { openAuthModal('login'); };
    $('#ahForUse').onclick = async function () {
      var v = String(($('#ahForLink') && $('#ahForLink').value) || '').trim();
      if (!v || v.indexOf('hollyai://') !== 0) { showErr('#ahForErr', t('acc.err_bad_link')); return; }
      closeModal();
      await handleAuthLink(v);
    };
    $('#ahForSend').onclick = async function () {
      var btn = $('#ahForSend');
      var em = String(($('#ahForEmail') && $('#ahForEmail').value) || '').trim().toLowerCase();
      showErr('#ahForErr', '');
      if (!isValidEmail(em)) { showErr('#ahForErr', t('acc.err_email')); return; }
      setBusy(btn, true, t('welcome.saving'));
      try {
        await sendRecovery(em);
        showErr('#ahForErr', t('acc.forgot_sent'), true);
      } catch (e) {
        showErr('#ahForErr', errorMsg(e));
      } finally {
        setBusy(btn, false, t('acc.forgot_send'));
      }
    };
  }

  function openResetPasswordModal() {
    openModal(
      '<h3>' + esc(t('acc.password_reset_title')) + '</h3>' +
      '<p>' + esc(t('acc.password_reset_text')) + '</p>' +
      '<div id="ahResetErr" class="acc-err hidden"></div>' +
      '<div class="field"><label>' + esc(t('acc.password_new')) + '</label><input id="ahResetPass" class="input" type="password" placeholder="' + esc(t('acc.pass_ph')) + '" autocomplete="new-password"></div>' +
      '<div class="field"><label>' + esc(t('acc.password_confirm')) + '</label><input id="ahResetPass2" class="input" type="password" placeholder="' + esc(t('acc.pass_ph')) + '" autocomplete="new-password"></div>' +
      '<button class="btn primary block" id="ahResetSave">' + esc(t('acc.password_save')) + '</button>' +
      '<button class="btn ghost block" id="ahResetLater">' + esc(t('acc.import_later')) + '</button>'
    );
    var modal = document.querySelector('.modal'); if (modal) modal.classList.add('tall');
    async function finishReset(pw, errSel, btn, restoreLabel) {
      showErr(errSel, '');
      if (pw.length < minPass()) { showErr(errSel, t('acc.err_pass_short')); return; }
      setBusy(btn, true, t('welcome.saving'));
      try {
        await updatePassword(pw);
        closeModal();
        toast(t('acc.password_saved'));
        await afterAuthLinkLogin();
      } catch (e) {
        showErr(errSel, errorMsg(e));
      } finally {
        setBusy(btn, false, restoreLabel);
      }
    }
    $('#ahResetSave').onclick = function () {
      var p1 = String(($('#ahResetPass') && $('#ahResetPass').value) || '');
      var p2 = String(($('#ahResetPass2') && $('#ahResetPass2').value) || '');
      if (p1 !== p2) { showErr('#ahResetErr', t('acc.err_pass_match')); return; }
      finishReset(p1, '#ahResetErr', $('#ahResetSave'), t('acc.password_save'));
    };
    $('#ahResetLater').onclick = function () {
      closeModal();
      afterAuthLinkLogin();
    };
  }

  function openChangePasswordModal() {
    if (!session) return;
    openModal(
      '<h3>' + esc(t('acc.password_title')) + '</h3>' +
      '<div id="ahPassErr" class="acc-err hidden"></div>' +
      '<div class="field"><label>' + esc(t('acc.password_new')) + '</label><input id="ahNewPass" class="input" type="password" placeholder="' + esc(t('acc.pass_ph')) + '" autocomplete="new-password"></div>' +
      '<div class="field"><label>' + esc(t('acc.password_confirm')) + '</label><input id="ahNewPass2" class="input" type="password" placeholder="' + esc(t('acc.pass_ph')) + '" autocomplete="new-password"></div>' +
      '<div class="modal-actions"><button class="btn outline" id="ahPassCancel">' + esc(t('acc.cancel')) + '</button>' +
      '<button class="btn primary" id="ahPassSave">' + esc(t('acc.password_save')) + '</button></div>'
    );
    $('#ahPassCancel').onclick = closeModal;
    $('#ahPassSave').onclick = async function () {
      var btn = $('#ahPassSave');
      var p1 = String(($('#ahNewPass') && $('#ahNewPass').value) || '');
      var p2 = String(($('#ahNewPass2') && $('#ahNewPass2').value) || '');
      showErr('#ahPassErr', '');
      if (p1.length < minPass()) { showErr('#ahPassErr', t('acc.err_pass_short')); return; }
      if (p1 !== p2) { showErr('#ahPassErr', t('acc.err_pass_match')); return; }
      setBusy(btn, true, t('welcome.saving'));
      try {
        await updatePassword(p1);
        closeModal();
        toast(t('acc.password_saved'));
      } catch (e) {
        showErr('#ahPassErr', errorMsg(e));
      } finally {
        setBusy(btn, false, t('acc.password_save'));
      }
    };
  }

  // ---------- profile modal ----------
  function openProfileModal() {
    if (!session) return;
    var p = session.profile || {};
    var uid = userId();
    var email = (session.user && session.user.email) || p.email || '';
    var role = p.role || 'user';
    var avatar = A().getSettings().userPhoto || p.avatar || '';
    openModal(
      '<h3>' + esc(t('acc.profile_title')) + '</h3>' +
      '<div id="ahProfErr" class="acc-err hidden"></div>' +
      '<div class="acc-prof-top">' +
      '<div class="user-avatar" id="ahProfAvatar" style="width:64px;height:64px;font-size:24px">' +
      (avatar ? '<img src="' + esc(avatar) + '" alt="">' : esc(String((p.display_name || email || 'V')).charAt(0).toUpperCase())) + '</div>' +
      '<button class="btn outline" id="ahProfPhotoBtn" type="button">' + esc(t('acc.profile_photo')) + '</button>' +
      '<input id="ahProfFile" type="file" accept="image/*" class="hidden">' +
      '</div>' +
      '<div class="field"><label>' + esc(t('acc.profile_name')) + '</label><input id="ahProfName" class="input" maxlength="60" value="' + esc(p.display_name || A().getSettings().userName || '') + '"></div>' +
      '<div class="field"><label>' + esc(t('acc.profile_email')) + '</label><input class="input" value="' + esc(email) + '" readonly></div>' +
      '<div class="field"><label>' + esc(t('acc.profile_id')) + '</label><input class="input acc-mono" value="' + esc(uid) + '" readonly></div>' +
      '<div class="acc-meta"><span>' + esc(t('acc.profile_created')) + ': ' + esc(formatDate(p.created_at)) + '</span>' +
      '<span>' + esc(t('acc.profile_role')) + ': ' + esc(role === 'owner' ? t('acc.profile_role_owner') : t('acc.profile_role_user')) + '</span></div>' +
      '<div class="modal-actions"><button class="btn outline" id="ahProfCancel">' + esc(t('acc.close')) + '</button>' +
      '<button class="btn primary" id="ahProfSave">' + esc(t('acc.profile_save')) + '</button></div>' +
      '<button class="btn ghost block" id="ahProfPass">' + esc(t('acc.password_title')) + '</button>'
    );
    var modal = document.querySelector('.modal'); if (modal) modal.classList.add('tall');
    $('#ahProfCancel').onclick = closeModal;
    $('#ahProfPass').onclick = function () { openChangePasswordModal(); };
    $('#ahProfPhotoBtn').onclick = function () { var f = $('#ahProfFile'); if (f) f.click(); };
    $('#ahProfFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      readSquare(f, 256, async function (src) {
        try {
          await updateProfile({ avatar: src });
          var box = $('#ahProfAvatar');
          if (box) box.innerHTML = '<img src="' + esc(src) + '" alt="">';
          toast(t('acc.profile_photo_saved'));
        } catch (err) {
          showErr('#ahProfErr', errorMsg(err));
        }
      });
    };
    $('#ahProfSave').onclick = async function () {
      var btn = $('#ahProfSave');
      var name = String(($('#ahProfName') && $('#ahProfName').value) || '').trim();
      showErr('#ahProfErr', '');
      if (!name) { showErr('#ahProfErr', t('acc.err_name')); return; }
      setBusy(btn, true, t('welcome.saving'));
      try {
        await updateProfile({ display_name: name });
        closeModal();
        toast(t('acc.profile_saved'));
      } catch (e) {
        showErr('#ahProfErr', errorMsg(e));
      } finally {
        setBusy(btn, false, t('acc.profile_save'));
      }
    };
  }

  // ---------- import confirmation (called by HollySync) ----------
  function confirmImport(counts) {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) {
        if (done) return;
        done = true;
        resolve(v);
      }
      openModal(
        '<h3>' + esc(t('acc.import_title')) + '</h3>' +
        '<p>' + esc(t('acc.import_text', counts || {})) + '</p>' +
        '<div class="modal-actions">' +
        '<button class="btn outline" id="ahImportLater">' + esc(t('acc.import_later')) + '</button>' +
        '<button class="btn primary" id="ahImportNow">' + esc(t('acc.import_btn')) + '</button>' +
        '</div>'
      );
      var back = document.querySelector('.modal-back');
      if (back) back.addEventListener('mousedown', function (e) {
        if (e.target === back && !done) { done = true; resolve(false); }
      });
      var now = $('#ahImportNow');
      if (now) now.onclick = function () { finish(true); closeModal(); };
      var later = $('#ahImportLater');
      if (later) later.onclick = function () { finish(false); closeModal(); };
    });
  }

  // ---------- boot ----------
  function init() {
    session = loadAuth();
    window.hollyAuthDeepLink = function (url) { handleAuthLink(url); return true; };
    try {
      if (window.HollyNative && typeof window.HollyNative.consumeAuthLink === 'function') {
        var link = window.HollyNative.consumeAuthLink();
        if (link) setTimeout(function () { handleAuthLink(link); }, 30);
      }
    } catch (e) {}
    renderAccountUI();
    if (session) {
      (async function () {
        try {
          await ensureUser();
          await fetchProfile();
          applyProfileToLocal();
          renderAccountUI();
          if (A().afterCloudApply) A().afterCloudApply();
          if (window.HollySync) window.HollySync.onLogin();
        } catch (e) {
          if (!(e && e.authExpired)) {
            // offline: mantem a sessao local e tenta de novo depois
            try {
              var cached = session && session.profile;
              if (cached && A()) applyProfileToLocal();
            } catch (e2) {}
          }
          renderAccountUI();
        }
      })();
    }
  }
  function onResume() {
    if (session) {
      (async function () {
        try { await ensureUser(); await fetchProfile(); applyProfileToLocal(); renderAccountUI(); } catch (e) {}
        if (window.HollySync) window.HollySync.onResume();
      })();
    }
  }

  window.HollyAccount = {
    init: init,
    onResume: onResume,
    hasSession: hasSession,
    userId: userId,
    getSession: getSession,
    apiFetch: apiFetch,
    renderAccountUI: renderAccountUI,
    openAccountModal: openAccountModal,
    welcomeSubmit: welcomeSubmit,
    confirmImport: confirmImport,
    onSyncStatus: onSyncStatus,
    onLocalPhotoSaved: onLocalPhotoSaved,
    handleAuthLink: handleAuthLink,
    showToast: toast,
    _test: {
      parseAuthUrl: parseAuthUrl, mapError: mapError, minPass: minPass,
      setSessionForTest: function (s) { session = s; persist(); },
      getSession: getSession,
      getAuthKey: function () { return AUTH_KEY; },
      signIn: signIn, signUp: signUp, signOut: signOut, refreshSession: refreshSession,
      updateProfile: updateProfile, updatePassword: updatePassword, sendRecovery: sendRecovery,
      fetchProfile: fetchProfile, fetchRole: fetchRole, apiFetch: apiFetch, getAccessToken: getAccessToken,
      resetForTest: function () { session = null; refreshPromise = null; expiredNotified = false; lastStatus = null; authBusy = false; persist(); }
    }
  };
})();
