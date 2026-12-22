// 스쿼드 성과 저장소. 공개 저장소에는 목표·실적·증빙 링크를 암호화한 저장본만 둔다.
const crypto = require('crypto');
const L = require('./_lib');
const F = require('./_statsfile');
const SNAP = 'team-kpi-2027q1', MAN = 'team-kpi-manual-2027q1';
const START = '2027-01-01', END = '2027-03-31';
// 분기 시작 전 지표 확인용 집계. 공식 실적(snapshots)과 섞지 않고 checks에 따로 둔다.
const CHECK_START = '2026-12-01', CHECK_END = '2026-12-31';
const DAYS = ['2027-01','2027-02','2027-03'];
const IDS = new Set(['cancel-defense','yesform-join','yesform-first-pay','sign-pay','contribution-sales','combined-pay','sign-pay-rate','pricing-reach','sign-direct-join','pricing-pay','referral-pay','sign-api-review','paydream-design','paydream-review','paydream-handoff','individual-kpi','monthly-one-one']);
const autoIds = [...IDS].slice(0,11);
const stat = new Set(['pending','progress','done']);
const available = new Set(['ok','undefined','waiting','unavailable']);
const now = () => new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const s=(x,len)=>String(x ?? '').trim().slice(0,len);
const ymd=x=>typeof x==='string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10)===x;
const auth=(value)=> {
  const key=process.env.STATS_UPDATE_KEY;
  if (!key || typeof value!=='string') return false;
  const digest=(str)=>crypto.createHash('sha256').update(str).digest();
  return crypto.timingSafeEqual(digest(key),digest(value));
};
function url(x) { const v=s(x,400); if(!v) return ''; try {const u=new URL(v); return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;} }
const allowedNote=x=>s(x,155);
function config(raw) {
  if (raw?.schema!==1 || raw.from!==START || raw.to!==END || !Array.isArray(raw.metrics) || raw.metrics.length!==IDS.size) return null;
  const source=url(raw.source);
  if (!source?.startsWith('https://docs.google.com/spreadsheets/')) return null;
  const squads=Object.fromEntries(['A','B','C','D'].map(k=>[k,s(raw.squads?.[k],35)]));
  if(Object.values(squads).includes('')) return null;
  const list=raw.metrics.map(m=>{
    if(!m||!IDS.has(m.id)||!squads[m.squad]||!s(m.title,60)||!Array.isArray(m.owners)||!m.owners.length||m.owners.length>3) return null;
    const kind=autoIds.includes(m.id)?'auto':m.id==='monthly-one-one'?'monthly':'manual';
    if(m.kind!==kind) return null;
    if(kind==='auto'&&(!['건','원','%'].includes(m.unit)||!Number.isFinite(m.target)||m.target<=0)) return null;
    const owners=m.owners.map(o=>({name:s(o?.name,12),share:o?.share}));
    if(owners.some(o=>!['유영경','심현지','박채은'].includes(o.name)||!Number.isInteger(o.share)||o.share<0||o.share>100)) return null;
    return {id:m.id,squad:m.squad,kind,title:s(m.title,60),owners,formula:s(m.formula,300),source:s(m.source,140),...(ymd(m.due)?{due:m.due}:{}),...(kind==='auto'?{unit:m.unit,target:m.target,dir:m.dir==='lte'?'lte':'gte',baseline:Number.isFinite(m.baseline)?m.baseline:null,collectible:m.collectible!==false}:{})};
  });
  return list.includes(null)||new Set(list.map(m=>m.id)).size!==IDS.size?null:{schema:1,from:START,to:END,source,squads,metrics:list};
}
function snapshot(raw, first=START, last=END) {
  if (!ymd(raw?.end)||raw.end<first||raw.end>last||raw.end>=now()||raw.start!==first || (new Date(raw.end).getUTCDay()!==0 && raw.end!==last)) return null;
  const nums=x=>Number.isFinite(x)&&x>=0&&x<=1e11;
  const entries=autoIds.map(k=>{
    const r=raw.metrics?.[k];
    if(!r||!available.has(r.status) || (r.status==='ok'&&!nums(r.value))) return [k,null];
    return [k,{status:r.status,value:r.status==='ok'?r.value:null,...(nums(r.n)&&nums(r.d)?{n:r.n,d:r.d}:{}),...(r.note?{note:allowedNote(r.note)}:{})}];
  });
  if(entries.some(([_,x])=>!x)) return null;
  return {start:first,end:raw.end,updated:now(),metrics:Object.fromEntries(entries)};
}
async function latest(id) { const f=await L.readJson(F.pathOf(id),null); return {data:f.data?F.open(f.data):null,sha:f.sha}; }
async function mutate(id, build) {
  for(let attempt=0;attempt<3;attempt++){
    const {data,sha}=await latest(id); const next=build(data);
    if(next.error||next.same) return next;
    try{await L.writeJson(F.pathOf(id),F.seal(next.data,{updated:now()}),sha,next.msg);return next;}
    catch(e){if(attempt===2||![409,422].includes(e.status)) throw e;}
  }
}
module.exports=async (req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  const fail=(status,error)=>res.status(status).json({error});
  try{
    if(req.method==='GET'){
      if(!L.siteOk(req)&&!auth(req.headers?.['x-pst-key'])) return fail(401,'로그인이 필요합니다.');
      const [sc,ma]=await Promise.all([latest(SNAP),latest(MAN)]);
      return res.status(200).json({config:sc.data?.config?{...sc.data.config,metrics:sc.data.config.metrics.filter(m=>IDS.has(m.id))}:null,snapshots:sc.data?.snapshots||[],checks:sc.data?.checks||[],manual:ma.data?.items||{}});
    }
    if(req.method!=='POST') return fail(405,'허용되지 않는 요청입니다.');
    if(!process.env.STATS_UPDATE_KEY||!process.env.GITHUB_TOKEN) return fail(503,'저장이 설정되지 않았습니다.');
    let b;try{b=L.body(req);}catch{return fail(400,'요청을 읽지 못했습니다.');}
    if(!b||typeof b!=='object'||!String(req.headers?.['content-type']||'').includes('application/json')||JSON.stringify(b).length>50000) return fail(400,'요청 형식이 올바르지 않습니다.');
    if(b.action==='record'){
      if(!L.siteOk(req)) return fail(401,'로그인이 필요합니다.');
      const conf=(await latest(SNAP)).data?.config;
      const m=conf?.metrics.find(x=>x.id===b.id && x.kind!=='auto');
      const evidence=url(b.url);
      if(!m||evidence===null||(m.kind!=='monthly'&&!stat.has(b.status))) return fail(400,'기록 항목이 올바르지 않습니다.');
      const item={updated:now(),url:evidence,...(m.kind==='monthly'?{months:DAYS.filter(d=>Array.isArray(b.months)&&b.months.includes(d))}:{status:b.status})};
      await mutate(MAN,data=>({data:{items:{...(data?.items||{}),[m.id]:item}},msg:'팀 KPI 상태 기록 (유영경)'}));
      return res.status(200).json({ok:true,item});
    }
    if(b.action!=='publish'&&b.action!=='check') return fail(400,'요청 형식이 올바르지 않습니다.');
    if(!auth(b.key)){await new Promise(r=>setTimeout(r,800));return fail(401,'갱신 권한이 없습니다.');}
    if(b.action==='check'){
      const one=snapshot(b.snapshot,CHECK_START,CHECK_END);
      if(!one) return fail(400,'KPI 데이터 형식이 올바르지 않습니다.');
      const done=await mutate(SNAP,data=>{
        if(!data?.config) return {error:'직무기술서 목표가 먼저 연결되어야 합니다.'};
        const list=data.checks||[], old=list.find(x=>x.end===one.end);
        if(old) for(const id of autoIds) if(old.metrics[id]?.status==='ok'&&one.metrics[id]?.status==='unavailable') one.metrics[id]=old.metrics[id];
        if(old&&JSON.stringify(old.metrics)===JSON.stringify(one.metrics)) return {same:true};
        return {data:{...data,checks:[one,...list.filter(x=>x.end!==one.end)].sort((a,b)=>b.end.localeCompare(a.end)).slice(0,5)},msg:`팀 KPI 지표 확인용 집계 ${one.end} (유영경)`};
      });
      if(done.error) return fail(409,done.error);
      return res.status(200).json({ok:true,unchanged:!!done.same,end:one.end});
    }
    const c=b.config?config(b.config):null, ss=b.snapshot?snapshot(b.snapshot):null;
    if((b.config&&!c)||(b.snapshot&&!ss)||(!c&&!ss)) return fail(400,'KPI 데이터 형식이 올바르지 않습니다.');
    const ans=await mutate(SNAP,data=>{
      const cfg=c||data?.config;if(!cfg)return {error:'직무기술서 목표가 먼저 연결되어야 합니다.'};
      const history=data?.snapshots||[];
      const keep=ss?history.find(x=>x.end===ss.end):null;
      if(keep) for(const id of autoIds) if(keep.metrics[id]?.status==='ok'&&ss.metrics[id]?.status==='unavailable') ss.metrics[id]=keep.metrics[id];
      const changed=ss&&(!keep||JSON.stringify(keep.metrics)!==JSON.stringify(ss.metrics));
      const configChanged=!!c&&JSON.stringify(c)!==JSON.stringify(data?.config);
      if(!changed&&!configChanged)return {same:true};
      const snaps=changed?[ss,...history.filter(x=>x.end!==ss.end)].sort((a,b)=>b.end.localeCompare(a.end)).slice(0,16):history;
      return {data:{...(data||{}),config:cfg,snapshots:snaps},msg:ss?`스쿼드 KPI 주간 갱신 ${ss.end} (유영경)`:'스쿼드 KPI 1분기 목표 연결 (유영경)'};
    });
    if(ans.error)return fail(409,ans.error);
    return res.status(200).json({ok:true,unchanged:!!ans.same,end:ss?.end??null});
  }catch(e){console.error('team-kpi store:',e.status||e.code||e.name);return fail(503,'KPI 저장소에 연결하지 못했습니다.');}
};
