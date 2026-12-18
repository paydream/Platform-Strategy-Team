/* 12-18 기획안 3 「업종별 프리미엄 혜택」 — 카드 그리기 · 좌우 넘기기 · 내 업종 표시 (데이터: js/plan3-data.js) */
(function () {
  var sec = document.querySelector('[data-p3]'); if (!sec || !window.P3_DATA) return;
  var D = window.P3_DATA, track = sec.querySelector('[data-p3-track]'),
      prev = sec.querySelector('[data-p3-prev]'), next = sec.querySelector('[data-p3-next]'), count = sec.querySelector('[data-p3-count]');
  var K = {
    sign:     { n: '예스폼싸인', ic: 'images/logo-yesformsign-61.png' },
    excel:    { n: '엑셀 자동화', ic: 'images/fmt-excel-35.svg' },
    ppt:      { n: 'PPT 템플릿', ic: 'images/fmt-ppt-35.svg' },
    content:  { n: '프리미엄 콘텐츠', ic: 'images/fmt-word-35.svg' },
    worktool: { n: '워크툴', ic: 'images/fmt-worktool-32.svg' },
    ai:       { n: '예스폼 AI', ic: '' }
  };
  var PER = 4;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  track.innerHTML = D.map(function (g, i) {
    return '<li><article class="p3-card" data-name="' + esc(g.g) + '">' +
      '<div class="p3-top"><p class="p3-no">' + pad(i + 1) + '<span class="p3-mine">내 업종</span></p>' +
      '<h4 class="p3-ind">' + esc(g.g) + '</h4><p class="p3-hook">' + esc(g.hook) + '</p></div>' +
      '<ul class="p3-list">' + g.b.map(function (b) {
        var k = K[b.k];
        var ic = k.ic ? '<span class="p3-ic" title="' + k.n + '"><img src="' + k.ic + '" alt="' + k.n + '"></span>' : '<span class="p3-ic p3-ic--ai" title="' + k.n + '">AI</span>';
        return '<li class="p3-item">' + ic + '<span class="p3-txt"><strong class="p3-t">' + esc(b.t) + '</strong><span class="p3-d">' + esc(b.d) + '</span></span></li>';
      }).join('') + '</ul></article></li>';
  }).join('');

  var cards = [].slice.call(track.children);
  function pageW() { return track.clientWidth + 16; }
  function sync() {
    var first = Math.round(track.scrollLeft / (pageW() / PER));
    var last = Math.min(D.length, first + PER);
    count.innerHTML = '<b>' + (first + 1) + '–' + last + '</b> / ' + D.length;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  prev.addEventListener('click', function () { track.scrollBy({ left: -pageW(), behavior: 'smooth' }); });
  next.addEventListener('click', function () { track.scrollBy({ left: pageW(), behavior: 'smooth' }); });
  track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); });
  window.addEventListener('resize', sync);
  sync();

  /* 맞춤 추천에서 업종 저장 → 그 카드에 「내 업종」 · 카드로 이동 */
  var save = document.querySelector('.pick3 [data-save]');
  if (save) save.addEventListener('click', function () {
    var chip = document.querySelector('.pick3 [data-chips="single"] .chip4.is-on'); if (!chip) return;
    var name = chip.textContent.trim();
    cards.forEach(function (li) {
      var c = li.firstChild, mine = c.getAttribute('data-name') === name;
      c.classList.toggle('is-mine', mine);
      if (mine) track.scrollTo({ left: li.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    });
  });
})();
