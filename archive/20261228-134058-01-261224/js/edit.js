/* 문구 편집 도구 (작업용 · 디자인에 들어가지 않음)
   index.html 의 <script src="js/edit.js"></script> 한 줄을 지우면 빠집니다.
   - [문구 편집] 켜기: 화면 글자를 눌러 바로 고칠 수 있음 (Enter = 끝내기, Shift+Enter = 줄바꿈)
     편집 중에는 버튼 · 링크가 눌리지 않음. 모달 문구를 고치려면 편집을 끄고 모달을 연 뒤 다시 켜기
   - 고친 곳은 노란 배경으로 표시되고, 이 브라우저에 저장됨 (새로 고침해도 유지)
   - [바뀐 문구 복사]: 원래 문구 → 바꾼 문구 표(마크다운)를 클립보드로 복사
   - [되돌리기]: 고친 문구 전부 원래대로 */
(function () {
  var KEY = 'wtEdit:sian01:v1', on = false, saved = {}, list = [], bar, btnOn, btnCopy, toast;
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }

  var css = document.createElement('style');
  css.textContent =
    '.edbar{position:fixed;right:16px;bottom:104px;z-index:95;display:flex;gap:6px;padding:6px;border-radius:8px;background:#1D1F20;box-shadow:0 8px 24px rgba(0,0,0,.25);font-family:"Pretendard",system-ui,sans-serif}' +
    '.edbar button{height:30px;padding:0 12px;border:0;border-radius:5px;background:#2E3134;color:#C9CDD1;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}' +
    '.edbar button:hover{color:#fff}.edbar button.is-on{background:#2D62FA;color:#fff}.edbar button:disabled{opacity:.4;cursor:default}' +
    '.edtoast{position:fixed;right:16px;bottom:152px;z-index:95;padding:8px 12px;border-radius:6px;background:#111;color:#fff;font:600 13px/18px "Pretendard",system-ui,sans-serif;pointer-events:none}' +
    'html.ed-on [data-ed]{cursor:text}' +
    'html.ed-on [data-ed]:hover{outline:1.5px dashed #2D62FA;outline-offset:2px}' +
    'html.ed-on [data-ed]:focus{outline:2px solid #2D62FA;outline-offset:2px}' +
    '[data-ed].ed-chg{background-color:rgba(255,214,0,.35)!important;box-decoration-break:clone;-webkit-box-decoration-break:clone}';
  document.head.appendChild(css);

  /* 고칠 수 있는 글자: 글자를 직접 가진 가장 바깥 요소 (그림 속 예시 화면 · 카운트다운 · 체험 설명 상자 · 입력칸은 제외) */
  function skip(el) {
    return el.closest('svg,script,style,.edbar,.edtoast,[role=timer],#txcap,#txcdesc,#dmt,#dmgot,#dmfabt,.txdesc,input,textarea,select') ||
      (el.closest('[aria-hidden="true"]') && !el.closest('.hg1-vis'));
  }
  function ownText(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) return true; return false; }
  function collect() {
    var out = [];
    document.querySelectorAll('body *').forEach(function (el) {
      if (skip(el) || !ownText(el)) return;
      if (out.some(function (p) { return p.contains(el); })) return;
      if (el.querySelector('input,textarea,select')) {   /* 입력칸이 든 라벨은 글자만 따로 감싸서 편집 (입력칸이 지워지지 않게) */
        [].slice.call(el.childNodes).forEach(function (n) {
          if (n.nodeType !== 3 || !n.textContent.trim()) return;
          var w = document.createElement('span'); n.parentNode.insertBefore(w, n); w.appendChild(n); out.push(w);
        });
        return;
      }
      out.push(el);
    });
    return out;
  }
  function where(el) {
    var s = el.closest('[aria-label],section[id],[role=dialog]'), h = s && (s.getAttribute('aria-label') || s.id);
    var d = el.closest('[data-if]'); if (d) h = '응모 모달 ' + d.getAttribute('data-if').replace('is', '');
    if (el.closest('#dm')) h = '체험판 모달';
    if (el.closest('#cf')) h = '닫기 확인';
    return h || '';
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }
  function mark(el) { var k = el.getAttribute('data-ed'), r = saved[k]; el.classList.toggle('ed-chg', !!r && clean(el.innerHTML) !== r.orig); }
  function clean(h) { return h.replace(/\s+/g, ' ').trim(); }
  function count() { return Object.keys(saved).length; }
  function refresh() { btnCopy.textContent = '바뀐 문구 ' + count() + '개 복사'; btnCopy.disabled = !count(); }

  function init() {
    list = collect();
    list.forEach(function (el, i) {
      el.setAttribute('data-ed', i);
      el.dataset.edOrig = clean(el.innerHTML);
      var r = saved[i];
      if (r && r.orig === el.dataset.edOrig) { el.innerHTML = r.html; mark(el); }
      else if (r) delete saved[i];   /* 원본 HTML 이 바뀌어 위치가 어긋난 기록은 버림 */
    });
    store();

    bar = document.createElement('div'); bar.className = 'edbar';
    bar.innerHTML = '<button type="button" data-e="on">문구 편집</button><button type="button" data-e="copy"></button><button type="button" data-e="reset">되돌리기</button>';
    document.body.appendChild(bar);
    btnOn = bar.querySelector('[data-e=on]'); btnCopy = bar.querySelector('[data-e=copy]');
    refresh();
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-e');
      if (a === 'on') setOn(!on);
      else if (a === 'copy') copy();
      else if (a === 'reset' && count() && confirm('고친 문구 ' + count() + '개를 모두 원래대로 돌릴까요?')) {
        list.forEach(function (el) { var k = el.getAttribute('data-ed'); if (saved[k]) { el.innerHTML = el.dataset.edOrig; el.classList.remove('ed-chg'); } });
        saved = {}; store(); refresh(); say('원래 문구로 돌렸습니다');
      }
    });
  }
  function setOn(v) {
    on = v; document.documentElement.classList.toggle('ed-on', on);
    btnOn.classList.toggle('is-on', on); btnOn.textContent = on ? '문구 편집 끄기' : '문구 편집';
    list.forEach(function (el) { if (on) el.setAttribute('contenteditable', 'true'); else el.removeAttribute('contenteditable'); });
    if (!on && document.activeElement && document.activeElement.hasAttribute('data-ed')) document.activeElement.blur();
  }
  /* 편집 중에는 버튼 · 링크 · 질문 펼치기가 동작하지 않게 */
  document.addEventListener('click', function (e) {
    if (!on || e.target.closest('.edbar')) return;
    if (e.target.closest('[data-ed]') || e.target.closest('a,button,summary,label,[data-act],[data-pick],[data-demo]')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!on || !e.target.hasAttribute || !e.target.hasAttribute('data-ed')) return;
    e.stopPropagation();
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.blur(); }
    else if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); }
    else if (e.key === 'Escape') e.target.blur();
  }, true);
  document.addEventListener('keyup', function (e) { if (on && e.target.hasAttribute && e.target.hasAttribute('data-ed')) e.stopPropagation(); }, true);
  document.addEventListener('paste', function (e) {   /* 붙여넣기는 글자만 */
    if (!on || !e.target.closest || !e.target.closest('[data-ed]')) return;
    e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  }, true);
  document.addEventListener('focusout', function (e) {
    var el = e.target; if (!el.hasAttribute || !el.hasAttribute('data-ed')) return;
    var k = el.getAttribute('data-ed'), now = clean(el.innerHTML);
    if (now === el.dataset.edOrig) delete saved[k];
    else saved[k] = { orig: el.dataset.edOrig, html: el.innerHTML, where: where(el) };
    store(); mark(el); refresh();
  });
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h.replace(/<br\s*\/?>/gi, ' / '); return d.textContent.replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|'); }
  function copy() {
    var keys = Object.keys(saved).sort(function (a, b) { return a - b; });
    var md = '| 위치 | 원래 문구 | 바꾼 문구 |\n|-|-|-|\n' + keys.map(function (k) { var r = saved[k]; return '| ' + (r.where || '') + ' | ' + txt(r.orig) + ' | ' + txt(r.html) + ' |'; }).join('\n');
    function done() { say('바뀐 문구 ' + keys.length + '개를 복사했습니다'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(md).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = md; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { prompt('아래 내용을 복사해 주세요', md); } t.remove(); }
  }
  function say(m) { if (toast) toast.remove(); toast = document.createElement('div'); toast.className = 'edtoast'; toast.textContent = m; document.body.appendChild(toast); setTimeout(function () { if (toast) { toast.remove(); toast = null; } }, 1800); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
