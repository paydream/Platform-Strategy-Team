# 예스폼 GNB · 헤더 + 전체 메뉴 (시안01 · 02 · 03)

2026-12-18 기준 (아티팩트 39번째 수정본과 같은 내용)

## 여는 방법
1. 압축을 풀고 `yesform-gnb/index.html` 을 크롬에서 엽니다.
2. 인터넷 연결 없이 열립니다. 글꼴(Pretendard)도 폴더 안에 들어 있습니다.

## 보는 방법
- 맨 위 검정 바의 [시안01] [시안02] [시안03] 으로 시안을 바꿉니다. 마지막에 본 시안을 기억합니다.
- 시안03 을 고르면 [아이콘 삭제형] [아이콘 회색형] 버튼이 함께 보입니다.
- 헤더의 세 줄 메뉴(햄버거)에 마우스를 올리거나 누르면 전체 메뉴가 열립니다.
- 1단계 메뉴(워크툴 · 엑셀 · 파워포인트 …)에 마우스를 올리면 오른쪽 내용이 바뀝니다.
- Esc 를 누르거나 바깥을 누르면 닫힙니다. 아래로 스크롤하면 헤더 위 줄이 숨고, 위로 올리면 다시 보입니다.

## 맨 위 검정 바 (시안 확인용)
- 시안을 바꿔 보기 위한 바라서 디자인에 들어가지 않습니다.
- 실제 화면에 옮길 때는 `index.html` 의 `<div class="sian">` 한 줄과 `js/gnb.js` 안의 시안 바 연결 부분(`.sian` · `.sian__tone` 클릭 처리)을 같이 빼야 합니다. 한 줄만 지우면 스크립트 오류가 납니다.

## 임시 내용 (실제 데이터로 바꿀 것)
- 배경 `images/bg-main.jpg` 는 예스폼 메인 화면 캡처입니다.
- 블로그 최신 글 제목은 썸네일 글자에서 따온 임시 제목입니다.
- 에디터 추천 프롬프트 문장, 프리미엄 전용관 썸네일, 많이 찾는 서식 썸네일은 임시입니다.
- 업무 도구 · AI 인사말 카드의 채운 아이콘(도장 · 문서 · 말풍선)은 시안용으로 그린 SVG 입니다.

## 폴더 구성
- `css/` — font.css, gnb.css
- `fonts/` — PretendardVariable.woff2
- `images/` — banner-menu-v.jpg, banner-menu.jpg, bg-main.jpg, ic-stamp.png, logo-yesform.svg
- `images/blog/` — thumb_297.jpg, thumb_306.jpg, thumb_308.jpg, thumb_311.jpg
- `images/brand/` — chamjal.svg, editor.svg, excel.svg, gift.svg, payzon.svg, ppt.svg, sign.svg, thinkzone.svg, word.svg, worktool.svg
- `images/brand2/` — blog.svg, contract.svg, crown.svg, greeting.svg, resume.svg, stamp.svg, tool.svg
- `images/fam/` — chamjal.svg, gift.svg, payzon.svg, sign.svg, thinkzon.svg
- `images/pop/` — 65490224.jpg, 69895437.jpg, 69915990.jpg, 69916221.jpg, 70147717.jpg, 70516737.jpg, 71051619.jpg, 71104451.jpg, 72978336.jpg, 73309004.jpg, 73741411.jpg
- `images/thumb/` — thumb-nda.jpg, thumb-nda2.jpg, thumb-notice.jpg, thumb-proxy.jpg
- `index.html`
- `js/` — gnb.js
