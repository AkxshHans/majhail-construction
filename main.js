(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasG=!!(window.gsap&&window.ScrollTrigger);
var loader=$('.loader');

/* menu */
var burger=$('.burger'), menu=$('#menu');
function setMenu(o){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}
burger.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});

/* compare sliders */
$$('.cmp-box input').forEach(function(r){r.addEventListener('input',function(){r.parentNode.style.setProperty('--x',r.value+'%')})});

/* filters + lightbox */
var tiles=$$('.tile');
$$('.filters button').forEach(function(b){b.addEventListener('click',function(){
  $$('.filters button').forEach(function(x){x.classList.toggle('on',x===b)});
  tiles.forEach(function(t){t.classList.toggle('off',b.dataset.f!=='all'&&t.dataset.cat!==b.dataset.f)});
  if(hasG){ScrollTrigger.refresh(); if(!reduce) gsap.fromTo(tiles.filter(function(t){return !t.classList.contains('off')}),{opacity:0,y:30},{opacity:1,y:0,stagger:.04,duration:.6})}
})});
var lb=$('.lightbox'), cur=0, shown=[];
function show(i){cur=(i+shown.length)%shown.length;var t=shown[cur],im=$('img',lb);im.src=$('img',t).src;im.alt=t.dataset.title;$('figcaption',lb).textContent=t.dataset.title}
tiles.forEach(function(t){t.addEventListener('click',function(){shown=tiles.filter(function(x){return !x.classList.contains('off')});show(shown.indexOf(t));lb.showModal()})});
$('.lb-x').onclick=function(){lb.close()};$('.lb-p').onclick=function(){show(cur-1)};$('.lb-n').onclick=function(){show(cur+1)};
lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});

/* enquiry -> email */
$('.c-form').addEventListener('submit',function(e){
  e.preventDefault();var f=e.target;
  var svc=$$('input[name=svc]:checked',f).map(function(x){return x.value}).join(', ');
  var body='Name: '+f.elements.name.value+'\nPhone: '+f.phone.value+'\nWork needed: '+(svc||'not selected')+'\n\n'+f.msg.value;
  location.href='mailto:info@majhailconstruction.ca?subject='+encodeURIComponent('Renovation enquiry from '+f.elements.name.value)+'&body='+encodeURIComponent(body);
});

/* video */
var video=$('.walk video'), play=$('.play'), playing=false;
video.muted=true;
function prime(){var p=video.play();if(p&&p.then)p.then(function(){if(!playing)video.pause()}).catch(function(){})}
addEventListener('touchstart',prime,{once:true,passive:true});
play.addEventListener('click',function(){
  playing=!playing;
  if(playing){video.loop=true;video.play()}else video.pause();
  play.firstChild.textContent=playing?'Pause the video ':'Play the video ';
});
var word=$('.walk-word'), note=$('.walk-note'), bar=$('.phone-bar');
function walkState(t){
  var now=t>=6.15, d=video.duration||18.48;
  word.textContent=now?'Now':'Then';word.classList.toggle('now',now);
  note.textContent=now?'Glass shower, floating vanity and a lit mirror.':'Square tile, a tub and a curtain.';
  bar.style.transform='scaleX('+Math.min(1,t/d)+')';
}
video.addEventListener('timeupdate',function(){if(playing||reduce)walkState(video.currentTime)});

