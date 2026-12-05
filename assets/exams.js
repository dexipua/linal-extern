/* Best result of each extern variant, shown in its summary line and in the overview card. */
(function () {
  'use strict';
  var sc = {}; try { sc = JSON.parse(localStorage.getItem('linal-tests') || '{}') || {}; } catch (e) {}
  var lv = { 0: [], 1: [], 2: [], 3: [], 4: [] };
  [].forEach.call(document.querySelectorAll('[data-ex]'), function (el) {
    var id = el.getAttribute('data-ex'), sum = 0, any = false;
    for (var i = 1; i <= 9; i++) { var v = +sc[id + '_' + i]; if (isFinite(v) && sc[id + '_' + i] != null) { sum += Math.max(0, Math.min(3, v)); any = true; } }
    if (!any) return;
    el.textContent = '· ' + (Math.round(sum * 10) / 10) + ' / 22 → ' + Math.round(sum * 5) + ' / 110';
    el.className += sum >= 16 ? ' good' : sum >= 11 ? ' mid' : ' low';
    lv[id.split('_')[0].slice(1)].push(sum);
  });
  var box = document.getElementById('ex-sum'); if (!box) return;
  var names = { 0: 'Офіційний варіант', 1: 'Рівень 1', 2: 'Рівень 2', 3: 'Рівень 3', 4: 'Мікс' }, rows = [];
  Object.keys(lv).forEach(function (k) {
    var a = lv[k], n = document.querySelectorAll('[data-ex^="e' + k + '_"]').length;
    rows.push('<div><b>' + names[k] + '</b><span>' + (a.length ? 'пройдено ' + a.length + ' з ' + n + ' · найкраще ' + Math.round(Math.max.apply(null, a) * 5) + ' / 110' : n + ' варіант' + (n === 1 ? '' : n < 5 ? 'и' : 'ів') + ', ще не пройдено') + '</span><a href="#' + (k === '0' ? 'sample' : 'lv' + k) + '">До варіантів →</a></div>');
  });
  box.innerHTML = '<p class="eyebrow">Ваші результати</p><div class="exrows">' + rows.join('') + '</div><p class="mut" style="margin:6px 0 0;font-size:.88rem">Порада: дійдіть до 80+ / 110 на рівні 2 — тоді справжній тест буде без сюрпризів.</p>';
})();
