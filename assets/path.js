/* «Шлях»: a step-by-step route through MATH112 and beyond. Progress is read from what the rest of the site already stores. */
(function () {
  'use strict';
  function ld(k) { try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var MODE = document.documentElement.getAttribute('data-mode') || 'super';
  var LEVEL = { normal: 1, super: 2, deep: 3 }[MODE] || 2;
  var done = ld('linal-done'), read = ld('linal-read'), tr = ld('linal-trainer'), tests = ld('linal-tests'), man = ld('linal-path');
  var trT = tr.t && typeof tr.t === 'object' ? tr.t : {}, trQ = tr.q && typeof tr.q === 'object' ? tr.q : {};
  var PG = {"1|1.1–1.2 Розв'язання систем": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "1.9"], "1|Кількість розв'язків і параметри": ["1.10", "1.11", "1.12", "1.13", "1.14", "1.15", "1.16", "1.17"], "1|Моделювання (LO1)": ["1.18", "1.19", "1.20", "1.21", "1.22", "1.23", "1.24", "1.25", "1.26", "1.27", "1.28"], "2|1.3 Операції, розміри, транспонування": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9"], "2|1.4 Множення матриць": ["2.10", "2.11", "2.12", "2.13", "2.14", "2.15", "2.16", "2.17", "2.18", "2.19"], "2|Степені й многочлени": ["2.20", "2.21", "2.22", "2.23", "2.24", "2.25", "2.26"], "2|1.4 Перетворення площини": ["2.27", "2.28", "2.29", "2.30", "2.31", "2.32", "2.33", "2.34", "2.35", "2.36", "2.37", "2.38", "2.39"], "2|Ще практика: перетворення": ["2.40", "2.41", "2.42", "2.43", "2.44", "2.45", "2.46", "2.47", "2.48", "2.49", "2.50"], "2|Застосування із силабусу": ["2.51", "2.52", "2.53"], "3|2.1 Обернена матриця": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9", "3.10"], "3|2.2 Обчислення визначників": ["3.11", "3.12", "3.13", "3.14", "3.15", "3.16", "3.17", "3.18", "3.19", "3.20", "3.21"], "3|2.2 Властивості, площа, оборотність": ["3.22", "3.23", "3.24", "3.25", "3.26", "3.27", "3.28", "3.29", "3.30"], "3|2.3 Квадратні системи: обернена й Крамер": ["3.31", "3.32", "3.33", "3.34", "3.35", "3.36", "3.37", "3.38", "3.39"], "4|3.1 Лінійні комбінації": ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7"], "4|3.1 Залежність і незалежність": ["4.8", "4.9", "4.10", "4.11", "4.12", "4.13", "4.14", "4.15", "4.16"], "4|Залежність у даних": ["4.17", "4.18", "4.19"], "4|Підпростори": ["4.20"], "__all1__": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "1.9", "1.10", "1.11", "1.12", "1.13", "1.14", "1.15", "1.16", "1.17", "1.18", "1.19", "1.20", "1.21", "1.22", "1.23", "1.24", "1.25", "1.26", "1.27"], "__all2__": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9", "2.10", "2.11", "2.12", "2.13", "2.14", "2.15", "2.16", "2.17", "2.18", "2.20", "2.21", "2.22", "2.23", "2.24", "2.25", "2.27", "2.28", "2.29", "2.30", "2.31", "2.32", "2.33", "2.34", "2.35", "2.36", "2.37", "2.38", "2.40", "2.41", "2.42", "2.43", "2.44", "2.45", "2.46", "2.47", "2.48", "2.49", "2.51", "2.52", "2.53"], "__all3__": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.11", "3.12", "3.13", "3.14", "3.15", "3.16", "3.17", "3.18", "3.19", "3.22", "3.23", "3.24", "3.25", "3.26", "3.27", "3.28", "3.29", "3.30", "3.31", "3.32", "3.33", "3.34", "3.35", "3.36", "3.37", "3.38", "3.39"], "__all4__": ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12", "4.13", "4.14", "4.15", "4.16", "4.17", "4.18", "4.19"]};
  function ids() { var r = []; [].slice.call(arguments).forEach(function (g) { r = r.concat(PG[g] || []); }); return r; }
  function range(b, n) { var r = []; for (var i = 1; i <= n; i++) r.push(b + '.' + i); return r; }

  var STAGES = [
    { id: 'course', lvl: 1, title: 'Етап 1. Курс MATH112 за силабусом', sub: 'Три теми, шість ДЗ і квізів, три тести. Кожен крок: прочитати → розв\'язати → натренувати → квіз.' },
    { id: 'super', lvl: 2, title: 'Етап 2. «Супер»: техніка вище курсу', sub: 'Для тих, хто хоче писати тести з запасом і не боятися «зірочок».' },
    { id: 'deep', lvl: 3, title: 'Етап 3. «Поглиблений»: підготовка до MATH252 Applied Linear Algebra', sub: 'Простори, ортогональність, власні значення — фундамент для ML, статистики й графіки.' }
  ];
  var STEPS = [
    { st: 'course', id: 'c1', tag: 'Тема 1 · 1.1–1.2', title: 'Системи лінійних рівнянь і метод Гаусса', note: 'ДЗ 1: модель + розв\'язання з перевіркою + класифікація за ступінчастим виглядом. Квіз 1: моделювання, крок перетворення, кількість розв\'язків.', tasks: [
      { t: 'read', b: 'b1', label: 'Прочитати блок 1 і відповісти на чекпоінти', href: 'material.html#b1' },
      { t: 'probs', ids: ids('1|1.1–1.2 Розв\'язання систем', '1|Кількість розв\'язків і параметри'), need: 10, label: 'Розв\'язати задачі на Гаусса й кількість розв\'язків', href: 'problems.html#b1' },
      { t: 'probs', ids: ids('1|Моделювання (LO1)'), need: 4, label: 'Скласти й розв\'язати моделі (LO1)', href: 'problems.html#p1-18' },
      { t: 'drill', keys: ['sle2', 'sle3', 'param'], need: 6, label: 'Тренажер: СЛАР і параметр — 6 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q1', label: 'Квіз 1 у тренажері: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 'c2', tag: 'Тема 1 · 1.3', title: 'Вектори й матриці: розміри та операції', note: 'ДЗ 2: дії з векторами, матрична арифметика й транспонування, розміри. Квіз 2: те саме коротко.', tasks: [
      { t: 'read', b: 'b2', label: 'Прочитати блок 2 (розділи про розміри, операції, типи)', href: 'material.html#s6' },
      { t: 'probs', ids: ids('2|1.3 Операції, розміри, транспонування'), need: 6, label: 'Задачі на операції й транспонування', href: 'problems.html#b2' },
      { t: 'drill', keys: ['vecop', 'arith', 'dims'], need: 6, label: 'Тренажер: дії з векторами, арифметика, розміри — 6 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q2', label: 'Квіз 2: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 'c3', tag: 'Тема 1 · 1.4', title: 'Множення матриць і перетворення площини', note: 'ДЗ 3: застосування Ax, добуток матриць, пояснення порядку множення. Квіз 3: добуток, сумісність розмірів, інтерпретація.', tasks: [
      { t: 'probs', ids: ids('2|1.4 Множення матриць', '2|Степені й многочлени', '2|Застосування із силабусу'), need: 10, label: 'Задачі на множення й застосування', href: 'problems.html#p2-10' },
      { t: 'probs', ids: ids('2|1.4 Перетворення площини', '2|Ще практика: перетворення'), need: 8, label: 'Перетворення площини (покрутіть їх у лабораторії)', href: 'lab.html#viz' },
      { t: 'drill', keys: ['mul', 'geom', 'comp'], need: 6, label: 'Тренажер: добуток, образ точки, композиція — 6 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q3', label: 'Квіз 3: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 't1', tag: 'Тест 1', title: 'Пробна контрольна 1 (тема 1)', test: true, note: 'З аркушем А4 №1, 60 хвилин. Чесно виставте собі бали за ключем.', tasks: [
      { t: 'test', n: 1, need: 12, label: 'Пробна контрольна 1: 12+ з 20', href: 'tests.html#k1' }] },
    { st: 'course', id: 'c4', tag: 'Тема 2 · 2.1', title: 'Обернена матриця', note: 'ДЗ 4: обернена Жорданом–Гаусом, розв\'язання системи нею, цифрова перевірка. Квіз 4: перевірити обернену, пропущений крок, метод оберненої.', tasks: [
      { t: 'read', b: 'b3', label: 'Прочитати блок 3', href: 'material.html#b3' },
      { t: 'probs', ids: ids('3|2.1 Обернена матриця'), need: 6, label: 'Задачі на обернену', href: 'problems.html#b3' },
      { t: 'drill', keys: ['inv2', 'mateq'], need: 5, label: 'Тренажер: обернена 2×2, матричні рівняння — 5 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q4', label: 'Квіз 4: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 'c5', tag: 'Тема 2 · 2.2–2.3', title: 'Визначники, площа, метод оберненої й Крамер', note: 'ДЗ 5: визначник властивостями чи розкладом, Крамер, обґрунтування оборотності. Квіз 5: короткий det, властивість, умови методу.', tasks: [
      { t: 'probs', ids: ids('3|2.2 Обчислення визначників', '3|2.2 Властивості, площа, оборотність'), need: 10, label: 'Визначники та їхні властивості', href: 'problems.html#b3' },
      { t: 'probs', ids: ids('3|2.3 Квадратні системи: обернена й Крамер'), need: 5, label: 'Квадратні системи: обернена й Крамер', href: 'problems.html#b3' },
      { t: 'drill', keys: ['det2', 'det3', 'det4', 'prop', 'area', 'cramer'], need: 8, label: 'Тренажер: det, властивості, площа, Крамер — 8 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q5', label: 'Квіз 5: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 't2', tag: 'Тест 2', title: 'Пробна контрольна 2 (тема 2)', test: true, note: 'З аркушем А4 №2. Обернену перевіряйте добутком, Крамер — підстановкою.', tasks: [
      { t: 'test', n: 2, need: 12, label: 'Пробна контрольна 2: 12+ з 20', href: 'tests.html#k2' }] },
    { st: 'course', id: 'c6', tag: 'Тема 3 · 3.1', title: 'Лінійні комбінації й лінійна залежність', note: 'ДЗ 6: коефіцієнти комбінації, перевірка через однорідну систему, надлишкові дані. Квіз 6: комбінація, залежність, обґрунтування.', tasks: [
      { t: 'read', b: 'b4', label: 'Прочитати блок 4', href: 'material.html#b4' },
      { t: 'probs', ids: ids('4|3.1 Лінійні комбінації', '4|3.1 Залежність і незалежність', '4|Залежність у даних'), need: 10, label: 'Задачі на комбінації й залежність', href: 'problems.html#b4' },
      { t: 'drill', keys: ['lincomb', 'dep'], need: 5, label: 'Тренажер: комбінація, залежність — 5 правильних', href: 'trainer.html' },
      { t: 'quiz', q: 'q6', label: 'Квіз 6: щонайменше 2 з 3', href: 'trainer.html#quizzes' }] },
    { st: 'course', id: 't3', tag: 'Тест 3', title: 'Пробна контрольна 3 (тема 3)', test: true, note: 'З аркушем А4 №3. Кожну відповідь «залежні» підкріплюйте явною рівністю з коефіцієнтами.', tasks: [
      { t: 'test', n: 3, need: 12, label: 'Пробна контрольна 3: 12+ з 20', href: 'tests.html#k3' }] },
    { st: 'course', id: 'fin', tag: 'Екстерн 18.12', title: 'Повний прогін перед екстерном', note: 'Перед тестом: картки «не знаю», аркуші А4, один міні-тест на всі теми.', tasks: [
      { t: 'exam', need: 8, label: 'Міні-тест на всі теми: 8+ з 10', href: 'trainer.html' },
      { t: 'share', need: 0.8, label: 'Розв\'язати 80 % задач блоків 1–4', href: 'problems.html' },
      { t: 'ext', lv: 1, need: 14, label: 'Екстерн-тест рівня 1: 14+ з 22', href: 'exams.html#lv1' },
      { t: 'extw', need: 3, label: '3 варіанти екстерну на рівні зарахування (15+, Т1 ≥ 6, Т2 і Т3 ≥ 3,5)', href: 'exams.html#lv2' }] },
    { st: 'super', id: 'x1', tag: 'Блок 5', title: 'Інструменти глибше', note: 'Підстановки, спеціальні визначники, геометрія через det, векторний і мішаний добутки, групи.', tasks: [
      { t: 'read', b: 'b5', label: 'Прочитати блок 5', href: 'material.html#b5' },
      { t: 'probs', ids: range(5, 22), need: 14, label: 'Задачі блоку 5', href: 'problems.html#b5' },
      { t: 'drill', keys: ['perm', 'cross', 'vol'], need: 6, label: 'Тренажер: інверсії, векторний добуток, об\'єм — 6 правильних', href: 'trainer.html' }] },
    { st: 'deep', id: 'd6', tag: 'Блок 6', title: 'Лінійні простори', note: 'Базис, розмірність, матриця переходу, ранг, чотири основні простори.', tasks: [
      { t: 'read', b: 'b6', label: 'Прочитати блок 6', href: 'material.html#b6' },
      { t: 'probs', ids: range(6, 21), need: 13, label: 'Задачі блоку 6', href: 'problems.html#b6' },
      { t: 'drill', keys: ['rank', 'coord'], need: 5, label: 'Тренажер: ранг, координати — 5 правильних', href: 'trainer.html' }] },
    { st: 'deep', id: 'd7', tag: 'Блок 7', title: 'Евклідові простори', note: 'Скалярний добуток, Грам–Шмідт, проєкції, найменші квадрати.', tasks: [
      { t: 'read', b: 'b7', label: 'Прочитати блок 7', href: 'material.html#b7' },
      { t: 'probs', ids: range(7, 17), need: 11, label: 'Задачі блоку 7', href: 'problems.html#b7' },
      { t: 'drill', keys: ['proj'], need: 4, label: 'Тренажер: проєкція — 4 правильних', href: 'trainer.html' }] },
    { st: 'deep', id: 'd8', tag: 'Блок 8', title: 'Лінійні перетворення і власні значення', note: 'Матриця оператора, подібність, діагоналізація, головні осі.', tasks: [
      { t: 'read', b: 'b8', label: 'Прочитати блок 8', href: 'material.html#b8' },
      { t: 'probs', ids: range(8, 22), need: 14, label: 'Задачі блоку 8', href: 'problems.html#b8' },
      { t: 'drill', keys: ['eig', 'simil'], need: 5, label: 'Тренажер: власні значення, матриця в базисі — 5 правильних', href: 'trainer.html' },
      { t: 'test', n: 4, need: 12, label: 'Контрольна 4: 12+ з 20', href: 'tests.html#k4' }] }
  ];
  var syllabus = [].concat(PG.__all1__, PG.__all2__, PG.__all3__, PG.__all4__);
  function cnt(list) { return list.filter(function (i) { return done[i]; }).length; }
  function okOf(keys) { return keys.reduce(function (s, k) { return s + (trT[k] ? Math.max(0, Math.floor(+trT[k].ok || 0)) : 0); }, 0); }
  function testSum(n) { var s = 0; for (var i = 1; i <= 5; i++) s += Math.max(0, Math.min(5, +tests['s' + n + '_' + i] || 0)); return s; }
  function prog(t) { /* returns [have, need] */
    if (t.t === 'read') return [read[t.b] ? 1 : 0, 1];
    if (t.t === 'probs') { var need = Math.min(t.need, t.ids.length); return [Math.min(cnt(t.ids), need), need]; }
    if (t.t === 'drill') return [Math.min(okOf(t.keys), t.need), t.need];
    if (t.t === 'quiz') return [Math.min(Math.max(0, Math.floor(+trQ[t.q] || 0)), 2), 2];
    if (t.t === 'test') return [Math.min(testSum(t.n), t.need), t.need];
    if (t.t === 'exam') return [Math.min(Math.max(0, Math.floor(+tr.exam || 0)), t.need), t.need];
    if (t.t === 'ext') {
      var best = 0; Object.keys(tests).forEach(function (k) { var m = /^e(\d)_(\d+)_\d$/.exec(k); if (!m || +m[1] !== t.lv) return; var sum = 0; for (var i = 1; i <= 9; i++) sum += Math.max(0, Math.min(3, +tests['e' + m[1] + '_' + m[2] + '_' + i] || 0)); if (sum > best) best = sum; });
      return [Math.min(Math.round(best * 2) / 2, t.need), t.need];
    }
    if (t.t === 'extw') {
      var ids = {}, n = 0, TP = [1, 1, 1, 1, 1, 2, 3, 2, 3];
      Object.keys(tests).forEach(function (k) { var m = /^(e\d_\d+)_\d$/.exec(k); if (m) ids[m[1]] = 1; });
      Object.keys(ids).forEach(function (id) { var tt = [0, 0, 0]; for (var i = 1; i <= 9; i++) tt[TP[i - 1] - 1] += Math.max(0, Math.min(3, +tests[id + '_' + i] || 0)); if (tt[0] + tt[1] + tt[2] >= 15 && tt[0] >= 6 && tt[1] >= 3.5 && tt[2] >= 3.5) n++; });
      return [Math.min(n, t.need), t.need];
    }
    if (t.t === 'share') { var nd = Math.ceil(t.need * syllabus.length); return [Math.min(cnt(syllabus), nd), nd]; }
    return [0, 1];
  }
  function stepState(s) {
    var p = s.tasks.map(prog), ok = p.filter(function (x) { return x[0] >= x[1]; }).length;
    var frac = p.reduce(function (a, x) { return a + x[0] / x[1]; }, 0) / p.length;
    return { p: p, ok: ok, done: !!man[s.id] || ok === s.tasks.length, frac: man[s.id] ? 1 : frac };
  }
  var vis = STEPS.filter(function (s) { return STAGES.filter(function (g) { return g.id === s.st; })[0].lvl <= LEVEL; });
  var states = {}; vis.forEach(function (s) { states[s.id] = stepState(s); });
  var cur = vis.filter(function (s) { return !states[s.id].done; })[0];
  function nextTask(s) { var st = states[s.id]; for (var i = 0; i < s.tasks.length; i++) if (st.p[i][0] < st.p[i][1]) return s.tasks[i]; return s.tasks[0]; }
  var total = vis.reduce(function (a, s) { return a + states[s.id].frac; }, 0) / vis.length;

  /* home: "next step" card */
  var dp = document.getElementById('d-path');
  if (dp) {
    dp.appendChild(el('p', 'eyebrow', 'Ваш шлях · ' + Math.round(total * 100) + ' %'));
    if (cur) {
      dp.appendChild(el('b', 'dpt', cur.tag + ': ' + cur.title));
      var nt = nextTask(cur), a1 = el('a', 'btn sm', 'Далі: ' + nt.label); a1.href = nt.href; dp.appendChild(a1);
      var a2 = el('a', 'mut dpl', 'Увесь шлях →'); a2.href = 'path.html'; dp.appendChild(a2);
    } else { dp.appendChild(el('b', 'dpt', 'Усі кроки поточного режиму пройдено!')); var a3 = el('a', 'btn sm', 'Відкрити шлях'); a3.href = 'path.html'; dp.appendChild(a3); }
    var bar = el('div', 'meter'); var bi = el('b'); bi.style.width = Math.round(total * 100) + '%'; bar.appendChild(bi); dp.appendChild(bar);
  }

  /* path page */
  var root = document.getElementById('path');
  if (!root) return;
  var head = document.getElementById('path-top');
  if (head) {
    var m = el('div', 'meter big'), mb = el('b'); mb.style.width = Math.round(total * 100) + '%'; m.appendChild(mb);
    head.appendChild(el('p', 'pt-sum', 'Пройдено ' + vis.filter(function (s) { return states[s.id].done; }).length + ' з ' + vis.length + ' кроків · ' + Math.round(total * 100) + ' %'));
    head.appendChild(m);
    if (cur) { var go = el('a', 'btn', 'Продовжити: ' + cur.title + ' →'); go.href = '#' + cur.id; head.appendChild(go); }
  }
  STAGES.forEach(function (g) {
    var sec = el('section', 'pstage'); sec.appendChild(el('h2', null, g.title)); sec.appendChild(el('p', 'mut', g.sub));
    if (g.lvl > LEVEL) {
      var lock = el('div', 'card plock');
      lock.appendChild(el('p', null, 'Цей етап відкривається в режимі «' + (g.lvl === 2 ? 'Супер' : 'Поглиблений') + '». Спершу варто пройти попередній етап, але можна й зараз.'));
      var b = el('button', 'btn sm ghost', 'Увімкнути режим «' + (g.lvl === 2 ? 'Супер' : 'Поглиблений') + '»'); b.type = 'button';
      b.addEventListener('click', function () { try { localStorage.setItem('linal-mode', g.lvl === 2 ? 'super' : 'deep'); } catch (e) {} location.reload(); });
      lock.appendChild(b); sec.appendChild(lock); root.appendChild(sec); return;
    }
    var ol = el('ol', 'psteps');
    vis.filter(function (s) { return s.st === g.id; }).forEach(function (s) {
      var st = states[s.id], li = el('li', 'pstep' + (st.done ? ' done' : '') + (cur === s ? ' cur' : '') + (s.test ? ' ptest' : '')); li.id = s.id;
      var h = el('div', 'psh');
      h.appendChild(el('span', 'ptag', s.tag)); h.appendChild(el('h3', null, s.title));
      if (cur === s) h.appendChild(el('span', 'phere', 'Ви тут'));
      if (st.done) h.appendChild(el('span', 'pok', '✓ пройдено'));
      li.appendChild(h);
      if (s.note) li.appendChild(el('p', 'mut pnote', s.note));
      var m2 = el('div', 'meter'), b2 = el('b'); b2.style.width = Math.round(st.frac * 100) + '%'; m2.appendChild(b2); li.appendChild(m2);
      var ul = el('ul', 'ptasks');
      s.tasks.forEach(function (t, i) {
        var pr = st.p[i], ok = pr[0] >= pr[1], it = el('li', ok ? 'ok' : '');
        it.appendChild(el('span', 'pmark', ok ? '✓' : '○'));
        var a = el('a', null, t.label); a.href = t.href; it.appendChild(a);
        if (pr[1] > 1) it.appendChild(el('span', 'pcount', pr[0] + ' / ' + pr[1]));
        ul.appendChild(it);
      });
      li.appendChild(ul);
      var lab = el('label', 'chkl pman'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!man[s.id];
      cb.addEventListener('change', function () { man = ld('linal-path'); if (cb.checked) man[s.id] = 1; else delete man[s.id]; sv('linal-path', man); location.reload(); });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' позначити крок пройденим вручну')); li.appendChild(lab);
      ol.appendChild(li);
    });
    sec.appendChild(ol); root.appendChild(sec);
  });

  /* course score calculator: syllabus draft 2026/27 (Full: best 10 of 12 quizzes ×3; Partial: best 6 of 8 ×5; tests 25 + 25 + 30) */
  var gc = document.getElementById('grade');
  if (!gc) return;
  var G = ld('linal-grades');
  function build() {
    gc.textContent = '';
    var tr = G.tr === 'p' ? 'p' : 'f', NQ = tr === 'p' ? 8 : 12, QM = tr === 'p' ? 5 : 3, BEST = tr === 'p' ? 6 : 10;
    var sw = el('div', 'row');
    [['f', 'Full Track'], ['p', 'Partial Track']].forEach(function (o) {
      var b = el('button', 'btn sm' + (tr === o[0] ? '' : ' ghost'), o[1]); b.type = 'button'; b.setAttribute('aria-pressed', tr === o[0]);
      b.addEventListener('click', function () { G = ld('linal-grades'); G.tr = o[0]; sv('linal-grades', G); build(); }); sw.appendChild(b);
    });
    gc.appendChild(sw);
    var FIELDS = [];
    for (var i = 1; i <= NQ; i++) FIELDS.push(['q' + i, 'Квіз ' + i, QM]);
    FIELDS.push(['t1', 'Тест 1', 25], ['t2', 'Тест 2', 25], ['t3', 'Фінал', 30]);
    var grid = el('div', 'ggrid');
    FIELDS.forEach(function (f) {
      var l = el('label', 'gf'); l.appendChild(el('span', null, f[1]));
      var inp = el('input'); inp.type = 'number'; inp.min = '0'; inp.max = String(f[2]); inp.step = '0.5'; inp.inputMode = 'decimal'; inp.placeholder = '—';
      inp.setAttribute('aria-label', f[1] + ', максимум ' + f[2]);
      if (G[f[0]] != null && isFinite(+G[f[0]])) inp.value = String(Math.min(f[2], Math.max(0, +G[f[0]])));
      inp.addEventListener('input', function () {
        G = ld('linal-grades');
        var v = inp.value === '' ? null : Math.min(f[2], Math.max(0, +inp.value));
        if (v === null || !isFinite(v)) delete G[f[0]]; else G[f[0]] = v;
        sv('linal-grades', G); calc();
      });
      l.appendChild(inp); l.appendChild(el('small', 'mut', 'з ' + f[2])); grid.appendChild(l);
    });
    var res = el('div', 'gres'); gc.appendChild(grid); gc.appendChild(res);
    function calc() {
      var qs = []; for (var i = 1; i <= NQ; i++) qs.push(G['q' + i] != null ? +G['q' + i] : null);
      var known = qs.filter(function (x) { return x !== null; }).sort(function (a, b) { return b - a; });
      var unknown = NQ - known.length;
      var qNow = known.slice(0, BEST).reduce(function (a, b) { return a + b; }, 0);
      var qMax = known.concat(Array(unknown).fill(QM)).sort(function (a, b) { return b - a; }).slice(0, BEST).reduce(function (a, b) { return a + b; }, 0);
      var tNow = 0, tLeft = 0; [['t1', 25], ['t2', 25], ['t3', 30]].forEach(function (x) { if (G[x[0]] != null) tNow += +G[x[0]]; else tLeft += x[1]; });
      var raw = qNow + tNow, best = Math.min(100, qMax + tNow + tLeft);
      res.textContent = '';
      res.appendChild(el('p', null, 'Зараз: квізи ' + (Math.round(qNow * 10) / 10) + ' / 30 (найкращі ' + BEST + ' з ' + NQ + ') + тести ' + tNow + ' / 80 = ' + (Math.round(raw * 10) / 10) + ' → у відомість ' + Math.min(100, Math.round(raw * 10) / 10) + '.'));
      res.appendChild(el('p', 'mut', 'Максимум, що ще можна отримати: ' + (Math.round(best * 10) / 10) + '. Для заліку потрібно щонайменше 60.'));
      [60, 75, 90].forEach(function (goal) {
        if (raw >= goal) { res.appendChild(el('p', 'mut', 'Мета ' + goal + ': досягнута.')); return; }
        var left = qMax - qNow + tLeft;
        res.appendChild(el('p', 'mut', goal > best ? 'Мета ' + goal + ': вже недосяжна.' : 'Мета ' + goal + ': потрібно ще ' + (Math.round((goal - raw) * 10) / 10) + ' з ' + (Math.round(left * 10) / 10) + ' можливих.'));
      });
    }
    calc();
  }
  build();
})();
