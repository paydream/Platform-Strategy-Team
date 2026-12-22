// gif 파일 no cache
  var nods = document.getElementsByClassName('NO-CACHE');
  for (var i = 0; i < nods.length; i++) {
    nods[i].attributes['src'].value += "?a=" + Math.random();
  }

  // Drop Down
  const btns = document.querySelectorAll(".pricing-table, .pricing-accordion__list");

  btns.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      // .pricing-table__cell 또는 .question 영역을 클릭했는지 확인
      const clickedHeader = event.target.closest('.pricing-table__cell:first-child, .question');
      // 화살표 SVG(.gicon) 클릭도 허용
      const clickedArrow = event.target.closest('.gicon, svg.gicon');
      // 마지막 셀(설명) 클릭은 무시
      const clickedLastCell = event.target.closest('.pricing-table__cell:last-child');

      // 헤더 영역(첫 번째 셀) 또는 화살표가 아니면 아무것도 하지 않음 (콘텐츠 클릭 시 닫히지 않게)
      if (!clickedHeader && !clickedArrow) {
        // 마지막 셀(설명)을 클릭한 경우는 무시
        if (clickedLastCell) {
          return;
        }
        // 그 외 영역도 무시
        return;
      }

      event.preventDefault(); // 기본 동작 방지
      event.stopPropagation(); // 이벤트 버블링 방지

      const isActive = btn.classList.contains("active");

      removeActiveClasses();

      if (!isActive) {
        btn.classList.add("active");
      }
    });
  });

  function removeActiveClasses() {
    btns.forEach((btn) => {
      btn.classList.remove("active");
    });
  }

  // 스크롤시 레이아웃 효과
  AOS.init({
    once: true,
  });

  $(".pricing-plan__list > li").mouseover(function() {
    $(".pricing-plan__list > li").removeClass('default');
  });

  $(".pricing-plan__list").mouseleave(function() {
    $(".pricing-plan__list > li:eq(2)").addClass('default')
  });

  // 건수 클릭 시 결제 페이지로 이동
  const payPlanObj = document.querySelectorAll('a[name="payPlan"]');
  payPlanObj.forEach(function(payPlan) {
    payPlan.addEventListener('click', function(e) {
      e.preventDefault();
      if (Login == 'yes') {
        /* 결제 이동 없음 */
      } else {
        loginPopup();
      }
      return false;
    });
  });