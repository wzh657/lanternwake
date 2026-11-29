const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function seeded(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
function rotate(x,y,a){const c=Math.cos(a),s=Math.sin(a);return {x:x*c-y*s,y:x*s+y*c};}
function local(b,p){return b?rotate(p.x-b.x,p.y-b.y,-b.a):{...p};}
function point(b,p){if(!b)return p;const q=rotate(p.x,p.y,b.a);return {x:b.x+q.x,y:b.y+q.y};}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(p,a,b){const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);}
