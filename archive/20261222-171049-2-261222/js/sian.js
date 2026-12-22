/* 시안 확인용 바 (디자인에 들어가지 않음)
   index.html 의 <script src="js/sian.js"> 한 줄을 지우면 바가 빠지고 시안01 이 보입니다.
   [시안01] [시안02] 탭 · 마우스를 올리면 한 줄 설명 · 주소 뒤 #1 · #2 로 바로 열기 · 키보드 ← / → · 마지막에 본 시안 기억 */
(function () {
  var SIANS = [
    { t: '시안01', d: '볼드 이탤릭 + 날아오는 화면 (참고: 사람인 × 클래스101)' },
    { t: '시안02', d: '메탈 헤드라인 + 유리 배지 + 포인트 카드 (참고: 해커스 AI 레벨테스트)' }
  ];
  var KEY = 'wtSian', root = document.documentElement, cur = 1, bar = null;
  var h = parseInt((location.hash || '').slice(1), 10);
  if (h >= 1 && h <= SIANS.length) cur = h;
  else { try { var s = parseInt(localStorage.getItem(KEY), 10); if (s >= 1 && s <= SIANS.length) cur = s; } catch (e) {} }
  root.setAttribute('data-sian', cur);
  root.style.setProperty('--bar-h', '40px');

  var css = document.createElement('style');
  css.textContent =
    '.sianbar{position:sticky;top:0;z-index:40;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;box-sizing:border-box;background:#1D1F20;font-family:"Pretendard",system-ui,sans-serif}' +
    '.sianbar b{margin-right:8px;font-size:12px;font-weight:600;color:#8A8F94;white-space:nowrap}' +
    '.sianbar button{height:28px;padding:0 12px;border:0;border-radius:5px;background:#2E3134;font:inherit;font-size:13px;font-weight:600;color:#C9CDD1;cursor:pointer;white-space:nowrap}' +
    '.sianbar button:hover{color:#fff}' +
    '.sianbar button.is-on{background:#2D62FA;color:#fff}' +
    '.sianbar button::after{content:attr(data-tip);position:absolute;left:16px;top:calc(100% + 8px);display:none;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:6px 10px;border-radius:5px;background:#111;font-size:12px;line-height:18px;font-weight:500;color:#fff;white-space:normal;text-align:left;pointer-events:none}' +
    '.sianbar button:hover::after,.sianbar button:focus-visible::after{display:block}' +
    '@media (hover:none){.sianbar button:hover::after{display:none}}';   /* 숨어 있을 때는 자리도 차지하지 않게 (휴대폰 가로 넘침 방지) */
  (document.head || root).appendChild(css);

  function set(n) {
    if (n < 1 || n > SIANS.length) return;
    cur = n; root.setAttribute('data-sian', n);
    try { localStorage.setItem(KEY, n); } catch (e) {}
    try { history.replaceState(null, '', '#' + n); } catch (e) {}
    if (bar) [].forEach.call(bar.querySelectorAll('button'), function (b, i) { var on = i + 1 === n; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  }
  function build() {
    bar = document.createElement('div');
    bar.className = 'sianbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '시안');
    bar.innerHTML = '<b>워크툴 이벤트</b>' + SIANS.map(function (x, i) { return '<button type="button" data-tip="' + x.d + '">' + x.t + '</button>'; }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set([].indexOf.call(bar.querySelectorAll('button'), b) + 1); });
    set(cur);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
  document.addEventListener('keydown', function (e) {
    var t = e.target, tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector('[role=dialog]:not([hidden])') && document.querySelector('[role=dialog]:not([hidden])').offsetParent) return;   /* 모달이 열려 있으면 넘기지 않음 */
    if (e.key === 'ArrowLeft') set(cur - 1); else if (e.key === 'ArrowRight') set(cur + 1);
  });
  window.addEventListener('hashchange', function () { var n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= SIANS.length) set(n); });
})();
