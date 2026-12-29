/* 근로계약서 바로 만들기 — 조건을 입력하면 근로계약서가 완성되고, 그대로 PDF 저장 · 전자계약 시작으로 이어지는 화면 (2026-12-29 · 유영경)
   · 서식함 분류 위의 별도 메뉴에서 시작. 서식 목록 · 상세와는 연결하지 않음. 종류: 아르바이트 part, 일용직 day, 월급제 month
   · 계약서 항목: 고용노동부 표준근로계약서(기간의 정함이 없는 경우 · 있는 경우, 단시간, 일용) 기준. 출시 전 노무사 검토 필요
   · 계산은 최저임금 미달 경고만. 수당 · 공제 계산 없음 */
(function(){
  var NAME={part:'아르바이트',day:'일용직',month:'월급제'}, TITLE={part:'아르바이트 근로계약서',day:'일용직 근로계약서',month:'표준근로계약서'}, PAY={part:'시급',day:'일급',month:'월급'};
  var MIN={2026:10320,2027:10700}; /* 최저임금 고시: 매년 이 줄만 수정 */
  var DAYS=['월','화','수','목','금','토','일'], INS=['고용보험','산재보험','국민연금','건강보험'];
  var root, L, live=false, k='part', tab='form', f, back;
  var pad=function(n){return ('0'+n).slice(-2)}, now=new Date(), today=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
  function blank(){ return {shop:'',ceo:'',tel:'',addr:'',worker:'',date:today,from:'',to:'',place:'',same:false,job:'',days:[],each:false,time:{},s:'',e:'',bs:'',be:'',rest:'',pay:'',bonus:'',extraName:'',extra:'',rate:'50',cyc:'매월',payday:'',payweek:'',how:'예금통장',ins:[]} }
  function sample(){ var a=blank(), y=now.getFullYear()+1; a.shop='예스상점'; a.ceo='홍길동'; a.tel='02-000-0000'; a.addr='서울특별시 성동구 아차산로 49'; a.same=true; a.worker='김예스'; a.from=y+'-01-04'; a.job='매장 관리 및 고객 응대'; a.days=['월','화','수','목']; a.s='10:00'; a.e='15:00'; a.bs='12:00'; a.be='12:30'; a.rest='일'; a.pay='11000'; a.payday='10'; a.ins=INS.slice(); return a }
  f=blank();

  var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
  var $=function(s){return root.querySelector(s)}, won=function(n){return Number(n).toLocaleString('ko-KR')};
  var mins=function(t){ if(!t) return null; var a=t.split(':'); return +a[0]*60+ +a[1] };
  var span=function(s,e){ s=mins(s); e=mins(e); if(s===null||e===null||s===e) return 0; return e>s?e-s:e-s+1440 };
  function dayTime(d){ var t=k==='part'&&f.each&&f.time[d]||{}; return {s:t.s||f.s,e:t.e||f.e} }
  function work(d){ var t=dayTime(d); return Math.max(0,span(t.s,t.e)-span(f.bs,f.be))/60 }
  function minWage(){ var y=+(f.from||today).slice(0,4), ys=Object.keys(MIN).map(Number), u=MIN[y]?y:y<ys[0]?ys[0]:ys[ys.length-1]; return {y:u,w:MIN[u]} }
  /* 미달이 확실할 때만 경고. 월급은 주휴 포함 월 시간(주 40시간 = 209시간)으로 비교 */
  function wage(){
    var m=minWage(), p=+f.pay, need=0, base='';
    if(k==='part'){ need=m.w; base='시간당' }
    if(k==='day'){ var h=work(); if(!h) return {info:m}; need=Math.ceil(m.w*h); base='하루 '+(+h.toFixed(2))+'시간' }
    if(k==='month'){ var w=f.days.reduce(function(a,d){return a+work(d)},0); if(!w) return {info:m}; var o=Math.min(w,40), H=Math.round((w+(o>=15?o/5:0))*365/84); need=m.w*H; base='주휴 포함 월 '+H+'시간' }
    return {info:m,need:need,base:base,low:p>0&&p<need};
  }
  function wageHtml(){ var g=wage(), t=g.info.y+'년 최저임금 '; if(!g.need) return t+won(g.info.w)+'원'; return (g.low?'<b>'+t+'미달</b> · ':t)+(k==='part'?'시간당 '+won(g.need)+'원':won(g.need)+'원 ('+g.base+')')+(g.low?' 이상 필요':'') }

  var REQ=[['shop','사업체명'],['ceo','대표자'],['addr','주소'],['worker','근로자 성명'],['from','근로개시일'],['to','종료일'],['place','근무 장소'],['job','업무 내용'],['days','근무일'],['s','시업 시각'],['e','종업 시각'],['rest','주휴일'],['pay',''],['payday','임금 지급일']];
  function fixed(){ return k==='day' } /* 종료일이 꼭 있어야 하는 계약. 월급제는 종료일을 넣으면 기간의 정함이 있는 계약서로 바뀜 */
  function missing(){ return REQ.filter(function(r){ var n=r[0];
    if(n==='to') return fixed()&&!f.to; if(n==='place') return !f.same&&!f.place; if(n==='days') return k!=='day'&&!f.days.length; if(n==='rest') return k!=='day'&&!f.rest;
    if(n==='s'||n==='e') return k==='part'&&f.each&&f.days.length?f.days.some(function(d){return !dayTime(d)[n]}):!f[n];
    if(n==='payday') return f.cyc==='매월'?!f.payday:f.cyc==='매주'?!f.payweek:false; return !f[n] }) }

  /* ---------- 계약서 ---------- */
  function v(x,w){ return x?'<b>'+esc(x)+'</b>':'<i class="bl" style="width:'+(w||6)+'em"></i>' }
  function dt(x){ var a=(x||'').split('-'); return v(a[0],4)+'년 '+v(a[1]&&+a[1],2.5)+'월 '+v(a[2]&&+a[2],2.5)+'일' }
  function tm(x){ var a=(x||'').split(':'); return v(a[0],2.5)+'시 '+v(a[1],2.5)+'분' }
  function ck(on){ return '<span class="ck'+(on?' is-on':'')+'" role="img" aria-label="'+(on?'선택':'선택 안 함')+'"></span>' }
  function paper(){
    var n=0, H=function(t,b){ n++; return '<section><h4>제'+n+'조 【'+t+'】</h4>'+b+'</section>' }, P=function(t){return '<p>'+t+'</p>'};
    var days=DAYS.filter(function(d){return f.days.indexOf(d)>-1}), brk='휴게시간 : '+tm(f.bs)+' ~ '+tm(f.be), o='';
    o+='<h3>'+TITLE[k]+(k==='month'?'<small>('+(f.to||fixed()?'기간의 정함이 있는 경우':'기간의 정함이 없는 경우')+')</small>':'')+'</h3>';
    o+='<p class="lead">'+v(f.shop,8)+'(이하 “사업주”라 함)과(와) '+v(f.worker,7)+'(이하 “근로자”라 함)은 다음과 같이 근로계약을 체결한다.</p>';
    o+=H(f.to||fixed()?'근로계약기간':'근로개시일',P(dt(f.from)+'부터'+(f.to||fixed()?' '+dt(f.to)+'까지':'')));
    o+=H('근무 장소',P(v(f.same?f.addr:f.place,22)))+H('업무의 내용',P(v(f.job,22)));
    if(k==='part'){
      var cs=days.length?days:['','','',''];
      var R=function(t,fn){ return '<tr><th>'+t+'</th>'+cs.map(function(d){return '<td>'+(d?fn(d):'')+'</td>'}).join('')+'</tr>' };
      o+=H('근로일 및 근로일별 근로시간','<table><tr><th>구분</th>'+cs.map(function(d){return '<th>'+(d?d+'요일':'')+'</th>'}).join('')+'</tr>'+R('근로시간',function(d){var h=work(d);return h?+h.toFixed(2)+'시간':''})+R('시업',function(d){return dayTime(d).s})+R('종업',function(d){return dayTime(d).e})+R('휴게시간',function(){return f.bs&&f.be?f.bs+'~'+f.be:''})+'</table>'+P('주휴일 : 매주 '+v(f.rest,3)+'요일'));
    }else{
      o+=H('소정근로시간',P(tm(f.s)+'부터 '+tm(f.e)+'까지 ('+brk+')'));
      o+=H('근무일/휴일',P(k==='day'?'매일 단위 근무, 주휴일 매주 '+v(f.rest,3)+'요일 (해당자에 한함)':'매주 '+v(days.length,2.5)+'일'+(days.length?'('+days.join('·')+')':'')+' 근무, 주휴일 매주 '+v(f.rest,3)+'요일'));
    }
    var pd=f.cyc==='매월'?'매월 '+v(f.payday,3)+'일':f.cyc==='매주'?'매주 '+v(f.payweek,3)+'요일':'매일';
    var li=[PAY[k]+' : '+v(f.pay&&won(f.pay),8)+'원','상여금 : '+(+f.bonus?'있음 '+v(won(f.bonus))+'원':'없음'),'기타급여(제수당 등) : '+(+f.extra?'있음 '+v(f.extraName||'기타')+' '+v(won(f.extra))+'원':'없음')];
    if(k==='part') li.push('초과근로에 대한 가산임금률 : '+v(f.rate,3)+'%');
    li.push('임금지급일 : '+pd+(f.cyc==='매일'?'':' (휴일의 경우는 전일 지급)'),'지급방법 : 근로자에게 직접지급 '+ck(f.how==='직접 지급')+' 근로자 명의 예금통장에 입금 '+ck(f.how==='예금통장'));
    o+=H('임금','<ol>'+li.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>');
    o+=H('연차유급휴가',P(k==='part'?'통상근로자의 근로시간에 비례하여 연차유급휴가를 부여함':'연차유급휴가는 근로기준법에서 정하는 바에 따라 부여함'));
    o+=H('사회보험 적용여부',P(INS.map(function(x){return ck(f.ins.indexOf(x)>-1)+' '+x}).join('&emsp;')));
    o+=H('근로계약서 교부',P('사업주는 근로계약을 체결함과 동시에 본 계약서를 사본하여 근로자의 교부요구와 관계없이 근로자에게 교부함(근로기준법 제17조 이행)'));
    o+=H('근로계약, 취업규칙 등의 성실한 이행의무',P('사업주와 근로자는 각자가 근로계약, 취업규칙, 단체협약을 지키고 성실하게 이행하여야 함'));
    o+=H('기타',P('이 계약에 정함이 없는 사항은 근로기준법령에 의함'));
    o+='<p class="day">'+dt(f.date)+'</p><div class="sg"><dl><dt>사업주</dt><dd>사업체명 : '+v(f.shop,9)+'</dd><dd>주소 : '+v(f.addr,11)+'</dd><dd>전화 : '+v(f.tel,11)+'</dd><dd>대표자 : '+v(f.ceo,6)+'<span class="zone">서명</span></dd></dl>'+
      '<dl><dt>근로자</dt><dd>성명 : '+v(f.worker,6)+'<span class="zone">서명</span></dd><dd>주소 : <span class="zone zone--in">근로자 입력</span></dd><dd>연락처 : <span class="zone zone--in">근로자 입력</span></dd></dl></div>';
    return o;
  }

  /* ---------- 입력 ---------- */
  function inp(n,label,o){ o=o||{}; return '<label class="wf'+(o.half?' wf--half':'')+'"><span>'+label+(o.opt?' <em>선택</em>':'')+'</span><span class="wf__box"><input name="'+n+'" type="'+(o.type||'text')+'" value="'+esc(o.money&&f[n]?won(f[n]):f[n])+'"'+(o.ph?' placeholder="'+o.ph+'"':'')+(o.money?' inputmode="numeric" data-money':'')+(o.dis?' disabled':'')+' autocomplete="off">'+(o.unit?'<i>'+o.unit+'</i>':'')+'</span></label>' }
  function sel(n,label,list,o){ o=o||{}; return '<label class="wf wf--half"><span>'+label+(o.opt?' <em>선택</em>':'')+'</span><select name="'+n+'">'+(o.empty?'<option value="">선택</option>':'')+list.map(function(x){return '<option value="'+x+'"'+(f[n]===x?' selected':'')+'>'+x+(o.unit||'')+'</option>'}).join('')+'</select></label>' }
  function chips(n,list,label){ return '<div class="wf" role="group" aria-label="'+label+'"><span>'+label+'</span><div class="wc">'+list.map(function(x){var on=f[n].indexOf(x)>-1;return '<button type="button" data-chip="'+n+'" data-val="'+x+'" aria-pressed="'+on+'"'+(on?' class="is-on"':'')+'>'+x+'</button>'}).join('')+'</div></div>' }
  function pair(a,b,label,opt){ return '<div class="wf" role="group" aria-label="'+label+'"><span>'+label+(opt?' <em>선택</em>':'')+'</span><div class="wt"><input type="time" name="'+a+'" value="'+f[a]+'" aria-label="'+label+' 시작"><i>~</i><input type="time" name="'+b+'" value="'+f[b]+'" aria-label="'+label+' 끝"></div></div>' }
  function check(n,label){ return '<label class="wk"><input type="checkbox" name="'+n+'"'+(f[n]?' checked':'')+'><span>'+label+'</span></label>' }
  function form(){
    var days=DAYS.filter(function(d){return f.days.indexOf(d)>-1}), S=function(t,b){return '<fieldset><legend>'+t+'</legend><div class="wg">'+b+'</div></fieldset>'};
    return '<div class="ws" role="group" aria-label="계약 종류">'+Object.keys(NAME).map(function(x){return '<button type="button" data-kind="'+x+'" aria-pressed="'+(x===k)+'"'+(x===k?' class="is-on"':'')+'>'+NAME[x]+'<small>'+PAY[x]+'</small></button>'}).join('')+'</div>'+
      S('사업장',inp('shop','사업체명',{half:1})+inp('ceo','대표자',{half:1})+inp('addr','주소')+inp('tel','전화번호',{half:1,opt:1,type:'tel'}))+
      S('근로자',inp('worker','성명',{half:1})+'<p class="wn">주소와 연락처는 근로자가 서명할 때 입력합니다.</p>')+
      S('계약 기간',inp('from','근로개시일',{half:1,type:'date'})+inp('to','종료일',{half:1,type:'date',opt:!fixed()})+inp('date','계약일',{half:1,type:'date'}))+
      S('근무 조건',(f.same?inp('addr','근무 장소',{dis:1}):inp('place','근무 장소'))+check('same','사업장 주소와 같음')+inp('job','업무 내용')+
        (k==='day'?'':chips('days',DAYS,'근무일'))+pair('s','e','근무 시간')+
        (k==='part'&&days.length>1?check('each','요일마다 시간이 다름')+(f.each?'<div class="we">'+days.map(function(d){var t=dayTime(d);return '<div class="wt"><b>'+d+'</b><input type="time" data-each="'+d+'" data-end="s" value="'+t.s+'" aria-label="'+d+'요일 시업"><i>~</i><input type="time" data-each="'+d+'" data-end="e" value="'+t.e+'" aria-label="'+d+'요일 종업"></div>'}).join('')+'</div>':''):'')+
        pair('bs','be','휴게 시간',1)+sel('rest','주휴일',DAYS,{empty:1,unit:'요일',opt:k==='day'}))+
      S('임금',inp('pay',PAY[k],{half:1,money:1,unit:'원'})+(k==='part'?inp('rate','초과근로 가산율',{half:1,unit:'%'}):'')+'<p class="wn" data-wage aria-live="polite">'+wageHtml()+'</p>'+
        inp('bonus','상여금',{half:1,money:1,unit:'원',opt:1})+'<i class="wf--half"></i>'+inp('extraName','기타급여 이름',{half:1,opt:1,ph:'예: 식대'})+inp('extra','기타급여 금액',{half:1,money:1,unit:'원',opt:1})+
        sel('cyc','지급 주기',['매월','매주','매일'])+(f.cyc==='매월'?inp('payday','지급일',{half:1,unit:'일'}):f.cyc==='매주'?sel('payweek','지급 요일',DAYS,{empty:1,unit:'요일'}):'<i class="wf--half"></i>')+sel('how','지급 방법',['예금통장','직접 지급']))+
      S('사회보험',chips('ins',INS,'적용 항목'));
  }
  function foot(){ var m=missing(), el=$('[data-left]'); el.textContent=m.length?'남은 입력 '+m.length+'개':'입력 완료'; el.classList.toggle('is-done',!m.length) }
  function draw(){ $('[data-paper]').innerHTML=paper(); var pl=$('input[name="addr"]:disabled'); if(pl) pl.value=f.addr; var w=$('[data-wage]'); if(w){ w.innerHTML=wageHtml(); w.classList.toggle('is-low',!!wage().low) } foot() }
  function redraw(focus){ var b=$('.wr__form'), y=b.scrollTop; b.innerHTML=form(); b.scrollTop=y; draw(); if(focus){ var t=$(focus); if(t) t.focus({preventScroll:true}) } }
  function setTab(x){ tab=x; $('.wr').dataset.tab=x; root.querySelectorAll('[data-tab-to]').forEach(function(b){var on=b.dataset.tabTo===x;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on)}) }

  function show(){
    L=window.LIB; document.body.classList.add('is-write');
    root.innerHTML='<div class="wr" role="dialog" aria-modal="true" aria-label="근로계약서 바로 만들기"><div class="fv__hd wr__hd"><button class="fv__out" type="button" data-wclose>'+L.ic('chev')+'나가기</button><strong class="wr__name">근로계약서 바로 만들기</strong><div class="wr__tab" role="group" aria-label="화면 전환"><button type="button" data-tab-to="form">입력</button><button type="button" data-tab-to="paper">미리보기</button></div></div>'+
      '<div class="wr__bd"><form class="wr__form" novalidate></form><div class="wr__view" tabindex="0" aria-label="계약서 미리보기"><article class="paper" data-paper></article></div></div>'+
      '<div class="fv__ft wr__ft"><span class="wr__left" data-left aria-live="polite"></span><button class="btn btn--line" type="button" data-wpdf>PDF 저장'+L.ic('down')+'</button><button class="btn btn--primary" type="button" data-wsend>이 계약서로 전자계약 시작하기</button></div></div>';
    loadLibs().catch(function(){}); redraw(); setTab('form'); $('.wr__form').scrollTop=0; $('.fv__out').focus({preventScroll:true}); L.mark('write'); document.title=NAME[k]+' 근로계약서 바로 만들기 · 예스폼싸인';
  }
  function hide(){ live=false; root.innerHTML=''; document.body.classList.remove('is-write'); L.here(); L.title(); if(back&&back.isConnected) back.focus({preventScroll:true}) }
  function kind(n){ if(n===k) return; k=n; f.pay=''; f.cyc=k==='day'?'매일':f.cyc==='매일'?'매월':f.cyc }
  function open(n,demo){ if(!NAME[n]) return; back=document.activeElement; live=true; if(demo){ k='part'; f=sample() } kind(n); try{ history.pushState(Object.assign({},history.state,{w:1}),'','?make='+n) }catch(e){} show() }
  function close(){ if(!live) return; if(history.state&&history.state.w) history.back(); else hide() }
  /* 뒤로 · 앞으로 가기: 목록은 그대로 두고 작성 화면만 열고 닫음 */
  function pop(){ var n=new URLSearchParams(location.search).get('make'); if(NAME[n]){ live=true; kind(n); show(); return true } if(live){ hide(); return true } return false }

  /* ---------- PDF ---------- 시안은 화면의 계약서를 그림으로 옮겨 저장. 실제 서비스는 서버에서 만든 PDF로 교체 */
  var LIBS=['html2canvas@1.4.1/dist/html2canvas.min.js','jspdf@2.5.2/dist/jspdf.umd.min.js'], libs, saving=false;
  function loadLibs(){ return libs=libs||Promise.all(LIBS.map(function(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/'+u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})})).catch(function(e){ libs=null; throw e }) }
  function fileName(){ return (TITLE[k].replace(/ /g,'')+(f.worker?'_'+f.worker:'')).replace(/[\\/:*?"<>|]/g,'')+'.pdf' }
  function savePdf(){
    if(saving) return; saving=true;
    var name=fileName(), box=document.createElement('div'); box.className='pdf'; box.innerHTML='<article class="paper">'+paper()+'</article>'; document.body.appendChild(box);
    return Promise.all([loadLibs(),document.fonts.ready]).then(function(){
      return html2canvas(box.firstChild,{scale:2,backgroundColor:'#fff',logging:false,windowWidth:1440,ignoreElements:function(x){return x.parentNode===document.body&&x!==box&&!/^(SCRIPT|STYLE)$/.test(x.tagName)}});
    }).then(function(c){
      var pdf=new jspdf.jsPDF({unit:'mm',format:'a4'}), h=c.height*210/c.width, img=c.toDataURL('image/jpeg',.92);
      for(var y=0,p=0;p===0||h-y>2;y+=297,p++){ if(p) pdf.addPage(); pdf.addImage(img,'JPEG',0,-y,210,h) }
      pdf.save(name);
    }).catch(function(){ L.toast('다운로드하지 못했습니다. 잠시 후 다시 시도해 주세요.') }).then(function(){ box.remove(); saving=false });
  }

  function send(){
    var m=missing(); if(m.length){ setTab('form'); var n=m[0][0], t=$('[name="'+(n==='payday'&&f.cyc==='매주'?'payweek':n)+'"]')||$('[data-chip="'+n+'"]'); root.querySelectorAll('.is-err').forEach(function(x){x.classList.remove('is-err')});
      m.forEach(function(r){ var a=$('[name="'+(r[0]==='payday'&&f.cyc==='매주'?'payweek':r[0])+'"]')||$('[data-chip="'+r[0]+'"]'); var w=a&&a.closest('.wf'); if(w) w.classList.add('is-err') }); if(t) t.focus(); return L.toast('비어 있는 항목을 입력해 주세요.') }
    savePdf(); L.openLogin();
  }
  /* 로그인 뒤: 기존 「서명 참여자 설정」 화면으로 넘길 값 */
  function next(){
    if(!live) return false; var d=document.createElement('div'); d.className='wn-dim'; d.dataset.wnext='';
    d.innerHTML='<div class="wx" role="dialog" aria-modal="true" aria-labelledby="wxT"><h2 id="wxT">서명 요청 준비 완료</h2><dl><div><dt>계약서</dt><dd>'+esc(fileName())+'</dd></div><div><dt>서명 위치</dt><dd>사업주, 근로자 자동 지정</dd></div><div><dt>근로자 입력</dt><dd>주소, 연락처</dd></div></dl><div class="wx__b"><button class="btn btn--line" type="button" data-wback>계약서 수정</button><button class="btn btn--primary" type="button" data-wgo>서명 참여자 설정</button></div></div>';
    $('.wr').appendChild(d); d.querySelector('[data-wgo]').focus(); return true;
  }
  function unnext(){ var d=root.querySelector('[data-wnext]'); if(d){ d.remove(); $('[data-wsend]').focus() } return !!d }

  root=document.createElement('div'); root.setAttribute('data-write-root',''); document.body.appendChild(root);
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-make]')){ e.preventDefault(); return open(k) }
    var t=e.target.closest('button'); if(!t) return; var D=t.dataset;
    if(!live||!root.contains(t)) return;
    if('wclose' in D) return close();
    if(D.tabTo) return setTab(D.tabTo);
    if(D.kind){ kind(D.kind); try{ history.replaceState(history.state,'','?make='+k) }catch(x){} document.title=NAME[k]+' 근로계약서 바로 만들기 · 예스폼싸인'; return redraw('[data-kind="'+k+'"]') }
    if(D.chip){ var a=f[D.chip], i=a.indexOf(D.val); i<0?a.push(D.val):a.splice(i,1); return redraw('[data-chip="'+D.chip+'"][data-val="'+D.val+'"]') }
    if('wpdf' in D) return savePdf();
    if('wsend' in D) return send();
    if('wback' in D) return unnext();
    if('wgo' in D) return L.toast('시안 안내: 이후는 운영 중인 서명 참여자 설정 화면으로 이어집니다.');
  });
  root.addEventListener('input',function(e){
    var t=e.target, n=t.name; var w=t.closest('.wf'); if(w) w.classList.remove('is-err');
    if(t.dataset.each){ var o=f.time[t.dataset.each]=f.time[t.dataset.each]||{}; o[t.dataset.end]=t.value; return draw() }
    if(!n||t.type==='checkbox'||t.tagName==='SELECT') return;
    if('money' in t.dataset){ var x=t.value.replace(/\D/g,'').slice(0,10); f[n]=x&&String(+x); t.value=f[n]?won(f[n]):'' }
    else if(n==='payday'){ f[n]=t.value=t.value.replace(/\D/g,'').slice(0,2); if(+f[n]>31) f[n]=t.value='31' }
    else if(n==='rate') f[n]=t.value=t.value.replace(/\D/g,'').slice(0,3);
    else f[n]=t.value;
    draw();
  });
  root.addEventListener('change',function(e){ var t=e.target; if(t.type==='checkbox') f[t.name]=t.checked; else if(t.tagName==='SELECT') f[t.name]=t.value; else return; redraw('[name="'+t.name+'"]') });
  document.addEventListener('keydown',function(e){
    if(!live||L.modal()) return; if(e.key==='Escape'){ if(!unnext()) close(); return }
    if(e.key!=='Tab') return; var m=root.querySelector('[data-wnext]')||root, q=[].filter.call(m.querySelectorAll('button,input,select,[tabindex="0"]'),function(x){return x.offsetParent&&!x.disabled}), a=document.activeElement;
    if(e.shiftKey&&a===q[0]){ e.preventDefault(); q[q.length-1].focus() } else if(!e.shiftKey&&a===q[q.length-1]){ e.preventDefault(); q[0].focus() }
  });
  /* 주소로 바로 들어온 경우(?make=part): 목록을 먼저 그린 뒤 만들기 화면을 엶 */
  var first=new URLSearchParams(location.search).get('make'); if(first) history.replaceState(null,'',location.pathname);
  window.WRITE={open:open,pop:pop,next:next,on:function(){return live},start:function(){ if(NAME[first]) open(first) }};
})();