/* job videos: play while on screen, tap to pause or resume */
$$('.job').forEach(function(card){
  var v=$('video',card),b=$('.job-btn',card),tag=$('.job-tag',card),held=false,name=v.getAttribute('aria-label');
  v.muted=true;
  function go(){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  v.addEventListener('play',function(){card.classList.add('on');b.setAttribute('aria-label','Pause video: '+name)});
  v.addEventListener('pause',function(){card.classList.remove('on');b.setAttribute('aria-label','Play video: '+name)});
  if(tag)v.addEventListener('timeupdate',function(){var a=v.currentTime>=+v.dataset.after;tag.textContent=a?'After':'Before';tag.classList.toggle('after',a)});
  b.addEventListener('click',function(){if(v.paused){held=false;go()}else{held=true;v.pause()}});
  new IntersectionObserver(function(e){
    if(!e[0].isIntersecting)v.pause();else if(!held&&!reduce)go();
  },{threshold:.5}).observe(card);
});

/* reviews: change every 3 seconds, hold on hover, focus or pause */
(function(){
  var revs=$$('.rev'),dots=$$('.rev-dot'),btn=$('.rev-pause'),box=$('.reviews'),i=0,stop=reduce,hover=false,timer;
  function show(n){i=(n+revs.length)%revs.length;revs.forEach(function(r,k){r.classList.toggle('on',k===i)});dots.forEach(function(d,k){d.classList.toggle('on',k===i)})}
  function run(){clearInterval(timer);if(!stop)timer=setInterval(function(){if(!hover)show(i+1)},3000);btn.textContent=stop?'Play':'Pause'}
  dots.forEach(function(d,k){d.addEventListener('click',function(){show(k);run()})});
  btn.addEventListener('click',function(){stop=!stop;run()});
  var s=$('.rev-stack');s.addEventListener('mouseenter',function(){hover=true});s.addEventListener('mouseleave',function(){hover=false});
  run();
})();

function done(){if(loader){loader.style.display='none';loader=null}}
if(!hasG||reduce){done();if(reduce){video.controls=true}return}
gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('pinned');

/* smooth scroll */
var lenis=null;
if(window.Lenis){
  lenis=new Lenis({lerp:.11});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
  var el=$(a.getAttribute('href'));if(!el)return;e.preventDefault();setMenu(false);
  if(lenis)lenis.scrollTo(el,{offset:a.getAttribute('href')==='#contact'?-60:0,duration:1.4});else el.scrollIntoView({behavior:'smooth'});
})});

gsap.to('.progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});

/* intro */
gsap.set('.ln>span',{yPercent:110});
gsap.timeline({delay:1})
  .to(loader,{yPercent:-100,duration:.8,ease:'power4.inOut',onComplete:done})
  .to('.ln>span',{yPercent:0,duration:1,stagger:.1,ease:'power4.out'},'-=.35')
  .from('.hero-copy .kicker,.hero-copy .lead,.hero-copy .actions',{opacity:0,y:24,stagger:.1,duration:.7},'-=.7')
  .from('.h-img',{scale:1.35,duration:1.6,ease:'power3.out'},'-=1.3')
  .from('.hero-float',{opacity:0,y:80,stagger:.15,duration:.9},'-=1.1');

var mm=gsap.matchMedia();

/* hero: the house-shaped window opens to the full screen */
mm.add('(min-width: 901px)',function(){
  var from=[54,38,74,17,82,25,82,20,87,20,87,31,94,38,94,93,54,93];
  var to  =[0,0,50,0,66,0,66,0,76,0,76,0,100,0,100,100,0,100];
  var house=$('.hero-house'), st={p:0};
  function draw(){var s=[];for(var i=0;i<from.length;i+=2){
    s.push((from[i]+(to[i]-from[i])*st.p)+'% '+(from[i+1]+(to[i+1]-from[i+1])*st.p)+'%')}
    house.style.clipPath='polygon('+s.join(',')+')'}
  var tl=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom bottom',scrub:.4}});
  tl.to(st,{p:1,duration:.65,ease:'power2.inOut',onUpdate:draw},0)
    .fromTo('.h-img',{scale:1.12},{scale:1,duration:.75,immediateRender:false},0)
    .to('.hero-copy',{y:-120,opacity:0,duration:.3},0)
    .to('.f1',{y:'-90vh',duration:.6},0).to('.f2',{y:'-60vh',duration:.6},0)
    .to('.hero-lines',{scale:1.25,duration:.65},0)
    .to('.hero-end',{opacity:1,duration:.15},.62)
    .to({}, {duration:.2});
  return function(){house.style.clipPath=''};
});
mm.add('(max-width: 900px)',function(){
  gsap.fromTo('.hero-house .h-img',{yPercent:-6,scale:1.14},{yPercent:6,scale:1.14,ease:'none',immediateRender:false,scrollTrigger:{trigger:'.hero-house',start:'top bottom',end:'bottom top',scrub:true}});
});

/* services: sideways travel on wide, tall screens */
mm.add('(min-width: 901px) and (min-height: 620px)',function(){
  document.documentElement.classList.add('hz');
  var track=$('.svc-track'), dist=function(){return Math.max(0,track.scrollWidth-innerWidth)};
  var tl=gsap.timeline({scrollTrigger:{trigger:'.svc-pin',start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.5,invalidateOnRefresh:true,refreshPriority:2}});
  tl.to(track,{x:function(){return -dist()},ease:'none'},0).to('.svc-bar i',{scaleX:1,ease:'none'},0);
  return function(){document.documentElement.classList.remove('hz')};
});

/* marquee drifts, and leans with scroll speed */
var track=$('.m-track'), x=0;
gsap.ticker.add(function(){
  var v=lenis?lenis.velocity:0, w=track.scrollWidth/3;
  x-=.7+Math.min(Math.abs(v)*.25,9);if(x<=-w)x+=w;
  track.style.transform='translate3d('+x+'px,0,0) skewX('+Math.max(-8,Math.min(8,-v*.2))+'deg)';
});

/* statement: words ink in as you read */
var st=$('[data-words]');
Array.prototype.slice.call(st.childNodes).forEach(function(n){
  function wrap(node){var f=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(function(w){
    if(!w.trim()){f.appendChild(document.createTextNode(w));return}
    var s=document.createElement('span');s.className='w';s.textContent=w;f.appendChild(s)});node.parentNode.replaceChild(f,node)}
  if(n.nodeType===3)wrap(n);else if(n.tagName==='EM')wrap(n.firstChild);
});
gsap.fromTo($$('.w,.pill',st),{opacity:.12},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:st,start:'top 82%',end:'bottom 52%',scrub:true}});

