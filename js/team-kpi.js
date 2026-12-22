(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dayKst = () => new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  const short = (s) => s ? s.slice(5).replace('-', '.') : '';
  const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const link = (s) => { try { const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
  const from = async (url, options) => {
    const r = await fetch(url, { cache:'no-store', ...options });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  };
  const detail = $('wbs-detail');
  $('to-wbs-detail').addEventListener('click', () => { detail.open = true; detail.scrollIntoView({block:'start'}); detail.querySelector('summary').focus({preventScroll:true}); });
  const persons = [['유영경','#4774cb'],['심현지','#7954c5'],['박채은','#087c70']];
  let calendar=null, calendarFailed=false;
  function renderSchedule() {
    const d=calendar || {};
    if(!calendar&&!window.teamWbsSummary&&!calendarFailed)return;
    const now = dayKst();
    const seen=new Set();
    const rows = [...(d.manual || []), ...(window.teamWbsSummary?.rows || []), ...(d.flow?.items || [])].flatMap(x => {
      if (!isDate(x.start) && !isDate(x.end)) return [];
      const s = isDate(x.start) ? x.start : x.end, e = isDate(x.end) && x.end >= s ? x.end : s;
      if(e < now || /완료|취소/.test(x.st || '') || !x.title || !Array.isArray(x.team)) return [];
      const team=x.team.filter(n=>{const k=[n,x.title.trim(),s,e].join('|');if(seen.has(k))return false;seen.add(k);return true;});
      return team.length?[{...x,team,s,e}]:[];
    }).sort((a,b) => Number(a.s > now) - Number(b.s > now) || (a.s > now ? a.s.localeCompare(b.s) : a.e.localeCompare(b.e)));
    $('team-schedule-summary').innerHTML = `<div class="team-schedules">${persons.map(([n,c]) => {
      const r = rows.filter(x => x.team?.includes(n)); const one = r[0];
      return `<article class="team-person" style="--person:${c}"><div><strong>${n}</strong><small>${r.length ? `${r.length}건 · ${r.filter(x=>x.s<=now).length}건 진행` : '기록 없음'}</small></div><p${one ? ` title="${esc(one.title)}"` : ''}>${one ? `${esc(one.title)} · ${short(one.s)}${one.e===one.s ? '' : `~${short(one.e)}`}` : '저장본에 진행·예정 일정 없음'}</p></article>`;
    }).join('')}</div>`;
    const w=window.teamWbsSummary;
    const labels=[d.updated?'플로우 '+short(d.updated)+' 저장본':calendarFailed?'캘린더 조회 실패':'캘린더 조회 중', w?.updated?'WBS '+short(w.updated)+' 저장본':w?.mode==='live'?'WBS 현황판':w?.mode==='snap'?'WBS 백업본':''];
    $('team-schedule-summary').insertAdjacentHTML('beforeend',`<p class="team-schedule-source">${labels.filter(Boolean).map(esc).join(' · ')}</p>`);
  }
  window.addEventListener('team-wbs-summary',renderSchedule);
  renderSchedule();
  from('/api/calendar').then(d=>{calendar=d;renderSchedule();}).catch(()=>{calendarFailed=true;renderSchedule();});

  const endpoint='/api/wbs?view=team-kpi';
  const root=$('team-kpi-app'); let state, squad='B', person='', selected='';
  const statuses = {pending:'미착수',progress:'진행 중',done:'완료'};
  const rateText = n => `${n.toLocaleString('ko-KR',{maximumFractionDigits:2})}%`;
  const fmt = (n, unit) => unit==='%' ? rateText(n) : `${n.toLocaleString('ko-KR')}${unit}`;
  const allMonths=['2027-01','2027-02','2027-03'];
  const stage = (m, v) => m.kind==='monthly' ? (v?.months || []).length : v?.status || '';
  function draw(keepFocus) {
    const conf=state.config;
    if (!conf || !Array.isArray(conf.metrics)) { root.innerHTML='<p class="team-state" role="status">KPI 목표 연결 대기</p>'; return; }
    const src=$('team-kpi-source'); if (link(conf.source)) { src.href=link(conf.source); src.hidden=false; }
    const scans=state.snapshots || [];
    const i=selected ? scans.findIndex(x=>x.end===selected) : 0;
    const snap=scans[i], prev=scans[i+1];
    const ms=conf.metrics.filter(x=>x.squad===squad && (!person || (x.owners || []).some(o=>o.name===person)));
    const tabs=Object.entries(conf.squads).map(([k,v])=>`<button type="button" data-squad="${esc(k)}" aria-pressed="${k===squad}">${esc(k)} ${esc(v)}</button>`).join('');
    const scheduled=state.preview?'화요일 자동 갱신 예정':'매주 화요일 10:00 갱신';
    const range = snap ? `분기 누계 <b>${esc(conf.from)} ~ ${esc(snap.end)}</b> · 갱신 ${esc(short(snap.updated))}` : `목표 적용 <b>${esc(conf.from)} ~ ${esc(conf.to)}</b>`;
    const readiness=state.preview?'미리보기 · 운영 미반영':(dayKst()<conf.from?'분기 시작 전':snap?'':'첫 집계 대기');
    root.innerHTML=`<div class="team-tools"><div class="team-tabs" role="group" aria-label="스쿼드 선택">${tabs}</div><div class="team-control"><label for="team-kpi-person">담당자</label><select id="team-kpi-person"><option value="">전체</option>${persons.map(([n])=>`<option ${n===person?'selected':''}>${n}</option>`).join('')}</select><label for="team-kpi-week">갱신 회차</label><select id="team-kpi-week" ${scans.length<2?'disabled':''}>${scans.length?scans.map((x,index)=>`<option value="${esc(x.end)}" ${x.end===snap?.end?'selected':''}>${esc(short(x.end))} 누계${index===0?' (최신)':''}</option>`).join(''):'<option>첫 집계 대기</option>'}</select></div></div><div class="team-range"><span>${range}${readiness ? ` · <span class="${state.preview?'team-preview':''}">${readiness}</span>` : ''}</span><span>${scheduled}</span></div><div class="team-cards">${ms.map(m=>card(m,snap,prev)).join('')}</div>${ms.length?'':'<p class="team-state">이 스쿼드에 선택한 담당자의 KPI가 없습니다.</p>'}`;
    root.querySelectorAll('[data-squad]').forEach(b=>b.onclick=()=>{squad=b.dataset.squad; draw(`[data-squad="${squad}"]`);});
    $('team-kpi-person').onchange=e=>{person=e.target.value;draw('#team-kpi-person');};
    $('team-kpi-week').onchange=e=>{selected=e.target.value;draw('#team-kpi-week');};
    root.querySelectorAll('form[data-metric]').forEach(f=>f.onsubmit=save);
    if(keepFocus) root.querySelector(keepFocus)?.focus({preventScroll:true});
  }
  function card(m,snap,prev) {
    const auto=m.kind==='auto', monthly=m.kind==='monthly', result=snap?.metrics?.[m.id], v=state.manual?.[m.id];
    const value=Number.isFinite(result?.value) ? result.value : null, old=prev?.metrics?.[m.id]?.value;
    const manualStatus=monthly ? stage(m,v) : (statuses[stage(m,v)] || '기록 전');
    const shown=auto ? (value===null?(result?.status==='unavailable'?'수집 확인 필요':result?.status==='undefined'?'집계 불가':result?.status==='waiting'?'마감 대기':m.collectible===false?'원천 확인 필요':dayKst()<state.config.from?'집계 전':'집계 대기'):fmt(value,m.unit)) : monthly ? `${manualStatus} / 3개월` : manualStatus;
    const goal=auto?`${m.dir==='lte'?'≤ ':''}${fmt(m.target,m.unit)}`:monthly?'월 1회':'완료';
    const resultGoal=value!==null ? (m.dir==='lte'?(value===0?100:m.target/value*100):value/m.target*100) : null;
    const delta=Number.isFinite(old)&&value!==null ? value-old:null;
    const reach=resultGoal===null?'':m.dir==='lte'?(value<=m.target?'목표 충족':'목표 초과'):`달성 ${Math.round(resultGoal).toLocaleString('ko-KR')}%`;
    const change=delta===null?'':`직전 ${delta>0?'+':delta<0?'−':''}${fmt(Math.abs(Number(delta.toFixed(2))),m.unit==='%'?'%p':m.unit)}`;
    const source=[m.baseline!=null?`기준 ${fmt(m.baseline,m.unit)}`:'',m.formula,m.source,result?.note].filter(Boolean);
    return `<article class="team-metric" data-kind="${auto?'auto':'manual'}"><div class="team-owner"><span>${m.owners.map(o=>`${esc(o.name)}${o.share!=null?` ${esc(o.share)}%`:''}`).join(' · ')}</span><span class="team-mode ${auto?'':'manual'}">${auto?(m.collectible===false?'연동 확인':'자동'):'수동 확인'}</span></div><h3>${esc(m.title)}</h3><div class="team-values"><strong class="${auto&&value===null?'empty':''}">${esc(shown)}</strong><small>${esc(m.due ? `기한 ${short(m.due)}` : `목표 ${goal}`)}</small></div>${auto && m.dir!=='lte' ? `<div class="team-meter" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,resultGoal || 0))}%"></span></div>`:''}${auto ? `<div class="team-foot">${reach?`<b>${esc(reach)}</b>`:''}${change?`<span>${esc(change)}</span>`:''}${result?.n!=null&&result?.d!=null?`<span>${result.n.toLocaleString('ko-KR')} / ${result.d.toLocaleString('ko-KR')}</span>`:''}</div>`:''}${source.length?`<details class="team-note"><summary>${auto?'측정 기준':'확인 기준'}</summary>${source.map(s=>`<p>${esc(s)}</p>`).join('')}</details>`:''}${!auto?manual(m,v):''}</article>`;
  }
  function manual(m,v) {
    const evidence=link(v?.url); const label=state.preview?'기록 방식 미리보기':'상태 기록';
    return `<details class="team-log"><summary>${label}${v?.updated ? ` · ${esc(short(v.updated))}`:''}</summary>${evidence?`<a href="${esc(evidence)}" rel="noopener noreferrer" target="_blank">근거 링크 ↗</a>`:''}<form data-metric="${esc(m.id)}"><fieldset ${state.preview?'disabled':''}>${m.kind==='monthly'?allMonths.map((x,i)=>`<label><input type="checkbox" name="month" value="${x}" ${(v?.months || []).includes(x)?'checked':''}> ${i+1}월 팀원 1:1 완료</label>`).join(''):`<label>상태<select name="status">${Object.entries(statuses).map(([k,s])=>`<option value="${k}" ${k===(v?.status||'pending')?'selected':''}>${s}</option>`).join('')}</select></label>`}<label>근거 링크 (선택)<input type="url" name="url" maxlength="400" value="${esc(evidence)}" placeholder="https://"></label><button type="submit">저장</button></fieldset><p role="status"></p></form></details>`;
  }
  async function save(e) {
    e.preventDefault(); const f=e.currentTarget, data=new FormData(f), status=f.querySelector('[role=status]'), b=f.querySelector('button');
    if (data.get('url') && !link(data.get('url'))) { status.textContent='https:// 주소만 입력할 수 있습니다.'; return; }
    b.disabled=true; status.textContent='저장 중';
    try {
      const res=await from(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'record',id:f.dataset.metric,status:data.get('status'),months:data.getAll('month'),url:data.get('url')})});
      if (!res.item) throw new Error('no record'); state.manual[f.dataset.metric]=res.item;
      draw(`form[data-metric="${f.dataset.metric}"] button`);
      const newF=root.querySelector(`form[data-metric="${f.dataset.metric}"]`); newF.closest('details').open=true; newF.querySelector('[role=status]').textContent='저장 완료'; newF.querySelector('button').focus({preventScroll:true});
    } catch { status.textContent='저장하지 못했습니다. 로그인 상태를 확인해 주세요.'; b.disabled=false; }
  }
  from(endpoint).then(d=>{state=d;state.manual ||= {};draw();}).catch(()=>{ root.innerHTML='<p class="team-state" role="status">KPI를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>'; });
})();
