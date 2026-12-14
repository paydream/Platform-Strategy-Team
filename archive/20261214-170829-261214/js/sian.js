/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 이용요금 · 멤버십 결제 시안과 같은 바탕)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · 왼쪽 [시안01] 탭 (12-08 요청: 시안01 만 진행 · 시안02 숨김) · 오른쪽 "시안 상태 전환" 탭 4개 (12-08 요청: 드롭다운 대신 탭)
     상태: 약정 중 · 약정 만료 · 해지 예정 · 중도 해지 (12-08 요청: 연 · 월 결제 상관없이)
   · 고른 탭 파랑(#2D62FA) · 안 고른 탭 진한 회색(#2E3134) · 묶음 사이 세로선
   · 시안01 = 3칸 띠 (위 검정 선 · 칸 사이 세로선) · 시안02 = 왼쪽 요금제 카드 + 오른쪽 2줄 — 다른 부분은 같음
   · 시안 탭에 마우스를 올리면 시안 설명 한 줄
   · 주소 뒤 #1-active · #2-early 처럼 바로 열기 (#1, #2 만 적으면 지금 상태 그대로)
   · 키보드 ←/→ 시안 넘기기 (상태는 그대로) · 마지막에 본 화면 기억
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 151)을 내림 · <head> 에서 불러서 깜빡임 없음
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01 "약정 중" 화면만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '3칸 상자 — 둘레 선 · 칸 사이 짧은 세로선' }
    /* 12-08 요청: 시안01 만 진행 — 시안02 탭 숨김 (CSS 는 regular.css 에 남겨 둠 · 다시 보려면 아래 줄 주석을 풀기)
    , { name: '시안02', desc: 'PC 2칸 카드 — 왼쪽 요금제 카드(하늘색 그라데이션 · 멤버십 기간 포함) + 오른쪽 흰 카드' } */
  ];
  var STATES = [                                     /* 12-08 요청: 연 · 월 결제 상관없이 약정 상태만 */
    { key: 'active', name: '약정 중' },
    { key: 'expired', name: '약정 만료' },
    { key: 'cancel', name: '해지 예정' },
    { key: 'early', name: '중도 해지' }
  ];
  var TYPES = [                                      /* 12-14 · 기획: 회원 유형 (신규 정기결제 · 기존 월정액 = 개편 전 요금) */
    { key: 'new', name: '신규 정기결제' },
    { key: 'legacy', name: '기존 월정액' }
  ];
  var KEY = 'yesformMypageRegular1214';
  var root = document.documentElement;
  function idx(k) { for (var i = 0; i < STATES.length; i++) if (STATES[i].key === k) return i; return -1; }
  function save(s, k, t) { try { localStorage.setItem(KEY, s + '-' + k + (t === 'legacy' ? '-legacy' : '')); } catch (e) {} }
  function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function parse(t) {
    var m = /^#?([12])(?:-(active|expired|cancel|early))?(?:-(legacy))?$/.exec(t || '');
    return m ? { s: parseInt(m[1], 10), k: m[2] || null, t: m[3] ? 'legacy' : null } : null;
  }

  /* 화면이 그려지기 전에 — 시안 · 상태 · 바 모양 · 내림 여백 */
  var saved = parse(load()) || { s: 1, k: 'active', t: null };
  var fromHash = parse(location.hash);
  var cur = { s: fromHash ? fromHash.s : saved.s, k: (fromHash && fromHash.k) || saved.k || 'active', t: fromHash ? (fromHash.t || 'new') : (saved.t || 'new') };
  cur.s = Math.max(1, Math.min(SIANS.length, cur.s));   /* 숨긴 시안 번호(#2 등)로 열어도 시안01 로 */
  root.setAttribute('data-sian', String(cur.s));
  root.setAttribute('data-st', cur.k);
  root.setAttribute('data-type', cur.t);
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:151px}html[data-sian]{scroll-padding-top:151px}html[data-sian] .headerWrap{top:40px}' +   /* 바 40 + 고정 헤더 111 */
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:3000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:"Pretendard Variable",Pretendard,sans-serif}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94;white-space:nowrap}' +
    '.sian-bar__sep{flex:none;width:1px;height:20px;margin:0 10px;background:#3A3D40}' +
    '.sian-bar__item{position:relative}' +
    '.sian-bar__btn{display:flex;align-items:center;height:28px;padding:0 12px;border:0;border-radius:5px;background:#2E3134;font:inherit;font-size:13px;line-height:1;font-weight:600;color:#C9CDD1;white-space:nowrap;cursor:pointer}' +
    '.sian-bar__btn:hover{color:#fff}' +
    '.sian-bar__btn.is-on{background:#2D62FA;color:#fff;cursor:default}' +
    '.sian-bar__btn:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}' +
    '.sian-bar__tip{position:absolute;left:0;top:calc(100% + 6px);padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__item:hover .sian-bar__tip{opacity:1}';
  document.head.appendChild(css);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  function build() {
    var bar = document.createElement('div');
    bar.className = 'sian-bar';
    bar.setAttribute('aria-label', '시안 선택');
    bar.innerHTML = '<span class="sian-bar__label">마이페이지 · 정기결제 관리</span>' +
      SIANS.map(function (s, i) {
        return '<div class="sian-bar__item"><button class="sian-bar__btn" type="button" data-s="' + (i + 1) + '">' + s.name + '</button>' +
          '<span class="sian-bar__tip">' + s.desc + '</span></div>';
      }).join('') +
      '<span class="sian-bar__sep" aria-hidden="true"></span><span class="sian-bar__label">회원 유형</span>' +
      TYPES.map(function (p) {
        return '<button class="sian-bar__btn" type="button" data-t="' + p.key + '">' + p.name + '</button>';
      }).join('') +
      '<span class="sian-bar__sep" aria-hidden="true"></span><span class="sian-bar__label">시안 상태 전환</span>' +
      STATES.map(function (p) {
        return '<button class="sian-bar__btn" type="button" data-k="' + p.key + '">' + p.name + '</button>';
      }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var sBtns = [].slice.call(bar.querySelectorAll('[data-s]'));
    var kBtns = [].slice.call(bar.querySelectorAll('[data-k]'));
    var tBtns = [].slice.call(bar.querySelectorAll('[data-t]'));

    function show(s, k, first, t) {
      s = Math.max(1, Math.min(SIANS.length, s));
      if (idx(k) < 0) k = cur.k;
      t = t === 'legacy' || t === 'new' ? t : cur.t;
      var stChanged = k !== cur.k || t !== cur.t;
      cur = { s: s, k: k, t: t };
      root.setAttribute('data-type', t);
      tBtns.forEach(function (b) { var on = b.getAttribute('data-t') === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      root.setAttribute('data-sian', String(s));
      root.setAttribute('data-st', k);
      sBtns.forEach(function (b) { var on = +b.getAttribute('data-s') === s; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      kBtns.forEach(function (b) { var on = b.getAttribute('data-k') === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var h = '#' + s + '-' + k + (t === 'legacy' ? '-legacy' : '');
      if (location.hash !== h) history.replaceState(null, '', h);
      document.title = '예스폼 · 마이페이지 · 정기결제 관리 · ' + SIANS[s - 1].name + ' · ' + (t === 'legacy' ? '기존 월정액' : '신규 정기결제') + ' · ' + STATES[idx(k)].name;
      save(s, k, t);
      if (stChanged || first) document.dispatchEvent(new CustomEvent('rg:state'));   /* js/regular.js — 상태가 바뀌면 해지 예정 등 표시를 처음으로 (시안만 바꾸면 그대로) */
      if (stChanged && !first) window.scrollTo(0, 0);
    }

    sBtns.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-s'), cur.k); }); });
    kBtns.forEach(function (b) { b.addEventListener('click', function () { show(cur.s, b.getAttribute('data-k')); }); });
    tBtns.forEach(function (b) { b.addEventListener('click', function () { show(cur.s, 'active', false, b.getAttribute('data-t')); }); });   /* 유형을 바꾸면 약정 중부터 (기획과 같음) */
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var m = document.getElementById('rgModal'); if (m && !m.hidden) return;
      if (e.key === 'ArrowRight' && cur.s < SIANS.length) show(cur.s + 1, cur.k);
      if (e.key === 'ArrowLeft' && cur.s > 1) show(cur.s - 1, cur.k);
    });
    document.addEventListener('rg:go', function (e) { e.preventDefault(); show(cur.s, e.detail); });   /* js/regular.js — 화면 안 버튼(해지 · 해지 취소)으로 상태가 바뀔 때 탭도 같이 */
    window.addEventListener('hashchange', function () {
      var h = parse(location.hash);
      if (h && (h.s !== cur.s || (h.k && h.k !== cur.k) || (h.t || 'new') !== cur.t)) show(h.s, h.k || cur.k, false, h.t || 'new');
    });

    show(cur.s, cur.k, true, cur.t);
  }
})();
