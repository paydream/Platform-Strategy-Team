/* 시안 확인용 상단 바 (디자인에 포함되지 않음 · 이용요금 261204 와 같은 모양 + 요금제 드롭다운)
   · 화면 맨 위 높이 40 검정 바(#1D1F20) · [시안01 ▾] [시안02 ▾] 탭 · 고른 탭 파랑(#2D62FA)
   · 탭을 누르면 드롭다운 [베이직] [프리미엄] [비즈니스] — 고르면 그 화면으로 바뀜
   · 탭에 마우스를 올리면 시안 설명 한 줄 · 고른 탭에는 지금 요금제 이름이 붙음
   · 주소 뒤 #1-basic, #2-premium 처럼 바로 열기 (#1, #2 만 적으면 지금 요금제 그대로)
   · 키보드 ←/→ 시안 넘기기 (요금제는 그대로) · 드롭다운 안에서 ↑/↓ · Esc 닫기 · 마지막에 본 화면 기억
   · 바 높이 40 만큼 헤더(top 40)와 본문(위 150)을 내림 · <head> 에서 불러서 깜빡임 없음
   · 이 파일을 불러오는 <head> 안 한 줄을 지우면 바가 빠지고 시안01 프리미엄만 보임 */
(function () {
  var SIANS = [
    { name: '시안01', desc: '요금제 상자 파란 테두리 + 라디오 · 이용 정보가 상자 안에' },
    { name: '시안02', desc: '요금제 상자 연한 파랑 바탕 · 이용 및 결제 정보를 따로 묶음' }
  ];
  var PLANS = [
    { key: 'basic', name: '베이직' },
    { key: 'premium', name: '프리미엄' },
    { key: 'business', name: '비즈니스' }
  ];
  var KEY = 'yesformPay1204';
  var root = document.documentElement;
  function planIdx(k) { for (var i = 0; i < PLANS.length; i++) if (PLANS[i].key === k) return i; return -1; }
  function save(s, p) { try { localStorage.setItem(KEY, s + '-' + p); } catch (e) {} }
  function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function parse(t) {
    var m = /^#?([12])(?:-(basic|premium|business))?(?:-done)?$/.exec(t || '');   /* -done = 결제완료 (처음 열 때는 결제 화면부터) */
    return m ? { s: parseInt(m[1], 10), p: m[2] || null } : null;
  }

  /* 화면이 그려지기 전에 — 시안 · 요금제 · 바 모양 · 내림 여백 */
  var saved = parse(load()) || { s: 1, p: 'premium' };
  var fromHash = parse(location.hash);
  var cur = { s: fromHash ? fromHash.s : saved.s, p: (fromHash && fromHash.p) || saved.p || 'premium' };
  root.setAttribute('data-sian', String(cur.s));
  root.setAttribute('data-plan', cur.p);
  var css = document.createElement('style');
  css.textContent =
    'html[data-sian] body{padding-top:150px}html[data-sian]{scroll-padding-top:150px}html[data-sian] .hd{top:40px}' +   /* 바 40 + 고정 헤더 110 */
    'html[data-sian] .pay{min-height:max(790px,calc(100vh - 150px))}' +
    '.sian-bar{position:fixed;left:0;right:0;top:0;z-index:1000;display:flex;align-items:center;gap:6px;height:40px;padding:0 16px;background:#1D1F20;font-family:inherit}' +
    '.sian-bar__label{margin-right:6px;font-size:12px;line-height:16px;font-weight:600;color:#8A8F94}' +
    '.sian-bar__item{position:relative}' +
    '.sian-bar__tab{display:flex;align-items:center;gap:4px;height:28px;padding:0 10px 0 12px;border:0;border-radius:5px;background:transparent;font:inherit;font-size:13px;line-height:28px;font-weight:600;color:#C9CDD1;cursor:pointer}' +
    '.sian-bar__tab:hover{background:#2E3134;color:#fff}' +
    '.sian-bar__tab.is-on{background:#2D62FA;color:#fff}' +
    '.sian-bar__plan{font-weight:500;opacity:.85}' +
    '.sian-bar__caret{width:10px;height:10px;transition:transform .15s}' +
    '.sian-bar__item.is-open .sian-bar__caret{transform:rotate(180deg)}' +
    '.sian-bar__tip{position:absolute;left:0;top:calc(100% + 6px);padding:4px 8px;border-radius:4px;background:#1D1F20;font-size:12px;line-height:16px;font-weight:500;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.sian-bar__item:not(.is-open) .sian-bar__tab:hover .sian-bar__tip{opacity:1}' +
    '.sian-bar__menu{position:absolute;left:0;top:calc(100% + 6px);min-width:132px;padding:4px;border-radius:6px;background:#1D1F20;box-shadow:0 4px 16px rgba(0,0,0,.24)}' +
    '.sian-bar__menu[hidden]{display:none}' +
    '.sian-bar__opt{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;height:32px;padding:0 10px;border:0;border-radius:4px;background:transparent;font:inherit;font-size:13px;line-height:32px;font-weight:500;color:#C9CDD1;text-align:left;cursor:pointer}' +
    '.sian-bar__opt:hover,.sian-bar__opt:focus-visible{background:#2E3134;color:#fff;outline:0}' +
    '.sian-bar__opt.is-on{color:#fff;font-weight:600}' +
    '.sian-bar__opt.is-on::after{content:"";width:6px;height:6px;border-radius:50%;background:#2D62FA}' +
    '.sian-bar__tab:focus-visible{outline:2px solid #7DA2FF;outline-offset:1px}';
  document.head.appendChild(css);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  function build() {
    var CARET = '<svg class="sian-bar__caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var bar = document.createElement('div');
    bar.className = 'sian-bar';
    bar.setAttribute('aria-label', '시안 선택');
    bar.innerHTML = '<span class="sian-bar__label">멤버십 결제</span>' + SIANS.map(function (s, i) {
      return '<div class="sian-bar__item" data-s="' + (i + 1) + '">' +
        '<button class="sian-bar__tab" type="button" aria-haspopup="menu" aria-expanded="false">' + s.name +
        '<span class="sian-bar__plan"></span>' + CARET + '<span class="sian-bar__tip">' + s.desc + '</span></button>' +
        '<div class="sian-bar__menu" role="menu" hidden>' + PLANS.map(function (p) {
          return '<button class="sian-bar__opt" type="button" role="menuitemradio" data-p="' + p.key + '">' + p.name + '</button>';
        }).join('') + '</div></div>';
    }).join('');
    document.body.insertBefore(bar, document.body.firstChild);
    var items = [].slice.call(bar.querySelectorAll('.sian-bar__item'));

    function close() {
      items.forEach(function (it) {
        it.classList.remove('is-open');
        it.querySelector('.sian-bar__menu').hidden = true;
        it.querySelector('.sian-bar__tab').setAttribute('aria-expanded', 'false');
      });
    }
    function open(it) {
      close();
      it.classList.add('is-open');
      it.querySelector('.sian-bar__menu').hidden = false;
      it.querySelector('.sian-bar__tab').setAttribute('aria-expanded', 'true');
      var on = it.querySelector('.sian-bar__opt.is-on') || it.querySelector('.sian-bar__opt');
      on.focus();
    }

    function show(s, p, keepScroll) {
      s = Math.max(1, Math.min(SIANS.length, s));
      if (planIdx(p) < 0) p = cur.p;
      var changed = s !== cur.s || p !== cur.p || root.hasAttribute('data-step');
      cur = { s: s, p: p };
      root.removeAttribute('data-step');                 /* 탭 · 요금제를 고르면 결제완료에서 결제 화면으로 돌아옴 */
      root.setAttribute('data-sian', String(s));
      root.setAttribute('data-plan', p);
      items.forEach(function (it, i) {
        var on = i === s - 1;
        it.querySelector('.sian-bar__tab').classList.toggle('is-on', on);
        it.querySelector('.sian-bar__plan').textContent = on ? ' · ' + PLANS[planIdx(p)].name : '';
        [].forEach.call(it.querySelectorAll('.sian-bar__opt'), function (o) {
          var sel = on && o.getAttribute('data-p') === p;
          o.classList.toggle('is-on', sel);
          o.setAttribute('aria-checked', sel ? 'true' : 'false');
        });
      });
      var h = '#' + s + '-' + p;
      if (location.hash !== h) history.replaceState(null, '', h);
      document.title = '예스폼 · 멤버십 결제 · ' + SIANS[s - 1].name + ' · ' + PLANS[planIdx(p)].name;
      save(s, p);
      if (changed && !keepScroll) window.scrollTo(0, 0);
    }

    items.forEach(function (it) {
      var s = parseInt(it.getAttribute('data-s'), 10);
      it.querySelector('.sian-bar__tab').addEventListener('click', function (e) {
        e.stopPropagation();
        if (it.classList.contains('is-open')) close(); else open(it);
      });
      [].forEach.call(it.querySelectorAll('.sian-bar__opt'), function (o) {
        o.addEventListener('click', function (e) {
          e.stopPropagation();
          close();
          show(s, o.getAttribute('data-p'));
          it.querySelector('.sian-bar__tab').focus();
        });
      });
    });
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      var openItem = bar.querySelector('.sian-bar__item.is-open');
      if (e.key === 'Escape' && openItem) { close(); openItem.querySelector('.sian-bar__tab').focus(); return; }
      if (openItem && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {      /* 드롭다운 안에서 위 · 아래 */
        var opts = [].slice.call(openItem.querySelectorAll('.sian-bar__opt'));
        var i = opts.indexOf(document.activeElement);
        opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
        e.preventDefault(); return;
      }
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight' && cur.s < SIANS.length) show(cur.s + 1, cur.p);
      if (e.key === 'ArrowLeft' && cur.s > 1) show(cur.s - 1, cur.p);
    });
    window.addEventListener('hashchange', function () {
      if (/-done$/.test(location.hash)) return;           /* 결제완료 앞뒤 이동은 js/main.js 가 맡음 */
      var h = parse(location.hash);
      if (h && (h.s !== cur.s || (h.p && h.p !== cur.p))) show(h.s, h.p || cur.p);
    });

    show(cur.s, cur.p, true);
  }
})();
