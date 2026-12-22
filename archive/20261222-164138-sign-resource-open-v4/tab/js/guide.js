(function() {

    /* ─────────────────────────────────────────────
    탭 스크롤
    ───────────────────────────────────────────── */
    const tabWrap = document.getElementById('tab-wrap');
    const tabSpacer = document.getElementById('tab-spacer');
    const tabList = document.querySelector('.tab-list');
    const tabItems = document.querySelectorAll('.tab-item');
    const indicator = document.createElement('div');
    indicator.className = 'tab-indicator';
    tabList.appendChild(indicator);

    /* ── 인디케이터 이동 ── */
    function moveIndicator(item) {
      const isMobile = window.innerWidth <= 768;
      const listRect = tabList.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const isFirst = item === tabItems[0];

      const left = (isMobile && isFirst) ?
        20 :
        (itemRect.left - listRect.left + tabList.scrollLeft);

      indicator.style.left = left + 'px';
      indicator.style.width = itemRect.width + 'px';
    }

    /* ── 선택된 탭이 보이도록 스크롤 ── */
    function scrollTabIntoView(item) {
      const listRect = tabList.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const itemLeft = itemRect.left - listRect.left + tabList.scrollLeft;
      const listWidth = tabList.clientWidth;
      const center = itemLeft - (listWidth / 2) + (itemRect.width / 2);
      tabList.scrollTo({
        left: center,
        behavior: 'smooth'
      });
    }

    /* ── sticky 기준값 ── */
    function stickyThreshold() {
      return window.innerWidth <= 768 ? 56 : 110;
    }

    function getStickyTop() {
      return window.innerWidth <= 768 ? 56 : 0;
    }

    /* ── tabWrap 자연 위치(top) 계산 ── */
    // spacer가 없을 때도 항상 정확한 원래 위치를 반환
    function getTabNaturalTop() {
      if (tabSpacer.classList.contains('is-active')) {
        return tabSpacer.getBoundingClientRect().top;
      }
      return tabWrap.getBoundingClientRect().top;
    }

    /* ── sticky 강제 적용 (클릭용) ── */
    function forceSticky() {
      if (!tabWrap.classList.contains('is-sticky')) {
        tabWrap.classList.add('is-sticky');
        tabSpacer.classList.add('is-active');
        tabSpacer.style.height = tabWrap.offsetHeight + 'px';
        tabWrap.style.top = getStickyTop() + 'px';
      }
    }

    /* ── sticky 처리 (스크롤용) ── */
    function handleSticky() {
      const naturalTop = getTabNaturalTop();

      if (!tabWrap.classList.contains('is-sticky')) {
        if (naturalTop <= stickyThreshold()) {
          tabWrap.classList.add('is-sticky');
          tabSpacer.classList.add('is-active');
          tabSpacer.style.height = tabWrap.offsetHeight + 'px';
          tabWrap.style.top = getStickyTop() + 'px';
        }
      } else {
        if (naturalTop > stickyThreshold()) {
          tabWrap.classList.remove('is-sticky');
          tabSpacer.classList.remove('is-active');
          tabSpacer.style.height = '0';
          tabWrap.style.top = '';
        }
      }
    }

    /* ── 목표 scrollY 계산 ── */
    function calcTargetY(sec) {
      const isMobile = window.innerWidth <= 768;
      const stopGap = isMobile ? 40 : 80;
      const stickyH = tabWrap.offsetHeight;
      const mobileNav = isMobile ? 56 : 0;
      return sec.getBoundingClientRect().top + window.scrollY -
        stopGap - stickyH - mobileNav;
    }

    /* ── 섹션 감지 → 탭 활성화 ── */
    function getActiveSection() {
      const isMobile = window.innerWidth <= 768;
      const stopGap = isMobile ? 40 : 80;
      const stickyH = tabWrap.offsetHeight;
      const mobileNav = isMobile ? 56 : 0;
      const offset = stopGap + stickyH + mobileNav;
      const scrollTop = window.scrollY;
      let active = null;

      tabItems.forEach(item => {
        const sec = document.getElementById(item.dataset.target);
        if (!sec) return;
        const secTop = sec.getBoundingClientRect().top + scrollTop;
        if (secTop <= scrollTop + offset + 2) active = item;
      });
      return active;
    }

    function updateActiveTab() {
      const active = getActiveSection();
      if (!active) return;
      const current = document.querySelector('.tab-item.is-active');
      if (current === active) return;
      tabItems.forEach(i => i.classList.remove('is-active'));
      active.classList.add('is-active');
      moveIndicator(active);
      scrollTabIntoView(active);
    }

    /* ── 탭 클릭 → 섹션 스크롤 ── */
    let isScrollingTo = false;

    tabItems.forEach(item => {
      item.addEventListener('click', () => {
        const sec = document.getElementById(item.dataset.target);
        if (!sec) return;

        // sticky 확정
        forceSticky();

        // 레이아웃 반영 2프레임 후 계산 (로드 직후 클릭 대응)
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const targetY = calcTargetY(sec);

            tabItems.forEach(i => i.classList.remove('is-active'));
            item.classList.add('is-active');
            moveIndicator(item);
            scrollTabIntoView(item);

            isScrollingTo = true;
            window.scrollTo({
              top: targetY,
              behavior: 'smooth'
            });

            clearTimeout(window._scrollTimer);
            window._scrollTimer = setTimeout(() => {
              isScrollingTo = false;
            }, 1000);
          });
        });
      });
    });

    /* ── 탭 리스트 드래그/스와이프 스크롤 ── */
    let isDragging = false;
    let startX = 0;
    let scrollStart = 0;

    tabList.addEventListener('mousedown', e => {
      isDragging = true;
      startX = e.pageX;
      scrollStart = tabList.scrollLeft;
      tabList.classList.add('is-dragging');
    });
    document.addEventListener('mousemove', e => {
      if (!isDragging) return;
      e.preventDefault();
      tabList.scrollLeft = scrollStart - (e.pageX - startX);
    });
    document.addEventListener('mouseup', () => {
      isDragging = false;
      tabList.classList.remove('is-dragging');
    });

    tabList.addEventListener('touchstart', e => {
      startX = e.touches[0].pageX;
      scrollStart = tabList.scrollLeft;
    }, {
      passive: true
    });
    tabList.addEventListener('touchmove', e => {
      tabList.scrollLeft = scrollStart - (e.touches[0].pageX - startX);
    }, {
      passive: true
    });

    /* ── 스크롤 이벤트 ── */
    window.addEventListener('scroll', () => {
      handleSticky();
      if (!isScrollingTo) updateActiveTab();
    }, {
      passive: true
    });

    /* ── 리사이즈 ── */
    window.addEventListener('resize', () => {
      const active = document.querySelector('.tab-item.is-active');
      if (active) moveIndicator(active);
      if (tabWrap.classList.contains('is-sticky')) {
        tabWrap.style.top = getStickyTop() + 'px';
      }
    });

    /* ── 초기화 ── */
    function init() {
      const first = tabItems[0];
      if (first) {
        first.classList.add('is-active');
        moveIndicator(first);
      }
      handleSticky();
    }

    // 폰트·이미지 로드 완료 후 초기화 (로드 직후 위치 오차 방지)
    if (document.readyState === 'complete') {
      init();
    } else {
      window.addEventListener('load', init);
    }

    /* ─────────────────────────────────────────────
    FAQ 아코디언
    ───────────────────────────────────────────── */
    var faqBtns = document.querySelectorAll('.faq-accordion__list');
    faqBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var isActive = btn.classList.contains('active');
        faqBtns.forEach(function(el) {
          el.classList.remove('active');
        });
        if (!isActive) btn.classList.add('active');
      });
    });

    /* ─────────────────────────────────────────────
    사이트맵 토글
    ───────────────────────────────────────────── */
    $('.family').on('click', function() {
      $(this).toggleClass('on');
    });

  })();