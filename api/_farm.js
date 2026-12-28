// 예스팜(메타버스 오피스) 로그인과 저장 — /api/work?app=farm 에서 부른다(서버 함수 12개 한도 때문에 파일을 따로 늘리지 않음).
// 로그인: 화면이 이메일+비밀번호로 만든 값(dk)을 보내면 그 해시로 구성원 번호를 찾는다. 이메일·이름·비밀번호는 이 파일에 없다.
// 저장: data/stats/farm.enc.json (AES-256-GCM). 이 파일만 바뀐 커밋은 배포와 무관하다.
// 권한: 카드·꾸미기·밭·브라운백은 로그인한 본인 것만 바꿀 수 있다. 누구 것을 바꿀지는 요청 내용이 아니라 로그인 토큰으로 정한다.
//   POST {action:'login', dk}            → { token, id, state }
//   POST {action:'load',  token}         → { state }
//   POST {action:'save',  token, entry}  → { state }  본인 것만
//   POST {action:'water', token, target} → { state }  다른 사람 밭에 물 주기(밭마다 하루 한 번)
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');

const FILE = F.pathOf('farm');
const TOKEN_HOURS = 12;
const TABLE = /*TABLE*/{"99176f20597840f452b0f511b8b10f20d859de755642dbd8cf0c07ef2646fabc":"m01","a3a7c5f6f4fd9acff3fe1b26ba90c66bb4775d0e10f1a797fbd656d81d7b136a":"m02","aefbea8028188f4d3c1781055f34c5ed804138d39b544b3b5b1644c2a7ba8544":"m03","1fce162b88353c2fc4318621f40a6b811a849635e06b309ab4dd8668b9cda37a":"m04","94ace85458b23f6d48d2ec91bcbf057dd334ba750cc67ebd2161e78a52453859":"m05","ff1ac5849b4913cf1357b163999ca7bbc359a92aac29bc99b6c8a7db1ed496ae":"m06","b67c48d05ff72c875d814df8951a4584631b6403c473717ca5744db7cdfae9b1":"m07","f358b9381ca70811d1ec727043e84c619b41fefaf4386c8211f07bcf2c745ea7":"m08","63037db285c9d5fa220e7172daa2a573fe8c6f73cf3558467b7de7b15c2a3797":"m09","472849a13fc61ac70199e5fa37cfc9965e2b0c63140fc24df572105fd3297eb1":"m10","b5c5673ba8e71f00ef9aa0b5047fb95a04cfdd2b6eaf7d8ab7f43ff445cec28e":"m11","8c955db5f8427c5be4e42fe54162981ecb2071f8e1fe766d2116f9be77c61312":"m12","ba1127bf10f79e1a739ef249b366999c7eb1c16a2933db71dd53e25ce7b79691":"m13","8715965ce949b45956ff9b50c76b9edd6d0db3324af0335749b5a9d6e71da977":"m14","fe486d4db1eace89139cc0d72db342c434487b5fa5d17749eb3a4846d4f629af":"m15","f6e5efe809a31d2dcd5402abc7edc01ef63e5432510cc8a0a953d7dc5ed9dd6b":"m16","8043625964eb094b1f45e56a2c23aba642fed0dea5e455d0ec7fd1d01da63ef2":"m17","6218df7637ca27edb76eac24a700064da9283e8539e1cd42c09641cebbcff80a":"m18","1d4d018d6a16bc5f515315a29ef60af85b32004736f522580191f93a00513524":"m19","224b071fac6ae6cf96c97b0ac1e6a927288fb1f676edd824b13562ac5fbabf8d":"m20","fcc9c0906c6671ab2cda860a0cdc4b9708847df20285a93fcc6cf36bc737ef2a":"m21","5f0b1af8d60abd98eed44872941dae7400af138f82689f19f9dfbbe9517f1e6d":"m22","b6796f808261219d75660f7f2747320f0a641e1a04ddcb253bdfdd3702d4043e":"m23","19ef0c5edd77be8719f167ede7096f82275d9b3389c6a5cac213fe1d62e3a0e4":"m24","69018b5bb045d90d89b59bbf0189efa4546d14550411cd674227eafa9f36c20f":"m25"}/*END*/;
const IDS = Object.values(TABLE);

const wait = ms => new Promise(r => setTimeout(r, ms));
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const word = v => typeof v === 'string' && /^#?[\w-]{1,20}$/.test(v) ? v : null;

