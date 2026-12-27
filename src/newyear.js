import {rand,tile,TAU} from './art.js';
import {landscape} from './dawn.js';
import {ram} from './ram.js';

// The same spiral horns appear as embroidery, lacquer seal and printer's mark.
export function stationery(root=document){
 const ink=document.createElementNS('http://www.w3.org/2000/svg','svg');
 ink.setAttribute('viewBox','-56 -56 112 112');ink.setAttribute('aria-hidden','true');
 const path=document.createElementNS(ink.namespaceURI,'path');
 path.setAttribute('d',ram);ink.append(path);
 for(const target of root.querySelectorAll('.ram'))target.append(ink.cloneNode(true));
 const paper=tile(384),r=rand(1127);
 for(let i=0;i<7600;i++){
   const x=r()*384,y=r()*384,a=r()*TAU,len=1+r()**5*22;
   paper.beginPath();paper.moveTo(x,y);paper.quadraticCurveTo(x+Math.cos(a)*len*.6,y+Math.sin(a)*len*.6+2,x+len*Math.cos(a),y+len*Math.sin(a));
   paper.strokeStyle=r()<.54?'#76330919':'#ffffff99';paper.lineWidth=.25+r()*.82;paper.stroke()
 }
 root.getElementById('read').style.setProperty('--fibres',`url(${paper.canvas.toDataURL()})`);
 // An ink landscape in the lower margin. Red sun, ridges lost in mist, a flowering plum.
 const g=root.getElementById('hills').getContext('2d');
 const disc=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()};
 disc(805,61,39,'#c5402cda');
 for(let i=0;i<4;i++){
   const wash=g.createLinearGradient(0,0,0,156);wash.addColorStop(0,['#c19756','#b38250','#88563c','#633d28'][i]);wash.addColorStop(1,'#e6b27855');
   g.beginPath();g.moveTo(0,160);
   for(let x=0;x<=1080;x+=2){const y=75+i*21+Math.sin(.017*x+i*1.7)*17+Math.cos(x*.044+i)*5+Math.sin(x*.089)*2-26*Math.cos(x/172)+3*r();g.lineTo(x,y)}
   g.lineTo(1080,160);g.fillStyle=wash;g.fill();g.strokeStyle='#c29343';g.lineWidth=1;g.stroke()
 }
 g.lineCap='round';
 function plum(x,y,a,len,n){
   const u=x+len*Math.cos(a),v=y+len*Math.sin(a);
   g.strokeStyle='#603724';g.lineWidth=n**1.5*.65;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2,(y+v)/2+r()*12,u,v);g.stroke();
   if(n<4&&r()<.76){const s=3+r()*5;for(let j=0;j<5;j++){const t=j*TAU/5;disc(u+Math.cos(t)*s,v+Math.sin(t)*s,s*.84,j%2?'#a0241ddb':'#ce4636db')}disc(u,v,s*.45,'#ffd980')}
   if(n>1){plum(u,v,a+r()*.72-.29,len*.79,n-1);plum(u,v,a-r()*.9,len*.7,n-1)}
 }
 plum(-8,148,-.2,91,6);
}

