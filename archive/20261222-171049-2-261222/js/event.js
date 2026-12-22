(function(){
var st={modalOpen:false,step:1};
function render(){
  var v={modalOpen:st.modalOpen,isStep1:st.step===1,isStep2:st.step===2,isStep3:st.step===3,isDone:st.step===4};
  document.querySelectorAll('[data-if]').forEach(function(el){el.hidden=!v[el.getAttribute('data-if')];});
  document.documentElement.style.overflow=st.modalOpen?'hidden':'';
  if(st.modalOpen){var d=[].slice.call(document.querySelectorAll('[role=dialog]')).filter(function(x){return x.offsetParent!==null||x.getClientRects().length;})[0];
    if(d){var f=d.querySelector('h2');if(f){f.setAttribute('tabindex','-1');f.focus({preventScroll:true});}}}
}
/* 12-22 신규 기획안: 응모한 뒤 [응모하기]를 다시 누르면 전에 입력한 내용이 그대로 보임 (이 화면을 새로 열기 전까지) */
var keep=(function(){
  function els(){return [].slice.call(document.querySelectorAll('.ovl input:not([readonly]), .ovl textarea, .ovl button[aria-pressed]'));}
  function onoff(e){return e.type==='checkbox'||e.type==='radio';}
  function read(){return els().map(function(e){return e.tagName==='BUTTON'?e.getAttribute('aria-pressed'):onoff(e)?e.checked:e.value;});}
  var k={snap:null,save:function(){k.snap=read();},changed:function(){return JSON.stringify(read())!==JSON.stringify(k.snap);},
    restore:function(){els().forEach(function(e,i){var v=k.snap[i];if(e.tagName==='BUTTON')paint(e,v==='true');else if(onoff(e))e.checked=v;else e.value=v;});}};
  return k;})();
function paint(p,on){p.setAttribute('aria-pressed',on);p.style.border=on?'1.5px solid #2557D6':'1px solid #D1D5DB';p.style.background=on?'#EAF0FF':'#FFFFFF';p.style.color=on?'#1A43AA':'#374151';p.style.fontWeight=on?'700':'400';}
function dirty(){if(st.step>3)return false;if(keep.snap)return keep.changed();return [].some.call(document.querySelectorAll('.ovl input:not([readonly]), .ovl textarea'),function(i){return i.type==='checkbox'||i.type==='radio'?i.checked:(i.value&&!i.defaultValue)});}
var A={
  openModal:function(){st={modalOpen:true,step:1};},
  closeModal:function(){ if(dirty()){ askClose(); return false; } st={modalOpen:false,step:1}; resetForm(); },
  nextStep:function(){st.step=Math.min(3,st.step+1);},
  prevStep:function(){st.step=Math.max(1,st.step-1);},
  submitApply:function(){keep.save();st={modalOpen:true,step:4};}
};
function askClose(){var c=document.getElementById('cf');c.hidden=false;c.querySelector('button').focus();}
document.addEventListener('DOMContentLoaded',function(){});
function resetForm(){if(keep.snap)keep.restore();else document.querySelectorAll('.ovl input:not([readonly]), .ovl textarea').forEach(function(i){if(i.type==='checkbox'||i.type==='radio')i.checked=false;else i.value=i.defaultValue;});if(window.mselSync)mselSync();}
document.body.insertAdjacentHTML('beforeend','<div id="cf" hidden style="position:fixed;inset:0;z-index:80;background:rgba(17,24,39,.35);display:flex;align-items:center;justify-content:center;padding:24px"><div role="alertdialog" aria-modal="true" aria-labelledby="cft" style="width:min(400px,100%);background:#fff;border-radius:10px;padding:28px 24px 20px;box-shadow:0 24px 64px rgba(17,24,39,.3);font-family:inherit"><p id="cft" style="margin:0;font-size:18px;font-weight:800;color:#111827">작성 중인 내용이 사라집니다</p><p style="margin:8px 0 0;font-size:15px;color:#4B5563;line-height:1.6">지금 닫으면 입력한 내용이 저장되지 않습니다. 닫으시겠습니까?</p><div style="display:flex;gap:8px;margin-top:20px"><button type="button" id="cfk" style="flex:1;height:48px;border-radius:10px;border:1px solid #D1D5DB;background:#fff;color:#374151;font:inherit;font-size:15px;font-weight:700;cursor:pointer">계속 작성</button><button type="button" id="cfy" style="flex:1;height:48px;border-radius:10px;border:0;background:#2557D6;color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer">닫기</button></div></div></div>');
document.addEventListener('click',function(e){
  if(e.target.id==='cfk'||e.target.id==='cf'){document.getElementById('cf').hidden=true;return;}
  if(e.target.id==='cfy'){document.getElementById('cf').hidden=true;st={modalOpen:false,step:1};resetForm();render();return;}
  var h=e.target.closest('a[href^="#"]');
  if(h){e.preventDefault();var id=h.getAttribute('href').slice(1);var tg=id&&document.getElementById(id);
    if(h.hasAttribute('data-act')){var r=A[h.getAttribute('data-act')]();if(r===false)return;render();}
    if(tg)tg.scrollIntoView({behavior:'smooth',block:'start'});return;}
  var t=e.target.closest('[data-act]');
  if(t){var fn=A[t.getAttribute('data-act')]; if(fn){ var r=fn(); if(r===false){e.preventDefault();return;} render(); if(t.tagName!=='A')e.preventDefault(); } return;}
  if(e.target.classList&&e.target.classList.contains('ovl')){ if(A.closeModal()!==false) render(); return;}
  var p=e.target.closest('button[aria-pressed]');
  if(p)paint(p,p.getAttribute('aria-pressed')!=='true');
  var all=e.target.closest('label');
  if(all && /전체 동의/.test(all.textContent) && e.target.type==='checkbox'){
    var fs=all.closest('fieldset'); fs.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=e.target.checked;});
  }
});
document.addEventListener('keydown',function(e){var cf=document.getElementById('cf');if(e.key==='Escape'&&!cf.hidden){cf.hidden=true;return;}if(e.key==='Escape'&&st.modalOpen){if(A.closeModal()!==false)render();}});
// active tab
var nav=document.querySelector('nav[aria-label="이벤트 페이지 바로가기"]');
if(nav){var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
  function setActive(id){links.forEach(function(a){var on=a.getAttribute('href')==='#'+id;a.style.color=on?'#2557D6':'#374151';a.style.fontWeight=on?'700':'500';a.style.borderBottomColor=on?'#2557D6':'transparent';if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});}
  function onScroll(){if(st.modalOpen)return;var y=nav.getBoundingClientRect().bottom+40,cur=links[0].getAttribute('href').slice(1);
    links.forEach(function(a){var s=document.getElementById(a.getAttribute('href').slice(1));if(s&&s.getBoundingClientRect().top<=y)cur=s.id;});
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)cur=links[links.length-1].getAttribute('href').slice(1);
    setActive(cur);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();}
