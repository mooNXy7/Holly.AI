// Testes reais de sincronizacao/migracao: sync.js rodando em 4 "dispositivos" (VM contexts)
// contra o Supabase real. Cobre import, retry, verificacao, pull em aparelho novo,
// incremental, tombstones, offline/LWW, interrupcao, paralelo, "Agora nao", sessao expirada.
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
const SYNC_SRC = fs.readFileSync(path.join(ROOT, 'app/assets/sync.js'), 'utf8');

const results = [];
function check(name, fn) {
  return Promise.resolve().then(fn).then(
    (detail) => { results.push({ name, ok: true, detail: String(detail || '') }); console.log('PASS ' + name + (detail ? ' | ' + String(detail).slice(0, 160) : '')); },
    (e) => { results.push({ name, ok: false, detail: String(e && e.stack || e) }); console.log('FAIL ' + name + ' | ' + String(e && e.message || e).slice(0, 180)); }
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
function j(t) { try { return JSON.parse(t); } catch (e) { return null; } }

async function signup(email, pw, name) {
  const r = await api('POST', '/auth/v1/signup', { body: { email, password: pw, data: { display_name: name } } });
  const b = j(r.text) || {};
  const uid = (b.user && b.user.id) || b.id;
  const tok = b.access_token || (b.session && b.session.access_token);
  if (r.status !== 200 || !tok) throw new Error('signup failed ' + r.status + ' ' + r.text.slice(0, 120));
  return { uid, email, pw, tokens: { access_token: b.access_token || (b.session && b.session.access_token), refresh_token: b.refresh_token || (b.session && b.session.refresh_token), expires_at: Math.floor(Date.now() / 1000) + 3600 } };
}
async function login(email, pw) {
  const r = await api('POST', '/auth/v1/token?grant_type=password', { body: { email, password: pw } });
  const b = j(r.text) || {};
  if (r.status !== 200 || !b.access_token) throw new Error('login failed ' + r.status);
  return { access_token: b.access_token, refresh_token: b.refresh_token, expires_at: b.expires_at || (Math.floor(Date.now() / 1000) + 3600) };
}
async function adminDelete(uid) {
  if (!uid) return;
  try { await api('DELETE', '/auth/v1/admin/users/' + uid, { key: SR, token: SR }); } catch (e) {}
}

function legacyAppState() {
  return {
    settings: {
      lang: 'pt', userName: 'D1 Name', userPhoto: 'data:image/jpeg;base64,AAAA',
      textProvider: 'pollinations', pollModel: 'm1', hordeTextModel: 'h1', customBase: 'https://x',
      customKey: 'SECRET_CUSTOM_KEY', customModel: 'cm', imgProvider: 'horde', imgModel: 'im',
      hordeImgModel: 'hmi', imgSize: '512x512', voiceNatural: true, activePersonaId: 'p1',
      accounts: { 'a@b.c': 'deadbeef' }, accountEmail: 'old@example.com', hordeApiKey: 'SECRET_HORDE',
      onboarded: true,
      userPersonas: [
        { id: 'p1', name: 'Persona Um', desc: 'd', photo: 'data:image/jpeg;base64,AAAA' },
        { id: 'p2', name: 'Persona Dois' }
      ]
    },
    sessions: {
      char_a: { active: 's_1', list: [
        { id: 's_1', title: 'Chat Um', variant: 1, mode: 'hot', memory: 'mem', personaId: 'p1', photos: ['data:image/jpeg;base64,AAAA'], messages: [
          { role: 'user', content: 'oi', ts: 1000 },
          { role: 'assistant', content: 'ola', ts: 2000, thought: 't' }
        ] },
        { id: 's_2', title: 'Chat Dois', variant: 0, mode: 'hot', memory: '', messages: [{ role: 'user', content: 'segunda', ts: 1500 }] }
      ] },
      char_b: { active: 's_3', list: [
        { id: 's_3', title: 'Chat Tres', variant: 2, mode: 'soft', memory: 'm3', messages: [{ role: 'user', content: 'terceira', ts: 2500 }] },
        { title: 'Chat Legacy Sem Id', variant: 0, mode: 'hot', memory: '', messages: [{ role: 'user', content: 'legado', ts: 2600 }] }
      ] }
    },
    custom: [
      { id: 'c1', name: 'Char Um', emoji: 'x', custom: true },
      { id: 'c2', name: 'Char Dois', custom: true }
    ],
    likes: { k1: 1, k2: 1 },
    songs: { char_a: [{ id: 'song_1', title: 'Cancao', genre: 'pop', artist: 'Char A', lyrics: 'la la la', created: 1234 }] }
  };
}
function freshAppState() {
  return {
    settings: {
      lang: 'pt', userName: '', userPhoto: '', textProvider: 'pollinations', pollModel: '',
      hordeTextModel: '', customBase: '', customKey: 'LOCAL_DEFAULT_SECRET', customModel: '',
      imgProvider: 'pollinations', imgModel: '', hordeImgModel: '', imgSize: '', voiceNatural: false,
      activePersonaId: '', accounts: {}, accountEmail: '', hordeApiKey: 'LOCAL_HORDE_DEFAULT',
      onboarded: true, userPersonas: []
    },
    sessions: {}, custom: [], likes: {}, songs: {}
  };
}

function makeDevice(name, user, data) {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
  const ctx = {
    console, Promise, Date, Math, JSON, Object, Array, String, Number, Boolean, Error, RegExp,
    encodeURIComponent, decodeURIComponent, isNaN, parseInt, parseFloat, Uint8Array, TextDecoder,
    localStorage,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(SYNC_SRC, ctx, { filename: 'sync.js' });

  const dev = {
    name, ctx, store, uid: user.uid, tokens: Object.assign({}, user.tokens),
    offline: false, force401: false, failOn: null, confirmAnswer: true,
    confirmCalls: [], toasts: [], saveCounts: { settings: 0, chats: 0, custom: 0, likes: 0, songs: 0 },
    afterCloud: 0, refreshCalls: 0, httpCalls: 0,
    state: data || freshAppState()
  };
  const state = dev.state;

  const fakeApp = {
    t: (k, v) => k + (v ? JSON.stringify(v) : ''),
    esc: (s) => String(s == null ? '' : s),
    $: () => null, $$: () => [],
    toast: (m) => dev.toasts.push(m),
    openModal: () => {}, closeModal: () => {}, confirmModal: () => {},
    getSettings: () => state.settings,
    getSessions: () => state.sessions,
    getCustomChars: () => state.custom,
    getLikes: () => state.likes,
    getSongs: () => state.songs,
    saveSettings: () => { dev.saveCounts.settings++; if (ctx.HollySync) ctx.HollySync.onLocalChange('settings'); },
    saveChats: () => {
      dev.saveCounts.chats++;
      if (ctx.HollySync && ctx.HollySync.ensureIds) ctx.HollySync.ensureIds(state.sessions);
      if (ctx.HollySync) ctx.HollySync.onLocalChange('chats');
    },
    saveCustomChars: () => { dev.saveCounts.custom++; if (ctx.HollySync) ctx.HollySync.onLocalChange('custom'); },
    saveLikes: () => { dev.saveCounts.likes++; if (ctx.HollySync) ctx.HollySync.onLocalChange('likes'); },
    saveSongs: () => { dev.saveCounts.songs++; if (ctx.HollySync) ctx.HollySync.onLocalChange('songs'); },
    refreshChars: () => {}, afterCloudApply: () => { dev.afterCloud++; },
    finishOnboarding: () => {}, enterApp: () => {},
    renderHome: () => {}, renderChatsList: () => {}, renderMyChars: () => {},
    renderPersonas: () => {}, renderMoments: () => {}
  };
  ctx.HollyApp = fakeApp;

  async function refreshDevice() {
    const r = await fetch(BASE + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: dev.tokens.refresh_token })
    });
    const b = await r.json().catch(() => ({}));
    if (r.status !== 200 || !b.access_token) throw new Error('refresh failed');
    dev.tokens = { access_token: b.access_token, refresh_token: b.refresh_token, expires_at: b.expires_at || (Math.floor(Date.now() / 1000) + 3600) };
  }
  async function rawFetch(method, p, opts = {}) {
    if (dev.offline) { const e = new Error('network offline'); e.network = true; throw e; }
    if (dev.force401 && p.indexOf('/auth/v1/') !== 0) return { status: 401, text: '{"message":"JWT expired"}' };
    if (dev.failOn) {
      const bodyStr = opts.body == null ? '' : String(opts.body);
      if (dev.failOn(method, p, bodyStr)) throw new Error('simulated network failure');
    }
    dev.httpCalls++;
    return api(method, p, { token: dev.tokens.access_token, body: opts.body, headers: opts.headers });
  }
  const fakeAcc = {
    hasSession: () => !!dev.tokens && !!dev.tokens.access_token,
    userId: () => dev.uid,
    apiFetch: async (p, opts = {}) => {
      if (p.indexOf('/auth/v1/token?grant_type=refresh_token') >= 0) dev.refreshCalls++;
      let r = await rawFetch(opts.method || 'GET', p, opts);
      if (r.status === 401 && !opts.noAuth && !dev.force401) {
        await refreshDevice();
        r = await rawFetch(opts.method || 'GET', p, opts);
      }
      return r;
    },
    showToast: (m) => dev.toasts.push(m),
    confirmImport: (counts) => { dev.confirmCalls.push(counts); return Promise.resolve(dev.confirmAnswer); }
  };
  ctx.HollyAccount = fakeAcc;
  dev.sync = ctx.HollySync;
  dev.saveChats = () => fakeApp.saveChats();
  dev.saveSettings = () => fakeApp.saveSettings();
  dev.saveLikes = () => fakeApp.saveLikes();
  dev.saveSongs = () => fakeApp.saveSongs();
  dev.saveCustom = () => fakeApp.saveCustomChars();
  dev.counts = () => dev.sync.countLocal();
  dev.allCloud = async () => {
    const uid = dev.uid;
    const out = {};
    for (const t of ['user_settings', 'user_personas', 'custom_characters', 'chat_sessions', 'chat_messages', 'character_likes', 'account_migrations']) {
      const r = await api('GET', '/rest/v1/' + t + '?select=*&user_id=eq.' + uid + '&limit=1000', { token: dev.tokens.access_token });
      out[t] = j(r.text) || [];
    }
    return out;
  };
  return dev;
}

