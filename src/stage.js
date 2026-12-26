import * as T from 'three';
import {TAU,cloth,tile,rand} from './art.js';
import {scenery} from './night.js';
import {V,map,add,ball,cord,clear,shade,shadow,tray,prop,place} from './props.js';
const {sin,cos,PI}=Math,clamp=(a,x=0,y=1)=>Math.max(x,Math.min(a,y));
const fade=x=>{let a=clamp(x);return a*a*(3-2*a)};
// The drawstring, hem and embroidery use the same angle and height as the pleated silk surface.
function shape(a,v,open){
 const p=v*2.38,neck=fade((v-.49)/.26),flared=fade((v-.779)/.23);
 let f=sin(16*a+.65*sin(7*a)+v*4)+.26*cos(32*a-v*3);
 const radius=(.64+.65*Math.sin(Math.pow(v,.7)*3.43))*(1-neck)+neck*(.395+.32*flared+.45*open);
 let R=radius+(.021+.076*neck+.032*flared)*f*(1-.58*open)+.032*sin(a*7+v*8)*cos(a*4-v*6);
 R*=.62+.38*fade(v/.11);
 return [sin(a)*R,p+flared*(.078*cos(6*a)+.034*f)-.14*open*neck,cos(a)*R*(.72+.13*neck)]
}
function sack(world){
 const g=tile(2048,1024),tex=map(g),small=tile(256),r=rand(88);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){let l=95+56*sin(x*PI/2)*cos(y*PI/2)+r()*62;small.fillStyle=`rgb(${l},${l},${l})`;small.fillRect(x,y,1,1)}
 let silk=map(small);silk.colorSpace=T.NoColorSpace;silk.wrapS=silk.wrapT=T.RepeatWrapping;silk.repeat.set(7,3);
 const geo=new T.PlaneGeometry(1,1,160,76),uv=geo.attributes.uv,xyz=geo.attributes.position;
 const clothMat=new T.MeshPhysicalMaterial({map:tex,bumpMap:silk,bumpScale:.008,sheen:.68,sheenColor:'#f3a376',sheenRoughness:.47,roughness:.55,side:T.DoubleSide});
 const bag=add(world,geo,clothMat),gold=new T.MeshStandardMaterial({color:0xf5b946,roughness:.27,metalness:.38}),red='#7c0a1b';
 const loops=[],tails=[],rim=new T.Group();world.add(rim);gold.userData.keep=true;
 let last=-1;
 function update(q){if(last===q)return;last=q;
 for(let i=0;i<uv.count;i++)xyz.setXYZ(i,...shape((uv.getX(i)-.5)*TAU,uv.getY(i),q));
 xyz.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();clear(rim);
 for(let v of [.737,.76,.998]){
 const path=Array.from({length:129},(_,i)=>{let a=TAU*i/128,[x,y,z]=shape(a,v,q);if(v>.9)return [x,y,z];let d=.52+q*.414+.013*cos(16*a);return [d*sin(a),y,d*.88*cos(a)]});cord(rim,gold,path,v>.9?.015:.033,160)
 }
 }
 update(0);
 for(let sign of [-1,1]){
 const knot=new T.Group(),tail=new T.Group();world.add(knot);knot.add(tail);loops.push(knot);tails.push(tail);
 for(let j=0;j<2;j++){
 let pts=Array.from({length:49},(_,i)=>{let a=TAU*i/48,d=.29*(1-cos(a));return [sign*(d+.023*j),.177*sin(a)+.14*d-.03*j,.083+.041*sin(a*2)-.04*j]});cord(knot,j?red:gold,pts,.026,62)
 }
 ball(knot,gold,sign*.057,0,.12,.108,.123,.074);ball(knot,red,sign*.057,.007,.155,.057,.082,.054);
 cord(knot,gold,[[0,0,.064],[sign*.29,-.07,.23],[sign*.61,-.33,.39],[sign*.775,-.58,.368]],.027);
 tail.position.set(sign*.775,-.58,.37);ball(tail,gold,0,-.03,0,.064);ball(tail,'#16776b',0,-.128,0,.087,.091,.084);ball(tail,gold,0,-.225,0,.071,.042,.07);
 for(let j=-6;j<=6;j++){let x=.014*j;cord(tail,j%3?'#9c1022':gold,[[x*.45,-.23,0],[x*.72,-.38,.042],[x+.014*sin(j),-.66+.035*r(),.07]],.012,7)}
 }
 return {bag,paint(room,selection){cloth(g,room,selection);tex.needsUpdate=true},animate(t,e){const q=fade((e-1.15)/.7),p=fade((e-.55)/.8);update(q);loops.forEach((o,i)=>{
 let sign=i?1:-1;o.position.set(sign*.96*p,1.78-.7*p,.45+.27*p);o.rotation.z=-sign*p*.48;o.scale.x=1-.54*p;tails[i].rotation.z=.07*sin(t*1.92+i)-o.rotation.z;
 })}}
}
export function scene(el,calm){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),back=scenery(el),canvas=renderer.domElement;el.append(canvas);
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.05,60),amb=new T.HemisphereLight(0xffeee0,0xac6550,1.19);
 const sun=new T.DirectionalLight(0xffebcc,2.1),rim=new T.DirectionalLight(0xffd289,3.8),light=new T.PointLight(0xff9a32,0,5);
 sun.position.set(-4,5,4);rim.position.set(2,3,-4);light.position.set(0,2.56,.34);world.add(sun,rim,amb,light);
 const sm=shade(),items=new T.Group(),base=new T.Group();world.add(items,base);tray(base,sm);const body=sack(world);
 let room,mode,area,angle=0,tilt=.197,zoom=1,opening=0,startAngle=0,limit=0,slow=0,ratio=0,dirty=true,last=0,selected,zone='tree';
 const ray=new T.Raycaster(),ground=new T.Plane(V(0,1,0),0);
 function point(x,y){let rect=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},cam);
 const hits=ray.intersectObjects([body.bag,items],true),hit=hits.find(h=>h.object===body.bag||h.object.userData.pick),p=ray.ray.intersectPlane(ground,V());
 if(hit?.object.userData.pick)return {item:hit.object.userData.pick,p};
 return {uv:hit&&[Math.round(hit.uv.x*255),clamp(Math.round(hit.uv.y*255),28,164)],p}
 }
 // Render the actual models once, before the first full-size frame. No extra WebGL contexts.
 const studio=new T.Scene(),portrait=new T.OrthographicCamera(-1,1,1,-1,.01,10);
 studio.add(amb.clone(),sun.clone(),rim.clone());portrait.position.z=3;
 function thumbnail(g,i){
   const model=prop([i,128,128,0,4,0]);model.position.set(0,0,0);model.rotation.set(.48,-.34,0);studio.add(model);
   const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(V());
   model.position.sub(bounds.getCenter(V()));portrait.zoom=1.56/Math.max(size.x,size.y);portrait.updateProjectionMatrix();
   if(canvas.width!==144)renderer.setSize(144,144,false);renderer.render(studio,portrait);
   g.save();g.shadowColor='#7b321964';g.shadowOffsetY=8;g.shadowBlur=9;g.drawImage(canvas,-72,-72);g.restore();
   studio.remove(model);clear(model)
 }
 function paint(r,a){room=r;selected=a;body.paint(r,a);dirty=true}
 function objects(){clear(items);for(const a of room.items){const object=prop(a),[x,z]=place(a);items.add(object);shadow(items,sm,x,z,.97*object.scale.x,.76*object.scale.x);
 if(a===selected){let o=add(items,new T.RingGeometry(.28,.3,40),new T.MeshBasicMaterial({color:0xffecaf,side:T.DoubleSide}),x,.017,z);o.rotation.x=-PI/2}}dirty=true}
 function draw(now){requestAnimationFrame(draw);if(document.hidden||!room||!area||!area.h||!area.w)return;
 const t=calm?0:now/1000,e=opening?calm?5:(now-opening)/1000:0;
 if(!dirty&&((calm||e>3.3)||now-last<15))return;
 if(!dirty&&now-last>44&&now-last<180&&limit<3&&++slow>=20){limit++;slow=0}last=now;dirty=false;
 let {x,y,w,h}=area,W=el.clientWidth,H=el.clientHeight;
 const d=Math.min(devicePixelRatio,1.85,Math.sqrt(2200000/(W*H)))*[1,.84,.68,.54][limit];
 if(d!==ratio||canvas.width!==Math.floor(W*d)||canvas.height!==Math.floor(H*d)){renderer.setSize(Math.floor(W*d),Math.floor(H*d),false);ratio=d}
 let a=opening?startAngle*(1-fade(e/.65)):angle,yard=zone==='yard'&&mode==='dress',pitch=opening?.25+.19*fade(e/1.65):yard?.61:tilt;
 const px=Math.min(w/(yard?5.62:3.66),h/(yard?4.7:3.98))*(opening?1+.13*fade(e/.7):zoom),target=yard?.68:1.06;
 cam.left=-(x+w/2)/px;cam.right=(W-x-w/2)/px;cam.top=(y+h/2)/px;cam.bottom=(y+h/2-H)/px;cam.updateProjectionMatrix();
 cam.position.set(sin(a)*12,target+12*Math.tan(pitch),cos(a)*12);cam.lookAt(0,target,0);cam.updateMatrixWorld();
 back(t,a,room,area,calm);body.animate(t,e);sun.intensity=(room.sky?1.14:2)+room.lights*.11;rim.intensity=room.sky?2.1:3.8;amb.intensity=room.sky?.87:1.18;
 light.intensity=fade((e-1.42)/.72)*7;
 renderer.render(world,cam)
 }
 requestAnimationFrame(draw);
 return {point,paint,objects,thumbnail,get angle(){return angle},get quality(){return limit},get canvas(){return canvas},
 move(a,b=0){angle=(angle+a+3*PI)%TAU-PI;tilt=clamp(tilt+b,.06,.65);dirty=true},magnify(f){zoom=clamp(zoom*f,.68,1.68);dirty=true},
 fit(v){area=v;dirty=true},zone(v){zone=v;zoom=1;dirty=true},
 load(r,m){mode=m;opening=0;angle=0;zoom=1;tilt=.197;paint(r,null);objects()},
 open(){startAngle=angle;opening=performance.now();dirty=true},refresh(){dirty=true}}
}
