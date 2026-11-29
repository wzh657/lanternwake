function installInput(){
 const s=workshop;
 function locate(e){const r=canvas.getBoundingClientRect();moveCursor((e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height);s.overUI=s.cursor.y<75||s.cursor.y>=557;}
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointermove',locate);
 canvas.addEventListener('pointerdown',e=>{
 wakeAudio();canvas.focus();locate(e);canvas.setPointerCapture(e.pointerId);
 if(s.title){s.title=false;return;}
 if(s.world.result){loadPier(true);return;}
 const tile=tileAt(s.cursor),action=actionAt(s.cursor);
 if(tile){selectTool(tile);return;}
 if(action){if(action==='run')s.running=!s.running;if(action==='gust')gust();if(action==='pier'||action==='clear')loadPier(action==='clear');return;}
 if(!s.overUI)buildDown(e.button===2||e.altKey);
 });
 canvas.addEventListener('pointerup',e=>{locate(e);if(s.overUI)s.drag=null;buildUp();});
 const cancel=()=>{s.drag=null;s.world.grab=null;};
 canvas.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
 window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(!['enter',' ','g','r','f','q','e','[',']','delete','backspace','escape','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&!/^\d$/.test(k))return;
 e.preventDefault();wakeAudio();if(s.title){if(k==='enter')s.title=false;return;}
 if(s.world.result){if(!e.repeat && (k==='enter'||k==='r'))loadPier(true);return;}
 if(k.startsWith('arrow')){const n=e.shiftKey?2:10;moveCursor(clamp(s.cursor.x+(k==='arrowright'?n:k==='arrowleft'?-n:0),4,1276),clamp(s.cursor.y+(k==='arrowdown'?n:k==='arrowup'?-n:0),79,552));s.overUI=false;return;}
 if(e.repeat)return;
 if(/^\d$/.test(k)){selectTool(toolNames[(Number(k)+9)%10]);return;}
 switch(k){
 case ' ':s.running=!s.running;break;
 case 'g':gust();break;
 case 'r':loadPier(true);break;
 case 'f':loadPier();break;
 case 'q':case 'e':s.angle+=(k==='q'?-1:1)*Math.PI/12;break;
 case '[':case ']':s.length=clamp(s.length+(k==='['?-10:10),30,230);break;
 case 'delete':case 'backspace':eraseAt(s.cursor,true);break;
 case 'escape':selectTool(s.tool);break;
 case 'enter':s.overUI=false;moveCursor(s.cursor.x,clamp(s.cursor.y,79,552));
 if(s.world.grab){buildUp();break;}buildDown();if(s.tool!=='Grab')buildUp();break;
 }
 });
}
