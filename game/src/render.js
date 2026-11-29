function renderCanal(w,t){
 if(!landscape)landscape=paintLandscape();c.drawImage(landscape,0,0);
 festoon(-70,105,260,-12,36);festoon(891,-17,1360,85,42);
 for(const b of w.bodies.filter(b=>b.type==='Lantern')){
 for(const p of b.trail||[]){
 const age=w.time-p.t;if(age>.27)continue;
 const fade=age/.27;ellipse(p.x,p.y,2.8-fade,1.8,'rgba(255,214,130,'+(.32*(1-fade))+')');
 rect(p.x-3,WATER+5+fade*12,6+fade*6,1.4,'rgba(255,202,111,'+(.6*(1-fade))+')');}
 c.save();c.beginPath();c.rect(180,WATER,920,110);c.clip();
 c.translate(b.x,WATER+clamp((WATER-b.y)*.19,4,29));c.scale(b.r*.98,b.r*1.8);
 halo(0,0,1,b.gold?'#ffcc68c9':'#ffb55294');c.restore();
 const r=seeded(b.id*143);for(let i=0;i<55;i++){const y=WATER+r()*105,x=b.x+(r()-.5)*(7+(y-WATER)*.48)+4*Math.sin(y*.21+t*2);
 rect(x,y,r()*17+2,1+r()*1.2,b.gold?'#f2c57394':'#f7a05e88');}}
 for(let i=0;i<32;i++){const x=(i*137+t*(2+i%3))%1280,y=509+i*13%86;
 ellipse(x,y,3.9,1.1,i%3?'#c78c78':'#94ac82');line(x+5,y+1,x+13,y+1,'#abc1a04d');}
 dock(0);dock(1100);
 for(const p of ringPoints){rect(p.x-4,p.y,8,12,'#514e41');ellipse(p.x,p.y,9,10,'#dab77b');ellipse(p.x,p.y,5.7,6.5,'#24383b');}
 for(const j of w.joints)if(j.kind==='Rope')ropeCurve(j);
 for(const b of w.bodies)if(b.nodes&&b.h===10){
 c.save();c.translate(b.x,b.y);c.rotate(b.a);
 for(let i=-2;i<=2;i++){const x=i*b.w*.165,y=b.h/2,drift=Math.sin(i+b.id+t*2)*(1+w.gust*5)+w.gust*8;
 path([[x-4,y],[x+5,y],[x+drift+3,y+14],[x+drift,y+11],[x+drift-3,y+15]],i%2?'#b75d43':'#d6b166');}
 c.restore();
 }
 for(const b of w.bodies)drawMaterial(b,t);
 for(const j of w.joints)if(j.kind==='Pin'){
 const p=point(j.a,j.u);ellipse(p.x,p.y,4.6,4.6,'#604e35');ellipse(p.x-.5,p.y-.7,2.8,2.8,'#f2cf88');}
 rect(180,WATER,920,120,'#46898621');
 if(w.gust>0){const r=seeded(344);for(let i=0;i<35;i++){
 const x=(r()*1410+t*370)%1410-100,y=125+r()*395,len=42+r()*102;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.6,y-9,x+len,y-14);c.lineWidth=2+r()*2;c.strokeStyle='#d6e2ca9c';c.stroke();}}
 if(w.result==='LOSE'){
  const lamp=w.bodies.find(b=>b.gold);
  for(const side of [-1,1]){
   c.save();c.translate(lamp.x,WATER);c.scale(side,1);
   path([[8,3],[24,-4],[44,-25],[39,-12],[63,-20],[49,-6],[73,-7],[53,1],[32,5]],'#b7e2cc');
   ellipse(53,-29,3,4,'#dbedde');ellipse(66,-17,4,2,'#dbedde');
   c.restore();
  }
 }
 for(const ring of w.ripples){
 const age=(w.time-ring.t)/.85;c.globalAlpha=1-age;
 c.beginPath();c.ellipse(ring.x,WATER+2,5+39*age,2+5*age,0,0,2*Math.PI);
 c.lineWidth=2-age;c.strokeStyle='#caefdc';c.stroke();
 }c.globalAlpha=1;
 for(const p of w.particles){c.globalAlpha=Math.min(1,p.life*3);path([[p.x,p.y],[p.x-p.vx*.032,p.y-p.vy*.032],[p.x+p.size,p.y+1]],p.color);}c.globalAlpha=1;
}
const canvas=document.getElementById('canal');
let c=canvas.getContext('2d'), landscape;
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function path(points,color,width=0){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}else{c.closePath();c.fillStyle=color;c.fill();}
}
function line(x,y,X,Y,color,width=1){path([[x,y],[X,Y]],color,width);}
function gradient(y,Y,stops){const g=c.createLinearGradient(0,y,0,Y);stops.forEach(([p,k])=>g.addColorStop(p,k));return g;}
function halo(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g);}
function cloud(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(-83+i*5,9+i*4);c.lineTo(-36,9+i*4);
 c.bezierCurveTo(-55,-9-i*3,-24,-16-i*3,-18,-5-i*3);
 c.bezierCurveTo(-17,-33-i*4,22,-37-i*4,29,-14-i*3);
 c.bezierCurveTo(45,-25-i*2,61,-14-i*2,56,-3+i*2);
 c.lineTo(95-i*9,-3+i*2);c.strokeStyle='#79929455';c.lineWidth=1.2;c.stroke();
 }c.restore();
}
function pavilion(x,y,s,tiers){
 c.save();c.translate(x,y);c.scale(s,s);
 rect(-28,-75,56,78,'#18343a');
 for(let j=0;j<tiers;j++){const z=-j*28,w=59-j*9;
 rect(-w*.62,z-23,w*1.24,28,'#1b3940');
 for(let k=-2;k<=2;k++)rect(k*w*.21-2,z-17,4,10,(k+j)%3?'#859379':'#c2a573');
 const roof=[[-w,z-23],[-w+1,z-31],[-w*.78,z-27],[-w*.44,z-36],[0,z-57],[w*.44,z-36],[w*.78,z-27],[w-1,z-31],[w,z-23],[w*.66,z-17],[-w*.66,z-17]];
 path(roof,'#132e36');path(roof.slice(1,10),'#74857c',1.3);
 for(let k=-3;k<=3;k++)line(k*5,z-45,k*13,z-25,'#395052',1);
 }line(0,-tiers*28-21,0,-tiers*28-48,'#263c42',2);c.restore();
}
function willow(x,y,flip,seed){
 const r=seeded(seed);c.save();c.translate(x,y);c.scale(flip,1);
 for(let k=0;k<22;k++){
 const root=r()*115,base=35-root*.34,reach=18+r()*40,drop=20+r()*125;
 const loc=t=>[root+reach*t+8*Math.sin(t*3),base+drop*t*t];
 const pts=Array.from({length:11},(_,i)=>loc(i/10));path(pts,'#233f41',1.6);
 for(let j=0;j<12;j++){const t=(j+r()*.45)/12,[px,py]=loc(t),side=j%2?1:-1;
 path([[px,py],[px+side*10,py+4],[px+side*(10+8*r()),py+16],[px+side*3,py+9]],j%4?'#203c40':'#365252');}
 }
 path([[-12,30],[40,22],[94,4],[146,-8],[73,18],[28,35],[-10,58]],'#20383e');
 c.restore();
}
function paintLandscape(){
 const cache=document.createElement('canvas');cache.width=1280;cache.height=720;const before=c;c=cache.getContext('2d');
 const r=seeded(6201);
 rect(0,0,1280,720,gradient(0,510,[[0,'#101e31'],[.44,'#244451'],[.77,'#71918a'],[1,'#ebba89']]));
 for(let i=0;i<560;i++){const x=r()*1280,y=r()*320;ellipse(x,y,r()*1.1+.2,.6,'rgba(252,233,191,'+(.1+r()*.48)+')');}
 halo(1141,169,148,'#f9d69b45');ellipse(1141,169,60,60,'#f3d9a4');
 c.save();c.beginPath();c.arc(1141,169,59,0,7);c.clip();
 for(let i=0;i<2500;i++){const x=1081+r()*120,y=109+r()*120;rect(x,y,1+r()*6,.6,'#a7845738');}c.restore();
 for(const [x,y,s] of [[824,175,.55],[1087,198,.89],[366,282,.64],[80,247,1],[1180,109,.53]])cloud(x,y,s);
 for(let layer=0;layer<3;layer++){
 const pts=[[-10,505]],ridge=[];let y=335+layer*32;
 for(let x=-10;x<1300;x+=10){y+=((r()-.5)*16);const top=320+layer*43+38*Math.sin(x/110+layer)+18*Math.sin(x/43+layer)+.15*(y-330);ridge.push([x,top]);}
 path([...pts,...ridge,[1300,505]],['#688781','#496c6d','#38575c'][layer]);
 for(const [x,v] of ridge)for(let k=0;k<4;k++){const dx=r()*21;line(x+dx,v+8+r()*9,x+dx-13,v+21+r()*11,'#c6c19324',1);}
 }
 for(let i=0;i<38;i++){const x=i*36+r()*20,y=446+r()*27;
 rect(x,y-16,39,55,'#2b484a');path([[x-9,y-13],[x+13,y-30],[x+46,y-16],[x+48,y-21],[x+44,y-10],[x-8,y-8]],'#233d42');
 for(let j=0;j<3;j++)rect(x+4+j*10,y,4,7,r()<.5?'#c29a6c':'#87927e');}
 pavilion(1111,450,.91,3);pavilion(85,451,.74,2);pavilion(400,464,.42,2);pavilion(1200,460,.49,2);
 rect(0,489,1280,231,gradient(489,670,[[0,'#83a69a'],[.12,'#427d79'],[.47,'#245759'],[1,'#142f39']]));
 for(let i=0;i<1650;i++){const x=r()*1280,y=490+r()*230;line(x,y,x+4+r()*32,y,['#b7ccaa45','#183e4980','#79a7995a'][i%3],.7+r());}
 for(let i=0;i<235;i++){const y=492+r()*155,x=1141+(r()-.5)*(20+(y-490)*.94);rect(x,y,3+r()*18,1,'#e2cf9368');}
 // Print grain is baked into the landscape, leaving movable pieces crisp.
 for(let i=0;i<45000;i++){rect(r()*1280,r()*720,1,1,i%2?'#ffefc014':'#11202b19');}
 willow(0,117,1,814);willow(1280,124,-1,318);c=before;return cache;
}
function drawLantern(x,y,r,gold,t=0){
 halo(x,y,r*3.1,gold?'#ffbd5066':'#ff904a48');
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 line(0,22,0,36,'#4b3231',2);path([[-3,28],[2,28],[4,42],[-1,38],[-3,42]],gold?'#e8b954':'#df7150');
 const g=c.createRadialGradient(-4,2,1,1,0,26);g.addColorStop(0,'#fff8c2');g.addColorStop(.42,gold?'#ffe780':'#ffbf65');g.addColorStop(.86,gold?'#e3a443':'#ef7947');g.addColorStop(1,'#9c4d36');
 ellipse(0,0,24,23,'#4d3332');ellipse(0,0,22.5,22,g);
 c.save();c.beginPath();c.ellipse(0,0,22.5,22,0,0,7);c.clip();
 for(let k=-3;k<=3;k++){const yy=k*5;c.beginPath();c.moveTo(-24,yy-2);c.quadraticCurveTo(0,yy+4,24,yy-2);c.strokeStyle='#9d603c6b';c.lineWidth=1;c.stroke();}
 for(const xx of [-16,-8,8,16]){c.beginPath();c.moveTo(xx*.45,-24);c.quadraticCurveTo(xx*1.85,0,xx*.45,24);c.strokeStyle='#b77d434c';c.stroke();}
 c.restore();
 if(gold){path([[0,-12],[8,0],[0,12],[-8,0]],'#a15f35');path([[0,-8],[5,0],[0,8],[-5,0]],'#ffe69a');}
 else ellipse(0,3+Math.sin(t)*1.1,2,5,'#fff3b8');
 for(const yy of [-23,20]){rect(-10,yy,20,4,'#463634');rect(-9,yy,18,1.4,'#e6ba79');}c.restore();
}
function drawMaterial(b,t=0){
 c.save();c.translate(b.x,b.y);c.rotate(b.a||0);
 const w=b.w,h=b.h,r=b.r;
 if(b.type==='Lantern'){drawLantern(0,0,r,b.gold,t);}
 else if(b.type==='Barrel'){
 ellipse(0,0,r,r,'#372e28');ellipse(0,-1,r-2,r-2,'#b57d46');
 c.save();c.beginPath();c.arc(0,0,r-2,0,7);c.clip();
 for(let x=-r;x<r;x+=6){rect(x,-r,1,2*r,'#725035');line(x+3,-r*.7,x+2,r*.8,'#d8a663',.8);}
 for(const y of [-r*.54,r*.44]){rect(-r,y,r*2,4,'#38504b');rect(-r,y,r*2,1,'#bdba8b');}c.restore();}
 else if(b.type==='Sail'){
 rect(-w/2,-h/2,w,h,'#d4bd8f');path([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2]],'#f4e5bc');
 for(let x=-w/2+10;x<w/2;x+=11)line(x,-h/2,x-3,h/2,'#ad9b79',.8);
 line(-w/2,-h/2,w/2,h/2,'#978c6e',1);line(-w/2,-h/2,-w/2,h/2,'#745834',3);
 path([[w*.18,-9],[w*.18+9,0],[w*.18,9],[w*.18-9,0]],'#b45340');
 line(w*.18-4,0,w*.18+4,0,'#edce9a',1.3);}
 else if(b.type==='Iron'){
 rect(-w/2,-h/2,w,h,'#453d36');rect(-w/2,-h/2,w,h*.27,'#bb8964');rect(-w/2,0,w,h*.27,'#7a5b49');
 for(const x of [-w*.4,w*.4])ellipse(x,0,2.2,2.2,'#d4b990');}
 else {
 rect(-w/2,-h/2,w,h,'#4e593b');rect(-w/2,-h/2+1,w,h*.69,'#a5a158');rect(-w/2,-h/2+2,w,h*.22,'#e1cb7f');line(-w/2,2,w/2,2,'#768345');
 for(let x=-w/2+5;x<w/2;x+=29){rect(x,-h/2-1,3,h+2,'#636844');rect(x+1,-h/2,1,h*.7,'#edda93');}
 }c.restore();
}
function ropeCurve(j){
 const p=point(j.a,j.u),q=point(j.b,j.v),sag=.49*Math.sqrt(Math.max(0,j.len*j.len-distance(p,q)**2));
 c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo((p.x+q.x)/2,(p.y+q.y)/2+sag,q.x,q.y);c.strokeStyle='#352f2b';c.lineWidth=3.4;c.stroke();c.strokeStyle='#dfb97b';c.lineWidth=1.5;c.stroke();
}
function dock(x){
 c.save();c.translate(x,0);const r=seeded(313);
 rect(0,435,180,215,'#263d40');for(let row=0;row<9;row++)for(let col=-1;col<5;col++){
 const xx=col*57+(row%2)*24,yy=442+row*22,L=clamp(xx,0,180),R=clamp(xx+55,0,180);if(R<=L)continue;
 path([[L+2,yy],[R-2,yy],[R,yy+3],[R-2,yy+20],[L,yy+19]],['#536665','#425759','#56665f','#384f53'][Math.floor(r()*4)]);
 line(L+2,yy+2,R-2,yy+2,'#94a18a77',1);}
 rect(0,434,180,9,'#a4997a');rect(0,434,180,2,'#dad0a7');
 for(let i=0;i<11;i++){const px=r()*178,py=435;path([[px,py],[px-4,py-9-r()*11],[px+1,py-3],[px+6,py-13],[px+4,py]],'#586e55');}
 c.restore();
}
function festoon(x1,y1,x2,y2,bow){
 const pt=t=>({x:x1+(x2-x1)*t,y:y1+(y2-y1)*t+bow*4*t*(1-t)});
 const pts=Array.from({length:41},(_,i)=>{const p=pt(i/40);return [p.x,p.y];});path(pts,'#aa9b77',1.6);
 for(let i=1;i<=9;i++){const p=pt(i/10);if(i%3===1){line(p.x,p.y,p.x,p.y+9,'#9b8767');drawLantern(p.x,p.y+19,9,false);}
 else path([[p.x-4,p.y],[p.x+7,p.y+1],[p.x+2,p.y+14]],i%2?'#c58a62':'#ae6853');}
}
