/* 문서/계약 자료실 개방형 시안 — 목록 · 상세 · 로그인 팝업 동작
   다운로드는 안내 메시지로만 표시 (실제 파일 연결 없음) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, app=$('#app');
  var PER=20, KEYS=['근로계약서','임대차계약서','용역계약서','프리랜서','비밀유지','동업계약서'];
  var FMT={pdf:{n:'PDF',i:'icon-pdf'},hwp:{n:'한글',i:'icon-hwp'},doc:{n:'독스',i:'icon-gdocs'}};
  var st={auth:false,c:'전체',q:'',sort:'pop',view:'grid',page:1}, pending=null, timer=0, listY=0;
  try{ st.auth=localStorage.getItem('sign-proto-auth')==='1' }catch(e){}

  var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
  var norm=function(s){return s.replace(/\s/g,'').toLowerCase()};
  var ic=function(n,c){return '<svg class="ic'+(c?' '+c:'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};
  var byId=function(id){return DOCS.find(function(d){return d.id===+id})};
  var isNew=function(d){return NEWEST.indexOf(d.id)>-1};

  /* 조사 (으)로 — 받침에 따라 */
  function ro(w){var c=w.charCodeAt(w.length-1)-0xAC00; if(c<0||c>11171) return '(으)로'; var j=c%28; return (j===0||j===8)?'로':'으로'}

  function dlBtns(d,big){
    var h='';
    ['pdf','hwp','doc'].forEach(function(f){
      var lock=!st.auth&&f!=='pdf', L=FMT[f].n;
      var label=esc(d.t)+' '+L+' 다운로드'+(lock?' (로그인 필요)':'');
      if(big){
        h+= f==='pdf'
          ? '<button class="btn btn--primary" type="button" data-dl="pdf" data-id="'+d.id+'">'+ic('down')+'PDF 다운로드</button>'
          : '<button class="btn btn--line" type="button" data-dl="'+f+'" data-id="'+d.id+'" aria-label="'+label+'"><img class="fmt" src="images/'+FMT[f].i+'.svg" alt="">'+L+(lock?ic('lock','ic--lock'):'')+'</button>';
      }else{
        h+='<button class="btn '+(f==='pdf'?'btn--soft':'btn--line')+'" type="button" data-dl="'+f+'" data-id="'+d.id+'" aria-label="'+label+'">'+L+(f==='pdf'?ic('down'):lock?ic('lock','ic--lock'):'')+'</button>';
      }
    });
    return h;
  }
  function card(d,btns){
    return '<li class="card"><a class="card__thumb" href="#/doc/'+d.id+'" aria-label="'+esc(d.t)+' 미리보기"><img src="images/docs/'+d.id+'.jpg" width="400" height="566" loading="lazy" alt="">'+(isNew(d)?'<span class="new">NEW</span>':'')+'</a>'+
      '<div class="card__body"><p class="card__cate">'+d.c+'</p><h3 class="card__title"><a href="#/doc/'+d.id+'">'+esc(d.t)+'</a></h3></div>'+
      (btns?'<div class="dl">'+dlBtns(d)+'</div>':'')+'</li>';
  }

  function matched(){
    var q=norm(st.q);
    return DOCS.filter(function(d){return !q||norm(d.t).indexOf(q)>-1});
  }
  function sorted(a){
    a=a.slice();
    if(st.sort==='abc') return a.sort(function(x,y){return x.t.localeCompare(y.t,'ko')});
    a.sort(function(x,y){return y.id-x.id});
    if(st.sort==='pop') a.sort(function(x,y){
      var i=POPULAR.indexOf(x.id), j=POPULAR.indexOf(y.id); return (i<0?99:i)-(j<0?99:j)});
    return a;
  }

  function renderList(){
    var m=matched(), rows=sorted(st.c==='전체'?m:m.filter(function(d){return d.c===st.c}));
    var pages=Math.max(1,Math.ceil(rows.length/PER)); st.page=Math.min(st.page,pages);
    var cut=rows.slice((st.page-1)*PER,st.page*PER);
    var cates=['전체'].concat(CATES).map(function(c){
      var n=c==='전체'?m.length:m.filter(function(d){return d.c===c}).length;
      return '<button class="cate__item'+(c===st.c?' is-on':'')+'" type="button" data-c="'+c+'"'+(c===st.c?' aria-current="true"':'')+'>'+c+'<span>'+n+'</span></button>'}).join('');
    var title=st.q?'‘'+esc(st.q)+'’ 검색 결과 <em>'+rows.length+'</em>개':(st.c==='전체'?'전체 계약서':st.c)+' <em>'+rows.length+'</em>개';
    var body;
    if(!rows.length){
      body='<div class="empty"><img src="images/ic-empty-alert.svg" width="48" height="48" alt=""><p class="empty__title"><em>'+esc(st.q)+'</em>'+ro(st.q)+' 검색된 항목이 없습니다.</p>'+
        '<p class="empty__desc">예스폼에서 더 다양한 서식과 계약서 양식을 만나보세요.</p><a class="btn btn--primary" href="https://www.yesform.com/" target="_blank" rel="noopener">예스폼에서 '+esc(st.q)+' 검색</a></div>';
    }else if(st.view==='grid'){
      body='<ul class="grid">'+cut.map(function(d){return card(d,true)}).join('')+'</ul>';
    }else{
      body='<div class="rows"><div class="rows__hd"><span class="c-name">문서명</span><span class="c-cate">분류</span><span class="c-dl">다운로드</span></div>'+cut.map(function(d){
        return '<div class="row"><p class="c-name"><a href="#/doc/'+d.id+'">'+esc(d.t)+'</a>'+(isNew(d)?'<span class="new">NEW</span>':'')+'</p><span class="c-cate">'+d.c+'</span><div class="c-dl"><div class="dl">'+dlBtns(d)+'</div></div></div>'}).join('')+'</div>';
    }
    var pg='';
    if(rows.length&&pages>1){
      var s=Math.max(1,Math.min(st.page-2,pages-4)), e=Math.min(pages,s+4);
      pg='<nav class="pager" aria-label="페이지"><button class="prev" type="button" data-p="'+(st.page-1)+'" aria-label="이전 페이지"'+(st.page===1?' disabled':'')+'>'+ic('chev')+'</button>';
      for(var i=s;i<=e;i++) pg+='<button type="button" data-p="'+i+'"'+(i===st.page?' class="is-on" aria-current="page"':'')+'>'+i+'</button>';
      pg+='<button type="button" data-p="'+(st.page+1)+'" aria-label="다음 페이지"'+(st.page===pages?' disabled':'')+'>'+ic('chev')+'</button></nav>';
    }
    app.innerHTML='<section class="hero"><div class="inner"><h1 class="hero__title">무료 계약서 양식 '+DOCS.length+'종</h1>'+
      '<p class="hero__desc">'+(st.auth?'PDF·한글·독스 파일을 모두 무료로 받을 수 있습니다.':'PDF는 로그인 없이, 한글·독스 파일은 로그인 후 받을 수 있습니다.')+'</p>'+
      '<form class="hsearch" role="search" data-search><input type="search" name="q" value="'+esc(st.q)+'" placeholder="계약서 이름 검색" aria-label="계약서 이름 검색" autocomplete="off">'+
      (st.q?'<button class="hsearch__x" type="button" data-clear aria-label="검색어 지우기">'+ic('close')+'</button>':'')+
      '<button class="hsearch__go" type="submit" aria-label="검색">'+ic('search')+'</button></form>'+
      '<div class="chips"><span class="chips__label">추천 검색어</span>'+KEYS.map(function(k){return '<button class="chip'+(k===st.q?' is-on':'')+'" type="button" data-k="'+k+'">'+k+'</button>'}).join('')+'</div></div></section>'+
      '<section class="lib inner"><nav class="cate" aria-label="계약서 분류"><p class="cate__label">분류</p>'+cates+'</nav><div class="lib__main">'+
      '<div class="bar"><h2 class="bar__title">'+title+'</h2><div class="bar__tools"><div class="select"><select aria-label="정렬" data-sort><option value="pop">인기순</option><option value="new">최신순</option><option value="abc">가나다순</option></select></div>'+
      '<div class="view" role="group" aria-label="보기 방식"><button type="button" data-v="grid" aria-label="카드로 보기" aria-pressed="'+(st.view==='grid')+'"'+(st.view==='grid'?' class="is-on"':'')+'>'+ic('grid')+'</button><button type="button" data-v="list" aria-label="목록으로 보기" aria-pressed="'+(st.view==='list')+'"'+(st.view==='list'?' class="is-on"':'')+'>'+ic('list')+'</button></div></div></div>'+
      body+pg+'</div></section>';
    $('[data-sort]').value=st.sort;
    var on=$('.cate__item.is-on'), nav=$('.cate'); if(on&&nav.scrollWidth>nav.clientWidth) nav.scrollLeft=on.offsetLeft-60;
    document.title='무료 계약서 양식 '+DOCS.length+'종 · 예스폼싸인';
  }

  function renderDetail(d){
    var same=sorted(DOCS.filter(function(x){return x.c===d.c&&x.id!==d.id})).slice(0,5);
    app.innerHTML='<section class="dt inner"><nav class="crumb" aria-label="현재 위치"><a href="#/" data-home>문서/계약 자료실</a>'+ic('chev')+'<a href="#/" data-cate="'+d.c+'">'+d.c+'</a></nav>'+
      '<div class="dt__main"><div class="paper"><img src="images/docs/'+d.id+'.jpg" width="400" height="566" alt="'+esc(d.t)+' 첫 쪽 미리보기"></div>'+
      '<aside class="side"><span class="tag">'+d.c+'</span><h1 class="side__title">'+esc(d.t)+'</h1>'+
      '<div class="side__dl">'+dlBtns(d,true)+'</div>'+(st.auth?'':'<p class="side__note">한글·독스 파일은 로그인 후 받을 수 있습니다.</p>')+
      '<div class="go"><p class="go__title">이 계약서로 전자계약</p><p class="go__desc">서명 위치를 지정해 보내면 상대방이 온라인으로 서명합니다.</p><button class="btn btn--blue-line btn--block" type="button" data-start="'+d.id+'">전자계약 시작</button><p class="go__pc">전자계약 작성은 PC에서 이용할 수 있습니다.</p></div>'+
      '<p class="law">본 양식은 참고용이며 법률 자문을 대신하지 않습니다. 계약 내용에 맞게 수정해 사용하세요.</p></aside></div>'+
      '<section class="more"><div class="more__hd"><h2 class="more__title">같은 분류의 계약서</h2><a class="more__all" href="#/" data-cate="'+d.c+'">전체 보기'+ic('chev')+'</a></div><ul class="grid">'+same.map(function(x){return card(x)}).join('')+'</ul></section></section>';
    document.title=d.t+' 양식 무료 다운로드 · 예스폼싸인';
  }

  function chrome(){
    $('[data-hd-info]').innerHTML=(st.auth
      ? '<span class="hd__user hide-m">예스폼 님</span><a class="btn btn--line hide-m" href="#/" data-noop>계약 현황</a><a class="btn btn--blue-line" href="#/" data-noop>계약 시작하기</a>'
      : '<a class="btn btn--blue-line hide-m" href="#/" data-noop>1개월 무료 체험</a><button class="btn btn--line" type="button" data-login-open>로그인</button>')+
      '<button class="hd__menu" type="button" aria-label="메뉴">'+ic('menu')+'</button>';
    $('[data-trial]').hidden=st.auth;
    document.querySelectorAll('[data-auth]').forEach(function(b){b.classList.toggle('is-on',(b.dataset.auth==='1')===st.auth)});
  }
  function render(){
    var m=location.hash.match(/^#\/doc\/(\d+)/), d=m&&byId(m[1]);
    chrome(); d?renderDetail(d):renderList();
    document.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('is-on',b.dataset.go===(d?'detail':(st.q&&!matched().length?'empty':'list')))});
    return !!d;
  }

  function toast(msg,act){
    var t=$('[data-toast]'); clearTimeout(timer); t.hidden=true; t.innerHTML='<span>'+msg+'</span>'+(act?'<button type="button" data-start="'+act+'">전자계약 시작</button>':''); void t.offsetWidth; t.hidden=false;
    timer=setTimeout(function(){t.hidden=true},6000);
  }
  function hideToast(){ clearTimeout(timer); $('[data-toast]').hidden=true }
  function download(d,f){
    if(f!=='pdf'&&!st.auth) return openLogin({d:d,f:f});
    toast(FMT[f].n+' 다운로드가 시작되었습니다.', window.innerWidth>767?d.id:null);
  }
  function start(d){
    if(!st.auth) return openLogin({d:d,f:'start'});
    toast('계약 작성 화면으로 이동합니다.');
  }
  var lastFocus;
  function openLogin(p){
    pending=p||null; lastFocus=document.activeElement;
    $('[data-login-desc]').innerHTML=!p?'<span>예스폼 아이디로 로그인할 수 있습니다.</span>':
      '<span><b>'+esc(p.d.t)+'</b></span><span>'+(p.f==='start'?'로그인하면 전자계약 작성으로 바로 이어집니다.':'로그인하면 '+FMT[p.f].n+' 파일 다운로드가 바로 시작됩니다.')+'</span>';
    $('[data-login-pdf]').hidden=!p||p.f==='start';
    $('[data-login]').hidden=false; $('[data-login] .field').focus();
  }
  function closeLogin(){ $('[data-login]').hidden=true; if(lastFocus&&lastFocus.isConnected) lastFocus.focus() }
  function setAuth(v){ st.auth=v; try{localStorage.setItem('sign-proto-auth',v?'1':'0')}catch(e){} render() }
  function toList(){ if(location.hash&&location.hash!=='#/'){ location.hash='#/' } else { render() } window.scrollTo(0,0) }

  document.addEventListener('click',function(e){
    var t=e.target.closest('a,button,[data-login]'); if(!t) return; var D=t.dataset;
    if('noop' in D){ e.preventDefault(); return }
    if(D.auth){ hideToast(); closeLogin(); return setAuth(D.auth==='1') }
    if(D.go){
      hideToast(); closeLogin();
      if(D.go==='list'){ st.q='';st.c='전체';st.page=1; toList() }
      if(D.go==='empty'){ st.q='내용증명서';st.c='전체';st.page=1; toList() }
      if(D.go==='detail') location.hash='#/doc/'+POPULAR[POPULAR.length-1];
      if(D.go==='login'){ setAuth(false); openLogin({d:byId(POPULAR[POPULAR.length-1]),f:'hwp'}) }
      return;
    }
    if('home' in D){ e.preventDefault(); st.q='';st.c='전체';st.page=1; return toList() }
    if(D.cate){ e.preventDefault(); st.q='';st.c=D.cate;st.page=1; return toList() }
    if(D.c){ st.c=D.c;st.page=1; render(); var y=$('.lib').getBoundingClientRect().top+scrollY-120; if(scrollY>y) scrollTo(0,y); return }
    if(D.k){ st.q=D.k;st.c='전체';st.page=1; return render() }
    if('clear' in D){ st.q='';st.page=1; render(); return $('.hsearch input').focus() }
    if(D.v){ st.view=D.v; return render() }
    if(D.p){ st.page=+D.p; render(); return scrollTo(0,$('.lib').getBoundingClientRect().top+scrollY-120) }
    if(D.dl) return download(byId(D.id),D.dl);
    if(D.start) return start(byId(D.start));
    if('loginOpen' in D) return openLogin();
    if('loginClose' in D||(e.target===t&&'login' in D)) return closeLogin();
    if('loginPdf' in D){ var p=pending; closeLogin(); return download(p.d,'pdf') }
    if(t.matches('.card__thumb,.card__title a,.c-name a')) listY=scrollY;
  });
  document.addEventListener('submit',function(e){
    e.preventDefault();
    if(e.target.matches('[data-search]')){ st.q=e.target.q.value.trim();st.c='전체';st.page=1; return render() }
    if(e.target.matches('[data-login-form]')){ var p=pending; closeLogin(); setAuth(true); if(p) p.f==='start'?start(p.d):download(p.d,p.f) }
  });
  document.addEventListener('change',function(e){ if(e.target.matches('[data-sort]')){ st.sort=e.target.value;st.page=1; render() } });
  document.addEventListener('keydown',function(e){
    var m=$('[data-login]'); if(m.hidden) return;
    if(e.key==='Escape') return closeLogin();
    if(e.key==='Tab'){ var f=[].filter.call(m.querySelectorAll('a,button,input'),function(x){return x.offsetParent}); if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()} else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()} }
  });
  window.addEventListener('hashchange',function(){ hideToast(); var detail=render(); scrollTo(0,detail?0:listY); if(!detail) listY=0 });
  render();
})();
