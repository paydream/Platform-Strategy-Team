// 예스폼싸인 경쟁사 대응 체크리스트 → 네이버 검색광고·구글애즈 즉시 반영 (2026-12-23, 구글 2026-12-29)
// Vercel Hobby 서버 함수 12개 제한 때문에 api/stats.js 가 ?notes=compet 요청을 이 파일로 넘긴다.
// GET  /api/stats?notes=compet            → { week, items: { 키: { st:'hold'|'busy'|'done'|'fail', t, at } } }
// POST /api/stats?notes=compet { key, v } → v: 'apply'(광고 저장) | 'undo'(직전 값으로 되돌림) | 'hold'(유지) | 'clear'(선택 해제)
// 바꿀 내용은 화면이 보내지 않는다. 아카이브에 올라간 최신 버전의 제안에서 서버가 직접 읽는다.
// 네이버 키: 환경변수 NAVER_SA_KEY, NAVER_SA_SECRET, NAVER_SA_CUSTOMER. 없으면 data/stats/naver-key.enc.json(암호화, STATS_UPDATE_KEY로 풂). 화면에는 내려주지 않는다. 기록: data/stats/compet-apply.enc.json(암호화)
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');
const G = require('./_gads'); // 구글 항목(o.ch === 'google')
const ID = 'compet-apply', PROJECT = '20261223-150416-sign-compet-response', MAX_BID = 5000, MAX_PCT = 30;
const GRP = { '전자서명관련': '예스폼싸인_전자서명관련', '주요키워드': '예스폼싸인_전자서명관련_주요키워드' };
const nsp = s => String(s || '').replace(/\s/g, '');
const no = (t) => Object.assign(new Error(t), { say: t });
const now = () => new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

