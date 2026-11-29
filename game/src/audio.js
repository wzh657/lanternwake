let audioContext;
function wakeAudio(){
 try{if(!audioContext){audioContext=new AudioContext();const drone=audioContext.createOscillator(),g=audioContext.createGain();drone.frequency.value=55;g.gain.value=.014;drone.connect(g).connect(audioContext.destination);drone.start();}
 if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}catch{}
}
function sound(name){
 if(audioContext?.state!=='running')return;
 const notes={Bamboo:294,Iron:748,Lantern:880,Sail:392,Barrel:196,Post:247,Rope:185,Pin:623,snap:120,splash:89,gust:82,creak:108};
 const t=audioContext.currentTime,f=notes[name]||330;
 if(['gust','splash','snap'].includes(name)){
 const dur=name==='gust'?1:.25,n=Math.ceil(audioContext.sampleRate*dur),buf=audioContext.createBuffer(1,n,audioContext.sampleRate);
 const data=buf.getChannelData(0);let prev=0;for(let i=0;i<n;i++){prev=(prev+(Math.random()*2-1)*.25)/1.18;data[i]=prev;}
 const src=audioContext.createBufferSource(),g=audioContext.createGain();src.buffer=buf;src.connect(g).connect(audioContext.destination);
 g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.28,t+dur*.16);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.start();return;}
 for(const ratio of [1,2.01]){const o=audioContext.createOscillator(),g=audioContext.createGain();o.type=name==='creak'?'sawtooth':'sine';o.frequency.setValueAtTime(f*ratio,t);o.frequency.exponentialRampToValueAtTime(f*ratio*.96,t+.25);
 g.gain.setValueAtTime(.045/ratio,t);g.gain.exponentialRampToValueAtTime(.0001,t+.85);o.connect(g).connect(audioContext.destination);o.start();o.stop(t+.87);}
}
