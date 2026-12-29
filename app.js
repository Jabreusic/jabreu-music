'use strict';
const q=(s,el=document)=>el.querySelector(s), qa=(s,el=document)=>[...el.querySelectorAll(s)];
// Keep navigation independent of the music and video catalogues.
(()=>{
  const button=q('#navToggle'), links=q('#navLinks');
  if(!button || !links) return;
  const setOpen=open=>{links.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open))};
  button.addEventListener('click',()=>setOpen(!links.classList.contains('open')));
  qa('a',links).forEach(a=>a.addEventListener('click',()=>setOpen(false)));
  document.addEventListener('click',e=>{if(links.classList.contains('open') && !links.contains(e.target) && !button.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){setOpen(false);button.focus()}});
  window.matchMedia('(max-width:650px)').addEventListener('change',()=>setOpen(false));
})();
const searchNorm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const audio=q('#audio'),player=q('#player'),heroPlay=q('#heroPlay');
const allTracks=CATALOG.music.map((_,i)=>i).filter(i=>!!CATALOG.music[i].preview);
const initial=Number(player.dataset.initialTrack);
const queue=allTracks.includes(initial)?[initial,...allTracks.filter(i=>i!==initial)]:allTracks;
let active=-1, request=0;
const fmt=s=>Number.isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
const status=text=>q('#playerStatus').textContent=text;
const resetProgress=()=>{q('#elapsed').textContent='0:00';q('#length').textContent='0:00';q('#seek').value=0};
function refresh(){
  const playing=!audio.paused&&!audio.ended;
  player.classList.toggle('is-playing',playing);
  q('#playerToggle').textContent=playing?'Ⅱ':'▶';
  q('#playerToggle').setAttribute('aria-label',playing?'Pausar':'Reproducir');
  q('#playerToggle').title=playing?'Pausar':'Reproducir';
  heroPlay.textContent=playing?'Ⅱ Pausar música':'▶ Escuchar música';
  heroPlay.setAttribute('aria-label',playing?'Pausar música':'Escuchar música');
  qa('.track').forEach(row=>{const on=Number(row.dataset.index)===active;row.classList.toggle('active',on);const b=q('.playbtn',row);b.textContent=on&&playing?'Ⅱ':'▶';b.setAttribute('aria-label',(on&&playing?'Pausar ':'Escuchar ')+CATALOG.music[Number(row.dataset.index)].title)});
}
function selectTrack(i){
  const item=CATALOG.music[i];
  if(!item||!item.preview)return false;
  active=i;audio.src=item.preview;
  q('#playerArt').src=item.art;q('#playerTitle').textContent=item.title;q('#playerApple').href=item.url;
  q('#playerPosition').textContent=(queue.indexOf(i)+1)+' / '+queue.length;
  resetProgress();status('Preparando el audio…');refresh();return true;
}
async function start(i=active,{autoplay=false}={}){
  if(i<0)i=queue[0];
  if(i===undefined)return;
  const seq=++request;
  player.hidden=false;
  if(i!==active&&!selectTrack(i))return;
  if(audio.error)audio.load();
  if(audio.ended)audio.currentTime=0;
  status('Preparando el audio…');
  try{
    await audio.play();
    if(seq===request)status('Fragmento de Apple Music');
  }catch(err){
    if(seq!==request)return;
    if(err.name==='NotAllowedError')status(autoplay?'Pulsa ▶ para activar el sonido':'Pulsa ▶ para reproducir');
    else if(err.name!=='AbortError')status('Audio no disponible · prueba otra canción');
  }finally{if(seq===request)refresh()}
}
function pause(){++request;audio.pause();status('En pausa · fragmento');refresh()}
function toggle(i=active){if(i===active&&!audio.paused&&!audio.ended){pause();return}start(i)}
function advance(direction){if(!queue.length)return;const pos=queue.indexOf(active);const i=queue[(pos<0?0:(pos+direction+queue.length)%queue.length)];start(i)}
qa('[data-play]').forEach(b=>b.addEventListener('click',()=>toggle(Number(b.dataset.play))));
q('#playerToggle').addEventListener('click',()=>toggle());heroPlay.addEventListener('click',()=>toggle());
q('#prev').addEventListener('click',()=>advance(-1));q('#next').addEventListener('click',()=>advance(1));
q('#closePlayer').addEventListener('click',()=>{pause();player.hidden=true;heroPlay.textContent='▶ Escuchar música'});
audio.addEventListener('play',refresh);audio.addEventListener('pause',refresh);
audio.addEventListener('playing',()=>{status('Fragmento de Apple Music');refresh()});
audio.addEventListener('ended',()=>{if(!player.hidden&&queue.length>1)advance(1);else refresh()});
function updateProgress(){q('#elapsed').textContent=fmt(audio.currentTime);q('#length').textContent=fmt(audio.duration);q('#seek').value=Number.isFinite(audio.duration)&&audio.duration>0?(audio.currentTime/audio.duration)*100:0}
audio.addEventListener('timeupdate',updateProgress);audio.addEventListener('loadedmetadata',updateProgress);
q('#seek').addEventListener('input',e=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=audio.duration*e.target.value/100});
audio.addEventListener('error',()=>{status('Audio no disponible · prueba otra canción');refresh()});
const volume=q('#volume'),mute=q('#mutePlayer');
try{audio.volume=Number(volume.value)}catch(e){}
function volumeState(){const silent=audio.muted||audio.volume===0;mute.textContent=silent?'🔇':'🔊';mute.setAttribute('aria-label',silent?'Activar sonido':'Silenciar');mute.title=silent?'Activar sonido':'Silenciar';volume.value=audio.volume}
volume.addEventListener('input',()=>{audio.muted=false;audio.volume=Number(volume.value);volumeState()});
mute.addEventListener('click',()=>{if(audio.volume===0)audio.volume=.65;else audio.muted=!audio.muted;volumeState()});
audio.addEventListener('volumechange',volumeState);volumeState();
let trackFilter='all',trackLimit=10;
function showTracks(reset=false){if(reset)trackLimit=10;const term=searchNorm(q('#trackSearch').value);const rows=qa('.track');let matching=rows.filter(row=>{let t=CATALOG.music[Number(row.dataset.index)];return (trackFilter==='all'||(trackFilter==='singles'?t.album.includes('Single'):!t.album.includes('Single')))&&searchNorm([t.title,t.album,t.artist,t.year].join(' ')).includes(term)});rows.forEach(r=>r.hidden=!matching.slice(0,trackLimit).includes(r));q('#trackCount').textContent=matching.length+(matching.length===1?' canción':' canciones');q('#trackMore').hidden=matching.length<=trackLimit;q('#trackEmpty').hidden=!!matching.length}
q('#trackSearch').addEventListener('input',()=>showTracks(true));
qa('[data-track-filter]').forEach(b=>b.addEventListener('click',()=>{trackFilter=b.dataset.trackFilter;qa('[data-track-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));showTracks(true)}));
q('#trackMore').addEventListener('click',()=>{trackLimit+=12;showTracks()});showTracks();
let videoFilter='all',videoLimit=9;
function showVideos(reset=false){if(reset)videoLimit=9;let term=searchNorm(q('#videoSearch').value);let cards=qa('#videos .video-card[data-title][data-kind]');let m=cards.filter(c=>(videoFilter==='all'||c.dataset.kind===videoFilter)&&searchNorm(c.dataset.title).includes(term));cards.forEach(c=>c.hidden=!m.slice(0,videoLimit).includes(c));q('#videoCount').textContent=m.length+(m.length===1?' título':' títulos');q('#videoMore').hidden=m.length<=videoLimit;q('#videoEmpty').hidden=!!m.length}
q('#videoSearch').addEventListener('input',()=>showVideos(true));qa('[data-video-filter]').forEach(b=>b.addEventListener('click',()=>{videoFilter=b.dataset.videoFilter;qa('[data-video-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));showVideos(true)}));q('#videoMore').addEventListener('click',()=>{videoLimit+=12;showVideos()});showVideos();
const modal=q('#videoModal'), frame=q('#videoFrame');
qa('[data-video]').forEach(b=>b.addEventListener('click',()=>{const v=CATALOG.videos.find(v=>v.id===b.dataset.video);if(!v)return;pause();q('#modalTitle').textContent=v.title;q('#openYoutube').href='https://www.youtube.com/watch?v='+v.id;frame.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0';modal.showModal()}));q('#closeModal').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>frame.removeAttribute('src'));modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});

// Attempt audible autoplay on entrance; browsers that require a gesture keep the preloaded player visible.
if(queue.length){selectTrack(queue[0]);start(queue[0],{autoplay:true})}else{player.hidden=true;heroPlay.disabled=true}
