# 플랫폼전략팀 업무 아카이브 운영 규칙

이 저장소는 플랫폼전략팀(디자인/기획) 업무 아카이브(platform-strategy-team.vercel.app)입니다.
디자인 시안·기획서를 **프로젝트 → 버전(폴더) → 시안** 구조로 관리하고, 최종안 표시와 화면별 코멘트를 지원합니다.

## 절대 규칙: 덮어쓰기 금지
- 한 번 올린 시안 폴더·파일은 **고치거나 지우거나 이름을 바꾸지 않는다.** 같은 시안의 새 버전이라도 항상 새 폴더로 올린다.
- 새 파일은 `archive/YYYYMMDD-HHMMSS-영문이름/` 새 폴더에 넣는다. 폴더가 이미 있으면 멈춘다.
- 목록에서 빼려면 숨기기(`hidden: true`)나 휴지통(`trash`)을 쓴다. 시안 파일은 그대로 둔다.
- 예외(2026-12-11 사용자 결정): 휴지통 항목은 지운 날(`deleted`)부터 30일이 지나면 `.github/workflows/trash-purge.yml`(매일 04:00 KST, `.github/workflows/purge-trash.js`)이 목록·시안 폴더·해당 코멘트·주요 업무 핀까지 완전히 지운다. 다른 버전이 같은 폴더를 쓰면 폴더는 남긴다. 사람이 시안 파일을 직접 지우지는 않는다.
- 버전의 `folder`·`preview`·시안 `href`는 한 번 정해지면 바뀌지 않는다(`admin/model.js`의 `checkSave`가 막음).
- 바꿔도 되는 파일은 관리용뿐이다: `projects.json`, `data/comments.json`, 루트 `index.html`, `project.html`, `tracking.html`, `wbs.html`, `perf.html`, `work.html`, `calendar.html`, `stats*.html`(통계 화면), `gnb.css`·`gnb.js`(공통 GNB), `vercel.json`, `middleware.js`(사이트 비밀번호), `admin/`, `api/`, `data/`, `README.md`, `CLAUDE.md`, `.github/`.
- `.github/workflows/no-overwrite.yml`이 push마다 이 규칙을 검사한다.

