/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 마이페이지 시안들과 같은 바)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [시안01] ~ [시안04] 탭 · 고른 탭 파랑(#2D62FA)
   · 탭에 마우스를 올리면 시안 설명 한 줄 · 주소 뒤 #1 ~ #4 로 바로 열기 · 키보드 ←/→ · 마지막에 본 시안 기억
   · 바 높이 40 만큼 원본의 조건 바(top 40)와 본문(위 40)을 내림 · <head> 에서 불러서 깜빡임 없음
   · 시안을 바꾸면 'sian:change' 를 알려서 모달을 다시 그림 (js/cancel.js)
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01(원본) 만 보임 */
(function () {
  /* 12-11: 시안01 삭제 · 시안04 새로 — 바에는 시안02 · 03 · 04 (번호 n 은 그대로 · #2 · #3 으로 열기 · 다른 번호는 시안02 로) */
  /* 12-11: 바에 보이는 이름만 01 · 02 · 03 으로 바꿈 (안쪽 번호 n · 주소 #2 · #3 · #4 · CSS data-sian 은 그대로) */
  var SIANS = [
    { n: 2, name: '시안01', desc: 'Figma 이용 안내 + 개선 — 위쪽 하늘색 그라데이션 · 아낀 금액 크게 + 동전 그래픽 · 이용 내역 흰 띠 · 혜택 그래픽 3칸' },
    { n: 3, name: '시안02', desc: 'Figma 아래 꽉 찬 버튼 2개 — 안쪽 좌우 32 · 혜택은 새 목록형(아이콘 · 이름 · 남은 양)' },
    { n: 4, name: '시안03', desc: 'Figma 65:3057 — 폭 380 · 흰 상자 2개(절약 금액 / 혜택 + 바로가기) · 2단계는 시안01, 3단계 표는 시안02 와 같음' }
  ];
  function idx(s) { for (var i = 0; i < SIANS.length; i++) if (SIANS[i].n === s) return i; return -1; }
  var KEY = 'yesformCancelModal1210';
  var root = document.documentElement;
  function save(s) { try { localStorage.setItem(KEY, String(s)); } catch (e) {} }
  function load() { try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; } }
  function parse(t) { var m = /^#?([1-9])$/.exec(t || ''); return m ? parseInt(m[1], 10) : 0; }
  function clamp(s) { return idx(s) >= 0 ? s : SIANS[0].n; }

  var cur = clamp(parse(location.hash) || load());
  root.setAttribute('data-sian', String(cur));
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:40px}html[data-sian]{scroll-padding-top:101px}html[data-sian] .proto-bar{top:40px}' +   /* 바 40 + 조건 바 61 */
    'html[data-sian] .stage{min-height:calc(100vh - 101px)}' +
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:3000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:"Pretendard Variable",Pretendard,sans-serif;overflow-x:auto}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94;white-space:nowrap}' +
    '.sian-bar__item{position:relative}' +
    '.sian-bar__btn{display:flex;align-items:center;height:28px;padding:0 12px;border:0;border-radius:5px;background:#2E3134;font:inherit;font-size:13px;line-height:1;font-weight:600;color:#C9CDD1;white-space:nowrap;cursor:pointer}' +
    '.sian-bar__btn:hover{color:#fff}' +
    '.sian-bar__btn.is-on{background:#2D62FA;color:#fff;cursor:default}' +
    '.sian-bar__btn:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}' +
    '.sian-bar__tip{position:fixed;margin-top:6px;padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__item:hover .sian-bar__tip{opacity:1}';
  document.head.appendChild(css);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  function build() {
    var bar = document.createElement('div');
    bar.className = 'sian-bar';
    bar.setAttribute('aria-label', '시안 선택');
    bar.innerHTML = '<span class="sian-bar__label">멤버십 해지 모달</span>' +
      SIANS.map(function (s, i) {
        return '<div class="sian-bar__item"><button class="sian-bar__btn" type="button" data-s="' + s.n + '">' + s.name + '</button>' +
          '<span class="sian-bar__tip">' + s.desc + '</span></div>';
      }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var btns = [].slice.call(bar.querySelectorAll('[data-s]'));

    function show(s) {
      s = clamp(s);
      var changed = s !== cur || !bar.getAttribute('data-ready');
      cur = s;
      root.setAttribute('data-sian', String(s));
      btns.forEach(function (b) { var on = +b.getAttribute('data-s') === s; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var h = '#' + s;
      if (location.hash !== h) history.replaceState(null, '', h);
      document.title = '해지 모달 · ' + SIANS[idx(s)].name;
      save(s);
      bar.setAttribute('data-ready', '1');
      if (changed) document.dispatchEvent(new CustomEvent('sian:change', { detail: s }));
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-s')); }); });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var k = idx(cur);
      if (e.key === 'ArrowRight' && k < SIANS.length - 1) show(SIANS[k + 1].n);
      if (e.key === 'ArrowLeft' && k > 0) show(SIANS[k - 1].n);
    });
    window.addEventListener('hashchange', function () { var s = parse(location.hash); if (s && idx(s) >= 0 && s !== cur) show(s); });
    show(cur);
  }
})();
