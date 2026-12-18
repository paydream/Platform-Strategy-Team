(function () {
/* 예스폼 GNB 1단계 아이콘 — filled 2톤 (크몽 카테고리 아이콘 느낌) · viewBox 24 */
  var ICON = {
  work: '<svg viewBox="0 0 24 24"><path fill="#7DB8F5" d="M8.5 6.2V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.2h-1.8V5.2a.4.4 0 0 0-.4-.4h-2.6a.4.4 0 0 0-.4.4v1h-1.8Z"/><rect x="2.5" y="6.5" width="19" height="14" rx="3" fill="#0472E3"/><path fill="#3B93EE" d="M2.5 9.5a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v2.2c-2.6 1.4-5.9 2.1-9.5 2.1s-6.9-.7-9.5-2.1V9.5Z"/><rect x="10.3" y="11.8" width="3.4" height="3.2" rx="1" fill="#fff"/></svg>',
  excel: '<svg viewBox="0 0 24 24"><rect x="3" y="2.5" width="18" height="19" rx="3" fill="#1E8E4A"/><path fill="#5CC48A" d="M3 5.5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2H3v-2Z"/><path fill="#fff" fill-opacity=".9" d="M6 10h4.5v2.5H6zM11.5 10H18v2.5h-6.5zM6 13.5h4.5V16H6zM11.5 13.5H18V16h-6.5zM6 17h4.5v1.5H6zM11.5 17H18v1.5h-6.5z"/></svg>',
  ppt: '<svg viewBox="0 0 24 24"><rect x="11" y="16" width="2" height="4.5" rx="1" fill="#F2A07B"/><rect x="7.5" y="19.5" width="9" height="2" rx="1" fill="#F2A07B"/><rect x="2" y="3" width="20" height="14" rx="2.6" fill="#E8602A"/><rect x="2" y="3" width="20" height="3.2" rx="1.6" fill="#F28B5E"/><path fill="#fff" d="M6 14v-2.6a.9.9 0 0 1 1.8 0V14H6Zm4-4.2a.9.9 0 0 1 1.8 0V14H10V9.8Zm4 1.8a.9.9 0 0 1 1.8 0V14H14v-2.4Z"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path fill="#3D63C9" d="M6 2h8.2L20 7.8V19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z"/><path fill="#9DB3EC" d="M14.2 2 20 7.8h-3.8a2 2 0 0 1-2-2V2Z"/><rect x="6.5" y="11" width="10" height="1.8" rx=".9" fill="#fff"/><rect x="6.5" y="14.6" width="10" height="1.8" rx=".9" fill="#fff"/><rect x="6.5" y="7.4" width="5" height="1.8" rx=".9" fill="#fff" fill-opacity=".7"/></svg>',
  contract: '<svg viewBox="0 0 24 24"><path fill="#14866D" d="M5.5 2h8.2l5.3 5.3V18a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z"/><path fill="#7ACDB8" d="M13.7 2 19 7.3h-3.3a2 2 0 0 1-2-2V2Z"/><rect x="5.8" y="8" width="6.5" height="1.7" rx=".85" fill="#fff" fill-opacity=".75"/><rect x="5.8" y="11.4" width="8" height="1.7" rx=".85" fill="#fff"/><circle cx="17" cy="17.5" r="5" fill="#2BB58F"/><path fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="m14.8 17.6 1.5 1.4 2.9-3.1"/></svg>',
  resume: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3" fill="#D6336C"/><path fill="#F59FBF" d="M2 7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v.8H2V7Z"/><circle cx="8" cy="12" r="2.3" fill="#fff"/><path fill="#fff" d="M4.6 17.2c.4-1.9 1.8-3 3.4-3s3 1.1 3.4 3v.3H4.6v-.3Z"/><rect x="13" y="11" width="6" height="1.7" rx=".85" fill="#fff"/><rect x="13" y="14.5" width="4.2" height="1.7" rx=".85" fill="#fff" fill-opacity=".7"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><path fill="#F59F00" d="M4.5 3.5h12a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3H10l-4.2 3.6c-.6.5-1.5.1-1.5-.7V17a3 3 0 0 1-2.8-3V6.5a3 3 0 0 1 3-3Z"/><path fill="#fff" d="M10.5 6.8c.3 1.8 1.1 2.6 2.9 2.9-1.8.3-2.6 1.1-2.9 2.9-.3-1.8-1.1-2.6-2.9-2.9 1.8-.3 2.6-1.1 2.9-2.9Z"/><path fill="#FFD166" d="M19.5 1.5c.2 1.1.7 1.6 1.8 1.8-1.1.2-1.6.7-1.8 1.8-.2-1.1-.7-1.6-1.8-1.8 1.1-.2 1.6-.7 1.8-1.8Z"/><circle cx="15.3" cy="12.4" r="1" fill="#fff" fill-opacity=".8"/></svg>',
  tool: '<svg viewBox="0 0 24 24"><g fill="#5B52E6"><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(0 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(45 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(90 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(135 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(180 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(225 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(270 12 12)"/><rect x="10.4" y="2" width="3.2" height="5" rx="1" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="7.2"/></g><circle cx="12" cy="12" r="4.6" fill="#8D86F2"/><circle cx="12" cy="12" r="2.3" fill="#fff"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="16" height="19" rx="3" fill="#B9D7F8"/><rect x="5.5" y="7" width="8" height="1.7" rx=".85" fill="#fff"/><rect x="5.5" y="10.5" width="6" height="1.7" rx=".85" fill="#fff"/><path fill="#0472E3" d="m17.4 6.3 2.3 2.3a1.4 1.4 0 0 1 0 2l-7.6 7.6-3.6 1.1a.6.6 0 0 1-.7-.7l1.1-3.6 7.6-7.6a1.4 1.4 0 0 1 2 0Z"/><path fill="#5AA5F0" d="m15.4 8.3 2.3 2.3 1.2-1.2-2.3-2.3-1.2 1.2Z"/></svg>',
  crown: '<svg viewBox="0 0 24 24"><path fill="#F2B705" d="M3 8.2c0-.7.9-1.1 1.4-.6l3.4 3.1 3.4-5.4c.4-.6 1.2-.6 1.6 0l3.4 5.4 3.4-3.1c.5-.5 1.4-.1 1.4.6l-1.5 9.6a2 2 0 0 1-2 1.7H6.5a2 2 0 0 1-2-1.7L3 8.2Z"/><path fill="#D99400" d="M4.2 15.5h15.6l-.4 2.3a2 2 0 0 1-2 1.7H6.5a2 2 0 0 1-2-1.7l-.3-2.3Z"/><circle cx="12" cy="11.8" r="1.6" fill="#fff"/><circle cx="3.4" cy="6.2" r="1.3" fill="#F2B705"/><circle cx="20.6" cy="6.2" r="1.3" fill="#F2B705"/><circle cx="12" cy="3.2" r="1.3" fill="#F2B705"/></svg>'
};
  /* 시안 2: 예스폼 기존 아이콘 (없는 메뉴는 시안 1 아이콘 유지) */
  var BRAND = { work: 'worktool', excel: 'excel', ppt: 'ppt', doc: 'word', edit: 'editor', contract: 'contract', resume: 'resume', mic: 'greeting', tool: 'tool', crown: 'crown' };   /* 계약서~프리미엄: 시안01 모양에 그라데이션 */
  var SIAN = 1;
  try { SIAN = +(localStorage.getItem('yfGnbSian') || 1); if (SIAN < 1 || SIAN > 3) SIAN = 1; } catch (e) {}
  /* 12-15 시안03 — 면(filled) 단색 아이콘 (currentColor · 흰 부분은 구멍) · 회색형 / 파랑형 두 가지는 색만 다름 */
  var MONO = {
    work: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3.5h6A1.5 1.5 0 0 1 16.5 5v1.5h2A2.5 2.5 0 0 1 21 9v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18V9a2.5 2.5 0 0 1 2.5-2.5h2V5A1.5 1.5 0 0 1 9 3.5Zm.5 3h5V5.5h-5v1Z"/><path fill="#fff" d="M3 12.2h18v1.6H3z" opacity=".9"/><rect x="10.5" y="11.2" width="3" height="3.6" rx=".8" fill="#fff"/></svg>',
    excel: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="3.5"/><path fill="#fff" d="M3 8.5h18v1.4H3zM3 13.5h18v1.4H3zM9.3 3h1.4v18H9.3z" opacity=".9"/></svg>',
    ppt: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M11.2 16.5h1.6v3h3.2v1.5H8v-1.5h3.2z"/><path fill="#fff" d="M7 13V10.5h2V13zM11 13V7.5h2V13zM15 13V9h2v4z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2.5h7.2L20 8.3V19a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 5 19V5a2.5 2.5 0 0 1 2-2.5Z"/><path fill="#fff" d="M14 2.5v4.3c0 .8.7 1.5 1.5 1.5H20" opacity=".55"/><path fill="#fff" d="M8.5 11.5h7v1.5h-7zM8.5 15h5v1.5h-5z"/></svg>',
    contract: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 2.5h8.2l4.8 4.8V12a6 6 0 0 0-7.6 9.5H6.5A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.5Z"/><circle cx="17" cy="17" r="4.5"/><path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="m15 17 1.5 1.5 2.7-3"/><path fill="#fff" d="M7.5 9.5h6V11h-6zM7.5 13h4v1.5h-4z"/></svg>',
    resume: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><circle cx="8.5" cy="10.5" r="2.2" fill="#fff"/><path fill="#fff" d="M5.3 16c.4-1.7 1.7-2.8 3.2-2.8s2.8 1.1 3.2 2.8zM13.5 9.5h5V11h-5zM13.5 13h3.5v1.5h-3.5z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3.5h14A2.5 2.5 0 0 1 21.5 6v9a2.5 2.5 0 0 1-2.5 2.5h-7l-4.4 3.6c-.5.4-1.3 0-1.3-.6v-3H5A2.5 2.5 0 0 1 2.5 15V6A2.5 2.5 0 0 1 5 3.5Z"/><path fill="#fff" d="M12 6.8c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3Z"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M10.6 2.5h2.8l.5 2.4c.6.2 1.2.5 1.7.9l2.3-.8 1.4 2.4-1.8 1.6c.1.6.1 1.4 0 2l1.8 1.6-1.4 2.4-2.3-.8c-.5.4-1.1.7-1.7.9l-.5 2.4h-2.8l-.5-2.4c-.6-.2-1.2-.5-1.7-.9l-2.3.8-1.4-2.4 1.8-1.6a6 6 0 0 1 0-2L4.7 7.4l1.4-2.4 2.3.8c.5-.4 1.1-.7 1.7-.9l.5-2.4ZM12 13.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z" transform="translate(0 1)"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h8.5L19 7.5V12l-7.3 7.3-.7 2.2H6A2.5 2.5 0 0 1 3.5 19V5.5A2.5 2.5 0 0 1 6 3Z"/><path fill="#fff" d="M7 9h6v1.5H7zM7 12.5h4V14H7z"/><path d="m19.6 11.9 1.5 1.5a1 1 0 0 1 0 1.4l-6.3 6.3-2.8.7.7-2.8 6.3-6.3a1 1 0 0 1 .6-.8Z" stroke="#fff" stroke-width="1"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 8.5c0-.6.7-.9 1.2-.5l3.6 3 3.5-5.5c.3-.5 1.1-.5 1.4 0l3.5 5.5 3.6-3c.5-.4 1.2-.1 1.2.5L19.3 18a2 2 0 0 1-2 1.5H6.7a2 2 0 0 1-2-1.5L3 8.5Z"/><path fill="#fff" d="M5.4 15.5h13.2v1.4H5.4z" opacity=".9"/><circle cx="12" cy="12.2" r="1.4" fill="#fff"/></svg>'
  };
  var svg = function (k) {
    if (SIAN === 3) return MONO[k];
    /* 12-17 시안02 전용 새 아이콘 (계약서 · 자기소개서 · AI 인사말 · 업무 도구 · 프리미엄) — 워크툴 · 엑셀 · PPT · 문서서식과 크기 · 그라데이션 맞춤 */
    /* 12-18 시안01 도 예스폼 기존 SVG 아이콘 (예전 시안02 와 같은 묶음: 워크툴 · 엑셀 · PPT · 문서서식 · 에디터 = brand / 계약서 ~ 프리미엄 = brand2) */
    var dir = ((SIAN === 1 || SIAN === 2) && /^(contract|resume|greeting|tool|crown)$/.test(BRAND[k])) ? 'images/brand2/' : 'images/brand/';
    return (SIAN === 1 || SIAN === 2) && BRAND[k] ? '<img class="b-' + BRAND[k] + '" src="' + dir + BRAND[k] + '.svg" alt="">' : ICON[k];
  };

  /* 1단계 · 2단계 (2단계 이름은 지금 예스폼 사이트 메뉴 · 워크툴은 12-15 시안) */
  var MENU = [
    { k: 'work', n: '워크툴', c: ['#EAF3FC', '#0472E3'], d2: ['인사/총무', '회계/재무', '영업/사업기획', '생산/현장', '개인/생활'] },
    /* 12-18 새 기획안 (I안 · 카테고리 확정안) 적용: 엑셀 · 파워포인트 · 문서서식 · 계약서 · 자기소개서 · 업무 도구 · 프리미엄 전용관 (워크툴 · AI 인사말 · 에디터는 그대로) */
    { k: 'excel', n: '엑셀', c: ['#E6F6EC', '#1E8E4A'], d2: ['엑셀 프로그램', '엑셀템플릿', '차트/대시보드'] },
    { k: 'ppt', n: '파워포인트', c: ['#FDEEE8', '#D9541E'], grp: [{ n: '파워포인트', d2: ['파워포인트 템플릿', '인포그래픽'] }, { n: '사업계획서', d2: ['사업계획서 샘플', '목차별 슬라이드', '무료 사업 계획서'] }] },
    { k: 'doc', n: '문서서식', c: ['#EAF0FC', '#3D63C9'], grp: [{ n: '국문 서식', d2: ['회사서식', '법률서식', '생활서식', '교육행정 서식'] }, { n: '영문 서식', d2: ['회사서식', '법률서식', '생활서식', '취업문서'] }] },
    { k: 'contract', n: '계약서', c: ['#E5F6F2', '#14866D'], d2: ['계약서 양식', '계약서 작성가이드', '변호사 계약서'] },
    { k: 'resume', n: '자기소개서', c: ['#FCEBF0', '#C2255C'], d2: ['자소서 예시', '경력기술서', '이력서'] },
    { k: 'mic', n: 'AI 인사말', c: ['#FFF3E0', '#D97706'], d2: ['AI 인사말', 'AI 스피치', '상황별 스피치', '메일 인사말', '카드 만들기', '이미지 카드'], ai: true },   /* 12-18 ai: 시안01 만 새 기획안 배치 (시안02 · 03 은 d2 그대로) */
    { k: 'tool', n: '업무 도구', c: ['#EEF0FF', '#4F46E5'], svc: true },
    { k: 'edit', n: '에디터', c: ['#EAF3FC', '#0472E3'], d2: ['에디터 홈', 'AI 서식 만들기', '내 문서'], ed: true },   /* 12-18 ed: 시안01 만 새 기획안 배치 (시안02 · 03 은 d2 그대로) */
    { k: 'crown', n: '프리미엄 전용관', c: ['#FFF7DB', '#B7791F'], d2: ['부서별 서식', '신설법인 주소록', '프리미엄 UPDATE'], prem: true }
  ];
  var ARR = '<svg viewBox="0 0 16 16"><use href="#i-arr"/></svg>';
  /* 12-16 시안03 소제목 꺾쇠 — 선 두께 1.2 (화면 px 기준) · 색은 회색으로 낮춤 */
  var ARR_GO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var d1 = document.getElementById('d1'), d2 = document.getElementById('d2');
  var mega = document.getElementById('mega'), burger = document.getElementById('burger'), dim = document.getElementById('dim');

  function drawD1() {
    d1.innerHTML = MENU.map(function (m, i) {
      return '<li><button type="button" role="tab" data-i="' + i + '"><span class="ic">' + svg(m.k) + '</span><span class="t" data-t="' + m.n + '">' + m.n + '</span><span class="arr">' + ARR + '</span></button></li>';
    }).join('');
  }
  var FAM = { '씽크존': { f: 'thinkzon', d: '국내 최대규모 지식거래 사이트' }, '참잘했어요': { f: 'chamjal', d: 'No.1 고품질 프린트 학습지' }, '페이존': { f: 'payzon', d: '급여관리 자동화 사이트' }, '기프트': { f: 'gift', d: '합리적인 가격의 고품질 판촉물' }, '예스폼싸인': { f: 'sign', d: '종이 없이 간편한 전자계약' } };
  var famOrig = {};
  function drawFam() {
    [].forEach.call(document.querySelectorAll('.fam i[data-brand]'), function (el) {
      var b = el.dataset.brand; if (!(b in famOrig)) famOrig[b] = el.innerHTML;
      el.classList.toggle('brand', SIAN === 2);
      el.innerHTML = SIAN === 2 ? '<img src="images/brand/' + b + '.svg" alt="">' : famOrig[b];
    });
    /* 12-17 시안01 · 03: 예스폼 홈페이지 Family Site 로고 (둥근 네모 30) · 순서 · 한 줄 설명(툴팁) 그대로 */
    [].forEach.call(document.querySelectorAll('.fam'), function (a) {
      var f = FAM[a.dataset.name], i = a.querySelector('i'); if (!f || !i) return;
      if (!('orig' in a.dataset)) { a.dataset.orig = i.innerHTML; }
      var yf = SIAN !== 2;
      i.classList.toggle('yf', yf);
      if (yf) i.innerHTML = '<img src="images/fam/' + f.f + '.svg" alt="">';
      else if (!i.dataset.brand) i.innerHTML = a.dataset.orig;
      a.title = yf ? f.d : '';
    });
  }
  var cur = 0;
  function setSian(n) {
    SIAN = n; document.documentElement.setAttribute('data-sian', n); try { localStorage.setItem('yfGnbSian', n); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.sian button[data-s]'), function (b) { b.classList.toggle('is-on', +b.dataset.s === n); });
    drawD1(); drawFam(); if (!mega.hidden) show(cur);
  }
  document.querySelector('.sian').addEventListener('click', function (e) { var b = e.target.closest('button[data-s]'); if (b) setSian(+b.dataset.s); });
  /* 12-15 시안03 아이콘 색 — 회색형 / 파랑형 */
  var TONE = 'none'; try { TONE = localStorage.getItem('yfGnbTone') || 'none'; } catch (e) {}
  if (TONE !== 'gray') TONE = 'none';   /* 12-17 파랑형 삭제 · 기본 = 아이콘 삭제형 (예전에 파랑형을 고른 사람도 삭제형으로) */
  function setTone(t) { TONE = t; document.documentElement.setAttribute('data-tone', t); try { localStorage.setItem('yfGnbTone', t); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.sian__tone button'), function (b) { b.classList.toggle('is-on', b.dataset.tone === t); }); }
  document.querySelector('.sian__tone').addEventListener('click', function (e) { var b = e.target.closest('button[data-tone]'); if (b) setTone(b.dataset.tone); });
  setTone(TONE);

  /* 12-15 많이 찾는 ○○ — 개인화 모달(모달_개인화_261211)의 추천 서식 썸네일 · 이름 그대로 (메뉴마다 4개 · 맞는 서식이 없는 메뉴는 가까운 서식으로 채운 예시) */
  var F = {
    pay: ['72978336', '2027 급여관리 엑셀 프로그램(최신 세법 및 4대보험 요율 반영)'],
    leave: ['70147717', '[2027년] 연차/휴가관리 엑셀 프로그램(통합형/유연근무, 시간·분 단위 연차 자동계산, 연차계산기, 촉진제도)'],
    leave2: ['70147567', '[2027년] 연차/휴가관리 엑셀 프로그램(회계연도, 비례연차·특별휴가 자동계산)'],
    evalt: ['73309004', '2027년 인사평가 관리 템플릿(종합 등급 자동산출·인사평가표 자동작성)'],
    book: ['69895437', '만년형 가계부 관리대장 엑셀템플릿(월별 고정 수입/지출, 현금/통장·카드 내역 관리)'],
    stmt: ['71104451', '거래명세표'],
    quote: ['73741411', '2027 견적서 관리(품목 선택으로 단가·세액 입력 완료)'],
    kpi: ['71051619', '부서별 KPI 달성 현황 분석서'],
    ad: ['65490224', '목표대비 광고성과 분석표(ROAS·ROI·구매전환율)'],
    goal: ['69916221', '연간 목표 달성 현황표(일일·주간 목표 진행률)'],
    okr: ['69915990', 'OKR 목표관리 템플릿(간단형)'],
    safe: ['70516737', '안전점검 체크 대시보드(동절기 건설현장)'],
    haccp: ['72245145', '2027 식품위생·HACCP 필수엑셀 번들팩 29종 모음']
  };
  var POP = {
    work: ['quote', 'goal', 'okr', 'safe'], excel: ['pay', 'leave', 'evalt', 'book'], ppt: ['kpi', 'ad', 'goal', 'okr'],
    doc: ['stmt', 'quote', 'kpi', 'safe'], contract: ['stmt', 'quote', 'pay', 'evalt'], resume: ['evalt', 'kpi', 'okr', 'goal'],
    mic: ['goal', 'okr', 'kpi', 'evalt'], tool: ['quote', 'stmt', 'book', 'haccp'], edit: ['stmt', 'quote', 'kpi', 'ad'],
    crown: ['haccp', 'leave2', 'pay', 'evalt']
  };
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function thCard(key) {
    var f = F[key];
    return '<a class="th" href="#" title="' + esc(f[1]) + '"><span class="th__img"><img src="images/pop/' + f[0] + '.jpg" alt=""></span><span class="th__name">' + esc(f[1]) + '</span></a>';
  }
  /* 12-18 시안01 2단계 상자 한 줄 설명 — 워크툴은 요청 이미지 그대로 · 나머지는 임시 문구 */
  var SUB = {
    '인사/총무': '근태 · 연차 · 인사 관리', '회계/재무': '견적 · 지출 · 장부', '영업/사업기획': '목표 · 성과 · 거래 관리', '생산/현장': '재고 · 안전 · 작업일지', '개인/생활': '가계부 · 일정 · 여행',
    '엑셀 프로그램': '급여 · 연차 · 재고 자동화', '엑셀템플릿': '관리대장 · 일정표 · 보고서', '차트/대시보드': '매출 · 성과 · 현황 한눈에',
    '사업계획서 샘플': '업종별 사업계획서 예시', '목차별 슬라이드': '목차 항목별 슬라이드', '무료 사업 계획서': '무료로 받는 사업계획서',
    '영문 서식|회사서식': '영문 계약 · 인보이스 · 보고서', '영문 서식|법률서식': '영문 위임장 · 확인서 · 동의서', '영문 서식|생활서식': '영문 증명서 · 초청장 · 편지', '영문 서식|취업문서': '영문 이력서 · 커버레터',
    '파워포인트 템플릿': '보고 · 제안 · 발표 디자인', '인포그래픽': '차트 · 다이어그램 · 아이콘',
    '회사서식': '인사 · 총무 · 회계 서식', '법률서식': '내용증명 · 소장 · 위임장', '생활서식': '가정 · 학교 · 생활 서류', '교육행정 서식': '학교 · 학원 · 공문',
    '계약서 양식': '근로 · 임대차 · 용역', '계약서 작성가이드': '항목별 작성 방법', '변호사 계약서': '변호사 검토 양식',
    '자소서 예시': '직무 · 업종별 예시', '경력기술서': '경력 · 성과 정리', '이력서': '기본 · 직무별 양식',
    'AI 인사말': '상황별 인사말 만들기', 'AI 스피치': '행사 · 회의 스피치', '상황별 스피치': '축사 · 송별사 · 신년사', '메일 인사말': '업무 메일 첫인사', '카드 만들기': '명절 · 축하 · 감사 카드', '이미지 카드': '이미지 인사 카드',
    '에디터 홈': '문서 작성 시작하기', 'AI 서식 만들기': 'AI 로 새 서식 만들기', '내 문서': '작성한 문서 모아보기',
    '부서별 서식': '부서 · 업무별 모음', '신설법인 주소록': '새로 생긴 법인 정보', '프리미엄 UPDATE': '새로 올라온 서식'
  };
  /* 12-18 업무 도구 (기획안): 위 강조 2 + 아래 3 + 블로그 최신 글 4 */
  var SVC = {
    top: [{ n: '온라인 도장', d: '프리미엄 맞춤 제작 도장으로 계약까지 한 번에' }, { n: '블로그', d: 'AI 트렌드부터 비즈니스 인사이트까지 예스폼 블로그에서 확인하세요.' }],
    sub: [{ n: 'AI 인사말', d: '어렵고 막막했던 인사말, 간편하게 생성!' }, { n: '맞춤 서식 큐레이션', d: '상황 · 시즌에 따른 나의 맞춤 서식' }, { n: '종합 상담실', d: '궁금한 점, 전문가에게 바로 물어보세요' }],
    /* 12-18 블로그 썸네일 (받은 이미지 4장 · 1200 × 630 → 640 × 336 으로 줄여 씀) · 제목은 썸네일 글자에서 따온 임시 제목 */
    blog: [{ img: 'thumb_297', t: '주 20시간 근무자 연차는 며칠? 2027 연차 산정법' }, { img: 'thumb_311', t: '2027년 종합소득세 어떻게 달라질까?' },
      { img: 'thumb_308', t: '2027년 계약서 작성 방법, 법령별 필수 기재사항 및 작성 예시' }, { img: 'thumb_306', t: '링크 하나로 실시간 협업, PPT 파일 공유는 간편하게' }]
  };
  /* 12-18 프리미엄 전용관 (기획안): 새로 업데이트된 프리미엄 서식 — 제목은 기획안 그대로 · 썸네일은 임시 (문서 썸네일로 채움) */
  var PREM = { week: '12월 2주차', cnt: 14, items: [
    ['thumb/thumb-nda.jpg', '일용직 및 일당제 근로계약서'], ['thumb/thumb-nda2.jpg', '연봉계약직 고용계약서'],
    ['thumb/thumb-proxy.jpg', '아르바이트 근로계약서(계약조항)'], ['thumb/thumb-notice.jpg', '아르바이트 근로계약서(요일별 휴게시간)'],
    ['pop/71051619.jpg', '2027 신년도 사업계획서 PPT 템플릿 : 경영 전략 및 사업 추진 계획'], ['pop/69916221.jpg', '2027 연간 영업목표 및 매출관리 계획서 PPT 템플릿']
  ] };
  function thRaw(x) { return '<a class="th" href="#" title="' + esc(x[1]) + '"><span class="th__img"><img src="images/' + x[0] + '" alt=""></span><span class="th__name">' + esc(x[1]) + '</span></a>'; }
  /* 12-18 AI 인사말 (기획안 · 시안01 만): 큰 카드 "AI 인사 만들기" + 하위 3개 — 많이 찾는 · 배너 없음 */
  var AIM = { hero: { l: 'AI 인사말', t: 'AI 인사 만들기', d: '어렵고 막막했던 인사말, 상황 · 대상만 선택하면 간편하게 생성!', b: '인사말 만들기' },
    sub: [{ ic: 'mic', n: 'AI 스피치', d: '청중을 사로잡는 완벽한 스피치 생성' }, { ic: 'card', n: '카드 만들기', d: '맞춤 카드로 마음을 전하세요.' }, { ic: 'img', n: '이미지 카드', d: '골라서 바로 보내는 완성 카드' }] };
  /* 12-18 에디터 (기획안 · 시안01 만): 템플릿 · 프롬프트 큰 카드 2 + 추천 프롬프트 3 (분야 태그 · 업종 · 제목 · 프롬프트 문장) */
  var EDT = { top: [{ n: '템플릿', d: '예스폼 서식을 나만의 문서로 완성하세요' }, { n: '프롬프트', d: '예스폼이 엄선한 프롬프트로 만드는 AI 초안' }],
    pr: [{ g: 'AI·IT', i: '유통·무역·소매', t: '개인정보 처리시스템 접속기록 점검표', d: '개인정보보호법 기준을 반영해서 이커머스 셀러의 개인정보 처리시스템 접속기록 점검표를 만들어 주세요.' },
      { g: 'AI·IT', i: '유통·무역·소매', t: '시스템 장애 보고서', d: '쇼핑몰 서버 다운 시 원인과 대책을 보고할 시스템 장애 보고서 만들어 주세요.' },
      { g: 'AI·IT', i: '유통·무역·소매', t: '도메인·호스팅 관리대장', d: '웹 자산 관리 기준을 반영해서 온라인 쇼핑몰의 도메인·호스팅 관리대장을 제작해 주세요.' }] };
  var BN_ALT = '계약서 수정부터 전자계약까지 한 번에 — 예스폼 에디터';
  function popBlock(m, bn) { return '<p class="mega__sub">많이 찾는 ' + m.n + '</p><div class="mega__thumbs">' + (POP[m.k] || POP.doc).map(thCard).join('') + '<a class="bn bn--img" href="#"><img src="images/' + bn + '" alt="' + BN_ALT + '"></a></div>'; }
  function premHead(cls) { return '<div class="' + cls + 'subrow"><p class="' + cls + 'sub">새로 업데이트된 프리미엄 서식<small>' + PREM.week + ' · <b>' + PREM.cnt + '</b>건</small></p><a class="' + cls + 'more" href="#">전체보기' + ARR + '</a></div>'; }
  function blogHead(cls) { return '<div class="' + cls + 'subrow"><p class="' + cls + 'sub">블로그 최신 글</p><a class="' + cls + 'more" href="#">더보기' + ARR + '</a></div>'; }
  function blogList(cls) { return '<div class="blog' + (cls ? ' ' + cls : '') + '">' + SVC.blog.map(function (x) { return '<a class="bl" href="#"><span class="bl__img"><img src="images/blog/' + x.img + '.jpg" alt=""></span><span class="bl__t">' + esc(x.t) + '</span></a>'; }).join('') + '</div>'; }
  /* 12-18 시안01 AI 인사말 하위 카드 선 아이콘 (24 · 선 1.6 · 파랑) */
  var IC2 = {"mic": "<rect x=\"9\" y=\"3.5\" width=\"6\" height=\"10.5\" rx=\"3\"/><path d=\"M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3M9 20.5h6\"/>", "card": "<rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2\"/><path d=\"M12 15.5s-3.2-1.9-3.2-4a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2.1-3.2 4-3.2 4z\"/>", "img": "<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"m20.5 16-4.5-4.5L7 19.5\"/>"};
  function rowTx(x) { return '<a class="rw rw--tx" href="#"><span class="tx"><b>' + x.n + '</b><span>' + x.d + '</span></span></a>'; }   // 12-18 시안02 오른쪽 리스트 줄 = 아이콘 없이 이름 + 설명
  function svcCardX(x, c) { return '<a class="' + c + '" href="#"><span class="ic2" aria-hidden="true"><svg viewBox="0 0 24 24">' + IC2[x.ic] + '</svg></span><span class="tx"><b>' + x.n + '</b><span>' + x.d + '</span></span></a>'; }   // 12-18 카드 안 꺾쇠 삭제
  function svcCard(x, c) { if (x.ic && IC2[x.ic]) return svcCardX(x, c); return '<a class="' + c + '" href="#"><b>' + x.n + '</b><span>' + x.d + '</span></a>'; }
  var DESC = { work: '설치 없이 웹에서 바로 쓰는 업무 도구', excel: '자동 계산 · 관리 프로그램과 템플릿', ppt: '발표 · 보고에 바로 쓰는 디자인 템플릿', doc: '회사 · 법률 · 생활에 필요한 기본 서식', contract: '분야별 계약서 양식과 작성 가이드', resume: '자소서 · 이력서 · 경력기술서 예시', mic: '상황에 맞는 인사말을 AI로 바로', tool: '도장 · 상담 · 맞춤 서식까지 업무 지원', edit: '예스폼 에디터로 서식을 바로 작성', crown: '프리미엄 회원만 쓰는 전용 서식' };
  function show(i) {
    cur = i; var m = MENU[i];
    d2.classList.remove('d2--fill');   // 12-18 시안02 서비스 메뉴 꽉 채움 표시
    [].forEach.call(d1.querySelectorAll('button'), function (b) {
      var on = +b.dataset.i === i; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on);
    });
    if (SIAN === 3) {   // 12-15 시안03 — 새 배치 (12-18: 2그룹 · 업무 도구 · 프리미엄 추가)
      var groups = m.grp || (m.svc ? [] : [{ n: m.n, d2: m.d2 }]);
      var left = m.svc
        ? '<div><p class="m3__sub">' + m.n + '</p><nav class="m3__list" aria-label="' + m.n + '">' + SVC.sub.map(function (x) { return '<a href="#">' + x.n + ARR + '</a>'; }).join('') + '</nav></div>'   /* 12-18 요청: 2단계 목록을 다른 메뉴와 똑같이 (이름만 · 같은 글자 · 색) — 흐린 설명 줄 없앰 */
        : groups.map(function (g) { return '<div><a class="m3__sub m3__go" href="#" aria-label="' + g.n + ' 전체보기">' + g.n + ARR_GO + '</a><nav class="m3__list" aria-label="' + g.n + ' 2단계">' + g.d2.map(function (t) { return '<a href="#">' + t + ARR + '</a>'; }).join('') + '</nav></div>'; }).join('');
      var right = m.svc ? '<div class="m3__hl">' + SVC.top.map(function (x, k) { var t = ['stamp', 'blog'][k]; return '<a class="m3c m3c--' + t + '" href="#"><span class="m3c__ic"><img src="images/brand2/' + t + '.svg" alt=""></span><span class="m3c__tx"><b>' + x.n + '</b><span>' + x.d + '</span></span></a>'; }).join('') + '</div>' + blogHead('m3__') + blogList('blog--m3')   /* 12-18 시안03 업무 도구 카드 2개 = 시안02 카드처럼 (카드마다 다른 그라데이션 · 흰 칸 안 채운 아이콘) */
        : m.prem ? premHead('m3__') + '<div class="m3__cards m3__cards--prem">' + PREM.items.map(thRaw).join('') + '</div>'
        : '<p class="m3__sub">많이 찾는 ' + m.n + '<small>이번 주 기준</small></p><div class="m3__cards">' + (POP[m.k] || POP.doc).map(thCard).join('') +
          '<a class="m3__bn m3__bn--side" href="#"><img src="images/banner-menu.jpg" alt="' + BN_ALT + '"></a></div>';   /* 12-17 배너를 많이 찾는 카드 옆으로 */
      d2.innerHTML = '<div class="m3' + (m.grp ? ' m3--grp' : '') + (m.svc ? ' m3--svc' : '') + '">' +   // 12-16 머리 줄(제목 + 전체보기 + 구분선) 삭제 — 왼쪽 1단계에 이미 선택돼 보이고 '카테고리' 소제목 자리가 전체보기 링크가 됨
        '<div class="m3__body"><div class="m3__left">' + left + '</div><div>' + right + '</div></div></div>';
      return;
    }
    if (SIAN === 2) {   // 12-18 시안02 — 머리 줄 없이 2단계 상자부터 (1단계는 메뉴 줄 자리의 가로 탭)
      var NEW2 = { '엑셀템플릿': 1 };   // 12-18 요청: 새 메뉴 표시 (NEW)
      var box2 = function (t) { return '<a href="#">' + t + (NEW2[t] ? '<em class="nb">NEW</em>' : '') + '</a>'; };
      var more2 = function (t, link) { return '<div class="mega__subrow"><p class="mega__sub">' + t + '</p><a class="mega__more" href="#">' + link + ARR + '</a></div>'; };
      /* 12-18 시안02 AI 인사말 · 업무 도구 · 에디터 정리 — 세 메뉴 같은 틀: 왼쪽 2칸 대표 카드 · 오른쪽 3칸 목록 (5칸 격자 · 메뉴판 높이 꽉 채움) */
      var head2 = function (t) { return '<div class="s2x__h"><p>' + t + '</p><a href="#">더보기' + ARR + '</a></div>'; };
      var fc = function (cls, x, art) { return '<a class="fc ' + cls + '" href="#"><span class="fc__tx"><b>' + x.n + '</b><span>' + x.d + '</span></span><span class="fc__art" aria-hidden="true">' + art + '</span></a>'; };
      if (m.ai) { var h2 = AIM.hero;   /* 12-18 요청: 메뉴판 높이까지 늘리지 않고 내용만큼 (짧게) */
        d2.innerHTML = '<div class="s2x s2x--ai"><div class="s2x__l"><a class="fc fc--ai" href="#"><span class="fc__ic"><img src="images/brand2/greeting.svg" alt=""></span><span class="fc__tx"><small>' + h2.l + '</small><b>' + h2.t + '</b><span>' + h2.d + '</span></span></a></div>' +   /* 12-18 요청: 큰 카드 버튼 삭제 */
          '<div class="s2x__r"><div class="s2x__rows s2x__rows--3">' + AIM.sub.map(rowTx).join('') + '</div></div></div>'; return; }
      /* 12-18 요청: 시안02 업무 도구 · 에디터 레이아웃 변경 — 다른 시안02 메뉴와 같은 짜임 (위 = 회색 상자 줄 · 48 아래 = 소제목 + 더보기 · 카드 줄) */
      var boxD = function (x) { return '<a href="#"><b>' + x.n + '</b><span>' + x.d + '</span></a>'; };
      var more2 = function (t) { return '<div class="mega__subrow"><p class="mega__sub">' + t + '</p><a class="mega__more" href="#">더보기' + ARR + '</a></div>'; };
      if (m.svc) {   // 12-18 위: 온라인 도장 · 블로그 상자 2개 + 오른쪽에 AI 인사말 · 맞춤 서식 큐레이션 · 종합 상담실 글자 목록 (위아래로) / 아래: 블로그 최신 글 4개
        d2.innerHTML = '<div class="s2t"><div class="s2t__box">' + SVC.top.map(function (x, k) { return '<a class="fc fc--ai s2c--' + ['stamp', 'blog'][k] + '" href="#"><span class="fc__ic"><img src="images/brand2/' + ['stamp', 'blog'][k] + '.svg" alt=""></span><span class="fc__tx"><b>' + x.n + '</b><span>' + x.d + '</span></span></a>'; }).join('') + '</div>' +   /* 12-18 카드 2개 = AI 인사말 큰 카드처럼 (그라데이션 바탕 · 채운 아이콘) */
          '<div class="s2t__rows">' + SVC.sub.map(rowTx).join('') + '</div></div>' + more2('블로그 최신 글') +   /* 12-18 오른쪽 리스트 = AI 인사말 오른쪽 줄 모양 (아이콘 없음) */
          '<div class="s2b">' + SVC.blog.map(function (x) { return '<a href="#"><span class="s2b__img"><img src="images/blog/' + x.img + '.jpg" alt=""></span><span class="s2b__t">' + esc(x.t) + '</span></a>'; }).join('') + '</div>';
        return; }
      if (m.ed) {   // 12-18 안 A-1 (선택): 템플릿 · 프롬프트 이미지 카드 반반 → 추천 프롬프트 카드 3개 (흰 바탕)
        d2.innerHTML = '<div class="oa__2 oa__2--ed">' +
            fc('fc--tpl', EDT.top[0], '<img src="images/pop/72978336.jpg" alt=""><img src="images/pop/69916221.jpg" alt=""><img src="images/pop/73741411.jpg" alt="">') +
            fc('fc--prm', EDT.top[1], '<span class="vx__in"><em>AI 초안</em><span>우리 회사 근로계약서 초안을 만들어 주세요</span><i><svg viewBox="0 0 16 16"><path d="M8 12.5v-9M4 7.5 8 3.5l4 4"/></svg></i></span>') +
          '</div>' + more2('추천 프롬프트') +
          '<div class="s2p s2p--3">' + EDT.pr.map(function (x) { return '<a href="#"><span class="s2p__tag"><em>' + x.g + '</em>' + x.i + '</span><b>' + esc(x.t) + '</b><span class="s2p__d">' + esc(x.d) + '</span></a>'; }).join('') + '</div>';
        return; }
      if (m.svc) { d2.innerHTML = '<div class="svc">' + SVC.top.map(function (x) { return svcCard(x, 'svc__hl'); }).join('') + SVC.sub.map(function (x) { return svcCard(x, 'svc__it'); }).join('') + '</div>' + blogHead('mega__') + blogList(''); return; }
      d2.innerHTML = (m.grp   // 12-18 2그룹은 위아래로 (그룹마다 이름 줄 → 상자 5칸 줄) · 12-18 요청: 그룹 제목 옆 [전체보기 >] 삭제 → 시안01처럼 제목 자체가 전체보기 링크 + 제목 옆 꺾쇠
          ? '<div class="mega__grps">' + m.grp.map(function (g) { return '<div class="mega__grp"><p class="mega__grp-h"><a class="mega__go" href="#" aria-label="' + g.n + ' 전체보기">' + g.n + ARR_GO + '</a></p><div class="mega__cats">' + g.d2.map(box2).join('') + '</div></div>'; }).join('') + '</div>'
          : '<div class="mega__cats">' + m.d2.map(box2).join('') + '</div>') +
        (m.prem ? premHead('mega__') + '<div class="mega__thumbs mega__thumbs--prem">' + PREM.items.slice(0, 5).map(thRaw).join('') + '</div>' : popBlock(m, 'banner-menu.jpg'));
      return;
    }
    if (SIAN === 1) {   // 12-18 시안01 — 2단계 상자 = 이름 + 한 줄 설명 · 12-18 "전체보기" 글자 삭제 → 제목 자체가 링크 + 제목 옆 꺾쇠 (그룹 제목 · 새로 업데이트 · 블로그 더보기도 같게)
      var box1 = function (g) { return function (t) { return '<a href="#"><span>' + t + '</span><small>' + (SUB[(g || '') + '|' + t] || SUB[t] || '') + '</small></a>'; }; };
      var go1 = function (cls, t, label, extra) { return '<a class="' + cls + 'mega__go" href="#" aria-label="' + label + '">' + t + ARR_GO + (extra || '') + '</a>'; };
      /* 업무 도구는 전체보기 없음 (기획안) → 꺾쇠 없는 제목 · 2그룹은 제목 줄 자리에 그룹 제목 2개 (카테고리 이름은 왼쪽 1단계에 이미 보여서 생략 — 메뉴판 높이 그대로) */
      var head1 = m.grp ? '' : '<div class="mega__head">' + (m.svc ? '<p class="mega__ttl">' + m.n + '</p>' : go1('mega__ttl ', m.n, m.n + ' 전체보기')) + '</div>';
      if (m.svc) {   // 12-18 업무 도구 (제안 A 반영) — 큰 카드 2 = 실제 이미지 (예스폼인 도장 · 블로그 썸네일 2장) · 아래 3개 = 테두리 하나 안 3칸 (세로선) · 블로그 최신 글
        d2.innerHTML = head1 +
          '<div class="vx">' +
            '<a class="vx__c vx__c--stamp" href="#"><span class="vx__tx"><b>' + SVC.top[0].n + '</b><span>' + SVC.top[0].d + '</span></span><span class="vx__art" aria-hidden="true"><img src="images/ic-stamp.png" alt=""></span></a>' +
            '<a class="vx__c vx__c--blog" href="#"><span class="vx__tx"><b>' + SVC.top[1].n + '</b><span>' + SVC.top[1].d + '</span></span><span class="vx__art" aria-hidden="true"><img src="images/blog/thumb_311.jpg" alt=""><img src="images/blog/thumb_297.jpg" alt=""></span></a>' +
          '</div>' +
          '<div class="vl">' + SVC.sub.map(function (x) { return '<a href="#"><b>' + x.n + '</b><span>' + x.d + '</span></a>'; }).join('') + '</div>' +
          '<div class="mega__subrow">' + go1('mega__sub ', '블로그 최신 글', '블로그 최신 글 더보기') + '</div>' + blogList('');
        return; }
      if (m.ed) {   // 12-18 에디터 (제안 A 반영) — 템플릿 = 실제 서식 썸네일 3장 부채꼴 · 프롬프트 = AI 입력창 모양 그림 (예시 문장) · 추천 프롬프트 = 제목 → 문장 3줄 → 태그
        d2.innerHTML = '<div class="mega__head"><p class="mega__ttl">' + m.n + '</p></div>' +
          '<div class="vx vx--ed">' +
            '<a class="vx__c vx__c--tpl" href="#"><span class="vx__tx"><b>' + EDT.top[0].n + '</b><span>' + EDT.top[0].d + '</span></span><span class="vx__art" aria-hidden="true"><img src="images/pop/72978336.jpg" alt=""><img src="images/pop/69916221.jpg" alt=""><img src="images/pop/73741411.jpg" alt=""></span></a>' +
            '<a class="vx__c vx__c--prm" href="#"><span class="vx__tx"><b>' + EDT.top[1].n + '</b><span>' + EDT.top[1].d + '</span></span><span class="vx__art" aria-hidden="true"><span class="vx__in"><em>AI 초안</em><span>우리 회사 근로계약서 초안을 만들어 주세요</span><i><svg viewBox="0 0 16 16"><path d="M8 12.5v-9M4 7.5 8 3.5l4 4"/></svg></i></span></span></a>' +
          '</div>' +
          '<div class="mega__subrow">' + go1('mega__sub ', '추천 프롬프트', '추천 프롬프트 더보기') + '</div>' +
          '<div class="pq">' + EDT.pr.map(function (x) { return '<a class="pq__it" href="#"><b>' + esc(x.t) + '</b><span class="pq__d">' + esc(x.d) + '</span><span class="pq__tag"><em>' + x.g + '</em>' + x.i + '</span></a>'; }).join('') + '</div>';
        return; }
      if (m.ai) { var h = AIM.hero;   // 12-18 AI 인사말 — 기획안 배치 (큰 카드 = AI 인사말로 이동 · 하위 3개 = 각 페이지)
        d2.innerHTML = head1 + '<a class="ai-hero" href="#"><span class="ai-hero__ic" aria-hidden="true"><img src="images/brand2/greeting.svg" alt=""></span><span class="ai-hero__tx"><small>' + h.l + '</small><b>' + h.t + '</b><span>' + h.d + '</span></span><span class="ai-hero__cta">' + h.b + '</span></a>' +
          '<div class="svc svc--ai">' + AIM.sub.map(function (x) { return svcCard(x, 'svc__it'); }).join('') + '</div>'; return; }
      d2.innerHTML = head1 + (m.grp
          ? '<div class="mega__grps">' + m.grp.map(function (g) { return '<div class="mega__grp"><p class="mega__grp-h">' + go1('', g.n, g.n + ' 전체보기') + '</p><div class="mega__cats">' + g.d2.map(box1(g.n)).join('') + '</div></div>'; }).join('') + '</div>'
          : '<div class="mega__cats">' + m.d2.map(box1()).join('') + '</div>') +
        (m.prem ? '<div class="mega__subrow">' + go1('mega__sub ', '새로 업데이트된 프리미엄 서식', '새로 업데이트된 프리미엄 서식 전체보기') + '<small class="mega__meta">' + PREM.week + ' · <b>' + PREM.cnt + '</b>건</small></div>' +
          '<div class="mega__thumbs mega__thumbs--prem">' + PREM.items.slice(0, 4).map(thRaw).join('') + '</div>' : popBlock(m, 'banner-menu-v.jpg'));
      return;
    }
    d2.innerHTML =
      '<div class="mega__head"><span class="ic">' + svg(m.k) + '</span>' +
      (SIAN === 2
        ? '<a class="mega__ttl mega__ttl--link" href="#">' + m.n + ARR + '</a>'   // 12-16 시안02: [○○ 전체보기] 버튼 삭제 → 제목 자체가 전체보기 링크 (제목 옆 꺾쇠)
        : '<p class="mega__ttl">' + m.n + '</p>' + '<a class="mega__all" href="#">' + m.n + ' 전체보기' + ARR + '</a>') +
      '</div>' +   // 12-16 닫기(X) 삭제 — 메뉴 열고 닫기는 햄버거 버튼으로만 (Esc 는 유지)
      '<div class="mega__cats">' + m.d2.map(function (t) { return '<a href="#">' + t + ARR + '</a>'; }).join('') + '</div>' +
      '<p class="mega__sub">많이 찾는 ' + m.n + '</p>' +
      '<div class="mega__thumbs">' +
        (POP[m.k] || POP.doc).map(thCard).join('') +
        '<a class="bn bn--img" href="#"><img src="images/' + (SIAN === 1 ? 'banner-menu-v.jpg' : 'banner-menu.jpg') + '" alt="계약서 수정부터 전자계약까지 한 번에 — 예스폼 에디터"></a>'   /* 12-17 배너 영역 임시 이미지 */ +
      '</div>';
  }

  setSian(SIAN);

  function open() { mega.hidden = false; dim.hidden = false; burger.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('gnb-open'); show(0); }
  function close() { mega.hidden = true; dim.hidden = true; burger.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('gnb-open'); }   /* 12-18 gnb-open: 시안02 는 열린 동안 메뉴 줄 자리에 1단계 탭 */

  /* 12-18 헤더 B안 동작 — ☰ 카테고리에 마우스를 올리면 0.12초 뒤 펼침 · 누르면 열기/닫기 · 헤더(메뉴판 포함) 밖으로 나가면 0.22초 뒤 닫힘 · Esc · 스크롤해도 닫힘 */
  var hd = document.querySelector('.hd'), tOpen, tClose;
  burger.addEventListener('mouseenter', function () { clearTimeout(tClose); tOpen = setTimeout(function () { if (mega.hidden) open(); }, 120); });
  burger.addEventListener('mouseleave', function () { clearTimeout(tOpen); });
  burger.addEventListener('click', function () { clearTimeout(tOpen); if (mega.hidden) open(); else close(); });
  hd.addEventListener('mouseleave', function () { clearTimeout(tOpen); tClose = setTimeout(close, 220); });
  mega.addEventListener('mouseenter', function () { clearTimeout(tClose); });
  hd.addEventListener('mouseenter', function () { clearTimeout(tClose); });
  /* 검색 범위 (전체 ▾) — 메인은 '전체 서식' 하나 */
  var scope = document.querySelector('.hd__scope');
  function closeScope() { var p = document.querySelector('.hd__scpop'); if (p) p.remove(); scope.setAttribute('aria-expanded', 'false'); }
  scope.addEventListener('click', function (e) {
    e.stopPropagation(); if (document.querySelector('.hd__scpop')) { closeScope(); return; }
    var cur = scope.querySelector('.scl').textContent, pop = document.createElement('div');
    pop.className = 'hd__scpop'; pop.setAttribute('role', 'listbox');
    pop.innerHTML = ['전체'].map(function (o) { return '<button type="button" role="option" data-v="' + o + '" aria-selected="' + (o === cur) + '">' + (o === '전체' ? '전체 서식' : o + '에서 검색') + '</button>'; }).join('');
    pop.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); scope.querySelector('.scl').textContent = b.dataset.v; scope.setAttribute('aria-label', '검색 범위: ' + b.dataset.v); closeScope(); });
    scope.closest('form').appendChild(pop); scope.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.hd__scpop')) closeScope(); });
  /* 메인 헤더 검색창: 본문 검색창(캡처 위 약 20% 지점)이 헤더 밑으로 지나가면 보이기
     12-18 B안 스크롤: 4px 넘게 내리면 헤더 그림자 · 140 넘어서 아래로 내리면 위 줄 숨김 · 위로 올리면(또는 맨 위 72 안) 다시 보임 · 스크롤하면 메뉴판 닫힘 */
  var bg = document.querySelector('.page__bg'), lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY, root = document.documentElement;
    hd.classList.toggle('is-shadow', y > 4);
    if (y > 140 && y > lastY + 3) root.classList.add('hd-up');
    else if (y < lastY - 3 || y <= 72) root.classList.remove('hd-up');
    if (Math.abs(y - lastY) > 2) { if (!mega.hidden) close(); closeScope(); }
    lastY = y;
    var line = bg ? bg.getBoundingClientRect().top + bg.offsetHeight * 0.205 : 300;
    root.classList.toggle('is-scrolled', line < hd.getBoundingClientRect().bottom);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
  if (bg) bg.addEventListener('load', onScroll); onScroll();
  d1.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b && !b.classList.contains('is-on')) show(+b.dataset.i); });
  d1.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  mega.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) { close(); burger.focus(); } if (e.target.closest('a[href="#"]')) e.preventDefault(); });
  /* 12-16: 딤드 눌러 닫기 삭제 — 메뉴 열기 · 닫기는 햄버거 버튼으로만 (딤드는 보이기만 함) */
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeScope(); if (!mega.hidden) { close(); burger.focus(); } } });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
})();
