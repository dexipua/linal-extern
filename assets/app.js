(function () {
  'use strict';
  var KEY_P = 'linal-done', KEY_T = 'linal-tests';
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* matrices: "a b; c d", "¦" = augmented bar, "p/q" = fraction */
  $$('.M').forEach(function (e) {
    if (e.children.length) return; /* already structured (inputs, generated markup) */
    var rows = e.textContent.split(';').map(function (r) { return r.trim().split(/[ \t\r\n]+/); }); /* a no-break space keeps "cos φ" in one cell */
    var n = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    e.style.gridTemplateColumns = 'repeat(' + n + ',auto)';
    e.innerHTML = rows.map(function (r) {
      return r.map(function (c) {
        if (c === '¦') return '<i class="s"></i>';
        var m = c.match(/^(-?[\d√]+)\/(\d+)$/);
        if (m) return '<i><span class="fr"><b>' + m[1].replace('-', '−') + '</b><b>' + m[2] + '</b></span></i>';
        return '<i>' + c.replace(/^-/, '−') + '</i>';
      }).join('');
    }).join('');
  });

  /* sticky offsets follow the real header height */
  var top = document.querySelector('.top');
  function setTop() {
    if (!top) return;
    var h = getComputedStyle(top).position === 'sticky' ? top.offsetHeight : 0;
    document.documentElement.style.setProperty('--toph', h + 'px');
  }
  setTop(); window.addEventListener('resize', setTop);

  /* ---------- progress format v2 (19.11.2026): the old deep block 5 became blocks 6–8, block 5 is now «Супер» ---------- */
  var MIG5 = {'1':'6.11', '2':'6.12', '3':'6.14', '4':'6.15', '5':'6.5', '6':'8.5', '7':'8.8', '8':'8.9', '9':'8.10', '10':'8.17', '11':'8.18', '12':'8.11', '13':'8.12', '14':'7.2', '15':'7.10', '16':'7.6', '17':'7.16', '18':'7.9', '19':'7.11', '20':'8.7', '21':'8.15', '22':'8.22'};
  /* v3 (28.11.2026): blocks 1–4 follow the MATH112 syllabus (topic 3 «linear dependence» became block 4) */
  var MIG3 = {'1.1':'1.1','1.2':'1.2','1.3':'1.3','1.4':'1.4','1.5':'1.5','1.6':'1.6','1.7':'1.7','1.20':'1.8','1.22':'1.9','1.21':'1.10','1.23':'1.11','1.24':'1.12','1.10':'1.13','1.11':'1.14','1.12':'1.15','1.13':'1.16','1.25':'1.17','1.15':'1.19','1.16':'1.20','1.17':'1.21','1.18':'1.22','1.26':'1.23','1.27':'1.24','1.28':'1.25','1.29':'1.26','1.30':'1.27','1.19':'1.28','2.4':'2.1','2.5':'2.2','2.9':'2.3','2.22':'2.4','2.23':'2.5','2.13':'2.6','2.14':'2.7','2.10':'2.8','2.25':'2.9','2.6':'2.10','2.7':'2.11','2.8':'2.12','2.11':'2.13','2.12':'2.14','2.26':'2.15','2.15':'2.16','2.29':'2.17','2.20':'2.18','2.31':'2.19','2.16':'2.20','2.17':'2.21','2.18':'2.22','2.19':'2.23','2.27':'2.24','2.28':'2.25','2.30':'2.26','4.1':'2.27','4.2':'2.28','4.3':'2.29','4.4':'2.30','4.5':'2.31','4.6':'2.32','4.7':'2.33','4.8':'2.34','4.9':'2.35','4.10':'2.36','4.13':'2.37','4.14':'2.38','4.15':'2.39','4.16':'2.40','4.17':'2.41','4.18':'2.42','4.19':'2.43','4.20':'2.44','4.21':'2.45','4.22':'2.46','4.23':'2.47','4.24':'2.48','4.25':'2.49','4.26':'2.50','3.11':'3.1','3.12':'3.2','3.13':'3.3','3.14':'3.4','3.15':'3.5','3.16':'3.6','3.29':'3.7','3.17':'3.8','3.30':'3.9','3.34':'3.10','3.1':'3.11','3.2':'3.12','3.3':'3.13','3.4':'3.14','3.5':'3.15','3.6':'3.16','3.23':'3.17','3.25':'3.18','3.26':'3.19','3.22':'3.20','3.33':'3.21','3.7':'3.22','3.8':'3.23','3.10':'3.24','3.24':'3.25','3.28':'3.26','3.9':'3.27','3.27':'3.28','4.11':'3.29','4.12':'3.30','3.18':'3.31','3.31':'3.32','1.8':'3.33','1.9':'3.34','3.19':'3.35','3.20':'3.36','3.21':'3.37','3.32':'3.38','2.1':'4.3','2.21':'4.4','1.14':'4.5','2.2':'4.12','2.24':'4.13','2.3':'4.20'};
  function migrateDone(d, from) {
    var o = {}; Object.keys(d || {}).forEach(function (k) {
      var m = /^5\.(\d+)$/.exec(k), nk = k;
      if (from < 2 && m) nk = MIG5[m[1]]; else if (from < 3 && /^[1-4]\./.test(k)) nk = MIG3[k];
      if (nk) o[nk] = 1;
    }); return o;
  }
  function migrateRead(r, from) { if (from < 2) delete r.b5; if (from < 3) delete r.b4; return r; }
  function migrateTests(t, from) { if (from < 3) Object.keys(t).forEach(function (k) { if (/^s[1-3]_/.test(k)) delete t[k]; }); return t; } /* tests 1–3 were rewritten */
  function migrateOnce() {
    try {
      /* 'linal-fmt' is invisible to old cached code, so an outdated page can never trick us into migrating twice */
      if (localStorage.getItem('linal-fmt') === '3') { if (localStorage.getItem('linal-v') !== '3') localStorage.setItem('linal-v', '3'); return; }
      var from = +localStorage.getItem('linal-v') || 1;
      if (from >= 3) { localStorage.setItem('linal-fmt', '3'); return; }
      if (localStorage.getItem(KEY_P) || localStorage.getItem(KEY_T)) localStorage.setItem('linal-snap', JSON.stringify({ at: new Date().toISOString(), from: from, data: dumpAll() })); /* undo point */
      if (localStorage.getItem(KEY_P)) save(KEY_P, migrateDone(load(KEY_P), from));
      if (localStorage.getItem('linal-read')) save('linal-read', migrateRead(load('linal-read'), from));
      if (localStorage.getItem(KEY_T)) save(KEY_T, migrateTests(load(KEY_T), from));
      localStorage.setItem('linal-v', '3'); localStorage.setItem('linal-fmt', '3');
    } catch (e) {}
  }

  /* ---------- problems ---------- */
  var LV = { 1: ['lv1', '● базова'], 2: ['lv2', '◆ основна'], 3: ['lv3', '▲ складна'] };
  /* ---------- study mode: 'normal' = syllabus only, 'super' = everything ---------- */
  var MODE0 = document.documentElement.getAttribute('data-mode'), MODE = MODE0 === 'normal' || MODE0 === 'deep' ? MODE0 : 'super', NORMAL = MODE === 'normal', DEEP = MODE === 'deep';
  /* outside the deep mode, the block-5 material does not exist at all (so every count stays honest) */
  if (!DEEP) $$('[data-d]').forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
  /* outside «Супер»/«Поглиблений», the extras do not exist either (honest counts on every page) */
  if (NORMAL) $$('[data-x]').forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
  var EXTRA_P = ['1.28',  '2.19',  '2.26',  '2.39',  '2.50',  '3.10',  '3.20',  '3.21',  '4.20'];
  /* blocks 1–4 = syllabus, 5 = «Супер», 6–8 = «Поглиблений» */
  function visKey(k) { var b = +k.split('.')[0]; return NORMAL ? b <= 4 && EXTRA_P.indexOf(k) < 0 : b <= (DEEP ? 8 : 5); }
  var TOTALS = { normal: 131, super: 162, deep: 222 };
  function plural(n, one, few, many) { var d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many); }
  window.LINAL_MODE = MODE;
  function setMode(m) { try { localStorage.setItem('linal-mode', m); } catch (e) {} location.reload(); }
  $$('[data-setmode]').forEach(function (b) {
    b.setAttribute('aria-pressed', b.dataset.setmode === MODE ? 'true' : 'false');
    b.addEventListener('click', function () { if (b.dataset.setmode !== MODE) setMode(b.dataset.setmode); });
  });
  $$('.n-total').forEach(function (e) { e.textContent = plural(TOTALS[MODE], 'задача', 'задачі', 'задач'); });
  migrateOnce();
  var CODE_V = 3;
  window.addEventListener('storage', function (e) { if (e.key === 'linal-v' && +e.newValue > CODE_V) location.reload(); });
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    var swReloaded = false; /* a new version was activated: reload this window instead of running old code */
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (!swReloaded) { swReloaded = true; location.reload(); } });
  }
  try { if (localStorage.getItem(KEY_P) && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }); } catch (e) {}
  var done = load(KEY_P);
  var doneVis = {}; Object.keys(done).forEach(function (k) { if (visKey(k)) doneVis[k] = 1; });
  if (NORMAL) $$('[data-meter]').forEach(function (m) {
    m.dataset.total = +m.dataset.total - EXTRA_P.filter(function (k) { return k.split('.')[0] === m.dataset.meter; }).length;
  });
  var ps = $$('.problems .p').filter(function (p) { return !(NORMAL && p.hasAttribute('data-x')); });
  if (ps.length) {
    ps.forEach(function (p) {
      var h = p.querySelector('.ph'), n = h.querySelector('.n'), num = n.textContent, l = p.dataset.l;
      var s = document.createElement('span'); s.className = 'lv ' + LV[l][0]; s.textContent = LV[l][1]; n.after(s);
      var lab = document.createElement('label');
      lab.innerHTML = '<input type="checkbox" id="c' + num.replace('.', '_') + '"> розв\'язано';
      h.appendChild(lab);
      var cb = lab.querySelector('input');
      cb.checked = !!done[num]; p.classList.toggle('done', cb.checked);
      cb.addEventListener('change', function () {
        done = load(KEY_P); /* fresh copy: another window may have saved since */
        if (cb.checked) done[num] = 1; else delete done[num];
        p.classList.toggle('done', cb.checked); save(KEY_P, done); upd(); filt();
      });
    });
    var upd = function () {
      var c = ps.filter(function (p) { return p.classList.contains('done'); }).length;
      document.getElementById('cnt').textContent = c + ' / ' + ps.length;
      document.getElementById('pb').style.width = (100 * c / ps.length) + '%';
      $$('.bp').forEach(function (b) {
        var blk = b.dataset.b, all = ps.filter(function (p) { return p.querySelector('.n').textContent.split('.')[0] === blk; });
        var d = all.filter(function (p) { return p.classList.contains('done'); }).length;
        b.textContent = d + ' / ' + all.length;
      });
    };
    var lvl = '0', org = 'all', srch = document.getElementById('psearch'), unsolved = document.getElementById('punsolved'), empty = document.getElementById('pempty');
    function norm(s) { return s.toLowerCase().replace(/[’']/g, '\''); }
    ps.forEach(function (p) { p._txt = norm(p.textContent.replace(/Відповідь[\s\S]*$/, '')); });
    function filt() {
      var q = srch ? norm(srch.value.trim()) : '', un = unsolved && unsolved.checked, shown = 0;
      ps.forEach(function (p) {
        var vis = (lvl === '0' || p.dataset.l === lvl) && (org === 'all' || org === (p.hasAttribute('data-d') ? 'd' : p.hasAttribute('data-x') ? 'x' : 's')) && (!un || !p.classList.contains('done')) && (!q || p._txt.indexOf(q) >= 0);
        p.classList.toggle('hidden-lv', !vis); if (vis) shown++;
      });
      $$('.problems h3.grp').forEach(function (h) {
        var n = h.nextElementSibling, any = false;
        while (n && n.tagName === 'ARTICLE') { if (!n.classList.contains('hidden-lv')) any = true; n = n.nextElementSibling; }
        h.classList.toggle('hidden-lv', !any);
      });
      $$('.problems h2').forEach(function (h) {
        var n = h.nextElementSibling, any = false;
        while (n && n.tagName !== 'H2') { if (n.tagName === 'ARTICLE' && !n.classList.contains('hidden-lv')) any = true; n = n.nextElementSibling; }
        h.classList.toggle('hidden-lv', !any);
      });
      if (empty) empty.hidden = shown > 0;
    }
    upd();
    window.addEventListener('storage', function (e) { /* keep checkboxes in sync with other windows */
      if (e.key !== KEY_P) return;
      done = load(KEY_P);
      ps.forEach(function (p) { var num = p.querySelector('.n').textContent, cb = p.querySelector('.ph input'); cb.checked = !!done[num]; p.classList.toggle('done', cb.checked); });
      upd(); filt();
    });
    var bs = $$('.filt:not(.ofilt) button'), bo = $$('.ofilt button');
    bo.forEach(function (b) {
      b.addEventListener('click', function () {
        org = b.dataset.o;
        bo.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        filt();
      });
    });
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        lvl = b.dataset.f;
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        filt();
      });
    });
    if (srch) srch.addEventListener('input', filt);
    if (unsolved) unsolved.addEventListener('change', filt);
    var rnd = document.getElementById('prandom');
    if (rnd) rnd.addEventListener('click', function () {
      var pool = ps.filter(function (p) { return !p.classList.contains('hidden-lv') && !p.classList.contains('done'); });
      if (!pool.length) pool = ps.filter(function (p) { return !p.classList.contains('hidden-lv'); });
      if (!pool.length) return;
      var p = pool[Math.floor(Math.random() * pool.length)];
      $$('.p.flash-hl').forEach(function (x) { x.classList.remove('flash-hl'); });
      p.scrollIntoView({ behavior: 'smooth', block: 'center' }); p.classList.add('flash-hl');
      setTimeout(function () { p.classList.remove('flash-hl'); }, 2400);
    });
  }

  /* ---------- extern placement (course announcement and syllabus draft 2026/27) ---------- */
  function placement(t1, t2, t3) {
    var s = Math.round((t1 + t2 + t3) * 10) / 10, miss = [];
    if (t1 < 6) miss.push('Тема 1: ' + t1 + ' &lt; 6'); if (t2 < 3.5) miss.push('Тема 2: ' + t2 + ' &lt; 3,5'); if (t3 < 3.5) miss.push('Тема 3: ' + t3 + ' &lt; 3,5');
    if (s >= 15 && !miss.length) return { k: 'waiver', s: s, t: '✓ Course Waiver — курс зараховано' };
    if (s >= 9) return { k: 'partial', s: s, t: 'Partial Track' + (s >= 15 ? ' (до зарахування бракує мінімуму: ' + miss.join(', ') + ')' : ' · до зарахування ще ' + Math.round((15 - s) * 10) / 10 + ' б.' + (miss.length ? ' і мінімум у темі (' + miss.join(', ') + ')' : '')) };
    return { k: 'full', s: s, t: 'Full Track · до Partial ще ' + Math.round((9 - s) * 10) / 10 + ' б.' };
  }
  window.LINAL_PLACEMENT = placement;
  var ec = document.getElementById('ext-calc');
  if (ec) {
    var eIn = $$('[data-ext]', ec), eRes = document.getElementById('ext-res');
    var calcExt = function () {
      if (eIn.every(function (i) { return i.value === ''; })) { eRes.textContent = 'Введіть бали за темами, щоб побачити результат.'; eRes.className = 'extres'; return; }
      var v = eIn.map(function (i, n) { return Math.min([10, 6, 6][n], Math.max(0, +i.value || 0)); }), p = placement(v[0], v[1], v[2]);
      eRes.innerHTML = '<b>' + p.s + ' / 22 → ' + Math.round(p.s * 5) + ' / 110.</b> ' + p.t; eRes.className = 'extres ' + p.k;
    };
    eIn.forEach(function (i) { i.addEventListener('input', calcExt); });
  }
  /* countdown to the extern test and its registration deadline */
  $$('[data-countdown]').forEach(function (el) {
    var now = new Date(), exam = new Date('2026-12-18T10:00:00+02:00'), reg = new Date('2026-12-14T12:00:00+02:00');
    if (now > new Date('2026-12-18T15:00:00+02:00')) { el.hidden = true; return; }
    var days = Math.ceil((exam - now) / 864e5), regLeft = reg - now;
    el.innerHTML = '<b>Екстерн-тест 18 грудня</b> · ' + (days > 0 ? 'залишилось ' + days + ' ' + (days === 1 ? 'день' : days < 5 ? 'дні' : 'днів') : 'сьогодні') +
      '. Три сесії по 80 хв: 10:00, 11:30, 13:30. Можна один аркуш А4 з формулами (<a href="cheatsheet.html#s0">готовий тут</a>).<br>' +
      (regLeft > 0 ? '<b>Реєстрація до понеділка 14.12, 12:00</b> — за формою з оголошення курсу (Moodle / канал). Без реєстрації тест написати не можна.' : 'Реєстрацію закрито 14.12 о 12:00.');
  });

  /* ---------- tests ---------- */
  var scores = load(KEY_T);
  $$('.test').forEach(function (t) {
    var out = t.querySelector('.timer output'), go = t.querySelector('[data-act="go"]'),
      rs = t.querySelector('[data-act="reset"]'), rev = t.querySelector('[data-act="reveal"]');
    var FULL = +t.dataset.sec || 3600, MAXP = +t.dataset.max || 20, MUL = +t.dataset.mul || 0, left = FULL, iv = null;
    function show() {
      var m = Math.floor(left / 60), s = left % 60;
      out.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      out.classList.toggle('low', left <= 600);
    }
    function stop() { clearInterval(iv); iv = null; go.textContent = left === FULL ? 'Старт' : 'Продовжити'; }
    go.addEventListener('click', function () {
      if (iv) { stop(); return; }
      go.textContent = 'Пауза';
      iv = setInterval(function () {
        left--; show();
        if (left <= 0) { stop(); go.textContent = 'Час вийшов'; t.classList.remove('locked'); }
      }, 1000);
    });
    rs.addEventListener('click', function () { stop(); left = FULL; show(); go.textContent = 'Старт'; });
    rev.addEventListener('click', function () {
      t.classList.toggle('locked');
      rev.textContent = t.classList.contains('locked') ? 'Показати відповіді' : 'Сховати відповіді';
    });
    show();

    var inputs = $$('input[data-max]', t), sum = t.querySelector('.score b'), TOPS = (t.dataset.topics || '').split(',').filter(Boolean), vEl = null;
    if (TOPS.length) { vEl = document.createElement('span'); vEl.className = 'exverdict'; t.querySelector('.score').appendChild(vEl); }
    function total() {
      var s = 0; inputs.forEach(function (i) { s += Math.min(+i.dataset.max, Math.max(0, +i.value || 0)); });
      s = Math.round(s * 10) / 10;
      sum.textContent = s + ' / ' + MAXP + (MUL ? ' → оцінка ' + Math.round(s * MUL) + ' / ' + MAXP * MUL : '');
      if (TOPS.length) {
        var tt = [0, 0, 0]; inputs.forEach(function (i, n) { tt[+TOPS[n] - 1] += Math.min(+i.dataset.max, Math.max(0, +i.value || 0)); });
        var p = placement(tt[0], tt[1], tt[2]);
        vEl.innerHTML = 'Т1 ' + tt[0] + '/10 · Т2 ' + tt[1] + '/6 · Т3 ' + tt[2] + '/6 — ' + p.t; vEl.className = 'exverdict ' + p.k;
      }
    }
    inputs.forEach(function (i) {
      if (scores[i.id] != null) i.value = scores[i.id];
      i.addEventListener('input', function () {
        scores = load(KEY_T);
        if (i.value === '') delete scores[i.id]; else scores[i.id] = +i.value;
        save(KEY_T, scores); total();
      });
    });
    total();
  });

  /* ---------- home dashboard ---------- */
  var meters = $$('[data-meter]');
  if (meters.length) {
    var all = 0, got = 0;
    meters.forEach(function (m) {
      var b = m.dataset.meter, tot = +m.dataset.total;
      var d = Object.keys(doneVis).filter(function (k) { return k.split('.')[0] === b; }).length;
      all += tot; got += d;
      m.querySelector('b').style.width = (100 * d / tot) + '%';
      var lab = document.querySelector('[data-mlabel="' + b + '"]');
      if (lab) lab.textContent = d + ' з ' + tot + ' задач';
    });
    var el = document.getElementById('st-done'); if (el) el.textContent = got + ' / ' + all;
    [1, 2, 3].forEach(function (n) {
      var s = 0, any = false;
      Object.keys(scores).forEach(function (k) { if (k.indexOf('s' + n + '_') === 0) { s += scores[k]; any = true; } });
      var e = document.getElementById('st-t' + n); if (e) e.textContent = any ? s + ' / 20' : '—';
    });
  }

  /* ---------- material TOC scrollspy ---------- */
  var toc = $$('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { var id = a.getAttribute('href').slice(1); var s = document.getElementById(id); if (s) map[id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { toc.forEach(function (a) { a.classList.remove('on'); }); map[e.target.id].classList.add('on'); }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- theme toggle: auto → light → dark ---------- */
  var THEMES = [['', 'Авто', 'Тема: як у системі'], ['light', 'Світла', 'Тема: світла'], ['dark', 'Темна', 'Тема: темна']];
  var tw = document.querySelector('.top .wrap');
  if (tw) {
    var tbtn = document.createElement('button'); tbtn.type = 'button'; tbtn.className = 'theme-btn'; tbtn.id = 'theme-btn';
    var cur = ''; try { cur = localStorage.getItem('linal-theme') || ''; } catch (e) {}
    function paint() {
      var t = THEMES.filter(function (x) { return x[0] === cur; })[0] || THEMES[0];
      tbtn.innerHTML = '<span aria-hidden="true">' + (cur === 'dark' ? '☾' : cur === 'light' ? '☀' : '◐') + '</span>'; tbtn.title = t[2];
      tbtn.setAttribute('aria-label', t[2] + '. Натисніть, щоб змінити');
      if (cur) document.documentElement.setAttribute('data-theme', cur); else document.documentElement.removeAttribute('data-theme');
      window.dispatchEvent(new Event('linal-theme'));
    }
    tbtn.addEventListener('click', function () {
      var i = THEMES.map(function (x) { return x[0]; }).indexOf(cur); cur = THEMES[(i + 1) % 3][0];
      try { if (cur) localStorage.setItem('linal-theme', cur); else localStorage.removeItem('linal-theme'); } catch (e) {}
      paint();
    });
    tw.appendChild(tbtn); paint(); setTop();
  }

  /* ---------- auto-save to a file on disk: survives even when the browser wipes site data ---------- */
  function dumpAll() {
    var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('linal-') === 0 && k !== 'linal-theme') o[k] = localStorage.getItem(k); } } catch (e) {}
    return o;
  }
  var FS_OK = 'showSaveFilePicker' in window && !!window.indexedDB, fsHandle = null, fsLast = '', fsTimer = null, fsListeners = [];
  function idb(mode, fn) {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('linal-fs', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('h'); };
      r.onerror = function () { no(r.error); };
      r.onsuccess = function () { var db = r.result, tx = db.transaction('h', mode), q = fn(tx.objectStore('h')); tx.oncomplete = function () { db.close(); ok(q && q.result); }; tx.onerror = function () { db.close(); no(tx.error); }; };
    });
  }
  var fsToast = null;
  function fsState(s) {
    fsListeners.forEach(function (f) { f(s); });
    if (s === 'prompt' && !document.getElementById('fs-box') && !fsToast) {
      fsToast = document.createElement('div'); fsToast.className = 'fstoast'; fsToast.setAttribute('role', 'status');
      fsToast.innerHTML = '<span>Автозбереження у файл на паузі.</span>';
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn sm'; bt.textContent = 'Продовжити';
      bt.addEventListener('click', function () { fsHandle.requestPermission({ mode: 'readwrite' }).then(function (p) { if (p === 'granted') { fsToast.remove(); fsToast = null; fsWrite(true); } }); });
      fsToast.appendChild(bt); document.body.appendChild(fsToast);
    }
  }
  function fsWrite(force) {
    if (!fsHandle) return Promise.resolve(false);
    return fsHandle.queryPermission({ mode: 'readwrite' }).then(function (p) {
      if (p !== 'granted') { fsState('prompt'); return false; }
      var d = dumpAll(), key; delete d['linal-bk']; key = JSON.stringify(d);
      if (!force && key === fsLast) { fsState('ok'); return true; }
      return fsHandle.createWritable().then(function (w) {
        return w.write(JSON.stringify({ app: 'linal-extern', saved: new Date().toISOString(), data: dumpAll() }, null, 1)).then(function () { return w.close(); });
      }).then(function () { fsLast = key; try { localStorage.setItem('linal-bk', today()); } catch (e) {} fsState('ok'); return true; });
    }).catch(function () { fsState('err'); return false; });
  }
  function fsStart() {
    if (fsTimer) return;
    fsTimer = setInterval(fsWrite, 15000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) fsWrite(); });
    window.addEventListener('pagehide', function () { fsWrite(); });
  }
  var fsReady = FS_OK ? idb('readonly', function (s) { return s.get('file'); }).then(function (h) {
    fsHandle = h || null; if (fsHandle) { fsStart(); fsWrite(); } else fsState('none'); return fsHandle;
  }).catch(function () { fsState('none'); return null; }) : Promise.resolve(null);

  /* ---------- progress backup (home) ---------- */
  var bk = document.getElementById('backup');
  if (bk) {
    var out = document.getElementById('bk-code'), msgB = document.getElementById('bk-msg');
    function dump() { return dumpAll(); }
    /* Only known keys with the expected shape are accepted, so a code pasted from someone else
       cannot smuggle markup or scripts into the pages that later display these values. */
    function sanitizeBackup(o) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
      var out = {}, int = function (v, max) { v = Math.floor(Number(v)); return isFinite(v) && v >= 0 && v <= max ? v : null; };
      function flags(raw, re) {
        var v; try { v = JSON.parse(raw); } catch (e) { return null; }
        if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
        var r = {}; Object.keys(v).forEach(function (k) { if (re.test(k) && v[k]) r[k] = 1; }); return JSON.stringify(r);
      }
      if (typeof o['linal-done'] === 'string') { var a1 = flags(o['linal-done'], /^[1-8]\.\d{1,2}$/); if (a1) out['linal-done'] = a1; }
      if (typeof o['linal-read'] === 'string') { var a2 = flags(o['linal-read'], /^b[1-8]$/); if (a2) out['linal-read'] = a2; }
      if (typeof o['linal-cards-unknown'] === 'string') { var a3 = flags(o['linal-cards-unknown'], /^\d{1,3}$/); if (a3) out['linal-cards-unknown'] = a3; }
      if (typeof o['linal-tests'] === 'string') {
        try { var t = JSON.parse(o['linal-tests']), rt = {};
          Object.keys(t || {}).forEach(function (k) { var v = int(t[k], 5); if (/^s[1-4]_[1-5]$/.test(k) && v !== null) rt[k] = v; var h = Math.round(Number(t[k]) * 2) / 2; if (/^e[0-4]_\d{1,2}_[1-9]$/.test(k) && isFinite(h) && h >= 0 && h <= 3) rt[k] = h; });
          out['linal-tests'] = JSON.stringify(rt); } catch (e) {}
      }
      if (typeof o['linal-trainer'] === 'string') {
        try { var tr0 = JSON.parse(o['linal-trainer']) || {}, rt2 = { t: {}, best: int(tr0.best, 100000) || 0 };
          if (int(tr0.exam, 10)) rt2.exam = int(tr0.exam, 10);
          rt2.q = {}; Object.keys(tr0.q || {}).forEach(function (k) { var v = int(tr0.q[k], 3); if (/^q[1-6]$/.test(k) && v !== null) rt2.q[k] = v; });
          Object.keys(tr0.t || {}).forEach(function (k) {
            var e = tr0.t[k] || {}, ok = int(e.ok, 1e6), all = int(e.all, 1e6);
            if (/^[a-z0-9]{2,8}$/.test(k) && ok !== null && all !== null && ok <= all) rt2.t[k] = { ok: ok, all: all };
          });
          out['linal-trainer'] = JSON.stringify(rt2); } catch (e) {}
      }
      if (typeof o['linal-days'] === 'string') {
        try { var dd = JSON.parse(o['linal-days']); if (Array.isArray(dd)) out['linal-days'] = JSON.stringify(dd.filter(function (x) { return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x); }).slice(-400)); } catch (e) {}
      }
      if (typeof o['linal-exam'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o['linal-exam'])) out['linal-exam'] = o['linal-exam'];
      if (['normal', 'super', 'deep'].indexOf(o['linal-mode']) >= 0) out['linal-mode'] = o['linal-mode'];
      if (int(o['linal-lab-won'], 1e6) !== null) out['linal-lab-won'] = String(int(o['linal-lab-won'], 1e6));
      if (typeof o['linal-path'] === 'string') { var a4 = flags(o['linal-path'], /^[a-z0-9]{1,4}$/); if (a4) out['linal-path'] = a4; }
      if (typeof o['linal-grades'] === 'string') {
        try { var g0 = JSON.parse(o['linal-grades']) || {}, rg = {};
          Object.keys(g0).forEach(function (k) { var mx = k.charAt(0) === 'q' ? 5 : k === 't3' ? 30 : 25, v = Math.round(Number(g0[k]) * 2) / 2; if (/^(q([1-9]|1[0-2])|t[1-3])$/.test(k) && isFinite(v) && v >= 0 && v <= mx) rg[k] = v; });
          if (g0.tr === 'f' || g0.tr === 'p') rg.tr = g0.tr;
          out['linal-grades'] = JSON.stringify(rg); } catch (e) {}
      }
      if (o['linal-fmt'] === '3') { /* migrated format marker travels with the backup */ }
      if (typeof o['linal-bk'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o['linal-bk'])) out['linal-bk'] = o['linal-bk'];
      if (!Object.keys(out).length) return null;
      var from = Math.max(1, Math.min(3, Math.floor(+o['linal-v'] || 1)));
      if (from < 3) { /* a code saved before the current layout */
        if (out['linal-done']) out['linal-done'] = JSON.stringify(migrateDone(JSON.parse(out['linal-done']), from));
        if (out['linal-read']) out['linal-read'] = JSON.stringify(migrateRead(JSON.parse(out['linal-read']), from));
        if (out['linal-tests']) out['linal-tests'] = JSON.stringify(migrateTests(JSON.parse(out['linal-tests']), from));
      }
      out['linal-v'] = '3';
      return out;
    }
    function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
    function dec(s) { return JSON.parse(decodeURIComponent(escape(atob(s.trim())))); }
    document.getElementById('bk-export').addEventListener('click', function () {
      var code = enc(dump()); out.value = code; out.select();
      var done2 = function () { msgB.textContent = 'Код скопійовано. Вставте його на іншому пристрої в це саме поле й натисніть «Відновити».'; };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done2, function () { msgB.textContent = 'Скопіюйте код із поля вручну (Ctrl+C).'; });
      else msgB.textContent = 'Скопіюйте код із поля вручну (Ctrl+C).';
    });
    function restore(o) {
      var clean = sanitizeBackup(o);
      if (!clean) throw new Error('bad backup');
      Object.keys(clean).forEach(function (k) { localStorage.setItem(k, clean[k]); });
      msgB.textContent = 'Прогрес відновлено. Оновлюю сторінку…'; setTimeout(function () { location.reload(); }, 900);
    }
    function markBk() { try { localStorage.setItem('linal-bk', today()); } catch (e) {} bkView(); }
    document.getElementById('bk-import').addEventListener('click', function () {
      try { restore(dec(out.value)); } catch (e) { msgB.textContent = 'Не вдалося прочитати код. Перевірте, що вставили його повністю.'; }
    });
    /* backup as a file on the device */
    document.getElementById('bk-file').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify({ app: 'linal-extern', saved: new Date().toISOString(), data: dump() }, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'linal-progress-' + today() + '.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      markBk(); msgB.textContent = 'Файл збережено в «Завантаження». Тримайте його в хмарі чи на іншому диску: з нього прогрес відновлюється на будь-якому пристрої.';
    });
    var fin = document.getElementById('bk-filein');
    fin.addEventListener('change', function () {
      var f = fin.files && fin.files[0]; if (!f) return;
      if (f.size > 1e6) { msgB.textContent = 'Файл завеликий для файлу прогресу.'; return; }
      var rdr = new FileReader();
      rdr.onload = function () { try { var j = JSON.parse(rdr.result); restore(j && j.data ? j.data : j); } catch (e) { msgB.textContent = 'Це не файл прогресу цього сайту.'; } };
      rdr.readAsText(f); fin.value = '';
    });
    /* persistent storage: ask the browser not to evict this site's data */
    var stEl = document.getElementById('bk-store'), pBtn = document.getElementById('bk-persist');
    function bkView() {
      var last = ''; try { last = localStorage.getItem('linal-bk') || ''; } catch (e) {}
      document.getElementById('bk-last').textContent = last ? 'Остання резервна копія: ' + last + '.' : 'Резервних копій ще не було.';
    }
    function storeView() {
      if (!(navigator.storage && navigator.storage.persisted)) { stEl.textContent = 'Цей браузер не повідомляє про стан сховища. Найнадійніше — час від часу зберігати файл прогресу.'; pBtn.hidden = true; return; }
      navigator.storage.persisted().then(function (p) {
        stEl.textContent = p ? '✓ Сховище постійне: браузер не видалить прогрес сам — лише якщо ви вручну очистите дані сайту.' : 'Сховище звичайне: за нестачі місця браузер теоретично може його очистити. Натисніть кнопку, щоб попросити постійне.';
        pBtn.hidden = p;
      });
    }
    pBtn.addEventListener('click', function () {
      navigator.storage.persist().then(function (ok) {
        msgB.textContent = ok ? 'Готово: прогрес на цьому пристрої захищено від автоматичного очищення.' : 'Браузер поки не погодився (часто так буває, доки сайт не встановлено як застосунок або не додано в закладки). Збережіть файл прогресу — це працює завжди.';
        storeView();
      });
    });
    bkView(); storeView();
    var snapRaw = null; try { snapRaw = JSON.parse(localStorage.getItem('linal-snap') || 'null'); } catch (e) {}
    var snapBtn = document.getElementById('bk-snap');
    if (snapBtn && snapRaw && snapRaw.data) {
      snapBtn.hidden = false; snapBtn.textContent = 'Повернути дані до оновлення від ' + String(snapRaw.at || '').slice(0, 10);
      snapBtn.addEventListener('click', function () { var d = snapRaw.data; d['linal-v'] = String(snapRaw.from || 1); try { localStorage.removeItem('linal-fmt'); } catch (e) {} restore(d); });
    }
    /* auto-save file UI */
    var fsBox = document.getElementById('fs-box');
    if (fsBox && FS_OK) {
      fsBox.hidden = false;
      var fsSt = document.getElementById('fs-state'), fsPick = document.getElementById('fs-pick'), fsRes = document.getElementById('fs-resume'), fsOff = document.getElementById('fs-off'), fsRest = document.getElementById('fs-restore');
      var empty = !localStorage.getItem(KEY_P);
      fsListeners.push(function (s) {
        fsPick.hidden = s !== 'none'; fsOff.hidden = s === 'none'; fsRes.hidden = s !== 'prompt' && s !== 'err';
        fsRest.hidden = !(fsHandle && empty);
        fsSt.textContent = s === 'ok' ? '✓ Автозбереження увімкнено: кожні 15 секунд і при закритті вікна прогрес записується у файл «' + fsHandle.name + '» на вашому диску.' :
          s === 'prompt' ? 'Автозбереження на паузі: браузер просить знову дозволити запис у файл «' + fsHandle.name + '». Натисніть «Продовжити автозбереження».' :
          s === 'err' ? 'Не вдалося записати файл (його перемістили чи видалили?). Оберіть файл заново.' :
          'Вимкнено. Оберіть файл — і прогрес сам зберігатиметься на диск, навіть якщо браузер очистить дані сайту.';
      });
      fsPick.addEventListener('click', function () {
        window.showSaveFilePicker({ suggestedName: 'linal-progress.json', types: [{ description: 'Прогрес «Лінал»', accept: { 'application/json': ['.json'] } }] }).then(function (h) {
          fsHandle = h; return idb('readwrite', function (s) { return s.put(h, 'file'); });
        }).then(function () { fsStart(); return fsWrite(true); }).catch(function (e) { if (e && e.name !== 'AbortError') msgB.textContent = 'Не вдалося обрати файл.'; });
      });
      fsRes.addEventListener('click', function () {
        fsHandle.requestPermission({ mode: 'readwrite' }).then(function (p) { if (p === 'granted') fsWrite(true); else fsState('prompt'); }).catch(function () { fsState('err'); });
      });
      fsOff.addEventListener('click', function () { idb('readwrite', function (s) { return s.delete('file'); }).then(function () { fsHandle = null; fsState('none'); }); });
      fsRest.addEventListener('click', function () {
        fsHandle.requestPermission({ mode: 'read' }).then(function (p) { if (p !== 'granted') throw new Error('denied'); return fsHandle.getFile(); })
          .then(function (f) { return f.text(); }).then(function (t) { var j = JSON.parse(t); restore(j && j.data ? j.data : j); })
          .catch(function () { msgB.textContent = 'Не вдалося прочитати файл автозбереження. Спробуйте «Відновити з файлу» і виберіть його вручну.'; });
      });
      fsReady.then(function () { fsState(fsHandle ? 'ok' : 'none'); if (fsHandle) fsWrite(); });
    }
    document.getElementById('bk-export').addEventListener('click', markBk);
    var rs = document.getElementById('bk-reset'), armed = false;
    rs.addEventListener('click', function () {
      if (!armed) { armed = true; rs.textContent = 'Точно скинути? Натисніть ще раз'; msgB.textContent = 'Буде видалено позначки задач, бали контрольних і статистику тренажера.'; setTimeout(function () { armed = false; rs.textContent = 'Скинути прогрес'; }, 4000); return; }
      Object.keys(dump()).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      msgB.textContent = 'Прогрес скинуто.'; setTimeout(function () { location.reload(); }, 700);
    });
  }

  /* ---------- cheatsheet: print one A4 sheet ---------- */
  $$('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.body.setAttribute('data-only', b.dataset.print);
      window.print();
      setTimeout(function () { document.body.removeAttribute('data-only'); }, 500);
    });
  });

  /* ---------- mode chip in the header ---------- */
  if (tw) {
    var mc = document.createElement('button'); mc.type = 'button'; mc.className = 'mode-btn ' + MODE; mc.id = 'mode-btn';
    var ML = { normal: ['Силабус', 'Режим «За силабусом»: блоки 1–4, лише матеріал курсу.'], super: ['Супер', 'Режим «Супер»: силабус і блок 5 «Інструменти глибше».'], deep: ['Поглиблений', 'Режим «Поглиблений»: усе разом із блоками 6–8 (простори, евклідові простори, перетворення).'] };
    var NEXT = { normal: 'super', super: 'deep', deep: 'normal' };
    mc.innerHTML = '<span class="md"></span>' + ML[MODE][0];
    mc.title = ML[MODE][1] + ' Натисніть, щоб перейти до «' + ML[NEXT[MODE]][0] + '».';
    mc.setAttribute('aria-label', mc.title);
    mc.addEventListener('click', function () { setMode(NEXT[MODE]); });
    var sb = document.getElementById('search-btn'); tw.insertBefore(mc, sb || document.getElementById('theme-btn') || null);
  }

  /* ---------- mobile menu ---------- */
  if (top && tw) {
    var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'menu-btn'; mb.id = 'menu-btn';
    mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Меню розділів');
    tw.appendChild(mb);
    mb.innerHTML = '<span aria-hidden="true">☰</span>'; var mbIcon = mb.firstChild;
    var setMenu = function (on) { top.classList.toggle('open', on); mb.setAttribute('aria-expanded', on ? 'true' : 'false'); mbIcon.textContent = on ? '✕' : '☰'; };
    setMenu(false);
    mb.addEventListener('click', function () { setMenu(!top.classList.contains('open')); });
    top.querySelector('nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (top.classList.contains('open') && !top.contains(e.target)) setMenu(false); });
    setTop();
  }

  /* ---------- conspect: table of contents for phones and tablets ---------- */
  var toc0 = document.querySelector('.toc'), art = document.querySelector('.layout > article');
  if (toc0 && art) {
    var md = document.createElement('details'); md.className = 'mtoc';
    md.innerHTML = '<summary>Зміст конспекту</summary><nav aria-label="Зміст (мобільний)">' + toc0.innerHTML + '</nav>';
    var h1 = art.querySelector('h1');
    if (h1 && h1.nextElementSibling) art.insertBefore(md, h1.nextElementSibling); else art.insertBefore(md, art.firstChild);
    md.addEventListener('click', function (e) { if (e.target.closest('a')) md.open = false; });
  }

  /* ---------- activity days (for the streak) ---------- */
  function today(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function markActive() {
    var days = []; try { days = JSON.parse(localStorage.getItem('linal-days') || '[]'); } catch (e) {}
    if (days[days.length - 1] !== today()) { days.push(today()); if (days.length > 400) days = days.slice(-400); try { localStorage.setItem('linal-days', JSON.stringify(days)); } catch (e) {} }
  }
  var mainEl = document.querySelector('main');
  if (mainEl) mainEl.addEventListener('click', function (e) {
    if (e.target.closest('#drill button, #frow button, .p input[type=checkbox], #rapply, .test input, [data-act="go"]')) markActive();
  });

  /* ---------- read marks (conspect) ---------- */
  var READ = load('linal-read');
  $$('[data-read]').forEach(function (cb) {
    var b = cb.dataset.read; cb.checked = !!READ[b];
    function sync() { $$('.toc a[href="#' + b + '"], .mtoc a[href="#' + b + '"]').forEach(function (a) { a.classList.toggle('rd', cb.checked); }); }
    cb.addEventListener('change', function () { READ = load('linal-read'); if (cb.checked) READ[b] = 1; else delete READ[b]; save('linal-read', READ); sync(); markActive(); });
    sync();
  });

  /* ---------- home dashboard ---------- */
  var dash = document.getElementById('dash');
  if (dash) {
    var days = []; try { days = JSON.parse(localStorage.getItem('linal-days') || '[]'); } catch (e) {}
    var set = {}; days.forEach(function (d) { set[d] = 1; });
    var streak = 0, off = set[today()] ? 0 : -1; while (set[today(off - streak)]) streak++;
    var week = []; for (var i = -6; i <= 0; i++) week.push(set[today(i)] ? 1 : 0);
    var wd = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    document.getElementById('d-streak').innerHTML = '<b>' + streak + '</b><span>' + (streak === 1 ? 'день' : streak >= 2 && streak <= 4 ? 'дні' : 'днів') + ' поспіль</span>' +
      '<div class="week">' + week.map(function (v, i) { var d = new Date(); d.setDate(d.getDate() - 6 + i); return '<i class="' + (v ? 'on' : '') + '" title="' + today(i - 6) + '">' + wd[d.getDay()] + '</i>'; }).join('') + '</div>';

    var ex = document.getElementById('d-exam'), exIn = document.getElementById('exam-date');
    var totalP = 0; $$('[data-meter]').forEach(function (m) { totalP += +m.dataset.total; });
    function examView() {
      var v = ''; try { v = localStorage.getItem('linal-exam') || ''; } catch (e) {}
      if (!v && new Date() < new Date('2026-12-19')) v = '2026-12-18'; /* the extern test, until you set your own date */
      exIn.value = v;
      if (!v) { ex.innerHTML = '<span class="mut">Вкажіть дату тесту чи екзамену, і тут з\'явиться відлік та денна норма.</span>'; return; }
      var ms = new Date(v + 'T00:00:00') - new Date(today() + 'T00:00:00'), n = Math.round(ms / 864e5);
      var left = totalP - Object.keys(doneVis).length;
      if (n < 0) { ex.innerHTML = '<b>Дата минула</b><span>Вкажіть нову дату.</span>'; return; }
      if (n === 0) { ex.innerHTML = '<b>Сьогодні</b><span>Успіху! Перегляньте шпаргалку й картки «не знаю».</span>'; return; }
      ex.innerHTML = '<b>' + n + '</b><span>' + (n === 1 ? 'день' : n >= 2 && n <= 4 ? 'дні' : 'днів') + ' до тесту</span>' +
        '<span class="mut">Норма: ≈ ' + Math.max(1, Math.ceil(left / n)) + ' задач на день, щоб закрити решту (' + left + ').</span>';
    }
    exIn.addEventListener('change', function () { try { if (exIn.value) localStorage.setItem('linal-exam', exIn.value); else localStorage.removeItem('linal-exam'); } catch (e) {} examView(); });
    examView();

    /* recommendations */
    var rec = [], tr = load('linal-trainer'), unkC = load('linal-cards-unknown');
    var NAMES = { det2: 'det 2×2', det3: 'det 3×3', det4: 'det 4×4', inv2: 'обернена 2×2', sle2: 'СЛАР 2×2', sle3: 'СЛАР 3×3', mul: 'добуток матриць', geom: 'образ точки', comp: 'композиція', prop: 'властивості det', param: 'параметр', area: 'площа трикутника', mateq: 'матричне рівняння', eig: 'власні значення', rank: 'ранг', proj: 'проєкція', dims: 'розміри', vecop: 'дії з векторами', arith: 'матрична арифметика', cramer: 'Крамер', lincomb: 'лінійна комбінація', dep: 'залежність', perm: 'інверсії', cross: 'векторний добуток', vol: 'об\'єм', coord: 'координати', simil: 'матриця в базисі' };
    var weak = Object.keys(tr.t || {}).filter(function (k) { return NAMES[k]; }).map(function (k) { var t = tr.t[k], al = +t.all || 0, ok0 = +t.ok || 0; return { k: k, all: al, acc: al ? ok0 / al : 1 }; })
      .filter(function (x) { return x.all >= 3 && x.acc < .7; }).sort(function (a, b) { return a.acc - b.acc; });
    weak.slice(0, 2).forEach(function (w) { rec.push('Тренажер «' + (NAMES[w.k] || w.k) + '»: лише ' + Math.round(w.acc * 100) + ' % правильних. <a href="trainer.html">Потренуватися</a>'); });
    var bkd = ''; try { bkd = localStorage.getItem('linal-bk') || ''; } catch (e) {}
    if (Object.keys(done).length >= 10 && (!bkd || (new Date(today()) - new Date(bkd)) / 864e5 > 14)) rec.push('Збережіть резервну копію прогресу файлом' + (bkd ? ' (остання — ' + bkd + ')' : '') + '. <a href="#backup-h">Зберегти</a>');
    var nUnk = Object.keys(unkC).length;
    if (nUnk) rec.push('Картки «не знаю»: ' + nUnk + '. <a href="trainer.html#cards">Повторити</a>');
    var blocks = $$('[data-meter]').map(function (m) {
      var b = m.dataset.meter, d = Object.keys(doneVis).filter(function (k) { return k.split('.')[0] === b; }).length;
      return { b: b, share: d / +m.dataset.total, name: m.closest('li').querySelector('h3').textContent };
    }).sort(function (a, b) { return a.share - b.share; });
    var R = load('linal-read');
    var unread = blocks.filter(function (x) { return !R['b' + x.b]; });
    if (unread.length) rec.push('Конспект: блок «' + unread[0].name + '» ще не позначено як прочитаний. <a href="material.html#b' + unread[0].b + '">Читати</a>');
    if (blocks[0].share < 1) rec.push('Найменше розв\'язано в темі «' + blocks[0].name + '» (' + Math.round(blocks[0].share * 100) + ' %). <a href="problems.html#b' + blocks[0].b + '">До задач</a>');
    var tsc = load(KEY_T), anyTest = Object.keys(tsc).length;
    if (!anyTest && Object.keys(doneVis).length >= 20) rec.push('Ви вже розв\'язали ' + Object.keys(doneVis).length + ' задач, час для пробної контрольної. <a href="tests.html">Почати</a>');
    if (!tr.exam) rec.push('Спробуйте міні-тест: 10 задач за 15 хвилин. <a href="trainer.html">Почати</a>');
    /* accuracy by trainer topic */
    var bars = document.getElementById('acc-bars');
    if (bars) {
      var rows = Object.keys(tr.t || {}).filter(function (k) { return NAMES[k]; }).map(function (k) { var t = tr.t[k]; return { k: k, all: Math.max(0, +t.all || 0), ok: Math.min(Math.max(0, +t.ok || 0), Math.max(0, +t.all || 0)) }; }).filter(function (x) { return x.all > 0; })
        .sort(function (a, b) { return a.ok / a.all - b.ok / b.all; });
      bars.innerHTML = rows.length ? rows.map(function (x) {
        var pc = Math.round(100 * x.ok / x.all), cls = pc >= 80 ? 'good' : pc >= 60 ? 'mid' : 'low';
        return '<div class="bar-row"><span class="bl">' + (NAMES[x.k] || x.k) + '</span><span class="bt"><i class="' + cls + '" style="width:' + pc + '%"></i></span><span class="bv">' + pc + ' % <span class="mut">(' + x.ok + '/' + x.all + ')</span></span></div>';
      }).join('') : '<p class="mut">Тут з\'явиться точність за кожною темою, щойно ви розв\'яжете кілька задач у <a href="trainer.html">тренажері</a>.</p>';
    }
    /* last 28 days */
    var heat = document.getElementById('heat');
    if (heat) {
      var cells = '', act = 0;
      for (var hd = -27; hd <= 0; hd++) { var on1 = !!set[today(hd)]; if (on1) act++; cells += '<i class="' + (on1 ? 'on' : '') + (hd === 0 ? ' today' : '') + '" title="' + today(hd) + (on1 ? ': займались' : '') + '"></i>'; }
      heat.innerHTML = cells;
      document.getElementById('heat-sum').textContent = 'Днів із заняттями: ' + act + ' з 28. Квадратик сьогодні обведено.';
    }
    document.getElementById('d-rec').innerHTML = rec.slice(0, 4).map(function (r) { return '<li>' + r + '</li>'; }).join('');
  }

  /* ---------- offline / installable app ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var installBtn = document.getElementById('install-btn'), deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (installBtn) installBtn.hidden = false; });
  if (installBtn) installBtn.addEventListener('click', function () {
    if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
  });

  /* print button (cheatsheet) */
  $$('[data-act="print"]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
})();
