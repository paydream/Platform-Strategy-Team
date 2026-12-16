/* 12-16: 시안02 만 남김 · 맨 위 시안 탭 바 삭제
   · 화면은 시안02(안쪽 번호 5) 로 고정 — css 의 html[data-sian="5"] 규칙과 js/cancel.js 가 이 값을 씀
   · 바가 없으므로 본문 · 조건 바를 40 내리던 여백도 없음 */
(function () {
  document.documentElement.setAttribute('data-sian', '5');
  document.title = '해지 모달';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
})();
