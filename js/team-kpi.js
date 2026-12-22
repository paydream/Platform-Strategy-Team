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
  const root=$('team-kpi-app'); let state, failed=false, trial=false, selected='';
  const persons = [{name:'유영경',key:'yu',role:'팀장',color:'#4774cb'},{name:'심현지',key:'sim',role:'디자인',color:'#7954c5'},{name:'박채은',key:'park',role:'기획',color:'#087c70'}];
  const byHash = () => persons.find(p=>'#'+p.key===location.hash)?.name || '';
  let person=byHash();
  window.teamMember=person;

  /* 일정·휴가 */
  let calendar=null, calendarFailed=false;
  function scheduleRows() {
    const d=calendar || {}, now=dayKst(), seen=new Set();
    return [...(d.manual || []), ...(window.teamWbsSummary?.rows || []), ...(d.flow?.items || [])].flatMap(x => {
      if (!isDate(x.start) && !isDate(x.end)) return [];
      const s = isDate(x.start) ? x.start : x.end, e = isDate(x.end) && x.end >= s ? x.end : s;
      if(e < now || /완료|취소/.test(x.st || '') || !x.title || !Array.isArray(x.team)) return [];
      const team=x.team.filter(n=>{const k=[n,x.title.trim(),s,e].join('|');if(seen.has(k))return false;seen.add(k);return true;});
      return team.length?[{...x,team,s,e}]:[];
    }).sort((a,b) => Number(a.s > now) - Number(b.s > now) || (a.s > now ? a.s.localeCompare(b.s) : a.e.localeCompare(b.e)));
  }
  function fillSchedules() {
    const ready=calendar||calendarFailed, w=window.teamWbsSummary, now=dayKst(), rows=scheduleRows();
    root.querySelectorAll('[data-schedule]').forEach(box=>{
      const name=box.dataset.schedule, mine=rows.filter(x=>x.team.includes(name));
      const list=person?mine:mine.slice(0,3), off=w?.leaves?.find(x=>x.name===name)?.items || [];
      box.innerHTML=`<h4>일정${mine.length?` <span>${mine.length}건</span>`:''}</h4>${list.length?`<ul>${list.map(x=>`<li><i class="${x.s<=now?'now':''}">${x.s<=now?'진행':'예정'}</i><b>${link(x.link)?`<a href="${esc(link(x.link))}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>`:esc(x.title)}</b><time>${short(x.s)}${x.e===x.s?'':`~${short(x.e)}`}</time></li>`).join('')}</ul>${mine.length>list.length?`<p>외 ${mine.length-list.length}건</p>`:''}`:`<p>${ready||w?(calendarFailed?'캘린더 조회 실패':'진행·예정 일정 없음'):'불러오는 중'}</p>`}${off.length?`<div class="team-off"><span>휴가</span>${off.map(x=>`<em class="${x.half?'half':''}">${esc(x.text)}</em>`).join('')}</div>`:''}`;
    });
    const labels=[calendar?.updated?'플로우 '+short(calendar.updated)+' 저장본':calendarFailed?'캘린더 조회 실패':'', w?.updated?'WBS '+short(w.updated)+' 저장본':w?.mode==='live'?'WBS 현황판':w?.mode==='snap'?'WBS 백업본':''].filter(Boolean);
    const src=$('team-schedule-source'); if(src) src.textContent=labels.length?'일정 '+labels.join(' · '):'';
  }
  window.addEventListener('team-wbs-summary',fillSchedules);
  from('/api/calendar').then(d=>{calendar=d;fillSchedules();}).catch(()=>{calendarFailed=true;fillSchedules();});

  const endpoint='/api/wbs?view=team-kpi';
  const statuses = {pending:'미착수',progress:'진행 중',done:'완료'};
  const rateText = n => `${n.toLocaleString('ko-KR',{maximumFractionDigits:2})}%`;
  const fmt = (n, unit) => unit==='%' ? rateText(n) : `${n.toLocaleString('ko-KR')}${unit}`;
  const allMonths=['2027-01','2027-02','2027-03'];
  const stage = (m, v) => m.kind==='monthly' ? (v?.months || []).length : v?.status || '';
  /* 한 사람이 맡은 KPI를 스쿼드 순서로 묶는다 */
  function groups(name) {
    return Object.entries(state?.config?.squads || {}).flatMap(([k,label])=>{
      const items=state.config.metrics.filter(m=>m.squad===k && (m.owners || []).some(o=>o.name===name));
      return items.length ? [{k,label,items,share:items[0].owners.find(o=>o.name===name).share}] : [];
    });
  }
  const groupHead = g => `<h4><b>${esc(g.k)}</b> ${esc(g.label)}${g.share!=null?`<span>비중 ${esc(g.share)}%</span>`:''}</h4>`;
  function choose(name) {
    const key=persons.find(p=>p.name===name)?.key;
    try { history.pushState(null,'',key?'#'+key:location.pathname+location.search); } catch {}
    apply(name,`[data-member="${name}"]`);
  }
  function apply(name,focus) {
    person=name; window.teamMember=person;
    draw(focus);
    window.dispatchEvent(new CustomEvent('team-member',{detail:person}));
  }
  window.addEventListener('popstate',()=>apply(byHash()));
  function draw(keepFocus) {
    const conf=state?.config, ok=conf && Array.isArray(conf.metrics);
    const src=$('team-kpi-source'); if (ok && link(conf.source)) { src.href=link(conf.source); src.hidden=false; }
    // 1분기 실적이 쌓이기 전에는 확인용 집계를 보여주고, 첫 공식 집계부터 자동으로 바뀐다
    trial=!state?.snapshots?.length && !!state?.checks?.length;
    const scans=trial ? state.checks : state?.snapshots || [];
    const i=selected ? scans.findIndex(x=>x.end===selected) : 0;
    const snap=scans[i], prev=scans[i+1];
    // 유영경 일정은 현황판 WBS 수집 대상이 아니다
    const noWbs=person==='유영경'; detail.hidden=noWbs; $('to-wbs-detail').hidden=noWbs;
    const tabs=['',...persons.map(p=>p.name)].map(n=>`<button type="button" data-member="${n}" aria-pressed="${n===person}">${n||'전체'}</button>`).join('');
    const range=!ok ? '' : trial ? `<em class="team-trial">지표 확인용</em> <b>${esc(snap.start)} ~ ${esc(snap.end)}</b> 누계 · 갱신 ${esc(short(snap.updated))} · 1분기 실적 미포함` : `${snap ? `분기 누계 <b>${esc(conf.from)} ~ ${esc(snap.end)}</b> · 갱신 ${esc(short(snap.updated))}` : `목표 적용 <b>${esc(conf.from)} ~ ${esc(conf.to)}</b>`}${dayKst()<conf.from?' · 분기 시작 전':snap?'':' · 첫 집계 대기'} · 매주 화요일 10:00 갱신`;
    const week=scans.length?`<div class="team-control"><label for="team-kpi-week">갱신 회차</label><select id="team-kpi-week" ${scans.length<2?'disabled':''}>${scans.map((x,index)=>`<option value="${esc(x.end)}" ${x.end===snap?.end?'selected':''}>${esc(short(x.end))} 누계${index===0?' (최신)':''}</option>`).join('')}</select></div>`:'';
    const wait=`<p class="team-state" role="status">${failed?'KPI를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.':state?'KPI 목표 연결 대기':'KPI 불러오는 중'}</p>`;
    const body=p=>{
      const gs=groups(p.name);
      if(!ok) return wait;
      if(!gs.length) return '<p class="team-state">등록된 KPI 없음</p>';
      return person
        ? gs.map(g=>`<section class="team-group">${groupHead(g)}<div class="team-cards">${g.items.map(m=>card(m,snap,prev)).join('')}</div></section>`).join('')
        : gs.map(g=>`<section class="team-group">${groupHead(g)}<table><thead><tr><th scope="col">KPI</th><th scope="col">${trial?'12월':'실적'}</th><th scope="col">${trial?'1분기 목표':'목표'}</th></tr></thead><tbody>${g.items.map(m=>line(m,snap,prev)).join('')}</tbody></table></section>`).join('');
    };
    root.innerHTML=`<div class="team-tools"><div class="team-tabs" role="group" aria-label="구성원 선택">${tabs}</div>${week}</div><div class="team-range"><span>${range}</span><span id="team-schedule-source"></span></div><div class="team-members ${person?'one':''}">${persons.filter(p=>!person||p.name===person).map(p=>{
      const n=groups(p.name).reduce((t,g)=>t+g.items.length,0);
      return `<article class="team-member" style="--person:${p.color}"><header><h3>${person?p.name:`<button type="button" data-open="${p.name}">${p.name}</button>`}</h3><span>${p.role}</span>${ok?`<small>KPI ${n}개</small>`:''}</header><div class="team-plan" data-schedule="${p.name}"></div>${body(p)}</article>`;
    }).join('')}</div>`;
    fillSchedules();
    root.querySelectorAll('[data-member]').forEach(b=>b.onclick=()=>choose(b.dataset.member));
    root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>choose(b.dataset.open));
    if($('team-kpi-week')) $('team-kpi-week').onchange=e=>{selected=e.target.value;draw('#team-kpi-week');};
    root.querySelectorAll('form[data-metric]').forEach(f=>f.onsubmit=save);
    if(keepFocus) root.querySelector(keepFocus)?.focus({preventScroll:true});
  }
  function read(m,snap,prev) {
    const auto=m.kind==='auto', monthly=m.kind==='monthly', result=snap?.metrics?.[m.id], v=state.manual?.[m.id];
    const value=Number.isFinite(result?.value) ? result.value : null, old=prev?.metrics?.[m.id]?.value;
    const manualStatus=monthly ? stage(m,v) : (statuses[stage(m,v)] || '기록 전');
    const shown=auto ? (value===null?(result?.status==='unavailable'?'수집 확인 필요':result?.status==='undefined'?'집계 불가':result?.status==='waiting'?'마감 대기':m.collectible===false?'원천 확인 필요':dayKst()<state.config.from?'집계 전':'집계 대기'):fmt(value,m.unit)) : monthly ? `${manualStatus} / 3개월` : manualStatus;
    const goal=auto?`${m.dir==='lte'?'≤ ':''}${fmt(m.target,m.unit)}`:monthly?'월 1회':'완료';
    const resultGoal=value!==null ? (m.dir==='lte'?(value===0?100:m.target/value*100):value/m.target*100) : null;
    const delta=Number.isFinite(old)&&value!==null ? value-old:null;
    const reach=resultGoal===null||trial?'':m.dir==='lte'?(value<=m.target?'목표 충족':'목표 초과'):`달성 ${Math.round(resultGoal).toLocaleString('ko-KR')}%`;
    const change=delta===null?'':`직전 ${delta>0?'+':delta<0?'−':''}${fmt(Math.abs(Number(delta.toFixed(2))),m.unit==='%'?'%p':m.unit)}`;
    const closed=/^([\d월·]+) 마감 기준$/.exec(result?.note || '')?.[1] || '';
    return {auto,v,value,shown,goal,resultGoal,reach,change,result,closed};
  }
  function line(m,snap,prev) {
    const x=read(m,snap,prev), idle=/^(집계 전|집계 대기|마감 대기)$/.test(x.shown);
    return `<tr><th scope="row">${esc(m.title)}</th><td class="${x.auto&&x.value!==null?'on':''}">${idle?`<span title="${esc(x.shown)}" aria-label="${esc(x.shown)}">–</span>`:esc(x.shown)}${x.reach||x.closed?`<small>${esc([x.closed&&`${x.closed} 마감`,x.reach].filter(Boolean).join(' · '))}</small>`:''}</td><td>${m.due?`${esc(short(m.due))}까지`:esc(x.goal)}</td></tr>`;
  }
  function card(m,snap,prev) {
    const {auto,v,value,shown,goal,resultGoal,reach,change,result,closed}=read(m,snap,prev);
    const source=[m.baseline!=null?`기준 ${fmt(m.baseline,m.unit)}`:'',m.formula,m.source,result?.note].filter(Boolean);
    return `<article class="team-metric" data-kind="${auto?'auto':'manual'}"><div class="team-owner"><h5>${esc(m.title)}</h5><span class="team-mode ${auto?'':'manual'}">${auto?(m.collectible===false?'연동 확인':'자동'):'수동 확인'}</span></div><div class="team-values"><strong class="${(auto&&value===null)||shown==='기록 전'?'empty':''}">${esc(shown)}</strong><small>${esc(m.due ? `기한 ${short(m.due)}` : `${trial&&auto?'1분기 ':''}목표 ${goal}`)}</small></div>${auto && m.dir!=='lte' && !trial ? `<div class="team-meter" aria-hidden="true"><span style="width:${Math.max(0,Math.min(100,resultGoal || 0))}%"></span></div>`:''}${auto ? `<div class="team-foot">${reach?`<b>${esc(reach)}</b>`:''}${closed?`<span>${esc(closed)} 마감</span>`:''}${change?`<span>${esc(change)}</span>`:''}${result?.n!=null&&result?.d!=null?`<span>${result.n.toLocaleString('ko-KR')} / ${result.d.toLocaleString('ko-KR')}</span>`:''}</div>`:''}${source.length?`<details class="team-note"><summary>${auto?'측정 기준':'확인 기준'}</summary>${source.map(s=>`<p>${esc(s)}</p>`).join('')}</details>`:''}${!auto?manual(m,v):''}</article>`;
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
  draw();
  from(endpoint).then(d=>{state=d;state.manual ||= {};draw();}).catch(()=>{failed=true;draw();});
})();
