// Holly.Ai — sincronizacao incremental local <-> Supabase (offline-first, LWW por updated_at).
// Segredos (chaves de API, hashes de senha local, tokens) nunca entram no snapshot.
(function () {
  'use strict';

  var SYNC_KEY = 'holly_sync_v1';
  var DEVICE_KEY = 'holly_device_id';
  var SKIP_KEY = 'holly_mig_skip_v1';
  var SETTINGS_KEYS = [
    'lang', 'userName', 'userPhoto', 'textProvider', 'pollModel', 'hordeTextModel',
    'customBase', 'customModel', 'imgProvider', 'imgModel', 'hordeImgModel',
    'imgSize', 'voiceNatural', 'activePersonaId'
  ];
  var TABLE_CONFLICT = {
    user_settings: 'user_id',
    account_migrations: 'user_id,device_id',
    user_personas: 'user_id,id',
    custom_characters: 'user_id,id',
    chat_sessions: 'user_id,id',
    chat_messages: 'user_id,session_id,id',
    character_likes: 'user_id,moment_key'
  };

  var state = loadState();
  var status = { phase: 'idle', lastOk: 0, lastError: '', localOnly: false, expired: false };
  var applying = false;
  var syncPromise = null;
  var debounceTimer = null;
  var pollTimer = null;
  var listenersBound = false;

  function app() { return window.HollyApp; }
  function acc() { return window.HollyAccount; }
  function t(k, v) { return app() ? app().t(k, v) : k; }
  function nowIso() { return new Date().toISOString(); }
  function rand(n) { return Math.random().toString(36).slice(2, 2 + n); }

  function readJSON(key, fallback) {
    try { var raw = localStorage.getItem(key); if (!raw) return fallback; var v = JSON.parse(raw); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function emptyFp() { return { settings: '', personas: {}, custom: {}, sessions: {}, messages: {}, likes: {} }; }
  function emptyState() {
    return { userId: '', lastPullAt: '', fp: emptyFp(), initialized: false, imported: false, localOnly: false };
  }
  function loadState() {
    var raw = readJSON(SYNC_KEY, null);
    var st = emptyState();
    if (raw && typeof raw === 'object') {
      Object.keys(st).forEach(function (k) { if (raw[k] !== undefined) st[k] = raw[k]; });
      if (!st.fp || typeof st.fp !== 'object') st.fp = emptyFp();
      Object.keys(emptyFp()).forEach(function (k) { if (st.fp[k] === undefined) st.fp[k] = emptyFp()[k]; });
    }
    return st;
  }
  function saveState() { writeJSON(SYNC_KEY, state); }

  function getDeviceId() {
    var id = '';
    try { id = localStorage.getItem(DEVICE_KEY) || ''; } catch (e) {}
    if (!id) {
      id = 'dev_' + Date.now().toString(36) + '_' + rand(10);
      try { localStorage.setItem(DEVICE_KEY, id); } catch (e) {}
    }
    return id;
  }
  function skipMap() { var m = readJSON(SKIP_KEY, {}); return (m && typeof m === 'object') ? m : {}; }
  function skipKey() { return (acc() && acc().userId() || '') + '|' + getDeviceId(); }
  function isDismissed() { return !!skipMap()[skipKey()]; }
  function markDismissed() { var m = skipMap(); m[skipKey()] = Date.now(); writeJSON(SKIP_KEY, m); }
  function clearDismissed() { var m = skipMap(); delete m[skipKey()]; writeJSON(SKIP_KEY, m); }

  // ---------- canonical hashing ----------
  function canon(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(canon);
    var out = {};
    Object.keys(v).sort().forEach(function (k) {
      if (v[k] !== undefined) out[k] = canon(v[k]);
    });
    return out;
  }
  function hash(v) {
    var s;
    try { s = JSON.stringify(canon(v)); } catch (e) { s = String(v); }
    if (s === undefined) s = '';
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36) + ':' + s.length;
  }
  function mapFp(map) {
    var out = {};
    Object.keys(map || {}).forEach(function (k) { out[k] = hash(map[k]); });
    return out;
  }
  function fingerprints(ds) {
    return {
      settings: hash(ds.settings),
      personas: mapFp(ds.personas),
      custom: mapFp(ds.custom),
      sessions: mapFp(ds.sessions),
      messages: mapFp(ds.messages),
      likes: mapFp(ds.likes)
    };
  }

  // ---------- local ids + payload builders ----------
  function ensureIds(sessions) {
    var changed = false;
    Object.keys(sessions || {}).forEach(function (cid) {
      var rec = sessions[cid];
      if (!rec || !Array.isArray(rec.list)) return;
      rec.list.forEach(function (s) {
        if (!s) return;
        if (!s.id) { s.id = 's_' + (s.created || Date.now()) + '_' + rand(4); changed = true; }
        (s.messages || []).forEach(function (m) {
          if (m && !m.id) {
            m.id = 'm_' + (m.ts || Date.now()) + '_' + rand(5);
            changed = true;
          }
        });
      });
    });
    return changed;
  }

  function sessionPayload(cid, s) {
    var photos = [];
    if (Array.isArray(s.photos)) {
      s.photos.forEach(function (ph) {
        var c = capImage(ph);
        if (c && photos.length < 4) photos.push(c);
      });
    }
    return {
      id: s.id,
      character_id: cid,
      title: s.title || '',
      variant: parseInt(s.variant, 10) || 0,
      mode: s.mode || 'hot',
      memory: s.memory || '',
      persona_id: (s.personaId != null && s.personaId !== '') ? String(s.personaId) : null,
      photos: photos
    };
  }
  var MAX_IMG_CHARS = 220000;
  function capImage(v) {
    if (typeof v !== 'string') return v;
    if (v.indexOf('data:') === 0 && v.length > MAX_IMG_CHARS) return '';
    return v;
  }
  function capDataImages(obj) {
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (typeof v === 'string' && v.indexOf('data:') === 0) obj[k] = capImage(v);
    });
    return obj;
  }
  function messagePayload(sid, m) {
    var data = {};
    Object.keys(m).forEach(function (k) {
      if (['id', 'role', 'type', 'content', 'prompt', 'thought', 'ts'].indexOf(k) >= 0) return;
      var v = m[k];
      if (v === undefined || v === null) return;
      data[k] = v;
    });
    capDataImages(data);
    return {
      id: m.id,
      session_id: sid,
      role: m.role || 'assistant',
      type: m.type || null,
      content: m.content == null ? '' : String(m.content),
      prompt: m.prompt == null ? null : String(m.prompt),
      thought: m.thought == null ? null : String(m.thought),
      ts: m.ts == null ? null : Number(m.ts),
      data: data
    };
  }
  function pickSettings(S, sessions, songs) {
    var out = {};
    SETTINGS_KEYS.forEach(function (k) {
      if (S[k] !== undefined) out[k] = S[k];
    });
    var vs = {};
    Object.keys(songs || {}).forEach(function (cid) {
      var arr = songs[cid];
      if (!Array.isArray(arr) || !arr.length) return;
      vs[cid] = arr.slice(0, 20).map(function (song) {
        if (!song || typeof song !== 'object') return song;
        var cp = Object.assign({}, song);
        capDataImages(cp);
        if (typeof cp.lyrics === 'string' && cp.lyrics.length > 6000) cp.lyrics = cp.lyrics.slice(0, 6000);
        if (typeof cp.title === 'string' && cp.title.length > 160) cp.title = cp.title.slice(0, 160);
        return cp;
      });
    });
    if (Object.keys(vs).length) out.songs = vs;
    var act = {};
    Object.keys(sessions || {}).forEach(function (cid) {
      var rec = sessions[cid];
      if (rec && Array.isArray(rec.list)) {
        act[cid] = rec.active || ((rec.list[rec.list.length - 1] || {}).id || '');
      }
    });
    out.active_sessions = act;
    return out;
  }
  function buildDataset() {
    var A = app();
    var S = A.getSettings();
    var sessions = A.getSessions();
    if (ensureIds(sessions)) { try { A.saveChats(); } catch (e) {} }
    var songs = (A.getSongs ? A.getSongs() : {}) || {};
    var ds = { settings: pickSettings(S, sessions, songs), personas: {}, custom: {}, sessions: {}, messages: {}, likes: {} };
    (S.userPersonas || []).forEach(function (p) {
      if (!p || !p.id) return;
      var copy = capDataImages(Object.assign({}, p)); delete copy.id;
      ds.personas[p.id] = { id: p.id, data: copy };
    });
    A.getCustomChars().forEach(function (c) {
      if (!c || !c.id) return;
      var copy = capDataImages(Object.assign({}, c)); delete copy.id;
      ds.custom[c.id] = { id: c.id, data: copy };
    });
    Object.keys(sessions).forEach(function (cid) {
      var rec = sessions[cid];
      if (!rec || !Array.isArray(rec.list)) return;
      rec.list.forEach(function (s) {
        if (!s || !s.id) return;
        ds.sessions[s.id] = sessionPayload(cid, s);
        (s.messages || []).forEach(function (m) {
          if (!m || !m.id) return;
          ds.messages[s.id + '\n' + m.id] = messagePayload(s.id, m);
        });
      });
    });
    var likes = A.getLikes();
    Object.keys(likes).forEach(function (k) {
      if (likes[k]) ds.likes[k] = { moment_key: k };
    });
    return ds;
  }

  function countLocal() {
    var A = app();
    var sessions = A.getSessions();
    var sCount = 0, mCount = 0;
    Object.keys(sessions).forEach(function (cid) {
      var rec = sessions[cid];
      if (!rec || !Array.isArray(rec.list)) return;
      rec.list.forEach(function (s) {
        if (!s) return;
        var n = (s.messages || []).length;
        if (n > 0) { sCount++; mCount += n; }
      });
    });
    var songsMap = (A.getSongs ? A.getSongs() : {}) || {};
    var songCount = 0;
    Object.keys(songsMap).forEach(function (k) { if (Array.isArray(songsMap[k])) songCount += songsMap[k].length; });
    return {
      sessions: sCount,
      messages: mCount,
      custom: A.getCustomChars().length,
      personas: (A.getSettings().userPersonas || []).length,
      likes: Object.keys(A.getLikes()).length,
      songs: songCount
    };
  }
  function localHasData() {
    var c = countLocal();
    return c.sessions > 0 || c.messages > 0 || c.custom > 0 || c.personas > 0 || c.likes > 0 || c.songs > 0;
  }

  // ---------- REST helpers ----------
  function isNetworkError(e) {
    if (!e) return false;
    if (e.network) return true;
    var m = String(e.message || e || '').toLowerCase();
    return /unknownhost|socket|connect|network|timeout|unreachable|native bridge|offline|failed to connect/.test(m);
  }
  function chunks(rows, maxCount, maxBytes) {
    var out = [], cur = [], size = 0;
    rows.forEach(function (r) {
      var s = 0;
      try { s = JSON.stringify(r).length; } catch (e) {}
      if (cur.length && (cur.length >= maxCount || size + s > maxBytes)) {
        out.push(cur); cur = []; size = 0;
      }
      cur.push(r); size += s;
    });
    if (cur.length) out.push(cur);
    return out;
  }
  async function restUpsert(table, rows) {
    var A = acc();
    if (!rows || !rows.length) return;
    var uid = A.userId();
    var conflict = TABLE_CONFLICT[table] || 'user_id';
    var batches = chunks(rows.map(function (r) { return Object.assign({ user_id: uid }, r); }), 80, 1600000);
    for (var i = 0; i < batches.length; i++) {
      var resp = await A.apiFetch('/rest/v1/' + table + '?on_conflict=' + conflict, {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(batches[i])
      });
      if (resp.status < 200 || resp.status >= 300) {
        throw new Error('upsert_' + table + '_http_' + resp.status + '_' + String(resp.text || '').slice(0, 180));
      }
    }
  }
  async function restFetchAll(table, since) {
    var A = acc();
    var uid = A.userId();
    var out = [], off = 0, limit = 500;
    while (true) {
      var q = '/rest/v1/' + table + '?select=*&user_id=eq.' + encodeURIComponent(uid) +
        (since ? '&updated_at=gt.' + encodeURIComponent(since) : '') +
        '&order=updated_at.asc&limit=' + limit + '&offset=' + off;
      var resp = await A.apiFetch(q, { method: 'GET' });
      if (resp.status === 401) { var ae = new Error('auth'); ae.auth = true; throw ae; }
      if (resp.status < 200 || resp.status >= 300) throw new Error('pull_' + table + '_http_' + resp.status);
      var arr = [];
      try { arr = JSON.parse(resp.text || '[]'); } catch (e) { arr = []; }
      if (!Array.isArray(arr) || !arr.length) break;
      out = out.concat(arr);
      if (arr.length < limit) break;
      off += arr.length;
      if (off > 50000) break;
    }
    return out;
  }

  // ---------- push ----------
  var TOMBSTONE = {
    personas: function (k, ts) { return { id: k, data: {}, deleted_at: ts }; },
    custom: function (k, ts) { return { id: k, data: {}, deleted_at: ts }; },
    sessions: function (k, ts) { return { id: k, character_id: '', title: '', variant: 0, mode: 'hot', memory: '', photos: [], deleted_at: ts }; },
    messages: function (k, ts) {
      var parts = k.split('\n');
      return { session_id: parts[0], id: parts[1], role: '', content: '', deleted_at: ts };
    },
    likes: function (k, ts) { return { moment_key: k, deleted_at: ts }; }
  };
  function tableFor(kind) {
    return {
      personas: 'user_personas', custom: 'custom_characters', sessions: 'chat_sessions',
      messages: 'chat_messages', likes: 'character_likes'
    }[kind];
  }
  function rowFromPayload(kind, payload) {
    if (kind === 'personas') return { id: payload.id, data: payload.data };
    if (kind === 'custom') return { id: payload.id, data: payload.data };
    if (kind === 'sessions') return payload;
    if (kind === 'messages') {
      return {
        session_id: payload.session_id, id: payload.id, role: payload.role, type: payload.type,
        content: payload.content, prompt: payload.prompt, thought: payload.thought, ts: payload.ts, data: payload.data
      };
    }
    if (kind === 'likes') return { moment_key: payload.moment_key };
    return payload;
  }
  async function pushMap(kind, dsMap, prevFp, force) {
    var meta = { pushed: {}, removed: [] };
    var rows = [];
    var ts = nowIso();
    Object.keys(dsMap).forEach(function (k) {
      var h = hash(dsMap[k]);
      if (force || prevFp[k] !== h) {
        rows.push(rowFromPayload(kind, dsMap[k]));
        meta.pushed[k] = h;
      }
    });
    if (!force) {
      Object.keys(prevFp || {}).forEach(function (k) {
        if (!(k in dsMap)) {
          rows.push(TOMBSTONE[kind](k, ts));
          meta.removed.push(k);
        }
      });
    }
    if (rows.length) await restUpsert(tableFor(kind), rows);
    return meta;
  }
  async function pushDiff(ds, force) {
    var prev = state.fp || emptyFp();
    var meta = { settings: false, settingsHash: '', maps: {} };
    var settingsHash = hash(ds.settings);
    if (force || !prev.settings || prev.settings !== settingsHash) {
      await restUpsert('user_settings', [{ data: ds.settings }]);
      meta.settings = true;
      meta.settingsHash = settingsHash;
    }
    var kinds = ['personas', 'custom', 'sessions', 'messages', 'likes'];
    for (var i = 0; i < kinds.length; i++) {
      var kind = kinds[i];
      meta.maps[kind] = await pushMap(kind, ds[kind], prev[kind] || {}, force);
    }
    return meta;
  }
  function commitPushMeta(meta) {
    var fp = state.fp;
    if (meta.settings) fp.settings = meta.settingsHash;
    Object.keys(meta.maps || {}).forEach(function (kind) {
      var m = meta.maps[kind];
      Object.keys(m.pushed).forEach(function (k) { fp[kind][k] = m.pushed[k]; });
      (m.removed || []).forEach(function (k) { delete fp[kind][k]; });
    });
  }

  // ---------- pull + merge ----------
  function findSession(sessions, sid) {
    var cids = Object.keys(sessions || {});
    for (var i = 0; i < cids.length; i++) {
      var rec = sessions[cids[i]];
      if (!rec || !Array.isArray(rec.list)) continue;
      for (var j = 0; j < rec.list.length; j++) {
        if (rec.list[j] && rec.list[j].id === sid) return { cid: cids[i], rec: rec, idx: j, s: rec.list[j] };
      }
    }
    return null;
  }
  async function pullAll(initial) {
    var A = app();
    var S = A.getSettings();
    var sessions = A.getSessions();
    var since = initial ? '' : (state.lastPullAt || '');
    var ds = buildDataset();
    var fp = state.fp;
    var touched = { settings: false, personas: [], custom: [], sessions: [], messages: [], likes: [] };
    var maxTs = state.lastPullAt || '';
    var changedChats = false, changedSettings = false, changedCustom = false, changedLikes = false;
    function isDirty(kind, key) {
      if (initial) return false;
      var localPayload = ds[kind] && ds[kind][key];
      if (!localPayload) return false;
      return fp[kind][key] !== hash(localPayload);
    }
    function bump(row) {
      if (row && row.updated_at && row.updated_at > maxTs) maxTs = row.updated_at;
    }
    applying = true;
    try {
      // user_settings
      var rows = await restFetchAll('user_settings', since);
      if (rows.length) {
        var srow = rows[rows.length - 1];
        if (!isDirtySettings(initial, ds, fp)) {
          if (srow.deleted_at) { /* settings never deleted */ }
          else {
            var data = srow.data || {};
            SETTINGS_KEYS.forEach(function (k) { if (k in data) S[k] = data[k]; });
            if (data.songs && typeof data.songs === 'object' && typeof A.saveSongs === 'function') {
              var localSongs = A.getSongs ? A.getSongs() : null;
              if (localSongs) {
                Object.keys(localSongs).forEach(function (k) { delete localSongs[k]; });
                Object.keys(data.songs).forEach(function (k) { localSongs[k] = data.songs[k]; });
                A.saveSongs();
              }
            }
            if (data.active_sessions && typeof data.active_sessions === 'object') {
              Object.keys(data.active_sessions).forEach(function (cid) {
                var rec = sessions[cid];
                var aid = data.active_sessions[cid];
                if (rec && Array.isArray(rec.list) && rec.list.some(function (x) { return x && x.id === aid; })) rec.active = aid;
              });
            }
            changedSettings = true;
            touched.settings = true;
          }
        }
        rows.forEach(bump);
      }
      // personas
      rows = await restFetchAll('user_personas', since);
      if (rows.length) {
        if (!Array.isArray(S.userPersonas)) S.userPersonas = [];
        rows.forEach(function (row) {
          bump(row);
          var key = row.id;
          if (isDirty('personas', key)) return;
          var list = S.userPersonas;
          var idx = -1;
          for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === key) { idx = i; break; }
          if (row.deleted_at) {
            if (idx >= 0) list.splice(idx, 1);
            if (S.activePersonaId === key) S.activePersonaId = '';
          } else {
            var p = Object.assign({ id: key }, row.data || {});
            if (idx >= 0) list[idx] = p; else list.push(p);
          }
          touched.personas.push(key);
          changedSettings = true;
        });
      }
      // custom characters
      rows = await restFetchAll('custom_characters', since);
      if (rows.length) {
        var customList = A.getCustomChars();
        rows.forEach(function (row) {
          bump(row);
          var key = row.id;
          if (isDirty('custom', key)) return;
          var idx = -1;
          for (var i = 0; i < customList.length; i++) if (customList[i] && customList[i].id === key) { idx = i; break; }
          if (row.deleted_at) {
            if (idx >= 0) customList.splice(idx, 1);
          } else {
            var c = Object.assign({ id: key, custom: true, builtin: false }, row.data || {});
            if (idx >= 0) customList[idx] = c; else customList.unshift(c);
          }
          touched.custom.push(key);
          changedCustom = true;
        });
      }
      // sessions
      rows = await restFetchAll('chat_sessions', since);
      if (rows.length) {
        rows.forEach(function (row) {
          bump(row);
          var key = row.id;
          var found = findSession(sessions, key);
          if (found) {
            var localP = sessionPayload(found.cid, found.s);
            if (!initial && fp.sessions[key] && fp.sessions[key] !== hash(localP)) return;
          }
          if (row.deleted_at) {
            if (found) {
              found.rec.list.splice(found.idx, 1);
              if (found.rec.active === key) found.rec.active = (found.rec.list[found.rec.list.length - 1] || {}).id || '';
              if (!found.rec.list.length) delete sessions[found.cid];
            }
          } else {
            var cid = row.character_id || '';
            if (!cid) return;
            if (!found) {
              var rec = sessions[cid];
              if (!rec || !Array.isArray(rec.list)) { rec = { active: '', list: [] }; sessions[cid] = rec; }
              rec.list.push({
                id: key, title: row.title || '', variant: parseInt(row.variant, 10) || 0,
                mode: row.mode || 'hot', memory: row.memory || '', messages: [],
                photos: Array.isArray(row.photos) ? row.photos : [],
                updated: Date.parse(row.updated_at) || Date.now(),
                created: Date.parse(row.created_at) || Date.parse(row.updated_at) || Date.now()
              });
              if (row.persona_id) rec.list[rec.list.length - 1].personaId = row.persona_id;
              if (!rec.active) rec.active = key;
            } else {
              var s = found.s;
              s.title = row.title || '';
              s.variant = parseInt(row.variant, 10) || 0;
              s.mode = row.mode || 'hot';
              s.memory = row.memory || '';
              s.photos = Array.isArray(row.photos) ? row.photos : [];
              if (row.persona_id) s.personaId = row.persona_id; else delete s.personaId;
              s.updated = Math.max(s.updated || 0, Date.parse(row.updated_at) || 0);
            }
          }
          touched.sessions.push(key);
          changedChats = true;
        });
      }
      // messages
      rows = await restFetchAll('chat_messages', since);
      if (rows.length) {
        rows.forEach(function (row) {
          bump(row);
          var key = row.session_id + '\n' + row.id;
          if (isDirty('messages', key)) return;
          var found = findSession(sessions, row.session_id);
          if (!found) return;
          var msgs = found.s.messages || (found.s.messages = []);
          var idx = -1;
          for (var i = 0; i < msgs.length; i++) if (msgs[i] && msgs[i].id === row.id) { idx = i; break; }
          if (row.deleted_at) {
            if (idx >= 0) msgs.splice(idx, 1);
          } else {
            var data = (row.data && typeof row.data === 'object') ? row.data : {};
            var msg = { id: row.id, role: row.role || 'assistant', content: row.content == null ? '' : row.content };
            if (row.type) msg.type = row.type;
            if (row.prompt != null) msg.prompt = row.prompt;
            if (row.thought != null) msg.thought = row.thought;
            if (row.ts != null) msg.ts = row.ts;
            Object.keys(data).forEach(function (k) { if (data[k] !== undefined && data[k] !== null) msg[k] = data[k]; });
            if (idx >= 0) msgs[idx] = msg;
            else {
              msgs.push(msg);
              msgs.sort(function (a, b) { return (a && a.ts || 0) - (b && b.ts || 0); });
            }
            found.s.updated = Math.max(found.s.updated || 0, Date.parse(row.updated_at) || 0, msg.ts || 0);
          }
          touched.messages.push(key);
          changedChats = true;
        });
      }
      // likes
      rows = await restFetchAll('character_likes', since);
      if (rows.length) {
        var likes = A.getLikes();
        rows.forEach(function (row) {
          bump(row);
          var key = row.moment_key;
          if (isDirty('likes', key)) return;
          if (row.deleted_at) { if (likes[key]) delete likes[key]; }
          else { likes[key] = 1; }
          touched.likes.push(key);
          changedLikes = true;
        });
      }
      // persist local state
      if (changedSettings) A.saveSettings();
      if (changedCustom) { A.saveCustomChars(); A.refreshChars(); }
      if (changedChats) A.saveChats();
      if (changedLikes) A.saveLikes();
      // update fingerprints of applied cloud rows from merged local state
      var ds2 = buildDataset();
      if (touched.settings) fp.settings = hash(ds2.settings);
      ['personas', 'custom', 'sessions', 'messages', 'likes'].forEach(function (kind) {
        touched[kind].forEach(function (key) {
          if (ds2[kind] && ds2[kind][key] !== undefined) fp[kind][key] = hash(ds2[kind][key]);
          else delete fp[kind][key];
        });
      });
      if (initial) {
        state.fp = fingerprints(ds2);
      }
      if (maxTs) state.lastPullAt = maxTs;
      if (changedSettings || changedCustom || changedChats || changedLikes) {
        if (A.afterCloudApply) A.afterCloudApply();
      }
      return true;
    } finally {
      applying = false;
    }
  }
  function isDirtySettings(initial, ds, fp) {
    if (initial) return false;
    if (!fp.settings) return false;
    return fp.settings !== hash(ds.settings);
  }

  // ---------- migration / linking ----------
  async function fetchMigrationRow() {
    var A = acc();
    var uid = A.userId();
    var dev = getDeviceId();
    var resp = await A.apiFetch('/rest/v1/account_migrations?select=*&user_id=eq.' + encodeURIComponent(uid) + '&device_id=eq.' + encodeURIComponent(dev), { method: 'GET' });
    if (resp.status < 200 || resp.status >= 300) throw new Error('migration_row_http_' + resp.status);
    var arr = [];
    try { arr = JSON.parse(resp.text || '[]'); } catch (e) {}
    return (Array.isArray(arr) && arr.length) ? arr[0] : null;
  }
  async function updateMigrationRow(statusVal, counts, error) {
    var A = acc();
    var uid = A.userId();
    var dev = getDeviceId();
    var row = {
      device_id: dev,
      status: statusVal,
      counts: counts || {},
      error: error || null
    };
    if (statusVal === 'completed') row.completed_at = nowIso();
    await restUpsert('account_migrations', [row]);
  }
  async function fetchCloudIds(table, select) {
    var A = acc();
    var uid = A.userId();
    var out = [], off = 0, limit = 1000;
    while (true) {
      var q = '/rest/v1/' + table + '?select=' + select + '&user_id=eq.' + encodeURIComponent(uid) +
        '&deleted_at=is.null&limit=' + limit + '&offset=' + off;
      var resp = await A.apiFetch(q, { method: 'GET' });
      if (resp.status < 200 || resp.status >= 300) throw new Error('verify_' + table + '_http_' + resp.status);
      var arr = [];
      try { arr = JSON.parse(resp.text || '[]'); } catch (e) {}
      if (!Array.isArray(arr) || !arr.length) break;
      out = out.concat(arr);
      if (arr.length < limit) break;
      off += arr.length;
      if (off > 50000) break;
    }
    return out;
  }
  async function verifyCloud(ds) {
    // settings
    var resp = await acc().apiFetch('/rest/v1/user_settings?select=user_id,data&user_id=eq.' + encodeURIComponent(acc().userId()), { method: 'GET' });
    if (resp.status < 200 || resp.status >= 300) throw new Error('verify_settings_http_' + resp.status);
    var sArr = []; try { sArr = JSON.parse(resp.text || '[]'); } catch (e) {}
    if (!Array.isArray(sArr) || !sArr.length) throw new Error('verify_settings_missing');
    var cloudSongs = (sArr[0].data && sArr[0].data.songs) || {};
    Object.keys((ds.settings && ds.settings.songs) || {}).forEach(function (k) {
      if (!Array.isArray(cloudSongs[k]) || cloudSongs[k].length !== ds.settings.songs[k].length) throw new Error('verify_songs_missing');
    });
    // personas
    var rows = await fetchCloudIds('user_personas', 'id');
    var have = {}; rows.forEach(function (r) { have[r.id] = true; });
    Object.keys(ds.personas).forEach(function (id) { if (!have[id]) throw new Error('verify_personas_missing'); });
    // custom
    rows = await fetchCloudIds('custom_characters', 'id');
    have = {}; rows.forEach(function (r) { have[r.id] = true; });
    Object.keys(ds.custom).forEach(function (id) { if (!have[id]) throw new Error('verify_custom_missing'); });
    // sessions
    rows = await fetchCloudIds('chat_sessions', 'id');
    have = {}; rows.forEach(function (r) { have[r.id] = true; });
    Object.keys(ds.sessions).forEach(function (id) { if (!have[id]) throw new Error('verify_sessions_missing'); });
    // messages
    rows = await fetchCloudIds('chat_messages', 'session_id,id');
    have = {}; rows.forEach(function (r) { have[r.session_id + '\n' + r.id] = true; });
    Object.keys(ds.messages).forEach(function (k) { if (!have[k]) throw new Error('verify_messages_missing'); });
    // likes
    rows = await fetchCloudIds('character_likes', 'moment_key');
    have = {}; rows.forEach(function (r) { have[r.moment_key] = true; });
    Object.keys(ds.likes).forEach(function (k) { if (!have[k]) throw new Error('verify_likes_missing'); });
    return true;
  }
  async function importLocal() {
    var A = acc();
    if (!A.hasSession()) return { ok: false, error: 'no_session' };
    if (!localHasData()) { A.showToast(t('acc.import_none')); return { ok: false, empty: true }; }
    var counts = countLocal();
    setStatus('syncing');
    try {
      var existing = null;
      try { existing = await fetchMigrationRow(); } catch (e) {}
      if (existing && existing.status === 'completed') {
        A.showToast(t('acc.import_done'));
        clearDismissed();
        state.localOnly = false;
        state.imported = true;
        state.initialized = true;
        saveState();
        await runSync('after-import');
        return { ok: true, already: true };
      }
      await updateMigrationRow('in_progress', counts, null);
      var ds = buildDataset();
      var meta = await pushDiff(ds, true);
      await verifyCloud(ds);
      await updateMigrationRow('completed', counts, null);
      commitPushMeta(meta);
      state.fp = fingerprints(buildDataset());
      state.imported = true;
      state.initialized = true;
      state.localOnly = false;
      state.userId = A.userId();
      saveState();
      clearDismissed();
      setStatus('ok');
      A.showToast(t('acc.import_ok'));
      try { await runSync('after-import'); } catch (e) {}
      return { ok: true, counts: counts };
    } catch (e) {
      try { await updateMigrationRow('failed', counts, String(e && e.message || e)); } catch (e2) {}
      setStatus(isNetworkError(e) ? 'offline' : 'error', String(e && e.message || e));
      A.showToast(t('acc.import_fail'));
      return { ok: false, error: String(e && e.message || e) };
    }
  }
  async function markCloudLinked(counts) {
    try { await updateMigrationRow('completed', Object.assign({ cloud_pull: true }, counts || {}), null); } catch (e) {}
  }

  // ---------- status + sync loop ----------
  function publicStatus() {
    return {
      phase: status.phase,
      lastOk: status.lastOk,
      lastError: status.lastError,
      localOnly: status.localOnly || state.localOnly,
      expired: status.expired,
      canImport: localHasData()
    };
  }
  function updateIndicator() {
    try {
      if (acc() && acc().onSyncStatus) acc().onSyncStatus(publicStatus());
    } catch (e) {}
  }
  function setStatus(phase, err) {
    var prevPhase = status.phase;
    status.phase = phase;
    status.lastError = err || '';
    if (phase === 'ok') { status.lastOk = Date.now(); status.expired = false; }
    if (phase === 'expired') status.expired = true;
    status.localOnly = state.localOnly;
    updateIndicator();
    return prevPhase;
  }
  async function ensureState() {
    var A = acc();
    var uid = A.userId();
    if (!uid) return false;
    if (state.userId !== uid) {
      state = emptyState();
      state.userId = uid;
      status = { phase: 'idle', lastOk: 0, lastError: '', localOnly: false, expired: false };
      saveState();
    }
    return true;
  }
  async function runSync(reason) {
    if (!acc() || !acc().hasSession()) return { ok: false, reason: 'no_session' };
    if (syncPromise) return syncPromise;
    syncPromise = (async function () {
      var self;
      try {
        await ensureState();
        if (state.localOnly) {
          status.localOnly = true;
          setStatus('local_only');
          return { ok: false, reason: 'local_only' };
        }
        if (!state.initialized && !state.imported && localHasData()) {
          status.localOnly = false;
          setStatus('pending_migration');
          return { ok: false, reason: 'pending_migration' };
        }
        setStatus('syncing');
        if (!state.initialized) {
          // dispositivo novo/sem dados locais: primeiro baixa a nuvem
          if (localHasData()) {
            state.localOnly = true; saveState(); setStatus('local_only');
            return { ok: false, reason: 'local_only' };
          }
          await pullAll(true);
          state.initialized = true;
          state.imported = true;
          saveState();
          await markCloudLinked(countLocal());
          setStatus('ok');
          return { ok: true, initial: true };
        }
        // normal: envia diferencas, depois baixa incrementos
        var ds = buildDataset();
        var meta = await pushDiff(ds, false);
        commitPushMeta(meta);
        saveState();
        await pullAll(false);
        saveState();
        setStatus('ok');
        return { ok: true };
      } catch (e) {
        var phase = 'error';
        if (e && e.auth) phase = 'expired';
        else if (isNetworkError(e)) phase = 'offline';
        self = { ok: false, error: String(e && e.message || e), phase: phase };
        setStatus(phase, self.error);
        return self;
      } finally {
        syncPromise = null;
      }
    })();
    return syncPromise;
  }
  function schedule(ms) {
    if (!acc() || !acc().hasSession()) return;
    if (state.localOnly || state.imported === false && !state.initialized) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      if (state.localOnly) return;
      if (!state.initialized && !state.imported && localHasData()) return;
      runSync('local-change');
    }, ms || 1400);
  }
  function onLocalChange() {
    if (applying) return;
    schedule(1400);
  }
  async function onLogin() {
    if (!acc() || !acc().hasSession()) return { ok: false };
    await ensureState();
    var A = acc();
    var row = null;
    var offline = false;
    try {
      row = await fetchMigrationRow();
    } catch (e) {
      offline = true;
    }
    if (offline) {
      if (localHasData() && !state.imported) {
        status.localOnly = false;
        setStatus('offline', 'network');
      } else {
        // ainda sem estado: tenta sincronizar mais tarde
        setStatus('offline', 'network');
      }
      updateIndicator();
      return { ok: false, offline: true };
    }
    if (row && row.status === 'completed') {
      state.imported = true;
      state.localOnly = false;
      if (!state.initialized) {
        if (localHasData()) state.initialized = true;
      }
      saveState();
      clearDismissed();
      return runSync('login');
    }
    if (localHasData()) {
      if (isDismissed()) {
        state.localOnly = true;
        saveState();
        setStatus('local_only');
        return { ok: false, reason: 'dismissed' };
      }
      var counts = countLocal();
      var ok = false;
      try { ok = await A.confirmImport(counts); } catch (e) { ok = false; }
      if (!ok) {
        markDismissed();
        state.localOnly = true;
        saveState();
        setStatus('local_only');
        return { ok: false, reason: 'dismissed' };
      }
      var res = await importLocal();
      return res;
    }
    // sem dados locais -> baixa da nuvem
    state.localOnly = false;
    saveState();
    return runSync('login-pull');
  }
  function onLogout() {
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    state.localOnly = false;
    status = { phase: 'idle', lastOk: 0, lastError: '', localOnly: false, expired: false };
    saveState();
    updateIndicator();
  }
  async function onExpired() {
    status.expired = true;
    setStatus('expired');
  }
  function init() {
    getDeviceId();
    if (!listenersBound) {
      listenersBound = true;
      try { window.addEventListener('online', function () { runSync('online'); }); } catch (e) {}
      pollTimer = setInterval(function () {
        if (acc() && acc().hasSession() && state.initialized && !state.localOnly) runSync('poll');
      }, 60000);
    }
  }
  function onResume() {
    if (acc() && acc().hasSession() && !state.localOnly) runSync('resume');
  }
  function isImported() {
    return !!(state.imported || state.initialized);
  }
  async function manualImport() {
    clearDismissed();
    state.localOnly = false;
    saveState();
    return importLocal();
  }

  window.HollySync = {
    init: init,
    onLocalChange: onLocalChange,
    onLogin: onLogin,
    onLogout: onLogout,
    onExpired: onExpired,
    onResume: onResume,
    runSync: runSync,
    importLocal: manualImport,
    isImported: isImported,
    localHasData: localHasData,
    countLocal: countLocal,
    getStatus: publicStatus,
    ensureIds: ensureIds,
    _test: {
      hash: hash, canon: canon, buildDataset: buildDataset, pickSettings: pickSettings,
      messagePayload: messagePayload, sessionPayload: sessionPayload,
      getState: function () { return state; },
      resetForTest: function () { state = emptyState(); status = { phase: 'idle', lastOk: 0, lastError: '', localOnly: false, expired: false }; syncPromise = null; debounceTimer = null; applying = false; saveState(); },
      fetchMigrationRow: fetchMigrationRow,
      verifyCloud: verifyCloud
    }
  };
})();
