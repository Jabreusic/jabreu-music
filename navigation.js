'use strict';
(()=>{
  const main=document.querySelector('main');
  const sections=Array.from(main.querySelectorAll(':scope > section[id]'));
  const byId=new Map(sections.map(s=>[s.id,s]));
  const groups={inicio:'inicio',musica:'musica',videos:'musica',m2:'m2',artistas:'m2',servicios:'m2',produccion:'m2',proyectos:'proyectos',bio:'bio',prensa:'bio',redes:'redes'};
  const tabs=Array.from(document.querySelectorAll('[data-jm-tab]'));
  const subnavs=Array.from(document.querySelectorAll('[data-jm-subnav]'));
  if(!byId.has('inicio'))return;
  document.documentElement.classList.add('jm-experience');
  function resolve(){
    let hash='';try{hash=decodeURIComponent(location.hash.slice(1))}catch{}
    const target=hash?document.getElementById(hash):null;
    const section=byId.has(hash)?byId.get(hash):target?.closest('main > section[id]');
    return {key:section&&byId.has(section.id)?section.id:'inicio',target};
  }
  function route({scroll=true,focus=false}={}){
    const {key,target}=resolve(), group=groups[key]||'inicio';
    sections.forEach(s=>{s.hidden=s.id!==key});
    tabs.forEach(a=>{const current=a.dataset.jmTab===group;current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
    subnavs.forEach(n=>{n.hidden=n.dataset.jmSubnav!==group;n.querySelectorAll('a').forEach(a=>{a.getAttribute('href')==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})});
    document.body.dataset.jmView=key;
    const active=byId.get(key);
    if(focus){const h=active?.querySelector('h1,h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
    if(scroll){requestAnimationFrame(()=>{if(target&&target!==active&&active?.contains(target)){target.scrollIntoView({block:'start',behavior:'instant'})}else{window.scrollTo({top:0,left:0,behavior:'instant'})}})}
  }
  window.addEventListener('hashchange',()=>route({focus:true}));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const id=a.getAttribute('href').slice(1);if(!id)return;
    const target=document.getElementById(id);if(!target||!target.closest('main > section[id]'))return;
    if(location.hash==='#'+id){e.preventDefault();route({focus:true});}
  });
  route({scroll:true});
})();