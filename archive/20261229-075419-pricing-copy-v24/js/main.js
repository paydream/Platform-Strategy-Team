/* 예스폼 · 이용요금 261207 — 동작 (시안에 없는 동작은 "새로 정함"이라고 적어 둠) */

/* ---------- 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 ---------- */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* ---------- 연 결제 / 월 결제 — 시안01: 맨 위 [연 결제][월 결제] · 시안02: 프리미엄 카드 안 [월 결제][연 결제] (12-07 Figma 6625:16511 · 두 시안 같은 값 · 서로 맞춰짐)
   · 연 결제: Figma 그대로 — 프리미엄 100,000원 /년 · 월 약 8,300원 · 매년 자동 갱신 · 31% 할인
   · 월 결제: 프리미엄 12,000원 /월 · 12개월 약정 · 매달 결제 · 할인 줄(시안01) · "최대 31% 할인"(시안02) 숨김 · 예스폼싸인 연 100건 → 월 10건 · 비교 표 "프리미엄 월결제"
     — 월 결제 화면은 시안에 없어 새로 정함 (261204 프리미엄 토글과 같은 값) · 무료 · 베이직 · 비즈니스 카드는 그대로
   · 시안01 만 (12-07 요청 · chatbase.co/pricing 가격 효과): 바뀌는 숫자 "100,000 ↔ 12,000" · "연 100건 ↔ 월 10건" 이 위아래로 굴러 바뀜
     — 월 결제로: 원래 글자는 위로 빠지고 새 글자는 아래에서 올라옴 / 연 결제로: 반대 방향 · 0.3초 · 사라지는 쪽은 흐려짐 · 글자 폭도 0.3초 동안 맞춰짐
     — 움직임 줄이기 설정을 켠 사람에게는 효과 없이 바로 바뀜 ---------- */
/* 글자 굴려 바꾸기 — el 안 글자를 text 로 · dir 1 = 위로 빠짐(새 글자는 아래에서) · -1 = 아래로 빠짐(새 글자는 위에서)
   · 금액(왼쪽 정렬): 글자 폭을 0.3초 동안 맞춤 → 뒤의 "원"이 부드럽게 따라옴
   · 건수(data-roll="end" 오른쪽 정렬 · "center" 가운데): 옛 글자와 새 글자를 같은 자리에 겹쳐 놓고 같은 쪽 끝에 맞춤
     → "연 100건 ↔ 월 10건"처럼 폭이 달라도 옆으로 밀리지 않고 위아래로만 움직임 (12-07 요청) */
