(() => {
 const header=document.querySelector('.house-header');
 if(!header)return;
 const toggle=header.querySelector('.house-nav-toggle');
 const nav=header.querySelector('#house-navigation');
 const close=()=>{toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');};
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
 nav.addEventListener('click',event=>{if(event.target.closest('a'))close();});
 header.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}});
 document.addEventListener('click',event=>{if(!header.contains(event.target))close();});
 matchMedia('(max-width:1100px)').addEventListener('change',close);
})();