/* headings and blocks arrive */
$$('[data-lines]').forEach(function(h){gsap.from(h,{clipPath:'inset(0 0 100% 0)',y:40,duration:1,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 88%',once:true}})});
$$('.cmp-box,.phone').forEach(function(el){gsap.from(el,{clipPath:'inset(100% 0 0 0)',duration:1.1,ease:'power4.out',clearProps:'clipPath',scrollTrigger:{trigger:el,start:'top 85%',once:true}})});
ScrollTrigger.batch('.tile',{start:'top 92%',once:true,onEnter:function(b){gsap.fromTo(b,{opacity:0,y:50},{opacity:1,y:0,stagger:.08,duration:.8,ease:'power3.out'})}});

/* then & now: the new room rises inside the logo's roofline */
var pairs=$$('.pair'), label=$('.tn-label span'), state=$('.tn-state'), roof=$('.roofline'), meter=$('.tn-state u'), frame=$('.tn-frame');
function thenNow(p){
  var n=pairs.length, seg=Math.min(n-1,Math.floor(p*n)), local=p*n-seg;
  var k=Math.max(0,Math.min(1,(local-.2)/.62));
  pairs.forEach(function(pr,i){
    pr.style.visibility=i===seg?'visible':'hidden';
    var q=i===seg?k:0, apex=100-q*124;
    $('.now-clip',pr).style.clipPath='polygon(0 '+(apex+22)+'%,50% '+apex+'%,100% '+(apex+22)+'%,100% 122%,0 122%)';
  });
  var apex=100-k*124;
  roof.style.top=apex+'%';roof.style.opacity=(k>0&&k<1)?1:0;
  label.textContent=pairs[seg].dataset.label;
  state.classList.toggle('is-now',k>.55);meter.style.transform='scaleX('+k+')';
}
thenNow(0);
ScrollTrigger.create({trigger:'.thennow',start:'top top',end:'bottom bottom',onUpdate:function(s){thenNow(s.progress)},onRefresh:function(s){thenNow(s.progress)}});

/* walkthrough: scroll is the playhead */
var target=0;
ScrollTrigger.create({trigger:'.walk',start:'top top',end:'bottom bottom',onUpdate:function(s){
  if(playing){playing=false;video.pause();play.firstChild.textContent='Play the video '}
  target=s.progress*((video.duration||18.48)-.1);walkState(target);
}});
gsap.ticker.add(function(){
  if(playing||video.readyState<1||video.seeking)return;
  if(Math.abs(video.currentTime-target)>.04)video.currentTime=target;
});

gsap.from('.p-line u',{scaleX:0,ease:'none',scrollTrigger:{trigger:'.process ol',start:'top 80%',end:'top 35%',scrub:true}});
gsap.from('.f-word',{yPercent:40,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});

/* magnetic buttons */
if(matchMedia('(pointer:fine)').matches)$$('[data-mag]').forEach(function(b){
  b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.3,duration:.4})});
  b.addEventListener('pointerleave',function(){gsap.to(b,{x:0,y:0,duration:.6,ease:'elastic.out(1,.4)'})});
});

addEventListener('load',function(){ScrollTrigger.sort();ScrollTrigger.refresh()});
})();
