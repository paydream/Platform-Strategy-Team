// 경쟁사 대응 화면 「쇼츠·릴스」의 제작 확인, 라이브, 피드백 저장 (2026-12-29 사용자 요청)
// Vercel Hobby 서버 함수 12개 제한 때문에 api/stats.js 가 ?notes=cmeta 요청을 이 파일로 넘긴다.
// 확정한 영상만 회사 구글 시트에 쌓이고 시트가 원본이다. 여기에는 이번 주 후보 2편(cand), 마지막으로 맞춘 시트 내용(snap), 아직 시트에 옮기지 않은 화면 입력(pending)만 둔다.
// GET  → { items, at, sheet }                          (사이트 로그인)
// POST { id, pick } → 확정, 확정 취소(시트에 이미 쌓였으면 행은 두고 진행 상태만 「확정 취소」로 바꾼다)
// POST { id, st?, liveAt?, link?, note?, by? } | { id, del }  → 화면 입력 저장, 아직 시트에 옮기지 않은 피드백 삭제
// GET·POST { snap, cand, ack, url } (x-pst-key 헤더)          → 자동 갱신이 시트와 맞출 때만 쓴다
// 저장: data/stats/compet-meta.enc.json (저장소가 공개라 암호화, 재배포 없음)
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');
const ID = 'compet-meta', ST = ['확정', '수정 요청', '라이브 중', '종료'], OFF = '확정 취소', LIVE = ['라이브 중', '종료'], FS = ['st', 'pickAt', 'liveAt', 'link'];
const no = t => Object.assign(new Error(t), { say: t });
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const hid = k => hash(k).toString('hex').slice(0, 12);
const keyOk = req => { const k = process.env.STATS_UPDATE_KEY, g = req.headers['x-pst-key']; return Boolean(k && typeof g === 'string' && crypto.timingSafeEqual(hash(g), hash(k))); };
const clip = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').trim().slice(0, n);
const kst = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);

