/* 업무 일정 + 추천 서식 (12-09)
   · 왼쪽 12월 일정 목록에서 하나를 누르면 오른쪽 추천 서식 3개가 바뀜
   · 오늘 = 2026-12-09 (시안 기준 고정) · 마감 일정은 D-N 표시 */
(function () {
  var root = document.getElementById('sch');
  if (!root) return;
  var TODAY = new Date(2026, 11, 9);
  var DAY = ['일', '월', '화', '수', '목', '금', '토'];

  /* 추천 서식 — t: doc 문서 · xls 엑셀 프로그램 · gs 구글 시트 · ppt */
  var REC = {
    pay: [
      { t: 'doc', n: '원천징수이행상황신고서' },
      { t: 'xls', n: '[2027년] 급여관리 엑셀 프로그램 (주휴수당 자동 계산)', h: '2027 급여관리\n엑셀 프로그램' },
      { t: 'gs', n: '[2027년] 급여 관리대장 구글 스프레드시트 (4대보험 요율 반영)', h: '급여 관리대장' }
    ],
    hr: [
      { t: 'xls', n: '[2027년] 연차관리 엑셀 프로그램 (미사용 연차수당 계산)', h: '2027 연차관리\n엑셀 프로그램' },
      { t: 'doc', n: '연차휴가 사용촉진 통지서' },
      { t: 'gs', n: '연차수당 정산표 구글 스프레드시트', h: '연차수당 정산표' }
    ],
    tax: [
      { t: 'doc', n: '종합부동산세 분납 신청서' },
      { t: 'gs', n: '세금 신고 일정표 구글 스프레드시트', h: '세금 신고 일정표' },
      { t: 'xls', n: '[2027년] 경비 지출 관리 엑셀 프로그램', h: '2027 경비 지출\n관리 프로그램' }
    ],
    biz: [
      { t: 'ppt', n: '종무식 · 성과 보고 PPT', h: '2026 성과 보고' },
      { t: 'ppt', n: '연말 감사 인사 카드 PPT', h: '감사합니다' },
      { t: 'xls', n: '[2027년] 업무 달력 엑셀 (공휴일 반영)', h: '2027 업무 달력' }
    ]
  };

  var ITEMS = [
    { d: 10, ttl: '원천세 신고 · 납부', rec: 'pay' },
    { d: 10, ttl: '4대보험료 납부', rec: 'pay' },
    { d: 15, ttl: '종합부동산세 납부', rec: 'tax' },
    { w: '셋째 주', ttl: '종무식 · 성과 보고', rec: 'biz' },
    { w: '말', ttl: '미사용 연차수당 정산', rec: 'hr' }
  ];
  var sel = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function thumb(r) {
    if (r.t === 'doc') return '<span class="th th--doc"><b>' + esc(r.n) + '</b><i></i><i></i><span class="th__g">' + new Array(25).join('<i></i>') + '</span><i></i><i class="s"></i></span>';
    if (r.t === 'xls') return '<span class="th th--xls"><em>NEW</em><small>최신 세법 · 4대보험 요율 반영</small><b>' + esc(r.h).replace('\n', '<br>') + '</b><img src="images/fmt-excel.svg" alt=""><span class="th__bars"><i></i><i></i><i></i><i></i><i></i><i></i></span></span>';
    if (r.t === 'gs') return '<span class="th th--gs"><span class="th__gsh"><img src="images/fmt-gsheet.svg" alt="">' + esc(r.h) + '</span><span class="th__g">' + new Array(37).join('<i></i>') + '</span><span class="th__pop">자동 작성</span></span>';
    return '<span class="th th--ppt"><span class="th__slide"><b>' + esc(r.h) + '</b><i></i><i class="s"></i></span><img src="images/fmt-ppt.svg" alt=""></span>';
  }

  function renderList() {
    root.querySelector('.sch__list').innerHTML = ITEMS.map(function (it, i) {
      var when, badge;
      if (it.d) {
        var t = new Date(2026, 11, it.d), n = Math.round((t - TODAY) / 864e5);
        when = '<b>' + it.d + '</b>' + DAY[t.getDay()];
        badge = '<span class="sch__b sch__b--d">D-' + n + '</span>';
      } else {
        when = it.w;
        badge = '<span class="sch__b">권장</span>';
      }
      return '<li><button type="button" class="sch__row" data-i="' + i + '" aria-pressed="' + (i === sel) + '"><span class="sch__when">' + when + '</span><span class="sch__ttl">' + esc(it.ttl) + '</span>' + badge + '</button></li>';
    }).join('');
  }

  function renderRec() {
    var it = ITEMS[sel];
    root.querySelector('.sch__rec').innerHTML =
      '<p class="sch__rh">' + esc(it.ttl) + ' 추천 콘텐츠</p>' +
      '<p class="sch__rs">이 일정에 필요한 콘텐츠를 예스폼이 골라 드립니다</p>' +
      '<ul class="sch__cards">' + REC[it.rec].map(function (r) { return '<li><a href="#">' + thumb(r) + '<span class="sch__rn">' + esc(r.n) + '</span></a></li>'; }).join('') + '</ul>';
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('.sch__row');
    if (b) {
      sel = +b.getAttribute('data-i');
      [].forEach.call(root.querySelectorAll('.sch__row'), function (r) { r.setAttribute('aria-pressed', String(r === b)); });
      renderRec();
    }
    if (e.target.closest('a[href="#"]')) e.preventDefault();
  });

  renderList();
  renderRec();
})();