render();
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var start=document.getElementById('tools')||document.getElementById('howto');if(!start)return;
  var secs=[],n=start;
  [].forEach.call(document.querySelectorAll('section[id]'),function(x){if(x===start||(start.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING))secs.push(x);});
  var items=[];
  function add(el,dir,delay){el.setAttribute('data-rv',dir);el.style.transitionDelay=delay+'ms';items.push(el);}
  function isGrid(el){return getComputedStyle(el).display.indexOf('grid')>-1;}
  function hasGrid(el){return [].some.call(el.querySelectorAll('*'),isGrid);}
  function collect(c){
    var kids=[].slice.call(c.children).filter(function(k){return !/^(SCRIPT|STYLE)$/.test(k.tagName);});
    if(kids.length>1&&kids.every(function(k){return k.tagName==='DETAILS';})){kids.forEach(function(k,i){add(k,'down',Math.min(i*80,400));});return;}
    kids.forEach(function(k){
      if(isGrid(k)){[].forEach.call(k.children,function(g,i){add(g,'down',Math.min(i*100,400));});}
      else if(hasGrid(k)||[].every.call(k.children,function(x){return x.tagName==='DETAILS';})&&k.children.length>1){collect(k);}
      else add(k,'down',0);
    });
  }
  secs.forEach(function(sec){
    if(sec.id==='tips'){
      [].forEach.call(sec.children,function(k){
        var cs=getComputedStyle(k),row=(cs.display.indexOf('flex')>-1||cs.display.indexOf('grid')>-1)&&k.children.length===2;
        if(row){add(k.children[0],'ltr',0);add(k.children[1],'rtl',120);}else add(k,'down',0);
      });
    } else if(/^(tools|apply|faq|notice)$/.test(sec.id)){ [].forEach.call(sec.children,function(ch){add(ch,'down',0);}); }
    else collect(sec);
  });
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rv-in');io.unobserve(e.target);}});},{threshold:0,rootMargin:'0px 0px -120px 0px'});
  items.forEach(function(el){io.observe(el);});
})();
var p2=function(n){return String(n).padStart(2,'0');};
document.querySelectorAll('[data-deadline]').forEach(function(el){
  var end=new Date(el.getAttribute('data-deadline')).getTime();
  function tick(){var ms=end-Date.now();
    if(ms<=0){el.parentNode.textContent='응모가 마감되었습니다';return;}
    var t=Math.floor(ms/1000),d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),sc=t%60;
    if(el.getAttribute('data-fmt')==='digits'){   /* 12-18 아래 떠 있는 바: 숫자 한 자리씩 크게 + 단위 작게 */
      var g=function(v,u){return String(v).padStart(2,'0').split('').map(function(c){return '<b>'+c+'</b>';}).join('')+'<i>'+u+'</i>';};
      el.innerHTML=g(d,'일')+g(h,'시간')+g(m,'분')+g(sc,'초');
    } else if(el.getAttribute('data-fmt')==='tiles'){   /* 12-21 시안02 띠배너: 두 자리씩 칸 */
      el.innerHTML='<b>'+d+'</b><i>일</i><b>'+p2(h)+'</b><i>:</i><b>'+p2(m)+'</b><i>:</i><b>'+p2(sc)+'</b>';
    } else el.textContent=(d>0?d+'일 ':'')+p2(h)+':'+p2(m)+':'+p2(sc);
    setTimeout(tick,1000-(Date.now()%1000));}
  tick();
});
})();

