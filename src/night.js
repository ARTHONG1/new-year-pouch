import {rand,tile,circle,TAU} from './art.js';
function halo(g,x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#ff894000');circle(g,x,y,r,a)}
function pavilion(g,x,y,s,day){
 g.save();g.translate(x,y);g.scale(s,s);
 g.fillStyle=day?'#633933':'#282031';g.fillRect(-330,0,660,360);
 for(let j=-3;j<3;j++){
 const l=j*106+5;g.fillStyle=day?'#ecac66':'#bf7038';g.fillRect(l,38,89,176);
 halo(g,l+42,122,90,'#fffdb2');g.fillStyle='#341d20';
 for(let i=0;i<9;i++)g.fillRect(l+i*11,38,2,176);
 for(let i=0;i<16;i++)g.fillRect(l,38+11*i,89,i%5?2:5);
 g.fillStyle='#21191a';g.fillRect(l-17,0,14,299);g.fillStyle='#94513e';g.fillRect(l-14,0,5,296)
 }
 for(let j=0;j<4;j++){g.fillStyle=['#2a1a22','#713628','#2e4740','#c57947'][j];g.fillRect(-355,-25+j*13,710,10)}
 const curve=u=>-52*Math.pow(Math.abs(u),4);
 for(let i=-48;i<=48;i++){
 const u=i/48,h=curve(u);g.save();g.translate(u*414,h);g.rotate(-u*.54);
 const a=g.createLinearGradient(-5,0,5,0);a.addColorStop(0,'#171724');a.addColorStop(.49,'#585260');a.addColorStop(.8,'#252533');a.addColorStop(1,'#161320');g.fillStyle=a;g.fillRect(-5,-154,11,133);
 g.fillStyle=day?'#ffe3c6':'#748096';g.fillRect(-5,-155,11,84+17*Math.cos(i*.4));circle(g,0,-24,5,'#151626');circle(g,1,-25,2.9,'#666373');g.restore()
 }
 g.beginPath();for(let i=-55;i<=55;i++){let u=i/55;g.lineTo(u*342,-166+curve(u)*.44)}g.strokeStyle='#302637';g.lineWidth=14;g.stroke();g.translate(0,-8);g.lineWidth=6;g.strokeStyle=day?'#ffe7bf':'#8193ae';g.stroke();g.restore()
}
function landscape(k){
 const g=tile(2400,1300),r=rand(448),day=!k;let bg=g.createLinearGradient(0,0,0,930);
 (day?['#364b69','#bc8281','#ffbc7d','#ffdc9c','#c58a86']:['#070e24','#14264c','#283865','#715670','#36304c']).forEach((c,i)=>bg.addColorStop(i/4,c));g.fillStyle=bg;g.fillRect(0,0,2400,1300);
 if(!day)for(let i=0;i<500;i++)circle(g,r()*2400,r()*660,r()*1.65,'#ffeccaad');
 halo(g,1480,357,430,day?'#fff5b8':'#ffede638');circle(g,1480,357,day?78:54,day?'#fff6cf':'#fff9e8');
 for(let i=0;i<240;i++){g.fillStyle=day?'#ffebdb16':'#dde4ff08';g.fillRect(r()*2400,200+r()*380,25+r()*440,r()*4)}
 for(let l=0;l<6;l++){
 g.beginPath();let f=0;for(let x=0;x<=2400;x+=2){f=f*.94+4*(r()-.5);g.lineTo(x,460+l*58+73*Math.sin(x*.007+l*5)+23*Math.cos(x*.03+l)+f+6*Math.sin(x*.08+l))}
 g.lineTo(2400,1300);g.lineTo(0,1300);g.closePath();g.fillStyle=(day?['#df9282','#c88176','#ae7371','#795365','#533c50','#402939']:['#44456b','#343556','#23294d','#192344','#182039','#10132c'])[l];g.fill();
 }
 bg=g.createLinearGradient(0,710,0,1240);bg.addColorStop(0,day?'#ffe5d0':'#7884aa');bg.addColorStop(1,day?'#8c6b70':'#232139');g.fillStyle=bg;g.fillRect(0,760,2400,600);
 for(let i=0;i<2400;i++){g.fillStyle='#fff3df17';g.fillRect(r()*2400,760+r()*540,100*r(),3*r())}
 pavilion(g,637,552,1.13,day);pavilion(g,1876,580,1.05,day);
 function branch(x,y,a,len,b){const xx=x+Math.cos(a)*len,yy=y+Math.sin(a)*len;g.lineWidth=b;g.strokeStyle='#25151d';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((xx+x)/2,(yy+y)/2-9,xx,yy);g.stroke();
 if(len>25){for(let j of [-1,1])branch(xx,yy,a+j*(.13+r()*.66),len*(.65+r()*.1),b*.64)}else{
 for(let j=0;j<3;j++){let xx1=xx+r()*20-10,yy1=yy+r()*22-11;circle(g,xx1,yy1,2+r()*6,r()<.45?'#d45450':'#ffa6a1');circle(g,xx1,yy1,1.4,'#ffe189')}
 }}branch(558,27,.44,236,32);branch(1840,-50,2.17,180,23);
 return g.canvas
}
export function scenery(root){
 const g=tile(10);root.append(g.canvas);let base,k,w,h,s,ox,oy,phase=0,prev='';
 const r=rand(376),flakes=Array.from({length:185},()=>[r(),r(),r()*2+.5]);
 function draw(t,angle,room,box,still){
 const W=root.clientWidth,H=root.clientHeight,sky=room.sky,level=room.lights;
 const key=[W,H,angle,box.x,box.y,box.w,box.h,sky,level].join('/');
 if(prev!==key){prev=key;if(k!==sky){k=sky;base=landscape(k)}
 const ratio=Math.min(1.45,devicePixelRatio,2050/W);w=W;h=H;g.canvas.width=w*ratio;g.canvas.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0);
 s=Math.max(w/2050,h/1190,Math.min(box.w,box.h)/1060);ox=box.x+box.w/2-1200*s+Math.sin(angle)*130*s;oy=box.y+box.h*.48-588*s;
 ox=Math.min(0,Math.max(w-2400*s,ox));oy=Math.min(0,Math.max(h-1300*s,oy));
 }else if(still||t-phase<.042)return;
 phase=t;g.save();g.filter='blur(2px)';g.drawImage(base,ox-5,oy-5,2400*s+10,1300*s+10);g.restore();
 if(k===2)for(let j=0;j<3;j++){
 let q=(t*.42+.34*j)%1,x=box.x+box.w*(j===0?.22:j===1?.78:.54),y=box.y+box.h*(j===2?.12:.24);g.globalAlpha=Math.sin(q*3.14);g.strokeStyle=['#ffd39c','#ffa091','#a4e0ff'][j];
 for(let i=0;i<60;i++){let a=i*2.4,d=(.6+.4*Math.sin(17*i))*(1-(1-q)**3)*Math.min(box.w,box.h)*.22;g.beginPath();g.moveTo(x+d*Math.cos(a),y+d*Math.sin(a)+q*q*50);g.lineTo(x+d*.9*Math.cos(a),y+d*.9*Math.sin(a)+q*q*47);g.stroke()}g.globalAlpha=1}
 for(let i=0;i<6;i++){
 const j=i>>1,side=i%2?1:-1,px=box.x+box.w/2+side*(.36+j*.068)*Math.min(box.w,box.h*1.1)+Math.sin(angle)*18;
 g.save();g.translate(px,box.y+box.h*(.13+[.12,0,.23][j]));const m=Math.min(box.w,box.h)/735*(1-j*.14);g.scale(m,m);g.rotate(.048*Math.sin(t*1.5+i));
 const lit=i<level;g.fillStyle='#391d1b';g.fillRect(-1,-900,2,887);if(lit)halo(g,0,0,109,'#ffc065bb');
 const a=g.createRadialGradient(-4,5,4,0,0,40);a.addColorStop(0,lit?'#fff3ad':'#955a57');a.addColorStop(.73,lit?'#ff7628':'#722732');a.addColorStop(1,'#721628');g.fillStyle=a;g.beginPath();if(g.roundRect)g.roundRect(-21,-33,42,66,14);else g.rect(-21,-33,42,66);g.fill();g.fillStyle='#471f22';for(let y of [-36,30])g.fillRect(-16,y,32,6);for(let y=-26;y<30;y+=5){g.fillStyle='#a52b254d';g.fillRect(-21,y,42,.9)}g.fillStyle='#b5212a';g.fillRect(-3,36,6,27);g.fillStyle='#eda336';g.fillRect(-4,40,8,6);g.restore()
 }
 for(let [x,y,z] of flakes){circle(g,x*w+14*Math.sin(z*t+x*101),(y*h+t*z*15)%h,z*.76,k===1?'#fffaffad':'#ffebc496')}
 }
 return draw
}
