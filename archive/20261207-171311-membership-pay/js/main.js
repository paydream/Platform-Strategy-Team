/* 예스폼 멤버십 결제 — 동작 (화면 6개 각각 따로 움직임 · 시안에 없는 동작은 "새로 정함"이라고 적어 둠) */

/* ---------- 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 ---------- */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

[].forEach.call(document.querySelectorAll('[data-screen]'), function (scr) {
  var payBtn = scr.querySelector('[data-pay]');
  function q(s) { return scr.querySelector(s); }

  /* ---------- 선택 버튼 묶음 (자동결제 주기 · 결제수단) — 늘 하나는 골라져 있음 · 고른 것을 다시 눌러도 꺼지지 않음 ---------- */
  function bindGroup(name, onPick) {
    var box = q('[data-group="' + name + '"]');
    if (!box) return null;
    var opts = [].slice.call(box.querySelectorAll('.opt'));
    function pick(o) {
      opts.forEach(function (x) {
        var on = x === o;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      if (onPick) onPick(o);
    }
    opts.forEach(function (o) { o.addEventListener('click', function () { pick(o); }); });
    return { pick: pick, opts: opts };
  }

  /* 자동결제 주기 — 연 결제 on / 월 결제 on 에 따라 data-only="year | month" 인 줄 · 상자를 보이고 숨김
     (월 결제 화면 값은 시안01 결제_프리미엄_월결제on 6589:13392 · 시안02 에는 월 결제 화면이 없어 같은 값을 씀) */
  var onlys = [].slice.call(scr.querySelectorAll('[data-only]'));
  var cyc = bindGroup('cycle', function (o) {
    var c = o.getAttribute('data-cycle');
    onlys.forEach(function (el) { el.hidden = el.getAttribute('data-only') !== c; });
  });
  /* "연 결제로 변경하고 30% 할인받기" — 프리미엄 월 결제에서 누르면 연 결제로 바뀜 (새로 정함) */
  var toYear = q('[data-to-year]');
  if (toYear && cyc) toYear.addEventListener('click', function () {
    cyc.opts.forEach(function (o) { if (o.getAttribute('data-cycle') === 'year') cyc.pick(o); });
  });

  /* 결제수단 — 처음엔 신용카드 · 고른 모양은 자동결제 주기 고른 모양과 같게 (테두리 · 글자 #0472E3) */
  bindGroup('method');

  /* ---------- 비즈니스 이용 인원 −/+ (처음 3명 · 2명 ~ 99명)
     · 3명까지 12,000원 · 1명 늘 때마다 월 4,000원 더함 · 부가세 10% — 계산 방식은 시안에 없어 새로 정함 (이용요금 261204 와 같음) ---------- */
  var biz = q('[data-biz]');
  if (biz) {
    var minus = q('[data-b-minus]'), plus = q('[data-b-plus]'), out = q('[data-b-count]');
    var MIN = 2, MAX = 99, BASE = 12000, INCL = 3, ADD = 4000;
    var n = parseInt(out.textContent, 10) || INCL;
    var won = function (v) { return v.toLocaleString('ko-KR') + '원'; };
    var draw = function () {
      var list = BASE + Math.max(0, n - INCL) * ADD, vat = Math.round(list / 10);
      out.textContent = n + '명';
      q('[data-v="list"]').textContent = won(list);
      q('[data-v="vat"]').textContent = won(vat);
      q('[data-v="total"]').textContent = won(list + vat);
      minus.disabled = n <= MIN; plus.disabled = n >= MAX;
    };
    minus.addEventListener('click', function () { if (n > MIN) { n--; draw(); } });
    plus.addEventListener('click', function () { if (n < MAX) { n++; draw(); } });
    draw();
  }

  /* ---------- 약관 동의 — 위 칸은 전체 동의 (시안에 없어 새로 정함) ---------- */
  var all = q('[data-agree-all]');
  var items = [].slice.call(scr.querySelectorAll('[data-agree]'));
  function update() { payBtn.disabled = !all.checked; }
  all.addEventListener('change', function () {
    items.forEach(function (c) { c.checked = all.checked; });
    update();
  });
  items.forEach(function (c) {
    c.addEventListener('change', function () {
      all.checked = items.every(function (x) { return x.checked; });
      update();
    });
  });

  /* [결제하기] — 필수 약관 모두 동의하면 누를 수 있음 (결제수단은 늘 골라져 있음)
     · 누르면 결제완료 화면으로 (12-04 요청 · 공통) — 요금제 이름 · 연/월 · 결제 금액은 고른 화면 값을 넣음 (새로 정함) */
  update();
  payBtn.addEventListener('click', function () {
    if (payBtn.disabled) return;
    var m = /scr--(\d)-(basic|premium|business)/.exec(scr.className);
    var name = { basic: '베이직', premium: '프리미엄', business: '비즈니스' }[m ? m[2] : 'premium'];
    var cyc = q('[data-group="cycle"] .opt.is-on');
    var cycName = cyc ? (cyc.getAttribute('data-cycle') === 'year' ? '연 결제' : '월 결제') : '';
    var total = [].filter.call(scr.querySelectorAll('.total__v'), function (t) { return t.offsetParent; })[0];
    showDone(m ? +m[1] : 1, name, cycName ? name + ' (' + cycName + ')' : name, total ? total.textContent : '');
  });
});

/* ---------- 결제완료 화면 ---------- */
var root = document.documentElement;
function showDone(sian, plan, grade, amount) {
  var d = document.querySelector('[data-done]');
  if (!d) return;
  d.classList.toggle('s2', sian === 2);              /* 시안02 에서 넘어오면 흰 바탕 · 카드 테두리 #D9D9D9 (12-04 요청) */
  d.querySelector('[data-d="plan"]').textContent = plan;
  d.querySelector('[data-d="grade"]').textContent = grade;
  if (amount) d.querySelector('[data-d="amount"]').textContent = amount;
  root.setAttribute('data-step', 'done');
  window.scrollTo(0, 0);
  /* 뒤로 가기로 결제 화면에 돌아올 수 있게 주소 뒤에 -done 을 붙임 (시안 바가 있을 때 #1-premium-done) */
  try { history.pushState(null, '', (location.hash || '#').replace(/-done$/, '') + '-done'); } catch (e) {}
}
window.addEventListener('popstate', function () {
  if (/-done$/.test(location.hash)) root.setAttribute('data-step', 'done');
  else root.removeAttribute('data-step');
});

/* 맞춤 서식 추천 칩 — 관심 분야는 여러 개 · 업종은 하나만 (시안 문구 "중복 선택 가능" 기준 · 새로 정함) */
[].forEach.call(document.querySelectorAll('[data-chips]'), function (box) {
  var multi = box.getAttribute('data-chips') === 'multi';
  var chips = [].slice.call(box.querySelectorAll('.chip2'));
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      if (multi) { c.classList.toggle('is-on'); }
      else chips.forEach(function (x) { x.classList.toggle('is-on', x === c); });
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x.classList.contains('is-on') ? 'true' : 'false'); });
    });
  });
});
