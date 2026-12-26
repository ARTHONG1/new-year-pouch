import {tile,rand,stitch,TAU,circle} from './art.js';
const {sin,cos,PI}=Math,clamp=v=>Math.max(0,Math.min(v,1)),ease=v=>clamp(v)**2*(3-2*clamp(v));
export function landscape(canvas){
 const g=canvas.getContext('2d'),r=rand(712),grain=tile(220);
 for(let i=0;i<25500;i++){grain.fillStyle=i%2?'#56242012':'#fffade23';grain.fillRect(r()*220,r()*220,1+r()*2,.7)}
 const dust=Array.from({length:158},()=>[r(),r(),r(),r()]);
 let w,h,s,d,layer;
 function resize(W,H,print=false){w=W;h=H;s=Math.min(w,h);d=print?1:Math.min(2,devicePixelRatio,Math.sqrt(1900000/(w*h)));canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);layer=null}
 // Silhouettes are drawn once per resolution. Sprays of needles follow each branch.
 function pine(b,side){
   const q=rand(91);b.save();b.translate(side===1?0:w,.736*h);b.scale(side*s/520,s/520);
   function branch(x,y,a,len,n){
     const X=x+cos(a)*len,Y=y+sin(a)*len;
     b.lineCap='round';b.lineWidth=n*n*.52;b.strokeStyle='#291f32';b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+len*.58,y+sin(a)*len*.35,X,Y);b.stroke();
     b.lineWidth=.75;b.strokeStyle='#efb68e88';b.beginPath();b.moveTo(x,y-n*n*.26);b.lineTo(X,Y-n*n*.26);b.stroke();
     if(n>1){branch(X,Y,a+.28+q()*.3,len*.76,n-1);branch(X,Y,a-q()*.85,len*.67,n-1);return}
     for(let j=0;j<7;j++){
       const cx=X+q()*34-17,cy=Y-q()*9;
       for(let k=0;k<22;k++){
         const f=-PI*q(),r=5+q()*12;b.beginPath();b.moveTo(cx,cy);b.lineTo(cx+r*cos(f),cy+r*sin(f)*.68);
         b.strokeStyle=k%7?'#241d30d9':'#94605599';b.lineWidth=.5+q()*1.5;b.stroke();
       }
     }
   }
   branch(-16,0,-1.21,70,5);b.restore();
 }
 function ridge(id){
   const b=tile(canvas.width,canvas.height),q=rand(2027);b.scale(d,d);
   for(let i=0;i<6;i++){
     const base=h*(.564+i*.072),wash=b.createLinearGradient(0,base-s*.12,0,base+h*.18);
     wash.addColorStop(0,['#c5856a','#a87267','#755363','#574055','#33293c','#191628'][i]);wash.addColorStop(.73,['#f4be91','#e5aa8b','#c68978','#90666b','#503649','#24172c'][i]);
     b.beginPath();b.moveTo(0,h);let a=0;
     for(let x=0;x<=w+1;x++){
       const k=x/w, z=k*7+i*1.62;a=a*.94+q()-.5;
       const y=base+s*(.039*sin(z)+.023*sin(z*2.7)+.009*cos(7*z)+.004*sin(z*14)-.19*(2*k-1)**2)+a;
       b.lineTo(x,y);
       if(i>=3&&q()<.22){let v=q()**3*s*.034;b.lineTo(x+.4,y-v);b.lineTo(x+1,y)}
     }
     b.lineTo(w,h);b.fillStyle=wash;b.fill();b.strokeStyle='#fcd7997a';b.lineWidth=.76;b.stroke();
   }
   if(id!==5)pine(b,id===2?-1:1);
   b.fillStyle=b.createPattern(grain.canvas,'repeat');b.fillRect(0,0,w,h);return b.canvas
 }
 function wash(t,id){
   layer??=ridge(id);const z=ease((t-1.7)/2.2),sky=g.createLinearGradient(0,0,0,h*.68);
   sky.addColorStop(0,id===2?'#152847':id===5?'#43243e':'#222343');sky.addColorStop(.52,id===2?'#7890ac':id===5?'#b46970':'#ca6258');sky.addColorStop(.88,id===2?'#f5d2a8':'#ffbc80');sky.addColorStop(1,'#ffe9b8');g.fillStyle=sky;g.fillRect(0,0,w,h);
   const x=w*(id===5?.69:.5),y=h*(.61-z*(id===10?.24:.18)),radius=s*(id===10?.136:.097);
   const halo=g.createRadialGradient(x,y,radius*.2,x,y,s*.58);halo.addColorStop(0,'#fff8c5');halo.addColorStop(.27,'#ffd275ad');halo.addColorStop(1,'#fe996400');g.fillStyle=halo;g.fillRect(0,0,w,h);
   // Breathing shafts of light, drawn beneath the sun and ridges.
   g.save();g.translate(x,y);g.rotate(t*.041);const beam=g.createLinearGradient(0,-s*.45,0,0);
   beam.addColorStop(0,'#ffefb000');beam.addColorStop(1,'#fff5c326');g.fillStyle=beam;
   for(let i=0;i<24;i++){g.rotate(TAU/24);g.beginPath();g.moveTo(0,0);g.lineTo(-s*(.008+dust[i][1]*.035),-s*.45);g.lineTo(s*.012,-s*.45);g.fill()}
   g.restore();circle(g,x,y,radius,'#fff1c9');
   g.strokeStyle='#fff6bf85';g.lineWidth=Math.max(.65,s*.0015);circle(g,x,y,radius*1.08);
   // Fine gilt edging picked out by the morning mist.
   for(let i=0;i<6;i++){
     const [a,b,c]=dust[i+60],cx=w*(i%2?.95:.05)+s*.036*sin(t*.35+i),cy=h*(.18+.051*i);
     g.save();g.translate(cx,cy);g.scale((i%2?-1:1)*s/450,s/450);
     g.strokeStyle='#ffe9b886';g.lineWidth=.84;g.beginPath();g.moveTo(-55,0);g.lineTo(98*c,0);g.bezierCurveTo(124*c,0,111*c,-17,86*c,-12);g.bezierCurveTo(75*c,-29,56*c,-18,51*c,-10);g.lineTo(6,-10);g.stroke();
     g.fillStyle='#ffdeb126';g.fill();g.fillRect(-31,4,88+64*a,1+b);g.restore();
   }
   for(const [a,b,c,f] of dust.slice(0,48)){g.fillStyle=`rgba(255,229,198,${f*.28})`;g.beginPath();g.ellipse((a*w+t*3*c)%w,(.3+b*.37)*h,c*s*.28,.3+f*2,0,0,TAU);g.fill()}
   g.drawImage(layer,0,0,w,h);
   const shade=g.createLinearGradient(0,.52*h,0,h);shade.addColorStop(0,'#30112500');shade.addColorStop(1,'#170f20ad');g.fillStyle=shade;g.fillRect(0,0,w,h);
 }
 function crane(x,y,size,f){
   g.save();g.translate(x,y);g.scale(size/100,size/100);g.rotate(-.15);
   const shape=(path,fill)=>{const p=new Path2D(path);g.fillStyle=fill;g.fill(p);g.strokeStyle='#5b3435';g.lineWidth=.55;g.stroke(p)};
   function wing(b){g.save();g.transform(1,0,b*.4,.25+.88*sin(f+b*.52),0,0);
     shape('M-25 0 Q-54 -39 -59 -70 Q-21 -59 -3 -37 L6 -1Z',b?'#e8c69e':'#fff5ce');
     for(let i=0;i<8;i++){g.save();g.translate(-28+i*3,-23-i*1.6);g.rotate(-.86+i*.089);g.fillStyle='#352639';g.beginPath();g.ellipse(0,-17,2.9,21-i*.73,0,0,TAU);g.fill();g.restore()}g.restore()}
   wing(1);shape('M-43 0Q-20 -10 4 -5Q27 -1 38 -7L51 -9L44 -4Q25 0 12 4Q-13 13 -43 0','#fff9d8');
   shape('M-18 4L-79 2L-41 0L-82 -3L-30 -1Z M7 0Q33 -4 41 -10L68 -9L44 -6Q26 3 8 4Z','#322637');circle(g,42,-10,2.4,'#cd371c');wing(0);g.restore()
 }
 function blossom(t){
   const q=rand(68);g.save();g.translate(-.025*w,.66*h);g.scale(s/485,s/485);
   function twig(x,y,a,len,level){const X=x+cos(a)*len,Y=y+sin(a)*len;
     g.strokeStyle='#362132';g.lineCap='round';g.lineWidth=level**1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)/2+12,(y+Y)/2+1,X,Y);g.stroke();
     if(level<4){const m=(4+q()*9)*ease((t-2.45-q()*1.44)*2);g.save();g.translate(X,Y);g.rotate(q()*PI);
       for(let k=0;k<5;k++){g.rotate(TAU/5);circle(g,0,m*.69,m*.67,k%2?'#fff0d8':'#ebb0a8')}circle(g,0,0,m*.4,'#a52433');for(let k=0;k<9;k++){g.rotate(TAU/9);circle(g,0,m*.49,m*.083,'#ffda87')}g.restore()}
     if(level>1){twig(X,Y,a+q()*.8-.17,len*.77,level-1);twig(X,Y,a-q()*.93,len*.75,level-1)}
   }
   twig(0,0,-.4,94,6);g.restore();
   for(const [a,b,c,f] of dust.slice(0,28)){g.save();g.translate((a*.52+(t-2)*c*.21)*w,((b*.48+t*.087+c*.1)%1)*h);g.rotate(f*8+t);g.fillStyle='#ffe3d4cb';g.beginPath();g.ellipse(0,0,2+c*4,Math.abs(3*sin(t+f*8)),0,0,TAU);g.fill();g.restore()}
 }
 function frame(t,id,[x,y],print=false){g.clearRect(0,0,w,h);const u=ease((t-1.12)/1.31);
   if(u>0){g.globalAlpha=u;wash(t,id);g.globalAlpha=1}
   // The thread starts on the embroidered medallion, following the moving camera.
   if(t<1.76){
     const k=ease((t-.2)/1.25),u=ease((t-.66)/1.46);
     g.save();g.globalAlpha=ease((t-.18)*4)*(1-ease((t-1.14)/.62));
     g.shadowColor='#ffac39';g.shadowBlur=8;g.strokeStyle='#ffedac';g.lineWidth=1.4;g.beginPath();
     let X=x,Y=y;
     for(let i=0;i<=64;i++){
       const f=i/64,twist=sin(PI*f)*k;
       X=x+f*(w*.5-x)*u+twist*s*.21*sin(8*f+4*t);
       Y=y+f*((.39*h-y)*u-s*.13*sin(u*PI))-s*.32*twist;
       g.lineTo(X,Y)
     }
     g.stroke();circle(g,X,Y,s*.009,'#fffce4');g.restore()
   }
   if(t<2.55){const p=ease((t-.66)/1.46);g.save();g.globalAlpha=ease((t-.62)*4)*(1-ease((t-1.82)*1.5));g.translate(x+(w*.5-x)*p,y+(.39*h-y)*p-s*.13*sin(p*PI));g.shadowColor='#ffbd39';g.shadowBlur=13;
     for(const [a,b,c,f] of dust){const k=clamp(p-b*.23);circle(g,cos(a*TAU)*s*k*c*.6,sin(a*TAU)*s*k*c*.42,s*.0038*f,'#ffebb0')}
     const m=(.12+p)*s/412;g.scale(m,m);stitch(g,id,'#fff1be');g.restore()}
   if(t>2){g.save();g.globalAlpha=ease((t-2)*2);const z=clamp((t-2)/3.8);
     if(id===2){crane(w*(-.13+1.21*z),h*(.58-.36*z),s*.264,5*t);crane(w*(-.32+1.19*z),h*(.65-.32*z),s*.182,5*t+1.6)}
     if(id===5)blossom(t);
     if(id===10){g.save();g.translate(w*.5,h*.37);g.rotate(t*.06);for(let k=0;k<96;k++){g.rotate(TAU/96);g.fillStyle='#fff8ad91';g.fillRect(-.55,-s*.155,1.1,-s*(k%4?.025:.085)*ease((t-3.3)/.8))}g.restore()}
     g.restore()}
   const a=ease((t-3.35)/.8)*(1-ease((t-5.1)/.7));if(a&&!print){g.save();g.globalAlpha=a;g.fillStyle='#ffedbb';g.textAlign='center';g.shadowColor='#1a0815';g.shadowBlur=12;g.font='15px serif';g.fillText('二 〇 二 七　·　丁 未 年',w/2,h*.68);g.font=`${Math.max(20,Math.min(44,s*.065))}px "Gowun Batang",serif`;g.fillText(({2:'몸도 마음도 건강한 한 해',5:'웃음이 꽃피는 한 해',10:'새로운 꿈이 떠오르는 한 해'})[id],w/2,h*.68+Math.min(56,s*.11),w*.91);g.restore()}
 }
 return {resize,frame};
}
