function paintFrame(t){
 c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
 renderCanal(workshop.world,t);
 if(workshop.title)titlePage();
 else {if(!workshop.world.result)drawGhost(workshop);workshopHUD(workshop);}
}
function fitCanvas(){
 const scale=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.max(1,Math.round(1280*scale));canvas.height=Math.max(1,Math.round(720*scale));
}
const shot=new URLSearchParams(location.search).get('shot');
const frozen=['title','build','gust','win','collapse'].includes(shot);
fitCanvas();if(frozen)composeShot(shot);
paintFrame(workshop.world.time);window.__SHOT_READY=true;
window.addEventListener('resize',()=>{fitCanvas();paintFrame(workshop.world.time);});
if(!frozen){
 installInput();let last=performance.now(),carry=0,clock=0;
 function frame(now){
 const elapsed=Math.min(.06,(now-last)/1000);last=now;clock+=elapsed;
 workshop.messageTime=Math.max(0,workshop.messageTime-elapsed);
 if(workshop.running){carry+=elapsed;while(carry>=DT && workshop.running){
  step(workshop.world);carry-=DT;
  if(workshop.world.result){workshop.running=false;workshop.drag=null;workshop.world.grab=null;}
 }
 for(const ev of new Set(workshop.world.events))sound(ev);workshop.world.events.length=0;}
 else carry=0;
 paintFrame(workshop.world.result?workshop.world.time:clock);requestAnimationFrame(frame);
 }requestAnimationFrame(frame);
}
