import {thread,silk,scale} from './plan.js';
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
 if(k===0){g.lineWidth=2.1;circle(g,0,0,57);g.setLineDash([2,4]);circle(g,0,0,62);g.setLineDash([]);g.lineWidth=6}
 if(shapes[k])g.stroke(new Path2D(shapes[k]));else if(k===10){circle(g,0,0,22,col);for(let j=0;j<12;j++){g.rotate(TAU/12);g.fillRect(-2,28,4,11)}}else{
 const n=k===4?9:5;for(let i=0;i<n;i++){g.rotate(TAU/n);g.beginPath();g.ellipse(0,24,k===4?10:14,17,0,0,TAU);g.stroke();g.fillStyle=col;g.fillRect(-1,14,2,14)}circle(g,0,0,7,col)}g.restore()
}
// Lavender shadows under closely woven brocade. The three repeating copies bridge the back seam.
export function cloth(g,r,focus){
 const W=g.canvas.width,H=g.canvas.height;g.fillStyle=silk[r.silk];g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=.11;
 for(let i=0;i<22;i++)for(let j=0;j<10;j++){
  g.save();g.translate((i+.5*(j%2))*W/22,j*H/9);g.scale(.94,.94);stitch(g,(i+j)%2?5:12,'#ffce85');g.restore();
 }g.restore();
 for(let y of [12,25,H*.799,H*.855,H*.91]){g.fillStyle='#521516';g.fillRect(0,y, W,8);g.fillStyle='#f8ba54';g.fillRect(0,y,W,5);g.fillStyle='#fff0b5';g.fillRect(0,y,W,1)}
 g.strokeStyle='#ffd77e';g.lineWidth=2.3;
 for(let i=-1;i<64;i++){let x=i*W/64;g.beginPath();g.moveTo(x,H*.857);g.lineTo(x+W/128,H*.804);g.lineTo(x+W/64,H*.857);g.stroke();circle(g,x+W/128,H*.839,4,'#ffdc88')}
 for(let a of [...r.paths,...r.marks]){
 const [k,u,v,c,s,turn]=a,x=u/256*W,y=H*(1-v/255),z=scale(s),color=thread[c];
 for(let offset of [-W,0,W]){
 g.save();g.translate(x+offset,y);g.rotate(turn*TAU/16);g.shadowColor='#3d060e';g.shadowBlur=4;g.shadowOffsetY=4;
 if(a.length>6){g.lineWidth=(k===2?12:7)*z;g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.beginPath();
 for(let i=6;i<a.length;i+=2){let px=a[i]-128,py=a[i+1]-128;g.lineTo(px*W/256,-py*H/255)}g.stroke();g.lineWidth*=.32;g.shadowColor='transparent';g.strokeStyle='#fff7ca';g.setLineDash(k===2?[4,12]:[2,3]);g.stroke()}
 else{let m=(k===0?1.78:1.46)*z;g.scale(m,m*1.23);const grad=g.createLinearGradient(-30,-38,28,44);[color,'#fff5bb',color,'#fff2c6',color].forEach((b,i)=>grad.addColorStop(i/4,b));stitch(g,k,grad)}
 g.restore();if(focus===a){g.save();g.lineWidth=3;g.strokeStyle='white';g.setLineDash([10,8]);circle(g,x+offset,y,a.length>6?16:115*z);g.restore()}
 }}
}
