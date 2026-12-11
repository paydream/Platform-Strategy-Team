/* 예스폼 · 개인화 모달 — 동작 (시안에 없는 동작은 "새로 정함"이라고 적어 둠)
   · 월 탭형 (Figma 시안01 261201 55003:46331 · 시안02 261202 55008:48589 — 두 시안 같은 동작) · 오늘 2026-12-01(화) 기준 — 이번 달 12월
   · 닫기는 [data-close] 모두 — 시안01 머리 [×] · 모달 아래 '오늘 다시 보지 않기' / 시안02 아래 버튼 '오늘 다시 보지 않기' · '닫기'
   · 목록은 12월 ~ 2027년 3월을 세로로 이어 붙이고, 스크롤하면 맨 위에 보이는 달로 탭이 바뀜 (지난달은 보여 주지 않음) */
(function () {
  var dim = document.querySelector('[data-modal]');
  if (!dim) return;
  var q = function (s, el) { return (el || document).querySelector(s); };
  var qa = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var TOP = 10;                              /* 목록 위 여백 — 달 첫 줄이 이 자리에 오게 맞춤 */

  /* ---------- 닫기 [×] · [오늘 다시 보지 않기] — 모달을 닫음 (새로 고치면 다시 보임 · 새로 정함) ---------- */
  qa('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { stop(); dim.hidden = true; document.body.classList.remove('is-modal'); });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  var modal = q('.modal'), detail = q('[data-detail-panel]');
  var tl = q('[data-tl]');
  var tabBar = q('[data-tab-track]'), tabs = qa('.tab', tabBar);
  var heads = tabs.map(function (t) { return document.getElementById(t.getAttribute('data-sec')); });
  var rows = qa('.tl-row', tl), todayRow = q('.tl-row--today', tl);
  var countEl = q('[data-count]');
  var fadeTop = q('[data-fade-top]'), fadeBottom = q('[data-fade-bottom]');
  var NOW = Math.max(0, heads.indexOf(q('[data-now]', tl)));
  var cur = NOW, selected = q('.tl-row.is-on', tl);

  function monthOf(r) {                     /* 줄이 속한 달의 탭 번호 */
    var m = r.getAttribute('data-month');
    for (var i = 0; i < heads.length; i++) if (heads[i].getAttribute('data-month') === m) return i;
    return NOW;
  }
  function monthRows(i) {                   /* 그 달의 줄 (숨긴 줄 빼고 · 오늘 줄 포함) */
    var m = heads[i].getAttribute('data-month');
    return rows.filter(function (r) { return r.getAttribute('data-month') === m && !r.hidden; });
  }
  function items(i) {                       /* 그 달의 일정 줄 (오늘 줄 빼고) */
    return monthRows(i).filter(function (r) { return r !== todayRow; });
  }
  function upcoming(i) {                    /* 그 달의 남은 일정 (지난 일정 빼고) */
    return items(i).filter(function (r) { return !r.classList.contains('is-past'); });
  }
  function maxTop() { return tl.scrollHeight - tl.clientHeight; }
  /* 달 i 로 갈 때의 스크롤 위치 — 그 달 첫 줄이 목록 위 10 자리에 오게 (12월은 맨 위 · 다음 달부터는 머리 줄이 바로 위에 가려짐) */
  function target(i) {
    var h = heads[i];
    return Math.max(0, Math.min(maxTop(), h.offsetTop + h.offsetHeight - TOP));
  }

  /* ---------- 축 선 · 달 머리 — 달마다 첫 줄은 점 가운데부터, 끝 줄은 점 가운데까지 · 줄이 없는 달은 머리도 숨김 ---------- */
  function lines() {
    heads.forEach(function (h, i) {
      var vis = monthRows(i);
      rows.forEach(function (r) { if (r.getAttribute('data-month') === h.getAttribute('data-month')) r.classList.remove('is-first', 'is-last'); });
      h.hidden = !vis.length;
      if (vis.length) { vis[0].classList.add('is-first'); vis[vis.length - 1].classList.add('is-last'); }
    });
  }

  /* ---------- 위 · 아래 흐림 (Figma 레이어 이름대로)
     · 위 흐림은 스크롤하면 보이고, 달 첫 줄이 맨 위에 딱 맞을 때(처음 · 탭 누른 뒤)는 숨김 — 첫 줄 글자를 덮지 않게 (새로 정함) ---------- */
  function fades() {
    var s = tl.scrollTop, m = maxTop();
    var rest = heads.some(function (h) { if (h.hidden) return false; var t = h.offsetTop + h.offsetHeight - TOP; return t > 0 && t <= m && Math.abs(s - t) < 1; });
    fadeTop.hidden = s <= 0 || rest;
    fadeBottom.hidden = s >= m - 1;
  }

  /* ---------- 제목 줄 "N건" — 켜진 탭 달의 일정 수 (칩으로 거르면 거른 수 · 새로 정함) ---------- */
  function count() { countEl.textContent = items(cur).length + '건'; }

  /* ---------- 탭 켜기 — 켜진 탭이 가려지면 보이는 곳까지 탭 줄을 밀어 줌 ---------- */
  function tabIntoView(t, smooth) {
    var L = t.offsetLeft, R = L + t.offsetWidth, s = tabBar.scrollLeft, w = tabBar.clientWidth;
    var to = L < s ? L : (R > s + w ? R - w : s);
    if (to !== s) tabBar.scrollTo({ left: to, behavior: smooth ? 'smooth' : 'auto' });
  }
  function setTab(i, smooth) {
    cur = i;
    setAlert(i);
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    tabIntoView(tabs[i], smooth);
    count();
  }

  /* ---------- 스크롤 따라 탭 바꾸기 — 목록 맨 위(위 10)에 걸친 달 머리 기준 · 끝까지 내리면 마지막 달 ---------- */
  var jump = null, jumpTimer = 0, jumpSpy = false;
  function spy() {
    var s = tl.scrollTop, i = 0;
    if (s > 0 && s >= maxTop() - 1) {
      for (i = heads.length - 1; i > 0 && heads[i].hidden; i--);
    } else {
      heads.forEach(function (h, k) { if (!h.hidden && h.offsetTop <= s + TOP + 1) i = k; });
    }
    if (i !== cur) setTab(i, true);
  }
  tl.addEventListener('scroll', function () {
    fades();
    if (jump !== null) {                        /* 탭 · 오늘 · 칩 · 자동 넘김이 움직인 스크롤 — 탭 · 오늘 · 칩은 고른 탭을 그대로 둠 (중간 달로 깜빡이지 않게) */
      if (Math.abs(tl.scrollTop - jump) <= 1) { jump = null; clearTimeout(jumpTimer); if (jumpSpy) spy(); }
      return;
    }
    spy();
  });
  /* 목록을 t 로 (프로그램 스크롤) — withSpy 면 다 움직인 뒤 탭을 목록에 맞춤 (자동 넘김) */
  function scrollList(t, withSpy, instant) {
    t = Math.max(0, Math.min(maxTop(), t));
    if (Math.abs(tl.scrollTop - t) <= 1) return;
    jump = t; jumpSpy = !!withSpy; clearTimeout(jumpTimer);
    jumpTimer = setTimeout(function () { jump = null; fades(); if (withSpy) spy(); }, instant ? 300 : 900);
    if (instant) tl.scrollTop = t; else tl.scrollTo({ top: t, behavior: 'smooth' });
  }
  /* 달 i 로 (탭 누르기 · ←/→) — 그 달 첫 줄이 맨 위로 · 그 달 첫 일정을 고름 (새로 정함) */
  function go(i) {
    i = Math.max(0, Math.min(heads.length - 1, i));
    if (heads[i].hidden) return;
    setTab(i, true);
    scrollList(target(i));
    var first = upcoming(i)[0] || items(i)[0];
    if (first) select(first);
    picked();
  }
  /* [오늘] — 오늘과 가장 가까운 일정(오늘 줄 바로 다음 일정)으로 다시 이동 · 칩으로 거른 상태면 보이는 일정 중에서
     · 다른 누르기와 같이 3.2초 뒤부터 그 일정 다음으로 자동 넘김 */
  function goToday() {
    var after = rows.slice(rows.indexOf(todayRow) + 1).filter(function (r) { return !r.hidden && !r.classList.contains('is-past'); });
    var r = after[0];
    if (!r) return;
    var i = monthOf(r);
    setTab(i, true);
    browse = false; clearTimeout(browseT);
    scrollList(target(i));
    select(r);
    picked();
  }
  var todayBtn = q('[data-go-today]');
  todayBtn.addEventListener('click', goToday);
  /* 이번 달 꼭 챙길 일 박스 — 켜진 탭 달의 글로 바뀜 (js/schedule-data.js MONTH_ALERT · 글이 없는 달은 박스를 숨김)
     · 누르면 그 일정으로 이동 (새로 정함) · 칩으로 숨겨져 있으면 '전체'로 되돌림 */
  var alertBtn = q('[data-alert]'), alertText = q('[data-alert-text]'), alertWrap = q('[data-alert-wrap]');
  function setAlert(i) {
    if (!alertBtn) return;
    var a = (window.MONTH_ALERT || {})[heads[i].getAttribute('data-month')];
    alertWrap.hidden = !a;
    if (a) { alertBtn.setAttribute('data-alert', a[0]); alertText.textContent = a[1]; }
  }
  if (alertBtn) alertBtn.addEventListener('click', function () {
    var r = q('.tl-row[data-id="' + alertBtn.getAttribute('data-alert') + '"]', tl);
    if (!r) return;
    if (r.hidden) chips[0].click();
    var i = monthOf(r), to = target(i);
    if (r.offsetTop + r.offsetHeight > to + tl.clientHeight - 40) to = r.offsetTop - TOP;
    setTab(i, true);
    browse = false; clearTimeout(browseT);
    scrollList(to);
    select(r);
    picked();
  });

  /* ---------- 오른쪽 내용 — 제목 · 분야 · 배지 · 대상 · 일정 · 주요 내용 · 블로그 글 · 추천 서식 3개
     · 내용은 js/schedule-data.js (모두 새로 정한 예시 문구)
     · 썸네일 그림이 없는 서식은 문서 · 엑셀 · 발표 · 가이드북 모양을 그려 넣음 (새로 정함) ---------- */
  var DATA = window.SCHEDULE || {};
  var CAT = { pay: '급여·4대보험', hr: '인사·노무', tax: '세금 신고', ops: '회사 운영' };
  var el = {
    title: q('[data-d-title]'), cat: q('[data-d-cat]'), badge: q('[data-d-badge]'),
    who: q('[data-d-who]'), when: q('[data-d-when]'), what: q('[data-d-what]'),
    blog: q('[data-d-blog-text]'), blogRow: q('[data-d-blog]'), forms: q('[data-d-forms]')
  };
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function thumb(f) {
    if (/\.(png|jpe?g|webp)$/.test(f[1])) {
      var img = make('img'); img.src = f[1]; img.width = 148; img.height = 209; img.alt = '';
      return img;
    }
    var m = make('span', 'mock mock--' + f[1]);
    m.appendChild(make('b', 'mock__title', f[0]));
    m.appendChild(make('i', 'mock__body'));
    return m;
  }
  function card(f) {
    var li = make('li'), a = make('a', 'form-card'), t = make('span', 'form-card__thumb');
    a.href = '#';
    t.appendChild(thumb(f));
    a.appendChild(t);
    a.appendChild(make('span', 'form-card__name', f[0]));
    li.appendChild(a);
    return li;
  }
  /* 12-11 AI 인사말 배너 — 일정마다 문구를 무작위로 하나 고름 (한 번 정한 문구는 새로 고칠 때까지 그 일정에 그대로 · 자동 넘김으로 다시 와도 같음) */
  var GREETS = [
    '거래처·직원 연말 인사말, AI로 10초 만에 작성',
    '새해 거래처 인사 메일, AI로 바로 작성',
    '직원 송년 메시지, AI로 10초 만에 작성',
    '고객 감사 문자, AI로 10초 만에 작성',
    '신년 사내 공지 인사말, AI로 바로 완성',
    '설 명절 거래처 인사말, AI로 10초 만에 작성'
  ];
  var greetOf = {}, greetEl = document.querySelector('[data-ai-greet-text]');
  function greetFor(id) {
    if (!(id in greetOf)) {
      var used = [], k; for (k in greetOf) used.push(greetOf[k]);
      var last = used[used.length - 1], i;
      do { i = Math.floor(Math.random() * GREETS.length); } while (GREETS.length > 1 && i === last);   /* 바로 앞 일정과 같은 문구는 피함 */
      greetOf[id] = i;
    }
    return GREETS[greetOf[id]];
  }
  /* 시안02 (Figma 6836:11919) 는 글 끝이 "~해 보세요" — 작성 → 작성해 보세요 · 완성 → 완성해 보세요 · 시안을 바꾸면 (sian-bar.js 의 resize) 다시 씀 */
  var greetId = null;
  function showGreet() {
    if (!greetEl || !greetId) return;
    var t = greetFor(greetId);
    if (document.documentElement.getAttribute('data-sian-on') === '2') t = t.replace(/(작성|완성)$/, '$1해 보세요');
    greetEl.textContent = t;
  }
  window.addEventListener('resize', showGreet);
  function select(r) {
    var d = r && DATA[r.getAttribute('data-id')];
    if (!d) return;
    selected = r;
    rows.forEach(function (x) { x.classList.toggle('is-on', x === r); if (x === r) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
    el.title.textContent = d.title;
    el.cat.textContent = CAT[r.getAttribute('data-cat')] || '';
    el.badge.textContent = d.tag[0]; el.badge.className = 'badge badge--' + d.tag[1];
    el.who.textContent = d.who; el.when.textContent = d.when; el.what.textContent = d.what;
    el.blog.textContent = d.blog || '';
    el.blogRow.hidden = !d.blog;               /* 블로그 글이 없는 일정은 블로그 줄을 숨김 */
    el.forms.textContent = '';
    d.forms.forEach(function (f) { el.forms.appendChild(card(f)); });
    greetId = r.getAttribute('data-id'); showGreet();
    if (detail) detail.scrollTop = 0;          /* 12-11: 오른쪽 내용이 바뀌면 오른쪽 패널을 맨 위로 */
  }

  /* ---------- 달 탭 — 누르기 · 키보드 ←/→ · 탭 줄 좌우 밀기 (달이 늘어 넘칠 때 · 마우스 끌기 · 휠 · 터치) ---------- */
  var tabDrag = null, tabMoved = false;
  tabBar.addEventListener('click', function (e) {
    var t = e.target.closest('.tab');
    if (tabMoved) { tabMoved = false; return; }
    if (t) go(tabs.indexOf(t));
  });
  tabBar.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); go(cur + d); tabs[cur].focus();
  });
  tabBar.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button) return;
    tabDrag = { x: e.clientX, s: tabBar.scrollLeft }; tabMoved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!tabDrag || tabBar.scrollWidth <= tabBar.clientWidth) return;
    var dx = e.clientX - tabDrag.x;
    if (Math.abs(dx) > 4) tabMoved = true;
    if (tabMoved) tabBar.scrollLeft = tabDrag.s - dx;
  });
  window.addEventListener('pointerup', function () { tabDrag = null; });
  tabBar.addEventListener('wheel', function (e) {
    if (tabBar.scrollWidth <= tabBar.clientWidth) return;
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    e.preventDefault(); tabBar.scrollLeft += d;
  }, { passive: false });

  /* ---------- 분야 칩 — 고른 분야 일정만 보임 · 오늘 줄은 늘 보임 · 지금 탭 달의 첫 줄로 다시 맞춤
     · 고른 줄이 숨으면 그 달 첫 일정을 고름 · 일정마다 분야는 시안에 없어 새로 정함 (HTML 의 data-cat) ---------- */
  var chips = qa('[data-chips] .chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var cat = c.getAttribute('data-cat'), keep = cur;
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      rows.forEach(function (r) { if (r !== todayRow) r.hidden = !(cat === 'all' || r.getAttribute('data-cat') === cat); });
      lines();
      if (heads[keep].hidden) keep = NOW;
      scrollList(target(keep), false, true);
      setTab(keep, false); count(); fades();
      if (!selected || selected.hidden) { var f = upcoming(keep)[0] || items(keep)[0]; if (f) select(f); }
      picked();
    });
  });

  /* ---------- 일정 줄 누르기 · Enter ---------- */
  rows.forEach(function (r) {
    if (r === todayRow) return;
    r.addEventListener('click', function () { select(r); picked(); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r); picked(); } });
  });

  /* ---------- 자동 넘김 (2026-12-01 기획 확정)
     · 처음: 모달이 열리고 2초 뒤 첫 넘김 → 그다음부터 3.2초마다 (5초 안에 닫는 사용자도 바뀌는 걸 보게)
     · 범위: 고른 일정이 있는 달 안에서만 차례로 → 끝나면 그 달 처음
             이번 달(12월)은 남은 일정만(지난 일정은 건너뜀) · 남은 일정이 3건보다 적으면 다음 달 앞 일정을 붙여 최소 3건
             다른 달 일정을 누르면 그 달 안에서 돎
     · 누른 뒤: 끝내지 않음 — 누른 일정을 3.2초 보여 준 뒤 다음 일정으로 이어감 (오른쪽에 마우스가 있으면 그동안 멈춤)
                일정 줄 · 탭 · 칩 · [오늘] · 이번 달 박스 · 키보드(줄 Enter · 탭 ←/→) 모두 같음
     · 움직임: 하이라이트가 아래로 내려가고, 목록 밖(아래 흐림 40 포함)으로 나가면 한 줄씩 보이게 스크롤 · 처음으로 돌아오면 그 달 첫 줄이 맨 위
     · 잠깐 멈춤: 오른쪽 내용(정보 · 블로그 · 서식 카드)에 마우스를 0.3초 넘게 올렸을 때 — 글을 읽는 곳
                  키보드 Tab 으로 일정 줄 · 오른쪽 안에 들어와 있을 때, 브라우저 탭을 떠났을 때 → 벗어나면 3.2초 뒤부터 이어감
     · 목록 스크롤: 끝내지 않음 · 사용자가 직접 스크롤하면 왼쪽에서 마우스가 나가거나(터치는 6.4초 동안 스크롤이 없으면) 전까지 목록은 그대로 두고 하이라이트 · 오른쪽만 바뀜
     · 끝냄: 모달을 닫을 때만 ---------- */
  var AUTO = 3200, FIRST = 2000, PICKED = AUTO, INTENT = 300, timer = 0, stopped = false, hover = false, focusIn = false, hoverT = 0;
  function rollList() {
    var list = upcoming(NOW);
    for (var k = NOW + 1; list.length < 3 && k < heads.length; k++) list = list.concat(upcoming(k).slice(0, 3 - list.length));
    if (!selected || list.indexOf(selected) > -1) return list;
    return items(monthOf(selected));           /* 다른 달 일정을 눌렀으면 그 달 안에서 */
  }
  /* 고른 줄이 위 · 아래 흐림에 가리지 않게 보이도록 스크롤 — 아래로 나가면 한 줄씩 밀어 올림 (마지막 일정까지)
     · 위로 나가면 위 흐림(28) 아래에 오게 · 처음으로 돌아오면 그 달 첫 줄이 맨 위 */
  var FADE_TOP = 28, FADE_BOTTOM = 40;
  function reveal(r, first) {
    if (browse) return;                         /* 사용자가 목록을 보고 있는 동안은 목록을 움직이지 않음 */
    var top = r.offsetTop, h = r.offsetHeight, s = tl.scrollTop, to = s;
    if (first) to = target(monthOf(r));
    else if (top + h > s + tl.clientHeight - FADE_BOTTOM) to = top + h - tl.clientHeight + FADE_BOTTOM;
    else if (top < s + FADE_TOP) to = top - FADE_TOP;
    scrollList(to, true);
  }
  function schedule(wait) {
    clearTimeout(timer);
    if (stopped || hover || focusIn || document.hidden || dim.hidden) return;
    timer = setTimeout(step, wait || AUTO);
  }
  function picked() { schedule(PICKED); }       /* 사용자가 골랐을 때 — 그때부터 3.2초 뒤 다음 일정 */
  function step() {
    var list = rollList();
    if (!list.length) return;
    var i = (list.indexOf(selected) + 1) % list.length;
    select(list[i]); reveal(list[i], i === 0);
    schedule();
  }
  function stop() { stopped = true; clearTimeout(timer); clearTimeout(hoverT); }
  function enter() { clearTimeout(hoverT); hoverT = setTimeout(function () { hover = true; clearTimeout(timer); }, INTENT); }
  function leave() { clearTimeout(hoverT); if (hover) { hover = false; schedule(); } }
  detail.addEventListener('mouseenter', enter);
  detail.addEventListener('mouseleave', leave);
  /* 키보드 Tab 으로 들어왔을 때만 잠깐 멈춤 (마우스로 누른 포커스는 빼고) */
  [tl, detail].forEach(function (box) {
    box.addEventListener('focusin', function (e) {
      var kb = false; try { kb = e.target.matches(':focus-visible'); } catch (err) { kb = false; }
      if (kb) { focusIn = true; clearTimeout(timer); }
    });
    box.addEventListener('focusout', function (e) { if (focusIn && !box.contains(e.relatedTarget)) { focusIn = false; schedule(); } });
  });
  /* 사용자가 목록을 보는 중 — 하이라이트를 따라 목록을 움직이지 않음 */
  var browse = false, browseT = 0, overLeft = false, leftPanel = q('.tl-panel');
  function browsing() {
    browse = true; clearTimeout(browseT);
    browseT = setTimeout(function () { if (!overLeft) browse = false; }, AUTO * 2);
  }
  /* 사용자가 직접 스크롤하는 동작만 '보는 중'으로 셈 — 휠 · 터치로 밀기 · 스크롤 막대 · 키보드 스크롤
     (scroll 이벤트로 세면 자동 넘김이 부드럽게 스크롤할 때 끝에 오는 scroll 까지 사용자 스크롤로 잘못 셈) */
  tl.addEventListener('wheel', browsing, { passive: true });
  tl.addEventListener('touchmove', browsing, { passive: true });
  tl.addEventListener('pointerdown', function (e) { if (e.target === tl) browsing(); });
  tl.addEventListener('keydown', function (e) { if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) browsing(); });
  leftPanel.addEventListener('mouseenter', function () { overLeft = true; });
  leftPanel.addEventListener('mouseleave', function () { overLeft = false; browse = false; clearTimeout(browseT); });
  document.addEventListener('visibilitychange', schedule);
  /* 창 크기 · 시안이 바뀌면 (js/sian-bar.js · 두 시안 목록 높이가 다름) 흐림과 탭 줄을 다시 맞춤 */
  window.addEventListener('resize', function () { fades(); tabIntoView(tabs[cur], false); });

  /* ---------- 처음 — 12월 탭 · 오늘 줄이 맨 위 · 오늘 다음 일정 고름 · 2초 뒤 첫 넘김 ---------- */
  lines();
  tl.scrollTop = target(NOW);
  setTab(NOW, false);
  fades();
  if (!selected || selected.classList.contains('is-past')) selected = rollList()[0];
  if (selected) select(selected);
  schedule(FIRST);
})();
