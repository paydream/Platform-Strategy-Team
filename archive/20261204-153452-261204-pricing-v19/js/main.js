/* 예스폼 · 이용요금 261204 — 동작 (시안에 없는 동작은 "새로 정함"이라고 적어 둠 · 세 시안 같은 동작) */

/* ---------- 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 ---------- */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* ---------- 프리미엄 연 결제 토글 (부품 상태 on / off)
   · 켜짐: Figma 그대로 — 100,000원 /년 · 월 약 8,300원 · 매년 자동갱신 · 31% 할인 칩
   · 꺼짐: 12,000원 /월 · 12개월 약정 · 매달 결제 · 할인 칩 숨김 — 꺼짐 화면은 시안에 없어 새로 정함 (261202 와 같은 값)
   · 꺼짐일 때 (12-04 요청): '베이직 혜택 모두 포함' 옆에 [12개월 약정] 칩 보임 · 전자계약 문구 → 월 10건 제공 (data-month) ---------- */
[].forEach.call(document.querySelectorAll('[data-premium]'), function (card) {
  var t = card.querySelector('[data-p-toggle]');
  var num = card.querySelector('[data-p-num]'), per = card.querySelector('[data-p-per]');
  var note = card.querySelector('[data-p-note]'), chip = card.querySelector('[data-p-chip]');
  if (!t) return;
  var badges = [].slice.call(card.querySelectorAll('[data-p-badge]'));
  var signs = [].slice.call(card.querySelectorAll('[data-p-sign]'));
  signs.forEach(function (el) { el.setAttribute('data-year', el.textContent); });
  var YEAR = { num: num.textContent, per: per.innerHTML, note: note.innerHTML };
  var MONTH = { num: '12,000', per: '<i class="slash">/</i>월', note: '12개월 약정<i class="dot"></i>매달 결제' };
  t.addEventListener('click', function () {
    var on = t.getAttribute('aria-checked') !== 'true';
    var v = on ? YEAR : MONTH;
    t.setAttribute('aria-checked', on ? 'true' : 'false');
    num.textContent = v.num; per.innerHTML = v.per; note.innerHTML = v.note;
    chip.hidden = !on;
    badges.forEach(function (b) { b.hidden = on; });
    signs.forEach(function (el) { el.textContent = on ? el.getAttribute('data-year') : el.getAttribute('data-month'); });
  });
});

/* ---------- 비즈니스 이용 인원 −/+ (처음 3명 · 2명 ~ 99명)
   · 3명까지 12,000원 · 1명 늘 때마다 월 4,000원 더함 — 계산 방식은 시안에 없어 새로 정함 (261202 와 같음) ---------- */
[].forEach.call(document.querySelectorAll('[data-biz]'), function (card) {
  var minus = card.querySelector('[data-b-minus]'), plus = card.querySelector('[data-b-plus]');
  var out = card.querySelector('[data-b-count]'), num = card.querySelector('[data-b-num]');
  if (!minus) return;
  var MIN = 2, MAX = 99, BASE = 12000, INCL = 3, ADD = 4000;
  var n = parseInt(out.textContent, 10) || INCL;
  function draw() {
    out.textContent = n + '명';
    num.textContent = (BASE + Math.max(0, n - INCL) * ADD).toLocaleString('ko-KR');
    minus.disabled = n <= MIN; plus.disabled = n >= MAX;
  }
  minus.addEventListener('click', function () { if (n > MIN) { n--; draw(); } });
  plus.addEventListener('click', function () { if (n < MAX) { n++; draw(); } });
  draw();
});

/* ---------- 자주 묻는 질문 (부품 상태 open / closed)
   · 누른 질문만 펼침 · 다시 누르면 닫힘 · 화살표는 위(열림) / 아래(닫힘) ---------- */
(function () {
  var list = document.querySelector('[data-faq]');
  if (!list) return;
  var items = [].slice.call(list.querySelectorAll('.faq__item'));
  function set(it, open) {
    var q = it.querySelector('.faq__q');
    it.classList.toggle('is-open', open);
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
    q.querySelector('img').src = open ? 'images/ic-arrow-up-24.svg' : 'images/ic-arrow-down-24.svg';
    it.querySelector('.faq__a').hidden = !open;
  }
  items.forEach(function (it) {
    it.querySelector('.faq__q').addEventListener('click', function () {
      var open = !it.classList.contains('is-open');
      items.forEach(function (x) { set(x, x === it ? open : false); });
    });
  });
})();
