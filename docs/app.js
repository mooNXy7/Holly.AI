/* Holly.Ai — dados dinâmicos do site (release + OTA manifest via GitHub API) */
(function () {
  'use strict';

  var REPO = 'mooNXy7/Holly.AI';
  var API = 'https://api.github.com/repos/' + REPO;
  var FALLBACK_APK = 'https://github.com/' + REPO + '/releases/latest/download/Holly.Ai-latest.apk';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function setText(sel, text) {
    if (!text) return;
    $all(sel).forEach(function (el) { el.textContent = text; });
  }
  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
  }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (!n) return '';
    if (n >= 1048576) return (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }
  function shortVersion(tag) {
    return String(tag || '').replace(/^v/i, '');
  }
  function parseNotes(body) {
    var blocks = [];
    var re = /^##\s+(.+)$/gm;
    var matches = [];
    var m;
    while ((m = re.exec(body || '')) !== null) matches.push({ title: m[1].trim(), index: m.index, end: re.lastIndex });
    for (var i = 0; i < matches.length; i++) {
      var start = matches[i].end;
      var stop = i + 1 < matches.length ? matches[i + 1].index : body.length;
      var text = body.slice(start, stop).replace(/\n---[\s\S]*$/, '').trim();
      if (text) blocks.push({ title: matches[i].title, text: text });
    }
    return blocks;
  }
  function renderNotes(body) {
    var host = $('[data-notes]');
    if (!host) return;
    var blocks = parseNotes(body);
    host.textContent = '';
    if (!blocks.length) {
      var p = document.createElement('p');
      p.className = 'notes-fallback';
      p.textContent = (body || '').split('\n---')[0].trim() || 'Sem notas para esta versão.';
      host.appendChild(p);
      return;
    }
    blocks.forEach(function (b) {
      var wrap = document.createElement('div');
      wrap.className = 'note-block';
      var h = document.createElement('h4');
      h.textContent = b.title;
      var p = document.createElement('p');
      p.textContent = b.text;
      wrap.appendChild(h);
      wrap.appendChild(p);
      host.appendChild(wrap);
    });
  }
  function pickApkAsset(assets) {
    assets = assets || [];
    var apk = assets.filter(function (a) { return /\.apk$/i.test(a.name); });
    var latest = apk.filter(function (a) { return /-latest\.apk$/i.test(a.name); })[0];
    if (latest) return latest;
    var versioned = apk.filter(function (a) { return !/-latest\.apk$/i.test(a.name); })[0];
    return versioned || apk[0] || null;
  }
  function applyDownload(url) {
    if (!url) return;
    $all('[data-download]').forEach(function (el) {
      if (el.tagName === 'A') el.href = url;
    });
  }

  function renderLatest(rel) {
    var tag = rel.tag_name || '';
    var assets = rel.assets || [];
    var apk = pickApkAsset(assets);
    var metaSize = apk ? fmtBytes(apk.size) : '';

    setText('[data-version]', tag || ('v' + shortVersion(tag)));
    if (metaSize) setText('[data-size]', metaSize);
    setText('[data-date]', fmtDate(rel.published_at || rel.created_at));
    if (apk && apk.browser_download_url) applyDownload(apk.browser_download_url);

    var body = rel.body || '';
    var vc = body.match(/versionCode\s*`?(\d+)`?/i);
    if (vc) setText('[data-code]', vc[1]);
    var sha = body.match(/SHA-256[^0-9a-f]*([0-9a-f]{64})/i);
    if (sha) {
      setText('[data-sha]', sha[1]);
      var copyBtn = $('[data-copy-sha]');
      if (copyBtn) copyBtn.dataset.sha = sha[1];
    }
    renderNotes(body);
  }

  function renderHistory(list) {
    var host = $('[data-history]');
    if (!host) return;
    host.textContent = '';
    if (!list || !list.length) {
      var empty = document.createElement('li');
      empty.className = 'history-fallback';
      empty.textContent = 'Nenhum release publicado ainda.';
      host.appendChild(empty);
      return;
    }
    list.forEach(function (rel) {
      var li = document.createElement('li');
      var info = document.createElement('span');
      var tag = document.createElement('span');
      tag.className = 'rel-tag';
      tag.textContent = rel.tag_name || '';
      var meta = document.createElement('span');
      meta.className = 'rel-meta';
      meta.textContent = '  ·  ' + fmtDate(rel.published_at || rel.created_at);
      info.appendChild(tag);
      info.appendChild(meta);

      var links = document.createElement('span');
      var notes = document.createElement('a');
      notes.href = rel.html_url;
      notes.target = '_blank';
      notes.rel = 'noopener';
      notes.textContent = 'Notas';
      links.appendChild(notes);

      var apk = pickApkAsset(rel.assets || []);
      if (apk && apk.browser_download_url) {
        var dl = document.createElement('a');
        dl.href = apk.browser_download_url;
        dl.target = '_blank';
        dl.rel = 'noopener';
        dl.textContent = 'APK';
        dl.style.marginLeft = '14px';
        links.appendChild(dl);
      }
      li.appendChild(info);
      li.appendChild(links);
      host.appendChild(li);
    });
  }

  function wireCopy() {
    var btn = $('[data-copy-sha]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var value = btn.dataset.sha;
      if (!value) return;
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'Copiado!';
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  function init() {
    var year = $('[data-year]');
    if (year) year.textContent = String(new Date().getFullYear());
    $all('[data-download]').forEach(function (el) {
      if (el.tagName === 'A' && !el.getAttribute('href')) el.href = FALLBACK_APK;
    });
    wireCopy();

    getJSON(API + '/releases/latest')
      .then(renderLatest)
      .catch(function () { applyDownload(FALLBACK_APK); });

    getJSON(API + '/releases?per_page=10')
      .then(renderHistory)
      .catch(function () {
        var host = $('[data-history]');
        if (!host) return;
        host.textContent = '';
        var li = document.createElement('li');
        li.className = 'history-fallback';
        li.textContent = 'Histórico indisponível agora — abra os releases no GitHub.';
        host.appendChild(li);
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
