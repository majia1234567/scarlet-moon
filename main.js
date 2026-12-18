'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const rail=$('.rail'),shots=all('.shot'),viewer=$('#viewer'),movie=$('video'),photo=$('#photo'),msg=$('#feedback');
const words=all('[data-en]').map(el=>[el,el.innerHTML]);
let en=false,current=0;
function language(english){
 en=english;
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=en?'Scarlet Moon: Bladefall | Shiyue Games':'劫月剑歌 · 官方网站 | 拾月游戏工作室';
 for(const [el,zh] of words){if(en)el.textContent=el.dataset.en;else el.innerHTML=zh}
 $('#lang span').textContent=en?'中文':'EN';
 $('#lang').setAttribute('aria-label',en?'切换到中文':'Switch to English');
 shots.forEach((el,i)=>{
  const img=el.querySelector('img');
  img.src='media/'+(en?'en':'zh')+(i+1)+'.webp?v=32';
  img.alt=el.querySelector('strong').textContent;
 });
 movie.poster=shots[0].querySelector('img').src;
 msg.textContent='';
}
const query=new URL(location.href);
if(query.searchParams.get('lang')==='en')language(true);
$('#lang').onclick=()=>{
 language(!en);
 const url=new URL(location.href);
 if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
 try{history.replaceState(null,'',url)}catch{}
};
function position(){
 $('.switches .prev').disabled=rail.scrollLeft<3;
 $('.switches .next').disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<3;
}
function nav(){
 const sections=all('main section');
 const atBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-5;
 let active=atBottom?2:sections.reduce((n,el,i)=>el.getBoundingClientRect().top<=innerHeight*.35?i:n,0);
 all('nav a').forEach((a,i)=>a.classList.toggle('active',i===active));
}
rail.addEventListener('scroll',position,{passive:true});
window.addEventListener('resize',()=>{nav();position()});
window.addEventListener('scroll',nav,{passive:true});
position();nav();
function show(index){
 current=(index+shots.length)%shots.length;
 const image=shots[current].querySelector('img');
 $('#photo img').src=image.src;
 $('#photo img').alt=image.alt;
 $('.details span').textContent=image.alt+'  ·  '+(current+1)+' / '+shots.length;
}
function openMedia(video){
 photo.hidden=video;
 movie.hidden=!video;
 viewer.showModal();
 if(video)movie.play().catch(()=>{});
}
shots.forEach((el,i)=>el.onclick=()=>{show(i);openMedia(false)});
$('#watch').onclick=()=>openMedia(true);
$('#close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{movie.pause();if(movie.readyState)movie.currentTime=0};
viewer.onkeydown=e=>{
 if(!photo.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));
 }
};
for(const [dir,step] of [['.prev',-1],['.next',1]]){
 $('.switches '+dir).onclick=()=>rail.scrollBy({left:step*(shots[1].offsetLeft-shots[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 $('.details '+dir).onclick=()=>show(current+step);
}
$('#copyNum').onclick=async()=>{
 const group=$('.qq strong');
 try{
  await navigator.clipboard.writeText(group.textContent);
  msg.textContent=en?'Copied. Search for this group ID in QQ.':'群号已复制，去 QQ 搜群即可申请加入。';
 }catch{
  const range=document.createRange();range.selectNodeContents(group);
  const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
  msg.textContent=en?'Select and copy the group ID above.':'请长按或手动复制上方群号。';
 }
};
