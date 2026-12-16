(function () {
  var TYPES = [
    { id: 'used', label: '사용자', desc: '이번 기간에 콘텐츠를 1건 이상 받은 회원' },
    { id: 'legacy', label: '이전 요금 사용자', desc: '예전 금액권(이전 요금)으로 이용 중인 회원' },
    { id: 'unused', label: '미사용자', desc: '이번 기간 콘텐츠 다운로드 0건' }
  ];
  var REASONS = [
    { id: 'missing', label: '원하는 콘텐츠가 없습니다' },
    { id: 'price', label: '가격이 부담됩니다' },
    { id: 'done', label: '멤버십이 더 이상 필요하지 않습니다' },
    { id: 'noform', label: '더 이상 콘텐츠가 필요하지 않을 것 같습니다' },   // 12-16 추가 (4번째)
    { id: 'other', label: '다른 서비스를 이용할 예정입니다' },
    { id: 'etc', label: '기타' }
  ];
  var STEP_NAMES = { '1': '이용 안내', '2': '해지 사유', '3': '최종 확인' };

  var state = { type: 'used', step: '1', reason: null, shop: true, left: 'both', open: true, view: 'all' };   // 12-14 view: all = 4단계 모아보기 · one = 한 장씩

  // 임베드 모드: 정기결제 관리의 [해지하기]가 ?embed&type=used|legacy|unused 로 띄움
  // (원본은 아카이브 뷰어가 넣어 주는 __search 를 썼음 → 단독 파일이라 location.search 로 바꿈)
  var QS = location.search;
  var EMBED = /(^\?|&)embed(&|=|$)/.test(QS);
  var qType = (QS.match(/[?&]type=(\w+)/) || [])[1];
  if (qType) state.type = qType;
  if (EMBED) document.body.classList.add('embed');

  var $ = function (id) { return document.getElementById(id); };
  var ICON_INFO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B7791F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/></svg>';
  var ICON_REFILL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F5FD6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>';
  var ICON_X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B6474" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_DOC = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8A93A3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  var ICON_SIGN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F5FD6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 17c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3 0"/></svg>';
  var ICON_STAMP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F5FD6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="10" r="6"/><path d="M9 10h6M12 7v6"/><path d="M7 20h10"/></svg>';
  var ICON_ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1F5FD6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICON_CHECK = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1F5FD6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ICON_RIGHT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8A93A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function panelFor(reason) {
    var t = state.type;
    if (reason === 'missing') return ['원하는 콘텐츠, 직접 만들어 드립니다', '필요한 엑셀 프로그램이나 워크툴을 알려 주시면 예스폼에서 맞춤으로 제작해 드립니다.', '콘텐츠 요청하고 유지하기'];
    // 12-16 카피 보강: '더 이상 콘텐츠가 필요하지 않을 것 같습니다' · '다른 서비스를 이용할 예정입니다' 도 고른 줄 아래 안내 ([3] 글자 링크 · [4] 토스트 문구)
    if (reason === 'noform') return ['일하는 방식은 바뀌어도, 업무의 기준은 예스폼', 'AI로 초안을 만들고, 엑셀 자동화와 전자계약으로 마무리까지 한 곳에서 끝낼 수 있습니다.', '멤버십 유지하기', '예스폼 AI 둘러보기', '멤버십이 유지됩니다', '예스폼 AI로 이동합니다'];
    if (reason === 'other') return ['작성부터 전자계약까지, 한 곳에서', '엑셀 자동화, 워크툴, 전자계약, 온라인 도장을 하나의 멤버십으로 이용할 수 있습니다. 여러 서비스를 오가지 않아도 됩니다.', '멤버십 유지하기', null, '멤버십이 유지됩니다'];
    if (reason === 'price') {
      if (t === 'legacy') return ['이전 요금을 계속 이용할 수 있습니다', '유지하면 월 9,900원이 그대로 적용됩니다. 해지 후 다시 가입하면 이전 요금은 적용되지 않습니다.', '이전 요금으로 유지하기'];
      if (t === 'unused') return ['이미 결제한 혜택이 남아 있습니다', '2026.12.15까지 콘텐츠 다운로드·전자계약·온라인 도장을 그대로 이용할 수 있습니다. 해지 전에 남은 혜택을 먼저 이용해 보십시오.', '남은 혜택 사용하기'];
      return ['지금 유지하면 현재 요금이 그대로 적용됩니다', '2027.03.15까지 월 13,200원이 그대로 적용됩니다.', '현재 요금으로 유지하기'];
    }
    return null;
  }

  function progress() {
    var n = Number(state.step);
    return '<div class="progress"><div class="info"><span class="label">' + state.step + '<span class="label__rest"> / 3 · ' + STEP_NAMES[state.step] + '</span></span>' +
      '<div class="bars"><div class="' + (n >= 1 ? 'on' : '') + '"></div><div class="' + (n >= 2 ? 'on' : '') + '"></div><div class="' + (n >= 3 ? 'on' : '') + '"></div></div></div>' +
      '<button type="button" class="close" aria-label="닫기" data-act="close">' + ICON_X + '</button></div>';
  }

  function countsHtml() {
    var e = state.left === 'both' || state.left === 'esign', s = state.left === 'both' || state.left === 'stamp';
    if (!e && !s) return '<p class="refill">' + ICON_REFILL + '<span>다음 결제일(<strong>2026.12.15</strong>)부터 전자계약 100건 · 온라인 도장 15건을 다시 이용하실 수 있습니다.</span></p>';
    return '<div class="counts" style="grid-template-columns:' + (e && s ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)') + '">' +
      (e ? '<div class="count"><span class="ico">' + ICON_SIGN + '</span><span class="txt"><span>전자계약</span><span>37건</span></span></div>' : '') +
      (s ? '<div class="count"><span class="ico">' + ICON_STAMP + '</span><span class="txt"><span>온라인 도장</span><span>12건</span></span></div>' : '') + '</div>';
  }

  // 시안02 (Figma 46:5533) · 시안03 (Figma 51:5989) — 1단계 이용 안내 · 맨 위 시안 바(js/sian.js)가 html 에 data-sian 을 붙였을 때만
  function sianNo() { var v = +document.documentElement.getAttribute('data-sian'); if (v === 5) return state.step === '1' ? 2 : 3; return v >= 2 && v <= 4 ? v : 1; }
  // 12-15 시안04 (번호 5) = 시안02(번호 3) 복제 + 1단계만 시안01(번호 2) — 모달에 data-sv 를 붙여 CSS 를 단계마다 고름
  function sianRaw() { return +document.documentElement.getAttribute('data-sian'); }
  function svOf(step) { return sianRaw() === 5 ? (step === '1' ? '2' : '3') : ''; }
  function setSv(el, step) { var v = svOf(step); if (v) el.setAttribute('data-sv', v); else el.removeAttribute('data-sv'); }

  // 시안02 "아직 이용 가능한 멤버십 혜택" — 그래픽 3칸 (올리브영 혜택 카드 참고 · 12-10 요청)
  //   칸마다 값(검정) · 이름(파랑) · 흰 동그라미 안 그래픽 · 칸 사이 세로선 · 다 쓴 칸은 흐리게 + 아래 다시 채워지는 날 한 줄
  function benefitsV2() {
    var e = state.left === 'both' || state.left === 'esign', s = state.left === 'both' || state.left === 'stamp';
    // 그래픽 (12-10 수정): 콘텐츠 = 아이콘 3개 덜 겹치게 · 전자계약 = 태블릿 플랫 일러스트 + 작은 폼 로고 · 온라인 도장 = 문서 + 도장 + [신청하기] 버튼 + 포인터
    var files = '<span class="s2-art s2-art--files"><img src="images/ic-excel.svg" alt=""><img src="images/ic-ppt.svg" alt=""><img src="images/ic-word.svg" alt=""><img src="images/ic-worktool.svg" alt=""></span>';   // 12-10 워크툴 추가 · 2 × 2 (엑셀 PPT / 워드 워크툴)
    var esign = '<span class="s2-art s2-art--esign"><img src="images/gfx-tablet.svg" alt=""><img class="s2-art__badge" src="images/ic-yesformsign.svg" alt=""></span>';
    var stamp = '<span class="s2-art s2-art--stamp"><img src="images/gfx-paper.svg" alt=""><img class="s2-art__stamp" src="images/ic-stamp.png" alt=""><span class="s2-art__pill">신청하기</span><img class="s2-art__cursor" src="images/gfx-cursor.svg" alt=""></span>';
    function col(val, name, gfx, off) {
      return '<li class="s2-col' + (off ? ' is-off' : '') + '"><span class="s2-col__val">' + val + '</span><span class="s2-col__name">' + name + '</span><span class="s2-col__art">' + gfx + '</span></li>';
    }
    var refills = [];
    if (!e) refills.push('전자계약 100건');
    if (!s) refills.push('온라인 도장 15건');
    return '<div class="s2-ben"><p class="s2-ben__title">아직 이용 가능한 멤버십 혜택</p><div class="s2-ben__box s2-ben__box--gfx"><ul class="s2-cols">' +
      col('100만 건', '콘텐츠 다운로드', files) +
      col(e ? '37건 남음' : '0건 남음', '전자계약', esign, !e) +
      col(s ? '12건 남음' : '0건 남음', '온라인 도장', stamp, !s) + '</ul>' +
      (refills.length ? '<p class="s2-ben__refill">다음 결제일 <b>2026.12.15</b>부터 ' + refills.join(' · ') + '을 다시 이용하실 수 있습니다.</p>' : '') +
      '</div></div>';
  }

  // 시안03 "아직 이용 가능한 멤버십 혜택" — 새 디자인 제안: 한 줄씩 목록 (아이콘 · 이름 · 남은 양) · 다 쓴 항목은 다시 채워지는 날 (12-10 요청)
  var ICON_DOC_B = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0472E3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  var ICON_SIGN_B = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0472E3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 17c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3 0"/></svg>';
  var ICON_STAMP_B = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0472E3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="10" r="6"/><path d="M9 10h6M12 7v6"/><path d="M7 20h10"/></svg>';
  // 시안03 혜택 줄 — 카드 목록 참고: 왼쪽 그림 칸 48 · 이름 + 보조 글자 · 오른쪽 남은 양 + 꺽쇠(누르면 이동) (12-10 요청)
  //   콘텐츠 다운로드: 원래 기획대로 엑셀 · PPT · 워드 · 웹서식 4칸으로 나눔 (12-10 요청) · 전자계약: 예스폼싸인 로고 · 온라인 도장: 도장 그림
  var ICON_GO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#929292" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function benefitsV3() {
    var e = state.left === 'both' || state.left === 'esign', s = state.left === 'both' || state.left === 'stamp';
    function img(f) { return '<img src="images/' + f + '" alt="">'; }
    function left(n) { return '<b>' + n + '</b> 남음'; }
    function refill(n) { return '<span class="s3-row__refill">2026.12.15부터 다시 ' + n + '</span>'; }
    // 세 줄 모두 같은 틀 (카드 혜택 묶음 참고 · 12-10): 왼쪽 [그림 칸 + 이름 / 보조 · 왼쪽 정렬] | 세로선 | 오른쪽 내용 + 꺽쇠
    function head(art, name, sub) {
      return '<span class="s3-item__left"><span class="s3-row__art">' + art + '</span><span class="s3-item__name">' + name + '<small>' + sub + '</small></span></span><span class="s3-item__line" aria-hidden="true"></span>';
    }
    function row(art, name, sub, val, msg) {
      return '<li><a href="#" class="s3-item" data-act="toast" data-msg="' + msg + '">' + head(art, name, sub) +
        '<span class="s3-item__right"><span class="s3-row__val">' + val + '</span>' + ICON_GO + '</span></a></li>';
    }
    // 콘텐츠 다운로드 — 오른쪽에 4개 소개 (줄마다 누르면 이동)
    var forms = '<li><div class="s3-item s3-item--forms">' + head(img('gfx-doc.svg'), '콘텐츠 다운로드', '100만 건') + '<ul class="s3-forms__links">' +
      [['엑셀 콘텐츠', '엑셀 콘텐츠로'], ['PPT 템플릿', 'PPT 템플릿으로'], ['워드', '워드로'], ['워크툴', '워크툴로']].map(function (x) {
        return '<li><a href="#" class="s3-link" data-act="toast" data-msg="' + x[1] + ' 이동합니다"><span>' + x[0] + '</span>' + ICON_GO + '</a></li>';
      }).join('') + '</ul></div></li>';
    // 카드형 (카드 혜택 묶음 참고): 차콜 제목 줄 + 1px 차콜 선으로 감싼 흰 목록
    return '<div class="s3-card"><p class="s3-card__title">아직 이용 가능한 멤버십 혜택</p><ul class="s3-list">' + forms +
      row(img('ic-yesformsign.svg'), '전자계약', '예스폼싸인', e ? left('37건') : refill('100건'), '예스폼싸인으로 이동합니다') +
      row(img('ic-stamp.png'), '온라인 도장', '예스폼', s ? left('12건') : refill('15건'), '온라인 도장으로 이동합니다') + '</ul></div>';
  }

  // 시안04 — 같은 정보 · 레이아웃만 회색 면 박스로 (12-10 요청)
  var ICON_NOTE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#929292" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/></svg>';
  function benefitsV4() {
    /* 12-11 Figma 심현지 65:3057 — 이용 가능한 멤버십 혜택: 흰 상자(선 #F3F3F3 · 둥글기 10 · 안쪽 20) · 제목 줄 높이 32 (15 / 24 SemiBold)
       · 줄(위아래 8): 왼쪽 로고 칸 24 (#F6F6F6 · 둥글기 5) + 사이 10 + 브랜드 11 / 16 #929292 · 내용 13 / 18 (건수만 #0472E3)
       · 오른쪽 [바로가기] 높이 30 · 둥글기 8 · 좌우 10 · 13 Medium — 첫 줄 파랑 #0472E3 + 흰 글자 / 나머지 #F3F3F3 + #444
       · 다 쓴 항목은 건수 대신 다시 채워지는 날 (#929292 · Figma 에 없어 새로 정함) */
    var e = state.left === 'both' || state.left === 'esign', s = state.left === 'both' || state.left === 'stamp';
    function row(img, brand, body, primary, msg, stamp) {
      return '<li class="s4n-row"><span class="s4n-row__l"><span class="s4n-logo"><img src="images/' + img + '" alt=""' + (stamp ? ' class="is-stamp"' : '') + '></span>' +
        '<span class="s4n-txt"><small>' + brand + '</small><span>' + body + '</span></span></span>' +
        '<a href="#" class="s4n-go' + (primary ? ' is-primary' : '') + '" data-act="toast" data-msg="' + msg + '">바로가기</a></li>';
    }
    function cnt(name, on, n, refill) { return on ? name + ' <b>' + n + '</b> 이용 가능' : name + ' <em>2026.12.15부터 ' + refill + '</em>'; }
    var open = state.type !== 'unused';   // 사용자 · 이전 요금은 위 절약 금액 상자와 한 묶음(s4-group)
    return (open ? '' : '<div class="s4-group">') + '<div class="s4n-ben"><p class="s4n-ben__title">이용 가능한 멤버십 혜택</p><ul class="s4n-list">' +
      row('ic-yesform.png', '예스폼', '프리미엄 콘텐츠 <b>100만건</b>', true, '콘텐츠 다운로드로 이동합니다') +
      row('ic-yesformsign.svg', '예스폼싸인', cnt('전자계약', e, '37건', '100건'), false, '예스폼싸인으로 이동합니다') +
      row('ic-stamp.png', '예스폼', cnt('온라인 도장', s, '12건', '15건'), false, '온라인 도장으로 이동합니다', true) + '</ul></div></div>';
  }

  function bannerV2() {
    var msg = '맞춤 콘텐츠 제작 요청으로 이동합니다';
    // 12-11 시안04: 앱 광고 배너 참고 — 왼쪽 작은 회색 줄 + 굵은 제목 / 오른쪽 아이콘 칸 · 꺽쇠 없음
    if (sianNo() === 4) return '<a href="#" class="s4-bn" data-act="toast" data-msg="' + msg + '"><span class="s4-bn__txt"><small>프리미엄 회원 맞춤 제작</small><b>원하는 콘텐츠가 없으셨습니까?</b></span>' +
      '<span class="s4-bn__ico"><img src="images/gfx-doc.svg" alt=""></span></a>';
    return '<a href="#" class="s2-bn s2-bn--b" data-act="toast" data-msg="' + msg + '"><span class="s2-bn__art"><img src="images/gfx-doc.svg" alt=""></span>' +
      '<span class="s2-bn__txt"><b>원하는 콘텐츠를 찾지 못하셨습니까?</b><span>맞춤 제작을 요청하거나, 예스폼 AI로 초안을 바로 만들 수 있습니다.</span></span>' + ICON_GO + '</a>';
  }

  // 12-11 시안03 미사용자 배너 — 리뷰 적립금 배너 참고 (주황 → 파랑) · 왼쪽 글 2줄 + 글자 링크 / 오른쪽 파란 빛번짐 + 기울인 티켓 · 문서 그래픽
  // 12-11 그래픽 새로: 뒤 연파랑 문서 + 앞 흰 문서(파란 제목 띠 · 줄 · 표 칸) + 파란 연필 + 반짝임 — '콘텐츠를 만들어 드림'
  var S3_BN_ART = '<svg class="s3-bn__art" viewBox="0 0 150 120" aria-hidden="true"><defs>' +
    '<linearGradient id="s3bnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5AA9FF"/><stop offset="1" stop-color="#0472E3"/></linearGradient>' +
    '<filter id="s3bnS" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0472E3" flood-opacity=".22"/></filter></defs>' +
    '<rect x="56" y="12" width="64" height="84" rx="8" fill="#CFE3FB" transform="rotate(12 88 54)"/>' +
    '<g transform="rotate(-8 70 62)"><rect x="34" y="18" width="70" height="90" rx="8" fill="#FFFFFF" filter="url(#s3bnS)"/>' +
    '<rect x="44" y="29" width="34" height="7" rx="3.5" fill="url(#s3bnG)"/>' +
    '<rect x="44" y="44" width="50" height="4" rx="2" fill="#E3EAF4"/><rect x="44" y="54" width="40" height="4" rx="2" fill="#E3EAF4"/>' +
    '<rect x="44" y="66" width="23" height="14" rx="3" fill="#EAF3FF"/><rect x="71" y="66" width="23" height="14" rx="3" fill="#DCEBFE"/>' +
    '<rect x="44" y="84" width="23" height="14" rx="3" fill="#DCEBFE"/><rect x="71" y="84" width="23" height="14" rx="3" fill="#EAF3FF"/></g>' +
    '<g transform="rotate(32 117 66)"><rect x="110" y="22" width="14" height="9" rx="3" fill="#9CC8FF"/><rect x="110" y="30" width="14" height="52" rx="2" fill="url(#s3bnG)"/>' +
    '<path d="M110 82h14l-7 15z" fill="#F2E6D3"/><path d="M114.5 91.5h5L117 97z" fill="#1D3B66"/></g>' +
    '<path d="M18 18l2.2 5.8L26 26l-5.8 2.2L18 34l-2.2-5.8L10 26l5.8-2.2z" fill="#5AA9FF"/>' +
    '<path d="M138 6l1.5 3.5L143 11l-3.5 1.5L138 16l-1.5-3.5L133 11l3.5-1.5z" fill="#0472E3"/>' +
    '<circle cx="22" cy="100" r="3" fill="#9CC8FF"/></svg>';

  // 12-11 시안03 배너 그림 교체 — Figma 심현지 66:3368 의 3D 이미지 3개를 합성 (클립보드 · 표 카드 · 막대) + 바닥 그림자 · 그림마다 그림자
  var S3_BN_3D = '<span class="s3-bn__art3d" aria-hidden="true"><i class="s3-bn__floor"></i>' +
    '<img class="s3-bn__sheet" src="images/s3-sheet.png" alt=""><img class="s3-bn__bars" src="images/s3-bars.png" alt=""><img class="s3-bn__clip" src="images/s3-clip.png" alt=""></span>';

  function bannerV3() {
    var ICON_GO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#929292" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';   // 혜택 목록 꺽쇠와 같은 꼴 (16 · #929292 · 선 1.25px)
    return '<a href="#" class="s3-bn" data-act="toast" data-msg="맞춤 콘텐츠 제작 요청으로 이동합니다">' +
      '<span class="s3-bn__txt"><b>원하는 콘텐츠가 없으셨습니까?<br>맞춤 콘텐츠를 만들어 드립니다</b><span class="s3-bn__go">맞춤 콘텐츠 요청하기' + ICON_GO + '</span></span>' +
      '</a>';   // 12-11 배너 바탕을 받은 완성 이미지(s3-banner-bg.jpg · 그림 포함)로 교체 — 합성 그림 S3_BN_3D 는 쓰지 않음
  }

  function step1v2(v) {
    var t = state.type, unused = t === 'unused', h = '';
    if (unused) {
      h += '<div class="s2-head">' + '<p class="s2-eyebrow">대한민국 실무의 기준, 예스폼</p>' + '<h2 id="dlgTitle">이번 기간 멤버십 혜택이<br>아직 남아 있습니다</h2>' +
        '<p class="s2-sub s2-sub--text"><b>2026.12.15까지</b> 남은 혜택으로<br>2027년 업무 준비를 지금 시작할 수 있습니다.</p></div>';   /* 12-11 시안04 는 '지금 바로' 부터 두 번째 줄 */
    } else {
      h += '<div class="s2-head">' + '<p class="s2-eyebrow">대한민국 실무의 기준, 예스폼</p>' + '<h2 id="dlgTitle">' + (v === 4 ? '해지하기 전<br>이용하신 혜택을 확인해 주십시오' : '해지하기 전,<br>그동안의 업무 기록을 확인해 주십시오') + '</h2>' +
        '<p class="s2-sub"><span>심현지님이</span><b>2025.03.15</b><span>부터 함께한 업무 기록입니다.</span></p>' +   /* 12-11 시안04 도 시안03 과 같은 설명 */
        (t === 'legacy' ? '<span class="badge">월 9,900원 이전 멤버십 요금으로 이용 중입니다.</span>' : '') + '</div>';
      if (v === 3) {
        // 시안03 (12-10 요청): 말풍선 없이 아래 혜택 카드와 같은 검정 제목 카드 — 제목에 아낀 금액 · 안에 콘텐츠 숫자 2칸
        h += '<div class="s3-card"><p class="s3-card__title">지금까지&nbsp;<em class="s3-card__point">48,000원</em>&nbsp;절약했습니다<svg class="s3-card__info" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#BDBDBD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/></svg></p><div class="s3-stats">' +
          '<div class="s3-stat"><span>다운로드한 콘텐츠</span><b>10건</b></div>' +
          (state.shop ? '<div class="s3-stat"><span>쇼핑몰 콘텐츠</span><b>8건</b></div>' : '') + '</div></div>';
      } else if (v === 2) {
        // 시안02 (12-10 · 비교안 A + C + D2): 아낀 금액 묶음(이름 · 큰 금액 · 추정 안내 + 오른쪽 동전 그래픽) / 이용 내역 묶음(흰 띠 · 다운 받은 콘텐츠 | 쇼핑몰 콘텐츠)
        var s4 = sianRaw() === 5;   // 12-15 시안04: 아낀 금액 115,000원 · 그래픽은 영수증 + 은색 동전 (사용자 전달 이미지)
        h += '<div class="s2-save"><div class="s2-hero' + (s4 ? ' s2-hero--receipt' : '') + '"><div class="s2-hero__txt"><span class="s2-hero__k">멤버십으로 아낀 금액</span><b class="s2-hero__v">' + (s4 ? '115,000원' : '48,000원') + '</b>' +
          '<small class="s2-stat__note">' + ICON_NOTE.replace('width="16" height="16"', 'width="14" height="14"') + '이용 내역으로 계산한 추정 금액입니다</small></div>' +
          (s4 ? '<img class="s2-hero__art" src="images/gfx-receipt@2x.png" srcset="images/gfx-receipt@1x.png 1x, images/gfx-receipt@2x.png 2x, images/gfx-receipt@3x.png 3x" alt="">'   // 12-15: 화면 배율별 이미지 (줄였을 때 깨짐 방지)
              : '<img class="s2-hero__art" src="images/gfx-coin.svg" alt="">') + '</div>' +
          '<p class="s2-usage"><span>다운로드한 콘텐츠<b>10건</b></span>' + (state.shop ? '<span>쇼핑몰 콘텐츠<b>8건</b></span>' : '') + '</p></div>';
      } else if (v === 4) {
        // 시안04 (12-11 새로): 연파랑 면 하나에 절약 금액(이름 13 · 금액 28 / 40 #0472E3) → 선 → 이용 내역 2칸(다운로드한 콘텐츠 | 쇼핑몰 콘텐츠)
        // 12-11 Figma 심현지 65:3057 — 흰 상자 2개를 12 간격으로 묶음(s4-group · benefitsV4 가 닫음) · 절약 금액 상자: 선 #F3F3F3 · 안쪽 16 36 · 사이 14
        h += '<div class="s4-group"><div class="s4n-save"><p class="s4n-save__k">멤버십으로 절약한 금액</p><b class="s4n-save__v">48,000원</b><i class="s4n-save__line"></i>' +
          '<div class="s4n-save__usage"><div><span>다운로드한 콘텐츠</span><b>10건</b></div>' + (state.shop ? '<i class="s4n-save__vline"></i><div><span>쇼핑몰 콘텐츠</span><b>8건</b></div>' : '') + '</div></div>';
      } else
      h += '<div class="' + (v === 4 ? 's4-stats' : 's2-stats') + '"><div class="s2-stats__row">' +
        '<div class="s2-stat"><span>다운로드한 콘텐츠</span><b>10건</b></div>' +
        (state.shop ? '<div class="s2-stat"><span>쇼핑몰 콘텐츠</span><b>8건</b></div>' : '') +
        '<div class="s2-stat s2-stat--save"><span>아낀 금액</span><b>48,000원</b></div></div>' +
        (v === 4 ? '<p class="s4-note">' + ICON_NOTE + '<span>왜 이 금액을 아꼈는지 알 수 있는 문구</span></p>' : '') + '</div>';
    }
    h += v === 4 ? benefitsV4() : v === 3 ? benefitsV3() : benefitsV2();
    if (unused) h += (v === 2 || v === 4) ? bannerV2() : v === 3 ? bannerV3() : '<a href="#" class="banner" data-act="toast" data-msg="맞춤 콘텐츠 제작 요청으로 이동합니다"><span><b>원하는 콘텐츠가 없으셨습니까?</b><span>프리미엄 회원은 맞춤 콘텐츠 제작을 요청할 수 있습니다.</span></span>' + ICON_ARROW + '</a>';
    var main = unused ? '추천 콘텐츠 보기' : t === 'used' ? '현재 요금으로 유지하기' : '이전 요금으로 유지하기';
    h += '<div class="btns"><button type="button" class="btn btn-sub" data-act="go" data-step="2">해지 계속하기</button>' +
      '<button type="button" class="btn btn-main" data-act="keep" data-msg="' + (unused ? '추천 콘텐츠 페이지로 이동합니다' : t === 'legacy' ? '이전 요금으로 멤버십이 유지됩니다' : '멤버십이 유지됩니다') + '">' + main + '</button></div>';
    return '<div class="s2' + (v === 3 ? ' s3' : '') + '">' + h + '</div>';
  }

  function step1() {
    if (sianNo() > 1) return step1v2(sianRaw() === 5 ? 2 : sianNo());
    var t = state.type, unused = t === 'unused', h = '';
    if (unused) {
      h += '<div class="head"><h2 id="dlgTitle">이번 기간 멤버십 혜택이 아직 남아 있습니다</h2>' +
        '<p><strong>2026.12.15까지</strong> 남은 혜택으로 지금 바로 시작할 수 있습니다.</p></div>';
    } else {
      h += '<div class="head"><h2 id="dlgTitle">해지 전 이용 내역을 확인해 주십시오</h2>' +
        '<p style="white-space: nowrap">심현지님이 <strong>2025.03.15</strong>부터 이용하신 내역입니다.</p>' +
        (t === 'legacy' ? '<span class="badge">월 9,900원 이전 멤버십 요금으로 이용 중입니다.</span>' : '') + '</div>';
      h += '<div class="stats" style="grid-template-columns: repeat(' + (state.shop ? 3 : 2) + ', minmax(0, 1fr))">' +
        '<div class="stat"><span>다운 받은 콘텐츠</span><span>10건</span></div>' +
        (state.shop ? '<div class="stat"><span>쇼핑몰 콘텐츠</span><span>8건</span></div>' : '') +
        '<div class="stat"><span>아낀 금액</span><span style="color: var(--accent)">48,000원</span></div></div>';
    }
    h += '<div class="benefits"><span>아직 이용 가능한 멤버십 혜택</span><div class="chips">' +
      '<div class="chip"><i style="background:#1D7A46">XLS</i>엑셀</div>' +
      '<div class="chip"><i style="background:#C4501B">PPT</i>PPT</div>' +
      '<div class="chip"><i style="background:#2B5CB8">DOC</i>워드</div>' +
      '<div class="chip"><i style="background:#0F7B6C">WEB</i>웹서식</div></div>' +
      countsHtml() + '</div>';
    if (unused) {
      h += '<a href="#" class="banner" data-act="toast" data-msg="맞춤 콘텐츠 제작 요청으로 이동합니다"><span><b>원하는 콘텐츠가 없으셨습니까?</b><span>프리미엄 회원은 맞춤 콘텐츠 제작을 요청할 수 있습니다.</span></span>' + ICON_ARROW + '</a>';
    }
    h += '<div class="btns"><button type="button" class="btn btn-sub" data-act="go" data-step="2">해지 계속하기</button>' +
      '<button type="button" class="btn btn-main" data-act="keep" data-msg="' + (unused ? '추천 콘텐츠 페이지로 이동합니다' : '멤버십이 유지됩니다') + '">' + (unused ? '추천 콘텐츠 보러 가기' : '멤버십 유지하기') + '</button></div>';
    return '<div class="stack">' + h + '</div>';
  }

  // 시안02 · 2단계 사유 고른 뒤 안내 (Figma 심현지 44:5421 · 12-10) — 고른 줄 바로 아래 연파랑 상자
  //   원하는 콘텐츠가 없습니다: Figma 문구 그대로 + 글자 버튼 "맞춤 콘텐츠 신청하기 ›"
  //   가격이 부담됩니다: Figma 에 없어 같은 상자에 원본 문구 (버튼 글자는 원본처럼 아래 파란 버튼이 바뀜)
  function pickV2(id, p) {
    if (id === 'missing') {
      return '<div class="s2-pick"><div class="s2-pick__box"><div class="s2-pick__txt"><b>엑셀 프로그램부터 워크툴까지<br>원하는 콘텐츠를 직접 만들어 드립니다</b>' +
        '<span>필요한 내용을 알려 주시면 맞춤으로 제작해 드립니다. 급한 초안은 예스폼 AI로 바로 만들 수 있습니다.</span></div>' +
        '<a href="#" class="s2-pick__go" data-act="toast" data-msg="맞춤 콘텐츠 신청으로 이동합니다">맞춤 콘텐츠 신청하기<img src="images/ic-chevron-right-20.svg" alt=""></a></div></div>';
    }
    return '<div class="s2-pick"><div class="s2-pick__box"><div class="s2-pick__txt"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>' +
      (p[3] ? '<a href="#" class="s2-pick__go" data-act="toast" data-msg="' + (p[5] || p[3]) + '">' + p[3] + '<img src="images/ic-chevron-right-20.svg" alt=""></a>' : '') + '</div></div>';
  }

  function step2() {
    var p = panelFor(state.reason);
    var v2 = sianNo() === 2 || sianNo() === 4;   // 12-11 시안04 도 2 · 3단계는 시안02 와 같음   // 시안02 2단계 — Figma 심현지 48:5775 · 고른 뒤 44:5421 (12-10)
    var pk = v2 || sianNo() === 3;   // 12-15 고른 사유 바로 아래 파란 바탕 안내 상자 — 시안02 · 시안04 에도 (원래 시안01 만)
    var h = '<div class="head"><h2 id="dlgTitle">' + (v2 ? '심현지님,<br>해지하시는 이유를 알려 주십시오' : '해지하시는 이유를 알려 주십시오') + '</h2><p>남겨 주신 의견은 더 나은 업무 도구를 만드는 데 반영하겠습니다.</p></div>';
    h += '<fieldset class="reasons"><legend>해지 사유</legend>';
    REASONS.forEach(function (r) {
      var sel = state.reason === r.id;
      h += '<label class="reason' + (sel ? ' sel' : '') + '"><input type="radio" name="reason" value="' + r.id + '"' + (sel ? ' checked' : '') + '><span>' + r.label + '</span></label>';
      if (pk && sel && p) h += pickV2(r.id, p);
    });
    h += '</fieldset>';
    if (p && !pk) h += '<div class="panel"><b>' + ICON_INFO + p[0] + '</b><span>' + p[1] + '</span></div>';
    if (state.reason === 'etc') h += '<div class="etc"><label for="etcText">직접 입력 (선택)</label><textarea id="etcText" rows="2" placeholder="불편했던 점이나 필요한 기능을 자유롭게 적어 주십시오"></textarea></div>';
    // 시안02 에서 "원하는 콘텐츠가 없습니다" 는 Figma 처럼 아래 파란 버튼 글자를 바꾸지 않음 (상자 안 글자 버튼이 따로 있음)
    var useP = p && !(pk && state.reason === 'missing');
    var mainLabel = useP ? p[2] : (v2 && state.type === 'used' ? '현재 요금으로 유지하기' : '멤버십 유지하기');
    h += '<div class="btns"><button type="button" class="btn btn-sub" data-act="go" data-step="3">해지 계속하기</button>' +
      '<button type="button" class="btn btn-main" data-act="keep" data-msg="' + (useP ? (p[4] || p[2] + '(으)로 이동합니다') : '멤버십이 유지됩니다') + '">' + mainLabel + '</button></div>';
    return '<div class="stack' + (v2 ? ' stack--reason' : '') + '">' + h + '</div>';
  }

  function step3() {
    var legacy = state.type === 'legacy';
    // 12-10 시안02: 설명을 '날짜 이후' 뒤에서 끊어 2줄로
    var h = '<div class="head"><h2 id="dlgTitle">멤버십을 해지하시겠습니까?</h2><p>해지하면 <strong>2026.12.15</strong> 이후' + (sianNo() === 2 || sianNo() === 4 ? '<br>' : ' ') + '프리미엄 혜택이 아래와 같이 바뀝니다.</p></div>';
    var s2a = legacy && (sianNo() === 3 || sianNo() === 2);   // 12-14 시안01 도 같은 디자인   // 12-14 시안02 · 이전 요금 사용자: A안(레퍼런스형) — 연파랑 요금 박스 + 현재 이용 중 / 해지 후 카드
    if (s2a) {
      // 12-14 안내 문구 앞 주의 아이콘 (삼각형 + 느낌표 · 16 · 파랑 #0472E3)
      var CAUTION = '<svg class="s2a-caution" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="#0472E3"/><path d="M12 9v4.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.9" r="1.3" fill="#fff"/></svg>';
      h += '<div class="s2a-price"><p class="s2a-price__t">' + CAUTION + '해지하면 이전 요금으로 다시 가입할 수 없습니다.</p><div class="s2a-price__row">' +
        '<div class="s2a-price__now"><small class="s2a-chip s2a-chip--now">현재 이용 요금</small><b>월 9,900원</b></div><i aria-hidden="true">→</i>' +
        '<div class="s2a-price__af"><small class="s2a-chip">재가입 시 요금</small><b>월 13,200원</b></div></div><p class="s2a-price__n">지금 유지하면 이전 요금이 계속 적용됩니다.</p></div>';
    } else if (legacy) {
      h += '<div class="price-card"><b>지금 쓰시는 이전 요금은 해지하면' + (sianNo() === 4 ? '<br>' : ' ') + '다시 적용받을 수 없습니다</b>' +
        '<div class="price-row"><span>월 9,900원</span>' + ICON_RIGHT + '<span class="price-new">월 13,200원</span></div>' +
        '<small>유지하면 이전 요금이 계속 적용됩니다.</small></div>';
    }
    var v = sianNo();
    // 12-10: 시안02 = A안(지금 / 해지 후 카드 2장) · 시안03 = B안(잃는 것 목록) · 그 외는 원본 표
    var CMP = [['콘텐츠 다운로드', '콘텐츠 다운로드', '100만 건', '5만 건'], ['전자계약', '전자계약', '100건', '0건'], ['온라인 도장', '온라인 도장', '15건', '0건'], ['맞춤 콘텐츠 제작', '맞춤 콘텐츠 제작', '가능', '불가']];
    if (v === 2) {   /* 12-14 시안01 확정: 연파랑 카드(s2-cmp) + 최종 확인 안 문구 */   // 12-14 비교용 이전안 (모아보기 '3단계 이전안') · 기본은 시안01 은 사용자 · 미사용자도 이전 요금 사용자 카드 디자인(s2a-cmp)으로 통일
      // 12-14 시안01 비교 항목 (요금표 기준 · 사용자 확정): 콘텐츠 · 전자계약은 그대로 + 워크툴 추가 · 온라인 도장 15개 → 3개 · 맞춤 콘텐츠 제작 · 엑셀 상담
      var CMP1 = [['콘텐츠 다운로드', '100만 건', '5만 건'], ['전자계약', '100건', '0건'], ['워크툴', '무제한', '이용 불가'], ['온라인 도장', '15개', '3개'], ['맞춤 제작 · 상담', '제공', '미제공']];
      var card = function (mod, k, plan, col) {
        return '<div class="s2-cmp__card s2-cmp__card--' + mod + '"><p class="s2-cmp__k">' + k + '</p><p class="s2-cmp__plan">' + plan + '</p><ul>' +
          CMP1.map(function (i) { return '<li><span>' + i[0] + '</span><b>' + i[col - 1] + '</b></li>'; }).join('') + '</ul></div>';
      };
      h += '<div class="s2-cmp">' + card('now', '현재 이용 중', '프리미엄', 2) + card('after', '해지 후', '무료', 3) + '</div>';
    } else if (s2a || v === 2) {
      var ROWS = [['콘텐츠 다운로드', '100만 건', '5만 건'], ['전자계약', '100건', '0건'], ['워크툴', '무제한', '이용 불가'], ['온라인 도장', '15개', '3개'], ['맞춤 제작 · 상담', '제공', '미제공']];
      var col = function (mod, k, plan, c) { return '<div class="s2a-card s2a-card--' + mod + '"><div class="s2a-card__hd"><p class="s2a-card__k">' + k + '</p><p class="s2a-card__p">' + plan + '</p></div><ul>' +
        ROWS.map(function (r) { return '<li><span>' + r[0] + '</span><b>' + r[c] + '</b></li>'; }).join('') + '</ul></div>'; };
      h += '<div class="s2a-cmp">' + col('now', '현재 이용 중', '프리미엄', 1) + col('af', '해지 후', '무료', 2) + '</div>';
    } else if (v === 3 || v === 4) {   // 12-11 시안04 도 시안03 표(잃는 것 목록)
      var AR = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var chg = function (a, b) { return '<span class="s3-loss__chg"><em>' + a + '</em>' + AR + '<b>' + b + '</b></span>'; };
      h += '<div class="s3-loss"><div class="s3-loss__row s3-loss__row--head"><span>멤버십 등급</span>' + chg('프리미엄', '무료') + '</div>' +
        CMP.map(function (i) { return '<div class="s3-loss__row"><span>' + i[0] + '</span>' + chg(i[2], i[3]) + '</div>'; }).join('') + '</div>';
    } else
    h += '<div class="table"><div class="row th"><span>항목</span><span>지금</span><span aria-hidden="true"></span><span>해지 후</span></div>' +
      '<div class="row"><span>멤버십 등급</span><span style="font-weight:700;color:#E12B5F">프리미엄</span><span class="arrow" aria-hidden="true">→</span><span style="font-weight:700;color:#0472E3">무료</span></div>' +
      '<div class="row"><span>다운 가능한 콘텐츠 수</span><span style="font-weight:500">100만 건</span><span class="arrow" aria-hidden="true">→</span><span style="font-weight:700">5만 건</span></div>' +
      '<div class="row"><span>전자계약 건수</span><span style="font-weight:500">100건</span><span class="arrow" aria-hidden="true">→</span><span style="font-weight:700">0건</span></div>' +
      '<div class="row"><span>온라인 도장</span><span style="font-weight:500">15건</span><span class="arrow" aria-hidden="true">→</span><span style="font-weight:700">0건</span></div>' +
      '<div class="row"><span>맞춤 콘텐츠 제작</span><span style="font-weight:500">가능</span><span class="arrow" aria-hidden="true">→</span><span style="font-weight:700">불가</span></div></div>';
    h += '<div class="btns"><button type="button" class="btn btn-sub" data-act="go" data-step="done">해지 신청</button>' +
      '<button type="button" class="btn btn-main" data-act="keep" data-msg="' + (legacy ? '이전 요금으로 멤버십이 유지됩니다' : '멤버십이 유지됩니다') + '">' + (legacy ? '이전 요금으로 유지하기' : '멤버십 유지하기') + '</button></div>';
    return '<div class="stack">' + h + '</div>';
  }

  function done() {
    return '<div class="done"><div class="check">' + ICON_CHECK + '</div><div><h2 id="dlgTitle">해지 신청이 완료되었습니다</h2>' +
      '<p><strong>2026.12.15</strong>까지 프리미엄 혜택을 그대로 이용할 수 있습니다.</p></div><ul>' +
      '<li>다음 결제일부터 자동 결제가 진행되지 않습니다.</li>' +
      '<li>종료일까지 콘텐츠 다운로드, 전자계약, 온라인 도장을 그대로 이용할 수 있습니다.</li>' +
      '<li>다운로드 내역은 해지 후에도 마이페이지에서 확인할 수 있습니다.</li>' +
      '<li>해지 후에도 무료 회원 혜택은 계속 이용할 수 있습니다.</li></ul>' +
      '<p class="done__brand"><b>AI 시대에도, 실무의 기준은 예스폼</b>필요할 때 언제든 다시 시작할 수 있습니다.</p>' +
      '<div class="btns" style="grid-template-columns: minmax(0, 1fr)">' +
      '<button type="button" class="btn btn-main" data-act="close" data-msg="해지 신청이 접수되었습니다">확인</button></div></div>';
  }

  function renderTabs() {
    $('tabs').innerHTML = TYPES.map(function (t) {
      return '<button type="button" class="tab" role="tab" aria-selected="' + (t.id === state.type) + '" data-type="' + t.id + '">' + t.label + '</button>';
    }).join('');
    var cur = TYPES.filter(function (t) { return t.id === state.type; })[0];
    $('tabDesc').textContent = cur.desc;
  }

  // 12-10 시안02: 2 · 3단계 모달 높이를 1단계(같은 회원 유형) 높이에 맞춤 — 버튼은 맨 아래 같은 자리, 내용이 더 길면 그만큼 늘어남
  // 12-10 시안03: 모달 시작 위치(위쪽)를 1단계 자리에 고정 — 높이는 내용만큼, 완료 화면까지 같은 자리에서 시작
  function step1Height(m) {
    var c = m.cloneNode(false);
    c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;min-height:0;margin:0;width:' + m.offsetWidth + 'px';
    setSv(c, '1');
    var ks = state.step; state.step = '1'; c.innerHTML = progress1() + step1(); state.step = ks;
    m.parentNode.appendChild(c);
    var h = c.offsetHeight;
    c.parentNode.removeChild(c);
    return h;
  }
  function progress1() { var s = state.step; state.step = '1'; var h = progress(); state.step = s; return h; }
  function fixS2Height() {
    var m = $('modal');
    m.style.minHeight = ''; m.style.marginTop = ''; m.style.alignSelf = '';
    var v = sianNo();
    if ((v === 2 || v === 4) && (state.step === '2' || state.step === '3')) {
      m.style.minHeight = step1Height(m) + 'px';
    } else if (v === 3) {
      var st = m.parentNode, cs = getComputedStyle(st);
      // 무대 최소 높이 안에서 1단계가 가운데일 때의 위쪽 자리 (1단계는 지금과 같은 자리)
      var avail = Math.max(0, parseFloat(cs.minHeight) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom));
      m.style.alignSelf = 'flex-start';
      m.style.marginTop = Math.max(0, Math.round((avail - step1Height(m)) / 2)) + 'px';
    }
  }

  // 12-14 모아보기: 고른 시안 · 유형의 1단계 → 2단계 → 3단계 → 완료 4장을 가로로 · 누르면 그 장만 크게
  var OV_NAMES = { '1': '1단계 · 이용 안내', '2': '2단계 · 해지 사유', '3': '3단계 · 최종 확인', '3alt': '3단계 · 이전안 (비교용)', 'done': '완료' };
  function ovEl() {
    var o = $('ov');
    if (!o) {
      o = document.createElement('div'); o.id = 'ov'; o.className = 'ov';
      $('dim').insertBefore(o, $('modal'));
      o.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ov-item')) { e.preventDefault(); e.target.click(); } });
      o.addEventListener('click', function (e) {
        var it = e.target.closest('[data-ov]'); if (!it) return;
        e.preventDefault();
        if (it.getAttribute('data-ov') === 'back') { state.view = 'all'; state.alt = false; render(); return; }
        var k = it.getAttribute('data-ov'); state.alt = k === '3alt'; state.step = state.alt ? '3' : k; state.view = 'one'; render();
      });
    }
    return o;
  }
  function fitOv() {
    var o = $('ov'); if (!o || state.view !== 'all') return;
    var items = o.querySelectorAll('.ov-item__m'); if (!items.length) return;
    items.forEach(function (m) { m.style.zoom = ''; });
    var w = 0, gap = 20, avail = $("dim").clientWidth - 48;
    items.forEach(function (m) { w += m.offsetWidth; });
    var z = Math.min(1, (avail - gap * (items.length - 1)) / w);
    if (z < 0.45) z = Math.min(1, (avail - gap * (Math.ceil(items.length / 2) - 1)) / (w / items.length * Math.ceil(items.length / 2)));   // 좁은 화면: 2장씩
    items.forEach(function (m) { m.style.zoom = z.toFixed(3); });
  }
  function renderAll() {
    var o = ovEl(), keep = state.step, keepR = state.reason, h = '';
    var list = ['1', '2', '3'];
    if (false) list.push('3alt');   /* 12-14 이전 요금 사용자도 비교 */   // 12-14 시안01 사용자 · 미사용자: 3단계 이전 표 디자인을 바로 옆에 비교용으로
    list.push('done');
    list.forEach(function (key) {
      var st = key === '3alt' ? '3' : key;
      state.step = st; state.reason = null; state.alt = key === '3alt';
      var body = st === '1' ? step1() : st === '2' ? step2() : st === '3' ? step3() : done();
      var html = (st === 'done' ? '' : progress()) + body;
      html = html.replace(/ id="[^"]*"/g, '');
      h += '<div class="ov-item' + (key === '3alt' ? ' ov-item--alt' : '') + '" role="button" tabindex="0" data-ov="' + key + '" aria-label="' + OV_NAMES[key] + ' 크게 보기"><span class="ov-item__k">' + OV_NAMES[key] + '</span>' +
        '<div class="modal ov-item__m"' + (svOf(st) ? ' data-sv="' + svOf(st) + '"' : '') + ' aria-hidden="true" inert>' + html + '</div></div>';
    });
    state.step = keep; state.reason = keepR; state.alt = false;
    o.className = 'ov'; o.innerHTML = h; o.hidden = false;
    $('modal').hidden = true;
    fitOv();
  }

  function render() {
    renderTabs();
    $('dim').classList.toggle('is-ov', state.view === 'all');
    if (state.view === 'all') { renderAll(); return; }
    var o = ovEl();
    o.className = 'ov ov--back'; o.hidden = false;
    o.innerHTML = '<a href="#" class="ov-back" data-ov="back">← 4단계 모아보기</a>';
    $('modal').hidden = false;
    var body = state.step === '1' ? step1() : state.step === '2' ? step2() : state.step === '3' ? step3() : done();
    setSv($('modal'), state.step);
    $('modal').innerHTML = (state.step === 'done' ? '' : progress()) + body;
    fixS2Height();
    var f = $('modal').querySelector('h2');
    if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2200);
  }

  function closeModal(msg, restart) {
    // 임베드: 부모 화면에 닫힘 알림 (해지 신청 완료 후 닫으면 'done')
    if (EMBED) { parent.postMessage({ yfCancel: state.step === 'done' ? 'done' : 'close' }, '*'); return; }
    toast(msg || '모달이 닫힙니다. 해지는 진행되지 않습니다.');
    if (restart) { state.step = '1'; state.reason = null; render(); }
  }

  function openModal() {
    state.open = true; state.step = '1'; state.reason = null;
    render();
  }

  $('modal').addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'toast') { e.preventDefault(); toast(el.getAttribute('data-msg')); return; }
    if (act === 'go') { state.step = el.getAttribute('data-step'); render(); return; }
    if (act === 'keep' || act === 'close') { closeModal(el.getAttribute('data-msg'), state.step === 'done'); }
  });
  // 임베드: 모달 바깥(어두운 배경) 클릭 = 닫기
  $('dim').addEventListener('click', function (e) { if (EMBED && e.target === $('dim')) closeModal(); });
  $('modal').addEventListener('change', function (e) {
    if (e.target.name === 'reason') { state.reason = e.target.value; render(); var r = $('modal').querySelector('input[value="' + state.reason + '"]'); if (r) r.focus(); }
  });
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-type]');
    if (!b) return;
    state.type = b.getAttribute('data-type');
    openModal();
  });
  $('restartBtn').addEventListener('click', openModal);
  $('optLeft').addEventListener('change', function (e) { state.left = e.target.value; render(); });
  // 맨 위 시안 바에서 시안을 바꾸면 지금 단계를 그대로 다시 그림
  document.addEventListener('sian:change', function () { render(); });
  window.addEventListener('resize', function () { if (state.view === 'all') fitOv(); else fixS2Height(); });

  render();
})();