const mac = s => crypto.createHmac('sha256', 'yesfarm-token:' + process.env.STATS_UPDATE_KEY).update(s).digest('hex');
function issue(id) { const p = `${id}.${Date.now() + TOKEN_HOURS * 3600e3}`; return `${p}.${mac(p)}`; }
function whoIs(token) {
  const m = /^(m\d{2})\.(\d{13})\.([0-9a-f]{64})$/.exec(String(token || ''));
  if (!m || +m[2] < Date.now() || !IDS.includes(m[1])) return null;
  return crypto.timingSafeEqual(Buffer.from(m[3]), Buffer.from(mac(`${m[1]}.${m[2]}`))) ? m[1] : null;
}
function idOf(dk) {
  if (typeof dk !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(dk)) return null;
  const h = crypto.createHash('sha256').update(Buffer.from(dk, 'base64')).digest('hex');
  return Object.hasOwn(TABLE, h) ? TABLE[h] : null;
}
function pick(o, keys) { const r = {}; for (const k of keys) { const v = word(o && o[k]); if (v) r[k] = v; } return r; }
function clean(e, prev) {
  const out = { harvest: prev.harvest || 0, look: pick(e.look, ['hair', 'hc', 'skin', 'outfit', 'hat', 'face', 'pet', 'expr', 'neck', 'hold']), farm: pick(e.farm, ['crop', 'deco']), status: null, brownbag: null };
  const st = e.status;
  if (st && typeof st === 'object') {
    const stage = Number.isInteger(st.stage) && st.stage >= 0 && st.stage <= 5 ? st.stage : 0;
    out.status = { task: str(st.task, 1000), stage, bubble: str(st.bubble, 40),
      works: (Array.isArray(st.works) ? st.works : []).slice(0, 5).map(w => ({ title: str(w && w.title, 30), addr: str(w && w.addr, 500) })).filter(w => w.addr), updatedAt: new Date().toISOString() };
    if (stage === 5 && ((prev.status || {}).stage || 0) !== 5) out.harvest++;
  }
  const s = e.brownbag && e.brownbag.session;
  if (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)) out.brownbag = prev.brownbag && prev.brownbag.session === s ? prev.brownbag : { session: s, at: new Date().toISOString() };
  return out;
}
async function read() {
  const r = await L.readJson(FILE, null);
  const d = r.data ? F.open(r.data) : {};
  return { sha: r.sha, state: { members: d.members || {}, water: d.water || {} } };
}
async function change(fn, msg) {
  for (let a = 0; ; a++) {
    const { sha, state } = await read();
    if (fn(state) === false) return state;
    try {
      await L.writeJson(FILE, F.seal(state, { updated: today(), count: Object.keys(state.members).length }), sha, msg);
      return state;
    } catch (e) { if (a >= 5 || (e.status !== 409 && e.status !== 422)) throw e; await wait(150 + Math.random() * 500); }
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 요청입니다.' });
  if (!process.env.GITHUB_TOKEN || !process.env.STATS_UPDATE_KEY) return res.status(503).json({ error: '저장 기능이 아직 설정되지 않았습니다.' });
  if (!L.siteOk(req)) return res.status(401).json({ error: '사이트 비밀번호로 다시 로그인해 주세요.' });
  let b; try { b = L.body(req); } catch { return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' }); }
  try {
    if (b.action === 'login') {
      const id = idOf(b.dk);
      if (!id) { await wait(800); return res.status(401).json({ error: '이메일 또는 비밀번호가 맞지 않습니다.' }); }
      return res.status(200).json({ token: issue(id), id, state: (await read()).state });
    }
    const me = whoIs(b.token);
    if (!me) return res.status(401).json({ error: '다시 로그인해 주세요.', relogin: true });
    if (b.action === 'load') return res.status(200).json({ state: (await read()).state });
    if (b.action === 'save') {
      if (!b.entry || typeof b.entry !== 'object') return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' });
      const state = await change(s => { s.members[me] = clean(b.entry, s.members[me] || {}); }, `예스팜 저장: ${me}`);
      return res.status(200).json({ state });
    }
    if (b.action === 'water') {
      const t = b.target;
      if (!IDS.includes(t) || t === me) return res.status(400).json({ error: '물을 줄 수 없는 밭입니다.' });
      const state = await change(s => { const w = s.water[t] || { count: 0 }; if (w.day === today()) return false; s.water[t] = { day: today(), count: w.count + 1 }; }, `예스팜 물 주기: ${t}`);
      return res.status(200).json({ state });
    }
    return res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' });
  } catch (e) { return res.status(500).json({ error: L.ghError(e) }); }
};
