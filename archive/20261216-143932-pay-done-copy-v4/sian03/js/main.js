/* 결제완료 시안03 — 동작 (결제 시안 js/main.js 에서 이 화면 것만 옮김) */

/* 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* 맞춤 서식 추천 — 관심 분야는 여러 개 · 업종은 하나만
   12-14 A안: 처음엔 아무것도 안 고름 · 두 질문 모두 답해야 [저장하기] 켜짐 · 저장하면 "저장되었습니다" 로 끝 (추천 서식 노출 안 함) */
(function () {
  var card = document.querySelector('.pick3'); if (!card) return;
  var multiBox = card.querySelector('[data-chips="multi"]'), singleBox = card.querySelector('[data-chips="single"]');
  var all = [].slice.call(card.querySelectorAll('.chip4'));
  var save = card.querySelector('[data-save]'), note = card.querySelector('[data-note]');
  var OK = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#0472E3"/><path d="M4.6 8.2l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function on(box) { return [].slice.call(box.querySelectorAll('.chip4.is-on')); }
  function set(c, v) { c.classList.toggle('is-on', v); c.setAttribute('aria-pressed', v ? 'true' : 'false'); }
  function check() {
    var ok = on(multiBox).length > 0 && on(singleBox).length > 0;
    save.disabled = !ok;
    note.textContent = ok ? '선택한 관심 분야와 업종을 추천에 반영합니다.' : '관심 분야를 하나 이상, 업종을 하나 선택하면 저장할 수 있습니다.';
  }
  [multiBox, singleBox].forEach(function (box) {
    var multi = box === multiBox, chips = [].slice.call(box.querySelectorAll('.chip4'));
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        if (multi) set(c, !c.classList.contains('is-on'));
        else chips.forEach(function (x) { set(x, x === c); });
        check();
      });
    });
  });
  /* 12-14 저장하면 추천 서식 없이 "저장되었습니다" 로 끝 — 칩을 다시 바꾸면 [저장하기] 로 돌아감 */
  var saved = false;
  save.addEventListener('click', function () {
    if (save.disabled) return;
    saved = true; save.disabled = true; save.textContent = '저장 완료';
    note.innerHTML = '<span class="pick3__ok">' + OK + '추천 설정이 저장되었습니다.</span>';
  });
  all.forEach(function (c) { c.addEventListener('click', function () { if (saved) { saved = false; save.textContent = '저장하기'; check(); } }); });
  check();
})();

/* 12-14 도구 카드 마우스 오버 팝업 (젠스파크 방식) — 카드 위에 240 카드 · 위 미리보기(코드로 그린 축소 화면) · 아래 설명 1~2줄
   · 마우스 · 키보드 포커스일 때만 · 터치 화면은 팝업 없이 바로 이동 (CSS @media hover) */
(function () {
  var L = function (n, w) { var h = ''; for (var i = 0; i < n; i++) h += '<i class="pv-ln" style="width:' + (w ? w[i % w.length] : 100) + '%"></i>'; return h; };
  var POP = [
    { // 엑셀
      pv: '<div class="pv pv--xls"><div class="pv-win"><b class="pv-bar pv-bar--g">급여관리 프로그램</b>' +
        '<div class="pv-xls"><table><tr><th>이름</th><th>기본급</th><th>실수령</th></tr><tr><td>김예스</td><td>3,200,000</td><td>2,874,120</td></tr><tr><td>이폼</td><td>2,850,000</td><td>2,571,330</td></tr><tr><td>박서식</td><td>3,600,000</td><td>3,198,450</td></tr></table>' +
        '<div class="pv-chart"><i style="height:62%"></i><i style="height:48%"></i><i style="height:80%"></i><i style="height:55%"></i></div></div></div></div>',
      t: '급여·비용 등 필요한 항목을 입력하면 합계와 내역을 자동으로 정리합니다.' },
    { // PPT
      pv: '<div class="pv pv--ppt"><div class="pv-sl pv-sl--l"><b>시장 분석</b>' + L(3, [80, 60, 70]) + '</div><div class="pv-sl pv-sl--r"><b>추진 일정</b>' + L(3, [70, 85, 50]) + '</div>' +
        '<div class="pv-sl pv-sl--c"><b>2027 사업계획서</b><span>주식회사 예스폼</span></div></div>',
      t: '보고나 발표 목적에 맞는 템플릿을 골라 내용과 수치를 채울 수 있습니다.' },
    { // 워크툴
      pv: '<div class="pv pv--wt"><div class="pv-win"><b class="pv-bar pv-bar--d"><i></i><i></i><i></i><span>지출결의서 관리</span></b>' +
        '<div class="pv-kpi"><div><small>이번 달 지출</small><strong>4,280,000</strong></div><div><small>결재 대기</small><strong>3건</strong></div><div><small>완료</small><strong>18건</strong></div></div>' +
        '<svg class="pv-line" viewBox="0 0 200 40" preserveAspectRatio="none"><polyline points="0,32 30,26 60,29 90,18 120,21 150,10 200,6" fill="none" stroke="#0472E3" stroke-width="2"/></svg></div></div>',
      t: '별도 설치 없이 웹에서 지출 내역과 결재 진행 상황을 관리할 수 있습니다.' },
    { // 계약서
      pv: '<div class="pv pv--doc"><div class="pv-paper"><b class="pv-ttl">근로계약서</b>' + L(6, [100, 90, 95, 70, 100, 60]) +
        '<div class="pv-sign"><span>사업주 (인)</span><span>근로자 (인)</span></div></div></div>',
      t: '계약 유형에 맞는 계약서에서 조건을 확인하고 필요한 항목을 작성할 수 있습니다.' },
    { // 예스폼싸인
      pv: '<div class="pv pv--sign"><em class="pv-tag">대량 전송 업데이트</em><div class="pv-paper"><b class="pv-ttl">전자계약서</b>' + L(4, [100, 85, 95, 60]) +
        '<div class="pv-done"><i>✓</i>서명 완료</div></div><img class="pv-stamp pv-stamp--img" src="images/stamp-yesformsign.png" alt=""></div>',
      t: '계약서를 보내 서명을 요청하고, 진행 상태와 완료 내역을 확인할 수 있습니다.' }
  ];
  var items = document.querySelectorAll('.tools > li');
  [].forEach.call(items, function (li, i) {
    var p = POP[i]; if (!p) return;
    var d = document.createElement('div');
    d.className = 'pop';   /* 12-14 다섯 장 모두 카드 가운데 정렬 */
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = p.pv + '<p class="pop__t">' + p.t + '</p>';
    li.appendChild(d);
  });
})();
