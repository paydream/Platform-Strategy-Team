/* 문서/계약 자료실 개방형 시안 v3 — 새 화면은 비로그인 목록 1개, 나머지는 운영 중인 것 재사용
   기존 코드: https://static.yesformsign.com/_js/my-resource.js
     · 미리보기 openResourceSamplePreviewModal() · 로그인 loginPopup('keep') · 페이지 loadNextPage()
   다운로드는 안내 메시지로만 표시 (실제 파일 연결 없음) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, app=$('#app');
  var PER=20, KEYS=['근로계약서','임대차계약서','용역계약서','프리랜서','비밀유지','동업계약서'];
  var MANY=['견적서','이력서','탄원서','재직','내용증명'];
  var FMT={pdf:'PDF',hwp:'HWP',doc:'DOCX'};
  var st={c:'인기',q:'',view:'grid',from:1,to:1,member:false}, timer=0, lastFocus;

  var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
  var norm=function(s){return s.replace(/\s/g,'').toLowerCase()};
  var ic=function(n,c){return '<svg class="ic'+(c?' '+c:'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
  var byId=function(id){return DOCS.find(function(d){return d.id===+id})};
  var isNew=function(d){return NEWEST.indexOf(d.id)>-1};
  /* 검색어 강조 — 기존 highlightKeyword() */
  function hl(t){ if(!st.q) return esc(t); var i=t.toLowerCase().indexOf(st.q.toLowerCase()); return i<0?esc(t):esc(t.slice(0,i))+'<em class="kw">'+esc(t.slice(i,i+st.q.length))+'</em>'+esc(t.slice(i+st.q.length)) }

  function dlBtns(d){
    return ['pdf','hwp','doc'].map(function(f){
      var L=FMT[f], lock=f!=='pdf';
      return '<button class="btn '+(lock?'btn--line':'btn--soft')+'" type="button" data-dl="'+f+'" aria-label="'+esc(d.t)+' '+L+' 다운로드'+(lock?' (로그인 필요)':'')+'">'+L+(lock?ic('lock','ic--lock'):ic('down'))+'</button>'}).join('');
  }
  function card(d){
    return '<li class="card"><button class="card__thumb" type="button" data-pv="'+d.id+'" aria-label="'+esc(d.t)+' 미리보기"><img src="images/docs/'+d.id+'.jpg" width="400" height="566" loading="lazy" alt="">'+(isNew(d)?'<span class="new">NEW</span>':'')+'</button>'+
      '<div class="card__body"><p class="card__cate">'+d.c+'</p><h3 class="card__title"><button type="button" data-pv="'+d.id+'">'+hl(d.t)+'</button></h3></div><div class="dl">'+dlBtns(d)+'</div></li>';
  }
  function row(d){
    return '<div class="row"><p class="c-name"><button type="button" data-pv="'+d.id+'">'+hl(d.t)+'</button>'+(isNew(d)?'<span class="new">NEW</span>':'')+'</p><span class="c-cate">'+d.c+'</span><div class="c-dl"><div class="dl">'+dlBtns(d)+'</div></div></div>';
  }

  /* 분류 · 나열 순서는 기존 자료실과 같음 */
  function found(){
    var q=norm(st.q), a=DOCS.filter(function(d){return (!q||norm(d.t).indexOf(q)>-1)&&(st.c==='전체'||(st.c==='인기'?POPULAR.indexOf(d.id)>-1:d.c===st.c))});
    return a.sort(st.c==='인기'?function(x,y){return POPULAR.indexOf(x.id)-POPULAR.indexOf(y.id)}:function(x,y){return x.t<y.t?-1:x.t>y.t?1:0});
  }

  /* 분류 아래 배너 — 30일 무료 체험 (PC 폭에서만) */
  function sideBanner(){
    return '<a class="sbn" href="#/" data-noop><span class="sbn__sub">예스폼싸인 전자계약</span><strong class="sbn__title">30일 무료 체험</strong><span class="sbn__desc">자동결제 없이<br>모든 기능 이용</span>'+
      '<svg class="sbn__art" viewBox="0 0 200 124" aria-hidden="true"><g transform="rotate(-7 100 80)"><rect x="50" y="16" width="104" height="146" rx="5" fill="#C9DCFF"/><rect x="45" y="11" width="104" height="146" rx="5" fill="#fff"/><text x="97" y="33" text-anchor="middle" font-size="11" font-weight="700" fill="#1D1F20">전자계약서</text><g fill="#E3E8F0"><rect x="57" y="44" width="80" height="4" rx="2"/><rect x="57" y="54" width="80" height="4" rx="2"/><rect x="57" y="64" width="52" height="4" rx="2"/></g><path d="M59 92c5-9 11-13 11-8s-9 13-6 14 8-9 11-9-1 8 2 8 5-8 8-8 0 7 3 7 7-5 13-6" fill="none" stroke="#1B52ED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="57" y="103" width="80" height="1" fill="#C5CCD6"/></g><image href="images/side-stamp.png" x="112" y="54" width="46" height="46" transform="rotate(8 135 77)"/></svg>'+
      '<span class="sbn__btn">무료 체험 시작'+ic('chev')+'</span></a>';
  }

  function renderList(){
    var rows=found(), pages=Math.max(1,Math.ceil(rows.length/PER)); st.to=Math.min(st.to,pages); st.from=Math.min(st.from,st.to);
    var cut=rows.slice((st.from-1)*PER,st.to*PER), body, pg='';
    var cates=CATES.map(function(c){return '<button class="cate__item'+(c===st.c?' is-on':'')+'" type="button" data-c="'+c+'"'+(c===st.c?' aria-current="true"':'')+'>'+c+'</button>'}).join('');
    var title=st.q?'‘'+esc(st.q)+'’ 검색 결과':st.c+(st.c==='전체'||st.c==='인기'?' 계약서':'');
    if(!rows.length){
      body='<div class="empty"><img src="images/ic-empty-alert.svg" width="48" height="48" alt=""><p class="empty__title"><em>'+esc(st.q)+'</em> (으)로 검색된 항목이 없습니다.</p>'+
        '<p class="empty__desc">예스폼에서 더 다양한 서식과 계약서 양식을 만나보세요.</p><a class="btn btn--primary" href="https://www.yesform.com/" target="_blank" rel="noopener">예스폼에서 '+esc(st.q)+' 검색하기</a>'+
        '<div class="empty__more"><span>많이 찾는 서식</span>'+MANY.map(function(k){return '<a class="chip" href="https://www.yesform.com/" target="_blank" rel="noopener">'+k+'</a>'}).join('')+'</div></div>';
    }else if(st.view==='grid') body='<ul class="grid">'+cut.map(card).join('')+'</ul>';
    else body='<div class="rows"><div class="rows__hd"><span class="c-name">문서명</span><span class="c-cate">분류</span><span class="c-dl">다운로드</span></div>'+cut.map(row).join('')+'</div>';
    if(pages>1) pg='<div class="pager">'+(st.to<pages?'<button class="pager__more" type="button" data-more><span class="pc">다음 페이지</span><span class="mo">더보기</span></button>':'')+
      '<div class="pager__num"><button class="prev" type="button" data-p="'+(st.to-1)+'" aria-label="이전"'+(st.to===1?' disabled':'')+'>'+ic('chev')+'</button><input type="text" inputmode="numeric" value="'+st.to+'" aria-label="페이지 번호" data-page><span>/ '+pages+'</span><button type="button" data-p="'+(st.to+1)+'" aria-label="다음"'+(st.to===pages?' disabled':'')+'>'+ic('chev')+'</button></div></div>';
    app.innerHTML='<section class="hero"><div class="inner"><h1 class="hero__title">문서/계약 자료실</h1>'+
      '<p class="hero__desc">전자계약에 필요한 콘텐츠를 무료로 제공합니다.</p>'+
      '<form class="hsearch" role="search" data-search><input type="search" name="q" value="'+esc(st.q)+'" placeholder="계약서 검색" aria-label="계약서 검색" autocomplete="off"><button class="hsearch__go" type="submit" aria-label="검색">'+ic('search')+'</button></form>'+
      '<div class="chips"><span class="chips__label">추천 검색어</span>'+KEYS.map(function(k){return '<button class="chip'+(k===st.q?' is-on':'')+'" type="button" data-k="'+k+'">'+k+'</button>'}).join('')+'</div></div></section>'+
      '<section class="lib inner"><div class="lib__side"><nav class="cate" aria-label="계약서 분류"><p class="cate__label">분류</p>'+cates+'</nav>'+sideBanner()+'</div><div class="lib__main">'+
      '<div class="bar"><h2 class="bar__title">'+title+'</h2><div class="view" role="group" aria-label="보기 방식"><button type="button" data-v="grid" aria-label="카드로 보기" aria-pressed="'+(st.view==='grid')+'"'+(st.view==='grid'?' class="is-on"':'')+'>'+ic('grid')+'</button><button type="button" data-v="list" aria-label="목록으로 보기" aria-pressed="'+(st.view==='list')+'"'+(st.view==='list'?' class="is-on"':'')+'>'+ic('list')+'</button></div></div>'+
      body+pg+'</div></section>';
    var on=$('.cate__item.is-on'), nav=$('.cate'); if(on&&on.offsetLeft+on.offsetWidth>nav.clientWidth-20) nav.scrollLeft=on.offsetLeft-60;
  }
  /* 상단 메뉴의 다른 탭 — 운영 화면 스크린샷 (images/tab) */
  var TABS={guide:'서비스가이드',signature:'전자서명 만들기',payment:'이용요금',support:'고객센터'};
  function renderTab(){
    var pc={guide:[7162,7161],signature:[1975],payment:[4385],support:[2302]}[st.tab], m={guide:[6766,6766],signature:[1397],payment:[4468],support:[3142]}[st.tab];
    app.innerHTML='<div class="live">'+pc.map(function(h,i){ var n=pc.length>1?'-'+(i+1):''; return '<picture><source media="(max-width:767px)" srcset="images/tab/'+st.tab+'-m'+n+'.jpg" width="390" height="'+m[i]+'"><img src="images/tab/'+st.tab+'-pc'+n+'.jpg" width="1440" height="'+h+'" alt="'+(i?'':TABS[st.tab]+' (운영 중인 화면)')+'"></picture>' }).join('')+'</div>';
  }
  function setHash(k){ if(location.hash.slice(1)!==k) history.pushState(null,'',k?'#'+k:location.pathname+location.search) }
  function openTab(k){ closePreview(); closeLogin(); $('[data-mnav]').hidden=true; $('[data-toast]').hidden=true; st.member=false; st.tab=k; setHash(k); render(); scrollTo(0,0) }
  function fromHash(){ var k=location.hash.slice(1); if(TABS[k]){ if(st.tab!==k) openTab(k) } else if(st.tab){ reset('인기'); render(); scrollTo(0,0) } }

  /* 로그인 후 — 운영 중인 자료실 화면 그대로 (캡처) */
  function renderMember(){
    app.innerHTML='<picture class="live"><source media="(max-width:767px)" srcset="images/live/resource-m.jpg"><img src="images/live/resource-pc.jpg" alt="로그인 후 문서/계약 자료실 (운영 중인 화면)"></picture>';
  }

  var NOTE={list:'새로 만드는 화면',preview:'기존 미리보기 모달 + 하단 다운로드 버튼',login:'기존 로그인 팝업 그대로',empty:'기존 검색 결과 없음 영역 재사용',member:'기존 자료실 화면 그대로 (수정 없음)',tab:'현재 운영 중인 화면 (비교용)'};
  function mark(k){ document.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('is-on',b.dataset.go===k)}); $('[data-note]').textContent=NOTE[k] }
  function here(){ mark(st.tab?'tab':st.member?'member':st.q&&!found().length?'empty':'list') }
  function render(){ document.body.classList.toggle('is-member',st.member); document.body.classList.toggle('is-tab',!!st.tab); document.querySelectorAll('.hd__lnb a').forEach(function(a){ var on=(a.dataset.tab||'')===(st.tab||''); a.classList.toggle('is-on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current') }); st.tab?renderTab():st.member?renderMember():renderList(); here() }
  function reset(c,q){ st.c=c; st.q=q||''; st.from=st.to=1; st.member=false; st.tab=''; setHash('') }
  function toLib(){ var y=$('.lib').getBoundingClientRect().top+scrollY-120; if(scrollY>y) scrollTo(0,y) }

  function toast(msg){ var t=$('[data-toast]'); clearTimeout(timer); t.hidden=true; t.textContent=msg; void t.offsetWidth; t.hidden=false; timer=setTimeout(function(){t.hidden=true},4000) }
  function download(f){ f==='pdf'?toast('시안 안내: 실제 화면에서는 PDF 파일이 바로 저장됩니다.'):openLogin() }

  /* 기존 미리보기 모달. 하단 버튼 줄에 다운로드 3개만 추가 */
  function openPreview(d){
    lastFocus=document.activeElement; var m=$('#resourceSamplePreviewPopup');
    $('.resource-sample-preview__topbar',m).textContent=d.t;
    $('.resource-sample-preview__img-outer',m).innerHTML='<img src="images/docs/'+d.id+'.jpg" width="1191" height="1684" alt="'+esc(d.t)+'">';
    m.classList.remove('hidden'); $('.modal-txtbox',m).scrollTop=0; document.body.style.overflow='hidden'; $('.close',m).focus({preventScroll:true}); mark('preview');
  }
  function closePreview(){ var m=$('#resourceSamplePreviewPopup'); if(m.classList.contains('hidden')) return; m.classList.add('hidden'); document.body.style.overflow=''; if(lastFocus&&lastFocus.isConnected) lastFocus.focus({preventScroll:true}); here() }
  function openLogin(){ closePreview(); $('[data-mnav]').hidden=true; lastFocus=document.activeElement; $('[data-login]').hidden=false; $('#pId').focus(); mark('login') }
  function closeLogin(){ if($('[data-login]').hidden) return; $('[data-login]').hidden=true; if(lastFocus&&lastFocus.isConnected) lastFocus.focus({preventScroll:true}); here() }
  /* 시안에서는 입력값과 상관없이 로그인 처리 → 기존 자료실 화면으로 */
  function login(){ closeLogin(); st.tab=''; setHash(''); st.member=true; render(); scrollTo(0,0) }

  document.addEventListener('click',function(e){
    var t=e.target.closest('a,button,[data-login],.live-preview .modal--dg,.mnav__panel,[data-mnav]'); if(!t) return; var D=t.dataset;
    if('noop' in D){ e.preventDefault(); return }
    if(D.go){
      closePreview(); closeLogin(); $('[data-toast]').hidden=true;
      if(D.go==='member'){ st.tab=''; setHash(''); st.member=true; render(); return scrollTo(0,0) }
      D.go==='empty'?reset('전체','내용증명서'):reset('인기'); render(); scrollTo(0,0);
      if(D.go==='preview') openPreview(byId(POPULAR[0]));
      if(D.go==='login') openLogin();
      return;
    }
    if(D.tab){ e.preventDefault(); return openTab(D.tab) }
    if('menu' in D){ $('[data-mnav]').hidden=false; return }
    if('menuClose' in D||t.matches('[data-mnav]')){ $('[data-mnav]').hidden=true; return }
    if('home' in D){ e.preventDefault(); $('[data-mnav]').hidden=true; reset('인기'); render(); return scrollTo(0,0) }
    if(D.c){ st.c=D.c; st.from=st.to=1; render(); return toLib() }
    if(D.k){ reset('전체',D.k); return render() }
    if(D.v){ st.view=D.v; return render() }
    if('more' in D){ st.to++; var y=scrollY; render(); return scrollTo(0,y) }
    if(D.p){ st.from=st.to=+D.p; render(); return toLib() }
    if(D.pv) return openPreview(byId(D.pv));
    if(D.dl) return download(D.dl);
    if('close' in D) return closePreview();
    if('loginOpen' in D) return openLogin();
    if('loginClose' in D) return closeLogin();
    if('sns' in D) return login();
  });
  document.addEventListener('submit',function(e){
    e.preventDefault();
    if(e.target.matches('[data-search]')){ var q=e.target.q.value.trim(); if(q.length<2) return alert('검색어가 너무 짧거나 입력하지 않으셨습니다.'); reset('전체',q); return render() }
    if(e.target.matches('[data-login-form]')) login();
  });
  document.addEventListener('change',function(e){ if(e.target.matches('[data-page]')){ var n=parseInt(e.target.value,10), max=Math.ceil(found().length/PER); if(n>=1&&n<=max) st.from=st.to=n; render(); toLib() } });
  document.addEventListener('keydown',function(e){
    var m=!$('[data-login]').hidden?$('[data-login]'):$('#resourceSamplePreviewPopup'); if(m.hidden||m.classList.contains('hidden')) return;
    if(e.key==='Escape'){ closeLogin(); return closePreview() }
    if(e.key==='Tab'){ var f=[].filter.call(m.querySelectorAll('a,button,input'),function(x){return x.offsetParent}), a=document.activeElement; if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus()} else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()} }
  });
  window.addEventListener('popstate',fromHash);
  if(TABS[location.hash.slice(1)]) st.tab=location.hash.slice(1);
  render(); if(location.hash==='#login') openLogin();
})();
