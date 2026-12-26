import {ram} from './ram.js';
import {thread,scale} from './plan.js';
export const TAU=Math.PI*2;
export function tile(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function rand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);if(c){g.fillStyle=c;g.fill()}else g.stroke()}
const shapes=[
'M-31 -35L-22 -26M-41 -18H-17Q-21 -6 -43 13M-30 -2V37M-29 -4L-17 9M-9 -34H39M-4 -23H33V-9H-4ZM-8 2H38V34H-8ZM15 3V34M-6 18H37',
'M-13 -13H13V13H-13ZM0 -42A42 42 0 1 0 .01 -42M0 -34A34 34 0 1 0 .01 -34',
'M-40 6Q-17 12 0 -11Q27 -38 41 -22L26 -21Q9 -28 13 -3Q8 29 -40 6ZM-4 -3Q-16 -39 -43 -36Q-18 -21 -23 6M-4 -1Q10 -40 22 -40M-13 16L-26 38M-4 15L-17 40',
'M-31 8Q-28 -32 3 -24Q22 -22 27 6Q-9 23 -31 8ZM-2 -23V13M-28 -3H24M25 0Q42 -19 43 -4Q43 6 27 8M-18 12L-27 24M15 11L24 25',null,null,
'M0 20Q-24 0 0 -36Q24 0 0 20ZM0 20Q-28 18 -32 -19Q-14 -15 -10 0M0 20Q28 18 32 -19Q14 -15 10 0M-40 3Q-30 39 0 26Q30 39 40 3',
'M0 21V-17L-9 -30M0 -17L9 -30M0 0C-58 -79 -56 10 -14 5C-46 36 -12 50 0 9C12 50 46 36 14 5C56 10 58 -79 0 0Z',
'M-40 37L-16 5Q-4 -37 23 -27L40 -20L23 -17Q27 11 -9 11ZM-19 20L-3 18M-13 -4Q17 -24 0 3',
'M0 -43L-26 -10H-14L-35 10H-18L-40 28H40L18 10H35L14 -10H26ZM0 28V42',null,
'M13 -38A40 40 0 1 0 38 15A32 32 0 0 1 13 -38Z',
'M-43 14H12Q39 14 39 -3C39 -20 16 -21 16 -6C16 4 29 4 28 -5M17 -15C4 -43 -24 -18 -10 -9Q1 -4 1 -15M-39 4H4M-40 -5Q-32 -23 -21 -12',
'M-44 23L-12 -29L20 23ZM7 0L21 -19L44 23H20M-25 -7L-12 -1L-1 -8',
'M-45 4Q-31 -8 -20 4T5 4T30 4L43 0M-41 17Q-29 5 -17 17T7 17T32 17M-35 -8Q-21 -21 -9 -8T16 -8T40 -8',
'M-9 -20Q-44 -10 -26 20Q0 43 26 20Q44 -10 9 -20L15 -35L0 -29L-15 -35ZM-11 2H-8M8 2H11M-2 16H2',
'M33 9C32 43 -34 43 -34 8L-28 -21L-18 -8Q0 -24 -5 -40Q30 -21 33 9ZM16 9A16 16 0 1 0 16 10',
'M0 -42L19 -21L0 0L-19 -21ZM0 0L0 40M-7 6L-14 39M7 6L14 39',
'M36 0A36 36 0 1 0 36 .01M12 0A12 12 0 1 0 12 .01',
'M-34 17Q-20 10 -22 -10Q0 -49 22 -10Q20 10 34 17ZM0 -28V-38M-9 24Q0 38 9 24'
];
export function stitch(g,k,col){
 g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.lineWidth=k===0?6:4;
 if(k===0){g.lineWidth=2.3;circle(g,0,0,53);circle(g,0,0,65);g.lineWidth=1.4;circle(g,0,0,50);
 for(let i=0;i<32;i++){g.rotate(TAU/32);g.stroke(new Path2D('M-6 -54Q-6 -60 0 -63Q6 -60 6 -54M-3 -54Q-3 -58 0 -60Q3 -58 3 -54'));circle(g,0,-56,1.35,col)}
 g.scale(.80,.86);g.lineWidth=7.65;g.lineJoin='miter';g.lineCap='square'}
 if(k===20){g.scale(1.15,1.15);g.lineWidth=3.4;g.stroke(new Path2D(ram))}else if(shapes[k])g.stroke(new Path2D(shapes[k]));else if(k===10){circle(g,0,0,22,col);g.fillStyle=col;for(let j=0;j<12;j++){g.rotate(TAU/12);g.fillRect(-2,28,4,11)}}else{
 const n=k===4?9:5;for(let i=0;i<n;i++){g.rotate(TAU/n);g.beginPath();g.ellipse(0,24,k===4?10:14,17,0,0,TAU);g.stroke();g.fillStyle=col;g.fillRect(-1,14,2,14)}circle(g,0,0,7,col)}g.restore()
}
// A satin jacquard repeat, separate from the metallic embroidery mask.
export function jacquard(){
 const g=tile(512);g.fillStyle='#262626';g.fillRect(0,0,512,512);
 g.strokeStyle='#a7a7a7';g.lineWidth=3;g.lineCap='round';
 for(let j=0;j<=2;j++)for(let i=0;i<=2;i++){
   g.save();g.translate(i*256,j*256);
   for(let n=0;n<4;n++){
     g.rotate(Math.PI/2);g.stroke(new Path2D('M0 -113C46 -111 87 -88 91 -53C96 -24 67 -20 62 -39C57 -60 80 -59 77 -44M40 -83C22 -85 16 -76 14 -62C31 -62 43 -73 40 -83Z'));
     for(let a of [-1,1]){g.save();g.scale(a,1);g.stroke(new Path2D('M0 0Q-10 -22 0 -49C9 -43 21 -28 0 0M0 -120Q26 -121 27 -140Q14 -146 0 -120'));g.restore()}
     g.rotate(Math.PI/4);g.stroke(new Path2D('M0 -7Q-26 -28 0 -83Q26 -28 0 -7L0 -70'));g.rotate(-Math.PI/4);
   }circle(g,0,0,10,'#ddd');g.restore()
 }
 return g
}
// Compensate for the narrowing shoulder of the pouch before wrapping the round seal.
// Use one reusable stamp; scan lines stay on the texture's pixel grid even when rotated.
let seal;
function medallion(g,color,turn,z,v,focus){
 seal??=tile(432);
 seal.clearRect(0,0,432,432);seal.save();seal.translate(216,216);seal.scale(3,3);seal.rotate(turn*TAU/16);
 stitch(seal,0,color);
 if(focus){seal.strokeStyle='#fff';seal.lineWidth=1.7;seal.setLineDash([5,4]);circle(seal,0,0,70)}
 seal.restore();
 const half=Math.round(115*z),taper=Math.min(1,Math.max(0,(v-36)/55))*z/1.68;
 for(let i=-half;i<half;i++){
   const t=(i+.5)/half,w=90*z*(1+taper*(.18*t*t-.29*t));
   g.drawImage(seal.canvas,0,216*(1+i/half),432,216/half,-w,i,2*w,1)
 }
}
// RGB = dyed thread, alpha = stitched relief. Untouched fabric remains transparent.
export function cloth(g,r,focus){
 const W=g.canvas.width,H=g.canvas.height;
 g.clearRect(0,0,W,H);g.save();g.strokeStyle='#eeb963';g.lineWidth=3;
 for(const y of [12,21,36,201,213,866,876,934,944]){g.fillStyle='#ecb65d';g.fillRect(0,y,W,y%2?2:4)}
 for(let x=0;x<W;x+=32){
   g.save();g.translate(x,880);g.stroke(new Path2D('M0 50V17H22V39H11V29M32 0H0M0 7H32V50'));g.restore();
   g.fillStyle='#ffe89c';g.fillRect(x,27,16,3);
 }
 for(let x=0;x<=W;x+=128){g.save();g.translate(x,115);g.scale(.78,1.2);stitch(g,12,'#ffc573');g.restore()}
 g.restore();
 for(const a of [...r.paths,...r.marks]){
   const [k,u,v,c,s,turn]=a,x=u/256*W,y=H*(1-v/255),z=scale(s),color=thread[c];
   for(const offset of [-W,0,W]){
     if(a.length===6&&Math.abs(x+offset-W/2)>W/2+370)continue;
     g.save();
     if(k===0&&a.length===6){
       g.translate(x+offset,Math.round(y));medallion(g,color,turn,z,v,focus===a);g.restore();continue
     }
     g.translate(x+offset,y);g.rotate(turn*TAU/16);
     if(a.length>6){
       g.lineWidth=(k===2?12:7)*z;g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.beginPath();
       for(let i=6;i<a.length;i+=2)g.lineTo((a[i]-128)*W/256,-(a[i+1]-128)*H/255);
       g.stroke();g.lineWidth*=.38;g.strokeStyle='#fff0a6';g.setLineDash(k===2?[4,12]:[2,3]);g.stroke()
     }else{
       const m=1.46*z;g.scale(m,m*1.5);
       stitch(g,k,color);
     }
     if(focus===a){g.lineWidth=1.7;g.strokeStyle='#ffffff';g.setLineDash([5,4]);circle(g,0,0,a.length>6?16:50)}g.restore()
   }
 }
}
