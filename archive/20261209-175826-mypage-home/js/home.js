/* 예스폼 마이페이지 첫 화면 — 시안용 동작 (2026-12-09)
   · 링크 자리(#)는 눌러도 맨 위로 튀지 않게 (왼쪽 메뉴 "정기결제 관리" · 위 요약 박스 링크 등)
   · 헤더 회원 등급 — 무료 회원 상태만 "무료" + [유료 회원 전환] · 나머지는 "프리미엄" (시안에 없어 새로 정함 · 정기결제 관리 시안과 같은 방식) */
(function () {
  var root = document.documentElement;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
  function grade() {
    var free = (root.getAttribute('data-st') || 'year') === 'free';
    [].forEach.call(document.querySelectorAll('[data-grade]'), function (g) {
      g.textContent = free ? '무료' : '프리미엄';
      g.classList.toggle('ft-c-free', free); g.classList.toggle('ft-c-premium', !free);
    });
    [].forEach.call(document.querySelectorAll('[data-upsell]'), function (a) { a.style.display = free ? '' : 'none'; });
  }
  document.addEventListener('mh:state', grade);
  grade();
})();
