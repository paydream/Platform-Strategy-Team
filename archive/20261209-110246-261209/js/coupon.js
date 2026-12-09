/* 예스폼 마이페이지 › 쿠폰함 — 시안용 동작 (2026-12-08)
   · 쿠폰 카드 · 링크 자리(#)는 눌러도 화면이 넘어가지 않게
   · [이용권 등록] (12-08 요청) → 이용권 등록 모달 (Figma 심현지 27:16163 · 29:16216 — 12-09) · 열리면 입력칸에 커서
     입력 확인: 영문 소문자 · 숫자 말고 다른 글자가 들어가면 바로 오류 (빨간 선 · 사용불가 · 아래 안내) — 고치면 바로 풀림 (확인 시점은 시안에 없어 새로 정함)
     닫기: [취소] · 뒤 바탕 누르기 · Esc (Figma 에서 X 숨김 · 시안에 없어 새로 정함) · 닫으면 [이용권 등록]으로 커서 돌아감
     모달 [등록하기]는 눌러도 아무 일 없음 (시안에 없어 새로 정함) */
(function () {
  var modal = document.getElementById('cpRegModal');
  var input = document.getElementById('cpRegNum');
  var opener = null;

  function check() {
    if (!modal || !input) return;
    var bad = input.value.length > 0 && /[^a-z0-9]/.test(input.value);
    modal.classList.toggle('is-error', bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }
  if (input) input.addEventListener('input', check);

  function open(from) {
    if (!modal) return;
    opener = from || document.activeElement;
    if (input) { input.value = ''; check(); }
    modal.hidden = false;
    if (input) input.focus();
  }
  function close() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (opener && opener.focus) opener.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t.closest && t.closest('a[href="#"]');
    if (a) e.preventDefault();
    var op = t.closest && t.closest('[data-open-reg]');
    if (op) { open(op); return; }
    if (t === modal || (t.closest && t.closest('[data-close-reg]'))) { close(); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
