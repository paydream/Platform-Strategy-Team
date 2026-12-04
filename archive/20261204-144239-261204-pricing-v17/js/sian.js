/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 261130 과 같은 모양)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [시안01] [시안02] [시안03] 탭 · 고른 탭 파랑(#2D62FA)
   · 탭에 마우스를 올리면 시안 설명 한 줄
   · 주소 뒤 #1, #2, #3 으로 바로 열기 · 키보드 ←/→ 로 넘기기
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 150)을 내림
   · <head> 에서 불러서 화면이 그려지기 전에 시안 · 여백을 정함 (깜빡임 없음)
   · 시안마다 다른 구역은 class="sv sv--1" / "sv sv--2 sv--3" — 고른 시안 것만 보임 (css/style.css)
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01 만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '혜택 묶음형 · 카드 306 · 혜택을 묶음으로 · 추가 혜택 초록 체크' },
    { name: '시안02', desc: '블루 배경 · 카드 300 · 위 칸 회색 · 업무 도구 아이콘' },
    { name: '시안03', desc: '파스텔 배경 · 시안02 와 같은 카드' },
    { name: '시안04', desc: '화이트 비교형 · 넓은 여백 · 연속형 플랜 · 결제 주기 선택' },
    { name: '시안05', desc: '네이버웍스형 · 은은한 흐르는 배경 · 분리형 카드 · 상세 비교 · 함께 쓰는 서비스' }
  ];
  var KEY = 'yesformPricing261204SianV13';
  var root = document.documentElement;
  function save(n) { try { localStorage.setItem(KEY, String(n)); } catch (e) {} }
  function load() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
  function fit(n) { return Math.max(1, Math.min(SIANS.length, n)); }

  /* 화면이 그려지기 전에 — 시안 번호 · 바 모양 · 내림 여백 */
  var cur = fit(parseInt(location.hash.slice(1), 10) || 1);   /* 기본은 항상 시안01 · 주소 뒤 #2~#4 로 연 경우만 해당 시안 (마지막에 본 시안 기억 안 함) */
  root.setAttribute('data-sian', String(cur));
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:150px}html[data-sian]{scroll-padding-top:150px}html[data-sian] .hd{top:40px}' +   /* 우선순위를 높여 CSS 파일 순서와 상관없이 적용 */   /* 바 40 + 고정 헤더 110 — 이 파일을 빼면 헤더 top 0 · 본문 110 으로 돌아감 */
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:1000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:inherit}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94}' +
    '.sian-bar__tab{position:relative;height:28px;padding:0 12px;border:0;border-radius:5px;background:transparent;font:inherit;font-size:13px;line-height:28px;font-weight:600;color:#C9CDD1;cursor:pointer}' +
    '.sian-bar__tab:hover{background:#2E3134;color:#fff}' +
    '.sian-bar__tab.is-on{background:#2D62FA;color:#fff}' +
    '.sian-bar__tip{position:absolute;left:0;top:calc(100% + 6px);padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__tab:hover .sian-bar__tip,.sian-bar__tab:focus-visible .sian-bar__tip{opacity:1}' +
    '.sian-bar__tab:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}';
  document.head.appendChild(css);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  function build() {
    var bar = document.createElement('div');
    bar.className = 'sian-bar';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', '시안 선택');
    bar.innerHTML = '<span class="sian-bar__label">이용요금</span>' + SIANS.map(function (s, i) {
      return '<button class="sian-bar__tab" type="button" role="tab" data-go="' + (i + 1) + '">' + s.name +
        '<span class="sian-bar__tip">' + s.desc + '</span></button>';
    }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var tabs = [].slice.call(bar.querySelectorAll('.sian-bar__tab'));

    function show(n, keepScroll) {
      n = fit(n);
      cur = n;
      root.setAttribute('data-sian', String(n));
      tabs.forEach(function (t, i) {
        var on = i === n - 1;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (location.hash !== '#' + n) history.replaceState(null, '', '#' + n);
      document.title = '예스폼 · 이용요금 · 시안0' + n;
      if (!keepScroll) window.scrollTo(0, 0);
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { var n = parseInt(t.getAttribute('data-go'), 10); if (n !== cur) show(n); });
    });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight' && cur < SIANS.length) show(cur + 1);
      if (e.key === 'ArrowLeft' && cur > 1) show(cur - 1);
    });
    window.addEventListener('hashchange', function () {
      var h = parseInt(location.hash.slice(1), 10);
      if (h && h !== cur) show(h);
    });

    show(cur, true);
  }
})();
