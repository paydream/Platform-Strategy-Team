// 통계 데이터 — 목록(GET)은 누구나 볼 수 있고, 데이터(POST)는 통계 비밀번호를 맞혀야 내려준다.
// Vercel 환경변수: STATS_PASSWORD(통계 비밀번호), 데이터별 JSON(아래 LIST의 env).
// 저장소가 공개라 비밀번호·수치는 코드에 두지 않는다. 목록(제목·기간·출처)만 여기 둔다.
// auto: true 인 통계는 매일 자동 갱신된다 — 데이터는 data/stats/<id>.enc.json(암호화, api/_statsfile.js)에서 먼저 읽고,
// 없으면 env 값을 쓴다. 목록의 기간·업데이트 날짜도 그 파일의 meta로 바뀐다.
// file: true 인 항목(비밀번호 걸린 문서 등)은 data/stats/<id>.enc.json 에서만 읽는다. sidebar: false 면 사이드바 목록에 안 나온다.
const crypto = require('crypto');
const F = require('./_statsfile');
const { siteOk } = require('./_lib'); // 사이트 비밀번호로 로그인했으면 통계 비밀번호 없이 통과
// 성과 측정(perf) 데이터는 성과 측정 비밀번호 쿠키(pst_perf, middleware.js 와 같은 계산)가 있어야 내려준다.
function perfOk(req) {
  const pw = process.env.PERF_PASSWORD;
  if (!pw || !req || !req.headers) return false;
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)pst_perf=([0-9a-f]{64})/);
  if (!m) return false;
  const tk = crypto.createHmac('sha256', pw).update('pst-perf-v1').digest('hex');
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(tk));
}

// 메인 오른쪽 사이드바 "통계 데이터" 목록. 새 통계를 올리면 맨 앞에 추가하고, 데이터는 env에 넣는다.
const LIST = [
  { id: 'membership-notice', file: true, sidebar: false },
  { id: 'compet-google', file: true, sidebar: false }, // 경쟁사 대응 화면의 구글 키워드 노출 (2026-12-29)
  { id: 'copy-guide', file: true, sidebar: false }, // 화면별 문구 가이드(copy-guide.html)의 조회수·오류 목록
  {
    id: 'clarity',
    title: '예스폼 오류 모니터링 (Clarity)',
    desc: '1시간마다 Clarity 자바스크립트 오류 점검 · 사이트 전체 · 결제 · 멤버십 페이지',
    product: '예스폼',
    period: '2026.11.25 ~',
    source: 'Microsoft Clarity',
    updated: '1시간마다',
    href: 'auto.html?id=clarity',
    file: true,
    sidebar: false,
  },
  {
    id: 'perf',
    title: '성과 측정 · 연말연초 업무 브리핑 모달',
    desc: 'GA4 brief_modal_* 이벤트 (노출 · 클릭 · 닫기 · 결제)',
    product: '예스폼',
    period: '2026.11.23 ~',
    source: 'GA4',
    updated: '매일 오후 5시',
    href: 'perf.html',
    file: true,
    sidebar: false,
  },
  {
    id: 'membership-plan',
    title: '예스폼 멤버십 요금제 변경 계획안 (2027)',
    desc: '요금제 시안 기반 변경 내용 · 고객별 가격 영향 · 일정 · 역할 · 결정 안건',
    product: '예스폼',
    period: '2027 개편',
    source: '요금제 시안 · 개편안 문서',
    updated: '2026-11-13',
    href: null, // 업무 아카이브 기획 프로젝트 화면에서 연다
    file: true,
    sidebar: false,
  },
  {
    id: 'yesform-age',
    title: '예스폼 한국 사용자 연령·해상도',
    desc: '연령대별 사용자 추이 · 연령별 기기·해상도 분포 · 많이 쓰는 해상도',
    product: '예스폼',
    period: '2022.09 ~ 2026.10 (4년 2개월)',
    source: 'GA4',
    updated: '2026-11-12',
    href: 'stats-age.html',
    env: 'STATS_DATA_YESFORM_AGE',
  },
  {
    id: 'marketing',
    title: '에디터/싸인 지표',
    desc: '방문·가입·결제 흐름 · 채널별 성과 · 일별/주별/월별 추이',
    product: '에디터 · 예스폼싸인',
    period: '2026.08 ~ 2026.11.10',
    source: 'GA4 · 싸인 관리자',
    updated: '2026-11-11',
    href: 'stats.html',
    env: 'STATS_DATA',
    auto: true,
  },
];

