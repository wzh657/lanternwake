function burst(w,p,wet=false){
 for(let i=0;i<24;i++)w.particles.push({x:p.x,y:p.y,vx:(w.random()-.45)*210,vy:-40-w.random()*145,
 life:.65+w.random()*.6,size:1+w.random()*4,wet,color:wet?'#afe4ce':w.random()<.45?'#ffcb70':'#e67b4e'});
 w.events.push(wet?'splash':'snap');
}
function corners(b){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>point(b,{x:x*b.w/2,y:y*b.h/2}));
}
function submerged(b){
 if(b.r){const z=clamp((WATER-b.y)/b.r,-1,1);return (Math.acos(z)-z*Math.sqrt(1-z*z))/Math.PI;}
 const pts=corners(b),wet=[];
 for(let i=0;i<4;i++){const p=pts[i],q=pts[(i+1)%4];if(p.y>=WATER)wet.push(p);
 if((p.y>=WATER)!==(q.y>=WATER))wet.push({x:p.x+(q.x-p.x)*(WATER-p.y)/(q.y-p.y),y:WATER});}
 let area=0;for(let i=0;i<wet.length;i++){const p=wet[i],q=wet[(i+1)%wet.length];area+=(p.x-b.x)*(q.y-b.y)-(q.x-b.x)*(p.y-b.y);}
 return Math.abs(area)/(2*b.w*b.h);
}
function integrate(w,b){
 b.oldX=b.x;b.oldY=b.y;b.oldA=b.a;if(!b.im)return;
 const wet=submerged(b),wind=(10+6*Math.sin(w.time*1.7)+w.gust*135)*b.wind;
 function drag(v){return clamp(v*Math.abs(v)*.018,-Math.abs(v)/DT,Math.abs(v)/DT);}
 b.vx+=(wind*(1-wet)-drag(b.vx-17)*wet)*DT;
 b.vy+=(GRAVITY*(1-wet/b.density)-drag(b.vy)*wet-w.gust*b.wind*100*(1-wet))*DT;
 b.spin+=(wind*.002*Math.cos(b.a)-b.spin*(.6+wet*3))*DT;
 if(w.grab?.b===b){const g=w.grab,p=point(b,g.u);const fx=(g.x-p.x)*55-b.vx*7,fy=(g.y-p.y)*55-b.vy*7;
 b.vx+=fx*DT;b.vy+=fy*DT;b.spin+=clamp(((p.x-b.x)*fy-(p.y-b.y)*fx)*b.ii*b.mass,-65,65)*DT;}
 b.x+=b.vx*DT;b.y+=b.vy*DT;b.a+=b.spin*DT;
 b.wasSubmerged=wet>0;
}
function moveBody(b,x,y,torque,k){if(!b||!b.im)return;b.x+=x*k*b.im;b.y+=y*k*b.im;b.a+=torque*k*b.ii;}
function constrain(w,j){
 const p=point(j.a,j.u),q=point(j.b,j.v),d=distance(p,q),error=d-j.len;
 if(error<.0001)return;
 const nx=(q.x-p.x)/d,ny=(q.y-p.y)/d;
 const ra=j.a?(p.x-j.a.x)*ny-(p.y-j.a.y)*nx:0,rb=j.b?(q.x-j.b.x)*ny-(q.y-j.b.y)*nx:0;
 const inv=(j.a?.im||0)+(j.b?.im||0)+ra*ra*(j.a?.ii||0)+rb*rb*(j.b?.ii||0);
 if(!inv)return;
 const k=error/inv;
 if(k/(DT*DT)>j.limit && w.time>(j.lastCreak||0)+1){w.events.push('creak');j.lastCreak=w.time;}
 if(k/(DT*DT)>j.limit*4){j.broken=true;burst(w,p);w.snaps++;return;}
 moveBody(j.a,nx,ny,ra,k*.85);moveBody(j.b,nx,ny,rb,-k*.85);
}
function contact(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(a.r&&b.r){const d=Math.hypot(dx,dy),depth=a.r+b.r-d;if(depth<=0)return;
 const nx=d?dx/d:0,ny=d?dy/d:1;return {nx,ny,depth,x:a.x+nx*a.r,y:a.y+ny*a.r};}
 if(b.r&&!a.r){const c=contact(b,a);if(c){c.nx*=-1;c.ny*=-1;}return c;}
 if(a.r){const l=local(b,a),q={x:clamp(l.x,-b.w/2,b.w/2),y:clamp(l.y,-b.h/2,b.h/2)};
 let nx=q.x-l.x,ny=q.y-l.y,d=Math.hypot(nx,ny),depth=a.r-d;
 if(depth<=0)return;if(d){nx/=d;ny/=d;}else if(b.w/2-Math.abs(l.x)<b.h/2-Math.abs(l.y)){nx=-Math.sign(l.x||1);depth+=b.w/2-Math.abs(l.x);}
 else {ny=-Math.sign(l.y||1);depth+=b.h/2-Math.abs(l.y);}
 const n=rotate(nx,ny,b.a);return {nx:n.x,ny:n.y,depth,x:a.x+n.x*a.r,y:a.y+n.y*a.r};}
 const av=corners(a),bv=corners(b);let depth=Infinity,n;
 for(const angle of [a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2]){
 const x=Math.cos(angle),y=Math.sin(angle),pa=av.map(p=>p.x*x+p.y*y),pb=bv.map(p=>p.x*x+p.y*y);
 const overlap=Math.min(Math.max(...pa)-Math.min(...pb),Math.max(...pb)-Math.min(...pa));if(overlap<=0)return;
 if(overlap<depth){depth=overlap;const sign=dx*x+dy*y>=0?1:-1;n={x:x*sign,y:y*sign};}}
 const support=(pts,sign)=>{const ds=pts.map(p=>(p.x*n.x+p.y*n.y)*sign),top=Math.max(...ds);return pts.filter((_,i)=>ds[i]>top-.45);};
 const sa=support(av,1),sb=support(bv,-1),face=sa.length<sb.length?sa:sb.length<sa.length?sb:(a.w<b.w?sa:sb);
 return {nx:n.x,ny:n.y,depth,x:face.reduce((v,p)=>v+p.x,0)/face.length,y:face.reduce((v,p)=>v+p.y,0)/face.length};
}
function collide(a,b){
 const c=contact(a,b);if(!c)return;
 const {nx,ny,x,y,depth}=c, ra=(x-a.x)*ny-(y-a.y)*nx,rb=(x-b.x)*ny-(y-b.y)*nx;
 const inv=a.im+b.im+ra*ra*a.ii+rb*rb*b.ii;if(!inv)return;
 const k=.78*Math.max(0,depth-.08)/inv;
 moveBody(a,nx,ny,ra,-k);moveBody(b,nx,ny,rb,k);
 // Static friction opposes tangential travel at the contact patch.
 const ta=(x-a.x)*nx+(y-a.y)*ny,tb=(x-b.x)*nx+(y-b.y)*ny;
 const slide=((b.vx-a.vx)*-ny+(b.vy-a.vy)*nx+b.spin*tb-a.spin*ta)*DT;
 const f=clamp(slide/(a.im+b.im+ta*ta*a.ii+tb*tb*b.ii),-k*.45,k*.45);
 moveBody(a,-ny,nx,ta,f);moveBody(b,-ny,nx,tb,-f);
}
const walls=[[-420,585,1200,300],[1700,585,1200,300],[640,617,2600,120],[-60,350,120,850],[1340,350,120,850]].map(([x,y,w,h])=>({x,y,w,h,a:0,im:0,ii:0,vx:0,vy:0,spin:0}));
function step(w){
 if(w.result)return;
 const phase=Math.floor((w.time+DT)/3);
 if(phase!==Math.floor(w.time/3))w.gust=1.35;
 w.time+=DT;w.gust=Math.max(0,w.gust-DT);for(const b of w.bodies)integrate(w,b);
 const pairs=[],links=new Set(),key=(a,b)=>Math.min(a.id,b.id)*100000+Math.max(a.id,b.id);
 for(const j of w.joints)if(j.a&&j.b)links.add(key(j.a,j.b));
 for(let i=0;i<w.bodies.length;i++){const a=w.bodies[i],ar=a.r||Math.hypot(a.w,a.h)/2;
 for(let k=i+1;k<w.bodies.length;k++){const b=w.bodies[k];if(links.has(key(a,b))||a.nodes?.some(n=>b.nodes?.includes(n)))continue;
 if(distance(a,b)<ar+(b.r||Math.hypot(b.w,b.h)/2)+3)pairs.push([a,b]);}
 for(const b of walls)if(Math.abs(a.x-b.x)<ar+b.w/2+3&&Math.abs(a.y-b.y)<ar+b.h/2+3)pairs.push([a,b]);}
 for(let i=0;i<9;i++){
 for(const [a,b] of pairs)collide(a,b);
 for(const j of w.joints)if(!j.broken)constrain(w,j);
 }
 w.joints=w.joints.filter(j=>!j.broken);
 for(const b of w.bodies)if(b.im){b.vx=clamp((b.x-b.oldX)/DT,-950,950)*.997;b.vy=clamp((b.y-b.oldY)/DT,-950,950)*.997;b.spin=clamp((b.a-b.oldA)/DT,-12,12)*.993;}
 w.ripples=w.ripples.filter(r=>w.time-r.t<.85);
 for(const b of w.bodies){
 if(!b.im||w.time<(b.nextSplash||0))continue;
 const bottom=b.r?{x:b.x,y:b.y+b.r}:corners(b).reduce((a,p)=>a.y>p.y?a:p);
 if(b.wasSubmerged===(bottom.y>WATER)||bottom.x<180||bottom.x>1100)continue;
 w.ripples.push({x:bottom.x,t:w.time});burst(w,{x:bottom.x,y:WATER},true);
 b.nextSplash=w.time+.25;
 }
 for(const b of w.bodies)if(b.type==='Lantern'&&Math.hypot(b.vx,b.vy)>65){
 if(!b.trail)b.trail=[];b.trail.push({x:b.x,y:b.y,t:w.time});if(b.trail.length>24)b.trail.shift();
 }
 for(const p of w.particles){p.x+=p.vx*DT;p.y+=p.vy*DT;p.vy+=230*DT;p.life-=DT;}
 w.particles=w.particles.filter(p=>p.life>0);
 const state=lanternState(w);
 if(state==='dipped')w.result='LOSE';
 else if(state==='held'){
  w.held=Math.min(HOLD_GOAL,w.held+DT);
  if(w.held>=HOLD_GOAL)w.result='WIN';
 }else w.held=0;
}
