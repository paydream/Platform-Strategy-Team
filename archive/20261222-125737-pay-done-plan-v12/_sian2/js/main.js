/* 결제완료 시안01 — 동작 (결제 시안 js/main.js 에서 이 화면 것만 옮김) */

/* 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* 12-16 맞춤 추천 → 시안02 버전 */
/* 맞춤 서식 추천 — 관심 분야는 여러 개 · 업종은 하나만
   12-14 A안: 처음엔 아무것도 안 고름 · 두 질문 모두 답해야 [저장하기] 켜짐 · 저장하면 "저장되었습니다" 로 끝 (추천 서식 노출 안 함) */
(function () {
  var card = document.querySelector('.pick3'); if (!card) return;
  var multiBox = card.querySelector('[data-chips="multi"]'), singleBox = card.querySelector('[data-chips="single"]');
  var all = [].slice.call(card.querySelectorAll('.chip4'));
  var save = card.querySelector('[data-save]'), note = card.querySelector('[data-note]'), next = card.querySelector('[data-next-link]');
  var OK = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#0472E3"/><path d="M4.6 8.2l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function on(box) { return [].slice.call(box.querySelectorAll('.chip4.is-on')); }
  function set(c, v) { c.classList.toggle('is-on', v); c.setAttribute('aria-pressed', v ? 'true' : 'false'); }
  function check() {
    var ok = on(multiBox).length > 0 && on(singleBox).length > 0;
    save.disabled = !ok;
    note.textContent = ok ? '선택한 관심 분야와 업종을 기준으로 나에게 맞는 업무 도구 추천에 반영' : '관심 분야와 업종을 선택하면, 자주 하는 업무와 현재 업종을 기준으로 나에게 딱 맞는 업무 도구 추천';
  }
  [multiBox, singleBox].forEach(function (box) {
    var multi = box === multiBox, chips = [].slice.call(box.querySelectorAll('.chip4'));
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        if (multi) set(c, !c.classList.contains('is-on'));
        else { var was = c.classList.contains('is-on'); chips.forEach(function (x) { set(x, x === c && !was); }); }   /* 12-16 업종: 하나만 고르되, 고른 칩을 다시 누르면 꺼짐 */
        check();
      });
    });
  });
  /* 12-14 저장하면 추천 서식 없이 "저장되었습니다" 로 끝 — 칩을 다시 바꾸면 [저장하기] 로 돌아감 */
  var saved = false;
  save.addEventListener('click', function () {
    if (save.disabled) return;
    saved = true; save.disabled = true;
    note.innerHTML = '<span class="pick3__ok">' + OK + '선택한 관심 분야와 업종으로 추천 설정 저장 완료</span>';
    /* 12-16 저장하면 [저장하기] 대신 "관심사 추가 설정…" 링크가 부드럽게 나타남 (0.3초 뒤 · 아래에서 살짝 올라오며) */
    save.hidden = true; next.hidden = false; next.classList.remove('is-in');
    void next.offsetWidth; next.classList.add('is-in');
  });
  all.forEach(function (c) { c.addEventListener('click', function () { if (saved) { saved = false; next.hidden = true; next.classList.remove('is-in'); save.hidden = false; check(); } }); });
  check();
})();
