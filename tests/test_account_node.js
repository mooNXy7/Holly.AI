// Testes reais do client account.js (Supabase Auth, sessao, refresh mutex, perfil, senha,
// deep link recovery, logout, erros) contra o Supabase real. UI simulada em stubs minimos.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const CFG = path.join(os.homedir(), '.config');
const rd = (n) => fs.readFileSync(path.join(CFG, n), 'utf8').trim();
const BASE = rd('supabase_url').replace(/\/$/, '');
const PUB = rd('supabase_publishable');
const SR = rd('supabase_service_role');
const OWNER_EMAIL = 'monteirodelima077@gmail.com';
const OWNER_PW = rd('holly_owner_password');
const CONFIG_SRC = fs.readFileSync(path.join(ROOT, 'app/assets/account_config.js'), 'utf8');
const ACCOUNT_SRC = fs.readFileSync(path.join(ROOT, 'app/assets/account.js'), 'utf8');
const I18N_SRC = fs.readFileSync(path.join(ROOT, 'app/assets/i18n_account.js'), 'utf8');

const results = [];
function check(name, fn) {
  return Promise.resolve().then(fn).then(
    (detail) => { results.push({ name, ok: true, detail: String(detail || '') }); console.log('PASS ' + name + (detail ? ' | ' + String(detail).slice(0, 150) : '')); },
    (e) => { results.push({ name, ok: false, detail: String(e && e.stack || e) }); console.log('FAIL ' + name + ' | ' + String(e && e.message || e).slice(0, 200)); }
  );
}
async function api(method, p, opts = {}) {
  const h = Object.assign({ apikey: opts.key || PUB }, opts.headers || {});
  if (opts.token) h.Authorization = 'Bearer ' + opts.token;
  let body;
  if (opts.body !== undefined) {
    if (!h['Content-Type']) h['Content-Type'] = 'application/json';
    body = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
  }
  const r = await fetch(BASE + p, { method, headers: h, body });
  return { status: r.status, text: await r.text() };
}