function rollText(el, text, dir) {
  var cur = el.querySelector(':scope > .roll');
  var now = cur ? cur.getAttribute('data-v') : el.textContent;
  if (now === text) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !el.animate) { el.textContent = text; return; }
  var mk = function (c, t) { var n = document.createElement('span'); n.className = c; if (t != null) n.textContent = t; return n; };
  var side = el.getAttribute('data-roll');
  if (!cur) { cur = mk('roll' + (side ? ' roll--stack roll--' + side : '')); cur.appendChild(mk('roll__v', now)); el.textContent = ''; el.appendChild(cur); }
  [].forEach.call(cur.querySelectorAll('.roll__v.is-out'), function (n) { n.remove(); });
  var old = cur.querySelector('.roll__v'), w0 = cur.getBoundingClientRect().width;
  old.classList.add('is-out');
  var nv = mk('roll__v', text); cur.appendChild(nv); cur.setAttribute('data-v', text);
  var w1 = nv.getBoundingClientRect().width;
  var opt = { duration: 300, easing: 'cubic-bezier(.33,1,.68,1)' };
  if (!side) cur.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], opt);
  old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (-dir * 100) + '%)', opacity: 0 }], opt).onfinish = function () { old.remove(); };
  nv.animate([{ transform: 'translateY(' + (dir * 100) + '%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], opt);
}
(function () {
  var box = document.querySelector('[data-cycle]');
  var card = document.querySelector('[data-premium]');
  if (!card) return;
  var btns = [].slice.call(document.querySelectorAll('[data-cycle] button, [data-p-seg] button'));   /* 시안01 맨 위 토글 + 시안02 카드 안 [월 결제][연 결제] (12-07 Figma 6625:16511) */
  var num = card.querySelector('[data-p-num]'), per = card.querySelector('[data-p-per]');
  var note = card.querySelector('[data-p-note]'), save = card.querySelector('[data-p-save]');
  var head = document.querySelector('[data-p-head]');
  var signs = [].slice.call(document.querySelectorAll('[data-p-sign]'));
  signs.forEach(function (el) { el.setAttribute('data-year', el.textContent); el.setAttribute('data-roll', el.closest('.crow') ? 'center' : 'end'); });
  var YEAR = { num: num.textContent, per: per.innerHTML, note: note.innerHTML, head: head ? head.textContent : '' };
  var MONTH = { num: '12,000', per: '<i class="slash">/</i>월', note: '12개월 약정<i class="dot"></i>매달 결제', head: '프리미엄 월결제' };
  function set(v) {
    var year = v === 'year', d = year ? YEAR : MONTH;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
    [].forEach.call(document.querySelectorAll('[data-p-seg]'), function (g) { g.setAttribute('data-on', v); });   /* 시안02 흰 바탕이 고른 쪽으로 미끄러짐 */
    card.setAttribute('data-on', v);   /* 12-08 토글 H: 버튼 글자(연 · 월 금액)를 고른 쪽으로 */
    [].forEach.call(document.querySelectorAll('[data-p-sw]'), function (w) { w.setAttribute('aria-checked', year ? 'true' : 'false'); });   /* 12-08 토글 G 스위치 (켜짐 = 연 결제) */
    var fx = document.documentElement.getAttribute('data-sian') !== '2', dir = year ? -1 : 1;   /* 효과는 시안01 만 */
    var put = function (el, t) { if (fx) rollText(el, t, dir); else el.textContent = t; };
    put(num, d.num); per.innerHTML = d.per; note.innerHTML = d.note;
    if (save) save.style.visibility = year ? '' : 'hidden';     /* 줄 높이는 그대로 두어 버튼 위치가 네 카드 같게 */
    if (head) head.textContent = d.head;
    signs.forEach(function (el) { put(el, year ? el.getAttribute('data-year') : el.getAttribute('data-month')); });
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-v')); }); });
  [].forEach.call(document.querySelectorAll('[data-p-sw]'), function (w) { w.addEventListener('click', function () { set(w.getAttribute('aria-checked') === 'true' ? 'month' : 'year'); }); });
})();

/* ---------- 채택_시안01(예전 시안02) 들어올 때 결제 주기 토글 보여 주기 (12-07 요청 · 처음 열 때 + 맨 위 바에서 채택_시안01 로 바꿀 때마다 한 번)
   · 시작: 월 결제 상태 (금액 12,000 /월 · 12개월 약정 · 예스폼싸인 월 10건 · 비교 표 프리미엄 월결제 — 화면 전체가 월 결제 값)
   · 토글 줄이 아래에서 올라옴 (0.7초) → 0.4초 쉼 → [연 결제]를 누른 것처럼 바뀜: 검정 칸 0.5초 부드럽게 이동 · 금액 · 옵션 · 비교 표는 바로 연 결제 값 · "최대 31% 할인" 나타남
     (12-07 요청 제안 A — 전보다 천천히 · 금액 · 건수는 굴리지 않음)
   · 이미 월 결제를 골라 둔 상태면 올라오기만 함 · 움직임 줄이기 설정이면 하지 않음 ---------- */
(function () {
  var row = document.querySelector('.pc__opt--seg'), root = document.documentElement;
  if (!row) return;
  var seg = row.querySelector('.seg'), t1 = 0, t2 = 0, t3 = 0;
  var pick = function (v) { var b = seg.querySelector('[data-v="' + v + '"]'); if (b) b.click(); };
  function intro() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); seg.classList.remove('is-slow');
    var slide = seg.getAttribute('data-on') === 'year';
    row.classList.add('no-tr', 'is-hide');
    if (slide) pick('month');                               /* 시작은 월 결제 (효과 없이 바로) */
    void row.offsetWidth;
    row.classList.remove('no-tr');
    t1 = setTimeout(function () { row.classList.remove('is-hide'); }, 60);
    if (slide) t2 = setTimeout(function () {
      seg.classList.add('is-slow'); pick('year');                 /* 이때만 0.5초로 천천히 */
      t3 = setTimeout(function () { seg.classList.remove('is-slow'); }, 600);
    }, 60 + 700 + 400);
  }
  /* 12-08: 시안02 (채택_시안01 복제 · <html data-copy>) 는 등장 효과 없음 — 연 결제 상태 그대로 보여 줌 */
  function still() {
    clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
    row.classList.add('no-tr'); row.classList.remove('is-hide'); seg.classList.remove('is-slow');
    if (seg.getAttribute('data-on') !== 'year') pick('year');
    void row.offsetWidth;
    row.classList.remove('no-tr');
  }
  function mode() { return root.getAttribute('data-sian') !== '2' ? 'other' : root.hasAttribute('data-copy') ? 'copy' : 'main'; }
  var last = mode();
  if (last === 'main') intro();
  new MutationObserver(function () {
    var now = mode();
    if (now === last) return;
    last = now;
    if (now === 'main') intro(); else if (now === 'copy') still();
  }).observe(root, { attributes: true, attributeFilter: ['data-sian', 'data-copy'] });
})();

/* ---------- 비즈니스 이용 인원 −/+ (처음 3명 · 2명 ~ 99명)
   · 3명까지 12,000원 · 1명 늘 때마다 월 4,000원 더함 — 계산 방식은 시안에 없어 새로 정함 (261204 와 같음) ---------- */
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

/* ---------- 자주 묻는 질문 (열림 / 닫힘)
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
