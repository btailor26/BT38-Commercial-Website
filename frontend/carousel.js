(()=>{
// Manual navigation only. Commit once at gesture end, before changing the touched slide.
const carousel=document.querySelector('.carousel'),frame=document.getElementById('frame');
if(carousel&&frame){
 const slides=[...frame.querySelectorAll('.slide')],dots=[...carousel.querySelectorAll('.dot')];let i=0,start=null,suppressClick=false;
 function show(n){if(!slides.length)return;i=(n%slides.length+slides.length)%slides.length;slides.forEach((s,j)=>s.hidden=j!==i);dots.forEach((d,j)=>d.setAttribute('aria-current',String(j===i)));}
 dots.forEach((d,j)=>{d.addEventListener('click',()=>show(j));d.addEventListener('pointerup',e=>{if(e.isPrimary&&e.pointerType!=='mouse')show(j);});d.addEventListener('touchend',e=>{if(e.changedTouches.length===1){e.preventDefault();show(j);}},{passive:false});});
 function begin(kind,id,x,y,target){start=null;suppressClick=false;if(target.closest('input,textarea,select'))return;start={kind,id,x,y,dx:0,dy:0,vertical:false};}
 function move(kind,id,x,y){if(!start||start.kind!==kind||start.id!==id)return;start.dx=x-start.x;start.dy=y-start.y;if(Math.abs(start.dy)>20&&Math.abs(start.dy)>Math.abs(start.dx))start.vertical=true;}
 function end(kind,id,x,y,event){if(!start||start.kind!==kind||start.id!==id)return;move(kind,id,x,y);const gesture=start;start=null;if(!gesture.vertical&&Math.abs(gesture.dx)>45&&Math.abs(gesture.dx)>Math.abs(gesture.dy)*1.5){suppressClick=true;if(event.cancelable)event.preventDefault();show(i+(gesture.dx<0?1:-1));}}
 // Native touch events remain bound to the original target across text, links and images.
 // Do not consume touchmove: pan-y and the browser retain normal vertical scrolling/pinch zoom.
 // Touch and pointer streams share one state; only the stream owning it can finish.
 {
  frame.addEventListener('touchstart',e=>{if(e.touches.length!==1){start=null;return;}const t=e.changedTouches[0];begin('touch',t.identifier,t.clientX,t.clientY,e.target);},{passive:true});
  frame.addEventListener('touchmove',e=>{if(e.touches.length!==1){start=null;return;}for(const t of Array.from(e.changedTouches))move('touch',t.identifier,t.clientX,t.clientY);},{passive:true});
  frame.addEventListener('touchend',e=>{for(const t of Array.from(e.changedTouches))end('touch',t.identifier,t.clientX,t.clientY,e);},{passive:false});
  frame.addEventListener('touchcancel',()=>{start=null;},{passive:true});
 }
 frame.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){suppressClick=false;return;}if(!e.isPrimary){start=null;return;}begin('pointer',e.pointerId,e.clientX,e.clientY,e.target);});
 frame.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
 frame.addEventListener('pointermove',e=>move('pointer',e.pointerId,e.clientX,e.clientY));
 frame.addEventListener('pointerup',e=>end('pointer',e.pointerId,e.clientX,e.clientY,e));
 frame.addEventListener('pointercancel',()=>{if(start&&start.kind==='pointer')start=null;});
 carousel.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(i+(e.key==='ArrowRight'?1:-1));}});
 show(0);
}
})();
