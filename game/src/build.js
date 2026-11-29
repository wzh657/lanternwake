function buildUp(){
 const s=workshop;s.world.grab=null;if(!s.drag)return;
 const b=previewPart();s.drag=null;if(!b)return;
 if(b.type==='Post'){if(!(b.x<=172||b.x>=1108)){notifyBuild('Posts need stone underfoot.');return;}b.fixed=true;}
 piece(s.world,b.type,b.x,b.y,b);sound(b.type);
}
const workshop={world:clearCanal(),title:true,running:false,tool:'Bamboo',cursor:{x:591,y:235},angle:0,length:130,drag:null,first:null,message:'',messageTime:0,overUI:false};
const hints={Bamboo:'Drag between two ends to lay bamboo.',Iron:'Drag between two ends to lay iron.',Sail:'Drag to stretch a paper sail.',Barrel:'Place a barrel under a deck for buoyancy.',Lantern:'Place a lantern, then hang it with rope.',Post:'Plant a piling on either stone dock.',Rope:'Choose two parts or a dock ring.',Pin:'Click where two parts or a dock ring overlap.',Erase:'Choose a joint or part to remove.',Grab:'Drag a part to move it or tug a running span.'};
function notifyBuild(s){workshop.message=s;workshop.messageTime=3;}
function selectTool(name){workshop.tool=name;workshop.first=null;workshop.drag=null;workshop.world.grab=null;workshop.messageTime=0;}
function loadPier(clear=false){workshop.world=clear?clearCanal():festivalPier();workshop.running=false;selectTool('Bamboo');notifyBuild(clear?'Canal cleared. Moor the gold lantern.':'Festival pier placed.');}
function hitParts(p){return workshop.world.bodies.filter(b=>{const l=local(b,p);return b.r?Math.hypot(l.x,l.y)<b.r+5:Math.abs(l.x)<=b.w/2+5&&Math.abs(l.y)<=b.h/2+5;}).reverse();}
function attachment(p){const ring=ringPoints.find(r=>distance(r,p)<12);if(ring)return {b:null,p:ring};const b=hitParts(p)[0];return b?{b,p:{...p}}:null;}
function eraseAt(p,fallback=false){
 const w=workshop.world;
 const j=w.joints.find(j=>{const a=point(j.a,j.u),b=point(j.b,j.v);
 if(j.kind==='Pin')return distance(a,p)<7;
 const sag=.49*Math.sqrt(Math.max(0,j.len*j.len-distance(a,b)**2));let prev=a;
 for(let i=1;i<=8;i++){const t=i/8,q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t+2*t*(1-t)*sag};if(segmentDistance(p,prev,q)<5)return true;prev=q;}return false;});
 if(j){w.joints=w.joints.filter(o=>o!==j);sound('Rope');return;}
 const b=hitParts(p)[0]||(fallback?w.bodies.at(-1):null);
 if(b?.gold){notifyBuild('The ceremonial lantern stays in the canal.');return;}
 if(b){w.bodies=w.bodies.filter(o=>o!==b);w.joints=w.joints.filter(j=>j.a!==b&&j.b!==b);workshop.first=null;sound('Bamboo');}
}
function previewPart(){
 const s=workshop,p=s.cursor,m=materials[s.tool];if(!m)return;
 let opts={...m,x:p.x,y:p.y,a:s.angle,type:s.tool};
 if(s.tool==='Post')return {...opts,a:-Math.PI/2,y:435-m.w/2};
 if(m.r)return opts;
 opts.w=s.length;
 if(s.drag&&distance(s.drag,p)>7){const a=Math.atan2(p.y-s.drag.y,p.x-s.drag.x),w=clamp(distance(s.drag,p),30,230);
 opts={...opts,x:s.drag.x+Math.cos(a)*w/2,y:s.drag.y+Math.sin(a)*w/2,w,a};}
 return opts;
}
function buildDown(grab=false){
 const s=workshop,w=s.world,p=s.cursor,tool=grab?'Grab':s.tool,hits=hitParts(p);
 if(tool==='Grab'){if(hits[0]&&!hits[0].fixed){w.grab={b:hits[0],u:local(hits[0],p),...p};sound('creak');}return;}
 if(tool==='Erase'){eraseAt(p);return;}
 if(tool==='Pin'){
 const ring=ringPoints.find(r=>distance(r,p)<13);
 if(hits[0]&&(ring||hits[1])){const other=ring?null:hits[1];tie(w,'Pin',hits[0],other,ring||p);sound('Pin');}
 else notifyBuild('Pin at an overlap or brass dock ring.');return;}
 if(tool==='Rope'){
 const end=attachment(p);if(!end){notifyBuild('Aim at a part or brass ring.');return;}
 if(!s.first){s.first={b:end.b,u:local(end.b,end.p)};notifyBuild('Now choose the far end.');}
 else if(s.first.b!==end.b){tie(w,'Rope',s.first.b,end.b,point(s.first.b,s.first.u),end.p,5);s.first=null;sound('Rope');}return;}
 s.drag={...p};
}
function moveCursor(x,y){const s=workshop;s.cursor={x:clamp(x,0,1280),y:clamp(y,0,720)};
 const g=s.world.grab;if(g){g.x=x;g.y=y;if(!s.running){const p=point(g.b,g.u);g.b.x+=x-p.x;g.b.y+=y-p.y;}}}
function gust(){workshop.world.gust=1.15;workshop.running=true;sound('gust');}