(function(){
var T={academy:{t:'학원 수강생 · 수강료 관리',f:'',p:'images/p_academy.jpg',first:'수강료 결제'},
       quote:{t:'견적서 관리',f:'',p:'',first:'견적서 작성'},
       overtime:{t:'시간외근무수당 관리대장',f:'',p:'',first:'시간외근무 입력'},
       shift:{t:'교대근무 일정관리',f:'',p:'',first:'근무표'}};
var stage,opener,cur,mode='2';   // 12-18 아티팩트: 2안(모달)으로 고정
function preview(k){var d=T[k];if(!d)return;var im=document.getElementById('txprev');if(im){if(d.p){im.hidden=false;im.src=d.p;}else{im.hidden=true;}}   /* 12-18 미리보기 캡처가 저장본에 학원 1개만 있음 */
 document.getElementById('txgo').setAttribute('data-demo',k);
 document.getElementById('txcap').textContent=d.t;
 var dd=document.getElementById('txcdesc'),di=document.querySelector('.txitem[data-pick="'+k+'"] .txdesc');if(dd)dd.textContent=di?di.textContent:'';   /* 12-21 시안01 설명 상자: 고른 워크툴 설명 */
 [].forEach.call(document.querySelectorAll('.txitem'),function(t){var on=t.getAttribute('data-pick')===k;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;});}
function open(k,btn){var d=T[k];if(!d)return;opener=btn;cur=k;
 document.getElementById('dmt').textContent=d.t;
 document.getElementById('dmfabt').textContent=d.t;document.getElementById('dmgot').textContent='예스폼에서 '+d.t+' 보러 가기';document.getElementById('dmgo').href=d.u||'#';document.getElementById('dm').classList.toggle('m2',mode==='2');document.getElementById('dmfab').setAttribute('aria-label','예스폼에서 '+d.t+' 상세보기 (새 창)');document.getElementById('dmfab').href=d.u||'#';
 /* 12-18 체험판 파일(tools/*.html)이 저장본에 없음 → 캡처가 있으면 캡처, 없으면 안내 */
 if(!d.f){stage.innerHTML=d.p?'<img class="dmshot" src="'+d.p+'" alt="'+d.t+' 화면">':'<div class="dmload">'+d.t+' 체험판 화면 자리</div>';}
 else{stage.innerHTML='<div class="dmload" id="dml">불러오는 중…</div><iframe class="dmframe" title="'+d.t+' 체험판" src="'+d.f+'"></iframe>';}
 var fr=stage.querySelector('iframe');if(fr)fr.addEventListener('load',function(){var l=document.getElementById('dml');if(l)l.remove();
   try{fr.contentWindow.addEventListener('keydown',function(e){if(e.key==='Escape'&&!fr.contentDocument.querySelector('.k-menu,.ymt-ov,[role=dialog]:not([hidden])'))close();});}catch(e){}});
 var o=document.getElementById('dm');o.hidden=false;document.documentElement.style.overflow='hidden';
 (mode==='2'?document.querySelector('#dm .dmx2'):document.querySelector('#dm .dmx')).focus({preventScroll:true});}
function close(){var o=document.getElementById('dm');if(o.hidden)return;o.hidden=true;stage.innerHTML='';document.documentElement.style.overflow='';if(opener)opener.focus({preventScroll:true});}
var inited=false;
function init(){if(inited)return;inited=true;stage=document.getElementById('dms');
 var first=document.querySelector('.txitem');if(first)preview(first.getAttribute('data-pick'));
 var list=document.querySelector('.txlist');if(list)list.addEventListener('keydown',function(e){var it=[].slice.call(document.querySelectorAll('.txitem')),i=it.indexOf(document.activeElement);if(i<0)return;
   var n=e.key==='ArrowDown'||e.key==='ArrowRight'?i+1:e.key==='ArrowUp'||e.key==='ArrowLeft'?i-1:null;if(n===null)return;e.preventDefault();n=(n+it.length)%it.length;preview(it[n].getAttribute('data-pick'));it[n].focus();});
 document.addEventListener('click',function(e){var md=e.target.closest('[data-mode]');if(md){mode=md.getAttribute('data-mode');[].forEach.call(document.querySelectorAll('[data-mode]'),function(x){x.setAttribute('aria-checked',x===md);});var pd=document.getElementById('pbard');if(pd)pd.textContent=mode==='2'?'체험판을 화면 위 모달(약 88% 크기)로 엽니다':'체험판을 화면 전체로 엽니다';return;}
  if(e.target.id==='dm'&&mode==='2'){close();return;}
  var pk=e.target.closest('[data-pick]');if(pk){preview(pk.getAttribute('data-pick'));return;}
  var c=e.target.closest('[data-demo]');if(c){e.preventDefault();open(c.getAttribute('data-demo'),c);return;}
  var b=e.target.closest('[data-dm]');if(!b)return;var a=b.getAttribute('data-dm');
  if(a==='close')close();
  else if(a==='reload'&&cur){open(cur,opener);}
  else if(a==='apply'){close();var o=document.querySelector('[data-act=openModal]');if(o)o.click();}});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.getElementById('dm').hidden){e.stopImmediatePropagation();close();}},true);}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();

