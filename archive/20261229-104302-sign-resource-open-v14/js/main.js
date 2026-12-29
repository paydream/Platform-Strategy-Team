/* 문서/계약 자료실 개방형 시안 v3 — 새 화면은 비로그인 목록 1개, 나머지는 운영 중인 것 재사용
   기존 코드: https://static.yesformsign.com/_js/my-resource.js
     · 로그인 loginPopup('keep') · 페이지 loadNextPage()
   다운로드는 안내 메시지로만 표시 (실제 파일 연결 없음) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, app=$('#app');
  var PER=20, KEYS=['근로계약서','임대차계약서','용역계약서','프리랜서','비밀유지','동업계약서'];
  var MANY=['견적서','이력서','탄원서','재직','내용증명'];
  var FMT={pdf:'PDF',hwp:'HWP',doc:'DOCX'};
  var st={c:'전체',s:'',q:'',view:'grid',from:1,to:1,member:false,id:0,full:false,zoom:100}, open={}, treeOpen=false, TREE=Object.keys(SUBS).length>0, timer=0, lastFocus;

  var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
  var norm=function(s){return s.replace(/\s/g,'').toLowerCase()};
  var ic=function(n,c){return '<svg class="ic'+(c?' '+c:'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
  var byId=function(id){return DOCS.find(function(d){return d.id===+id})};
  var isNew=function(d){return NEWEST.indexOf(d.id)>-1};
  /* 검색어 강조 — 기존 highlightKeyword() */
  function hl(t){ if(!st.q) return esc(t); var i=t.toLowerCase().indexOf(st.q.toLowerCase()); return i<0?esc(t):esc(t.slice(0,i))+'<em class="kw">'+esc(t.slice(i,i+st.q.length))+'</em>'+esc(t.slice(i+st.q.length)) }

  function dlBtns(d){
    return ['pdf','hwp','doc'].map(function(f){
      var L=FMT[f];
      return '<button class="btn '+(f==='pdf'?'btn--soft':'btn--line')+'" type="button" data-dl="'+f+'" aria-label="'+esc(d.t)+' '+L+' 다운로드">'+L+ic('down')+'</button>'}).join('');
  }
  /* 분류 안에서는 세부 분류, 그 밖(전체)에서는 분류 이름을 표시 */
  function cateOf(d){ return d.c===st.c&&d.s?d.s:d.c }
  function card(d){
    return '<li class="card'+(d.id===st.id?' is-open':'')+'" data-item="'+d.id+'"><a class="card__thumb" href="?id='+d.id+'" data-pv="'+d.id+'" aria-label="'+esc(d.t)+' 상세 보기"><img src="../images/docs/'+d.id+'.webp" width="400" height="566" loading="lazy" alt="">'+(isNew(d)?'<span class="new">NEW</span>':'')+'</a>'+
      '<div class="card__body"><p class="card__cate">'+cateOf(d)+'</p><h3 class="card__title"><a href="?id='+d.id+'" data-pv="'+d.id+'">'+hl(d.t)+'</a></h3></div><div class="dl">'+dlBtns(d)+'</div>'+(WRITE.has(d.id)?'<button class="card__write" type="button" data-write="'+d.id+'" aria-label="'+esc(d.t)+' 바로 작성">바로 작성</button>':'')+'</li>';
  }
  function row(d){
    return '<div class="row'+(d.id===st.id?' is-open':'')+'" data-item="'+d.id+'"><p class="c-name"><a href="?id='+d.id+'" data-pv="'+d.id+'">'+hl(d.t)+'</a>'+(isNew(d)?'<span class="new">NEW</span>':'')+(WRITE.has(d.id)?'<button class="row__write" type="button" data-write="'+d.id+'" aria-label="'+esc(d.t)+' 바로 작성">바로 작성</button>':'')+'</p><span class="c-cate">'+cateOf(d)+'</span><div class="c-dl"><div class="dl">'+dlBtns(d)+'</div></div><a class="c-go" href="?id='+d.id+'" data-pv="'+d.id+'" aria-label="'+esc(d.t)+' 상세 펼치기">'+ic('chev')+'</a></div>';
  }

  /* 서식 상세 — 누른 서식 자리에서 펼쳐짐. 왼쪽 정보, 오른쪽 미리보기 · 다운로드 (글로싸인 서식함 구조 참고)
     설명 · 주요 항목은 js/info.js */
  function near(d){ return DOCS.filter(function(x){return x.id!==d.id&&x.c===d.c&&x.s===d.s}).sort(function(x,y){return TREE?byName(x,y):(y.k===d.k)-(x.k===d.k)||byName(x,y)}).slice(0,4) }
  function detail(d){
    var n=INFO[d.id], ns=near(d);
    return '<div class="dt__hd"><div class="dt__head"><span class="tag">'+d.c+'</span><h3 class="dt__title" tabindex="-1">'+esc(d.t)+'</h3></div><p class="dt__desc">'+esc(n.d)+'</p>'+
      '<button class="dt__x" type="button" data-detail-close aria-label="'+esc(d.t)+' 상세 접기">'+ic('chev')+'</button></div>'+
      '<div class="dt__bd"><div class="dt__info"><dl class="facts"><div><dt>분류</dt><dd>'+d.c+(d.s?' <span aria-hidden="true">&gt;</span> '+d.s:'')+'</dd></div><div><dt>파일 형식</dt><dd>PDF, HWP, DOCX</dd></div></dl>'+
      '<section class="keys"><h4>주요 항목</h4><ul>'+n.k.map(function(k){return '<li>'+ic('check')+esc(k)+'</li>'}).join('')+'</ul></section>'+
      (ns.length?'<section class="near"><h4>같은 분류의 다른 서식</h4><ul>'+ns.map(function(x){return '<li><a href="?id='+x.id+'" data-pv="'+x.id+'">'+esc(x.t)+'</a></li>'}).join('')+'</ul></section>':'')+'</div>'+
      '<div class="dt__side"><a class="dt__thumb" href="?id='+d.id+'&amp;view=full" data-full aria-label="'+esc(d.t)+' 크게 보기"><img src="../images/docs/'+d.id+'.webp" width="800" height="1132" alt=""></a>'+
      '<div class="dt__dl">'+(WRITE.has(d.id)?'<button class="btn btn--primary" type="button" data-write="'+d.id+'">바로 작성</button>':'')+'<button class="btn btn--primary'+(WRITE.has(d.id)?' btn--sub':'')+'" type="button" data-dl="pdf">PDF 다운로드'+ic('down')+'</button><button class="btn btn--line" type="button" data-dl="hwp" aria-label="HWP 다운로드">HWP'+ic('down')+'</button><button class="btn btn--line" type="button" data-dl="doc" aria-label="DOCX 다운로드">DOCX'+ic('down')+'</button></div>'+
      '<div class="dt__act"><button type="button" data-copy>'+ic('link')+'링크 복사</button><a href="?id='+d.id+'&amp;view=full" data-full>'+ic('zoom')+'크게 보기</a></div></div></div>';
  }
  /* 카드 보기: 누른 카드가 있는 줄 바로 아래 / 목록 보기 · 한 줄 화면: 누른 서식 자리 */
  function columns(){ var g=$('.grid'); return g?getComputedStyle(g).gridTemplateColumns.split(' ').length:1 }
  function clearDetail(){ var p=$('[data-detail]'); if(p) p.remove(); document.querySelectorAll('[data-item]').forEach(function(x){x.classList.remove('is-open','is-swap')}) }
  function place(){
    clearDetail(); var it=$('[data-item="'+st.id+'"]'); if(!it) return;
    var n=columns(), all=[].slice.call(it.parentNode.querySelectorAll('[data-item]')), i=all.indexOf(it), p=document.createElement(n>1||$('.grid')?'li':'div');
    p.className='dt'+(n>1?' dt--row':''); p.dataset.detail=n; p.innerHTML=detail(byId(st.id)); it.classList.add('is-open');
    all[n>1?Math.min(Math.ceil((i+1)/n)*n,all.length)-1:i].after(p);
    if(n>1) p.style.setProperty('--x',it.offsetLeft+it.offsetWidth/2-p.offsetLeft+'px'); else it.classList.add('is-swap');
  }
  /* 크게 보기 */
  function full(){
    var r=$('[data-full-root]'), d=st.full&&byId(st.id); document.body.classList.toggle('is-full',!!d);
    if(!d){ r.innerHTML=''; return }
    r.innerHTML='<div class="fv" role="dialog" aria-modal="true" aria-label="'+esc(d.t)+' 크게 보기"><div class="fv__hd"><button class="fv__out" type="button" data-full-close>'+ic('chev')+'나가기</button><div class="fv__name"><span class="tag">'+d.c+'</span><strong>'+esc(d.t)+'</strong></div>'+
      '<div class="fv__zoom"><button type="button" data-z="-25" aria-label="축소">'+ic('minus')+'</button><span data-zoom aria-live="polite"></span><button type="button" data-z="25" aria-label="확대">'+ic('plus')+'</button></div></div>'+
      '<div class="fv__bd" tabindex="0"><img src="../images/docs/'+d.id+'.webp" width="800" height="1132" alt="'+esc(d.t)+'"></div>'+
      '<div class="fv__ft"><button class="btn btn--primary" type="button" data-dl="pdf">PDF 다운로드'+ic('down')+'</button><button class="btn btn--line" type="button" data-dl="hwp" aria-label="HWP 다운로드">HWP'+ic('down')+'</button><button class="btn btn--line" type="button" data-dl="doc" aria-label="DOCX 다운로드">DOCX'+ic('down')+'</button></div></div>';
    zoom(0); $('.fv__out').focus({preventScroll:true});
  }
  function zoom(n){
    st.zoom=Math.max(50,Math.min(200,st.zoom+n)); var b=$('.fv__bd'); if(!b) return;
    b.style.setProperty('--w',Math.min(800,innerWidth-(innerWidth<768?32:80))*st.zoom/100+'px'); $('[data-zoom]').textContent=st.zoom+'%';
    $('[data-z="-25"]').disabled=st.zoom===50; $('[data-z="25"]').disabled=st.zoom===200;
  }

  /* 나열 순서는 기존 자료실과 같음 */
  function byName(x,y){ return x.t<y.t?-1:x.t>y.t?1:0 }
  function found(){
    var q=norm(st.q), a=DOCS.filter(function(d){return (!q||norm(d.t).indexOf(q)>-1)&&(st.c==='전체'||(d.c===st.c&&(!st.s||d.s===st.s)))});
    /* 근로계약서 분류에서는 바로 작성할 수 있는 서식을 앞에 둠 */
    var up=st.c==='근로·인사'||st.c==='고용·노무'; return a.sort(function(x,y){return (up?WRITE.has(y.id)-WRITE.has(x.id):0)||byName(x,y)});
  }

  /* 분류 아래 배너 — 30일 무료 체험 (PC 폭에서만) */
  function sideBanner(){
    return '<a class="sbn" href="#/" data-noop><span class="sbn__sub">예스폼싸인 전자계약</span><strong class="sbn__title">30일 무료 체험</strong><span class="sbn__desc">자동결제 없이<br>모든 기능 이용</span>'+
      '<svg class="sbn__art" viewBox="0 0 200 124" aria-hidden="true"><g transform="rotate(-7 100 80)"><rect x="50" y="16" width="104" height="146" rx="5" fill="#C9DCFF"/><rect x="45" y="11" width="104" height="146" rx="5" fill="#fff"/><text x="97" y="33" text-anchor="middle" font-size="11" font-weight="700" fill="#1D1F20">전자계약서</text><g fill="#E3E8F0"><rect x="57" y="44" width="80" height="4" rx="2"/><rect x="57" y="54" width="80" height="4" rx="2"/><rect x="57" y="64" width="52" height="4" rx="2"/></g><path d="M59 92c5-9 11-13 11-8s-9 13-6 14 8-9 11-9-1 8 2 8 5-8 8-8 0 7 3 7 7-5 13-6" fill="none" stroke="#1B52ED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="57" y="103" width="80" height="1" fill="#C5CCD6"/></g><image href="../images/side-stamp-fill.png" x="110" y="52" width="50" height="50" transform="rotate(8 135 77)"/></svg>'+
      '<span class="sbn__btn">무료 체험 시작'+ic('chev')+'</span></a>';
  }

  /* 분류에 들어 있는 전체 서식 수 — js/data.js 목록에서 셈 (검색어와 무관) */
  var CNT={}; DOCS.forEach(function(d){ CNT[d.c]=(CNT[d.c]||0)+1 }); CNT['전체']=DOCS.length;
  function cnt(c){ return '<span class="cate__n" aria-label="'+CNT[c]+'종">'+CNT[c]+'</span>' }
  /* 분류 트리 (소분류가 있는 시안 1) — 이폼사인처럼 이름을 누르면 이동하면서 펼쳐지고, 화살표는 펼치기 · 접기만 함 */
  function tree(){
    return '<button class="tree__m" type="button" data-tree aria-expanded="'+treeOpen+'"><span>'+(st.c==='전체'?'전체 분류':st.c+(st.s?' <i aria-hidden="true">&gt;</i> '+st.s:''))+'</span>'+ic('chev')+'</button><div class="tree__box'+(treeOpen?' is-open':'')+'"><p class="cate__label">분류</p><ul class="tree">'+CATES.map(function(c){
      var on=c===st.c, op=!!open[c], sub=SUBS[c];
      return '<li><div class="tree__row'+(on&&!st.s?' is-on':on?' is-up':'')+'">'+(sub?'<button class="tree__tg" type="button" data-tg="'+c+'" aria-expanded="'+op+'" aria-label="'+c+' '+(op?'접기':'펼치기')+'">'+ic('chev')+'</button>':'')+'<button class="tree__name" type="button" data-c="'+c+'"'+(on&&!st.s?' aria-current="true"':'')+'><span>'+c+'</span>'+cnt(c)+'</button></div>'+
        (sub&&op?'<ul class="tree__sub">'+sub.map(function(s){var o=on&&s===st.s;return '<li><button type="button" data-c="'+c+'" data-s="'+s+'"'+(o?' class="is-on" aria-current="true"':'')+'>'+s+'</button></li>'}).join('')+'</ul>':'')+'</li>'}).join('')+'</ul></div>';
  }
  function renderList(){
    var rows=found(), pages=Math.max(1,Math.ceil(rows.length/PER)); st.to=Math.min(st.to,pages); st.from=Math.min(st.from,st.to);
    var cut=rows.slice((st.from-1)*PER,st.to*PER), body, pg='';
    var cates=TREE?tree():'<p class="cate__label">분류</p>'+CATES.map(function(c){return '<button class="cate__item'+(c===st.c?' is-on':'')+'" type="button" data-c="'+c+'"'+(c===st.c?' aria-current="true"':'')+'><span>'+c+'</span>'+cnt(c)+'</button>'}).join('');
    var title=st.q?'‘'+esc(st.q)+'’ 검색 결과':st.s?'<span class="bar__up">'+st.c+' <i aria-hidden="true">&gt;</i></span> '+st.s:st.c+(st.c==='전체'?' 계약서':'');
    if(!rows.length){
      body='<div class="empty"><img src="../images/ic-empty-alert.svg" width="48" height="48" alt=""><p class="empty__title"><em>'+esc(st.q)+'</em> (으)로 검색된 항목이 없습니다.</p>'+
        '<p class="empty__desc">예스폼에서 더 다양한 서식과 계약서 양식을 만나보세요.</p><a class="btn btn--primary" href="https://www.yesform.com/" target="_blank" rel="noopener">예스폼에서 '+esc(st.q)+' 검색하기</a>'+
        '<div class="empty__more"><span>많이 찾는 서식</span>'+MANY.map(function(k){return '<a class="chip" href="https://www.yesform.com/" target="_blank" rel="noopener">'+k+'</a>'}).join('')+'</div></div>';
    }else if(st.view==='grid') body='<ul class="grid">'+cut.map(card).join('')+'</ul>';
    else body='<div class="rows"><div class="rows__hd"><span class="c-name">문서명</span><span class="c-cate">분류</span><span class="c-dl">다운로드</span><span class="c-go"></span></div>'+cut.map(row).join('')+'</div>';
    if(pages>1) pg='<div class="pager">'+(st.to<pages?'<button class="pager__more" type="button" data-more><span class="pc">다음 페이지</span><span class="mo">더보기</span></button>':'')+
      '<div class="pager__num"><button class="prev" type="button" data-p="'+(st.to-1)+'" aria-label="이전"'+(st.to===1?' disabled':'')+'>'+ic('chev')+'</button><input type="text" inputmode="numeric" value="'+st.to+'" aria-label="페이지 번호" data-page><span>/ '+pages+'</span><button type="button" data-p="'+(st.to+1)+'" aria-label="다음"'+(st.to===pages?' disabled':'')+'>'+ic('chev')+'</button></div></div>';
    app.innerHTML='<section class="hero"><div class="inner"><h1 class="hero__title">문서/계약 자료실</h1>'+
      '<p class="hero__desc">전자계약에 필요한 콘텐츠를 무료로 제공합니다.</p>'+
      '<form class="hsearch" role="search" data-search><input type="search" name="q" value="'+esc(st.q)+'" placeholder="계약서 검색" aria-label="계약서 검색" autocomplete="off"><button class="hsearch__go" type="submit" aria-label="검색">'+ic('search')+'</button></form>'+
      '<div class="chips"><span class="chips__label">추천 검색어</span>'+KEYS.map(function(k){return '<button class="chip'+(k===st.q?' is-on':'')+'" type="button" data-k="'+k+'">'+k+'</button>'}).join('')+'</div></div></section>'+
      '<section class="lib inner"><div class="lib__side'+(TREE?' lib__side--tree':'')+'"><nav class="cate'+(TREE?' cate--tree':'')+'" aria-label="계약서 분류">'+cates+'</nav>'+sideBanner()+'</div><div class="lib__main"><div class="bar"><h2 class="bar__title">'+title+'</h2><div class="view" role="group" aria-label="보기 방식"><button type="button" data-v="grid" aria-label="카드로 보기" aria-pressed="'+(st.view==='grid')+'"'+(st.view==='grid'?' class="is-on"':'')+'>'+ic('grid')+'</button><button type="button" data-v="list" aria-label="목록으로 보기" aria-pressed="'+(st.view==='list')+'"'+(st.view==='list'?' class="is-on"':'')+'>'+ic('list')+'</button></div></div>'+
      body+pg+'</div></section>';
    var on=$('.cate__item.is-on'), nav=$('.cate'); if(on&&on.offsetLeft+on.offsetWidth>nav.clientWidth-20) nav.scrollLeft=on.offsetLeft-60;
    if(st.id) place();
    stick();
  }
  /* 왼쪽 분류 + 배너 고정 위치. 화면보다 길면 스크롤한 만큼 함께 움직여 위 · 아래 끝까지 모두 보이게 함 */
  var sideTop=1e4, lastY=scrollY;
  function stick(){
    var s=$('.lib__side'), y=scrollY; if(!s||innerWidth<1024){ lastY=y; return }
    var max=136, min=Math.min(max,innerHeight-s.offsetHeight-24);
    sideTop=Math.max(min,Math.min(max,sideTop-(y-lastY))); lastY=y; s.style.top=sideTop+'px';
  }
  addEventListener('scroll',stick,{passive:true}); addEventListener('resize',stick);
  /* 로그인 후 — 운영 중인 자료실 화면 그대로 (캡처) */
  function renderMember(){
    app.innerHTML='<picture class="live"><source media="(max-width:767px)" srcset="../images/live/resource-m.jpg"><img src="../images/live/resource-pc.jpg" alt="로그인 후 문서/계약 자료실 (운영 중인 화면)"></picture>';
  }

  var NOTE={list:'새로 만드는 화면',detail:'서식을 누르면 그 자리에서 상세 펼침 · 주소 변경',full:'상세에서 미리보기를 누를 때',join:'HWP · DOCX를 비로그인으로 누를 때',login:'기존 로그인 팝업 그대로',write:'새로 만드는 화면 · 서명 요청은 로그인 후 기존 서명 참여자 설정으로 연결',empty:'기존 검색 결과 없음 영역 재사용',member:'기존 자료실 화면 그대로 (수정 없음)'};
  function mark(k){ document.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('is-on',b.dataset.go===k)}); $('[data-note]').textContent=NOTE[k] }
  function here(){ mark(WRITE.on()?'write':st.member?'member':st.full?'full':st.id?'detail':st.q&&!found().length?'empty':'list') }
  function render(){ document.body.classList.toggle('is-member',st.member); st.member?renderMember():renderList(); full(); here() }
  function pick(c,s){ st.c=c; st.s=s||''; open={}; if(SUBS[c]) open[c]=true }
  function reset(c,q){ pick(c); treeOpen=false; st.full=false; st.q=q||''; st.from=st.to=1; st.member=false; st.id=0; setUrl() }
  function toLib(){ var y=$('.lib').getBoundingClientRect().top+scrollY-120; if(scrollY>y) scrollTo(0,y) }

  function toast(msg){ var t=$('[data-toast]'); clearTimeout(timer); t.hidden=true; t.textContent=msg; void t.offsetWidth; t.hidden=false; timer=setTimeout(function(){t.hidden=true},4000) }
  function download(f){ f==='pdf'?toast('시안 안내: 실제 화면에서는 PDF 파일이 바로 저장됩니다.'):openJoin() }

  /* 회원가입 안내 모달 */
  var joinFocus;
  function joinOpen(){ return !$('[data-join]').classList.contains('hidden') }
  function openJoin(){ $('[data-toast]').hidden=true; joinFocus=document.activeElement; $('[data-join]').classList.remove('hidden'); $('[data-join] [data-login-open]').focus({preventScroll:true}); mark('join') }
  function closeJoin(){ if(!joinOpen()) return; $('[data-join]').classList.add('hidden'); if(joinFocus&&joinFocus.isConnected) joinFocus.focus({preventScroll:true}); here() }

  /* 주소: 상세는 ?id=등록번호, 목록은 기본 주소. 분류 · 검색어는 history.state에 보관해 뒤로 가기에서 되살림 */
  function snap(){ return {c:st.c,s:st.s,q:st.q,from:st.from,to:st.to} }
  function setUrl(){
    var q=st.id?'?id='+st.id+(st.full?'&view=full':''):'', d=st.id&&byId(st.id);
    try{ history[location.search===q?'replaceState':'pushState'](snap(),'',q||location.pathname) }catch(e){}
    document.title=(d?d.t+' · ':'')+'문서/계약 자료실 · 예스폼싸인';
  }
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function headH(){ var c=$('.cate'), s=getComputedStyle(document.documentElement); return parseInt(s.getPropertyValue('--proto'))+parseInt(s.getPropertyValue('--hd'))+(innerWidth<1024?c.offsetHeight:0)+16 }
  /* 카드 보기는 누른 카드가 함께 보이도록 필요한 만큼만, 나머지는 상세가 화면 위에 오도록 이동 */
  function showDetail(smooth){
    var p=$('[data-detail]'); if(!p) return; var r=p.getBoundingClientRect(), top=r.top-headH(), dy=p.dataset.detail>1&&top>0?Math.max(0,Math.min(top,r.bottom+24-innerHeight)):top;
    $('.dt__title').focus({preventScroll:true}); if(dy) scrollTo({top:scrollY+dy,behavior:smooth&&!calm?'smooth':'auto'}); here();
  }
  function openDetail(id){
    var d=byId(id); if(!d) return; if(st.id===d.id&&!st.full&&$('[data-detail]')) return closeDetail();
    var was=$('[data-item="'+d.id+'"]'), y0=was&&was.offsetParent?was.getBoundingClientRect().top:null, i=found().indexOf(d), re=false;
    if(i<0){ pick(d.c,d.s); st.q=''; i=found().indexOf(d); re=true }
    var pg=Math.floor(i/PER)+1; if(re||pg<st.from||pg>st.to){ st.from=st.to=pg; re=true }
    st.id=d.id; st.full=false; setUrl(); re?render():place();
    var it=$('[data-item="'+d.id+'"]'); if(!re&&y0!==null){ var t=it.classList.contains('is-swap')?$('[data-detail]'):it; scrollBy(0,t.getBoundingClientRect().top-y0) }
    showDetail(true);
  }
  /* 접으면 눌렀던 서식 자리로 돌아감 */
  function hideDetail(id){
    clearDetail(); var it=$('[data-item="'+id+'"]');
    if(it){ var r=it.getBoundingClientRect(), h=headH(); if(r.top<h||r.bottom>innerHeight) scrollTo(0,scrollY+r.top-h); $('[data-pv]',it).focus({preventScroll:true}) } else toLib(); here();
  }
  function closeDetail(){ var id=st.id; if(!id) return; st.id=0; st.full=false; setUrl(); hideDetail(id) }
  function openFull(){ st.full=true; st.zoom=100; setUrl(); full(); here() }
  function closeFull(){ if(!st.full) return; st.full=false; setUrl(); full(); here(); var t=$('.dt__thumb'); if(t) t.focus({preventScroll:true}) }
  function copyLink(){
    var ok=function(){toast('링크를 복사했습니다.')}, old=function(){ var i=document.createElement('textarea'); i.value=location.href; i.style.cssText='position:fixed;opacity:0'; document.body.appendChild(i); i.select(); var r=document.execCommand('copy'); i.remove(); r?ok():toast('링크를 복사하지 못했습니다. 주소창의 주소를 복사해 주세요.') };
    navigator.clipboard?navigator.clipboard.writeText(location.href).then(ok,old):old();
  }
  function fromUrl(e){
    closeJoin(); closeLogin(); if(WRITE.pop()) return;
    var u=new URLSearchParams(location.search), id=+u.get('id')||0, s=e.state, old=st.id, wasFull=st.full; if(id&&!byId(id)) id=0;
    closeJoin(); closeLogin(); st.member=false; if(s&&s.c){ pick(s.c,s.s); st.q=s.q; st.from=s.from; st.to=s.to }
    st.id=id; st.full=!!id&&u.get('view')==='full'; if(id&&id===old&&(wasFull||st.full)){ full(); return here() }
    document.title=(id?byId(id).t+' · ':'')+'문서/계약 자료실 · 예스폼싸인'; render(); id?showDetail(false):old?hideDetail(old):scrollTo(0,0);
  }
  function openLogin(){ closeJoin(); lastFocus=document.activeElement; $('[data-login]').hidden=false; $('#pId').focus(); mark('login') }
  function closeLogin(){ if($('[data-login]').hidden) return; $('[data-login]').hidden=true; if(lastFocus&&lastFocus.isConnected) lastFocus.focus({preventScroll:true}); here() }
  /* 시안에서는 입력값과 상관없이 로그인 처리 → 기존 자료실 화면으로 */
  function login(){ closeLogin(); if(WRITE.next()) return; st.id=0; st.full=false; setUrl(); st.member=true; render(); scrollTo(0,0) }

  document.addEventListener('click',function(e){
    if(treeOpen&&!e.target.closest('.cate--tree')){ treeOpen=false; $('.tree__box').classList.remove('is-open'); $('.tree__m').setAttribute('aria-expanded','false') }
    var t=e.target.closest('a,button,[data-login],.live-preview .modal--dg'); if(!t) return; var D=t.dataset;
    if(D.pv&&(e.metaKey||e.ctrlKey||e.shiftKey)) return;
    if('noop' in D){ e.preventDefault(); return }
    if(D.go){
      closeJoin(); closeLogin(); $('[data-toast]').hidden=true;
      if(D.go==='write') return WRITE.on()||WRITE.open(874,true);
      if(WRITE.on()) return toast('작성 화면에서 나간 뒤 이용해 주세요.');
      if(D.go==='member'){ st.id=0; st.full=false; setUrl(); st.member=true; render(); return scrollTo(0,0) }
      var demo=D.go==='detail'||D.go==='full'; D.go==='empty'?reset('전체','내용증명서'):reset(demo?byId(576).c:'전체'); render(); scrollTo(0,0);
      if(demo) openDetail(576);
      if(D.go==='full') openFull();
      if(D.go==='join') openJoin();
      if(D.go==='login') openLogin();
      return;
    }
    if('home' in D){ e.preventDefault(); reset('전체'); render(); return scrollTo(0,0) }
    if('tree' in D){ treeOpen=!treeOpen; $('.tree__box').classList.toggle('is-open',treeOpen); return t.setAttribute('aria-expanded',treeOpen) }
    if(D.tg){ open[D.tg]?delete open[D.tg]:open[D.tg]=true; var ty=scrollY; render(); scrollTo(0,ty); var tb=$('[data-tg="'+D.tg+'"]'); return tb.focus({preventScroll:true}) }
    if(D.c){
      var shut=TREE&&!D.s&&st.c===D.c&&!st.s&&open[D.c]; pick(D.c,D.s); if(shut) open={}; if(D.s||!SUBS[D.c]) treeOpen=false;
      st.from=st.to=1; st.id=0; setUrl(); render(); toLib(); var fc=$('[data-c="'+D.c+'"]'+(D.s?'[data-s="'+D.s+'"]':'')); if(fc&&fc.offsetParent) fc.focus({preventScroll:true}); return;
    }
    if(D.k){ reset('전체',D.k); return render() }
    if(D.v){ st.view=D.v; return render() }
    if('more' in D){ st.to++; var y=scrollY; setUrl(); render(); return scrollTo(0,y) }
    if(D.p){ st.from=st.to=+D.p; setUrl(); render(); return toLib() }
    if(D.pv){ e.preventDefault(); return openDetail(D.pv) }
    if('full' in D){ if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault(); return openFull() }
    if('fullClose' in D) return closeFull();
    if(D.z) return zoom(+D.z);
    if('copy' in D) return copyLink();
    if('detailClose' in D) return closeDetail();
    if(D.dl) return download(D.dl);
    if('joinClose' in D||e.target.matches('[data-join]')) return closeJoin();
    if('loginOpen' in D) return openLogin();
    if('loginClose' in D) return closeLogin();
    if('sns' in D) return login();
  });
  document.addEventListener('submit',function(e){
    e.preventDefault();
    if(e.target.matches('[data-search]')){ var q=e.target.q.value.trim(); if(q.length<2) return alert('검색어가 너무 짧거나 입력하지 않으셨습니다.'); reset('전체',q); return render() }
    if(e.target.matches('[data-login-form]')) login();
  });
  document.addEventListener('change',function(e){ if(e.target.matches('[data-page]')){ var n=parseInt(e.target.value,10), max=Math.ceil(found().length/PER); if(n>=1&&n<=max) st.from=st.to=n; setUrl(); render(); toLib() } });
  document.addEventListener('keydown',function(e){
    var m=joinOpen()?$('[data-join]'):!$('[data-login]').hidden?$('[data-login]'):$('.fv'); if(!m) return;
    if(e.key==='Escape'){ if(joinOpen()) return closeJoin(); return m.matches('.fv')?closeFull():closeLogin() }
    if(e.key==='Tab'){ var f=[].filter.call(m.querySelectorAll('a,button,input'),function(x){return x.offsetParent}), a=document.activeElement; if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus()} else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()} }
  });
  var rz=columns(); addEventListener('resize',function(){ if(st.full) zoom(0); var n=columns(); if(st.id&&!st.member){ if(n!==rz) place(); else if(n>1){ var it=$('.card.is-open'), p=$('[data-detail]'); if(it&&p) p.style.setProperty('--x',it.offsetLeft+it.offsetWidth/2-p.offsetLeft+'px') } } rz=n });
  /* 시안 1 · 2 전환 — 아카이브 안에서는 바깥 주소도 함께 바꿔 코멘트가 보고 있는 시안에 달리게 함 */
  $('.plan').addEventListener('click',function(e){
    var a=e.target.closest('a'); if(!a||self===top) return;
    try{ var u=new URL(parent.location.href); if(!/\/project(\.html)?$/.test(u.pathname)) return; u.searchParams.set('h',new URL(a.href).pathname.slice(1)); e.preventDefault(); parent.location.href=u.href }catch(err){}
  });
  /* 상세 주소로 바로 들어온 경우: 그 서식이 있는 분류 · 페이지를 함께 펼침 */
  history.scrollRestoration='manual'; window.addEventListener('popstate',fromUrl);
  var first=byId(new URLSearchParams(location.search).get('id'));
  if(first){ st.id=first.id; pick(first.c); st.full=new URLSearchParams(location.search).get('view')==='full'; st.from=st.to=Math.floor(found().indexOf(first)/PER)+1 }
  window.LIB={ic:ic,toast:toast,openLogin:openLogin,mark:mark,here:here,title:function(){var d=st.id&&byId(st.id);document.title=(d?d.t+' · ':'')+'문서/계약 자료실 · 예스폼싸인'},modal:function(){return joinOpen()||!$('[data-login]').hidden}};
  setUrl(); render(); WRITE.start(); if(first){ showDetail(false); if(st.full) $('.fv__out').focus({preventScroll:true}) } rz=columns();
})();
