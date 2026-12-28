/* 시안 확인용 상단 바 (디자인에 포함되지 않음) · 이 파일을 불러오는 줄을 지우면 바가 빠짐 */
(function () {
  var TABS = [['index.html', '문구 재구성안'], ['before.html', '기존 문구 (v22)'], ['changes.html', '변경 내역']];
  var root = document.documentElement, here = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  if (!TABS.some(function (t) { return t[0] === here; })) here = 'index.html';
  root.setAttribute('data-sian', '2');
  var css = document.createElement('style');
  css.textContent = 'html[data-sian] body{padding-top:150px}html[data-sian]{scroll-padding-top:150px}html[data-sian] .hd{top:40px}' +
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:1000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20}' +
    '.sian-bar span{margin-right:6px;font-size:12px;font-weight:600;color:#A5AAB0}' +
    '.sian-bar a{height:28px;padding:0 12px;border-radius:5px;font-size:13px;line-height:28px;font-weight:600;color:#C9CDD1;text-decoration:none}' +
    '.sian-bar a:hover{background:#2E3134;color:#fff}.sian-bar a[aria-current]{background:#2D62FA;color:#fff}';
  document.head.appendChild(css);
  function build() {
    var bar = document.createElement('nav');
    bar.className = 'sian-bar'; bar.setAttribute('aria-label', '시안 선택');
    bar.innerHTML = '<span>이용요금</span>' + TABS.map(function (t) { return '<a href="' + t[0] + '"' + (t[0] === here ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
