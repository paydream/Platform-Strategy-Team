// B 스쿼드 1분기 지표(sign-q1.html) 「개발·과제 KPI」 담당자 카드의 세부 목표·메모 저장 (2026-12-16 사용자 요청)
// 담당자가 자기 정성 KPI를 달성하려고 직접 세부 목표와 메모를 쓴다.
// Vercel Hobby 서버 함수 12개 제한 때문에 따로 함수로 두지 않고 api/stats.js 가 ?notes=q1kpi 요청을 이 파일로 넘긴다(밑줄 파일은 함수로 안 셈).
// GET  /api/stats?notes=q1kpi → { people: { <담당 id>: { goals: [{ id, k, t, due, st, at }], memos: [{ id, t, at }], at } } }
// POST /api/stats?notes=q1kpi { p(담당 id), op, ... } → 그 담당 값만 바꿔 저장 후 { ok, people }
//   op: goal-add { k(KPI id), t, due? } · goal-set { id, t?, due?, st? } · goal-del { id }
//       memo-add { t } · memo-set { id, t } · memo-del { id }
//   due: 'YYYY-MM-DD' 또는 빈 문자열. st: 'todo' | 'done'.
// 인증: 사이트 비밀번호 쿠키(siteOk) + 1분기 목표 비밀번호 쿠키(pst_q1, middleware.js 와 같은 계산).
// 저장: data/stats/q1-kpi-notes.enc.json (저장소가 공개라 암호화, 재배포 없음).
// 여러 사람이 동시에 저장해도 덮어쓰지 않도록 캐시 없이 매번 새로 읽고, 겹치면(409/422) 다시 읽어 같은 변경을 다시 적용한다.
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');
const ID = 'q1-kpi-notes';
const PEOPLE = ['ingook', 'chaeeun', 'yeongjin', 'dasom', 'sujin', 'giwon'];
const MAX_GOALS = 60, MAX_MEMOS = 200;
const clip = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').slice(0, n);
const newId = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const Q1_TOKEN = '8d52eeaa5b5c1ef36cdb86e09529e57abf534f0c93ea3b8a23cc22e314a1c039'; // middleware.js 와 같은 값

function q1Ok(req) {
  const m = String((req && req.headers && req.headers.cookie) || '').match(/(?:^|;\s*)pst_q1=([0-9a-f]{64})/);
  if (!m) return false;
  const want = process.env.Q1_PASSWORD ? crypto.createHmac('sha256', process.env.Q1_PASSWORD).update('pst-q1-v1').digest('hex') : Q1_TOKEN;
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(want));
}
async function load() {
  const r = await L.readJson(F.pathOf(ID), null);
  let d = null; try { d = r.data ? F.open(r.data) : null; } catch { d = null; }
  return { sha: r.sha, d: d && d.people ? d : { people: {} } };
}
// 변경 적용. 문제가 있으면 문자열(오류 문구)을 돌려준다.
function apply(d, b) {
  const p = b.p;
  const cur = d.people[p] || { goals: [], memos: [] };
  cur.goals = Array.isArray(cur.goals) ? cur.goals : [];
  cur.memos = Array.isArray(cur.memos) ? cur.memos : [];
  const now = new Date().toISOString();
  const due = v => { const s = String(v == null ? '' : v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; };
  const g = () => cur.goals.find(x => x.id === b.id);
  const m = () => cur.memos.find(x => x.id === b.id);
  switch (b.op) {
    case 'goal-add': {
      const t = clip(b.t, 300).trim(), k = String(b.k || '');
      if (!t) return '목표 내용을 입력해 주세요.';
      if (!/^[a-z0-9-]{1,30}$/.test(k)) return 'KPI 값이 올바르지 않습니다.';
      if (cur.goals.length >= MAX_GOALS) return `목표는 ${MAX_GOALS}개까지 쓸 수 있습니다.`;
      cur.goals.push({ id: newId(), k, t, due: due(b.due), st: 'todo', at: now });
      break;
    }
    case 'goal-set': {
      const x = g(); if (!x) return '이미 지워진 목표입니다. 새로고침해 주세요.';
      if (b.t !== undefined) { const t = clip(b.t, 300).trim(); if (!t) return '목표 내용을 입력해 주세요.'; x.t = t; }
      if (b.due !== undefined) x.due = due(b.due);
      if (b.st !== undefined) { x.st = b.st === 'done' ? 'done' : 'todo'; x.doneAt = x.st === 'done' ? now : undefined; }
      x.up = now;
      break;
    }
    case 'goal-del': cur.goals = cur.goals.filter(x => x.id !== b.id); break;
    case 'memo-add': {
      const t = clip(b.t, 2000).trim();
      if (!t) return '메모 내용을 입력해 주세요.';
      if (cur.memos.length >= MAX_MEMOS) return `메모는 ${MAX_MEMOS}개까지 쓸 수 있습니다. 오래된 메모를 지워 주세요.`;
      cur.memos.push({ id: newId(), t, at: now });
      break;
    }
    case 'memo-set': {
      const x = m(); if (!x) return '이미 지워진 메모입니다. 새로고침해 주세요.';
      const t = clip(b.t, 2000).trim(); if (!t) return '메모 내용을 입력해 주세요.';
      x.t = t; x.up = now;
      break;
    }
    case 'memo-del': cur.memos = cur.memos.filter(x => x.id !== b.id); break;
    default: return '알 수 없는 요청입니다.';
  }
  cur.at = now;
  d.people[p] = cur;
  return null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!L.siteOk(req) || !q1Ok(req)) return res.status(401).json({ error: '1분기 목표 비밀번호가 필요합니다. 페이지를 새로고침해 주세요.' });
  try {
    if (req.method === 'GET') { const { d } = await load(); return res.status(200).json(d); }
    if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
    let b; try { b = L.body(req); } catch { return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' }); }
    if (!PEOPLE.includes(b.p)) return res.status(400).json({ error: '담당자 값이 올바르지 않습니다.' });
    for (let a = 0; a < 4; a++) {
      const { sha, d } = await load();
      const err = apply(d, b);
      if (err) return res.status(400).json({ error: err });
      const updated = new Date().toISOString().slice(0, 10);
      try {
        await L.writeJson(F.pathOf(ID), F.seal(d, { updated }), sha, `1분기 KPI 목표·메모 저장: ${b.p} ${b.op}`);
        return res.status(200).json({ ok: true, people: d.people });
      } catch (e) {
        if (a === 3 || (e.status !== 409 && e.status !== 422)) throw e;
        await new Promise(r => setTimeout(r, 300 + Math.random() * 500));
      }
    }
  } catch (e) { return res.status(500).json({ error: L.ghError(e) }); }
};