(async () => {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => store.clear()
  };
  function fakeEl() {
    const el = {
      style: {}, innerHTML: '', textContent: '', value: '', disabled: false, files: null,
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {}, getAttribute() { return null; }, appendChild() {}, insertBefore() {},
      addEventListener() {}, removeEventListener() {}, focus() {}, click() {},
      querySelector() { return fakeEl(); }, querySelectorAll() { return []; }
    };
    return el;
  }
  const els = new Map();
  function getEl(sel) { if (!els.has(sel)) els.set(sel, fakeEl()); return els.get(sel); }
  const document = {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => fakeEl(),
    body: fakeEl()
  };
  const settings = {
    lang: 'pt', userName: 'LocalName', userPhoto: '', accountEmail: '', onboarded: true,
    customKey: 'LOCAL_SECRET_KEY', userPersonas: []
  };
  const toasts = [];
  const modals = [];
  const syncCalls = [];
  let afterCloud = 0;
  let refreshCalls = 0;
  let spyHttp = null;
  let httpCalls = 0;

  async function realHttp(method, url, headers, body) {
    if (url.indexOf('/auth/v1/token?grant_type=refresh_token') >= 0) refreshCalls++;
    httpCalls++;
    if (spyHttp) return spyHttp(method, url, headers, body);
    const h = Object.assign({}, headers || {});
    let b;
    if (method !== 'GET' && method !== 'HEAD' && body !== undefined && body !== '') b = String(body);
    const r = await fetch(url, { method, headers: h, body: b });
    const text = await r.text();
    return { status: r.status, text, b64: '', bytes: new Uint8Array() };
  }

  const ctx = {
    console, Promise, Date, Math, JSON, Object, Array, String, Number, Boolean, Error, RegExp,
    encodeURIComponent, decodeURIComponent, isNaN, parseInt, parseFloat, TextDecoder, Uint8Array,
    localStorage, document,
    setTimeout: (fn) => 0, clearTimeout: () => {},
    fetch
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(CONFIG_SRC, ctx, { filename: 'account_config.js' });
  vm.runInContext(I18N_SRC, ctx, { filename: 'i18n_account.js' });
  const fakeApp = {
    http: realHttp,
    t: (k, v) => k,
    esc: (s) => String(s == null ? '' : s),
    lang: () => settings.lang,
    $: (sel) => getEl(sel),
    $$: () => [],
    toast: (m) => { toasts.push(m); },
    openModal: (h) => { modals.push(h); },
    closeModal: () => { modals.push('__close__'); },
    confirmModal: (title, text, ok, danger, cb) => { modals.push('__confirm__' + title); },
    getSettings: () => settings,
    saveSettings: () => {},
    finishOnboarding: (email, name) => { if (email) settings.accountEmail = email; if (name) settings.userName = name; settings.onboarded = true; },
    afterCloudApply: () => { afterCloud++; },
    refreshChars: () => {}, renderHome: () => {}, renderChatsList: () => {}, renderMyChars: () => {},
    renderPersonas: () => {}, renderMoments: () => {}
  };
  ctx.HollyApp = fakeApp;
  ctx.HollySync = {
    onLogout: () => syncCalls.push('logout'),
    onLogin: () => { syncCalls.push('login'); return Promise.resolve(); },
    onExpired: () => syncCalls.push('expired'),
    onResume: () => syncCalls.push('resume'),
    onLocalChange: () => {},
    getStatus: () => ({ phase: 'idle' })
  };
  vm.runInContext(ACCOUNT_SRC, ctx, { filename: 'account.js' });
  const Acc = ctx.HollyAccount;
  const T = Acc._test;

  const tag = Math.random().toString(36).slice(2, 8);
  const email = 'accqa.' + tag + '@example.com';
  let pw = 'Ac!' + Math.random().toString(36).slice(2) + 'Aa1';
  let uid = null;

  try {
    await check('1. parseAuthUrl extrai tokens de fragmento recovery e erros', async () => {
      const p = T.parseAuthUrl('hollyai://auth-callback#access_token=AAA.bbb-ccc&expires_in=3600&refresh_token=RRR_1&token_type=bearer&type=recovery');
      assert.strictEqual(p.access_token, 'AAA.bbb-ccc');
      assert.strictEqual(p.refresh_token, 'RRR_1');
      assert.strictEqual(p.type, 'recovery');
      assert.strictEqual(p.expires_in, '3600');
      const e = T.parseAuthUrl('hollyai://auth-callback?error=access_denied&error_description=Email+link+is+invalid');
      assert.strictEqual(e.error, 'access_denied');
      assert.strictEqual(e.error_description, 'Email link is invalid');
      const q = T.parseAuthUrl('https://holly-ai.pages.dev/#access_token=X&refresh_token=Y&type=signup&x=a%20b');
      assert.strictEqual(q.access_token, 'X');
      assert.strictEqual(q.x, 'a b');
      return 'fragment+query+erro';
    });

    await check('2. mapError traduz erros do Supabase para chaves i18n', async () => {
      assert.strictEqual(T.mapError({ status: 400 }, { error_description: 'Invalid login credentials' }).i18nKey, 'acc.err_bad_credentials');
      assert.strictEqual(T.mapError({ status: 422 }, { error_code: 'user_already_exists', msg: 'User already registered' }).i18nKey, 'acc.err_email_taken');
      assert.strictEqual(T.mapError({ status: 400 }, { msg: 'Email not confirmed' }).i18nKey, 'acc.err_not_confirmed');
      assert.strictEqual(T.mapError({ status: 429 }, { msg: 'email rate limit exceeded' }).i18nKey, 'acc.err_rate_limit');
      assert.strictEqual(T.mapError({ status: 422 }, { msg: 'Password should be at least 6 characters.' }).i18nKey, 'acc.err_pass_short');
      assert.strictEqual(T.mapError({ status: 400 }, { error_code: 'otp_expired', msg: 'Email link is invalid or has expired' }).i18nKey, 'acc.err_link_expired');
      assert.strictEqual(T.mapError({ status: 400 }, { msg: 'Unable to validate email address: invalid format' }).i18nKey, 'acc.err_email');
      assert.strictEqual(T.minPass(), 6);
      return '8 mapeamentos';
    });

    await check('3. signup cria sessao, persiste holly_auth_v1 e perfil com nome', async () => {
      const r = await T.signUp('QA Conta', email, pw);
      assert.strictEqual(r.loggedIn, true);
      assert.strictEqual(Acc.hasSession(), true);
      uid = Acc.userId();
      assert.match(uid, /^[0-9a-f-]{36}$/);
      const raw = localStorage.getItem('holly_auth_v1');
      assert.ok(raw && raw.indexOf('access_token') >= 0);
      const s = JSON.parse(raw);
      assert.ok(s.refresh_token && s.expires_at > Math.floor(Date.now() / 1000));
      const prof = await T.fetchProfile();
      assert.strictEqual(prof.email.toLowerCase(), email);
      assert.strictEqual(prof.display_name, 'QA Conta');
      assert.strictEqual(prof.role, 'user');
      assert.match(prof.id, /^[0-9a-f-]{36}$/);
      assert.ok(prof.created_at);
      // sessao nunca fica dentro das settings locais
      assert.ok(!('access_token' in settings) && !('refresh_token' in settings));
      return JSON.stringify({ id: prof.id, role: prof.role, display: prof.display_name });
    });

    await check('4. perfil: atualiza display_name/avatar e reflete em settings locais', async () => {
      settings.userName = 'Old';
      settings.accountEmail = email;
      await T.updateProfile({ display_name: 'QA Renomeada', avatar: 'data:image/png;base64,AAAA' });
      const prof = await T.fetchProfile();
      assert.strictEqual(prof.display_name, 'QA Renomeada');
      assert.strictEqual(prof.avatar, 'data:image/png;base64,AAAA');
      assert.strictEqual(settings.userName, 'QA Renomeada');
      assert.strictEqual(settings.userPhoto, 'data:image/png;base64,AAAA');
      assert.strictEqual(settings.customKey, 'LOCAL_SECRET_KEY', 'settings locais preservadas');
      return 'display+avatar';
    });

    await check('5. logout limpa sessao mas preserva dados locais', async () => {
      settings.userName = 'QA Renomeada';
      await T.signOut();
      assert.strictEqual(Acc.hasSession(), false);
      assert.strictEqual(localStorage.getItem('holly_auth_v1'), null);
      assert.strictEqual(settings.userName, 'QA Renomeada');
      assert.strictEqual(settings.customKey, 'LOCAL_SECRET_KEY');
      assert.strictEqual(settings.accountEmail, '');
      assert.ok(toasts.includes('acc.logged_out'));
      assert.ok(syncCalls.includes('logout'));
      return 'local preservado';
    });

    await check('6. login: senha errada mapeia erro; senha correta restaura sessao', async () => {
      let err = null;
      try { await T.signIn(email, 'WrongPassword!1'); } catch (e) { err = e; }
      assert.ok(err && err.i18nKey === 'acc.err_bad_credentials', err && err.i18nKey);
      assert.strictEqual(Acc.hasSession(), false);
      await T.signIn(email, pw);
      assert.strictEqual(Acc.hasSession(), true);
      assert.strictEqual(Acc.userId(), uid);
      const prof = await T.fetchProfile();
      assert.strictEqual(prof.display_name, 'QA Renomeada');
      assert.strictEqual(localStorage.getItem('holly_auth_v1') !== null, true);
      return 'login ok';
    });

    await check('7. signup duplicado retorna erro acc.err_email_taken', async () => {
      let err = null;
      try { await T.signUp('Dup', email, pw); } catch (e) { err = e; }
      assert.ok(err && err.i18nKey === 'acc.err_email_taken', err && (err.i18nKey + ':' + err.detail));
      return 'duplicado bloqueado';
    });

    await check('8. refresh concorrente usa mutex: 1 refresh para 5 chamadas', async () => {
      const s = T.getSession();
      s.expires_at = Math.floor(Date.now() / 1000) - 10;
      T.setSessionForTest(s);
      refreshCalls = 0;
      const calls = [];
      for (let i = 0; i < 5; i++) calls.push(T.apiFetch('/rest/v1/profiles?select=id,display_name&id=eq.' + uid, { method: 'GET' }));
      const res = await Promise.all(calls);
      res.forEach((r) => assert.strictEqual(r.status, 200, 'status ' + r.status));
      assert.strictEqual(refreshCalls, 1, 'refreshCalls=' + refreshCalls);
      const s2 = T.getSession();
      assert.notStrictEqual(s2.access_token, s.access_token);
      assert.notStrictEqual(s2.refresh_token, s.refresh_token);
      assert.ok(s2.expires_at > Math.floor(Date.now() / 1000) + 100);
      return 'refreshCalls=1';
    });

    await check('9. deep link recovery adota sessao e abre modal de nova senha', async () => {
      modals.length = 0; toasts.length = 0;
      const s = T.getSession();
      const link = 'hollyai://auth-callback#access_token=' + encodeURIComponent(s.access_token) +
        '&refresh_token=' + encodeURIComponent(s.refresh_token) + '&expires_in=3600&type=recovery';
      const ok = await Acc.handleAuthLink(link);
      assert.strictEqual(ok, true);
      assert.ok(Acc.hasSession());
      assert.ok(modals.some((h) => h && h.indexOf('acc.password_reset_title') >= 0), 'modal reset aberto');
      assert.strictEqual(T.getSession().user.id, uid);
      return 'modal reset aberto';
    });

    await check('10. deep link com erro/url invalida avisa link expirado', async () => {
      modals.length = 0; toasts.length = 0;
      await Acc.handleAuthLink('hollyai://auth-callback#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
      assert.ok(toasts.includes('acc.err_link_expired'));
      assert.strictEqual(await Acc.handleAuthLink('https://evil.example/#access_token=x'), false);
      return 'erro tratado';
    });

    await check('11. sessao expirada com refresh invalido limpa auth e sinaliza sync', async () => {
      syncCalls.length = 0; toasts.length = 0;
      T.setSessionForTest({
        access_token: 'invalid.access.token',
        refresh_token: 'invalid-refresh-token',
        expires_at: Math.floor(Date.now() / 1000) - 100,
        user: { id: uid, email: email }, profile: null
      });
      let err = null;
      try { await T.apiFetch('/rest/v1/profiles?select=id&id=eq.' + uid, { method: 'GET' }); } catch (e) { err = e; }
      assert.ok(err && err.authExpired, 'authExpired esperado');
      assert.strictEqual(Acc.hasSession(), false);
      assert.strictEqual(localStorage.getItem('holly_auth_v1'), null);
      assert.ok(syncCalls.includes('expired'));
      assert.ok(toasts.includes('acc.session_expired'));
      assert.strictEqual(settings.customKey, 'LOCAL_SECRET_KEY');
      assert.strictEqual(settings.userName, 'QA Renomeada');
      return 'sessao limpa, dados locais intactos';
    });

    await check('12. troca de senha: senha antiga falha, nova funciona', async () => {
      await T.signIn(email, pw);
      const pw2 = 'Ac2!' + Math.random().toString(36).slice(2) + 'Bb2';
      await T.updatePassword(pw2);
      await T.signOut();
      let oldErr = null;
      try { await T.signIn(email, pw); } catch (e) { oldErr = e; }
      assert.strictEqual(oldErr && oldErr.i18nKey, 'acc.err_bad_credentials');
      await T.signIn(email, pw2);
      assert.strictEqual(Acc.hasSession(), true);
      pw = pw2;
      return 'senha trocada';
    });

    await check('13. sendRecovery chama /auth/v1/recover com redirect hollyai', async () => {
      let seen = null;
      spyHttp = async (method, url, headers, body) => {
        seen = { method, url, headers, body };
        return { status: 200, text: '{}' };
      };
      try { await T.sendRecovery('someone@example.com'); } finally { spyHttp = null; }
      assert.ok(seen);
      assert.strictEqual(seen.method, 'POST');
      assert.ok(seen.url.indexOf(BASE + '/auth/v1/recover?redirect_to=hollyai%3A%2F%2Fauth-callback') === 0, seen.url);
      assert.strictEqual(JSON.parse(seen.body).email, 'someone@example.com');
      return seen.url.slice(BASE.length);
    });

    await check('14. login do Owner devolve papel owner via my_role', async () => {
      await T.signOut();
      await T.signIn(OWNER_EMAIL, OWNER_PW);
      const prof = await T.fetchProfile();
      assert.strictEqual(prof.role, 'owner');
      assert.strictEqual(prof.email.toLowerCase(), OWNER_EMAIL);
      assert.strictEqual(prof.display_name, 'Owner');
      await T.signOut();
      return 'role=owner';
    });

    await check('15. signOut limpa sessoes do dispositivo (nao derruba dados locais)', async () => {
      assert.strictEqual(Acc.hasSession(), false);
      assert.strictEqual(localStorage.getItem('holly_auth_v1'), null);
      assert.strictEqual(settings.userName, 'QA Renomeada');
      assert.strictEqual(settings.customKey, 'LOCAL_SECRET_KEY');
      return 'ok';
    });
  } catch (e) {
    results.push({ name: 'suite: excecao inesperada', ok: false, detail: String(e && e.stack || e) });
    console.log('FAIL suite | ' + String(e && e.stack || e).slice(0, 500));
  } finally {
    // cleanup auth test user e eventual owner logout
    try { await api('DELETE', '/auth/v1/admin/users/' + (uid || ''), { key: SR, token: SR }); } catch (e) {}
    const fails = results.filter((r) => !r.ok);
    fs.mkdirSync(path.join(ROOT, 'tests/reports'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'tests/reports/account_report.json'), JSON.stringify({ when: new Date().toISOString(), total: results.length, passed: results.length - fails.length, failed: fails.length, results }, null, 2));
    console.log('\nSUMMARY ' + (results.length - fails.length) + '/' + results.length + ' passed, ' + fails.length + ' failed');
    process.exit(fails.length ? 1 : 0);
  }
})();