function same(given, secret) {
  if (!secret || typeof given !== 'string') return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(a, b);
}
const body = req => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
const wait = ms => new Promise(r => setTimeout(r, ms));
const pub = ({ env, ...rest }) => rest;
const dot = s => String(s || '').replace(/-/g, '.');
// 자동 갱신 통계는 파일 meta로 기간·업데이트 날짜를 바꿔 보여준다
async function withMeta(item) {
  if (!item.auto) return pub(item);
  try {
    const m = await F.readMeta(item.id);
    if (m && m.range) return { ...pub(item), period: `${dot(m.range.start).slice(0, 7)} ~ ${dot(m.range.end)}`, updated: `${m.updated} · 매일 자동` };
  } catch {}
  return pub(item);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // 예스폼 오류 모니터링 「확인 필요」(상단 메뉴 표시·확인 체크) — api/_clarityalert.js
  if (req.query && req.query.alert === 'clarity') return require('./_clarityalert')(req, res);
  // 예스폼싸인 월보고서 「월간 인사이트」·「액션 플랜」 직접 수정 저장 — api/_signnotes.js (2026-11-26)
  if (req.query && req.query.notes === 'sign') return require('./_signnotes')(req, res);
  // 경쟁사 대응 체크리스트 「적용」 → 네이버 검색광고 즉시 반영 — api/_compet.js (2026-12-23)
  if (req.query && req.query.notes === 'compet') return require('./_compet')(req, res);
  // 경쟁사 대응 「쇼츠·릴스」 제작 확인·라이브·피드백 저장 — api/_cmeta.js (2026-12-29)
  if (req.query && req.query.notes === 'cmeta') return require('./_cmeta')(req, res);
  // B 스쿼드 1분기 지표 「개발·과제 KPI」 담당자 카드 세부 목표·메모 저장 — api/_kpinotes.js (2026-12-16)
  if (req.query && req.query.notes === 'q1kpi') return require('./_kpinotes')(req, res);
  // 성과 측정 상세 「주간 인사이트」·「추천 액션플랜」 직접 수정 저장 — api/_perfnotes.js (2026-11-27)
  if (req.query && req.query.notes === 'perf') {
    if (!siteOk(req) || !perfOk(req)) return res.status(401).json({ error: '성과 측정 비밀번호가 필요합니다. 페이지를 새로고침해 주세요.' });
    return require('./_perfnotes')(req, res);
  }
  if (req.method === 'GET') return res.status(200).json({ list: await Promise.all(LIST.filter(x => x.sidebar !== false).map(withMeta)) });
  if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
  const site = siteOk(req);
  if (!site && !process.env.STATS_PASSWORD) return res.status(503).json({ error: '통계 비밀번호가 아직 설정되지 않았습니다.' });
  let b;
  try { b = body(req); } catch { return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' }); }
  if (!site && !same(String(b.password ?? ''), process.env.STATS_PASSWORD)) {
    await wait(800); // 무작위 대입을 느리게
    return res.status(401).json({ error: '비밀번호가 맞지 않습니다.' });
  }
  if (b.check) return res.status(200).json({ ok: true }); // 사이드바에서 비밀번호만 확인
  const requestId = String(b.id || 'marketing');
  if (/^marketing-(\d{4}-(?:0[1-9]|1[0-2]))$/.test(requestId)) {
    try {
      const archived = await F.readData(requestId);
      return archived ? res.status(200).json(archived) : res.status(404).json({ error:'보관된 지표가 없습니다.' });
    } catch { return res.status(503).json({ error:'지난 지표를 불러오지 못했습니다.' }); }
  }
  const item = LIST.find(x => x.id === requestId);
  if (!item) return res.status(404).json({ error: '없는 통계입니다.' });
  if ((item.id === 'perf' || item.id === 'membership-notice') && !perfOk(req)) return res.status(401).json({ error: '성과 측정 비밀번호가 필요합니다. 페이지를 새로고침해 주세요.' });
  let data = null;
  if (item.auto || item.file) { try { data = await F.readData(item.id); } catch { data = null; } }
  if (!data && item.env) { try { data = JSON.parse(process.env[item.env] || 'null'); } catch { data = null; } }
  if (!data) return res.status(503).json({ error: '통계 데이터가 아직 없습니다.' });
  return res.status(200).json(data);
};