(function(){
var ft=document.getElementById('ft');if(!ft)return;
var cards=[].slice.call(ft.querySelectorAll('.fc')),vids=cards.map(function(c){return c.querySelector('video');}),
 line=document.getElementById('fline'),now=document.getElementById('fnow'),pv=document.getElementById('fprev'),pb=document.getElementById('fplay'),nb=document.getElementById('fnext');
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,cur=0,playing=!RM,inView=false;
function v(){return vids[cur];}
function run(){var x=v();if(!x)return;if(playing&&inView){var p=x.play();if(p&&p.catch)p.catch(function(){});}else x.pause();ft.classList.toggle('play',playing&&inView);}
function show(i){cur=(i+cards.length)%cards.length;
  cards.forEach(function(c,k){var on=k===cur;c.classList.toggle('on',on);c.setAttribute('aria-current',on?'true':'false');
    if(!on){vids[k].pause();try{vids[k].currentTime=0;}catch(e){}}});
  try{v().currentTime=0;}catch(e){}
  now.textContent=(cur+1<10?'0':'')+(cur+1);run();}
vids.forEach(function(x,k){x.addEventListener('ended',function(){if(k===cur&&playing)show(cur+1);});});
function setPlay(p){playing=p;pb.setAttribute('aria-label',p?'자동 재생 정지':'자동 재생 시작');
  pb.querySelector('.ip').style.display=p?'none':'';pb.querySelector('.ipa').style.display=p?'':'none';run();}
pb.addEventListener('click',function(){setPlay(!playing);});
nb.addEventListener('click',function(){show(cur+1);});pv.addEventListener('click',function(){show(cur-1);});
cards.forEach(function(c,k){c.addEventListener('click',function(){if(k!==cur)show(k);});
  c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();if(k!==cur)show(k);}});});
