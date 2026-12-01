/* 예스폼 · 이용요금 — 동작 (시안에 없는 동작은 "새로 정함"이라고 적어 둠) */

/* ---------- 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 · 검색칸 Enter 도 그대로 ---------- */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});
[].forEach.call(document.querySelectorAll('form[action="#"]'), function (f) {
  f.addEventListener('submit', function (e) { e.preventDefault(); });
});

/* ---------- 프리미엄 연 결제 토글 (부품 상태 on / off)
   · 켜짐: 100,000원 /년 · 월 약 8,300원 · 매년 자동갱신 · 31% 할인 칩
   · 꺼짐: 12,000원 /월 · 12개월 약정 · 매달 결제 · 할인 칩 숨김 — 꺼짐 화면은 시안에 없어 새로 정함
   · 시안01 · 시안02 카드에 각각 따로 붙음 (한쪽을 눌러도 다른 쪽은 그대로) ---------- */
[].forEach.call(document.querySelectorAll('[data-premium]'), function (card) {
  var t = card.querySelector('[data-p-toggle]');
  var num = card.querySelector('[data-p-num]'), per = card.querySelector('[data-p-per]');
  var note = card.querySelector('[data-p-note]'), chip = card.querySelector('[data-p-chip]');
  var YEAR = { num: '100,000', per: '/년', note: '월 약 8,300원<i class="dot"></i>매년 자동갱신' };
  var MONTH = { num: '12,000', per: '/월', note: '12개월 약정<i class="dot"></i>매달 결제' };
  t.addEventListener('click', function () {
    var on = t.getAttribute('aria-checked') !== 'true';
    var v = on ? YEAR : MONTH;
    t.setAttribute('aria-checked', on ? 'true' : 'false');
    num.textContent = v.num; per.textContent = v.per; note.innerHTML = v.note;
    chip.hidden = !on;
  });
});

/* ---------- 비즈니스 이용 인원 −/+ (2명 ~ 99명)
   · 3명까지 12,000원 · 1명 늘 때마다 월 4,000원 더함 — 계산 방식은 시안에 없어 새로 정함
   · 시안01 · 시안02 카드에 각각 따로 붙음 ---------- */
[].forEach.call(document.querySelectorAll('[data-biz]'), function (card) {
  var minus = card.querySelector('[data-b-minus]'), plus = card.querySelector('[data-b-plus]');
  var out = card.querySelector('[data-b-count]'), num = card.querySelector('[data-b-num]');
  var MIN = 2, MAX = 99, BASE = 12000, INCL = 3, ADD = 4000, n = 2;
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

/* ---------- [시안03] 결제 방식 선택 (매달 나눠서 결제 / 한 번에 결제)
   · 누른 칸만 흰 바탕
   · 매달 (Figma 6428:20334): 카드 3장 · 프리미엄 12,000원 /매월 · 12개월 약정 · 매달 결제
   · 한 번에 (Figma 6428:18604): 프리미엄 카드만 가운데 · 설명 "…사용할 때 추천해요" · 100,000원 /년 · 월 약 8,300원 · 매년 자동갱신 ---------- */
(function () {
  var seg = document.querySelector('[data-seg]');
  var card = document.querySelector('[data-premium2]');
  var sec = document.querySelector('[data-plans2]');
  if (!seg || !card || !sec) return;
  var desc = card.querySelector('[data-p2-desc]');
  var btns = [].slice.call(seg.querySelectorAll('button'));
  var num = card.querySelector('[data-p2-num]'), per = card.querySelector('[data-p2-per]'), note = card.querySelector('[data-p2-note]');
  var V = {
    month: { desc: '서식과 계약을 꾸준히 사용할 때', num: '12,000', per: '/매월', note: '12개월 약정<i class="dot"></i>매달 결제' },
    year: { desc: '서식과 계약을 꾸준히 사용할 때 추천해요', num: '100,000', per: '/년', note: '월 약 8,300원<i class="dot"></i>매년 자동갱신' }
  };
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var cyc = b.getAttribute('data-cycle'), v = V[cyc];
      sec.classList.toggle('is-year', cyc === 'year');
      desc.textContent = v.desc; num.textContent = v.num; per.textContent = v.per; note.innerHTML = v.note;
    });
  });
})();
