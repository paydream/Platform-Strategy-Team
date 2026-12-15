/* 결제완료 시안01 — 동작 (결제 시안 js/main.js 에서 이 화면 것만 옮김) */

/* 링크 자리(#)는 눌러도 화면이 맨 위로 튀지 않게 */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* 맞춤 추천 — 위 단계 표시 + 좌우 슬라이드 2장 + 아래 버튼 + 결과 (12-07 Figma 6638:17703 · 동작은 시안에 없어 새로 정함)
   · 1장 업종: 1가지 → [다음] 켜짐 → 누르면 2장 / 2장 관심 분야: 1~3가지 · 3가지면 나머지 칩은 누를 수 없음
   · 버튼 글자: 1장 [다음] · 2장 [저장하기] (2장 글자는 시안에 없어 새로 정함)
   · 돌아가기: 단계 1 누르기 · 오른쪽으로 끌기 · 키보드 ← / 앞으로: 업종을 골랐을 때만 (단계 2 · 왼쪽으로 끌기 · →)
   · [저장하기] → 같은 상자에 고른 값 태그 + 추천 서식 4개 · [다시 고르기] → 2장 */
(function () {
  var box = document.querySelector('[data-pick]');
  if (!box) return;
  var REC = {
    'HR 관리·채용': [['hwp','표준 근로계약서'],['word','입사지원서'],['excel','연차관리대장'],['excel','인사평가표']],
    '총무·경영·일반사무': [['excel','업무일지'],['hwp','품의서'],['word','회의록'],['excel','비품관리대장']],
    '회계·경리·재무 실무': [['excel','지출결의서'],['excel','거래명세서'],['excel','급여대장'],['excel','세금계산서 관리대장']],
    'AI·IT': [['ppt','IT 프로젝트 계획서'],['word','요구사항 정의서'],['word','장애 보고서'],['hwp','개인정보 처리방침']],
    '현장·공사·부동산 관리': [['excel','공사일보'],['hwp','공사도급계약서'],['hwp','부동산 임대차계약서'],['excel','안전점검표']],
    '법무·계약·지식재산': [['hwp','업무협약서(MOU)'],['word','비밀유지계약서'],['hwp','내용증명'],['hwp','위임장']],
    '영업·마케팅·사업기획': [['ppt','사업계획서'],['excel','견적서'],['ppt','마케팅 계획서'],['ppt','제안서']],
    '공공행정·생활·서비스': [['hwp','사실확인서'],['hwp','민원 신청서'],['hwp','봉사활동 확인서'],['word','행사 계획서']],
    '생산·구매·자재·SCM 관리': [['excel','발주서'],['excel','재고관리대장'],['excel','생산일보'],['excel','구매요청서']]
  };
  var FMT = { excel: ['fmt-excel-35.svg', '엑셀'], ppt: ['fmt-ppt-35.svg', 'PPT'], word: ['fmt-word-35.svg', '워드'], hwp: ['fmt-hwp-32.svg', '한글'] };
  var MAX = 3, cur = 0, picked = '';
  var view = box.querySelector('[data-viewport]'), track = box.querySelector('[data-track]');
  var slides = [].slice.call(box.querySelectorAll('[data-slide]'));
  var steps = [].slice.call(box.querySelectorAll('[data-step]'));
  var next = box.querySelector('[data-next]');
  var back = box.querySelector('[data-back]');
  if (back) back.addEventListener('click', function () { go(0); });
  /* 12-14 슬라이드 높이를 지금 단계 내용에 맞춤 (1단계 3줄 · 2단계 2줄 → 빈 공간 없앰) */
  function fitH() { var h = slides[cur] && slides[cur].offsetHeight; if (h) view.style.height = h + 'px'; }
  window.addEventListener('resize', function () { fitH(); });
  function go(n) {
    if (n > 0 && !picked) n = 0;
    cur = Math.max(0, Math.min(slides.length - 1, n));
    track.style.transform = 'translateX(' + (-100 * cur) + '%)';
    slides.forEach(function (s, i) { if (i === cur) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    steps.forEach(function (d, i) { if (i === cur) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    next.textContent = cur === 0 ? '다음' : '저장하기';
    if (back) back.hidden = cur === 0;
    fitH();   /* 12-14 2단계(관심분야)에서만 '다시 선택하기' — 누르면 1단계 업종으로 */
    check();
  }
  steps.forEach(function (d, i) { d.addEventListener('click', function () { if (i !== cur) go(i); }); });
  box.addEventListener('keydown', function (e) {
    if (box.getAttribute('data-view') !== 'slides') return;
    if (e.key === 'ArrowRight') { go(cur + 1); } else if (e.key === 'ArrowLeft') { go(cur - 1); }
  });
  /* 끌어서 넘기기 — 8px 넘게 움직이면 끌기로 보고, 그때는 칩 누름을 막음 */
  var sx = 0, dx = 0, down = false, drag = false;
  view.addEventListener('pointerdown', function (e) { down = true; drag = false; sx = e.clientX; dx = 0; });
  view.addEventListener('pointermove', function (e) {
    if (!down) return;
    dx = e.clientX - sx;
    if (!drag && Math.abs(dx) > 8) { drag = true; view.classList.add('is-drag'); try { view.setPointerCapture(e.pointerId); } catch (_) {} }
    if (drag) track.style.transform = 'translateX(calc(' + (-100 * cur) + '% + ' + dx + 'px))';
  });
  function end() {
    if (!down) return; down = false;
    if (drag) {
      view.classList.remove('is-drag');
      if (dx < -60) go(cur + 1); else if (dx > 60) go(cur - 1); else go(cur);
      setTimeout(function () { drag = false; }, 0);
    }
  }
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', end);
  view.addEventListener('click', function (e) { if (drag) { e.stopPropagation(); e.preventDefault(); } }, true);

  function mark(c, on) { c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  var ind = [].slice.call(box.querySelectorAll('[data-chips="single"] .chip2'));
  var its = [].slice.call(box.querySelectorAll('[data-chips="multi"] .chip2'));
  function sel() { return its.filter(function (x) { return x.classList.contains('is-on'); }); }
  function check() {
    steps[1].disabled = !picked;
    next.disabled = cur === 0 ? !picked : sel().length === 0;
  }
  ind.forEach(function (c) {
    c.addEventListener('click', function () {
      ind.forEach(function (x) { mark(x, x === c); });
      picked = c.getAttribute('data-t'); check();
    });
  });
  its.forEach(function (c) {
    c.addEventListener('click', function () {
      mark(c, !c.classList.contains('is-on'));
      var n = sel().length;
      its.forEach(function (x) { x.disabled = n >= MAX && !x.classList.contains('is-on'); });
      check();
    });
  });
  next.addEventListener('click', function () {
    if (cur === 0) { go(1); return; }
    var on = sel().map(function (x) { return x.getAttribute('data-t'); });
    var tags = box.querySelector('[data-tags]'); tags.innerHTML = '';
    tags.textContent = [picked].concat(on).join(' · ');   /* 12-14 알약 → 제목 문장 안 굵은 글자 */
    /* 12-14 추천 카드: 파일 아이콘 대신 서식 첫 장 썸네일 (예시 4장 고정) */
    /* 12-14 예스폼 메인 서식 카드 UI 그대로 (www.yesform.com .col.doc) — 썸네일 + 제목 2줄 + 등급 배지 · 조회수 + 찜 하트 (숫자는 예시) */
    var THUMB = [['thumb-nda.jpg', '비밀유지 협약서 (NDA 표준)', '2,148'], ['thumb-notice.jpg', '내용증명서 (거래조건 변경)', '1,532'], ['thumb-proxy.jpg', '위임장 (부동산 거래용)', '987'], ['thumb-nda2.jpg', '비밀유지 협약서 서명 페이지', '604']];
    var EYE = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" stroke="#979797" stroke-width="1.2"/><circle cx="8" cy="8" r="2" stroke="#979797" stroke-width="1.2"/></svg>';
    var HEART = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="rgba(255,255,255,.9)" stroke="#666" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    var ul = box.querySelector('[data-recs]'); ul.innerHTML = '';
    THUMB.forEach(function (r) {
      var li = document.createElement('li'); li.className = 'ydoc';
      li.innerHTML = '<button type="button" class="ydoc__fav" aria-label="찜하기" aria-pressed="false">' + HEART + '</button>' +
        '<a href="#"><span class="ydoc__img"><img src="images/' + r[0] + '" alt=""><span class="ydoc__fmt" aria-hidden="true"><i><img src="images/fmt-hwp-32.svg" alt=""></i><i><img src="images/fmt-word-35.svg" alt=""></i></span></span>' +
        '<span class="ydoc__txt"><span class="ydoc__tit"></span><span class="ydoc__meta"><span class="ydoc__grade">프리미엄</span><span class="ydoc__view">' + EYE + r[2] + '</span></span></span></a>';
      li.querySelector('.ydoc__tit').textContent = r[1]; ul.appendChild(li);
    });
    ul.querySelectorAll('.ydoc__fav').forEach(function (f) { f.addEventListener('click', function () { var on = f.getAttribute('aria-pressed') !== 'true'; f.setAttribute('aria-pressed', on ? 'true' : 'false'); }); });
    box.setAttribute('data-view', 'result'); box.querySelector('[data-result]').hidden = false;
  });
  box.querySelector('[data-again]').addEventListener('click', function () {
    /* 12-14 다시 고르기 = 처음부터 (업종 · 관심 분야 선택 모두 지우고 1단계로) */
    ind.concat(its).forEach(function (x) { mark(x, false); x.disabled = false; });
    picked = '';
    box.querySelector('[data-result]').hidden = true; box.setAttribute('data-view', 'slides'); go(0);
  });
  go(0);
})();

