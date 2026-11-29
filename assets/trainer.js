(function () {
  'use strict';
  var F = window.F;
  var KEY = 'linal-trainer';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function norm(st) { st.t = st.t && typeof st.t === 'object' ? st.t : {}; st.best = Math.max(0, Math.floor(+st.best || 0)); if (st.exam != null) st.exam = Math.max(0, Math.min(10, Math.floor(+st.exam || 0)));
  st.q = st.q && typeof st.q === 'object' ? st.q : {}; Object.keys(st.q).forEach(function (k) { if (/^q[1-6]$/.test(k)) st.q[k] = Math.max(0, Math.min(3, Math.floor(+st.q[k] || 0))); else delete st.q[k]; });
  Object.keys(st.t).forEach(function (k) { var e = st.t[k] || {}; st.t[k] = { ok: Math.max(0, Math.floor(+e.ok || 0)), all: Math.max(0, Math.floor(+e.all || 0)) }; });
  return st; }
  var st = norm(load());
  function fresh() { st = norm(load()); } /* re-read before every change: another window may have saved */

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var v; do { v = ri(a, b); } while (v === 0); return v; }
  function mat(r, c, a, b) { var M = []; for (var i = 0; i < r; i++) { M.push([]); for (var j = 0; j < c; j++) M[i].push(ri(a, b)); } return M; }
  function cell(x) { return x instanceof F ? x.html() : (x < 0 ? '−' + (-x) : String(x)); }
  function M(A, bar) {
    var c = A[0].length + (bar ? 1 : 0);
    return '<span class="M" style="grid-template-columns:repeat(' + c + ',auto)">' + A.map(function (r) {
      return r.map(function (x, j) { return (bar && j === r.length - 1 ? '<i class="s"></i>' : '') + '<i>' + cell(x) + '</i>'; }).join('');
    }).join('') + '</span>';
  }
  /* step-by-step renderings built on the shared engine in frac.js */
  function gaussSol(aug, nLeft) {
    var r = F.rref(aug, nLeft);
    return F.stepsHTML(aug, r.steps, nLeft);
  }
  function detSol(A) {
    var r = F.detSteps(A), diag = r.M.map(function (row, i) { return row[i]; });
    return 'Додаємо до рядків кратні верхніх (det не змінюється), обмін рядків змінює знак:' + F.stepsHTML(A, r.steps) +
      'det = ' + (r.sign < 0 ? '−(' : '') + diag.map(function (x) { return x.d === 1 && x.n >= 0 ? x.toString() : '(' + x + ')'; }).join('·') + (r.sign < 0 ? ')' : '') + ' = <b>' + r.det + '</b>';
  }
  function V(v) { return '(' + v.map(cell).join(', ') + ')'; }
  function sgn(x) { return x < 0 ? ' − ' + (-x) : ' + ' + x; }
  function lin(coefs, vars) {
    var s = '';
    coefs.forEach(function (c, i) {
      if (c === 0) return;
      var a = Math.abs(c), t = (a === 1 ? '' : a) + vars[i];
      s += s ? (c < 0 ? ' − ' : ' + ') + t : (c < 0 ? '−' : '') + t;
    });
    return s || '0';
  }
  function F2(A) { return A.map(function (r) { return r.map(F.of); }); }

  var ROT = [
    ['поворот на 90°', [[0, -1], [1, 0]]], ['поворот на 180°', [[-1, 0], [0, -1]]], ['поворот на 270°', [[0, 1], [-1, 0]]],
    ['симетрія відносно Ox', [[1, 0], [0, -1]]], ['симетрія відносно Oy', [[-1, 0], [0, 1]]],
    ['симетрія відносно y = x', [[0, 1], [1, 0]]], ['симетрія відносно y = −x', [[0, -1], [-1, 0]]],
    ['розтяг ×2 вздовж Ox', [[2, 0], [0, 1]]], ['проєкція на Ox', [[1, 0], [0, 0]]]
  ];

  var GEN = {
    det2: { name: 'det 2×2', make: function () {
      var A = mat(2, 2, -6, 6), d = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      return { q: 'Обчисліть визначник ' + M(A), ans: [[new F(d)]],
        sol: 'ad − bc = ' + cell(A[0][0]) + '·' + cell(A[1][1]) + ' − ' + '(' + cell(A[0][1]) + ')·(' + cell(A[1][0]) + ') = ' + d };
    } },
    det3: { name: 'det 3×3', make: function () {
      var A = mat(3, 3, -3, 4), a = A;
      var p = [a[0][0] * a[1][1] * a[2][2], a[0][1] * a[1][2] * a[2][0], a[0][2] * a[1][0] * a[2][1]];
      var m = [a[0][2] * a[1][1] * a[2][0], a[0][1] * a[1][0] * a[2][2], a[0][0] * a[1][2] * a[2][1]];
      var d = p[0] + p[1] + p[2] - m[0] - m[1] - m[2];
      return { q: 'Обчисліть визначник ' + M(A), ans: [[new F(d)]],
        sol: 'Саррюс: (' + p.map(cell).join(' + ') + ') − (' + m.map(cell).join(' + ') + ') = ' + (p[0] + p[1] + p[2]) + ' − (' + (m[0] + m[1] + m[2]) + ') = <b>' + d + '</b>' +
          '<details class="more"><summary>Інший спосіб: зведення до трикутного вигляду</summary>' + detSol(A) + '</details>' };
    } },
    inv2: { name: 'обернена 2×2', make: function () {
      var A, d;
      do { A = mat(2, 2, -5, 5); d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while ([1, -1, 2, -2].indexOf(d) < 0);
      var I = [[new F(A[1][1], d), new F(-A[0][1], d)], [new F(-A[1][0], d), new F(A[0][0], d)]];
      return { q: 'Знайдіть обернену до ' + M(A) + '. Дроби пишіть як 3/2.', ans: I,
        sol: 'Формула 2×2: det = ' + d + '; A⁻¹ = (1/' + cell(d) + ')·' + M([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]]) + ' = ' + M(I) +
          '<details class="more"><summary>Те саме методом Жордана–Гаусса [A | I] → [I | A⁻¹]</summary>' + gaussSol(A.map(function (r, i) { return r.concat(i ? [0, 1] : [1, 0]); }), 2) + '</details>' };
    } },
    sle2: { name: 'СЛАР 2×2', make: function () {
      var A, d, x = [ri(-5, 5), ri(-5, 5)];
      do { A = mat(2, 2, -5, 5); d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (d === 0 || A[0][0] === 0);
      var b = A.map(function (r) { return r[0] * x[0] + r[1] * x[1]; });
      var dx = b[0] * A[1][1] - A[0][1] * b[1], dy = A[0][0] * b[1] - b[0] * A[1][0];
      return { q: 'Розв\'яжіть: <span class="sys">' + A.map(function (r, i) { return lin(r, ['x', 'y']) + ' = ' + cell(b[i]); }).join('<br>') + '</span>',
        ans: [[new F(x[0]), new F(x[1])]], labels: ['x', 'y'],
        sol: 'Крамер: Δ = ' + d + ', Δₓ = ' + dx + ', Δ_y = ' + dy + ' ⇒ x = ' + x[0] + ', y = ' + x[1] +
          '<details class="more"><summary>Те саме методом Гаусса</summary>' + gaussSol(A.map(function (r, i) { return r.concat([b[i]]); }), 2) + '</details>' };
    } },
    sle3: { name: 'СЛАР 3×3', make: function () {
      var A, d, x = [ri(-3, 3), ri(-3, 3), ri(-3, 3)];
      do { A = mat(3, 3, -3, 3); d = F.det(A); } while (d.isZero() || Math.abs(d.n) > 30);
      var b = A.map(function (r) { return r[0] * x[0] + r[1] * x[1] + r[2] * x[2]; });
      var aug = A.map(function (r, i) { return r.concat([b[i]]); });
      return { q: 'Розв\'яжіть методом Гаусса: ' + M(aug, true), ans: [[new F(x[0]), new F(x[1]), new F(x[2])]], labels: ['x', 'y', 'z'],
        sol: 'det A = ' + d + ' ≠ 0, тож розв\'язок єдиний. Жордан–Гаусс крок за кроком:' + gaussSol(aug, 3) +
          'Відповідь: <b>(' + x.join(', ') + ')</b>. Перевірте підстановкою в кожне рівняння.' };
    } },
    mul: { name: 'добуток матриць', make: function () {
      var shapes = [[2, 2, 2], [2, 3, 2], [3, 2, 2], [2, 2, 1], [2, 3, 1]], s = shapes[ri(0, shapes.length - 1)];
      var A = mat(s[0], s[1], -3, 4), B = mat(s[1], s[2], -3, 4), C = F.matmul(A, B);
      return { q: 'Обчисліть добуток ' + M(A) + '·' + M(B), ans: C,
        sol: 'Розмір ' + s[0] + '×' + s[1] + ' · ' + s[1] + '×' + s[2] + ' = ' + s[0] + '×' + s[2] + '. c₁₁ = (рядок 1 A)·(стовпець 1 B) = ' +
          A[0].map(function (a, k) { return cell(a) + '·' + cell(B[k][0]); }).join(' + ') + ' = ' + C[0][0] + '. Відповідь: ' + M(C) };
    } },
    geom: { name: 'образ точки', make: function () {
      var t = ROT[ri(0, ROT.length - 1)], p = [nz(-5, 5), nz(-5, 5)], A = t[1];
      var r = [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
      return { q: 'Куди переходить точка ' + V(p) + ' під дією перетворення «' + t[0] + '»?', ans: [[new F(r[0]), new F(r[1])]], labels: ['x′', 'y′'],
        sol: 'Матриця ' + M(A) + ', добуток з ' + V(p) + ' дає ' + V(r) + '.' };
    } },
    comp: { name: 'композиція', make: function () {
      var i = ri(0, 6), j; do { j = ri(0, 6); } while (j === i);
      var a = ROT[i], b = ROT[j], C = F.matmul(b[1], a[1]);
      return { q: 'Знайдіть матрицю перетворення: спочатку «' + a[0] + '», потім «' + b[0] + '».', ans: C,
        sol: '«Спочатку A, потім B» = B·A = ' + M(b[1]) + '·' + M(a[1]) + ' = ' + M(C) };
    } },
    prop: { name: 'властивості det', make: function () {
      var n = ri(2, 3), d = nz(-5, 5), k = [2, 3, -1, -2][ri(0, 3)], kind = ri(0, 3), q, ans, sol;
      var pk = Math.pow(k, n);
      if (kind === 0) { q = 'det(' + k + 'A)'; ans = new F(pk * d); sol = 'det(kA) = kⁿ det A = (' + k + ')' + (n === 2 ? '²' : '³') + '·' + cell(d) + ' = ' + ans; }
      else if (kind === 1) { q = 'det(A⁻¹)'; ans = new F(1, d); sol = 'det A⁻¹ = 1/det A = ' + ans; }
      else if (kind === 2) { q = 'det(' + k + 'Aᵀ)'; ans = new F(pk * d); sol = 'det Aᵀ = det A, далі kⁿ: ' + ans; }
      else { q = 'det(A²)'; ans = new F(d * d); sol = 'det(A²) = (det A)² = ' + ans; }
      return { q: 'A — матриця ' + n + '×' + n + ', det A = ' + cell(d) + '. Знайдіть ' + q + '.', ans: [[ans]], sol: sol };
    } },
    eig: { name: 'власні значення', deep: true, make: function () {
      var l1, l2, P, dP; do { l1 = ri(-4, 5); l2 = ri(-4, 5); } while (l1 === l2);
      do { P = mat(2, 2, -2, 2); dP = P[0][0] * P[1][1] - P[0][1] * P[1][0]; } while (dP !== 1 && dP !== -1);
      var Pi = [[P[1][1] * dP, -P[0][1] * dP], [-P[1][0] * dP, P[0][0] * dP]];
      var A = F.matmul(F.matmul(P, [[l1, 0], [0, l2]]), Pi).map(function (r) { return r.map(function (x) { return x.n; }); });
      var lo = Math.min(l1, l2), hi = Math.max(l1, l2), tr = A[0][0] + A[1][1], det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      return { q: 'Знайдіть власні значення матриці ' + M(A) + ' (у порядку зростання).', ans: [[new F(lo), new F(hi)]], labels: ['λ₁', 'λ₂'],
        sol: 'tr A = ' + tr + ', det A = ' + det + '. Характеристичне рівняння λ² − (' + tr + ')λ + (' + det + ') = 0 ⇒ λ = <b>' + lo + '</b> і <b>' + hi + '</b>. Перевірка: λ₁ + λ₂ = ' + (lo + hi) + ' = tr A, λ₁·λ₂ = ' + (lo * hi) + ' = det A.' };
    } },
    rank: { name: 'ранг', deep: true, make: function () {
      var A, res;
      do { var r = ri(1, 3), B = mat(3, r, -2, 2), C = mat(r, 4, -2, 2); A = F.matmul(B, C).map(function (rw) { return rw.map(function (x) { return x.n; }); }); res = F.rref(A, 4); } while (res.rank === 0);
      return { q: 'Знайдіть ранг матриці ' + M(A) + '.', ans: [[new F(res.rank)]],
        sol: 'Зводимо до ступінчастого вигляду:' + F.stepsHTML(A, res.steps) + 'Ненульових рядків (ведучих елементів): <b>' + res.rank + '</b>.' };
    } },
    proj: { name: 'проєкція', deep: true, make: function () {
      var u; do { u = [ri(-3, 3), ri(-3, 3)]; } while (!u[0] && !u[1]);
      var v = [ri(-5, 5), ri(-5, 5)], uv = u[0] * v[0] + u[1] * v[1], uu = u[0] * u[0] + u[1] * u[1], c = new F(uv, uu);
      var p = [c.mul(u[0]), c.mul(u[1])];
      return { q: 'Знайдіть проєкцію вектора v = ' + V(v) + ' на напрям u = ' + V(u) + '.', ans: [p], labels: ['x', 'y'],
        sol: 'proj = (u·v / u·u)·u = (' + uv + '/' + uu + ')·' + V(u) + ' = <b>(' + p.map(function (x) { return x.toString(); }).join(', ') + ')</b>.' };
    } },
    perm: { name: 'інверсії', sup: true, make: function () {
      var n = ri(5, 6), p = [], i; for (i = 1; i <= n; i++) p.push(i);
      do { for (i = n - 1; i > 0; i--) { var j = ri(0, i), t = p[i]; p[i] = p[j]; p[j] = t; } } while (p.every(function (x, k) { return x === k + 1; }));
      var per = p.map(function (x, k) { var c = 0; for (var m = k + 1; m < n; m++) if (p[m] < x) c++; return c; }), inv = per.reduce(function (a, b) { return a + b; }, 0);
      return { q: 'Скільки інверсій у підстановці (' + p.join(' ') + ')? (нижній рядок запису)', ans: [[new F(inv)]], labels: ['інверсій'],
        sol: 'Для кожного числа рахуємо менші за нього праворуч: ' + p.map(function (x, k) { return x + ' → ' + per[k]; }).join(', ') + '. Разом <b>' + inv + '</b>, тож підстановка ' + (inv % 2 ? 'непарна' : 'парна') + '.' };
    } },
    cross: { name: 'векторний добуток', sup: true, make: function () {
      var a, b, c, pc = function (x) { return x < 0 ? '(' + cell(x) + ')' : cell(x); };
      do { a = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; b = [ri(-3, 3), ri(-3, 3), ri(-3, 3)];
        c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } while (!c[0] && !c[1] && !c[2]);
      return { q: 'Обчисліть векторний добуток a × b для a = ' + V(a) + ', b = ' + V(b) + '.', ans: [c.map(function (x) { return new F(x); })], labels: ['x', 'y', 'z'],
        sol: 'Розклад «визначника» з рядками i j k / a / b: (' + pc(a[1]) + '·' + pc(b[2]) + ' − ' + pc(a[2]) + '·' + pc(b[1]) + ', ' + pc(a[2]) + '·' + pc(b[0]) + ' − ' + pc(a[0]) + '·' + pc(b[2]) + ', ' +
          pc(a[0]) + '·' + pc(b[1]) + ' − ' + pc(a[1]) + '·' + pc(b[0]) + ') = <b>' + V(c) + '</b>. Перевірка: (a × b)·a = 0 і (a × b)·b = 0.' };
    } },
    vol: { name: 'об\'єм', sup: true, make: function () {
      var A, d; do { A = mat(3, 3, -3, 3); d = F.det(A); } while (d.isZero() || Math.abs(d.n) > 40);
      return { q: 'Знайдіть об\'єм паралелепіпеда, натягнутого на a = ' + V(A[0]) + ', b = ' + V(A[1]) + ', c = ' + V(A[2]) + '.', ans: [[new F(Math.abs(d.n))]],
        sol: 'Мішаний добуток (a, b, c) = det ' + M(A) + ' = ' + d + ', об\'єм = |' + d + '| = <b>' + Math.abs(d.n) + '</b>.<details class="more"><summary>Обчислення визначника</summary>' + detSol(A) + '</details>' };
    } },
    coord: { name: 'координати', deep: true, make: function () {
      var P, d; do { P = mat(2, 2, -3, 3); d = P[0][0] * P[1][1] - P[0][1] * P[1][0]; } while (d !== 1 && d !== -1);
      var c = [nz(-4, 4), ri(-4, 4)], v = [P[0][0] * c[0] + P[0][1] * c[1], P[1][0] * c[0] + P[1][1] * c[1]];
      return { q: 'Знайдіть координати вектора v = ' + V(v) + ' у базисі b₁ = ' + V([P[0][0], P[1][0]]) + ', b₂ = ' + V([P[0][1], P[1][1]]) + '.', ans: [[new F(c[0]), new F(c[1])]], labels: ['c₁', 'c₂'],
        sol: 'Розв\'язуємо c₁b₁ + c₂b₂ = v, тобто систему з матрицею, стовпці якої — b₁ і b₂:' + gaussSol([[P[0][0], P[0][1], v[0]], [P[1][0], P[1][1], v[1]]], 2) + 'Координати <b>' + V(c) + '</b>.' };
    } },
    simil: { name: 'матриця в базисі', deep: true, make: function () {
      var P, d; do { P = mat(2, 2, -2, 2); d = P[0][0] * P[1][1] - P[0][1] * P[1][0]; } while (d !== 1 && d !== -1);
      var A = mat(2, 2, -3, 3), Pi = [[P[1][1] * d, -P[0][1] * d], [-P[1][0] * d, P[0][0] * d]], B = F.matmul(F.matmul(Pi, A), P);
      return { q: 'Оператор має в стандартному базисі матрицю ' + M(A) + '. Знайдіть його матрицю в базисі f₁ = ' + V([P[0][0], P[1][0]]) + ', f₂ = ' + V([P[0][1], P[1][1]]) + '.', ans: B,
        sol: 'T = ' + M(P) + ' (стовпці — нові базисні вектори), det T = ' + d + ', T⁻¹ = ' + M(Pi) + '. A<sub>f</sub> = T⁻¹AT = <b>' + M(B) + '</b>. Контроль: слід ' + (A[0][0] + A[1][1]) + ' і det ' + (A[0][0] * A[1][1] - A[0][1] * A[1][0]) + ' не змінюються.' };
    } },
    dims: { name: 'розміри', make: function () {
      var m = ri(1, 4), n = ri(2, 4), p = ri(1, 4), kind = ri(0, 3), q, r, c, why;
      if (kind === 0) { q = 'AB'; r = m; c = p; why = '(' + m + '×' + n + ')(' + n + '×' + p + '): внутрішні розміри збігаються, зовнішні дають ' + m + '×' + p; }
      else if (kind === 1) { q = 'BᵀAᵀ'; r = p; c = m; why = 'Bᵀ — ' + p + '×' + n + ', Aᵀ — ' + n + '×' + m + ', тож добуток ' + p + '×' + m + ' (це (AB)ᵀ)'; }
      else if (kind === 2) { q = 'AᵀA'; r = n; c = n; why = 'Aᵀ — ' + n + '×' + m + ', A — ' + m + '×' + n + ', тож ' + n + '×' + n; }
      else { q = 'AAᵀ'; r = m; c = m; why = 'A — ' + m + '×' + n + ', Aᵀ — ' + n + '×' + m + ', тож ' + m + '×' + m; }
      return { q: 'A має розмір ' + m + '×' + n + ', B — ' + n + '×' + p + '. Якого розміру матриця ' + q + '?', ans: [[new F(r), new F(c)]], labels: ['рядків', 'стовпців'],
        sol: why + '. Відповідь: <b>' + r + '×' + c + '</b>.' };
    } },
    vecop: { name: 'дії з векторами', make: function () {
      var u = [ri(-4, 4), ri(-4, 4), ri(-4, 4)], v = [ri(-4, 4), ri(-4, 4), ri(-4, 4)], a = nz(-3, 3), b = nz(-3, 3);
      var w = u.map(function (x, i) { return a * x + b * v[i]; });
      var co = function (k, s, first) { var t = Math.abs(k) === 1 ? s : Math.abs(k) + s; return first ? (k < 0 ? '−' : '') + t : (k < 0 ? ' − ' : ' + ') + t; };
      return { q: 'u = ' + V(u) + ', v = ' + V(v) + '. Обчисліть ' + co(a, 'u', true) + co(b, 'v') + '.', ans: [w.map(function (x) { return new F(x); })], labels: ['x', 'y', 'z'],
        sol: 'Покоординатно: ' + u.map(function (x, i) { return cell(a) + '·' + (x < 0 ? '(' + cell(x) + ')' : cell(x)) + ' + ' + cell(b) + '·' + (v[i] < 0 ? '(' + cell(v[i]) + ')' : cell(v[i])) + ' = ' + cell(w[i]); }).join('; ') + '. Відповідь <b>' + V(w) + '</b>.' };
    } },
    arith: { name: 'матрична арифметика', make: function () {
      var A = mat(2, 3, -4, 4), B = mat(3, 2, -4, 4), a = nz(-2, 3), b = nz(-2, 2);
      var Bt = [[B[0][0], B[1][0], B[2][0]], [B[0][1], B[1][1], B[2][1]]];
      var R = A.map(function (r, i) { return r.map(function (x, j) { return new F(a * x + b * Bt[i][j]); }); });
      return { q: 'A = ' + M(A) + ', B = ' + M(B) + '. Обчисліть ' + (a === 1 ? '' : a === -1 ? '−' : cell(a)) + 'A ' + (b < 0 ? '− ' : '+ ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'Bᵀ.', ans: R,
        sol: 'Bᵀ = ' + M(Bt) + ' (рядки B стали стовпцями, розмір 2×3, як в A). Далі поелементно: <b>' + M(R) + '</b>.' };
    } },
    cramer: { name: 'Крамер', make: function () {
      var A, d, x = [ri(-4, 4), ri(-4, 4)];
      do { A = mat(2, 2, -5, 5); d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (d === 0);
      var b = A.map(function (r) { return r[0] * x[0] + r[1] * x[1]; });
      var dx = b[0] * A[1][1] - A[0][1] * b[1], dy = A[0][0] * b[1] - b[0] * A[1][0];
      return { q: 'Для системи знайдіть Δ, Δₓ і Δᵧ (правило Крамера): <span class="sys">' + A.map(function (r, i) { return lin(r, ['x', 'y']) + ' = ' + cell(b[i]); }).join('<br>') + '</span>',
        ans: [[new F(d), new F(dx), new F(dy)]], labels: ['Δ', 'Δₓ', 'Δᵧ'],
        sol: 'Δ = det ' + M(A) + ' = ' + d + '; у Δₓ перший стовпець замінено на b: det ' + M([[b[0], A[0][1]], [b[1], A[1][1]]]) + ' = ' + dx + '; у Δᵧ — другий: det ' + M([[A[0][0], b[0]], [A[1][0], b[1]]]) + ' = ' + dy +
          '. Тоді x = Δₓ/Δ = ' + x[0] + ', y = Δᵧ/Δ = ' + x[1] + '. Метод застосовний, бо Δ ≠ 0.' };
    } },
    lincomb: { name: 'лінійна комбінація', make: function () {
      var u, v, c, a = 0, b = 0;
      do { u = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; v = [ri(-3, 3), ri(-3, 3), ri(-3, 3)];
        c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; } while (!c[0] && !c[1] && !c[2]);
      while (!a && !b) { a = ri(-3, 3); b = ri(-3, 3); }
      var w = u.map(function (x, i) { return a * x + b * v[i]; });
      return { q: 'Знайдіть α і β, для яких ' + V(w) + ' = α·' + V(u) + ' + β·' + V(v) + '.', ans: [[new F(a), new F(b)]], labels: ['α', 'β'],
        sol: 'Вектори — стовпці системи [u v | w]:' + gaussSol([[u[0], v[0], w[0]], [u[1], v[1], w[1]], [u[2], v[2], w[2]]], 2) + 'α = <b>' + a + '</b>, β = <b>' + b + '</b>. Перевірте: ' + a + '·' + V(u) + ' + (' + b + ')·' + V(v) + ' = ' + V(w) + '.' };
    } },
    dep: { name: 'залежність', make: function () {
      var a1, a2, c1, c2, a3, pos, k, coef, d0;
      do {
        a1 = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; a2 = [ri(-3, 3), ri(-3, 3), ri(-3, 3)]; c1 = nz(-2, 2); c2 = nz(-2, 2);
        a3 = a1.map(function (x, i) { return c1 * x + c2 * a2[i]; }); pos = ri(0, 2); k = a3[pos];
        var o = [0, 1, 2].filter(function (i) { return i !== pos; });
        coef = a1[o[0]] * a2[o[1]] - a1[o[1]] * a2[o[0]];
      } while (!coef);
      var t = a3.map(function (x, i) { return i === pos ? 'k' : cell(x); });
      return { q: 'При якому k вектори ' + V(a1) + ', ' + V(a2) + ' і (' + t.join(', ') + ') лінійно залежні?', ans: [[new F(k)]], labels: ['k'],
        sol: 'Три вектори в ℝ³ залежні ⇔ визначник матриці з них дорівнює 0. Визначник лінійний відносно k: розкладіть за рядком із k і прирівняйте до 0. Отримаєте <b>k = ' + k + '</b>. Тоді третій вектор = ' + c1 + '·a₁ + (' + c2 + ')·a₂ — явна залежність.' };
    } },
    det4: { name: 'det 4×4', make: function () {
      /* A = L·U with unit lower L and upper U: det A = product of U's diagonal, entries stay small */
      var L = [[1, 0, 0, 0], [ri(-2, 2), 1, 0, 0], [ri(-2, 2), ri(-1, 1), 1, 0], [ri(-1, 1), ri(-1, 1), ri(-1, 1), 1]];
      var U = [[nz(-2, 2), ri(-2, 2), ri(-1, 2), ri(-2, 2)], [0, nz(-2, 2), ri(-2, 2), ri(-1, 1)], [0, 0, nz(-2, 2), ri(-2, 2)], [0, 0, 0, nz(-3, 3)]];
      var A = F.matmul(L, U).map(function (r) { return r.map(function (x) { return x.n; }); });
      var d = U[0][0] * U[1][1] * U[2][2] * U[3][3];
      return { q: 'Обчисліть визначник ' + M(A) + ' (зручно звести до трикутного вигляду).', ans: [[new F(d)]],
        sol: detSol(A) };
    } },
    param: { name: 'параметр', make: function () {
      var a = [1, -1, 2, -2, 3][ri(0, 4)], b = nz(-6, 6), c = nz(-6, 6), k = new F(b * c, a), kind = ri(0, 1), q;
      if (kind === 0) q = 'При якому k матриця ' + M([[a, b], [c, 'k']]) + ' вироджена?';
      else q = 'При якому k вектори (' + cell(a) + ', ' + cell(c) + ') і (' + cell(b) + ', k) лінійно залежні?';
      return { q: q, ans: [[k]], labels: ['k'],
        sol: 'det = ' + cell(a) + '·k − (' + cell(b) + ')·(' + cell(c) + ') = 0 ⇒ k = ' + (b * c) + '/' + cell(a) + ' = <b>' + k + '</b>.' };
    } },
    area: { name: 'площа трикутника', make: function () {
      var P, d;
      do { P = [[ri(-4, 4), ri(-4, 4)], [ri(-4, 4), ri(-4, 4)], [ri(-4, 4), ri(-4, 4)]];
        d = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]); } while (d === 0);
      var u = [P[1][0] - P[0][0], P[1][1] - P[0][1]], v = [P[2][0] - P[0][0], P[2][1] - P[0][1]];
      return { q: 'Знайдіть площу трикутника з вершинами ' + P.map(V).join(', ') + '.', ans: [[new F(Math.abs(d), 2)]],
        sol: 'Вектори сторін u = ' + V(u) + ', v = ' + V(v) + '. det = ' + d + ', S = |det|/2 = <b>' + new F(Math.abs(d), 2) + '</b>.' };
    } },
    mateq: { name: 'матричне рівняння', make: function () {
      var A, d; do { A = mat(2, 2, -3, 3); d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (d !== 1 && d !== -1);
      var B = mat(2, 2, -4, 4), I = [[A[1][1] * d, -A[0][1] * d], [-A[1][0] * d, A[0][0] * d]], left = ri(0, 1);
      var X = left ? F.matmul(I, B) : F.matmul(B, I);
      return { q: 'Розв\'яжіть ' + (left ? 'AX = B' : 'XA = B') + ', де A = ' + M(A) + ', B = ' + M(B) + '.', ans: X,
        sol: 'det A = ' + d + ', A⁻¹ = ' + M(I) + '. ' + (left ? 'X = A⁻¹B' : 'X = BA⁻¹ (обернена справа!)') + ' = ' + M(X) };
    } }
  };

  /* ---------- trainer UI ---------- */
  var box = document.getElementById('drill'); if (!box) return;
  var chips = document.getElementById('topics'), qEl = document.getElementById('q'), inEl = document.getElementById('inputs'),
    fb = document.getElementById('fb'), solEl = document.getElementById('sol'), statEl = document.getElementById('tstat'),
    bCheck = document.getElementById('btn-check'), bSol = document.getElementById('btn-sol'), bNext = document.getElementById('btn-next'),
    exBar = document.getElementById('exbar'), exRes = document.getElementById('exres'), bExam = document.getElementById('btn-exam');
  var DEEPM = document.documentElement.getAttribute('data-mode') === 'deep';
  var NORMM = document.documentElement.getAttribute('data-mode') === 'normal';
  var keys = Object.keys(GEN).filter(function (k) { return (DEEPM || !GEN[k].deep) && (!NORMM || !GEN[k].sup); }), on = {}, cur = null, curKey = null, streak = 0, tried = false, exam = null;
  keys.forEach(function (k) {
    on[k] = true;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'tp-' + k; b.textContent = GEN[k].name; b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', function () {
      var cnt = keys.filter(function (x) { return on[x]; }).length;
      if (on[k] && cnt === 1) return;
      on[k] = !on[k]; b.setAttribute('aria-pressed', on[k] ? 'true' : 'false');
    });
    chips.appendChild(b);
  });
  function stats() {
    var ok = 0, all = 0; keys.forEach(function (k) { var t = st.t[k]; if (t) { ok += t.ok; all += t.all; } });
    statEl.innerHTML = '<span>Серія <b>' + streak + '</b></span><span>Рекорд <b>' + st.best + '</b></span><span>Правильно з першої спроби <b>' + ok + ' / ' + all + '</b></span>' +
      (st.exam ? '<span>Найкращий міні-тест <b>' + st.exam + ' / 10</b></span>' : '') +
      (Object.keys(st.q).length ? '<span>Квізи: ' + Object.keys(st.q).sort().map(function (k) { return k.toUpperCase() + ' <b>' + st.q[k] + '/3</b>'; }).join(' · ') + '</span>' : '');
  }
  var hist = [], pos = -1, histEl = document.getElementById('thist'), bPrev = document.getElementById('btn-prev');
  function newTask() {
    var act = keys.filter(function (k) { return on[k]; }), k = exam && exam.seq ? exam.seq[exam.i % exam.seq.length] : act[ri(0, act.length - 1)];
    var item = { key: k, cur: GEN[k].make(), vals: {}, status: 'new', tried: false, fbT: '', fbC: 'fb', sol: false };
    if (exam) { render(item); return; }
    hist.push(item);
    if (hist.length > 50) hist.shift();
    pos = hist.length - 1; render(item);
  }
  function next() { newTask(); }
  function saveCur() {
    var it = hist[pos]; if (!it || exam) return;
    [].forEach.call(inEl.querySelectorAll('input'), function (x) { it.vals[x.id] = x.value; });
    it.tried = tried; it.fbT = fb.textContent; it.fbC = fb.className; it.sol = !solEl.hidden;
  }
  function render(it) {
    curKey = it.key; cur = it.cur; tried = it.tried;
    var num = exam ? 'Задача ' + (exam.i + 1) + ' з ' + exam.n + ' · ' : 'Задача ' + (pos + 1) + (pos < hist.length - 1 ? ' (з історії)' : '') + ' · ';
    qEl.innerHTML = '<span class="eyebrow">' + num + GEN[curKey].name + '</span><div>' + cur.q + '</div>';
    var A = cur.ans, html;
    if (cur.labels) {
      html = cur.labels.map(function (l, i) { return '<label class="ans1">' + l + ' = <input id="a0_' + i + '" autocomplete="off"></label>'; }).join('');
    } else if (A.length === 1 && A[0].length === 1) {
      html = '<label class="ans1">Відповідь <input id="a0_0" autocomplete="off"></label>';
    } else {
      html = '<span class="M ansM" style="grid-template-columns:repeat(' + A[0].length + ',auto)">' +
        A.map(function (r, i) { return r.map(function (_, j) { return '<i><input id="a' + i + '_' + j + '" aria-label="рядок ' + (i + 1) + ', стовпець ' + (j + 1) + '" autocomplete="off"></i>'; }).join(''); }).join('') + '</span>';
    }
    inEl.innerHTML = html; solEl.innerHTML = cur.sol;
    [].forEach.call(inEl.querySelectorAll('input'), function (x) { if (it.vals[x.id] != null) x.value = it.vals[x.id]; });
    if (it.status === 'ok' || it.status === 'bad') grade(true);
    fb.textContent = it.fbT || ''; fb.className = it.fbC || 'fb'; solEl.hidden = !it.sol;
    drawHist();
    var f = inEl.querySelector('input'); if (f && it.status !== 'ok') f.focus({ preventScroll: true });
  }
  function drawHist() {
    if (!histEl) return;
    bPrev.disabled = !!exam || pos <= 0;
    histEl.hidden = !!exam || hist.length < 2;
    var from = Math.max(0, hist.length - 20);
    histEl.innerHTML = '<span class="mut">Історія:</span>' + hist.slice(from).map(function (h, i) {
      var idx = from + i, lab = { ok: 'правильно', bad: 'з помилкою', sol: 'відкрито розв\'язок', 'new': 'без відповіді' }[h.status];
      return '<button type="button" class="hb ' + h.status + (idx === pos ? ' cur' : '') + '" data-i="' + idx + '" title="' + GEN[h.key].name + ': ' + lab + '" aria-label="Задача ' + (idx + 1) + ', ' + lab + '">' + (idx + 1) + '</button>';
    }).join('');
  }
  if (histEl) histEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || exam) return;
    saveCur(); pos = +b.dataset.i; render(hist[pos]);
  });
  function goNext() {
    if (exam) { examAnswer(true); return; }
    saveCur();
    if (pos < hist.length - 1) { pos++; render(hist[pos]); } else newTask();
  }
  function goPrev() { if (exam || pos <= 0) return; saveCur(); pos--; render(hist[pos]); }
  function grade(mark) {
    var A = cur.ans, ok = true, bad = false;
    A.forEach(function (r, i) {
      r.forEach(function (v, j) {
        var inp = document.getElementById('a' + i + '_' + j), x = F.parse(inp.value);
        if (!x) { bad = true; ok = false; if (mark) inp.classList.add('err'); return; }
        var good = x.eq(v); if (!good) ok = false;
        if (mark) { inp.classList.toggle('err', !good); inp.classList.toggle('okk', good); }
      });
    });
    return { ok: ok, bad: bad };
  }
  function check() {
    if (!cur) return;
    if (exam) { examAnswer(); return; }
    var g = grade(true);
    if (g.bad) { fb.textContent = 'Заповніть усі поля числами: 3, −2, 7/3 або 0,5.'; fb.className = 'fb no'; return; }
    fresh();
    var t = st.t[curKey] = st.t[curKey] || { ok: 0, all: 0 };
    if (!tried) { t.all++; if (g.ok) t.ok++; }
    if (g.ok) {
      if (!tried) { streak++; if (streak > st.best) st.best = streak; }
      fb.textContent = tried ? 'Тепер правильно. Enter — наступна.' : 'Правильно! Enter — наступна.'; fb.className = 'fb yes';
    } else { streak = 0; fb.textContent = 'Є помилка: неправильні клітинки підсвічено. Спробуйте ще раз або подивіться розв\'язок.'; fb.className = 'fb no'; }
    tried = true; save(); stats();
    var it = hist[pos]; if (it) { if (it.status !== 'ok') it.status = g.ok ? 'ok' : (it.status === 'sol' ? 'sol' : 'bad'); saveCur(); drawHist(); }
  }

  /* ---------- mini-test ---------- */
  function fmtT(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function startExam(o) {
    o = o || {}; saveCur(); exam = { i: 0, res: [], n: o.n || 10, secs: o.secs || 900, left: o.secs || 900, seq: o.seq || null, qid: o.qid || null, title: o.title || 'Міні-тест' };
    box.classList.add('exam'); exRes.hidden = true; bSol.hidden = true; bNext.textContent = 'Пропустити →'; bCheck.textContent = 'Відповісти';
    bExam.textContent = 'Завершити міні-тест';
    exBar.hidden = false; tick();
    exam.iv = setInterval(function () { exam.left--; tick(); if (exam.left <= 0) finishExam(); }, 1000);
    next();
  }
  function tick() {
    exBar.innerHTML = '<span>' + exam.title + '</span><span>Задача <b>' + Math.min(exam.i + 1, exam.n) + ' / ' + exam.n + '</b></span><span>Залишилось <b class="' + (exam.left <= 120 ? 'low' : '') + '">' + fmtT(exam.left) + '</b></span>' +
      '<span class="dots">' + exam.res.map(function (r) { return '<i class="' + (r.ok ? 'y' : 'n') + '"></i>'; }).join('') + '</span>';
  }
  function examAnswer(skip) {
    var g = skip ? { ok: false } : grade(false);
    exam.res.push({ q: cur.q, sol: cur.sol, ok: g.ok, name: GEN[curKey].name, skip: !!skip });
    exam.i++;
    if (exam.i >= exam.n) finishExam(); else { tick(); next(); }
  }
  function finishExam() {
    if (!exam) return;
    clearInterval(exam.iv);
    var res = exam.res, score = res.filter(function (r) { return r.ok; }).length, used = exam.secs - exam.left, N = exam.n, sh = score / N;
    fresh();
    if (exam.qid) { if (score > (st.q[exam.qid] || 0)) st.q[exam.qid] = score; } else if (N === 10 && score > (st.exam || 0)) st.exam = score;
    save();
    var verdict = sh >= .9 ? 'Відмінно: ви готові.' : sh >= .66 ? 'Добре. Перегляньте помилки нижче.' : sh >= .5 ? 'Непогано, але варто ще потренуватися на темах з помилками.' : 'Поверніться до конспекту й задач цих тем, а потім спробуйте ще раз.';
    exRes.innerHTML = '<h3>' + exam.title + ': ' + score + ' / ' + N + ' · час ' + fmtT(used) + '</h3><p>' + verdict + '</p><ol>' +
      res.map(function (r) { return '<li class="' + (r.ok ? 'y' : 'n') + '"><b>' + (r.ok ? '✓' : r.skip ? '— пропущено' : '✗') + '</b> <span class="mut">' + r.name + '</span><div>' + r.q + '</div>' + (r.ok ? '' : '<div class="sol">' + r.sol + '</div>') + '</li>'; }).join('') +
      (res.length < N ? '<li class="n"><b>Час вийшов</b> до задачі ' + (res.length + 1) + '.</li>' : '') + '</ol>';
    exRes.hidden = false; exam = null; box.classList.remove('exam'); exBar.hidden = true;
    bSol.hidden = false; bNext.textContent = 'Наступна →'; bCheck.textContent = 'Перевірити'; bExam.textContent = 'Міні-тест: 10 задач за 15 хв';
    stats(); newTask();
    exRes.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  bExam.addEventListener('click', function () { if (exam) finishExam(); else startExam(); });
  window.addEventListener('beforeunload', function (e) { if (exam) { e.preventDefault(); e.returnValue = ''; } });
  /* mini-test presets that mirror the three course tests */
  var PRESETS = {
    t1: ['sle2', 'sle3', 'param', 'mul', 'dims', 'arith', 'geom', 'comp'],
    t2: ['inv2', 'mateq', 'det2', 'det3', 'det4', 'prop', 'area', 'cramer'],
    t3: ['lincomb', 'dep', 'param'],
    q1: ['sle2', 'param', 'sle3'], q2: ['vecop', 'arith', 'dims'], q3: ['mul', 'dims', 'geom'],
    q4: ['inv2', 'mateq', 'sle2'], q5: ['det2', 'prop', 'cramer'], q6: ['lincomb', 'dep', 'param']
  };
  [].forEach.call(document.querySelectorAll('[data-preset]'), function (b) {
    b.addEventListener('click', function () {
      if (exam) finishExam();
      var want = PRESETS[b.dataset.preset];
      keys.forEach(function (k) { on[k] = want.indexOf(k) >= 0; var c = document.getElementById('tp-' + k); if (c) c.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); });
      var id = b.dataset.preset;
      if (id.charAt(0) === 'q') startExam({ n: 3, secs: 720, seq: shuffle(want.slice()), qid: id, title: 'Квіз ' + id.charAt(1) });
      else startExam({ title: 'Як тест ' + id.charAt(1) });
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  bCheck.addEventListener('click', check);
  bNext.addEventListener('click', goNext);
  bPrev.addEventListener('click', goPrev);
  bSol.addEventListener('click', function () {
    solEl.hidden = !solEl.hidden; if (!tried) { tried = true; streak = 0; stats(); }
    var it = hist[pos]; if (it && !exam) { if (it.status === 'new') it.status = 'sol'; saveCur(); drawHist(); }
  });
  inEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return; e.preventDefault();
    if (!exam && fb.classList.contains('yes')) goNext(); else check();
  });
  stats(); newTask();

  /* ---------- flashcards ---------- */
  var CARDS = window.CARDS || [], TOP = window.CARD_TOPICS || {}, UKEY = 'linal-cards-unknown', SKEY = 'linal-cards-session';
  CARDS.forEach(function (c, i) { c.id = i; });
  var CARDS_ALL = CARDS, CMODE = document.documentElement.getAttribute('data-mode');
  CARDS = CARDS.filter(function (c) { return (CMODE !== 'normal' || !c.x) && (CMODE === 'deep' || !c.d); });
  function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var unk = lsGet(UKEY, {});
  var S = { top: 'all', round: [], deck: [], known: 0, no: [], log: [], mix: true };
  var fc = document.getElementById('card'), fq = document.getElementById('fq'), fa = document.getElementById('fa'), fe = document.getElementById('fe'),
    fleft = document.getElementById('fleft'), fprog = document.getElementById('fprog'), fend = document.getElementById('fend'),
    bShow = document.getElementById('f-show'), bKnow = document.getElementById('f-know'), bNo = document.getElementById('f-no'), bBack = document.getElementById('f-back'),
    ftopics = document.getElementById('ftopics'), flash = fc.parentElement, frow = document.getElementById('frow'), fmix = document.getElementById('f-mix'), fres = document.getElementById('fresume');
  function byId(id) { return CARDS_ALL[id]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function persist() { lsSet(SKEY, S); lsSet(UKEY, unk); }
  function unkCount() { return CARDS.filter(function (c) { return unk[c.id]; }).length; }
  function renderChips() {
    var tb = [['all', 'Усі', CARDS.length]].concat(Object.keys(TOP).map(function (k) { return [k, TOP[k], CARDS.filter(function (c) { return c.t === k; }).length]; }).filter(function (t) { return t[2] > 0; }));
    tb.push(['unk', 'Мої «не знаю»', unkCount()]);
    ftopics.innerHTML = tb.map(function (t) {
      return '<button type="button" id="ft-' + t[0] + '" data-t="' + t[0] + '" aria-pressed="' + (t[0] === S.top) + '"' + (t[0] === 'unk' && !t[2] ? ' disabled' : '') + '>' + t[1] + ' <span class="mut">' + t[2] + '</span></button>';
    }).join('');
  }
  ftopics.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    S.top = b.dataset.t; startRound(pool());
  });
  function pool() { return CARDS.filter(function (c) { return S.top === 'all' || (S.top === 'unk' ? unk[c.id] : c.t === S.top); }).map(function (c) { return c.id; }); }
  function startRound(ids) {
    if (!ids.length && S.top === 'unk') { S.top = 'all'; ids = pool(); }
    S.round = ids.slice(); S.deck = S.mix ? shuffle(ids.slice()) : ids.slice(); S.known = 0; S.no = []; S.log = [];
    fres.hidden = true; view();
  }
  function setRevealed(on) { fc.classList.toggle('flip', on); bShow.hidden = on; bKnow.hidden = !on; bNo.hidden = !on; }
  function view() {
    renderChips(); persist();
    var done = S.round.length - S.deck.length;
    fprog.style.width = (100 * done / Math.max(1, S.round.length)) + '%';
    fleft.innerHTML = 'Картка ' + Math.min(done + 1, S.round.length) + ' з ' + S.round.length + ' · <span class="ok-t">знаю ' + S.known + '</span> · <span class="no-t">не знаю ' + S.no.length + '</span>';
    bBack.disabled = !S.log.length;
    if (!S.deck.length) { finish(); return; }
    fend.hidden = true; flash.hidden = false; frow.hidden = false;
    var c = byId(S.deck[0]);
    fq.innerHTML = '<small>' + TOP[c.t] + (unk[c.id] ? ' · ви позначали «не знаю»' : '') + '</small>' + c.q; fa.innerHTML = c.a; fe.innerHTML = c.e || '';
    setRevealed(false);
  }
  function finish() {
    flash.hidden = true; frow.hidden = true; fend.hidden = false;
    var n = S.no.length, total = S.round.length;
    fend.innerHTML = '<h3>Колоду пройдено</h3><p>Знаю <b class="ok-t">' + S.known + '</b> з ' + total + ', не знаю <b class="no-t">' + n + '</b>.' +
      (n ? '' : ' Чудово, усі картки цього набору засвоєно!') + '</p><div class="row">' +
      (n ? '<button class="btn" type="button" id="f-redo-no">Пройти ті, що не знаю (' + n + ')</button>' : '') +
      '<button class="btn' + (n ? ' ghost' : '') + '" type="button" id="f-redo-all">Пройти всі картки набору (' + pool().length + ')</button>' +
      '<button class="btn ghost" type="button" id="f-end-back">← Назад до останньої картки</button>' +
      (n ? '<button class="btn ghost" type="button" id="f-show-no">Показати їх списком</button>' : '') + '</div><div id="f-nolist"></div>';
    var redoNo = document.getElementById('f-redo-no');
    if (redoNo) redoNo.addEventListener('click', function () { startRound(S.no.slice()); });
    document.getElementById('f-redo-all').addEventListener('click', function () { startRound(pool()); });
    document.getElementById('f-end-back').addEventListener('click', back);
    var sl = document.getElementById('f-show-no');
    if (sl) sl.addEventListener('click', function () {
      document.getElementById('f-nolist').innerHTML = '<dl class="flist">' + S.no.map(byId).map(function (c) {
        return '<dt>' + c.q + '</dt><dd><b>' + c.a + '</b>' + (c.e ? '<br><span class="mut">' + c.e + '</span>' : '') + '</dd>';
      }).join('') + '</dl>';
      sl.hidden = true;
    });
  }
  function reveal() { if (S.deck.length) setRevealed(true); }
  function mark(knows) {
    if (!S.deck.length || !fc.classList.contains('flip')) return;
    unk = lsGet(UKEY, {});
    var id = S.deck.shift(), was = !!unk[id];
    S.log.push({ id: id, k: knows, was: was });
    if (knows) { S.known++; delete unk[id]; } else { S.no.push(id); unk[id] = 1; }
    swipeOut(knows ? 1 : -1); view();
  }
  function back() {
    var l = S.log.pop(); if (!l) return;
    S.deck.unshift(l.id);
    if (l.k) S.known--; else S.no.splice(S.no.lastIndexOf(l.id), 1);
    unk = lsGet(UKEY, {});
    if (l.was) unk[l.id] = 1; else delete unk[l.id];
    view(); setRevealed(true);
  }
  function swipeOut(dir) {
    fc.classList.remove('sw-l', 'sw-r'); void fc.offsetWidth;
    fc.classList.add(dir > 0 ? 'sw-r' : 'sw-l');
    setTimeout(function () { fc.classList.remove('sw-l', 'sw-r'); }, 260);
  }
  fc.addEventListener('click', function () { if (!S.deck.length || fc._swiped) return; if (fc.classList.contains('flip')) setRevealed(false); else reveal(); });
  /* swipe: right = знаю, left = не знаю (after the answer is shown) */
  var sx = null, sy = null;
  fc.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; fc._swiped = false; }, { passive: true });
  fc.addEventListener('touchend', function (e) {
    if (sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && fc.classList.contains('flip')) { fc._swiped = true; mark(dx > 0); setTimeout(function () { fc._swiped = false; }, 350); }
  });
  bShow.addEventListener('click', reveal);
  bKnow.addEventListener('click', function () { mark(true); });
  bNo.addEventListener('click', function () { mark(false); });
  bBack.addEventListener('click', back);
  document.getElementById('f-shuffle').addEventListener('click', function () { startRound(pool()); });
  fmix.addEventListener('change', function () { S.mix = fmix.checked; startRound(pool()); });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    var r = (flash.hidden ? fend : fc).getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === ' ' && !flash.hidden) { e.preventDefault(); if (fc.classList.contains('flip')) setRevealed(false); else reveal(); }
    else if (e.key === '1' || e.key === 'ArrowRight') { if (!flash.hidden) { e.preventDefault(); mark(true); } }
    else if (e.key === '2') mark(false);
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { if (S.log.length) { e.preventDefault(); back(); } }
  });
  /* resume the previous session if there is one */
  var saved = lsGet(SKEY, null);
  if (saved && saved.round && saved.round.length && saved.deck && saved.deck.every(function (id) { return CARDS_ALL[id] && CARDS.indexOf(CARDS_ALL[id]) >= 0; })) {
    var ids = function (a) { return Array.isArray(a) ? a.filter(function (id) { return typeof id === 'number' && CARDS_ALL[id]; }) : []; };
    S = { top: typeof saved.top === 'string' && (saved.top === 'all' || saved.top === 'unk' || TOP[saved.top]) ? saved.top : 'all', round: ids(saved.round), deck: ids(saved.deck),
      known: Math.max(0, Math.floor(+saved.known || 0)), no: ids(saved.no), log: Array.isArray(saved.log) ? saved.log.filter(function (l) { return l && typeof l.id === 'number' && CARDS_ALL[l.id]; }) : [], mix: saved.mix !== false };
    fmix.checked = S.mix;
    var done0 = S.round.length - S.deck.length;
    if (done0 > 0 && S.deck.length) { fres.hidden = false; fres.innerHTML = 'Продовжуємо з того місця, де ви зупинились: картка ' + (done0 + 1) + ' з ' + S.round.length + '. <button type="button" class="linkbtn" id="f-restart">Почати заново</button>'; document.getElementById('f-restart').addEventListener('click', function () { startRound(pool()); }); }
    view();
  } else { fmix.checked = true; startRound(pool()); }

  /* full list */
  var list = document.getElementById('flist');
  if (list) list.innerHTML = Object.keys(TOP).map(function (k) {
    return '<h3>' + TOP[k] + '</h3><dl>' + CARDS.filter(function (c) { return c.t === k; }).map(function (c) {
      return '<dt>' + c.q + '</dt><dd><b>' + c.a + '</b>' + (c.e ? '<br><span class="mut">' + c.e + '</span>' : '') + '</dd>';
    }).join('') + '</dl>';
  }).join('');
})();