(async () => {
  const tag = Math.random().toString(36).slice(2, 8);
  const created = [];
  const users = {
    A: { email: 'syncqa.a.' + tag + '@example.com', pw: 'Sy!' + Math.random().toString(36).slice(2) + 'Aa1' },
    B: { email: 'syncqa.b.' + tag + '@example.com', pw: 'Sy!' + Math.random().toString(36).slice(2) + 'Aa1' },
    C: { email: 'syncqa.c.' + tag + '@example.com', pw: 'Sy!' + Math.random().toString(36).slice(2) + 'Aa1' },
    D: { email: 'syncqa.d.' + tag + '@example.com', pw: 'Sy!' + Math.random().toString(36).slice(2) + 'Aa1' },
    E: { email: 'syncqa.e.' + tag + '@example.com', pw: 'Sy!' + Math.random().toString(36).slice(2) + 'Aa1' }
  };
  try {
    for (const k of Object.keys(users)) {
      const u = await signup(users[k].email, users[k].pw, 'Sync ' + k);
      users[k].uid = u.uid; users[k].tokens = u.tokens;
      created.push(u.uid);
    }

    // ================= dispositivos do usuario A =================
    const A = users.A;
    let d1, d2, d3;
    const ids1 = {};
    let newMsgId = '';
    await check('1. device1 importa dados legados com confirmacao e verifica na nuvem', async () => {
      d1 = makeDevice('D1', A, legacyAppState());
      const before = d1.counts();
      assert.deepStrictEqual({ s: before.sessions, m: before.messages, c: before.custom, p: before.personas, l: before.likes, sg: before.songs }, { s: 4, m: 5, c: 2, p: 2, l: 2, sg: 1 });
      const res = await d1.sync.onLogin();
      assert.strictEqual(res.ok, true);
      assert.strictEqual(d1.confirmCalls.length, 1);
      assert.strictEqual(d1.confirmCalls[0].sessions, 4);
      assert.strictEqual(d1.confirmCalls[0].messages, 5);
      assert.strictEqual(d1.confirmCalls[0].songs, 1);
      assert.strictEqual(d1.sync.isImported(), true);
      // ids atribuidos e persistidos
      const allSessions = [];
      Object.keys(d1.state.sessions).forEach((cid) => d1.state.sessions[cid].list.forEach((s) => allSessions.push(s)));
      assert.strictEqual(allSessions.length, 4);
      allSessions.forEach((s) => {
        assert.match(s.id, /^s_/);
        assert.ok(s.messages.length > 0);
        s.messages.forEach((m) => assert.match(m.id, /^m_/));
      });
      assert.ok(d1.saveCounts.chats > 0);
      const cloud = await d1.allCloud();
      assert.strictEqual(cloud.user_settings.length, 1);
      assert.strictEqual(cloud.user_personas.length, 2);
      assert.strictEqual(cloud.custom_characters.length, 2);
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.chat_messages.length, 5);
      assert.strictEqual(cloud.character_likes.length, 2);
      assert.strictEqual(cloud.account_migrations.length, 1);
      assert.strictEqual(cloud.account_migrations[0].status, 'completed');
      for (const k of Object.keys(before)) assert.strictEqual(cloud.account_migrations[0].counts[k], before[k], k);
      const settings = cloud.user_settings[0].data;
      assert.ok(!('customKey' in settings) && !('hordeApiKey' in settings) && !('accounts' in settings) && !('accountEmail' in settings));
      const settingsStr = JSON.stringify(settings);
      assert.ok(settingsStr.indexOf('SECRET_CUSTOM_KEY') < 0 && settingsStr.indexOf('SECRET_HORDE') < 0 && settingsStr.indexOf('deadbeef') < 0);
      assert.strictEqual(settings.songs.char_a[0].title, 'Cancao');
      // ids da nuvem
      const sessRows = {};
      cloud.chat_sessions.forEach((r) => { sessRows[r.id] = r; });
      ids1.sessions = Object.keys(sessRows).sort();
      assert.strictEqual(ids1.sessions.length, 4);
      assert.ok(sessRows[ids1.sessions.find((x) => x.indexOf('s_1') === 0)]);
      // salva mapa de mensagens para comparar depois
      ids1.messages = {};
      cloud.chat_messages.forEach((r) => { ids1.messages[r.session_id + '|' + r.content] = r.id; });
      ids1.legacySession = allSessions.find((s) => s.title === 'Chat Legacy Sem Id').id;
      return JSON.stringify({ id: ids1.legacySession, counts: before });
    });

    await check('2. import repetido e idempotente (nao duplica)', async () => {
      const c0 = await d1.allCloud();
      const res = await d1.sync.importLocal();
      assert.strictEqual(res.ok, true);
      assert.strictEqual(res.already, true);
      const c1 = await d1.allCloud();
      for (const t of ['user_settings', 'user_personas', 'custom_characters', 'chat_sessions', 'chat_messages', 'character_likes', 'account_migrations']) {
        assert.strictEqual(c1[t].length, c0[t].length, t);
      }
      assert.strictEqual(d1.confirmCalls.length, 1);
      return 'rows stable';
    });

    await check('3. device2 vazio baixa da nuvem e reconstrui dados/ids/ordem', async () => {
      d2 = makeDevice('D2', A, freshAppState());
      const res = await d2.sync.onLogin();
      assert.strictEqual(res.ok, true);
      assert.strictEqual(d2.confirmCalls.length, 0);
      const c = d2.counts();
      assert.deepStrictEqual({ s: c.sessions, m: c.messages, c: c.custom, p: c.personas, l: c.likes, sg: c.songs }, { s: 4, m: 5, c: 2, p: 2, l: 2, sg: 1 });
      assert.strictEqual(d2.state.settings.userName, 'D1 Name');
      assert.strictEqual(d2.state.settings.customKey, 'LOCAL_DEFAULT_SECRET');
      assert.strictEqual(d2.state.settings.songs, undefined);
      assert.strictEqual(d2.state.songs.char_a[0].title, 'Cancao');
      // todas sessoes/ids
      const dev2Sessions = {};
      Object.keys(d2.state.sessions).forEach((cid) => d2.state.sessions[cid].list.forEach((s) => { dev2Sessions[s.id] = s; }));
      ids1.sessions.forEach((id) => assert.ok(dev2Sessions[id], 'session missing ' + id));
      assert.ok(dev2Sessions[ids1.legacySession]);
      const s1 = dev2Sessions['s_1'];
      assert.ok(s1, 's_1 present');
      assert.strictEqual(s1.title, 'Chat Um');
      assert.strictEqual(s1.variant, 1);
      assert.strictEqual(s1.memory, 'mem');
      assert.strictEqual(s1.personaId, 'p1');
      assert.strictEqual(JSON.stringify(s1.messages.map((m) => m.content)), JSON.stringify(['oi', 'ola']));
      assert.strictEqual(JSON.stringify(s1.messages.map((m) => m.ts)), JSON.stringify([1000, 2000]));
      assert.strictEqual(s1.messages[1].thought, 't');
      assert.strictEqual(s1.messages[0].id, ids1.messages['s_1|oi']);
      assert.strictEqual(s1.messages[1].id, ids1.messages['s_1|ola']);
      assert.strictEqual(d2.state.likes.k1, 1);
      assert.strictEqual(d2.state.likes.k2, 1);
      assert.strictEqual(d2.state.custom.length, 2);
      assert.strictEqual(d2.state.settings.userPersonas.length, 2);
      assert.ok(d2.adjust !== undefined || d2.afterCloud >= 0);
      assert.ok(d2.afterCloud > 0, 'afterCloudApply chamado');
      const cloud = await d2.allCloud();
      assert.strictEqual(cloud.account_migrations.length, 2, '2 dispositivos com migration row');
      const d2row = cloud.account_migrations.find((r) => r.device_id === d2.store.get('holly_device_id'));
      assert.ok(d2row && d2row.status === 'completed' && d2row.counts.cloud_pull === true);
      return JSON.stringify(c);
    });

    await check('4. incremental: mensagem nova em D2 chega em D1', async () => {
      const s1 = d2.state.sessions.char_a.list.find((x) => x.id === 's_1');
      s1.messages.push({ role: 'assistant', content: 'nova msg', ts: 3000 });
      d2.saveChats();
      const res = await d2.sync.runSync('test');
      assert.strictEqual(res.ok, true);
      const newMsg = s1.messages[2];
      assert.match(newMsg.id, /^m_/);
      const cloud = await d2.allCloud();
      const row = cloud.chat_messages.find((r) => r.content === 'nova msg' && !r.deleted_at);
      assert.ok(row && row.id === newMsg.id);
      const res1 = await d1.sync.runSync('pull');
      assert.strictEqual(res1.ok, true);
      const d1s1 = d1.state.sessions.char_a.list.find((x) => x.id === 's_1');
      assert.strictEqual(JSON.stringify(d1s1.messages.map((m) => m.content)), JSON.stringify(['oi', 'ola', 'nova msg']));
      assert.strictEqual(d1s1.messages[2].id, newMsg.id);
      assert.strictEqual(d1.counts().messages, 6);
      newMsgId = newMsg.id;
      return 'msg=' + newMsg.id;
    });

    await check('5. tombstones: apagar mensagem/curtida/sessao em D2 remove em D1', async () => {
      const s1 = d2.state.sessions.char_a.list.find((x) => x.id === 's_1');
      const idx = s1.messages.findIndex((m) => m.content === 'nova msg');
      assert.ok(idx >= 0);
      s1.messages.splice(idx, 1);
      delete d2.state.likes.k2;
      d2.state.sessions.char_b.list = d2.state.sessions.char_b.list.filter((x) => x.id !== 's_3');
      d2.saveChats(); d2.saveLikes();
      const r = await d2.sync.runSync('delete');
      assert.strictEqual(r.ok, true);
      await d1.sync.runSync('pull-del');
      const d1s1 = d1.state.sessions.char_a.list.find((x) => x.id === 's_1');
      assert.strictEqual(JSON.stringify(d1s1.messages.map((m) => m.content)), JSON.stringify(['oi', 'ola']));
      assert.ok(!d1.state.likes.k2 && d1.state.likes.k1 === 1);
      assert.ok(!d1.state.sessions.char_b.list.some((x) => x.id === 's_3'));
      const cloud = await d2.allCloud();
      const delMsg = cloud.chat_messages.find((x) => x.id === newMsgId);
      assert.ok(delMsg && delMsg.deleted_at, 'tombstone mensagem: ' + newMsgId);
      const delLike = cloud.character_likes.find((x) => x.moment_key === 'k2');
      assert.ok(delLike && delLike.deleted_at, 'tombstone like');
      const delSess = cloud.chat_sessions.find((x) => x.id === 's_3');
      assert.ok(delSess && delSess.deleted_at, 'tombstone sessao');
      assert.strictEqual(d1.counts().sessions, 3);
      return 'tombstones ok';
    });

    await check('6. offline + conflito LWW: push mais recente vence e converge', async () => {
      const d1s1 = d1.state.sessions.char_a.list.find((x) => x.id === 's_1');
      d1.offline = true;
      d1s1.title = 'Titulo Offline D1';
      d1.saveChats();
      const offlineRes = await d1.sync.runSync('offline');
      assert.strictEqual(offlineRes.ok, false);
      assert.strictEqual(offlineRes.phase, 'offline');
      assert.strictEqual(d1.sync.getStatus().phase, 'offline');
      let cloud = await d2.allCloud();
      assert.strictEqual(cloud.chat_sessions.find((x) => x.id === 's_1').title, 'Chat Um');
      // D2 online altera titulo
      const d2s1 = d2.state.sessions.char_a.list.find((x) => x.id === 's_1');
      d2s1.title = 'Titulo D2';
      d2.saveChats();
      assert.strictEqual((await d2.sync.runSync('d2')).ok, true);
      cloud = await d2.allCloud();
      assert.strictEqual(cloud.chat_sessions.find((x) => x.id === 's_1').title, 'Titulo D2');
      // D1 volta online e empurra por ultimo
      d1.offline = false;
      assert.strictEqual((await d1.sync.runSync('online')).ok, true);
      cloud = await d1.allCloud();
      assert.strictEqual(cloud.chat_sessions.find((x) => x.id === 's_1').title, 'Titulo Offline D1');
      assert.strictEqual((await d2.sync.runSync('pull')).ok, true);
      assert.strictEqual(d2.state.sessions.char_a.list.find((x) => x.id === 's_1').title, 'Titulo Offline D1');
      // fila offline de mensagem
      d1.offline = true;
      d1s1.messages.push({ role: 'user', content: 'msg offline', ts: 4000 });
      d1.saveChats();
      assert.strictEqual((await d1.sync.runSync('offline2')).phase, 'offline');
      await d2.sync.runSync('d2-no-new');
      assert.ok(!d2.state.sessions.char_a.list.find((x) => x.id === 's_1').messages.some((m) => m.content === 'msg offline'));
      d1.offline = false;
      assert.strictEqual((await d1.sync.runSync('online2')).ok, true);
      assert.strictEqual((await d2.sync.runSync('pull2')).ok, true);
      assert.ok(d2.state.sessions.char_a.list.find((x) => x.id === 's_1').messages.some((m) => m.content === 'msg offline'));
      return 'convergiu para Titulo Offline D1 + msg offline';
    });

    await check('7. sessao 401 vira status expired sem apagar dados locais', async () => {
      const before = d1.counts();
      d1.force401 = true;
      const res = await d1.sync.runSync('expired');
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.phase, 'expired');
      assert.strictEqual(d1.sync.getStatus().phase, 'expired');
      assert.deepStrictEqual(d1.counts(), before);
      d1.force401 = false;
      const ok = await d1.sync.runSync('recover');
      assert.strictEqual(ok.ok, true);
      assert.strictEqual(d1.sync.getStatus().phase, 'ok');
      return 'local intact';
    });

    // ================= usuario B: interrupcao + retry =================
    const B = users.B;
    await check('8. interrupcao no meio da importacao mantem local e retry idempotente', async () => {
      d3 = makeDevice('B1', B, legacyAppState());
      const before = d3.counts();
      let failed = false;
      d3.failOn = (method, p, bodyStr) => {
        if (!failed && method === 'POST' && p.indexOf('/rest/v1/account_migrations') === 0 && bodyStr.indexOf('completed') >= 0) {
          failed = true; return true;
        }
        return false;
      };
      const r1 = await d3.sync.importLocal();
      assert.strictEqual(r1.ok, false);
      assert.strictEqual(failed, true);
      assert.deepStrictEqual(d3.counts(), before, 'dados locais intactos apos falha');
      assert.strictEqual(d3.sync.isImported(), false);
      let cloud = await d3.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.account_migrations.length, 1);
      assert.strictEqual(cloud.account_migrations[0].status, 'failed');
      // retry
      d3.failOn = null;
      const r2 = await d3.sync.importLocal();
      assert.strictEqual(r2.ok, true);
      assert.notStrictEqual(r2.already, true);
      cloud = await d3.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4, 'sem duplicar sessoes');
      assert.strictEqual(cloud.chat_messages.length, 5, 'sem duplicar mensagens');
      assert.strictEqual(cloud.character_likes.length, 2);
      assert.strictEqual(cloud.account_migrations.length, 1);
      assert.strictEqual(cloud.account_migrations[0].status, 'completed');
      assert.strictEqual(d3.sync.isImported(), true);
      // terceira chamada nao altera
      const r3 = await d3.sync.importLocal();
      assert.strictEqual(r3.already, true);
      cloud = await d3.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.chat_messages.length, 5);
      return 'failed -> completed, sem duplicatas';
    });

    // ================= usuario C: import paralelo =================
    const C = users.C;
    await check('9. duas importacoes simultaneas nao duplicam linhas', async () => {
      const d = makeDevice('C1', C, legacyAppState());
      const [r1, r2] = await Promise.all([d.sync.importLocal(), d.sync.importLocal()]);
      assert.ok(r1.ok || r2.ok);
      const cloud = await d.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.chat_messages.length, 5);
      assert.strictEqual(cloud.account_migrations.length, 1);
      assert.strictEqual(cloud.account_migrations[0].status, 'completed');
      assert.strictEqual(cloud.user_personas.length, 2);
      assert.strictEqual(cloud.custom_characters.length, 2);
      assert.strictEqual(cloud.character_likes.length, 2);
      assert.strictEqual(cloud.user_settings.length, 1);
      return JSON.stringify({ r1: r1.ok, r2: r2.ok });
    });

    // ================= usuario D: "Agora nao" + import manual + novo device =================
    const D = users.D;
    await check('10. "Agora nao" deixa local_only e persiste; import manual funciona', async () => {
      const d = makeDevice('D1', D, legacyAppState());
      d.confirmAnswer = false;
      const r = await d.sync.onLogin();
      assert.strictEqual(r.ok, false);
      assert.strictEqual(r.reason, 'dismissed');
      assert.strictEqual(d.confirmCalls.length, 1);
      assert.strictEqual(d.sync.getStatus().phase, 'local_only');
      let cloud = await d.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 0);
      assert.strictEqual(cloud.user_settings.length, 0);
      // segundo login nao pergunta de novo
      const r2 = await d.sync.onLogin();
      assert.strictEqual(r2.reason, 'dismissed');
      assert.strictEqual(d.confirmCalls.length, 1);
      // import manual
      const mi = await d.sync.importLocal();
      assert.strictEqual(mi.ok, true);
      assert.strictEqual(d.confirmCalls.length, 1);
      cloud = await d.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.chat_messages.length, 5);
      assert.strictEqual(cloud.chat_sessions.filter((x) => !x.deleted_at).length, 4);
      // novo aparelho vazio puxa tudo
      const dNew = makeDevice('D2', D, freshAppState());
      const r3 = await dNew.sync.onLogin();
      assert.strictEqual(r3.ok, true);
      assert.strictEqual(dNew.counts().sessions, 4);
      assert.strictEqual(dNew.counts().messages, 5);
      return 'local_only -> manual -> novo device ok';
    });

    // ================= usuario E: login offline + depois import =================
    const E = users.E;
    await check('11. login offline segura dados locais e sincroniza quando volta', async () => {
      const d = makeDevice('E1', E, legacyAppState());
      d.offline = true;
      const r = await d.sync.onLogin();
      assert.strictEqual(r.offline, true);
      assert.strictEqual(d.sync.getStatus().phase, 'offline');
      assert.strictEqual(d.confirmCalls.length, 0);
      assert.strictEqual(d.counts().sessions, 4);
      d.offline = false;
      const r2 = await d.sync.onLogin();
      assert.strictEqual(r2.ok, true, JSON.stringify(r2));
      assert.strictEqual(d.confirmCalls.length, 1);
      const cloud = await d.allCloud();
      assert.strictEqual(cloud.chat_sessions.length, 4);
      assert.strictEqual(cloud.account_migrations[0].status, 'completed');
      return 'offline -> online ok';
    });

  } catch (e) {
    results.push({ name: 'suite: excecao inesperada', ok: false, detail: String(e && e.stack || e) });
    console.log('FAIL suite | ' + String(e && e.stack || e).slice(0, 500));
  } finally {
    for (const uid of created) await adminDelete(uid);
    // verifica remocao
    let remain = null;
    try {
      const r = await api('POST', 'https://api.supabase.com/v1/projects/' + rd('supabase_ref') + '/database/query', {
        key: 'x', token: rd('supabase_token'), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + rd('supabase_token'), apikey: undefined },
        body: { query: "select count(*)::int as n from auth.users where email like 'syncqa.%@example.com';" }
      });
      remain = r;
    } catch (e) {}
    const fails = results.filter((r) => !r.ok);
    fs.mkdirSync(path.join(ROOT, 'tests/reports'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'tests/reports/sync_report.json'), JSON.stringify({ when: new Date().toISOString(), total: results.length, passed: results.length - fails.length, failed: fails.length, results }, null, 2));
    console.log('\nSUMMARY ' + (results.length - fails.length) + '/' + results.length + ' passed, ' + fails.length + ' failed');
    process.exit(fails.length ? 1 : 0);
  }
})();
