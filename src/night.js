import * as T from 'three';
import {V,add,map,ball,drum} from './props.js';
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
 (day?['#152032','#614458','#ee8f50','#ffc779','#875056']:['#070e24','#14264c','#283865','#715670','#36304c']).forEach((c,i)=>bg.addColorStop(i/4,c));g.fillStyle=bg;g.fillRect(0,0,2400,1300);
 if(!day)for(let i=0;i<500;i++)circle(g,r()*2400,r()*660,r()*1.65,'#ffeccaad');
 halo(g,1515,321,430,day?'#fff5b8':'#ffede638');circle(g,1515,321,day?78:54,day?'#fff6cf':'#fff9e8');
 for(let i=0;i<240;i++){g.fillStyle=day?'#ffebdb16':'#dde4ff08';g.fillRect(r()*2400,200+r()*380,25+r()*440,r()*4)}
 for(let l=0;l<6;l++){
 g.beginPath();let f=0;for(let x=0;x<=2400;x+=2){f=f*.94+4*(r()-.5);g.lineTo(x,460+l*58+73*Math.sin(x*.007+l*5)+23*Math.cos(x*.03+l)+f+6*Math.sin(x*.08+l))}
 g.lineTo(2400,1300);g.lineTo(0,1300);g.closePath();g.fillStyle=(day?['#df9282','#c88176','#ae7371','#795365','#533c50','#402939']:['#44456b','#343556','#23294d','#192344','#182039','#10132c'])[l];g.fill();
 }
 bg=g.createLinearGradient(0,710,0,1240);bg.addColorStop(0,day?'#ffe5d0':'#7884aa');bg.addColorStop(1,day?'#8c6b70':'#232139');g.fillStyle=bg;g.fillRect(0,760,2400,600);
 for(let i=0;i<2400;i++){g.fillStyle='#fff3df17';g.fillRect(r()*2400,760+r()*540,100*r(),3*r())}
 pavilion(g,488,540,1.36,day);pavilion(g,2010,619,1.28,day);
 function branch(x,y,a,len,b){const xx=x+Math.cos(a)*len,yy=y+Math.sin(a)*len;g.lineWidth=b;g.strokeStyle='#25151d';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((xx+x)/2,(yy+y)/2-9,xx,yy);g.stroke();
 if(len>25){for(let j of [-1,1])branch(xx,yy,a+j*(.13+r()*.66),len*(.65+r()*.1),b*.64)}else{
 for(let j=0;j<3;j++){let xx1=xx+r()*20-10,yy1=yy+r()*22-11;circle(g,xx1,yy1,2+r()*6,r()<.45?'#d45450':'#ffa6a1');circle(g,xx1,yy1,1.4,'#ffe189')}
 }}branch(558,27,.44,236,32);branch(1840,-50,2.17,180,23);
 const sides=g.createLinearGradient(0,0,2400,0);
 for(const [p,c] of [[0,'#070913ef'],[.21,'#10081199'],[.52,'#32120822'],[.81,'#2110185b'],[1,'#0e0a12d9']])sides.addColorStop(p,c);
 g.fillStyle=sides;g.fillRect(0,0,2400,1300);
 for(let i=0;i<160;i++){
   const x=r()*2400,y=510+r()*194+33*Math.sin(x*.009);if(Math.abs(x-1200)<206)continue;
   const z=r()*12+2;halo(g,x,y,z*3,'#ff9a3660');circle(g,x,y,z,'#ffc473a3');circle(g,x,y,z*.75,'#ffe292b0')
 }
 return g.canvas
}
function lamp(){
 const p=new T.Group(),gold=new T.MeshStandardMaterial({color:0xbb7d38,roughness:.25,metalness:.73}),charcoal=new T.MeshStandardMaterial({color:0x1b1214,roughness:.38});
 const cloth=new T.MeshStandardMaterial({color:0x95251a,emissive:0xff4a09,side:T.DoubleSide});
 const profile=[];for(let i=0;i<=44;i++){const v=i/44;profile.push(new T.Vector2(.135+.062*Math.sin(v*Math.PI)**.73+.005*Math.cos(i*Math.PI),v*.52-.26))}
 add(p,new T.LatheGeometry(profile,32),cloth);
 for(let s of [-1,1]){
   drum(p,charcoal,.274*s,.17,.17,.041);drum(p,gold,.29*s,.175,.175,.009);drum(p,charcoal,.31*s,.122,.122,.04);
   drum(p,gold,.23*s,.168,.168,.008)
 }
 for(let i=0;i<8;i++){
   const a=TAU*i/8,pts=profile.map(pt=>V(pt.x*Math.cos(a),pt.y,pt.x*Math.sin(a)));
   add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.003,4),gold)
 }
 drum(p,charcoal,2.31,.006,.006,4);ball(p,gold,0,-.37,0,.043);drum(p,0x9d1119,-.5,.022,.05,.19);
 const g=tile(128);halo(g,64,64,64,'#ffffffed');const flare=new T.Sprite(new T.SpriteMaterial({map:map(g),blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:0xff7c22}));
 flare.position.z=.23;flare.scale.set(1.03,1.2,1);p.add(flare);
 return {p,cloth,flare}
}
export function scenery(world){
 const g=tile(1200,760),bg=map(g);bg.generateMipmaps=false;bg.minFilter=T.LinearFilter;world.background=bg;
 const garden=new T.Group();world.add(garden);
 const lanterns=Array.from({length:6},lamp);lanterns.forEach(({p})=>garden.add(p));
 const rng=rand(612),seed=Array.from({length:380},()=>[rng(),rng(),rng(),rng()]);
 const dust=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xffdd9e}),seed.length);
 dust.frustumCulled=false;garden.add(dust);
 let last='',k=-1,base,cache=tile(1200,760),lastBurst=-1;
 return (time,a,room,b,W,H,cam,d,f,e)=>{
   const sky=room.sky,center=b.x+b.w/2,cy=b.y+b.h/2;
   if(k!==sky){base=landscape(sky);k=sky;last=''}
   const key=[W,H,center,cy,Math.floor(20*Math.sin(a))].join(':');
   if(last!==key){
     const sc=Math.max(W/2190,H/1260,Math.min(b.w,b.h)/990);
     const x=Math.min(0,Math.max(W-2400*sc,center-(1200-125*Math.sin(a))*sc)),y=Math.min(0,Math.max(H-1300*sc,cy-587*sc));
     cache.save();cache.scale(1200/W,760/H);cache.drawImage(base,x,y,2400*sc,1300*sc);cache.restore();
     g.drawImage(cache.canvas,0,0);last=key;bg.needsUpdate=true
   }
   if(k===2&&time-lastBurst>.042){lastBurst=time;g.drawImage(cache.canvas,0,0);g.save();g.scale(1200/W,760/H);
     for(let i=0;i<3;i++){
       const q=(time*.36+i*.34)%1,x=b.x+b.w*[.225,.77,.54][i],y=b.y+b.h*[.34,.25,.15][i];
       g.globalAlpha=Math.sin(q*Math.PI);g.lineWidth=2.7;g.strokeStyle=['#ffce72','#ffaabc','#a5cfff'][i];
       for(let j=0;j<135;j++){const a=j*2.4,r=(1-(1-q)**3)*Math.min(b.w,b.h)*.22*(.4+.6*seed[j][1]);
         g.beginPath();g.moveTo(x+r*Math.sin(a),y+r*Math.cos(a)+q*q*55);g.lineTo(x+r*.89*Math.sin(a),y+r*.89*Math.cos(a)+q*q*50);g.stroke()}
     }g.restore();bg.needsUpdate=true
   }
   garden.position.copy(cam.position);garden.quaternion.copy(cam.quaternion);
   const unit=Math.min(b.w,b.h),parallax=Math.sin(a)*unit*.079;
   lanterns.forEach(({p,cloth,flare},i)=>{
     const side=i%2?1:-1,j=i>>1,lit=i<room.lights,z=d+[2.25,4.3,6.8][j];
     const size=z/f,xx=side*unit*[.366,.47,.424][j]+parallax*(1-j*.2);
     p.position.set(xx*size,b.h*([.297,.148,.374][j]-.02*(i%2))*size,-z);
     p.scale.setScalar(unit*size*[.214,.157,.105][j]);p.rotation.z=.04*Math.sin(1.2*time+i);
     cloth.emissiveIntensity=lit?1.78+.082*Math.cos(time*2+i):.025;flare.visible=lit;flare.material.opacity=.55+.08*Math.cos(time*3+i)
   });
   dust.material.color.set(sky===1?0xeffbff:0xffdd96);const mat=new T.Matrix4();dust.count=sky===1?380:145;
   for(let i=0;i<dust.count;i++){
     const [u,v,w,h]=seed[i],z=d+1.3+6*w,scale=z/f,size=unit*scale*(.00042+.0021*h*h);
     const x=(u-.5)*W+W/2-center+16*Math.sin(7*h+time*.65),y=cy-H*((v+time*(.012+.024*w))%1);
     mat.makeScale(size,size,size).setPosition(x*scale,y*scale,-z);dust.setMatrixAt(i,mat)
   }
   dust.instanceMatrix.needsUpdate=true
 }
}
