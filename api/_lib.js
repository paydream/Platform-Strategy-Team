// 서버 API 공용: GitHub 호출, 비밀번호 확인
// Vercel 환경변수: GITHUB_TOKEN, ADMIN_PASSWORD, TEAM_PASSWORD(코멘트용, 없으면 ADMIN_PASSWORD 사용)
// 사이트 비밀번호(SITE_PASSWORD, 없으면 STATS_PASSWORD)로 로그인한 쿠키가 있으면 팀 비밀번호·통계 비밀번호 없이 통과(siteOk). middleware.js 와 같은 계산.
const crypto = require('crypto');
const REPO = process.env.GITHUB_REPO || 'paydream/Platform-Strategy-Team';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const TOKEN = process.env.GITHUB_TOKEN;

async function gh(path, opts = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...opts,
    headers: {
      Accept: 'application/vnd.github+json', Authorization: `Bearer ${TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'design-archive',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 404 && opts.allow404) return null;
  const text = await res.text();
  if (!res.ok) { const e = new Error(`GitHub ${res.status}`); e.status = res.status; throw e; }
  return text ? JSON.parse(text) : null;
}
const enc = p => p.split('/').map(encodeURIComponent).join('/');

async function readJson(path, fallback) {
  const f = await gh(`/repos/${REPO}/contents/${enc(path)}?ref=${encodeURIComponent(BRANCH)}`, { allow404: true });
  if (!f) return { sha: null, data: fallback };
  // 1MB가 넘는 파일은 contents API가 내용을 비워(encoding: none) 준다 → blob API로 받는다 (2026-12-11 marketing.enc.json 1MB 초과)
  let c = f.content;
  if (!c || f.encoding === 'none') { const b = await gh(`/repos/${REPO}/git/blobs/${f.sha}`); c = b.content; }
  return { sha: f.sha, data: JSON.parse(Buffer.from(c, 'base64').toString('utf8')) };
}
async function writeJson(path, data, sha, message) {
  const body = { message, content: Buffer.from(JSON.stringify(data, null, 2) + '\n', 'utf8').toString('base64'), branch: BRANCH };
  if (sha) body.sha = sha;
  const r = await gh(`/repos/${REPO}/contents/${enc(path)}`, { method: 'PUT', body: JSON.stringify(body) });
  return r.content.sha;
}

function same(given, secret) {
  if (!secret || typeof given !== 'string') return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(a, b);
}
const adminOk = pw => same(pw, process.env.ADMIN_PASSWORD);
const teamOk = pw => same(pw, process.env.TEAM_PASSWORD || process.env.ADMIN_PASSWORD) || adminOk(pw);
// 사이트 로그인 쿠키 확인 (middleware.js 의 token 과 같은 값)
function siteOk(req) {
  const pw = process.env.SITE_PASSWORD || process.env.STATS_PASSWORD;
  if (!pw || !req || !req.headers) return false;
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)pst_site=([0-9a-f]{64})/);
  if (!m) return false;
  const tk = crypto.createHmac('sha256', pw).update('pst-site-v1').digest('hex');
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(tk));
}
const configured = () => Boolean(TOKEN && process.env.ADMIN_PASSWORD);

// 배포 트리거: 커밋은 자동 배포되지 않음(vercel.json git.deploymentEnabled=false). 화면·목록이 바뀌는 저장(아카이브 업로드, projects.json)만 Deploy Hook을 한 번 부른다.
// 데이터 파일 저장(plan-schedule, stats-update, work, comments, tracking 등)에서는 부르지 않는다.
// 디자인·기획 아카이브 업로드와 목록 저장은 배포를 막지 않고 바로 진행한다(2026-11-17 사용자 요청): 훅 호출이 실패하면 3번까지 다시 시도.
async function deploy(reason) {
  const url = process.env.DEPLOY_HOOK_URL;
  if (!url) { console.error('deploy hook: DEPLOY_HOOK_URL 없음', reason); return false; }
  for (let a = 0; a < 3; a++) {
    try { const r = await fetch(url, { method: 'POST' }); if (r.ok) return true; console.error('deploy hook', r.status, reason); }
    catch (e) { console.error('deploy hook failed', reason, e && e.message); }
    await new Promise(res => setTimeout(res, 800 * (a + 1)));
  }
  return false;
}

function body(req) { return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); }
function ghError(e) {
  return e.status === 401 ? '서버의 GitHub 토큰이 맞지 않거나 만료됐습니다.'
    : e.status === 403 ? '서버의 GitHub 토큰에 쓰기 권한이 없습니다.'
    : e.status === 409 ? '다른 저장과 겹쳤습니다. 잠시 뒤 다시 해 주세요.'
    : e.message && !e.status ? e.message : '처리 중 오류가 났습니다.';
}

module.exports = { REPO, BRANCH, gh, enc, readJson, writeJson, adminOk, teamOk, siteOk, configured, body, ghError, deploy };
