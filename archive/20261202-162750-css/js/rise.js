/* 예스폼 · 이용요금 261202 — 들어올 때 올라오는 효과 (261130 시안02 와 같은 효과 · 2026-12-02)
   · 페이지를 열면 요금 카드 구역 내용이 아래에서 올라오며 나타남 (참고: tossmobile.co.kr/pricing)
     - 80px 아래 · 투명 → 제자리 · 0.6초 · 천천히 시작해 천천히 멈춤 (ease) — 모양은 css/style.css 의 .rise-in
     - 배경은 그대로, 내용만 움직임
     - 위에서부터 0.08초씩 차례로: 3D 그래픽 → 제목 → 카드 줄 → 안내 · 견적서 버튼
   · <head> 에서 불러서 화면이 처음 그려지기 전에 숨겨 둠 (rise-pending) → 그림이 다 불러와진 뒤 시작
     (그림이 늦어도 3초 뒤에는 시작 · '움직임 줄이기'를 켠 사용자에게는 효과 없이 바로 보임) */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var root = document.documentElement, done = false, STEP = 80;
  root.classList.add('rise-pending');
  function play() {
    if (done) return;
    done = true;
    var sec = document.querySelector('section.plans');
    var groups = [['.plans__mark'], ['.plans__title'], ['.cards'], ['.plans__notes', '.btn--quote']];
    if (sec) groups.forEach(function (sels, i) {
      sels.forEach(function (s) {
        var el = sec.querySelector(s);
        if (el) { el.style.animationDelay = i * STEP + 'ms'; el.classList.add('rise-in'); }
      });
    });
    root.classList.remove('rise-pending');               // rise-in 은 시작 전에도 첫 모습(투명)이라 깜빡이지 않음
  }
  window.addEventListener('load', play);
  setTimeout(play, 3000);
})();
