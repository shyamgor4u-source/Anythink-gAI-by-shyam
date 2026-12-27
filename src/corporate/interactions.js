import { capabilities } from './capabilities-data';
import { createLifecycle } from './lifecycle.js';
import { setMotionPausedState } from './motion-state.js';

export function initInteractions() {
  const life = createLifecycle();
  const { track, IntersectionObserver, addEventListener, setInterval, requestAnimationFrame } = life;

const media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches;
setMotionPausedState(()=>paused);
const toggle=document.querySelector('.motion-toggle');
function setPaused(v){
 paused=v;document.body.classList.toggle('paused',v);
 toggle.setAttribute('aria-pressed',String(v));
 toggle.querySelector('span').textContent=v?'Resume motion':'Pause motion';
}
track(toggle,'click',()=>setPaused(!paused));
track(media,'change',e=>setPaused(e.matches));
setPaused(paused);

const menu=document.querySelector('.menu'),links=document.querySelector('.links');
function closeMenu(){links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu';}
track(menu,'click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';});
links.querySelectorAll('a').forEach(a=>track(a,'click',closeMenu));
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){closeMenu();menu.focus();}});

const io=new IntersectionObserver(entries=>{
 entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
},{threshold:.08,rootMargin:'0px 0px -30px 0px'});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

const tabs=[...document.querySelectorAll('.cap-tab')];
const panel=document.getElementById('cap-panel');
let capIndex=0,capAuto=true;
const arts=[...document.querySelectorAll('.company .art')];
function selectCap(i,focus=false){
 capIndex=i;
 const c=capabilities[i];
 tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;});
 panel.setAttribute('aria-labelledby','tab-'+i);
 panel.querySelector('.cap-owner').textContent=c.owner;
 panel.querySelector('h3').textContent=c.title;
 panel.querySelector('p').textContent=c.desc;
 const ul=panel.querySelector('ul');ul.replaceChildren();
 c.items.forEach(item=>{const li=document.createElement('li');li.textContent=item;const s=document.createElement('span');s.textContent='↗';s.setAttribute('aria-hidden','true');li.append(s);ul.append(li);});
 const visual=panel.querySelector('.cap-visual');
 visual.replaceChildren(arts[i%3].cloneNode(true));
 panel.classList.remove('changed');void panel.offsetWidth;panel.classList.add('changed');
 if(focus)tabs[i].focus();
}
tabs.forEach((t,i)=>{
 t.tabIndex=i===0?0:-1;
 track(t,'click',()=>{capAuto=false;selectCap(i);});
 track(t,'keydown',e=>{
  let n=null;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;
  if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
  if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;
  if(n!==null){e.preventDefault();capAuto=false;selectCap(n,true);}
 });
});
let capVisible=false;
new IntersectionObserver(es=>capVisible=es[0].isIntersecting,{threshold:.3}).observe(document.getElementById('capabilities'));
setInterval(()=>{if(capVisible&&capAuto&&!paused&&!document.hidden)selectCap((capIndex+1)%tabs.length);},5500);

if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.querySelectorAll('.tilt').forEach(card=>{
  track(card,'pointermove',e=>{
   if(paused)return;
   const r=card.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   card.style.setProperty('--x',x+'px');card.style.setProperty('--y',y+'px');
   if(document.body.dataset.dir!=='b'){
     const rx=(.5-y/r.height)*4,ry=(x/r.width-.5)*4;
     card.style.transform='perspective(1100px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-4px)';
   }
  });
  track(card,'pointerleave',()=>card.style.transform='');
 });
}

document.querySelectorAll('[data-topic]').forEach(b=>track(b,'click',()=>{
 document.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const topic=b.dataset.topic;
 const href='mailto:admin@toolsyourway.com?subject='+encodeURIComponent(topic==='General enquiry'?topic:'Enquiry about '+topic);
 document.getElementById('contact-mail').href=href;
 document.getElementById('contact-btn').href=href;
}));

const portrait=document.querySelector('.founder-portrait img');
const sections=[...document.querySelectorAll('main section[id]')];
let ticking=false;
function onScroll(){
 ticking=false;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.progress').style.transform='scaleX('+(max>0?scrollY/max:0)+')';
 let current='home';
 sections.forEach(s=>{if(s.getBoundingClientRect().top<180)current=s.id;});
 links.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+current));
 if(portrait&&!paused){
  const r=portrait.parentElement.getBoundingClientRect();
  if(r.bottom>0&&r.top<innerHeight){
   const p=(r.top+r.height/2-innerHeight/2)/(innerHeight+r.height);
   portrait.style.transform='translateY('+(-5+p*8)+'%)';
  }
 }
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
onScroll();

  return () => {
    life.dispose();
    document.body.classList.remove('paused');
  };
}
