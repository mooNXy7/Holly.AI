// Testes reais da criacao em duas modalidades (casual / +18) do Holly.Ai.
// Carrega o app real (index.html + todos os scripts) num jsdom e exercita UI, filtro,
// persistencia, buildChars, imagens e prompt. Rodar: node tests/test_create_modes.js
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
let JSDOM, VirtualConsole;
try { ({ JSDOM, VirtualConsole } = require('jsdom')); }
catch (e) { ({ JSDOM, VirtualConsole } = require('/home/kakaroto/work/testjs/node_modules/jsdom')); }

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'app/assets');

function buildHtml() {
  let html = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
  const scripts = fs.readdirSync(ASSETS).filter((f) => /^[a-z0-9_]+\.js$/i.test(f));
  for (const name of scripts) {
    const tag = '<script src="' + name + '"></script>';
    if (html.indexOf(tag) < 0) continue;
    const src = fs.readFileSync(path.join(ASSETS, name), 'utf8');
    html = html.replace(tag, () => '<script>' + src + '</script>');
  }
  return html;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
let failed = 0;
async function check(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, ok: true, detail: String(detail || '') });
    console.log('PASS ' + name + (detail ? ' | ' + String(detail).slice(0, 140) : ''));
  } catch (e) {
    failed++;
    results.push({ name, ok: false, detail: String(e && e.message || e) });
    console.log('FAIL ' + name + ' | ' + (e && e.stack || e));
  }
}

