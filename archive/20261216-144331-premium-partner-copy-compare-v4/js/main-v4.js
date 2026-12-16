(function(){
  document.querySelectorAll('a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();});});
  /* 정기 메일 구독 — 시안에 없어 새로 정함: 아이디 · 도메인 · 필수 동의 2개 확인 후 안내 문구만 표시
     · 도메인에서 '직접 입력'을 고르면 입력칸으로 바뀜 · 전체 동의 ↔ 개별 동의 연동 */
  var f=document.getElementById('mlForm'),box=document.getElementById('mlBox'),id=document.getElementById('mlId'),dom=document.getElementById('mlDom'),domIn=document.getElementById('mlDomIn'),all=document.getElementById('mlAll'),req=[].slice.call(document.querySelectorAll('.mlReq')),msg=document.getElementById('mlMsg');
  function clr(){box.removeAttribute('aria-invalid');msg.textContent='';}
  dom.addEventListener('change',function(){var t=dom.value==='_';dom.hidden=t;domIn.hidden=!t;if(t)domIn.focus();clr();});
  id.addEventListener('input',clr);domIn.addEventListener('input',clr);
  all.addEventListener('change',function(){req.forEach(function(r){r.checked=all.checked;});msg.textContent='';});
  req.forEach(function(r){r.addEventListener('change',function(){all.checked=req.every(function(x){return x.checked;});msg.textContent='';});});
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=dom.value==='_'?domIn.value.trim():dom.value,ok=/^[^\s@]+$/.test(id.value.trim())&&/^[^\s@]+\.[^\s@]+$/.test(d);
    box.setAttribute('aria-invalid',String(!ok));
    if(!ok){msg.className='ml__msg is-err';msg.textContent='이메일 아이디와 도메인을 확인해 주십시오.';(id.value.trim()?(dom.hidden?domIn:dom):id).focus();return;}
    if(!req.every(function(x){return x.checked;})){msg.className='ml__msg is-err';msg.textContent='구독하려면 필수 동의 항목을 모두 선택해 주십시오.';return;}
    msg.className='ml__msg is-ok';msg.textContent='구독 신청이 완료되었습니다. 다음 메일부터 받아 볼 수 있습니다.';f.reset();dom.hidden=false;domIn.hidden=true;
  });
  /* 에디터 AI 채팅 (12-09) — 입력창에 요청이 쳐지고 → 보내면 말풍선 → 답 → 문서에 조항 표시 → 처음부터 반복
     · 히어로 창과 에디터 구역 두 곳에 같은 동작 · 움직임 줄이기 설정이면 마지막 모습만 보여 줌 */
  var Q='교육기획 직무기술서 초안 작성', A='직무 개요와 수행 요건을 담은 초안입니다. 팀의 역할에 맞게 항목을 편집할 수 있습니다.';
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function bubble(log,cls,html){var b=document.createElement('div');b.className=cls;b.innerHTML=html;log.appendChild(b);return b;}
  [].forEach.call(document.querySelectorAll('[data-chat]'),function(box,k){
    var log=box.querySelector('.chat__log'),tx=box.querySelector('.chat__tx'),
        wrap=box.closest('.kv1__body,.bw__body,.ed'),add=wrap.querySelector('[data-chat-add]');
    function done(){bubble(log,'chat__me',Q);bubble(log,'chat__ai',A);add.classList.add('is-on');wrap.classList.add('is-done');}
    if(still){done();return;}
    function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
    async function run(){
      while(true){
        log.innerHTML='';tx.textContent='';add.classList.remove('is-on');wrap.classList.remove('is-done');box.classList.remove('is-ready');
        await wait(900+k*400);
        for(var i=1;i<=Q.length;i++){tx.textContent=Q.slice(0,i);if(i===1)box.classList.add('is-ready');await wait(55);}
        await wait(600);
        tx.textContent='';box.classList.remove('is-ready');bubble(log,'chat__me',Q);
        await wait(500);
        var t=bubble(log,'chat__ai','<span class="chat__dots"><i></i><i></i><i></i></span>');
        await wait(1400);
        t.textContent=A;add.classList.add('is-on');wrap.classList.add('is-done');
        await wait(4200);
      }
    }
    run();
  });
  /* 예스폼싸인 계약 4단계 (12-11) — 업로드 · 참여자 설정 · 서명 위치 · 전송을 2.5초씩 넘기며 반복 · 움직임 줄이기 설정이면 1단계에 멈춤 */
  [].forEach.call(document.querySelectorAll('[data-flow]'),function(fl){
    if(still){fl.setAttribute('data-step','1');return;}
    var n=1;fl.setAttribute('data-step','1');
    setInterval(function(){
      n=n%4+1;
      fl.removeAttribute('data-step');void fl.offsetWidth;   /* 장면 애니메이션을 처음부터 다시 */
      fl.setAttribute('data-step',String(n));
    },2500);
  });
  /* 마지막 시작하기 버튼 (12-11) — 페이지 맨 위로 이동 */
  [].forEach.call(document.querySelectorAll('[data-top]'),function(a){a.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:still?'auto':'smooth'});});});
  /* 오른쪽 섹션 표시 (12-14) — 시안에 없어 새로 정함: 화면 위에서 40% 지점을 지난 마지막 섹션을 '지금 섹션'으로 표시 · 어두운 구역(히어로 · 마지막 띠) 위에서는 선을 흰색으로 */
  (function(){
    var nav=document.getElementById('sNav');if(!nav)return;
    var links=[].slice.call(nav.querySelectorAll('a')),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'));}),dark=[document.getElementById('s-top'),document.getElementById('s-end')];
    function upd(){
      var y=innerHeight*.4,cur=0;
      secs.forEach(function(s,k){if(s&&s.getBoundingClientRect().top<=y)cur=k;});
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=secs.length-1;
      links.forEach(function(a,k){a.classList.toggle('on',k===cur);if(k===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
      var mid=innerHeight/2,onDark=dark.some(function(s){if(!s)return false;var r=s.getBoundingClientRect();return r.top<mid&&r.bottom>mid;});
      nav.classList.toggle('is-dark',onDark);
    }
    addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  })();
})();
