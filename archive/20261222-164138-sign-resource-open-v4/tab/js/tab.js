/* 운영 화면 재현용 공통 동작: 메뉴 이동은 시안(index.html)으로 전달 */
(function(){
  function go(k){ if(parent!==window) parent.postMessage({yfGo:k},'*'); else location.href='../index.html#'+k }
  window.Login='Not'; window.loginPopup=function(){ go('login') }; window.memberRegister=function(){};
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-go]'), a=e.target.closest('a[href="#"]');
    if(a||g) e.preventDefault();
    if(g) return go(g.dataset.go);
    var nav=document.querySelector('.gnbM'), bg=document.getElementById('modal--dg-bg');
    if(e.target.closest('.hamburger')){ nav.classList.add('on'); bg.style.display='block' }
    else if(e.target.closest('.gnbM .x')||e.target===bg){ nav.classList.remove('on'); bg.style.display='none' }
    else if(e.target.closest('.gnbM .home')||e.target.closest('.header__logo')) go('list');
  });
  document.addEventListener('submit',function(e){ e.preventDefault() });
})();
