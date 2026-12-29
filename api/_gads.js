// 경쟁사 대응 체크리스트 → 구글애즈 키워드 끄기·다시 켜기 (2026-12-29). api/_compet.js 가 구글 항목일 때만 쓴다.
// 대상은 예스폼_SA 계정의 캠페인 「예스폼싸인_SA」 키워드뿐이다. 입찰 전략이 「클릭수 최대화」라 키워드 입찰가는 다루지 않는다.
// 연결 정보: data/stats/google-ads-key.enc.json(암호화, STATS_UPDATE_KEY로 풂) { email, key }. 구글 클라우드 서비스 계정이며 화면에는 내려주지 않는다.
const crypto = require('crypto');
const F = require('./_statsfile');
const CID = '8703232618', CAMP = '23850429008', API = 'https://googleads.googleapis.com/v26/customers/' + CID;
const no = t => Object.assign(new Error(t), { say: t });
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
const b64 = x => Buffer.from(x).toString('base64url');

let creds = null, tok = null, list = null;
async function auth() {
  if (!creds) { let d = null; try { d = await F.readData('google-ads-key'); } catch {} if (!d || !d.email || !d.key) throw no('구글애즈가 아직 연결되지 않았습니다.'); creds = d; }
  if (tok && tok.exp > Date.now() + 60000) return tok.t;
  const n = Math.floor(Date.now() / 1000), h = `${b64('{"alg":"RS256","typ":"JWT"}')}.${b64(JSON.stringify({ iss: creds.email, scope: 'https://www.googleapis.com/auth/adwords', aud: 'https://oauth2.googleapis.com/token', iat: n, exp: n + 3600 }))}`;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${h}.${crypto.sign('RSA-SHA256', Buffer.from(h), creds.key).toString('base64url')}` }) });
  if (!r.ok) { creds = null; throw no(`구글 로그인 오류(${r.status})`); }
  const j = await r.json(); tok = { t: j.access_token, exp: Date.now() + j.expires_in * 1000 }; return tok.t;
}
async function call(path, body) {
  const r = await fetch(API + path, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await auth() }, body: JSON.stringify(body) });
  if (!r.ok) throw no(r.status === 401 || r.status === 403 ? '구글애즈 권한이 없습니다. 연결을 확인해 주세요.' : `구글애즈 응답 오류(${r.status})`);
  return r.json();
}
// 캠페인 안의 키워드 전체. 상태 표시용은 30초까지 재사용하고, 저장 전후에는 항상 새로 읽는다.
async function all(fresh) {
  if (!fresh && list && Date.now() - list.t < 30000) return list.v;
  const v = []; let pageToken;
  do {
    const j = await call('/googleAds:search', { query: `SELECT ad_group.name, ad_group_criterion.resource_name, ad_group_criterion.status, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type FROM ad_group_criterion WHERE campaign.id = ${CAMP} AND ad_group_criterion.type = 'KEYWORD' AND ad_group_criterion.negative = FALSE AND ad_group_criterion.status != 'REMOVED'`, ...(pageToken ? { pageToken } : {}) });
    for (const x of j.results || []) v.push({ id: x.adGroupCriterion.resourceName, status: x.adGroupCriterion.status, kw: x.adGroupCriterion.keyword.text, match: x.adGroupCriterion.keyword.matchType, group: x.adGroup.name });
    pageToken = j.nextPageToken;
  } while (pageToken);
  list = { t: Date.now(), v }; return v;
}
const pick = (L, o) => L.filter(x => x.group === o.group && norm(x.kw) === norm(o.kw));
function one(L, o) {
  const h = pick(L, o); if (!h.length) throw no('키워드를 찾지 못했습니다.');
  if (h.length > 1) throw no('검색 유형이 다른 같은 키워드가 여러 개라 바꾸지 않았습니다. 구글애즈에서 변경해 주세요.');
  return h[0];
}
async function plan(o) {
  if (o.p !== 'off') throw no('허용되지 않는 변경입니다.');
  const L = await all(true), k = one(L, o);
  if (k.status === 'ENABLED' && L.filter(x => x.group === o.group && x.status === 'ENABLED').length < 2) throw no('광고그룹에 남는 키워드가 없어 끄지 않았습니다.');
  return { k, field: 'status', set: { status: 'PAUSED' }, t: '광고 끄기' };
}
async function undo(o) {
  const k = one(await all(true), o); if (k.status !== 'PAUSED') throw no('이미 켜져 있는 키워드입니다.');
  return { k, field: 'status', set: { status: 'ENABLED' } };
}
async function put(p) {
  if (p.k.status === p.set.status) return p.k;
  if (!p.k.id.startsWith(`customers/${CID}/adGroupCriteria/`) || !['PAUSED', 'ENABLED'].includes(p.set.status)) throw no('허용되지 않는 변경입니다.');
  let er = null, k = null;
  try { await call('/adGroupCriteria:mutate', { operations: [{ updateMask: 'status', update: { resourceName: p.k.id, status: p.set.status } }] }); } catch (e) { er = e; }
  for (let i = 0; i < 3; i++) { if (i) await new Promise(r => setTimeout(r, 1000)); k = (await all(true)).find(x => x.id === p.k.id); if (k && k.status === p.set.status) return k; if (er) break; } // 구글애즈에서 다시 읽어 확인한다
  throw er || no('저장 뒤 값이 다릅니다. 구글애즈에서 확인해 주세요.');
}
// 지금 꺼져 있는지. 구글애즈에서 직접 바꾼 것도 화면에 맞게 보인다. 읽지 못하면 null
async function off(items) { try { const L = await all(); return Object.fromEntries(items.map(o => { const h = pick(L, o); return [o.key, h.length ? h.every(x => x.status === 'PAUSED') : null]; })); } catch { return {}; } }
module.exports = { auth, plan, undo, put, off, snap: k => ({ status: k.status }), idOf: k => k.id };
