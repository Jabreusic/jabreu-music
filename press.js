'use strict';
(()=>{
  const modal=document.getElementById('pressModal');
  const cards=[...document.querySelectorAll('[data-press]')];
  if(!modal || !cards.length || typeof modal.showModal!=='function') return;
  const full=document.getElementById('pressFull'),caption=document.getElementById('pressCaption'),position=document.getElementById('pressPosition'),original=document.getElementById('pressOriginal'),close=document.getElementById('closePress');
  let index=0,opener=null;
  function show(i){
    index=(i+cards.length)%cards.length; const link=cards[index],img=link.querySelector('img');
    full.alt=img.alt; full.src=link.href; original.href=link.href;
    caption.textContent=link.closest('figure').querySelector('figcaption').textContent;
    position.textContent=(index+1)+' / '+cards.length;
  }
  cards.forEach((link,i)=>link.addEventListener('click',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
    ev.preventDefault(); opener=link;show(i);modal.showModal();close.focus();
  }));
  document.getElementById('pressPrev').addEventListener('click',()=>show(index-1));
  document.getElementById('pressNext').addEventListener('click',()=>show(index+1));
  close.addEventListener('click',()=>modal.close());
  modal.addEventListener('keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();show(index+(ev.key==='ArrowLeft'?-1:1));}
  });
  modal.addEventListener('click',ev=>{if(ev.target===modal){const r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close();}});
  modal.addEventListener('close',()=>{full.removeAttribute('src');if(opener)opener.focus();});
})();