// 항상 GitHub에서 새로 읽고, 겹치면 다시 읽어 합친다.
async function state(edit) {
  for (let a = 0; ; a++) {
    const f = await L.readJson(F.pathOf(ID), null), d = f.data ? F.open(f.data) : { snap: [], cand: [], pending: [], at: null, url: '' };
    if (!edit) return d;
    if (edit(d) === false) return d;
    try { await L.writeJson(F.pathOf(ID), F.seal(d, { updated: kst() }), f.sha, '메타 쇼츠 관리 기록'); return d; }
    catch (e) { if (a > 3 || (e.status !== 409 && e.status !== 422)) throw e; await new Promise(r => setTimeout(r, 200 * (a + 1))); }
  }
}
// 한 칸에 쌓인 피드백을 한 건씩 나눈다. 「[12.29 이름] 내용」이 한 건의 시작이다.
function split(s) {
  const out = [];
  for (const l of String(s || '').split('\n')) { const m = l.match(/^\[(\d{1,2}\.\d{1,2})(?: ([^\]]*))?\]\s?(.*)$/); if (m) out.push({ d: m[1], by: m[2] || '', t: m[3] }); else if (out.length) out[out.length - 1].t += '\n' + l; else if (l.trim()) out.push({ d: '', by: '', t: l }); }
  return out.map(x => ({ ...x, t: x.t.trim() }));
}
const rows = d => { const S = new Set(d.snap.map(r => r.k)); return [...d.snap, ...d.cand.filter(c => !S.has(c.k)).map(c => ({ ...c, st: '', pickAt: '', liveAt: '', make: '', live: '' }))]; };
function items(d) {
  const S = new Set(d.snap.map(r => r.k)), C = new Set(d.cand.map(r => r.k));
  return rows(d).map(r => {
    const o = { id: hid(r.k), cur: C.has(r.k), date: r.date, no: r.no, topic: r.topic, title: r.title, sec: +r.sec || null, path: r.path, st: !S.has(r.k) ? '' : [...ST, OFF].includes(r.st) ? r.st : ST[0], pickAt: r.pickAt || '', liveAt: r.liveAt, link: r.link, make: split(r.make), live: split(r.live) };
    for (const p of d.pending) if (p.k === r.k) { for (const f of FS) if (p[f] !== undefined) o[f] = p[f]; if (p.note && !String(r[p.kind] || '').includes(p.note)) o[p.kind].push(...split(p.note).map(n => ({ ...n, pid: p.id }))); }
    o.picked = Boolean(o.st && o.st !== OFF);
    return o;
  });
}
const view = d => ({ items: items(d), at: d.at, sheet: d.url || '' });

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const robot = keyOk(req);
  if (!robot && !L.siteOk(req)) return res.status(401).json({ error: '사이트 비밀번호가 필요합니다.' });
  try {
    if (req.method === 'GET') { const d = await state(); return res.status(200).json(robot ? d : view(d)); }
    if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
    if (!/^application\/json/.test(req.headers['content-type'] || '') || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return res.status(403).json({ error: '허용되지 않는 요청입니다.' });
    let b; try { b = L.body(req); } catch { return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' }); }
    if (robot) {
      if (!Array.isArray(b.snap) || !b.snap.every(r => r && typeof r.k === 'string') || !Array.isArray(b.cand) || !b.cand.every(r => r && typeof r.k === 'string') || !Array.isArray(b.ack)) return res.status(400).json({ error: '형식이 올바르지 않습니다.' });
      const d = await state(s => { s.snap = b.snap; s.cand = b.cand; s.pending = s.pending.filter(p => !b.ack.includes(p.id)); s.at = new Date().toISOString(); s.url = String(b.url || ''); });
      return res.status(200).json({ ok: true, n: d.snap.length, pending: d.pending.length });
    }
    const d = await state(s => {
      const o = items(s).find(x => x.id === String(b.id || '')), r = o && rows(s).find(x => hid(x.k) === o.id); if (!o) throw no('영상을 찾지 못했습니다. 새로고침해 주세요.');
      if (b.del) { const n = s.pending.findIndex(p => p.k === r.k && p.id === b.del && p.note); if (n < 0) throw no('이미 시트에 반영된 피드백입니다. 시트에서 지워 주세요.'); s.pending.splice(n, 1); return; }
      const p = { id: crypto.randomUUID(), k: r.k, at: new Date().toISOString(), base: {} };
      const put = (f, v) => { if (v !== o[f]) { p[f] = v; p.base[f] = s.pending.some(q => q.k === r.k && q[f] !== undefined) ? o[f] : r[f]; o[f] = v; } };
      if (b.pick === true) { if (o.picked) throw no('이미 확정된 영상입니다.'); put('st', ST[0]); put('pickAt', kst()); }
      else if (b.pick === false) {
        if (!o.picked) throw no('확정된 영상이 아닙니다.'); if (LIVE.includes(o.st)) throw no('라이브한 영상은 진행 상태를 종료로 바꿔 주세요.');
        if (!s.snap.some(q => q.k === r.k)) { s.pending = s.pending.filter(q => q.k !== r.k); return; }
        put('st', OFF);
      } else if (!o.picked) throw no('먼저 영상을 확정해 주세요.');
      if (b.st !== undefined) { if (!ST.includes(b.st)) throw no('진행 상태를 확인해 주세요.'); put('st', b.st); }
      if (b.liveAt !== undefined) { const v = clip(b.liveAt, 10); if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw no('라이브 시작일을 확인해 주세요.'); put('liveAt', v); }
      if (b.link !== undefined) { const v = clip(b.link, 500); if (v && !/^https?:\/\/[^\s"<>]+$/.test(v)) throw no('라이브 링크는 http로 시작하는 주소만 넣을 수 있습니다.'); put('link', v); }
      if (p.st === '라이브 중' && !o.liveAt) put('liveAt', kst());
      const t = clip(b.note, 1000).replace(/^\[/gm, '('), by = clip(b.by, 20).replace(/[\[\]\n]/g, '');
      if (t) { p.kind = LIVE.includes(o.st) ? 'live' : 'make'; const [, m, dd] = kst().split('-').map(Number); p.note = `[${m}.${dd}${by ? ' ' + by : ''}] ${t}`; }
      if (!t && !Object.keys(p.base).length) return false;
      if (s.pending.length >= 500) throw no('시트에 옮기지 않은 입력이 너무 많습니다.');
      s.pending.push(p);
    });
    return res.status(200).json(view(d));
  } catch (e) { return res.status(e.say ? 409 : 500).json({ error: e.say || L.ghError(e) }); }
};
