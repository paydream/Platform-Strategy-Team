$(function () {

  const $tabs   = $('.sub-tab li');
  const $panels = $('.sub-tabcontent > div');

  // ── 탭 슬라이드: underline 위치·너비 계산 ────────────────────────
  function moveUnderline() {
    const $active = $('.sub-tab li.on');
    const $wrap   = $('.depth-2--wrap');
    const $line   = $('.tab-underline');

    if (!$active.length) return;

    // 스크롤 위치를 포함한 절대 left 값
    const left  = $active.position().left + $wrap.scrollLeft();
    const width = $active.outerWidth();

    $line.css({ left: left, width: width });
  }

  // ── 공통: 탭 전환 + underline 이동 ──────────────────────────────
  function activateTab($tab) {
    $tabs.removeClass('on');
    $tab.addClass('on');
    moveUnderline();          // ← 탭 전환 시 underline 이동

    const category = $tab.data('category');
    $panels.hide();
    $('#faq-panel-' + category).show();
  }

  // ── 1. sub-tab li 클릭 ───────────────────────────────────────────
  $tabs.click(function () {
    activateTab($(this));
  });

  // ── 2. row-box-wrap 콘텐츠 클릭 → 탭 전환 + accordion 열기 ─────
  $('.row-box-wrap').on('click', 'a[data-category]', function (e) {
    e.preventDefault();

    const categoryCode = parseInt($(this).data('category'), 10);
    const keyn         = $(this).data('keyn');

    const $targetTab = $tabs.filter('[data-category="' + categoryCode + '"]');
    activateTab($targetTab);

    const $panel = $('#faq-panel-' + categoryCode);
    const $item  = $panel.find('.accordion__list[data-post-id="' + keyn + '"]');

    if ($item.length) {
      $panel.find('.accordion__list').not($item).removeClass('active');
      $item.addClass('active');
      $('html, body').animate({ scrollTop: $item.offset().top - 120 }, 300);
    }
  });

  // ── 3. accordion 토글 ────────────────────────────────────────────
  $(document).on('click', '.accordion__list .question', function () {
    const $item  = $(this).closest('.accordion__list');
    // const isOpen = $item.hasClass('active');

    $item.closest('.accordion').find('.accordion__list').removeClass('active');

    // if (!isOpen) {
      $item.addClass('active');
    // }
  });

  // ── 초기 실행 ────────────────────────────────────────────────────
  activateTab($tabs.first());

  // 드래그 스크롤 중에도 underline이 따라오게
  $('.depth-2--wrap').on('scroll', function () {
    moveUnderline();
  });

  // 창 크기 변경 시 재계산
  $(window).on('resize', function () {
    moveUnderline();
  });

});