(async function main() {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/Not implemented/i.test(String(e && e.message))) errors.push('jsdom: ' + e.message); });
  vc.on('error', (...a) => errors.push('console: ' + a.map(String).join(' ')));
  const html = buildHtml();
  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.requestAnimationFrame = (cb) => setTimeout(cb, 0);
      window.HTMLElement.prototype.scrollTo = function () {};
      window.TextDecoder = TextDecoder;
      window.TextEncoder = TextEncoder;
      // imagem fake no jsdom: dispara onerror para nao travar heuristica
      window.Image = function () {
        const self = this;
        this.width = 64; this.height = 64; this.naturalWidth = 64; this.naturalHeight = 64;
        Object.defineProperty(this, 'src', { set() { setTimeout(() => { if (self.onerror) self.onerror(); }, 1); } });
      };
      // jsdom: defineProperty de accessor .value em <select> quebra o proxy nativo; ignora o override
      const _origDP = window.Object.defineProperty;
      window.Object.defineProperty = function (obj, prop, desc) {
        try { if (prop === 'value' && obj && obj.tagName === 'SELECT') return obj; } catch (e) {}
        return _origDP.call(window.Object, obj, prop, desc);
      };
      window.HollyNative = {
        platformInfo() { return '{}'; },
        versionInfo() { return JSON.stringify({ versionCode: 24, versionName: '5.6.0-test' }); },
        speak() {}, speakBot() {}, stopSpeak() {}, openUrl() {}, finishApp() {},
        otaState() { return JSON.stringify({ hasFile: false, size: 0, canInstall: false }); },
        stream(id, url, method, headers, body) {
          try { window.__lastSys = JSON.parse(body).messages[0].content; } catch (e) {}
          setTimeout(() => {
            window.__hollyStreamChunk(id, 'data: ' + JSON.stringify({ choices: [{ delta: { content: 'ok' } }] }));
            window.__hollyStreamChunk(id, 'data: [DONE]');
            window.__hollyStreamEnd(id, 200, '');
          }, 5);
        },
        request() {}
      };
      try {
        window.localStorage.setItem('holly_settings_v1', JSON.stringify({
          ageOk: true, onboarded: true, lang: 'pt', userName: 'Tester'
        }));
      } catch (e) {}
    }
  });
  const w = dom.window;
  const d = w.document;
  const A = w.HollyApp;
  await sleep(120);
  assert(A, 'HollyApp nao carregou');
  const $ = (s) => d.querySelector(s);
  const $$ = (s) => Array.from(d.querySelectorAll(s));
  const click = (el) => { assert(el, 'elemento ausente para clique'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const toastText = () => { const el = $('#toast'); return el ? el.textContent : ''; };
  const setVal = (sel, v) => { const el = $(sel); assert(el, 'campo ausente ' + sel); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const screen = () => { const act = $$('.screen').filter((s) => s.classList.contains('active')); return act.length ? act[0].id : ''; };

  // ---------- unit: filtro de palavras ----------
  await check('filtro casual bloqueia termos explicitos pt/en/es', () => {
    const blocked = ['Sexo', 'sexo anal', 'Pornô', 'vou gozar', 'nude', 'blowjob', 'pussy', 'coño', 'follar', 'anal', 'BDSM', 'OnlyFans', '69', 'buceta', 'caralho', 'teta', 'verga', 'ejaculação', 'punheta', 'cuzinho', 'creampie'];
    for (const t of blocked) {
      assert(A.findExplicitWord(t), 'deveria bloquear: ' + t);
    }
    return blocked.length + ' termos bloqueados';
  });

  await check('filtro casual nao bloqueia palavras suaves nem falsos positivos', () => {
    const allowed = ['Namorada', 'Amiga', 'Romântico', 'Leal', 'Doce', 'Submisso', 'Safado', 'sexy', 'análise', 'canal', 'sexta-feira', 'peneira', 'conhecer', 'cono', 'bucólico', 'fofo', 'ciumento', 'primeiro amor', 'nudez? nao'];
    for (const t of allowed) {
      assert.strictEqual(A.findExplicitWord(t), '', 'nao deveria bloquear: ' + t + ' (pegou ' + A.findExplicitWord(t) + ')');
    }
    return allowed.length + ' termos permitidos';
  });

  await check('casualFieldIssue valida campos, tags adultas e URL', () => {
    assert.strictEqual(A.casualFieldIssue({
      name: 'Ana', brief: 'Namorada doce', physical: 'morena', feelings: 'leal', moments: 'café',
      scenario: 'faculdade', persona: 'estudante', speech: 'suave', greeting: 'oi', tags: ['Namorada', 'Doce', 'Submisso'],
      avatar: ''
    }), null);
    const a = A.casualFieldIssue({ name: 'Ana', brief: 'quero sexo', physical: 'x', tags: [] });
    assert(a && a.field === 'create.tagline' && a.word === 'sexo', 'tagline: ' + JSON.stringify(a));
    const b = A.casualFieldIssue({ name: 'Ana', brief: 'ok', physical: 'x', tags: ['OnlyFans'] });
    assert(b && b.field === 'create.tags', 'tag adulta: ' + JSON.stringify(b));
    const c2 = A.casualFieldIssue({ name: 'Ana', brief: 'ok', physical: 'x', tags: ['Namorada'], avatar: 'https://site.test/nsfw/foto.jpg' });
    assert(c2 && c2.field === 'create.avatar' && c2.word === 'nsfw', 'url: ' + JSON.stringify(c2));
    return 'campos/tags/url ok';
  });

  await check('heuristica de pele bloqueia imagem explicita sintetica', () => {
    const skinPx = (n) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = 205; a[i * 4 + 1] = 150; a[i * 4 + 2] = 120; a[i * 4 + 3] = 255; } return a; };
    const clothPx = (n) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = 30; a[i * 4 + 1] = 45; a[i * 4 + 2] = 80; a[i * 4 + 3] = 255; } return a; };
    const mixed = new Uint8ClampedArray(100 * 4);
    for (let i = 0; i < 100; i++) {
      const skin = i < 30;
      mixed[i * 4] = skin ? 205 : 30; mixed[i * 4 + 1] = skin ? 150 : 45; mixed[i * 4 + 2] = skin ? 120 : 80; mixed[i * 4 + 3] = 255;
    }
    assert.strictEqual(A.looksNudePixels(skinPx(400), 20, 20), true, 'pele total deveria bloquear');
    assert.strictEqual(A.looksNudePixels(clothPx(400), 20, 20), false, 'roupa nao deveria bloquear');
    assert.strictEqual(A.looksNudePixels(mixed, 10, 10), false, '30% pele (rosto) nao deveria bloquear');
    assert(A.skinRatioFromPixels(skinPx(400), 20, 20) > 0.9, 'ratio pele');
    return 'heuristica ok';
  });

  await check('safeImgModel troca modelo NSFW por SFW no casual', () => {
    assert.strictEqual(A.safeImgModel('WAI-NSFW-illustrious-SDXL', true, 'horde'), 'AlbedoBase XL (SDXL)');
    assert.strictEqual(A.safeImgModel('WAI-NSFW-illustrious-SDXL', false, 'horde'), 'WAI-NSFW-illustrious-SDXL');
    assert.strictEqual(A.safeImgModel('Juggernaut XL', true, 'horde'), 'Juggernaut XL');
    assert.strictEqual(A.safeImgModel('flux', true, 'pollinations'), 'flux');
    return 'modelos ok';
  });

  // ---------- UI: chooser e bibliotecas de tags ----------
  await check('botao + abre escolha casual/+18', async () => {
    click($('#homeCreate'));
    await sleep(10);
    assert($('#pickModeCasual'), 'opcao casual ausente');
    assert($('#pickModeAdult'), 'opcao +18 ausente');
    assert(/casual/i.test($('#pickModeCasual').textContent), 'texto casual');
    assert(/\+18/.test($('#pickModeAdult').textContent), 'texto +18');
    return 'chooser ok';
  });

  await check('modo casual: titulo, tags suaves e sem tags adultas', async () => {
    click($('#pickModeCasual'));
    await sleep(10);
    assert.strictEqual(screen(), 'screen-create');
    assert.strictEqual(A.createRating(), 'casual');
    assert(/casual/i.test($('#createTitle').textContent), 'titulo: ' + $('#createTitle').textContent);
    assert($('#cModeCasual').classList.contains('active'), 'botao casual ativo');
    assert(!$('#cModeSeg').classList.contains('hidden'), 'seletor visivel');
    const tags = $$('#cTagLib .tag-chip').map((b) => b.getAttribute('data-tagchip'));
    for (const soft of ['Namorada', 'Amiga', 'Romântico', 'Leal', 'Doce', 'Submisso']) assert(tags.includes(soft), 'tag suave ausente: ' + soft);
    for (const bad of ['Sexo', 'Anal', 'Oral', 'BDSM', 'OnlyFans', 'Nudes', 'Pornô']) assert(!tags.includes(bad), 'tag adulta vazou no casual: ' + bad);
    assert(/suave/i.test($('#cTagHint').textContent), 'hint casual: ' + $('#cTagHint').textContent);
    return tags.length + ' tags casuais';
  });

  await check('troca para +18 na tela de criacao: titulo e tags adultas', async () => {
    click($('#cModeAdult'));
    await sleep(10);
    assert.strictEqual(A.createRating(), 'adult');
    assert(/\+18/.test($('#createTitle').textContent), 'titulo adulto: ' + $('#createTitle').textContent);
    assert(/sem censura/i.test($('#createSub').textContent), 'sub adulto: ' + $('#createSub').textContent);
    const tags = $$('#cTagLib .tag-chip').map((b) => b.getAttribute('data-tagchip'));
    for (const adult of ['Sexo', 'Anal', 'Oral', 'BDSM', 'OnlyFans', 'Nudes']) assert(tags.includes(adult), 'tag adulta ausente: ' + adult);
    assert(!tags.includes('Namorada'), 'tag casual vazou no +18');
    click($('#cModeCasual'));
    await sleep(10);
    assert.strictEqual(A.createRating(), 'casual');
    return 'troca de modo ok';
  });

  // ---------- casual: bloqueios e criacao ----------
  await check('casual bloqueia palavra explicita e tag adulta ao salvar', async () => {
    const before = A.getCustomChars().length;
    setVal('#cName', 'Ana Casual');
    setVal('#cAge', '25');
    setVal('#cPhysical', 'morena de cabelo cacheado');
    setVal('#cTagline', 'Quero sexo gostoso');
    setVal('#cTags', 'OnlyFans');
    await A.createCharacter();
    await sleep(20);
    assert.strictEqual(A.getCustomChars().length, before, 'nao deveria salvar');
    assert(/casual/i.test(toastText()) && /sexo/i.test(toastText()), 'toast bloqueio: ' + toastText());
    setVal('#cTagline', 'Namorada doce e leal');
    setVal('#cTags', 'OnlyFans');
    await A.createCharacter();
    await sleep(20);
    assert.strictEqual(A.getCustomChars().length, before, 'nao deveria salvar tag adulta');
    return 'bloqueios ok: ' + toastText();
  });

  await check('casual cria personagem, salva rating e aparece com selo casual', async () => {
    setVal('#cName', 'Ana Casual');
    setVal('#cAge', '25');
    setVal('#cPhysical', 'morena de cabelo cacheado');
    setVal('#cTagline', 'Namorada doce e leal');
    setVal('#cTags', '');
    // usa chips suaves
    click($$('#cTagLib .tag-chip').find((b) => b.getAttribute('data-tagchip') === 'Namorada'));
    click($$('#cTagLib .tag-chip').find((b) => b.getAttribute('data-tagchip') === 'Doce'));
    click($$('#cTagLib .tag-chip').find((b) => b.getAttribute('data-tagchip') === 'Submisso'));
    setVal('#cPersona', 'Estudante de letras, carinhosa e leal.');
    await A.createCharacter();
    await sleep(40);
    const list = A.getCustomChars();
    assert.strictEqual(list.length, 1, 'deveria ter 1 custom char, tem ' + list.length);
    const c = list[0];
    assert.strictEqual(c.rating, 'casual');
    assert.deepStrictEqual(Array.from(c.tags), ['Namorada', 'Doce', 'Submisso']);
    const saved = JSON.parse(w.localStorage.getItem('holly_custom_v1'));
    assert.strictEqual(saved[0].rating, 'casual', 'rating persistido');
    assert($('#myChars .my-char-rating.casual'), 'selo casual em Meus personagens');
    const card = $('#homeGrid .card[data-char="' + c.id + '"] .card-rating.casual');
    assert(card, 'card casual no inicio');
    return 'id ' + c.id + ' rating ' + c.rating;
  });

  // ---------- adulto: sem censura ----------
  await check('+18 cria com palavras e tags explicitas sem bloqueio', async () => {
    // volta ao chooser
    const back = $('#createBack'); click(back); await sleep(5);
    assert.strictEqual(screen(), 'screen-home');
    click($('#homeCreate')); await sleep(5);
    click($('#pickModeAdult')); await sleep(10);
    assert.strictEqual(A.createRating(), 'adult');
    setVal('#cName', 'Lola Adulta');
    setVal('#cAge', '28');
    setVal('#cPhysical', 'loira, tatuada, corpo escultural');
    setVal('#cTagline', 'Sem censura: sexo anal e oral');
    setVal('#cTags', 'Sexo, Anal, Oral, BDSM');
    setVal('#cPersona', 'Modelo ousada, explícita, sem filtro nenhum.');
    await A.createCharacter();
    await sleep(40);
    const list = A.getCustomChars();
    assert.strictEqual(list.length, 2, 'esperava 2 custom chars');
    const adult = list.find((x) => x.name === 'Lola Adulta');
    assert(adult, 'adulto criado');
    assert.strictEqual(adult.rating, 'adult');
    assert(adult.tags.includes('Sexo') && adult.tags.includes('Anal'));
    const saved = JSON.parse(w.localStorage.getItem('holly_custom_v1'));
    assert.strictEqual(saved.find((x) => x.id === adult.id).rating, 'adult');
    // filtro Todos exclui adulto; chip +18 mostra
    A.refreshChars();
    const cardsAll = $$('#homeGrid .card');
    assert(!cardsAll.some((el) => el.getAttribute('data-char') === adult.id), 'adulto nao pode aparecer em Todos');
    const chipAdult = $$('#chips .chip').find((b) => b.getAttribute('data-tag') === 'adult');
    click(chipAdult); await sleep(10);
    const cardsAdult = $$('#homeGrid .card');
    assert(cardsAdult.some((el) => el.getAttribute('data-char') === adult.id), 'adulto no chip +18');
    assert($('#homeGrid .card[data-char="' + adult.id + '"] .card-rating.adult'), 'selo +18 no card');
    return 'adulto ' + adult.id;
  });

  await check('buildChars preserva rating dos dois custom chars', () => {
    A.refreshChars();
    const list = A.getCustomChars();
    const casual = list.find((x) => x.name === 'Ana Casual');
    const adult = list.find((x) => x.name === 'Lola Adulta');
    assert.strictEqual(casual.rating, 'casual');
    assert.strictEqual(adult.rating, 'adult');
    return 'ratings preservados';
  });

  // ---------- edicao: modo travado ----------
  await check('edicao trava modalidade e mantem rating adulto', async () => {
    const adult = A.getCustomChars().find((x) => x.name === 'Lola Adulta');
    A.openEditChar(adult.id, 'me');
    await sleep(20);
    assert.strictEqual(A.createRating(), 'adult');
    assert($('#cModeSeg').classList.contains('hidden'), 'seletor escondido na edicao');
    assert(!$('#cModeLock').classList.contains('hidden'), 'aviso de modo fixo visivel');
    assert(/\+18/.test($('#cModeLock').textContent), 'lock text: ' + $('#cModeLock').textContent);
    click($('#cModeCasual'));
    await sleep(10);
    assert.strictEqual(A.createRating(), 'adult', 'nao deve trocar modo na edicao');
    setVal('#cTagline', 'Agora com ainda mais sexo explícito');
    await A.createCharacter();
    await sleep(40);
    const again = A.getCustomChars().find((x) => x.id === adult.id);
    assert.strictEqual(again.rating, 'adult');
    return 'modo travado ok';
  });

  // ---------- prompts, imagem e chat ----------
  await check('safePrompt/charPrompt e prompt de sistema diferem por rating', () => {
    const casual = A.getCustomChars().find((x) => x.name === 'Ana Casual');
    const adult = A.getCustomChars().find((x) => x.name === 'Lola Adulta');
    const sp = A.charPrompt(casual, 'na praia');
    assert(!/explicit|nude|porn/i.test(sp.replace(/no nudity/i, '')), 'safe prompt limpo: ' + sp.slice(0, 120));
    assert(/safe for work|fully clothed/i.test(sp), 'safe prompt SFW');
    const ep = A.charPrompt(adult, 'na praia');
    assert(/explicit|nude|porn/i.test(ep), 'adult prompt explicito');
    const sysC = A.buildSystemPrompt(casual);
    assert(/CASUAL \/ SFW/.test(sysC), 'system casual');
    assert(!/EXPLICIT \/ UNFILTERED/.test(sysC), 'system casual sem diretiva explicita');
    assert(!/use the real words for bodies and sex/i.test(sysC), 'casual sem regra explicita');
    const sysA = A.buildSystemPrompt(adult);
    assert(/private uncensored adult roleplay app/i.test(sysA), 'system adulto sem censura');
    assert(/use the real words for bodies and sex/i.test(sysA), 'adulto explicito');
    assert(!/CASUAL \/ SFW/.test(sysA), 'adulto sem ramo casual');
    return 'prompts ok';
  });

  await check('generateImage: casual forca nsfw=false e modelo SFW; +18 mantem NSFW', async () => {
    const casual = A.getCustomChars().find((x) => x.name === 'Ana Casual');
    const adult = A.getCustomChars().find((x) => x.name === 'Lola Adulta');
    assert(casual && adult, 'chars de teste');
    const salt = 'x'.repeat(1400);
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from(salt)]);
    const pngB64 = png.toString('base64');
    const calls = [];
    const origRequest = w.HollyNative.request;
    w.HollyNative.request = function (id, url, method, headers, body) {
      calls.push({ method, url, body: body ? String(body) : '' });
      let status = 404, b64 = '', out = '';
      if (method === 'GET' && url.indexOf('image.pollinations.ai') >= 0) {
        status = 200; b64 = pngB64;
      } else if (method === 'POST' && url.indexOf('generate/async') >= 0) {
        status = 202; out = JSON.stringify({ id: 'job1' });
      } else if (method === 'GET' && url.indexOf('generate/check') >= 0) {
        status = 200; out = JSON.stringify({ done: true, faulted: false });
      } else if (method === 'GET' && url.indexOf('generate/status') >= 0) {
        status = 200; out = JSON.stringify({ generations: [{ img: pngB64 }] });
      }
      const outB64 = b64 || Buffer.from(out || '').toString('base64');
      setTimeout(() => { w.__hollyHttp(id, status, outB64, ''); }, 2);
    };
    try {
      // casual / pollinations
      const r1 = await A.generateImage(A.charPrompt(casual, 'na praia'), { provider: 'pollinations', model: 'flux', size: '64x64', sfw: true });
      assert(r1.indexOf('data:image/png;base64,') === 0, 'dataurl casual');
      const u1 = calls.find((c) => c.url.indexOf('image.pollinations.ai') >= 0).url;
      assert(/[?&]nsfw=false(&|$)/.test(u1), 'pollinations casual deveria ter nsfw=false: ' + u1.slice(0, 140));
      assert(/safe/i.test(decodeURIComponent(u1)), 'prompt SFW no URL');
      // adult / pollinations
      calls.length = 0;
      await A.generateImage(A.charPrompt(adult, 'na praia'), { provider: 'pollinations', model: 'flux', size: '64x64', sfw: false });
      const u2 = calls.find((c) => c.url.indexOf('image.pollinations.ai') >= 0).url;
      assert(/[?&]nsfw=true(&|$)/.test(u2), 'pollinations adulto deveria ter nsfw=true: ' + u2.slice(0, 140));
      // casual / horde
      calls.length = 0;
      await A.generateImage(A.charPrompt(casual, 'na praia'), { provider: 'horde', model: 'WAI-NSFW-illustrious-SDXL', size: '64x64', sfw: true });
      const h1 = calls.find((c) => c.url.indexOf('generate/async') >= 0);
      const j1 = JSON.parse(h1.body);
      assert.strictEqual(j1.nsfw, false, 'horde casual nsfw=false');
      assert.strictEqual(j1.params.nsfw, false, 'horde params nsfw=false');
      assert.strictEqual(j1.params.censor_nsfw, true, 'horde censor_nsfw');
      assert.deepStrictEqual(Array.from(j1.models), ['AlbedoBase XL (SDXL)'], 'modelo SFW no casual: ' + JSON.stringify(j1.models));
      // adult / horde
      calls.length = 0;
      await A.generateImage(A.charPrompt(adult, 'na praia'), { provider: 'horde', model: 'WAI-NSFW-illustrious-SDXL', size: '64x64', sfw: false });
      const h2 = calls.find((c) => c.url.indexOf('generate/async') >= 0);
      const j2 = JSON.parse(h2.body);
      assert.strictEqual(j2.nsfw, true, 'horde adulto nsfw=true');
      assert.strictEqual(j2.params.censor_nsfw, false, 'horde adulto sem censura');
      assert.deepStrictEqual(Array.from(j2.models), ['WAI-NSFW-illustrious-SDXL'], 'modelo NSFW mantido no +18');
      return 'pollinations e horde ok';
    } finally {
      w.HollyNative.request = origRequest;
    }
  });

  // ---------- relatorio ----------
  if (errors.length) {
    console.log('AVISOS/ERROS JS (' + errors.length + '):');
    errors.slice(0, 8).forEach((e) => console.log('  ' + e.slice(0, 220)));
  }
  const total = results.length;
  const ok = results.filter((r) => r.ok).length;
  console.log('\nRESULTADO: ' + ok + '/' + total + ' testes passaram');
  const outDir = path.join(ROOT, 'tests/reports');
  try {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'create_modes_report.json'), JSON.stringify({
      date: new Date().toISOString(), total, passed: ok, failed, results
    }, null, 2));
  } catch (e) {}
  try { w.close(); } catch (e) {}
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('ERRO FATAL', e); process.exit(1); });
