'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const cfg=JSON.parse($('#page-config').textContent),cn=document.documentElement.lang.startsWith('zh');
 const translate=(en,zh)=>cn?zh:en;
 function legacy(){
   const key=location.hash.slice(1);
   if(Object.hasOwn(cfg.old,key)){
     const to=new URL(cfg.old[key],location.href);
     if(location.protocol==='file:'&&to.pathname.endsWith('/'))to.pathname+='index.html';
     if(to.href!==location.href)location.replace(to.href);
   }
 }
 if(location.protocol==='file:')all('a[href="./"]').forEach(a=>{a.href='index.html'});
 legacy();window.addEventListener('hashchange',legacy);
 const menu=on=>{
   $('header').classList.toggle('open',on);
   $('#menu').setAttribute('aria-expanded',String(on));
   $('#menu').setAttribute('aria-label',on?translate('Close menu','关闭菜单'):translate('Menu','菜单'));
 };
 $('#menu').onclick=()=>menu(!$('header').classList.contains('open'));
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&$('header').classList.contains('open')){menu(false);$('#menu').focus()}
 });
 document.addEventListener('click',e=>{
    if($('header').classList.contains('open')&&(!e.target.closest('header')||e.target.closest('a')))menu(false);
 });
 const press=(el,active)=>el.setAttribute('aria-pressed',String(active));
 function swipe(el,fn){
   if(!el)return;
   let touch;el.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
   el.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2)fn(dx>0?-1:1)},{passive:true});
 }
 const slides=all('.layer'),dots=all('[data-frame]');
 let frame=0;
 function move(n){
   if(!slides.length)return;
   frame=(n+slides.length)%slides.length;
   const img=slides[frame].querySelector('img');
   if(img)img.loading='eager';
   slides.forEach((el,i)=>el.classList.toggle('shown',frame===i));
   dots.forEach((el,i)=>press(el,frame===i));
 }
 function action(name,fn){const b=$('[data-act="'+name+'"]');if(b)b.onclick=fn}
 action('hero-next',()=>move(frame+1));action('hero-prev',()=>move(frame-1));
 dots.forEach((el,i)=>el.onclick=()=>move(i));swipe($('.hero'),i=>move(frame+i));
 const papers=all('[data-paper]');
 papers.forEach((b,i)=>b.onclick=()=>{
   all('#spot article').forEach((a,n)=>{a.hidden=i!==n});papers.forEach((item,n)=>press(item,i===n));
 });
 const thumbs=all('[data-figure]');
 thumbs.forEach((b,i)=>b.onclick=()=>{
   const src=b.querySelector('img'),big=$('.figure>img');
   big.src=src.src;big.alt=src.alt;thumbs.forEach((t,n)=>press(t,i===n));
 });
 const cats=all('[data-cat]'),tiles=all('.tile');
 if(!tiles.length)return;
 let active=tiles,idx=0,timer;
 cats.forEach(b=>b.onclick=()=>{
    active=tiles.filter(tile=>b.dataset.cat==='0'||tile.dataset.kind===b.dataset.cat);
    tiles.forEach(tile=>tile.parentElement.hidden=!active.includes(tile));
    cats.forEach(x=>press(x,x===b));
 });
 const modal=$('dialog'),play=$('[data-act="play"]');
 function pause(){
   clearInterval(timer);timer=0;
   play.setAttribute('aria-label',translate('Play','播放'));
   play.setAttribute('aria-pressed','false');
 }
 function show(n){
   idx=(n+active.length)%active.length;
   const item=active[idx],pic=item.querySelector('img')?.cloneNode(true);
   $('#photo').replaceChildren();if(pic){pic.loading='eager';$('#photo').append(pic)}
   $('#pic-title').textContent=item.querySelector('.tilelabel').textContent;
   $('#explain').replaceChildren(item.parentElement.querySelector('.image-desc').cloneNode(true));
   $('#count').textContent=(idx+1)+' / '+active.length;$('#controls').hidden=active.length<2;
   if(!modal.open)modal.showModal();
 }
 tiles.forEach(el=>el.onclick=()=>{pause();show(active.indexOf(el))});
 $('#close').onclick=()=>modal.close();modal.onclose=pause;
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 const step=n=>{pause();show(idx+n)};
 action('pic-prev',()=>step(-1));action('pic-next',()=>step(1));
 modal.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
 swipe($('#photo'),step);
 play.onclick=()=>{
   if(timer){pause();return}
   timer=setInterval(()=>show(idx+1),4500);
   play.setAttribute('aria-label',translate('Pause','暂停'));press(play,true);
 };
})();