function tick(){var x=v(),t=(x&&x.duration)?Math.min(1,x.currentTime/x.duration):0;line.style.width=((cur+t)/cards.length*100)+'%';requestAnimationFrame(tick);}requestAnimationFrame(tick);
if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){inView=e.isIntersecting;run();});},{threshold:0.35}).observe(ft);}else{inView=true;}
function sizes(){var cs=getComputedStyle(ft),col=cs.flexDirection==='column',W=ft.clientWidth,g=parseFloat(cs.columnGap||cs.gap)||16,n=cards.length;
  if(col){ft.style.setProperty('--cw',W+'px');ft.style.setProperty('--ew',W+'px');return;}
  var u=(W-g*(n-1))/(n-1+2.2);ft.style.setProperty('--cw',Math.floor(u)+'px');ft.style.setProperty('--ew',Math.floor(u*2.2)+'px');}
sizes();if(window.ResizeObserver)new ResizeObserver(sizes).observe(ft);else window.addEventListener('resize',sizes);
show(0);setPlay(playing);
})();

/* 12-21 요청: 시안02 바로가기 탭은 히어로를 지나면 보이게 (히어로가 화면에 있는 동안은 숨김) */
(function(){
  var nav=document.querySelector('nav[aria-label="이벤트 페이지 바로가기"]'),hero=document.querySelector('.hg2');
  if(!nav||!hero)return;
  function upd(){
    var on=document.documentElement.getAttribute('data-sian')==='2';
    var top=parseFloat(getComputedStyle(nav).top)||0;
    nav.classList.toggle('nav--show',on&&hero.getBoundingClientRect().bottom<=top);
  }
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
  new MutationObserver(upd).observe(document.documentElement,{attributes:true,attributeFilter:['data-sian']});
  upd();
})();

/* 12-22 신규 기획안: 응모 모달 2번 질문 드롭다운 (하나만 선택 · 고르면 닫힘 · Esc / 바깥을 누르면 닫힘 · 위아래 키로 이동) */
(function(){
  function sync(m){var c=m.querySelector('input:checked'),v=m.querySelector('.msel-v');v.textContent=c?c.value:'선택해 주세요';v.classList.toggle('ph',!c);}
  function shut(m,focus){var b=m.querySelector('.msel-b');b.setAttribute('aria-expanded','false');m.querySelector('.msel-p').hidden=true;if(focus)b.focus();}
  function opened(){var b=document.querySelector('.msel-b[aria-expanded=true]');return b&&b.closest('.msel');}
  document.addEventListener('click',function(e){
    var b=e.target.closest('.msel-b'),o=opened();
    if(b){var m=b.closest('.msel');if(o){shut(o);if(o===m)return;}
      b.setAttribute('aria-expanded','true');m.querySelector('.msel-p').hidden=false;(m.querySelector('input:checked')||m.querySelector('input')).focus({preventScroll:true});return;}
    if(!o)return;
    if(!e.target.closest('.msel'))shut(o);else if(e.detail&&e.target.closest('.msel-o'))setTimeout(function(){sync(o);shut(o,true);});
  },true);
  document.addEventListener('change',function(e){var p=e.target.closest&&e.target.closest('.msel-p');if(p)sync(p.closest('.msel'));});
  window.addEventListener('keydown',function(e){var o=opened();if(!o)return;
    if(e.key==='Escape'||e.key==='Enter'){e.stopPropagation();e.preventDefault();shut(o,true);}
    else if(e.key==='Tab')shut(o);},true);
  window.mselSync=function(){document.querySelectorAll('.msel').forEach(function(m){shut(m);sync(m);});};
})();
