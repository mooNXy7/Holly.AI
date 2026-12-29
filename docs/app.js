/* Holly.Ai — dados do site a partir dos arquivos locais (update.json + history.json) */
(function () {
  'use strict';

  var APK_URL = 'Holly.Ai-latest.apk';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function setText(sel, text) {
    if (!text) return;
    $all(sel).forEach(function (el) { el.textContent = text; });
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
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
  function pickNotes(notes) {
    if (!notes) return '';
    if (typeof notes === 'string') return notes;
    return notes.pt || notes.en || notes.es || '';
  }
  function renderNotes(body) {
    var host = $('[data-notes]');
    if (!host) return;
    host.textContent = '';
    var lines = String(body || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*[-•*]\s*/, '').trim(); }).filter(Boolean);
    if (!lines.length) {
      var p = document.createElement('p');
      p.className = 'notes-fallback';
      p.textContent = 'Sem notas para esta versão.';
      host.appendChild(p);
      return;
    }
    lines.forEach(function (line) {
      var p = document.createElement('p');
      p.textContent = line;
      host.appendChild(p);
    });
  }
  function applyDownload(url) {
    if (!url) return;
    $all('[data-download]').forEach(function (el) {
      if (el.tagName === 'A') el.href = url;
    });
  }
  function renderLatest(m) {
    if (!m) return;
    setText('[data-version]', m.versionName ? ('v' + m.versionName) : '');
    if (m.size) setText('[data-size]', fmtBytes(m.size));
    if (m.releasedAt) setText('[data-date]', fmtDate(m.releasedAt));
    if (m.versionCode) setText('[data-code]', m.versionCode);
    if (m.sha256) {
      setText('[data-sha]', m.sha256);
      var copyBtn = $('[data-copy-sha]');
      if (copyBtn) copyBtn.dataset.sha = m.sha256;
    }
    renderNotes(pickNotes(m.notes));
    applyDownload(APK_URL);
  }
  function renderHistory(list) {
    var host = $('[data-history]');
    if (!host) return;
    host.textContent = '';
    if (!list || !list.length) {
      var empty = document.createElement('li');
      empty.className = 'history-fallback';
      empty.textContent = 'Nenhuma versão publicada ainda.';
      host.appendChild(empty);
      return;
    }
    list.forEach(function (item) {
      var li = document.createElement('li');
      var info = document.createElement('span');
      var tag = document.createElement('span');
      tag.className = 'rel-tag';
      tag.textContent = 'v' + String(item.versionName || item.tag || '').replace(/^v/i, '');
      var meta = document.createElement('span');
      meta.className = 'rel-meta';
      meta.textContent = '  ·  ' + fmtDate(item.releasedAt || item.date || '');
      info.appendChild(tag);
      info.appendChild(meta);
      li.appendChild(info);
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
      if (el.tagName === 'A' && !el.getAttribute('href')) el.href = APK_URL;
    });
    wireCopy();

    getJSON('update.json').then(renderLatest).catch(function () { applyDownload(APK_URL); });
    getJSON('history.json').then(renderHistory).catch(function () {
      var host = $('[data-history]');
      if (!host) return;
      host.textContent = '';
      var li = document.createElement('li');
      li.className = 'history-fallback';
      li.textContent = 'Histórico indisponível agora.';
      host.appendChild(li);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
