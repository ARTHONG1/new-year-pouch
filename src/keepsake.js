import {stitch,rand} from './art.js';
import {silk,thread} from './plan.js';
// Painted from the same patterns as the mesh. A sealed card is actionable before WebGL exists.
export function miniature(canvas,room){
 const g=canvas.getContext('2d'),rng=rand(207),gold='#ffd87e';
 g.setTransform(2,0,0,2,320,326);g.clearRect(-160,-163,320,320);
 function light(x,y,r,a,b){const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,a);p.addColorStop(1,b);return p}
 function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()}
 function stroke(d,c,w){g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke(d)}
 g.save();g.scale(1,.13);disc(0,916,132,light(0,916,132,'#000e','#0000'));g.restore();
 const bag=new Path2D('M-64 -85Q-92 -121 -81 -133Q-63 -124 -48 -138Q-31 -123 -15 -143Q0 -128 19 -142Q39 -124 58 -136Q70 -128 85 -134Q96 -125 65 -85C113 -45 146 43 91 99Q71 126 0 121Q-85 127 -105 78Q-139 0 -64 -85Z');
 g.save();g.clip(bag);g.fillStyle=silk[room.silk];g.fillRect(-160,-160,320,320);
 g.fillStyle=light(-37,-32,164,'#fff5dd49','#1b000ac9');g.fillRect(-160,-160,320,320);
 for(let i=-7;i<=7;i++){
   const x=i*10;const grad=g.createLinearGradient(x,-112,x+12,-110);grad.addColorStop(0,'#25031399');grad.addColorStop(.55,'#ffeacf47');grad.addColorStop(1,'#45091677');
   g.fillStyle=grad;g.beginPath();g.moveTo(x*1.3,-148);g.quadraticCurveTo(x*.7,-88,x*1.8,12-60*rng());g.quadraticCurveTo(x+9,-95,x*1.3+18,-148);g.fill();
 }
 for(let i=-165;i<165;i+=1.5){g.fillStyle=i%3?'#fff4d31c':'#29041916';g.fillRect(-150,i,300,.6)}
 for(const [k,u,v,t,s,a] of room.marks){if(Math.abs(u-128)>54)continue;g.save();g.translate((u-128)*2.12,19-(v-95)*1.6);g.rotate(a*Math.PI/8);const m=2**((s-4)/4)*.85;g.scale(m,m);g.shadowColor='#320512';g.shadowOffsetY=3;g.shadowBlur=4;stitch(g,k,thread[t]);g.restore()}
 g.restore();stroke(bag,'#ffc68197',1.3);
 for(const side of [-1,1]){g.save();g.scale(side,1);const cord=new Path2D('M0 -78Q62 -74 93 -95C142 -128 160 -39 104 -71Q69 -96 0 -78');stroke(cord,'#4b140c',8);stroke(cord,'#bc711c',6);stroke(cord,gold,3);g.setLineDash([1,3]);stroke(cord,'#fff9ce',3);g.restore()}
 disc(0,-77,15,'#732e12');disc(0,-78,14,gold);disc(0,-78,11,light(-4,-84,18,'#fffde8','#075147'));
}