## 배포 (2026-11-17~ 자동 배포 끔)
- Vercel Hobby는 하루 배포 생성 100회 한도이고, ignoreCommand로 빌드를 취소해도 배포 생성 수에는 들어간다. 2026-11-16에 데이터 저장 커밋 122건으로 한도를 넘겨 막혔다.
- 그래서 `vercel.json`의 `git.deploymentEnabled.main=false`로 **커밋이 배포를 만들지 않게** 했고, 같은 이유로 ignoreCommand는 뺐다(훅 배포가 데이터 커밋 직후에 취소되지 않도록). 데이터 저장(해야 할 일·일정·통계·코멘트·핀 등)은 아무리 많이 해도 배포와 무관하고, 화면은 API가 GitHub에서 바로 읽으므로 저장 즉시 반영된다.
- **디자인·기획 아카이브 업로드와 관리자 목록 저장은 배포를 막지 않고 바로 진행한다(2026-11-17 사용자 결정).** `/api/upload`·`/api/projects`가 저장 성공 직후 훅을 부르고(실패하면 3번까지 재시도), 그래도 실패하면 관리자 화면이 `/api/upload` `{action:'deploy'}`(관리자 비밀번호)로 한 번 더 요청한다. Hobby는 서버 함수(api/*.js) 12개 한도라 API 파일을 새로 늘리지 말 것(2026-11-17 13개로 배포 ERROR). 결과는 관리자 화면에 「바로 배포를 시작했습니다」 또는 「지금 배포」 버튼으로 보인다. 2026-11-17 훅 직접 호출로 배포 READY 확인.
- 화면·목록이 바뀌는 저장만 Deploy Hook(Vercel env `DEPLOY_HOOK_URL`, Settings > Git > Deploy Hooks `archive-deploy`)을 부른다: `/api/upload`(아카이브 올리기)와 `/api/projects`(관리자 목록 저장)가 성공 뒤 `L.deploy()`를 한 번 호출. 데이터 저장 API에는 넣지 않는다.
- 배포 전에도 보이게: 목록 화면(`index.html`·`project.html`·`work.html`·`gnb.js` 검색)은 `GET /api/projects`(GitHub 최신)를 먼저 읽고 안 되면 배포된 `projects.json`을 쓴다. 시안 파일은 배포된 정적 파일이 없으면 `vercel.json` rewrite로 `/api/raw`가 GitHub에서 바로 내준다. 그래서 올리기 직후 훅 배포가 실패·지연돼도 새 시안이 열린다.
- `index.html`, `stats*.html`, `api/` 같은 코드 파일을 GitHub에 직접 커밋한 경우는 **자동 배포되지 않는다.** 관리자 페이지에서 목록 저장을 한 번 하거나(훅 호출), Vercel 대시보드 Deployments에서 Redeploy를 눌러 배포한다. 여러 파일을 고칠 때는 모아서 커밋하고 배포는 마지막에 한 번만.
- 대시보드·훅 없이 배포가 필요하면: `vercel.json`의 `git.deploymentEnabled.main`을 true로 바꾼 커밋을 push(그 커밋이 배포됨) → 바로 다음 커밋에서 false로 되돌린다(배포 안 됨). 2026-11-17에 이 방법으로 배포.

## 사이트 전체 비밀번호 (`middleware.js`, 2026-11-13~)
- 사이트에 처음 들어오면 비밀번호 화면이 뜨고, 맞히면 30일짜리 쿠키(`pst_site`, HttpOnly)를 받아 모든 화면·데이터를 비밀번호 없이 본다. 시안 파일(`archive/`)·`projects.json`·API도 전부 이 뒤에 있다.
- 비밀번호 = Vercel env `SITE_PASSWORD`(없으면 `STATS_PASSWORD`). 값을 바꾸면 기존 쿠키는 모두 무효 → 다시 로그인. 잠그기(로그아웃) = `/__logout`.
- 쿠키 값 = HMAC-SHA256(비밀번호, 'pst-site-v1') hex. 서버 API는 `api/_lib.js`의 `siteOk(req)`로 같은 쿠키를 확인해 통계 비밀번호(`api/stats`)·팀 비밀번호(코멘트, 측정 관리 편집)를 대신한다. 관리자 비밀번호(관리자 화면·업로드·확정안·삭제)는 그대로.
- 예외(쿠키 없이 통과): `/robots.txt`, Aside 루틴 업로드 `POST /api/stats-update`·`POST /api/wbs`(자체 키 검사), 헤더 `x-pst-key` = `STATS_UPDATE_KEY`인 요청(루틴의 GET 확인용).
- 통계 화면(stats*.html)·비밀번호 문서 셸은 들어오면 바로 열리고, 쿠키가 없을 때만 예전 비밀번호 화면을 보여준다. 새 화면을 만들 때 따로 비밀번호를 넣지 않는다.

## 데이터 (`projects.json`, version 2)
- `projects[]`: `{ id, title, team('design'|'planning'), category, desc, created, updated, hidden, final, figma?, versions[] }`. 배열 순서 = 화면 순서.
- `versions[]`: `{ id, label('v1'…), title, desc(바뀐 점), created, folder, preview, hidden, figma?, items[{label, href}] }`. 오래된 것이 앞.
- `figma`: 피그마 원본 링크(https://www.figma.com/…만 허용). 시안 화면 헤더에 「피그마로 가기 ↗」 버튼으로 나옴(버전 것 → 없으면 프로젝트 것). **시안을 올릴 때 피그마에서 만든 것이면 반드시 링크를 넣는다.** 관리자 「새 시안 올리기」의 피그마 링크 칸은 자동으로 채워짐: zip 안 HTML에 적힌 피그마 주소나 `Figma … <22자 파일키> / 노드` 표기 → 없으면 기존 프로젝트의 마지막 피그마 링크. 서버(`admin/model.js` addUpload)도 링크 없이 올라온 새 버전에 이전 버전·프로젝트 링크를 이어 붙인다.
- `final`(확정안, 디자인 프로젝트는 관리자 3번의 "확정안" 칸이나 프로젝트 화면의 "이 시안을 확정안으로" 버튼으로 지정): `null` 또는 `{ version: 버전id, href: 시안경로|null }` (href가 null이면 버전 전체가 최종안).
- `trash[]`: `{type:'version', projectId, deleted, version}` 또는 `{type:'project', deleted, project}`. 보관 30일(`M.TRASH_DAYS`), 남은 날은 `M.trashDaysLeft`, 정리는 `M.purgeTrash`.
- 규칙 코드는 `admin/model.js` 한 곳(관리자 페이지와 서버 API가 같이 씀).

## 주요 업무 (`/work.html`, `data/work.json`)
- 프로젝트 화면(project.html) 헤더 「주요 업무에 추가」 버튼 → 핀. 다시 누르면 해제. 주요 업무 화면은 핀 꽂힌 프로젝트를 최근 추가 순 카드(메인과 같은 썸네일)로 보여주고, 썸네일 오른쪽 위 핀을 끄면 빠진다(되돌리기 가능).
- 저장: `data/work.json` `{ pins: [{ id, at }] }` ← `/api/work` (GET 목록, POST `{action:'pin'|'unpin', project}`, 사이트 로그인 쿠키만 있으면 누구나). 이 파일만 바뀐 커밋은 재배포 안 함(ignoreCommand).

## 코멘트 (`data/comments.json`)
- `{ comments: [{ id, project, version, href, author(30자), text(500자), created(ISO) }] }`
- 작성: 팀 비밀번호(`TEAM_PASSWORD`, 없으면 `ADMIN_PASSWORD`). 삭제: 관리자 비밀번호.
- 이 파일만 바뀐 커밋은 재배포하지 않는다(`vercel.json` ignoreCommand). 코멘트는 `/api/comments`가 GitHub에서 바로 읽는다.

## 화면·API
- `/` 프로젝트 목록(전체/디자인/기획), `/project.html?id=…` 시안 보기(기본 = 항상 마지막에 올린 버전, 확정안은 표시만 함(2026-11-17 사용자 결정). 버전이 2개 이상이면 왼쪽 사이드바에 최근 3개 버전 링크(`&v=버전id`), 보고 있는 버전이 그 밖이면 아래에 따로 표시, 시안 전환은 시안 화면 안의 자체 전환 바를 쓰고 페이지가 iframe 경로를 따라감), 헤더 "코멘트" 버튼 → 작성 모달 → 저장 시 오른쪽 사이드바에 코멘트 표시, `/admin/` 관리자.
- **기획(`team: planning`) 프로젝트는 버전 관리 없음**: 시안 보기는 최종본(마지막에 올린 버전) 하나만 보여 주고 왼쪽 버전 목록과 주소의 `v` 선택을 쓰지 않는다. 목록 카드에도 "최종본"만 표시한다. 새로 올리면 그 버전이 곧 최종본이 된다(이전 폴더는 덮어쓰기 금지 규칙대로 남김).
- `/api/projects`(목록 저장), `/api/upload`(올리기), `/api/comments`(코멘트). Vercel 환경변수: `GITHUB_TOKEN`, `ADMIN_PASSWORD`, `TEAM_PASSWORD`(선택).

## 예전 위치(2026.10.07~08에 올린 것, 그대로 유지)
- 루트 `yesform-main.html`, `v01-1/`, `v02/`, `v03/`, `css/`, `js/`, `assets/`
- `yesform-main-1008/`, `yesform-main-1008-2/`

## GA4·GTM 측정 관리 (`/tracking.html`)
- GA4에 넣는 이벤트를 설계 → GTM·개발 구현 → 수집 확인까지 관리하는 화면. 헤더 "측정 관리" 버튼.
- 측정 항목: `data/tracking.json` (`{ version, updated, products[], sources[], wbs[], items[] }`). `items[]`: `{ id, product(yesform|sign|editor), kind(new|fix|existing), funnel, event, eventType, title, metrics, fire, dedupe, paramsReq[], paramsOpt[], impl(처리 주체), how, status, owner, due, gtm{container,version,tags[]}, note, log[{date,by,text}], updated }`.
- 상태: plan(계획) · gtm(GTM 작업 중) · dev(개발 요청) · verify(검증 필요) · live(수집 중) · done(완료, 제거·수정) · hold(보류).
- 쓰기: `/api/tracking` — 추가·수정·이력은 팀 비밀번호, 삭제는 관리자 비밀번호. 이 파일만 바뀐 커밋은 재배포 안 함(ignoreCommand), 화면은 API로 GitHub에서 바로 읽음.
- 스냅샷: `data/tracking-snapshot.json` = GTM 컨테이너(태그·트리거·게시 이력), GA4 이벤트별 일별 수집량(최근 28일), GA4 맞춤 정의 목록. 자동 갱신 안 됨 — GTM 내부 API·GA4에서 다시 뽑아 이 파일을 덮어쓰면 갱신(재배포됨).
- 원본 설계는 Google 시트 「GA4개선(WBS포함)」(01 예스폼 신규 · 02 제거·수정 · 03 싸인 신규 · 04 개발 필수 · WBS). 2026-11-12에 시트 내용으로 처음 채움.

## 통계 · 에디터/싸인 지표 (`/stats.html`, 매일 자동 갱신)
- 헤더 GNB의 "에디터/싸인 지표" 버튼(매일 보는 메뉴라 고정). 에디터·예스폼싸인 탭 × 월 탭. 사이트 비밀번호로 로그인하면 바로 열림.
- 데이터: `data/stats/marketing.enc.json` — 저장소가 공개라 AES-256-GCM으로 암호화(`api/_statsfile.js`, 키는 `STATS_UPDATE_KEY`에서 파생). `meta`(업데이트 날짜·기간)만 평문. 파일이 없으면 env `STATS_DATA`(예전 스냅샷)를 쓴다.
- 갱신: 매일 아침 Aside 루틴이 GA4(에디터·싸인 속성)와 싸인 관리자 통계에서 전날까지 다시 뽑아 `POST /api/stats-update` `{ key, id:'marketing', data }`로 보낸다(키 = `STATS_UPDATE_KEY`). API가 암호화해 GitHub에 커밋. 이 파일만 바뀐 커밋은 재배포 안 함(ignoreCommand), `/api/stats`가 GitHub에서 바로 읽는다(60초 캐시).
- 목록(사이드바)의 기간·업데이트 날짜는 `auto: true` 항목이면 파일 meta로 자동 표시된다.

## 팀 WBS (`/wbs.html`, 비밀번호 없음, 매일 17:00 갱신)
- 헤더 GNB "팀 WBS". 디자인 심현지 · 기획 박채은 개인 일정(지금 하는 일, 다음 일정, 휴가, 주별 부하, 기간별 빈 평일, 간트).
- 데이터: `data/stats/wbs.enc.json`(암호화, `api/_statsfile.js` 재사용, 재배포 없음). 화면은 `GET /api/wbs`로 읽는다. 실패하면 현황판 API를 바로 부르고(휴가 없음), 그것도 실패하면 파일 안 저장본.
- 갱신: 매일 17시 Aside 루틴이 (1) 현황판 `https://yesform-bs-dashboard.vercel.app/api/master?tab=통합일정` WBS와 (2) 예스폼 관리자 연차/휴가 달력(`formadmin.yesform.com/admin/admin/newVacation/huga_calendar.php?Year=&Month=`, 이번 달~+2달, 심현지·박채은만)을 모아 `POST /api/wbs` `{ key, data }`(키 = `STATS_UPDATE_KEY`). 데이터: `{ updated, updatedAt, wbs{fetchedAt, sheetCollected, rows[]}, leaves{ok, fetchedAt, months[], items[{date,team,name,type}]} }`.
- 휴가 계산: 반반차 0.25일, 반차 0.5일, 그 외는 하루. 하루 휴가는 빈 날에서 뺀다.
- 분류: 담당자 `hyunji sim`/`PARK CHAEEUN` → 해당 사람. 담당자 칸이 비면 업무명 ‘디자인’(시스템·토큰·가이드 제외) → 심현지, ‘기획’ → 박채은, 그 하위 업무도 같은 사람. 제외 프로젝트: 웹 업무자동화(박지훈), 에디터·싸인 통합(상세 시트와 중복), 예스폼(주간 회의), 마케팅, 주요 콘텐츠. 규칙은 `wbs.html`의 `PEOPLE`/`SKIP`.

## 공통 GNB (`gnb.css` · `gnb.js`)
- 한 줄(높이 60px, 아래 테두리 포함): 왼쪽 "플랫폼전략팀" 텍스트 로고(이미지 마크 없음, 누르면 메인 홈 `./`) · 메뉴(아이콘+메뉴명) · 화면별 버튼(`.gnb-util`) · 맨 오른쪽 구분선 뒤 「관리자」(`.gnb-side`).
- 메뉴 순서: 업무 아카이브 · 주요 업무 · 에디터/싸인 지표 · 팀 WBS · 캘린더 · GA(측정 관리, tracking.html) · 데이터 · [검색창] | 관리자. 메뉴 추가·순서·아이콘 변경은 `gnb.js`의 `MENU`만 고치면 모든 화면에 반영된다(`side: true`면 맨 오른쪽 따로). 스타일은 `gnb.css`.
- 화면 마크업: `<header class="gnb"><div class="wrap gnb-top"><a class="gnb-logo" href="./"><strong>플랫폼전략팀</strong></a><div class="gnb-util">화면별 버튼(잠그기 등)</div></div><nav class="wrap gnb-nav" data-current="메뉴id"></nav><script src="gnb.js"></script></header>`, `<head>`에 `<link rel="stylesheet" href="gnb.css">`. `gnb.js`가 nav를 로고와 `.gnb-util` 사이로 옮기고 관리자를 끝에 붙인다.
- 검색: `gnb.js`의 `initSearch`가 메뉴 오른쪽에 검색창을 붙인다. 메뉴(label + `kw` 추가 검색어)와 업무 아카이브 프로젝트(`projects.json`의 제목·설명·카테고리·버전명)를 띄어쓰기 단어 모두 포함으로 찾는다. 결과를 누르면 그 화면/`project.html?id=`로, 선택 없이 Enter면 `./?q=검색어`(메인 목록 검색창에 채워짐)로 간다. 단축키 `/`. 640px 이하에서는 숨긴다.
- 왼쪽 햄버거 메뉴(2026-12-28~): 로고 앞 버튼을 누르면 왼쪽 사이드바가 열린다. 상위 메뉴 > 하위 메뉴 트리이고 하위는 처음부터 펼쳐 둔다. 메뉴 추가는 `gnb.js`의 `TREE`(상위 = 한 줄, 하위 = `items` 한 줄)만 고친다. GNB 검색에도 함께 나온다.
- 메뉴 id: `archive`, `work`(work.html), `metrics`(stats.html), `wbs`, `calendar`(calendar.html), `tracking`, `stats`(데이터 = stats-age*.html), `admin`. 새 화면을 만들면 같은 마크업을 쓴다.

## 화면별 문구 가이드 (`/copy-guide.html`, 2026-12-28~)
- 햄버거 메뉴 > 업무 도구 > 화면별 문구 가이드. 예스폼 화면의 문구를 캡처 위에서 확인하고 수정안을 적는 화면. 화면 전체 폭을 쓴다.
- 문구·위치: `data/copy-guide/guide.json`, 캡처: `data/copy-guide/shots/`(전체), `data/copy-guide/thumbs/`(목록용). 다시 만들면 이 폴더를 덮어쓴다.
- GA4 조회수·오류 목록: `data/stats/copy-guide.enc.json`(암호화). `POST /api/stats {id:'copy-guide'}`로 읽고, `POST /api/stats-update { key, id:'copy-guide', data:{ updated, range, usage, issues } }`로 저장한다. 이 파일이 없으면 조회수만 「측정 불가」로 나온다.
- 온라인 도장 화면(stamp, stamp-list, stamp-review)은 이용자 이름이 새겨진 도장·서명을 가린 캡처만 올린다.
- 수정안·상태·기준 표기는 보는 사람의 브라우저(localStorage)에만 저장되고 팀에 공유되지 않는다.

## 캘린더 (`/calendar.html`)
- GNB "캘린더". 우리 팀 3명(유영경·심현지·박채은) 일정만 보여준다. 월 달력(월~일) + 그 달 목록 + 항목 상세. 사람 칩으로 거른다. 화면에 데이터 출처(플로우 등)는 표시하지 않는다. 현황판 WBS는 쓰지 않는다(2026-11-13 사용자 요청).
- 플로우: `GET /api/calendar` → `data/stats/calendar.enc.json`(암호화, `api/_statsfile.js` 재사용, 재배포 없음). 플로우 「전체 업무」(게시판 업무, DM 제외)에서 작업자(담당자)에 ykwillow@·sim2@·cheun611@yesform.com이 있는 업무 중 등록일 또는 시작·마감일이 기준일 3개월 전 이후인 것. 기간이 없으면 등록일에 「기간 미정」 빗금 막대로 둔다. 갱신: `POST /api/calendar` `{ key, data:{ updated, updatedAt, flow:{ fetchedAt, range, rule, items[{id,title,proj,st,team[],workers[],start,end,reg,edit,by,parent,prog}] } } }`, 키 = `STATS_UPDATE_KEY`(미들웨어 통과는 헤더 `x-pst-key`). 수집은 플로우 로그인 탭에서 `/ACT_GRID_TASK_LIST_R001.jct`(본문 `_JSON_=` + encodeURIComponent 2번, FILTER_REC에 담당자 USER 필터, GROUP_REC [], TREE_MODE_YN N, PG_NO 페이지)로 한다. 2026-11-13 첫 수집 50건(8/13~11/13).
- 직접 추가 일정: 화면의 「+ 일정 추가」(또는 날짜 칸 더블클릭)로 추가하고, 상세에서 수정·삭제한다. 필드 { id, title, start, end, team[유영경|심현지|박채은], st(예정|진행 중|완료), memo, link, created, updated }. 저장 `data/stats/calendar-manual.enc.json`(암호화 { items }, 재배포 없음). `POST /api/calendar` `{ action:'save', item }`(item.id 없으면 추가) / `{ action:'delete', id }` — 사이트 로그인 쿠키(siteOk) 또는 팀 비밀번호. `GET /api/calendar`가 업무 저장본과 함께 `manual` 배열로 준다. 업무 저장본 갱신(`{ key, data }`)은 이 파일을 건드리지 않는다.

## 비밀번호 문서 (기획 계획안 등)
- 업무 아카이브 프로젝트로 올리되, 시안 폴더의 index.html은 비밀번호 화면(셸)만 두고 본문은 넣지 않는다(저장소·시안 폴더는 공개로 서빙됨).
- 본문: `data/stats/<id>.enc.json` (`api/_statsfile.js`와 같은 AES-256-GCM, 키는 `STATS_UPDATE_KEY`에서 파생). 데이터 `{ title, updated, html }`.
- `api/stats.js` LIST에 `{ id, file: true, sidebar: false }`로 등록 → 통계 비밀번호(`STATS_PASSWORD`)를 맞히면 `POST /api/stats {password, id}`가 본문을 준다. 사이드바 목록에는 안 나온다.
- 지금 항목: `membership-plan` 예스폼 멤버십 요금제 변경 계획안 (2027) → `archive/20261113-112032-yesform-membership-plan/` (2026-11-13).
- 본문을 고치려면 새 본문을 같은 방식으로 암호화해 `data/stats/<id>.enc.json`을 덮어쓴다(이 파일만 바뀐 커밋은 재배포 없음).
- `membership-plan` v2(`archive/20261113-141552-yesform-membership-plan-v2/`)는 셸이 화면을 직접 그린다: 본문 데이터의 `plan`(요금제·오픈안·결정 필요 등 JSON)을 쓰고, `html`은 v1 셸 호환용이다.
- 팀별 일정은 화면에서 직접 추가·수정·삭제한다: `POST /api/plan-schedule { doc, password, action:'get'|'save'|'delete' }` → `data/stats/<doc>-schedule.enc.json`(`{ rows:[{id,team,kind(task|milestone),task,start,end,st,note}], updated }`). 권한은 사이트 로그인 쿠키·통계 비밀번호·팀 비밀번호. 허용 문서는 `api/plan-schedule.js`의 `DOCS`.

## 성과 측정 (`/perf.html`, 2026-11-24~, 매일 오후 5시 자동)
- GNB 「성과 측정」. 위: 고른 측정 항목의 대시보드(리스트 헤더), 아래: 앨범형 측정 목록(썸네일 카드).
- 목록: `data/perf.json` `{ items: [{ id, title, desc, product, status, start, events, gtm, thumb, archive, explore, dash }] }` — 썸네일은 `assets/perf/`. 새 측정을 추가하면 이 파일에 항목을 넣는다(배포 필요). `dash`가 있으면 그 id의 데이터를 `POST /api/stats {id}`로 읽어 대시보드를 그린다.
- 데이터: `data/stats/perf.enc.json`(암호화). Aside 루틴(매일 17시)이 GA4 예스폼(255821535)에서 brief_modal_* 이벤트를 뽑아 `POST /api/stats-update {key, id:'perf', data}`로 저장(재배포 없음). 원본 탐색 보고서: 「연말연초 업무 브리핑 모달」 kxmY8iGOQea32A2Fx3AS-A (탭 ①~⑦과 같은 조회).
- 맞춤 측정기준(이벤트 범위) 순서: group2 slot 45 일정명(brief_item) · 46 일정 날짜 · 47 필터 · 48 링크 종류 · 49 서식 고유번호 · 50 서식명.
