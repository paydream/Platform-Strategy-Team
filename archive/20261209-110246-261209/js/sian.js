/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 정기결제 관리 시안과 같은 바탕)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [시안01] [시안02] [시안03] 탭 · 고른 탭 파랑(#2D62FA)
   · 쿠폰함 쿠폰 카드 안 3개 (12-08 요청: 01 지금 형태 정리 · 02 로고 대신 칩 · 03 혜택 값 먼저 — 세 안 모두 쿠폰번호 한 줄)
   · 탭에 마우스를 올리면 시안 설명 한 줄 · 주소 뒤 #1 · #2 · #3 으로 바로 열기 · 키보드 ←/→ · 마지막에 본 시안 기억
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 151)을 내림 · <head> 에서 불러서 깜빡임 없음
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01 만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '지금 형태 정리 — 쿠폰번호 줄바꿈(이름 위 · 번호 아래) · 여백 4배수' },
    { name: '시안02', desc: '면 카드 + 브랜드 칩 — 회색 면 카드 · 윗줄 왼쪽 검정 칩 · 오른쪽 유효기간 · 6개월 위 · 이용권 이름 아래' },
    { name: '시안03', desc: '혜택 값 먼저 — 브랜드 칩 → 6개월 이용권 → 회색 줄(유효기간 · 쿠폰번호 13 · 줄 맞춤) → 사용하기' }
  ];
  var KEY = 'yesformMypageCoupon1208';
  var root = document.documentElement;
  function save(s) { try { localStorage.setItem(KEY, String(s)); } catch (e) {} }
  function load() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
  function parse(t) { var m = /^#?([1-9])$/.exec(t || ''); return m ? parseInt(m[1], 10) : 0; }
  function clamp(s) { return Math.max(1, Math.min(SIANS.length, s || 1)); }

  var cur = clamp(parse(location.hash) || load() || 1);
  root.setAttribute('data-sian', String(cur));
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:151px}html[data-sian]{scroll-padding-top:151px}html[data-sian] .headerWrap{top:40px}' +   /* 바 40 + 고정 헤더 111 */
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:3000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:"Pretendard Variable",Pretendard,sans-serif}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94;white-space:nowrap}' +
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
    bar.innerHTML = '<span class="sian-bar__label">마이페이지 · 쿠폰함 — 쿠폰 카드</span>' +
      SIANS.map(function (s, i) {
        return '<div class="sian-bar__item"><button class="sian-bar__btn" type="button" data-s="' + (i + 1) + '">' + s.name + '</button>' +
          '<span class="sian-bar__tip">' + s.desc + '</span></div>';
      }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var btns = [].slice.call(bar.querySelectorAll('[data-s]'));

    function show(s) {
      s = clamp(s); cur = s;
      root.setAttribute('data-sian', String(s));
      btns.forEach(function (b) { var on = +b.getAttribute('data-s') === s; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var h = '#' + s;
      if (location.hash !== h) history.replaceState(null, '', h);
      document.title = '예스폼 · 마이페이지 · 쿠폰함 · ' + SIANS[s - 1].name;
      save(s);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-s')); }); });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var m = document.getElementById('cpRegModal'); if (m && !m.hidden) return;
      if (e.key === 'ArrowRight' && cur < SIANS.length) show(cur + 1);
      if (e.key === 'ArrowLeft' && cur > 1) show(cur - 1);
    });
    window.addEventListener('hashchange', function () { var s = parse(location.hash); if (s && s !== cur) show(s); });
    show(cur);
  }
})();
