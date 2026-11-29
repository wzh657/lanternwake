function composeShot(scene){
 const s=workshop;
 s.title=scene==='title';
 s.world=scene==='collapse'?stormPier(714):dockCrane(scene==='gust');
 s.overUI=scene!=='build';
 if(scene==='build'){
  buildBarge(s.world);
  selectTool('Sail');
  s.drag={x:830,y:257};
  moveCursor(1011,341);
  return;
 }
 if(s.title)return;
 const w=s.world;
 if(scene==='gust')w.gust=1.4;
 const frames=scene==='gust'?62:1000;
 for(let i=0;i<frames && !w.result;i++)step(w);
 s.running=!w.result;
 w.events.length=0;
}

function dockCrane(left){
 const w=canal();
 const x=left?158:1122,dir=left?1:-1;
 const foot={x,y:424}, crown={x,y:359},tip={x:x+dir*178,y:270};
 const post=piece(w,'Post',x,396,{fixed:true,a:-Math.PI/2});
 const spar=beam(w,foot,tip);
 const stay=beam(w,crown,tip,'Iron');
 tie(w,'Pin',post,spar,foot);
 tie(w,'Pin',post,stay,crown);
 tie(w,'Pin',spar,stay,tip);
 const lamp=piece(w,'Lantern',tip.x,391,{gold:true,r:32});
 tie(w,'Rope',spar,lamp,tip,{x:lamp.x,y:lamp.y-30},3);
 if(left)lamp.vx=260;
 return w;
}
