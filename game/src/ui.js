function workshopHUD(s){
 const w=s.world;rect(0,0,1280,74,'#102329f7');line(28,72,1252,72,'#897b59');
 seal(30,18,36);label('Lanternwake',80,48,36,PAPER,serif);
 label('CANAL WORKSHOP',294,42,12,GOLD,mono,'','left',1.5);
 const names=[s.running?'Ⅱ  Pause':'▷  Run','≋  Gust','Festival pier','Clear canal'];
 actions.forEach(([id,x,width],i)=>{rect(x,17,width,38,i===0?'#dac18a':'#20373b');outline(x,17,width,38,i===0?GOLD:'#63726a');
 label(names[i],x+width/2,42,16,i===0?INK:PAPER,sans,'bold','center');});
 const state=lanternState(w);
 const accent=w.result==='LOSE'?'#f09973':GOLD;
 const heading=w.result || (s.running?(w.gust?'GUST':'HOLD'):'BUILD');
 const x=30,y=88,width=340,height=w.result?176:144;
 rect(x,y,width,height,'#10282e');outline(x,y,width,height,accent);rect(x,y,5,height,accent);
 label(heading,51,151,64,accent,serif,'bold');
 label(w.held.toFixed(1)+' / '+HOLD_GOAL+' s',52,204,48,PAPER,sans,'bold');
 if(w.result)label('Click or Enter to restart',52,246,23,MINT);
 else label(state==='held'?'MOORED':'MOOR THE GOLD LANTERN',53,223,13,MINT,mono,'bold','left',1);
 rect(0,557,1280,163,'#10252b');line(0,557,1280,557,GOLD,2);
 label('Tool rack',31,589,25,PAPER,serif);line(145,581,750,581,'#52625b');
 label(w.bodies.length+' PARTS   /   '+w.joints.length+' JOINTS',1245,585,13,GOLD,mono,'','right',1);
 toolNames.forEach((name,i)=>{const x=30+i*123,sel=s.tool===name;
 rect(x,605,115,74,sel?'#40504a':'#20383c');outline(x,605,115,74,sel?GOLD:'#52645f');
 if(sel)rect(x,605,115,3,GOLD);label(String((i+1)%10),x+8,622,12,sel?GOLD:'#aabbb0',mono);
 toolIcon(name,x+57,630,sel);label(name,x+57,666,16,sel?PAPER:'#d2ddcb',sans,'bold','center');});
 label(s.messageTime>0?s.message:hints[s.tool],31,705,15,PAPER);
 label('ARROWS aim    ENTER use    Q/E rotate    SPACE run    G gust',1245,705,16,MINT,mono,'bold','right');
}
const serif='Georgia, "Times New Roman", serif', sans='Arial, sans-serif',mono='"Courier New", monospace';
function label(str,x,y,size,color=PAPER,face=sans,weight='',align='left',spacing=0){
 c.save();c.fillStyle=color;c.font=(weight?weight+' ':'')+size+'px '+face;c.textAlign=align;
 c.letterSpacing=spacing+'px';c.fillText(str,x,y);c.restore();
}
function outline(x,y,w,h,color){c.strokeStyle=color;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);}
function diamond(x,y,r,color){path([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color);}
function seal(x,y,size){
 c.save();c.translate(x,y);c.scale(size/36,size/36);rect(0,0,36,36,'#c66749');outline(3,3,30,30,'#efbc86');
 path([[10,12],[18,6],[26,12],[24,15],[12,15]],PAPER);rect(12,17,12,6,PAPER);rect(15,17,2,6,'#bc644b');rect(20,17,2,6,'#bc644b');
 line(9,26,27,26,PAPER,1.5);line(13,29,23,29,PAPER);c.restore();
}
function titlePage(){
 rect(0,0,1280,48,'#11242bea');seal(37,10,27);
 label('LANTERNWAKE',77,30,14,PAPER,sans,'bold','left',3);
 label('FESTIVAL WORKSHOP',1240,30,12,GOLD,mono,'','right',2);
 line(37,47,1243,47,'#aa986b99');
 label('a midnight canal workshop',640,111,25,GOLD,serif,'italic','center',1);
 // The outlined shadow registers the title like a second pass of ink.
 label('LANTERNWAKE',642,211,109,'#192c35',serif,'bold','center',3);
 label('LANTERNWAKE',640,207,109,PAPER,serif,'bold','center',3);
 line(432,237,612,237,'#d1b67e');diamond(625,237,3,GOLD);diamond(640,237,6,GOLD);diamond(655,237,3,GOLD);line(668,237,848,237,'#d1b67e');
 rect(0,563,1280,157,'#11272d');line(0,563,1280,563,GOLD,2);
 seal(41,593,42);label('Keep the gold lantern aloft.',101,615,30,PAPER,serif);
 label('Moor the gold lantern above water through 10 seconds of gusts.',102,643,16,'#bdd0be');
 rect(847,591,390,58,'#e6bd79');outline(852,596,380,48,'#916e47');
 label('CLICK OR PRESS ENTER TO BEGIN',1041,626,15,'#263238',sans,'bold','center',1);
 line(41,668,1238,668,'#53665f');label('DRAG   Place a part',43,696,13,MINT,mono);
 label('1–0   Select tool',317,696,13,MINT,mono);label('SPACE   Run / pause',603,696,13,MINT,mono);label('G   Send a gust',1236,696,13,MINT,mono,'','right');
}
const actions=[['run',620,135],['gust',765,106],['pier',881,175],['clear',1066,120]];
function actionAt(p){if(p.y<17||p.y>55)return;return actions.find(a=>p.x>=a[1]&&p.x<a[1]+a[2])?.[0];}
function tileAt(p){if(p.y<605||p.y>679||p.x<30)return;const i=Math.floor((p.x-30)/123);if(i<10&&(p.x-30)%123<115)return toolNames[i];}
function toolIcon(name,x,y,selected){
 if(materials[name]){const m=materials[name];c.save();c.translate(x,y);c.scale(.65,.65);drawMaterial({...m,x:0,y:0,a:name==='Post'?-1.2:name==='Bamboo'||name==='Iron'?-.16:0,w:name==='Post'?46:Math.min(m.w||0,75),h:name==='Sail'?35:m.h,r:name==='Lantern'?17:19,type:name});c.restore();return;}
 const col=selected?PAPER:GOLD;
 if(name==='Rope'){for(let i=0;i<3;i++){c.beginPath();c.ellipse(x-3+i*3,y,14-i,7+i,-.45,0,7);c.strokeStyle=col;c.lineWidth=2;c.stroke();}line(x+11,y+1,x+22,y-5,col,2);}
 if(name==='Pin'){line(x-12,y+10,x+7,y-5,'#d6aa72',4);ellipse(x+6,y-4,8,7,'#a58056');ellipse(x+5,y-5,5,4,col);}
 if(name==='Erase'){path([[x-16,y+3],[x+1,y-12],[x+15,y-1],[x-1,y+13]],'#d98063');path([[x-16,y+3],[x-9,y-3],[x+5,y+8],[x-1,y+13]],'#f3d6a0');}
 if(name==='Grab'){path([[x-12,y+1],[x-10,y-2],[x-5,y+2],[x-6,y-10],[x-3,y-11],[x,y-3],[x,y-14],[x+3,y-14],[x+5,y-4],[x+6,y-11],[x+9,y-10],[x+10,y-3],[x+13,y-7],[x+15,y-5],[x+12,y+9],[x+6,y+13],[x-3,y+12]],col);}
}
function drawGhost(s){
 if(s.overUI)return;const p=s.cursor;
 if(s.first){const a=point(s.first.b,s.first.u);c.setLineDash([5,4]);line(a.x,a.y,p.x,p.y,GOLD,2);c.setLineDash([]);}
 const b=previewPart();if(b){c.globalAlpha=.58;drawMaterial(b);c.globalAlpha=1;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.setLineDash([5,4]);
 const W=b.r?b.r*2:b.w,H=b.r?b.r*2:b.h;c.strokeStyle='#c6ffe0';c.lineWidth=s.drag?4:2;c.strokeRect(-W/2-5,-H/2-5,W+10,H+10);
 if(s.drag){c.setLineDash([]);for(const end of [-1,1])ellipse(end*W/2,0,7,7,MINT);}c.restore();}
 line(p.x-8,p.y,p.x+8,p.y,PAPER);line(p.x,p.y-8,p.x,p.y+8,PAPER);
}
