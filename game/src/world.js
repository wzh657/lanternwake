function canal(seed=714){
 return {bodies:[],joints:[],particles:[],ripples:[],random:seeded(seed),time:0,gust:0,snaps:0,held:0,next:1,events:[],grab:null};
}
function piece(w,type,x,y,options={}){
 const m=materials[type], b={type,x,y,a:0,vx:0,vy:0,spin:0,id:w.next++, ...m,...options};
 const area=b.r?Math.PI*b.r*b.r:b.w*b.h;
 b.mass=area*b.density/500;b.im=b.fixed?0:1/b.mass;
 b.ii=b.im/(b.r?b.r*b.r/2:(b.w*b.w+b.h*b.h)/12);
 w.bodies.push(b);return b;
}
function tie(w,kind,a,b,p,q=p,slack=0){
 const j={kind,a,b,u:local(a,p),v:local(b,q),len:kind==='Rope'?distance(p,q)+slack:0,
 limit:Math.min(a?.strength??Infinity,b?.strength??Infinity)};
 w.joints.push(j);return j;
}
function beam(w,p,q,type='Bamboo',h=13){
 return piece(w,type,(p.x+q.x)/2,(p.y+q.y)/2,{w:distance(p,q)+8,h,a:Math.atan2(q.y-p.y,q.x-p.x)});
}
function buildBarge(w){
 const deck=piece(w,'Bamboo',875,476,{w:133,h:13});
 for(const x of [826,920]){
 const b=piece(w,'Barrel',x,497);tie(w,'Pin',deck,b,{x,y:483});}
 const sail=piece(w,'Sail',866,440,{w:67,h:59,a:-.09});
 tie(w,'Pin',deck,sail,{x:860,y:470});tie(w,'Rope',deck,sail,{x:931,y:473},{x:892,y:414},4);
 return deck;
}
function festivalPier(seed=714){
 const w=canal(seed);
 // A tied arch of two laminated chords, with each triangular bay hinged at its corners.
 const xs=[158,318,476,640,804,962,1122],ys=[424,363,291,312,291,363,424];
 const upper=xs.map((x,i)=>({x,y:ys[i]}));
 const lower=xs.map((x,i)=>({x,y:ys[i]+(i===0||i===6?0:37)}));
 const nodes=new Map();
 function chord(p,q,h,type){
 const b=beam(w,p,q,type,h);
 b.nodes=[p.x+","+p.y,q.x+","+q.y];
 for(const n of [p,q]){
 const key=n.x+','+n.y;
 if(nodes.has(key))tie(w,'Pin',nodes.get(key),b,n);
 else nodes.set(key,b);
 }return b;
 }
 for(let i=0;i<6;i++){
 chord(upper[i],upper[i+1],15,'Bamboo');chord(lower[i],lower[i+1],10,'Bamboo');
 if(i>0)chord(upper[i],lower[i],8,'Iron');
 if(i>0&&i<5)chord(lower[i],upper[i+1],7,'Bamboo');
 }
 for(const n of ringPoints)tie(w,'Pin',nodes.get(n.x+','+n.y),null,n);
 for(let i=1;i<6;i++){
 const p=lower[i],gold=i===3,r=gold?32:18;
 const b=piece(w,'Lantern',p.x,p.y+(gold?72:57),{r,gold});
 tie(w,'Rope',nodes.get(p.x+','+p.y),b,p,{x:b.x,y:b.y-r},1);
 }
 buildBarge(w);return w;
}
function clearCanal(){const w=canal();piece(w,'Lantern',368,358,{gold:true,r:32});return w;}
function lanternState(w){
 const b=w.bodies.find(v=>v.gold);
 if(!b)return 'adrift';if(b.y+b.r>WATER)return 'dipped';
 const seen=new Set([b]),queue=[b];
 while(queue.length){const body=queue.pop();if(body.fixed)return 'held';
 for(const j of w.joints){if(j.a!==body&&j.b!==body)continue;const other=j.a===body?j.b:j.a;
 if(!other)return 'held';if(!seen.has(other)){seen.add(other);queue.push(other);}}}
 return 'adrift';
}
function stormPier(seed){
 const w=festivalPier(seed);w.gust=1.2;
 // The left mooring and the windward bay give way under the gust.
 for(const j of w.joints){
 const p=point(j.a,j.u);
 if((!j.b&&p.x<200)||Math.abs(p.x-804)<1||j.b?.gold||j.b?.type==='Sail')j.limit=2;
 }
 for(const b of w.bodies){
 if(b.nodes&&b.x<480)b.vx=155;
 if(b.gold){b.vx=175;b.vy=155;}
 if(b.type==='Sail'){b.spin=-5;b.vy=-120;}
 }
 return w;
}
