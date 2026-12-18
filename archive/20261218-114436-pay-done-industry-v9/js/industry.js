/* 12-18 업종별 추천 콘텐츠 — 탭 동작 (업종 13개 · 관심분야는 예스폼 공식 분류 시트 기준)
   · 왼쪽 업종 탭을 누르면 오른쪽 제목 · 세부 업종 · 서식 4장이 바뀜 (데이터: js/industry-data.js)
   · 아래 「내 업무에 맞는 도구 추천받기」에서 업종을 고르고 [저장하기]를 누르면
     같은 이름의 탭으로 바뀌고 「내 업종」 표시가 붙음 */
(function () {
  var box = document.querySelector('[data-ind]'); if (!box || !window.IND_DATA) return;
  var D = window.IND_DATA;
  var tabs = [].slice.call(box.querySelectorAll('.ind__tab'));
  var ttl = box.querySelector('[data-ind-ttl]'), subs = box.querySelector('[data-ind-subs]'), ints = box.querySelector('[data-ind-ints]'),
      all = box.querySelector('[data-ind-all]'), list = box.querySelector('[data-ind-list]');
  var CHEV = 'images/ic-chevron-right-blue-20.svg';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function views(v) { return v >= 10000 ? (Math.round(v / 1000) / 10).toFixed(1).replace(/\.0$/, '') + '만' : v.toLocaleString('ko-KR'); }

  function render(i) {
    var g = D[i];
    ttl.textContent = g.g;
    ints.innerHTML = '관심분야 ' + g.ints.map(function (n) { return '<b>' + esc(n) + '</b>'; }).join('');
    subs.innerHTML = g.subs.map(function (s) {
      return '<li><a class="ind__sub" href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.n) + (s.c ? ' <em>' + esc(s.c) + '</em>' : '') + '</a></li>';
    }).join('');
    all.href = g.subs[0].u;
    all.firstChild.nodeValue = g.g + ' 서식 전체 보기';
    list.innerHTML = g.items.map(function (it) {
      return '<li><a class="ind__card" href="' + esc(it.u) + '" target="_blank" rel="noopener">' +
        '<span class="ind__thumb">' + (it.p ? '<span class="ind__badge">프리미엄</span>' : '') +
        '<img src="' + esc(it.img) + '" alt="" loading="lazy"></span>' +
        '<strong class="ind__name">' + esc(it.t) + '</strong>' +
        '<span class="ind__meta">' + esc(it.c) + '<i></i>조회 ' + views(it.v) + '</span></a></li>';
    }).join('');
    list.classList.remove('is-swap'); void list.offsetWidth; list.classList.add('is-swap');
  }

  function select(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    render(i);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { if (!t.classList.contains('is-on')) select(i); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null;
      if (n === null) return; e.preventDefault();
      select((n + tabs.length) % tabs.length, true);
    });
  });

  /* 맞춤 추천에서 업종 저장 → 같은 업종 탭으로 */
  var save = document.querySelector('.pick3 [data-save]');
  if (save) save.addEventListener('click', function () {
    var chip = document.querySelector('.pick3 [data-chips="single"] .chip4.is-on'); if (!chip) return;
    var name = chip.textContent.trim();
    tabs.forEach(function (t, i) {
      var mine = t.getAttribute('data-name') === name;
      t.classList.toggle('is-mine', mine);
      if (mine) select(i);
    });
  });
})();
