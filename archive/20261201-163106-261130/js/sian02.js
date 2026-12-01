/* 예스폼 · 이용요금 — 시안02 전용 동작 (2026-12-01)
   · 시안02 에 들어올 때 요금 카드 구역 내용이 아래에서 올라오며 나타남 (참고: tossmobile.co.kr/pricing)
     - 참고 사이트에서 잰 값: 80px 아래 · 투명 → 제자리 · 0.6초 · 천천히 시작해 천천히 멈춤 (ease)
     - 배경은 그대로, 내용만 움직임
     - 위에서부터 0.08초씩 차례로: 3D 그래픽 → 제목 → 카드 줄 → 안내 · 견적서 버튼 — 차례로 나오는 간격은 시안에 없어 새로 정함
   · 페이지를 처음 열 때는 그림이 다 불러와진 뒤 시작 · 바에서 다른 시안에 갔다가 돌아와도 다시 재생
   · '움직임 줄이기'를 켠 사용자에게는 효과 없이 바로 보임 */
(function () {
  var sec = document.querySelector('section.plans[data-sian="2"]');
  if (!sec) return;
  var groups = [['.plans__visual'], ['.plans__title'], ['.cards'], ['.plans__notes', '.btn--quote']];
  var STEP = 80;
  var items = [];
  groups.forEach(function (sels, i) {
    sels.forEach(function (s) { var el = sec.querySelector(s); if (el) items.push({ el: el, delay: i * STEP }); });
  });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !items.length) return;

  var loaded = document.readyState === 'complete';
  var pending = false;

  function play() {
    if (!loaded) { pending = true; hold(); return; }       // 그림이 다 불러와질 때까지 숨겨 두었다가 시작
    items.forEach(function (it) { it.el.classList.remove('rise-in', 'rise-wait'); it.el.style.animationDelay = it.delay + 'ms'; });
    void sec.offsetWidth;                                   // 다시 재생되게 한 번 끊어 줌
    items.forEach(function (it) { it.el.classList.add('rise-in'); });
  }
  function hold() { items.forEach(function (it) { it.el.classList.add('rise-wait'); }); }

  window.addEventListener('load', function () { loaded = true; if (pending && !sec.hidden) { pending = false; play(); } });

  // 시안 바가 hidden 을 풀어 시안02 를 보여 줄 때마다 재생
  var wasHidden = sec.hidden;
  new MutationObserver(function () {
    if (wasHidden && !sec.hidden) play();
    wasHidden = sec.hidden;
  }).observe(sec, { attributes: true, attributeFilter: ['hidden'] });
  if (!sec.hidden) play();
})();
