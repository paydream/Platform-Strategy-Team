/* 시안 확인용 상단 바 (디자인에 포함되지 않음)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [채택_시안01] [시안02] 탭 · 고른 탭 파랑(#2D62FA)
   · 탭에 마우스를 올리면 시안 설명 한 줄
   · 주소 뒤 #1, #2 로 바로 열기 · 키보드 ←/→ 로 넘기기 · 마지막에 본 시안 기억
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 150)을 내림
   · <head> 에서 불러서 화면이 그려지기 전에 시안 · 여백을 정함 (깜빡임 없음)
   · 12-08: 예전 시안01(Figma 시안 5)은 안 보이게 함 · 예전 시안02 → 채택_시안01
            시안02 = 채택_시안01 복제 (<html data-copy>) · 등장 효과 없음 · 바 오른쪽 [토글 D~H]로 토글 디자인 바꿔 보기 (<html data-tg> · 12-08 A·B·C 뺌)
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 채택_시안01 만 보임 (<html data-sian="2"> 기본값) */
(function () {
  var SIANS = [
    { name: '채택_시안01', desc: 'Figma 시안 6 · 프리미엄 카드 안 [월 결제][연 결제] 토글 · 들어올 때 토글 등장 효과', sian: '2' },
    { name: '시안02', desc: '채택_시안01 복제 · 등장 효과 없음 · 카드 버튼은 프리미엄만 채움(나머지 선) · 오른쪽 [토글 D~H]로 토글 디자인 바꿔 보기', sian: '2', copy: true }
  ];
  var TOGGLES = [
    { id: 'd', desc: 'D 버튼 안 배지 — [연 결제 -31%] · 옆 할인 글자 없음' },
    { id: 'e', desc: 'E 사각 세그먼트 — 둥근 사각 회색 바탕 · 흰 칸 · 초록 할인 배지' },
    { id: 'f', desc: 'F 스위치 (Figma 6663:15796) — 회색 막대 + 검정 동그라미 · "연 결제로 최대 31% 할인" (끄면 글자 회색)' },
    { id: 'g', desc: 'G 스위치 — 검정 스위치 · "연 결제로 최대 31% 할인" (켜면 연 결제 · 끄면 월 결제 · 글자 사라짐)' },
    { id: 'h', desc: 'H 두 줄 세그먼트 — 고른 쪽 흰 칸 · 연 결제 아래 "최대 31% 할인" · 버튼에 금액 · 카드 버튼 모두 채움 · 추천 문구 · 하늘색 빛 번짐은 D 와 같음 (레퍼런스)' }
  ];
  var KEY = 'yesformPricing261208Tab', TKEY = 'yesformPricing261208Toggle';
  var root = document.documentElement;
  function save(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function fit(n) { return Math.max(1, Math.min(SIANS.length, n)); }
  function fitT(t) { for (var i = 0; i < TOGGLES.length; i++) if (TOGGLES[i].id === t) return t; return TOGGLES[0].id; }
  function apply(n) {
    var s = SIANS[n - 1];
    root.setAttribute('data-sian', s.sian);
    if (s.copy) root.setAttribute('data-copy', ''); else root.removeAttribute('data-copy');
  }

  /* 화면이 그려지기 전에 — 시안 · 토글 디자인 · 바 모양 · 내림 여백 */
  var cur = fit(parseInt(location.hash.slice(1), 10) || parseInt(load(KEY), 10) || 1);
  var tg = fitT(load(TKEY));
  apply(cur);
  root.setAttribute('data-tg', tg);
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:150px}html[data-sian]{scroll-padding-top:150px}html[data-sian] .hd{top:40px}' +   /* 바 40 + 고정 헤더 110 — 이 파일을 빼면 헤더 top 0 · 본문 110 으로 돌아감 */
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:1000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:inherit}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94}' +
    '.sian-bar__tab{position:relative;height:28px;padding:0 12px;border:0;border-radius:5px;background:transparent;font:inherit;font-size:13px;line-height:28px;font-weight:600;color:#C9CDD1;cursor:pointer}' +
    '.sian-bar__tab:hover{background:#2E3134;color:#fff}' +
    '.sian-bar__tab.is-on{background:#2D62FA;color:#fff}' +
    '.sian-bar__tip{position:absolute;left:0;top:calc(100% + 6px);padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__tab:hover .sian-bar__tip,.sian-bar__tab:focus-visible .sian-bar__tip{opacity:1}' +
    '.sian-bar__tab:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}' +
    /* 토글 디자인 고르기 — 시안02 일 때만 */
    '.sian-bar__tgs{display:flex;align-items:center;gap:4px;margin-left:12px;padding-left:16px;border-left:1px solid #3A3D40}' +
    'html:not([data-copy]) .sian-bar__tgs{display:none}' +
    '.sian-bar__tgs .sian-bar__tab{min-width:28px;height:24px;padding:0 8px;font-size:12px;line-height:24px}' +
    '.sian-bar__tgs .sian-bar__tab.is-on{background:#fff;color:#1D1F20}';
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
    }).join('') +
      '<div class="sian-bar__tgs" role="group" aria-label="토글 디자인"><span class="sian-bar__label">토글</span>' + TOGGLES.map(function (t) {
        return '<button class="sian-bar__tab" type="button" data-tg="' + t.id + '">' + t.id.toUpperCase() +
          '<span class="sian-bar__tip">' + t.desc + '</span></button>';
      }).join('') + '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
    var tabs = [].slice.call(bar.querySelectorAll('[data-go]'));
    var chips = [].slice.call(bar.querySelectorAll('[data-tg]'));

    function show(n, keepScroll) {
      n = fit(n);
      cur = n;
      apply(n);
      tabs.forEach(function (t, i) {
        var on = i === n - 1;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (location.hash !== '#' + n) history.replaceState(null, '', '#' + n);
      document.title = '예스폼 · 이용요금 · ' + SIANS[n - 1].name;
      save(KEY, n);
      if (!keepScroll) window.scrollTo(0, 0);
    }
    function pickT(t) {
      tg = fitT(t);
      root.setAttribute('data-tg', tg);
      chips.forEach(function (c) {
        var on = c.getAttribute('data-tg') === tg;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      save(TKEY, tg);
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { var n = parseInt(t.getAttribute('data-go'), 10); if (n !== cur) show(n); });
    });
    chips.forEach(function (c) {
      c.addEventListener('click', function () { pickT(c.getAttribute('data-tg')); });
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
    pickT(tg);
  }
})();
