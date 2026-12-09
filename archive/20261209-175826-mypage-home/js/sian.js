/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 정기결제 관리 · 쿠폰함 시안과 같은 바탕)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [시안01] [시안02] [시안03] · "회원 상태 전환" 탭 5개 — 위 요약 박스 결제 칸 · 헤더 등급이 바뀜 (12-09 요청)
     시안01 = 4묶음 (① 나 | ② 결제 · ③ 이번 달 남은 혜택 · ④ 보유) · 시안02 = 카카오페이 페이포인트 카드 방식
     상태: 연 결제 · 월 결제 · 해지 예정 · 중도 해지 · 무료 회원
   · 고른 탭 파랑(#2D62FA) · 시안 탭에 마우스를 올리면 설명 한 줄 · 주소 뒤 #1-year · #2-free 처럼 바로 열기
   · 키보드 ←/→ 시안 넘기기 (상태는 그대로) · 마지막에 본 화면 기억
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 151)을 내림 · <head> 에서 불러서 깜빡임 없음
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01 "연 결제"만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '4묶음 — ① 나 | ② 결제 · ③ 이번 달 남은 혜택 · ④ 보유 (흰 카드)' },
    { name: '시안02', desc: '로고 카드 — 요금제 이름 + 꺽쇠 · 결제 일정 한 줄 · 로고 색 그라데이션 카드 3개' },
    { name: '시안03', desc: '진행 막대 카드 — 시안02 와 같고 카드만 로고 · 값 · 남은 비율 막대' }
  ];
  var STATES = [
    { key: 'year', name: '연 결제' }, { key: 'month', name: '월 결제' },
    { key: 'cancel', name: '해지 예정' }, { key: 'early', name: '중도 해지' }, { key: 'free', name: '무료 회원' }
  ];
  var KEY = 'yesformMypageHome1209b';
  var root = document.documentElement;
  function idx(k) { for (var i = 0; i < STATES.length; i++) if (STATES[i].key === k) return i; return -1; }
  function save(s, k) { try { localStorage.setItem(KEY, s + '-' + k); } catch (e) {} }
  function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function parse(t) { var m = /^#?([123])(?:-(year|month|cancel|early|free))?$/.exec(t || ''); return m ? { s: +m[1], k: m[2] || null } : null; }

  /* 화면이 그려지기 전에 — 시안 · 상태 · 바 모양 · 내림 여백 */
  var saved = parse(load()) || { s: 1, k: 'year' };
  var fromHash = parse(location.hash);
  var cur = { s: fromHash ? fromHash.s : saved.s, k: (fromHash && fromHash.k) || saved.k || 'year' };
  root.setAttribute('data-sian', String(cur.s));
  root.setAttribute('data-st', cur.k);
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
    bar.innerHTML = '<span class="sian-bar__label">마이페이지 · 첫 화면</span>' +
      SIANS.map(function (x, i) {
        return '<div class="sian-bar__item"><button class="sian-bar__btn" type="button" data-s="' + (i + 1) + '">' + x.name + '</button>' +
          '<span class="sian-bar__tip">' + x.desc + '</span></div>';
      }).join('') +
      '<span class="sian-bar__sep" aria-hidden="true"></span><span class="sian-bar__label">회원 상태 전환</span>' +
      STATES.map(function (p) { return '<button class="sian-bar__btn" type="button" data-k="' + p.key + '">' + p.name + '</button>'; }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var sBtns = [].slice.call(bar.querySelectorAll('[data-s]'));
    var kBtns = [].slice.call(bar.querySelectorAll('[data-k]'));

    function show(s, k) {
      s = Math.max(1, Math.min(SIANS.length, s || 1));
      if (idx(k) < 0) k = 'year';
      cur = { s: s, k: k };
      root.setAttribute('data-sian', String(s));
      root.setAttribute('data-st', k);
      sBtns.forEach(function (b) { var on = +b.getAttribute('data-s') === s; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      kBtns.forEach(function (b) { var on = b.getAttribute('data-k') === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var h = '#' + s + '-' + k;
      if (location.hash !== h) history.replaceState(null, '', h);
      document.title = '예스폼 · 마이페이지 · 첫 화면 · ' + SIANS[s - 1].name + ' · ' + STATES[idx(k)].name;
      save(s, k);
      document.dispatchEvent(new CustomEvent('mh:state', { detail: k }));   /* js/home.js — 헤더 등급 */
    }

    sBtns.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-s'), cur.k); }); });
    kBtns.forEach(function (b) { b.addEventListener('click', function () { show(cur.s, b.getAttribute('data-k')); }); });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight' && cur.s < SIANS.length) show(cur.s + 1, cur.k);
      if (e.key === 'ArrowLeft' && cur.s > 1) show(cur.s - 1, cur.k);
    });
    window.addEventListener('hashchange', function () {
      var h = parse(location.hash);
      if (h && (h.s !== cur.s || (h.k && h.k !== cur.k))) show(h.s, h.k || cur.k);
    });
    show(cur.s, cur.k);
  }
})();
