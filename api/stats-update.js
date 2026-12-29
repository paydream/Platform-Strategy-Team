// 통계 데이터 자동 갱신 — 매일 수집기(Aside 루틴)가 GA4·싸인 관리자에서 뽑은 데이터를 보낸다.
// 인증: Vercel 환경변수 STATS_UPDATE_KEY. 저장: data/stats/<id>.enc.json (암호화, 이 파일만 바뀐 커밋은 재배포 안 함)
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');

const IDS = ['marketing', 'perf', 'clarity', 'membership-notice', 'copy-guide', 'compet-google']; // 자동 갱신을 받는 통계 (perf = 성과 측정, clarity = 예스폼 오류 모니터링 1시간마다, copy-guide = 화면별 문구 가이드 조회수·오류 목록, compet-google = 경쟁사 대응 구글 키워드 노출)
function same(given, secret) {
  if (!secret || typeof given !== 'string') return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(a, b);
}
const wait = ms => new Promise(r => setTimeout(r, ms));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
  if (!process.env.STATS_UPDATE_KEY || !process.env.GITHUB_TOKEN) return res.status(503).json({ error: '자동 갱신이 아직 설정되지 않았습니다.' });
  let b;
  try { b = L.body(req); } catch { return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' }); }
  if (!same(String(b.key ?? ''), process.env.STATS_UPDATE_KEY)) { await wait(800); return res.status(401).json({ error: '갱신 키가 맞지 않습니다.' }); }
  const id = String(b.id || '');
  const archiveMonth = /^marketing-(\d{4}-(?:0[1-9]|1[0-2]))$/.exec(id)?.[1];
  if (id === 'marketing' && b.archiveIndex === true) {
    try { return res.status(200).json({ months: await F.archiveMonths() }); }
    catch (e) { return res.status(500).json({ error: L.ghError(e) }); }
  }
  if (!IDS.includes(id) && !archiveMonth) return res.status(404).json({ error: '없는 통계입니다.' });
  const d = b.data;
  const okShape = id === 'membership-notice'
    ? d && d.source?.property === '255821535' && d.source?.rowid === '1082'
      && /^\d{4}-\d{2}-\d{2}T/.test(d.updatedAt || '') && Number.isFinite(Date.parse(d.updatedAt))
      && d.range?.start === '2026-12-10'
      && ['events', 'daily', 'src', 'cta', 'via', 'days', 'buy', 'grade', 'device'].every(k => Array.isArray(d[k]))
    : id === 'compet-google' ? d && d.v === 1 && Array.isArray(d.kws) && d.kws.length
    : id === 'copy-guide' ? d && Array.isArray(d.usage?.groups) && Array.isArray(d.issues)
    : id === 'perf' ? d && Array.isArray(d.events) : id === 'clarity' ? d && Array.isArray(d.runs) : d && Array.isArray(d.months) && d.months.length;
  if (!d || typeof d !== 'object' || !okShape || !d.range || !/^\d{4}-\d{2}-\d{2}$/.test(d.range.end || ''))
    return res.status(400).json({ error: '데이터 형식이 올바르지 않습니다.' });
  if (archiveMonth) {
    const start = archiveMonth + '-01';
    const end = new Date(Date.UTC(+archiveMonth.slice(0,4),+archiveMonth.slice(5,7),0)).toISOString().slice(0,10);
    const today = new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    if (start < '2026-08-01' || end >= today || d.archiveMonth !== archiveMonth || d.range.start !== start || d.range.end !== end
      || d.months.length !== 1 || d.months[0].m !== archiveMonth || d.months[0].end !== end || !Array.isArray(d.daily)
      || !Array.isArray(d.periods?.day) || !Array.isArray(d.periods?.week)) return res.status(400).json({ error:'완료된 월별 보관 파일의 형식이 올바르지 않습니다.' });
    const days = new Set(d.daily.map(x=>x[0])), detailed = new Set(d.periods.day.map(x=>x.k)), weeks = new Set(d.periods.week.map(x=>x.e));
    for (let dt=Date.parse(start);dt<=Date.parse(end);dt+=86400000) {
      const day=new Date(dt).toISOString().slice(0,10);
      if (!days.has(day)||!detailed.has(day)||(dt-6*86400000>=Date.parse('2026-08-01')&&!weeks.has(day)))
        return res.status(400).json({error:'월별 보관에 빠진 날짜가 있습니다.'});
    }
  }
  if (JSON.stringify(d).length > 700000) return res.status(413).json({ error: '데이터가 너무 큽니다.' });
  const meta = { updated: String(d.updated || '').slice(0, 10), updatedAt: d.updatedAt || new Date().toISOString(), range: { start: d.range.start, end: d.range.end } };
  try {
    const sha = await F.writeData(id, d, meta, Boolean(archiveMonth));
    return res.status(200).json({ ok: true, id, meta, sha });
  } catch (e) { return res.status(500).json({ error: L.ghError(e) }); }
};