let creds = null;
async function auth() {
  const e = process.env;
  if (e.NAVER_SA_KEY && e.NAVER_SA_SECRET && e.NAVER_SA_CUSTOMER) return { key: e.NAVER_SA_KEY, secret: e.NAVER_SA_SECRET, customer: e.NAVER_SA_CUSTOMER };
  if (!creds) { let d = null; try { d = await F.readData('naver-key'); } catch {} if (!d || !d.key || !d.secret || !d.customer) throw no('네이버 광고가 아직 연결되지 않았습니다.'); creds = d; }
  return creds;
}
async function call(path, method = 'GET', body) {
  const A = await auth();
  const ts = String(Date.now()), sig = crypto.createHmac('sha256', A.secret).update(`${ts}.${method}.${path.split('?')[0]}`).digest('base64');
  const r = await fetch('https://api.searchad.naver.com' + path, { method, signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Timestamp': ts, 'X-API-KEY': A.key, 'X-Customer': A.customer, 'X-Signature': sig }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw no(`네이버 응답 오류(${r.status})`);
  return r.json();
}

let offerCache = null;
async function offers() {
  const pj = await L.readJson('projects.json', null), list = Array.isArray(pj.data) ? pj.data : pj.data.projects;
  const p = list.find(x => x.id === PROJECT), hs = [...new Set(JSON.stringify(p || {}).match(/archive\/\d{8}-\d{6}-sign-compet-response[a-z0-9-]*/g) || [])].sort(), dir = hs[hs.length - 1];
  if (!dir) throw no('체크리스트 버전을 찾지 못했습니다.');
  if (offerCache && offerCache.dir === dir) return offerCache;
  const f = await L.gh(`/repos/${L.REPO}/contents/${L.enc(dir + '/index.html')}?ref=${encodeURIComponent(L.BRANCH)}`), b = await L.gh(`/repos/${L.REPO}/git/blobs/${f.sha}`);
  const m = Buffer.from(b.content, 'base64').toString('utf8').match(/<script type="application\/json" id="offers">([\s\S]*?)<\/script>/);
  if (!m) throw no('이 버전에는 바로 반영할 제안이 없습니다.');
  return (offerCache = { dir, ...JSON.parse(m[1]) });
}

// 항상 GitHub에서 새로 읽고, 겹치면 다시 읽어 합친다.
async function state(edit) {
  for (let a = 0; ; a++) {
    const f = await L.readJson(F.pathOf(ID), null), d = f.data ? F.open(f.data) : { weeks: {}, log: [] };
    if (!edit) return d;
    const out = edit(d); d.log = d.log.slice(-300);
    try { await L.writeJson(F.pathOf(ID), F.seal(d, { updated: new Date().toISOString().slice(0, 10) }), f.sha, '경쟁사 대응 체크리스트 기록'); return out; }
    catch (e) { if (a > 3 || (e.status !== 409 && e.status !== 422)) throw e; await new Promise(r => setTimeout(r, 200 * (a + 1))); }
  }
}

const get = id => call('/ncc/keywords/' + encodeURIComponent(id));
const snap = k => ({ userLock: k.userLock, bidAmt: k.bidAmt, useGroupBidAmt: k.useGroupBidAmt, editTm: k.editTm });
async function find(kw, group) {
  const c = (await call('/ncc/campaigns')).filter(x => x.name === '예스폼싸인'); if (c.length !== 1) throw no('캠페인을 찾지 못했습니다.');
  const gs = await call('/ncc/adgroups?nccCampaignId=' + c[0].nccCampaignId), hit = {};
  await Promise.all(Object.keys(GRP).map(async g => {
    const f = gs.filter(x => x.name === GRP[g]); if (f.length !== 1) throw no('광고그룹을 찾지 못했습니다.');
    hit[g] = (await call('/ncc/keywords?nccAdgroupId=' + f[0].nccAdgroupId)).filter(x => nsp(x.keyword) === nsp(kw));
    hit[g].groupOn = !f[0].userLock;
  }));
  if (!hit[group] || hit[group].length !== 1) throw no('키워드를 찾지 못했습니다.');
  return hit;
}
// 저장할 값 하나만 정한다. 안전 조건에 걸리면 바꾸지 않는다.
async function plan(o, at, last) {
  const hit = await find(o.kw, o.group), k = await get(hit[o.group][0].nccKeywordId);
  if (o.p === 'off' || o.p === 'on') {
    const lock = o.p === 'off';
    if (lock && !k.userLock) {
      let live = 0; for (const g of Object.keys(GRP)) if (g !== o.group && hit[g].groupOn) for (const x of hit[g]) if (!(await get(x.nccKeywordId)).userLock) live++;
      if (!live) throw no('남길 키워드가 꺼져 있어 끄지 않았습니다.');
    }
    return { k, field: 'userLock', set: { userLock: lock }, t: lock ? '광고 끄기' : '광고 켜기' };
  }
  const pct = Number(o.p);
  if (!Number.isInteger(pct) || !pct || Math.abs(pct) > MAX_PCT) throw no('허용 범위를 벗어난 변경입니다.');
  if (k.useGroupBidAmt) throw no('그룹 입찰가를 쓰는 키워드라 바꾸지 않았습니다.');
  const mine = last && last.v === 'undo' && last.ok && last.after && last.after.editTm === k.editTm;
  if (!mine && !(Date.parse(k.editTm) <= Date.parse(at))) throw no('제안을 만든 뒤에 수정된 키워드라 바꾸지 않았습니다.');
  const to = Math.round(k.bidAmt * (1 + pct / 100) / 10) * 10;
  if (to < 70 || to === k.bidAmt || (pct > 0 && to > MAX_BID)) throw no('입찰 상한을 넘거나 바꿀 수 없는 값입니다.');
  return { k, field: 'bidAmt', set: { bidAmt: to, useGroupBidAmt: false }, t: `입찰가 ${Math.abs(pct)}% ${pct > 0 ? '올리기' : '내리기'}` };
}
const has = (k, set) => Object.keys(set).every(x => k[x] === set[x]);
async function put(p) {
  if (has(p.k, p.set)) return p.k;
  let er = null;
  try { await call(`/ncc/keywords/${encodeURIComponent(p.k.nccKeywordId)}?fields=${p.field}`, 'PUT', { nccKeywordId: p.k.nccKeywordId, nccAdgroupId: p.k.nccAdgroupId, ...p.set }); } catch (e) { er = e; }
  const k = await get(p.k.nccKeywordId); // 네이버에서 다시 읽어 확인한다
  if (!has(k, p.set)) throw er || no('저장 뒤 값이 다릅니다. 네이버 광고에서 확인해 주세요.');
  return k;
}
// 구글 항목은 구글애즈의 지금 상태를 함께 본다. off = 이번 주 체크리스트 밖에서 이미 꺼진 키워드
async function view(d, of) {
  const items = { ...(d.weeks[of.week] || {}) }, L = of.items.filter(o => o.ch === 'google'), now_ = L.length ? await G.off(L) : {};
  for (const [k, is] of Object.entries(now_)) { const c = items[k]; if (is === true && !(c && (c.st === 'done' || c.st === 'busy'))) items[k] = { st: 'off' }; if (is === false && c && c.st === 'done') delete items[k]; }
  return { week: of.week, items };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!L.siteOk(req)) return res.status(401).json({ error: '사이트 비밀번호가 필요합니다.' });
  try {
    if (req.method === 'GET') { const o = await offers(); return res.status(200).json(await view(await state(), o)); }
    if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
    if (!/^application\/json/.test(req.headers['content-type'] || '') || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return res.status(403).json({ error: '허용되지 않는 요청입니다.' });
    const b = L.body(req), key = String(b.key || ''), v = String(b.v || ''), of = await offers(), o = of.items.find(x => x.key === key), W = of.week;
    if (!o || !['apply', 'undo', 'hold', 'clear'].includes(v)) return res.status(400).json({ error: '이번 주 제안에 없는 항목입니다.' });
    if (b.week !== W) return res.status(409).json({ error: '새 버전이 올라왔습니다. 새로고침해 주세요.' });
    const id = crypto.randomUUID();
    if (v === 'hold' || v === 'clear') {
      const d = await state(s => { const w = s.weeks[W] = s.weeks[W] || {}, c = w[key]; if (c && (c.st === 'done' || (c.st === 'busy' && Date.now() - c.ms < 60000))) throw no('이미 반영했거나 반영 중인 항목입니다.'); if (v === 'hold') w[key] = { st: 'hold', at: now() }; else delete w[key]; return s; });
      return res.status(200).json(await view(d, of));
    }
    const g = o.ch === 'google';
    await (g ? G.auth() : auth());
    // 1) 같은 항목이 두 번 저장되지 않게 먼저 표시한다
    let prev = null, last = null;
    await state(s => { const w = s.weeks[W] = s.weeks[W] || {}, c = w[key]; prev = c || null; if (c && c.st === 'busy' && Date.now() - c.ms < 60000) throw no('반영 중인 항목입니다.'); if (v === 'apply' && !g && c && c.st === 'done') throw no('이미 반영한 항목입니다.'); if (v === 'undo' && !g && !(c && c.st === 'done')) throw no('되돌릴 내용이 없습니다.'); last = s.log.filter(x => x.week === W && x.key === key).pop() || null; w[key] = { st: 'busy', id, ms: Date.now(), at: now() }; });
    let r, entry = { id, week: W, key, v, time: new Date().toISOString() };
    try {
      let p;
      if (g) p = v === 'apply' ? await G.plan(o) : await G.undo(o);
      else if (v === 'apply') p = await plan(o, of.at, last);
      else {
        if (!last || !last.ok || last.v !== 'apply') throw no('되돌릴 기록이 없습니다.');
        const k = await get(last.kid), set = last.field === 'userLock' ? { userLock: last.before.userLock } : { bidAmt: last.before.bidAmt, useGroupBidAmt: last.before.useGroupBidAmt };
        if (k.editTm !== last.after.editTm) throw no('반영 뒤에 다시 수정된 키워드라 되돌리지 않았습니다.');
        p = { k, field: last.field, set };
      }
      Object.assign(entry, { kid: g ? G.idOf(p.k) : p.k.nccKeywordId, field: p.field, before: g ? G.snap(p.k) : snap(p.k) });
      const k2 = await (g ? G : { put }).put(p); Object.assign(entry, { ok: true, after: g ? G.snap(k2) : snap(k2) });
      r = v === 'apply' ? { st: 'done', t: p.t, at: now() } : null;
    } catch (e) { const t = e.say || (g ? '구글애즈에 연결하지 못했습니다.' : '네이버에 연결하지 못했습니다.'); Object.assign(entry, { ok: false, t }); r = v === 'undo' ? (prev ? { ...prev, er: t } : { st: 'fail', t, at: now() }) : { st: 'fail', t, at: now() }; }
    // 2) 결과와 이전 값을 기록한다
    const d = await state(s => { const w = s.weeks[W] = s.weeks[W] || {}; if (r) w[key] = r; else delete w[key]; s.log.push(entry); return s; });
    return res.status(200).json({ ok: entry.ok, ...(await view(d, of)) });
  } catch (e) { return res.status(e.say ? 409 : 500).json({ error: e.say || L.ghError(e) }); }
};
