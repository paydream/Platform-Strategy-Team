/* 예스폼 마이페이지 › 정기결제 관리 — 동작 (2026-12-08 · 시안에 없어 새로 정함)
   · 화면: html 의 data-st = active(약정 중) · expired(약정 만료) · cancel(해지 예정) · early(중도 해지) — 없으면 약정 중
     맨 위 시안 바(js/sian.js)의 "시안 상태 전환" 탭이 바꿈
   · 약정 중 [정기결제 해지] → 확인 모달(정산 안내) → 중도 해지 화면
   · 약정 만료 [정기결제 해지] → 확인 모달 → 해지 예정 화면
   · 해지 예정 · 중도 해지 화면은 띠 아래 줄(안내 글 + 버튼)이 없음 (12-08 요청) — 아래 data-uncancel · data-unearly 처리는 남겨 둠
   · 시안 바가 없으면 html 의 data-st 만 바꿈 */
(function () {
  var root = document.documentElement;
  var modal = document.getElementById('rgModal');
  var lastFocus = null;

  function st() { return root.getAttribute('data-st') || 'active'; }

  /* 상태 바꾸기 — 시안 바가 있으면 바가 받아서 탭까지 맞춤 (rg:go 를 막음) · 없으면 직접 */
  function go(k) {
    var ev = new CustomEvent('rg:go', { detail: k, cancelable: true });
    if (document.dispatchEvent(ev)) { root.setAttribute('data-st', k); window.scrollTo(0, 0); }
  }

  /* 헤더 회원 등급 — 이 화면은 모두 프리미엄 정기결제 중 */
  [].forEach.call(document.querySelectorAll('[data-grade]'), function (g) {
    g.textContent = '프리미엄'; g.classList.remove('ft-c-free'); g.classList.add('ft-c-premium');
  });
  [].forEach.call(document.querySelectorAll('[data-upsell]'), function (a) { a.style.display = 'none'; });

  /* ---------- 해지 확인 모달 ---------- */
  function open(from) {
    lastFocus = from || document.activeElement;
    modal.setAttribute('data-for', st());
    modal.hidden = false;
    var b = modal.querySelector('[data-close]'); if (b) b.focus();
  }
  function close(silent) {
    if (modal.hidden) return;
    modal.hidden = true;
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var op = t.closest('[data-open="cancel"]');
    if (op) { open(op); return; }
    if (t === modal || t.closest('[data-close]')) { close(); return; }
    if (t.closest('[data-cancel-ok]')) { var k = st(); close(true); go(k === 'active' ? 'early' : 'cancel'); return; }
    if (t.closest('[data-uncancel]')) { go('expired'); return; }   /* 해지 예정 → 약정 만료 */
    if (t.closest('[data-unearly]')) { go('active'); return; }     /* 중도 해지 → 약정 중 */
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

  /* 링크 자리(#)는 눌러도 맨 위로 튀지 않게 */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });

  /* 상태가 바뀌면 모달은 닫음 */
  document.addEventListener('rg:state', function () { close(true); });
})();

/* 표 페이지 나눔 — 5줄이 넘는 표만 (12-14 요청) · 가운데 [다음 페이지] · 오른쪽 < [n] / 전체 > · 번호 칸에 숫자 입력 후 Enter */
(function () {
  var PER = 5;
  var ARR = function (d) { return '<svg class="gicon"><use href="#gicon-Keyboard_arrow_' + d + '"></use></svg>'; };
  [].forEach.call(document.querySelectorAll('.rg-table'), function (wrap) {
    var rows = [].slice.call(wrap.querySelectorAll('tbody tr'));
    if (rows.length <= PER) return;
    var total = Math.ceil(rows.length / PER), cur = 1;
    var pg = document.createElement('div');
    pg.className = 'rg-pager';
    pg.innerHTML = '<button type="button" class="rg-pager__more">다음 페이지</button>' +
      '<div class="rg-pager__nav"><button type="button" class="rg-pager__arr" data-d="-1" aria-label="이전 페이지">' + ARR('left') + '</button>' +
      '<input class="rg-pager__num" type="text" inputmode="numeric" aria-label="페이지 번호"><span class="rg-pager__all">/ ' + total + '</span>' +
      '<button type="button" class="rg-pager__arr" data-d="1" aria-label="다음 페이지">' + ARR('right') + '</button></div>';
    wrap.parentNode.insertBefore(pg, wrap.nextSibling);
    var more = pg.querySelector('.rg-pager__more'), num = pg.querySelector('.rg-pager__num'), arrs = pg.querySelectorAll('.rg-pager__arr');
    function show(n) {
      cur = Math.max(1, Math.min(total, n || 1));
      rows.forEach(function (r, i) { r.classList.toggle('rg-tr--hide', Math.floor(i / PER) + 1 !== cur); });
      num.value = cur;
      more.disabled = cur === total;
      arrs[0].disabled = cur === 1; arrs[1].disabled = cur === total;
    }
    more.addEventListener('click', function () { show(cur + 1); });
    [].forEach.call(arrs, function (b) { b.addEventListener('click', function () { show(cur + +b.getAttribute('data-d')); }); });
    num.addEventListener('keydown', function (e) { if (e.key === 'Enter') show(parseInt(num.value, 10)); });
    num.addEventListener('blur', function () { num.value = cur; });
    document.addEventListener('rg:state', function () { show(1); });
    show(1);
  });
})();
