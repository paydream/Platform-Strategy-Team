/* 시안 확인용 상단 바 (디자인에 포함되지 않음)
   · 높이 40 검정 바(#1D1F20) · 고른 탭 파랑(#2D62FA) · 탭에 마우스를 올리면 시안 설명 한 줄
   · 주소 뒤 #1, #2 로 바로 열기 · 키보드 ←/→ 로 넘기기 (달 탭에 포커스가 있을 때는 달 탭이 먼저) · 마지막에 본 시안 기억
   · 시안마다 다른 부분은 HTML 의 data-sian="1" / "2" — 고른 시안 것만 보임
   · 시안02 모양은 css/sian02.css — 이 파일이 html 에 data-sian-on="2" 를 붙이면 적용됨
   · 모달을 닫은 뒤 다른 시안을 고르면 페이지를 새로 열어 모달을 다시 보여 줌
   · 이 파일을 불러오는 HTML 맨 아래 한 줄을 지우면 바가 빠지고 시안01 만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '머리(제목 · 닫기) + 모달 아래 오늘 다시 보지 않기 · 달 탭 46 · 안내 왼쪽 정렬(달력 아이콘)' },
    { name: '시안02', desc: '머리 없음 · 아래 버튼 두 개(오늘 다시 보지 않기 · 확인) · 달 탭 40 · 안내 가운데(정보 아이콘)' }
  ];
  var KEY = 'yesformModalP13nSian';
  var parts = [].slice.call(document.querySelectorAll('[data-sian]'));
  var root = document.documentElement, dim = document.querySelector('[data-modal]');
  if (!parts.length) return;

  var css = document.createElement('style');
  css.textContent =
    'body{padding-top:40px}.dim{top:40px}' +   /* 바 40 만큼 뒤 화면과 덮개를 내림 — 이 파일을 빼면 원래대로 */
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:1000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:inherit}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94}' +
    '.sian-bar__tab{position:relative;height:28px;padding:0 12px;border:0;border-radius:5px;background:transparent;font:inherit;font-size:13px;line-height:28px;font-weight:600;color:#C9CDD1;cursor:pointer}' +
    '.sian-bar__tab:hover{background:#2E3134;color:#fff}' +
    '.sian-bar__tab.is-on{background:#2D62FA;color:#fff}' +
    '.sian-bar__tip{position:absolute;left:0;top:calc(100% + 6px);padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__tab:hover .sian-bar__tip,.sian-bar__tab:focus-visible .sian-bar__tip{opacity:1}' +
    '.sian-bar__tab:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}';
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.className = 'sian-bar';
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', '시안 선택');
  bar.innerHTML = '<span class="sian-bar__label">개인화 모달</span>' + SIANS.map(function (s, i) {
    return '<button class="sian-bar__tab" type="button" role="tab" data-go="' + (i + 1) + '">' + s.name +
      '<span class="sian-bar__tip">' + s.desc + '</span></button>';
  }).join('');
  document.body.insertBefore(bar, document.body.firstChild);
  var tabs = [].slice.call(bar.querySelectorAll('.sian-bar__tab'));

  function save(n) { try { localStorage.setItem(KEY, String(n)); } catch (e) {} }
  function load() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }

  var cur = 0;
  function show(n) {
    n = Math.max(1, Math.min(SIANS.length, n));
    if (n === cur) return;
    var first = !cur;
    cur = n;
    save(n);
    if (location.hash !== '#' + n) history.replaceState(null, '', '#' + n);
    if (!first && dim && dim.hidden) { location.reload(); return; }   /* 모달을 닫은 뒤라면 새로 열어서 다시 보여 줌 */
    root.setAttribute('data-sian-on', String(n));
    parts.forEach(function (p) { p.hidden = p.getAttribute('data-sian') !== String(n); });
    tabs.forEach(function (t, i) {
      var on = i === n - 1;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    window.dispatchEvent(new Event('resize'));                          /* 목록 높이가 바뀌어서 흐림 · 탭 줄을 다시 맞춤 (js/main.js) */
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { show(parseInt(t.getAttribute('data-go'), 10)); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented) return;                                    /* 달 탭 ←/→ 가 먼저 */
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  });
  window.addEventListener('hashchange', function () {
    var h = parseInt(location.hash.slice(1), 10);
    if (h) show(h);
  });

  show(parseInt(location.hash.slice(1), 10) || load() || 1);
})();
