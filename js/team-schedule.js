// 구성원별 일정·휴가 (wbs.html). KPI는 kpi.html · js/team-kpi.js에서 따로 관리한다.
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
  const root=$('team-schedule-app'), detail=$('wbs-detail');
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
      const list=person?mine:mine.slice(0,5), off=w?.leaves?.find(x=>x.name===name)?.items || [];
      const count=root.querySelector(`[data-count="${name}"]`); if(count) count.textContent=mine.length?`${mine.length}건`:'';
      box.innerHTML=`${list.length?`<ul>${list.map(x=>`<li><i class="${x.s<=now?'now':''}">${x.s<=now?'진행':'예정'}</i><b>${link(x.link)?`<a href="${esc(link(x.link))}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>`:esc(x.title)}</b><time>${short(x.s)}${x.e===x.s?'':`~${short(x.e)}`}</time></li>`).join('')}</ul>${mine.length>list.length?`<p>외 ${mine.length-list.length}건</p>`:''}`:`<p>${ready||w?(calendarFailed?'캘린더 조회 실패':'진행·예정 일정 없음'):'불러오는 중'}</p>`}${off.length?`<div class="team-off"><span>휴가</span>${off.map(x=>`<em class="${x.half?'half':''}">${esc(x.text)}</em>`).join('')}</div>`:''}`;
    });
    const labels=[calendar?.updated?'플로우 '+short(calendar.updated)+' 저장본':calendarFailed?'캘린더 조회 실패':'', w?.updated?'WBS '+short(w.updated)+' 저장본':w?.mode==='live'?'WBS 현황판':w?.mode==='snap'?'WBS 백업본':''].filter(Boolean);
    $('team-schedule-source').textContent=labels.join(' · ');
  }
  window.addEventListener('team-wbs-summary',fillSchedules);
  from('/api/calendar').then(d=>{calendar=d;fillSchedules();}).catch(()=>{calendarFailed=true;fillSchedules();});

  function draw(focus) {
    // 유영경 일정은 현황판 WBS 수집 대상이 아니다
    detail.hidden=person==='유영경';
    root.innerHTML=`<div class="team-tools"><div class="team-tabs" role="group" aria-label="구성원 선택">${['',...persons.map(p=>p.name)].map(n=>`<button type="button" data-member="${n}" aria-pressed="${n===person}">${n||'전체'}</button>`).join('')}</div></div><div class="team-range"><span id="team-schedule-source"></span></div><div class="team-members ${person?'one':''}">${persons.filter(p=>!person||p.name===person).map(p=>`<article class="team-member" style="--person:${p.color}"><header><h3>${person?p.name:`<button type="button" data-open="${p.name}">${p.name}</button>`}</h3><span>${p.role}</span><small data-count="${p.name}"></small></header><div class="team-plan" data-schedule="${p.name}"></div></article>`).join('')}</div>`;
    fillSchedules();
    root.querySelectorAll('[data-member],[data-open]').forEach(b=>b.onclick=()=>choose(b.dataset.member ?? b.dataset.open));
    if(focus) root.querySelector(focus)?.focus({preventScroll:true});
  }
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
  draw();
})();
