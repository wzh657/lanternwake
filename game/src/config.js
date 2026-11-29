"use strict";
const HOLD_GOAL=10;
const WATER=500, DT=1/90, GRAVITY=330;
const INK='#10232a', GOLD='#e6c47c', PAPER='#fff0c8', RED='#eb7755', MINT='#a5d3bd';
const materials={
 Bamboo:{w:130,h:12,density:.82,wind:1,strength:18000},
 Iron:{w:90,h:13,density:3.2,wind:.3,strength:39000},
 Sail:{w:82,h:48,density:.18,wind:7,strength:10000},
 Barrel:{r:21,density:.42,wind:.55,strength:20000},
 Lantern:{r:19,density:.21,wind:5,strength:13000},
 Post:{w:78,h:16,density:1.2,wind:1,strength:25000}
};
const toolNames=['Bamboo','Iron','Sail','Barrel','Lantern','Post','Rope','Pin','Erase','Grab'];
const ringPoints=[{x:158,y:424},{x:1122,y:424}];
