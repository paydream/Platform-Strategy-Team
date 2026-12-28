예스폼 마이페이지 › 멤버십 관리 (정기결제) 시안 — 2026-12-28

열기: index.html 을 브라우저로 엽니다.

구성
- index.html : 화면 (약정 중 · 약정 만료 · 해지 예정 · 중도 해지 4가지 상태가 한 파일에 있고 html 의 data-st 로 하나만 보임)
- css/ : 예스폼 사이트 CSS (리뉴얼 페이지 최신본 — yesform-myPage_2024 · variable-2023 · hfStyle · viewTypeStyle · reset_2025 등)
         + regular.css (상태 전환 · 해지 확인 모달 등 이 화면 전용)
- js/regular.js : 해지 확인 모달 · 휴대폰 표 펼치기
- js/sian.js : 맨 위 검정 시안 바 (상태 전환 탭) — 확인용이라 디자인에 포함되지 않음
               index.html <head> 의 <script src="js/sian.js"> 한 줄을 지우면 바가 빠지고 "약정 중" 화면만 보임
- fonts/ : Pretendard 글꼴
- images/ : 헤더 · 푸터 이미지

화면 구성 (네 상태 공통)
- 페이지 제목 "멤버십 관리"
- 요약 상자 (summary-ty2) — 약정 만료는 아래 "정기결제 해지" 줄, 해지 예정 · 중도 해지는 위 "해지 예정" 안내 줄(summary-notice)
- 멤버십 정보 표 + [결제방법 변경하기]

참고: 헤더 일부 이미지는 예스폼 서버(imgs.yesform.com)에서 불러옵니다.