const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
// A single clock drives the camera, creases, seal and particles. No stacked timers on replay.
export function reveal(stage,sound,instant,readMore,id,cinematic=false,root=document){
 const el=id=>root.getElementById(id),read=el('read'),note=el('note'),skip=el('skip'),packet=el('packet'),wax=el('wax');
 const dawn=el('dawn');let art=id&&!instant?landscape(dawn):null,ring=false;
 const canvas=el('goldDust'),g=canvas.getContext('2d'),r=rand(2027);
 let frame,active=true,w=0,h=0,cardH,center,scale,lit=false,broken=false,rustle=false;
 const flecks=Array.from({length:88},(_,i)=>({a:r()*TAU,d:.24+r()*.63,wait:r()*.52,life:1.1+r()*1.45,spin:r()*10-5,s:1+r()*3,petal:i%7===0}));
 function resize(){
   w=read.clientWidth;h=read.clientHeight;const d=Math.min(devicePixelRatio,1.65,Math.sqrt(1650000/(w*h)));
   art?.resize(w,h);
   canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);
   cardH=note.offsetHeight;center=note.offsetTop+cardH/2;scale=Math.min(w,h);
   packet.style.width=note.offsetWidth+'px';packet.style.height=note.offsetHeight+'px';packet.style.top=note.offsetTop+'px'
 }
 function dust(t,x,y){
   g.clearRect(0,0,w,h);
   const v=smooth((t-1.08)/.53)*(1-smooth((t-1.74)/1.05));
   if(v>0){const radius=scale*.45*v,b=g.createRadialGradient(x,y,0,x,y,radius);b.addColorStop(0,'#fffbd7');b.addColorStop(.12,'#ffdd86b8');b.addColorStop(1,'#ff912500');g.fillStyle=b;g.fillRect(x-radius,y-radius,2*radius,2*radius)}
   for(const f of flecks){
     const u=clamp((t-1.11-f.wait)/f.life);if(!u||u===1)continue;
     const m=(1-(1-u)**3)*f.d*scale,xx=x+Math.sin(f.a)*m,yy=y+Math.cos(f.a)*m*.62+scale*(.96*u*u-.77*u);
     g.save();g.translate(xx,yy);g.rotate(u*f.spin*3);g.globalAlpha=Math.sin(Math.PI*u)**.68;
     g.scale(f.s*Math.cos(9*u+f.a),f.s);
     if(f.petal){g.fillStyle='#ff8971';g.beginPath();g.moveTo(0,2.7);g.bezierCurveTo(-4,0,-1,-3,0,-2);g.bezierCurveTo(1,-3,4,0,0,2.7);g.fill()}
     else {g.fillStyle=f.spin>0?'#ffcb5b':'#fff1bb';g.fillRect(-.68,-1.1,1.36,2.2);if(f.spin>3)g.fillRect(-2.3,-.18,4.6,.36)}g.restore()
   }
 }
 function stop(){active=false;art=null;dawn.hidden=true;dawn.width=dawn.height=1;cancelAnimationFrame(frame);skip.hidden=packet.hidden=canvas.hidden=true;skip.onclick=null;canvas.width=canvas.height=1}
 let revealed=false;
 function present(){
   if(revealed)return;revealed=true;
   skip.hidden=packet.hidden=canvas.hidden=true;read.classList.add('glow','unfold','shown');el('after').classList.add('on');
   note.removeAttribute('aria-hidden');note.scrollTop=0;readMore();note.focus({preventScroll:true});
   if(!instant&&!broken)sound.chime()
 }
 function finish(){if(!active)return;present();stop();stage?.finish()}
 if(instant){finish();return stop}
 dawn.hidden=!art;skip.hidden=canvas.hidden=false;skip.onclick=finish;resize();
 const start=performance.now();
 function tick(now){
   if(!active)return;const elapsed=(now-start)/1000;
   // On first opening the paper unfolds in the foreground; the landscape keeps moving behind it.
   const t=cinematic?elapsed-(art?4.12:0):elapsed*2.65+.42;
   if(!cinematic&&t>=3.36)present();
   if(cinematic?t>=3.65:elapsed>=(art?4.9:1.27)){finish();return}
   if(w!==read.clientWidth||h!==read.clientHeight||note.offsetHeight!==cardH)resize();
   if(art){
     art.frame(cinematic?elapsed:elapsed*1.04+.92,id,stage.anchor());
     dawn.style.opacity=1-smooth(cinematic?(t-2.35)/1.23:(elapsed-3.7)/1.18);
     if(!ring&&elapsed>1.48){ring=true;sound.bloom(id)}
   }
   if(elapsed>.56&&!rustle){rustle=true;sound.paper()}
   if(!revealed&&t>1.05){
     const [x,y]=art?[w*.5,h*.39]:stage.mouth();dust(t,x,y);
     if(t>1.38){
       const pop=smooth((t-1.38)/.66),forward=smooth((t-1.82)/.83),release=smooth((t-2.18)/.45);
       const size=.19+.45*pop+.36*forward;
       const lift=(y-center)*(1-forward)+(1-pop)*scale*.06-Math.sin(pop*Math.PI*.8)*scale*.086*(1-forward);
       packet.hidden=false;packet.style.transform=`translateX(calc(-50% + ${(x-w/2)*(1-forward)}px)) translateY(${lift}px) rotateZ(${-10*(1-forward)+Math.sin(pop*Math.PI)*6}deg) perspective(1150px) rotateX(${25*(1-pop)}deg) rotateY(${(1-forward)*-23}deg) scale(${size})`;
       packet.style.opacity=smooth((t-1.38)/.18)*(1-smooth((t-3.12)/.35));
       wax.style.transform=`translate(-50%,-50%) translateZ(5px) rotate(${-10+release*28}deg) scale(${1+.28*release})`;wax.style.opacity=1-release;
       for(const [wing,sign] of [[el('north'),1],[el('south'),-1]]){
         const fold=smooth((t-(sign===1?2.45:2.31))/.76);
         wing.style.transform=`rotateX(${-sign*179.8*(1-fold)}deg)`;wing.style.setProperty('--shade',String(.54*Math.sin(fold*Math.PI)))
       }
       if(!lit&&t>1.8){lit=true;read.classList.add('glow')}
       if(!broken&&t>2.36){broken=true;sound.paper();sound.chime()}
       if(t>3.02)read.classList.add('unfold')
     }
   }
   frame=requestAnimationFrame(guarded)
 }
 function guarded(now){try{tick(now)}catch{finish()}}
 frame=requestAnimationFrame(guarded);return stop
}
