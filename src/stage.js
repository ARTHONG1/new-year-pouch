import * as T from 'three';
import {TAU} from './art.js';
import {scenery} from './night.js';
import {V,add,clear,shade,shadow,tray,prop,place} from './props.js';
const {sin,cos,PI}=Math,clamp=(a,x=0,y=1)=>Math.max(x,Math.min(a,y));
const fade=x=>{let a=clamp(x);return a*a*(3-2*a)};
import {lightRoom} from './studio.js';
import {makePost} from './post.js';
import {lamb} from './lamb.js';
import {sack} from './silk.js';
export function scene(el,calm,borrowed){
 const canvas=borrowed?.domElement??document.createElement('canvas');
 const context=borrowed?.getContext()??canvas.getContext('webgl2',{alpha:true,antialias:false});
 if(!context||context.isContextLost())throw Error('WebGL 2 미지원');
 const renderer=borrowed??new T.WebGLRenderer({canvas,context,antialias:false,alpha:true});
 renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;el.append(canvas);
 const world=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.25,70),amb=new T.HemisphereLight(0xffeee0,0xac6550,1.19);
 const sun=new T.DirectionalLight(0xffebcc,2.1),rim=new T.DirectionalLight(0xffd289,3.8),light=new T.PointLight(0xff9a32,0,5);
 sun.position.set(-4,5,4);rim.position.set(2,3,-4);light.position.set(0,2.56,.34);world.add(sun,rim,amb,light);
 const sm=shade(),items=new T.Group(),base=new T.Group();world.add(items,base);tray(base,sm);const body=sack(world),ram=lamb(world,sm);
 const back=scenery(world),lens=makePost(renderer,world,cam),lighting=lightRoom(renderer,world,sun,rim,amb);
 base.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true});
 let room,mode,area,angle=0,tilt=.197,zoom=1,opening=0,startAngle=0,limit=0,slow=0,ratio=0,dirty=true,last=0,selected,zone='tree';
 const touch=matchMedia('(pointer:coarse)').matches, budget=touch?1250000:2300000;
 const ray=new T.Raycaster(),ground=new T.Plane(V(0,1,0),0);
 function point(x,y){let rect=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},cam);
 const hits=ray.intersectObjects([body.bag,items],true),hit=hits.find(h=>h.object===body.bag||h.object.userData.pick),p=ray.ray.intersectPlane(ground,V());
 if(hit?.object.userData.pick)return {item:hit.object.userData.pick,p};
 return {uv:hit&&[Math.round(hit.uv.x*255),clamp(Math.round(hit.uv.y*255),28,164)],p}
 }
 // Render the actual models once, before the first full-size frame. No extra WebGL contexts.
 const studio=new T.Scene(),portrait=new T.OrthographicCamera(-1,1,1,-1,.01,10);
 if(borrowed)studio.background=new T.Color(0xebd9bc);
 const copy=sun.clone();copy.castShadow=false;studio.add(amb.clone(),copy,rim.clone());portrait.position.z=3;
 function thumbnail(g,i){
   const model=prop([i,128,128,0,4,0]);model.position.set(0,0,0);model.rotation.set(.48,-.34,0);studio.add(model);
   const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(V());
   model.position.sub(bounds.getCenter(V()));portrait.zoom=1.56/Math.max(size.x,size.y);portrait.updateProjectionMatrix();
   if(canvas.width!==144)renderer.setSize(144,144,false);renderer.render(studio,portrait);
   g.save();g.shadowColor='#7b321964';g.shadowOffsetY=8;g.shadowBlur=9;g.drawImage(canvas,-72,-72);g.restore();
   studio.remove(model);clear(model)
 }
 function paint(r,a){room=r;selected=a;const wish=mode!=='dress'&&r.wishes?.[0];body.paint(r,a,wish);ram.place(r,mode==='home'||!!wish);dirty=true}
 function objects(){renderer.shadowMap.needsUpdate=true;clear(items);for(const a of room.items){const object=prop(a),[x,z]=place(a);object.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});items.add(object);shadow(items,sm,x,z,.97*object.scale.x,.76*object.scale.x);
 if(a===selected){let o=add(items,new T.RingGeometry(.28,.3,40),new T.MeshBasicMaterial({color:0xffecaf,side:T.DoubleSide}),x,.017,z);o.rotation.x=-PI/2}}dirty=true}
 let frame;
 function draw(now){frame=requestAnimationFrame(draw);if(document.hidden||!room||!area||!area.h||!area.w)return;
 const t=calm?0:now/1000,e=opening?calm?5:(now-opening)/1000:0;
 if(!dirty&&(calm||e>3.3||mode==='write'||mode==='done'||now-last<(touch&&!opening?28:15)))return;
 if(!dirty&&now-last>44&&now-last<180&&limit<3&&++slow>=20){limit++;slow=0}last=now;dirty=false;
 let {x,y,w,h}=area,W=el.clientWidth,H=el.clientHeight;
 const d=Math.min(Math.max(devicePixelRatio,1.22),2.3,Math.sqrt(budget/(W*H)))*[1,.84,.68,.54][limit];
 if(d!==ratio||canvas.width!==Math.floor(W*d)||canvas.height!==Math.floor(H*d)){renderer.setSize(Math.floor(W*d),Math.floor(H*d),false);lens.size(canvas.width,canvas.height,0);ratio=d}
 const home=mode==='home',yard=zone==='yard'&&mode==='dress';
 const a=opening?startAngle*(1-fade(e/.7)):home?.052*sin(t*.37):angle;
 const pitch=opening?tilt+(.38-tilt)*fade(e/1.65):yard?.63:home?.147+.01*sin(t*.32):tilt;
 const target=yard?.67:1.12+fade(e/1.65)*.36+fade((e-.92)/.77)*.89;
 const span=yard?5.78:home?(W<H?3.47:3.84):mode==='sealed'&&W<H?3.38:3.64;
 const unit=Math.min(w/span,h/(yard?4.95:home?3.58:3.85));
 const distance=8.45/(opening?zoom+(1.16-zoom)*fade(e/.87):zoom)*(home?1+.008*sin(t*.39):1);
 const focal=8.45*unit;
 cam.fov=2*Math.atan(H/(2*focal))*180/PI;cam.aspect=W/H;
 cam.setViewOffset(W,H,Math.round(W/2-x-w/2),Math.round(H/2-y-h/2),W,H);
 cam.position.set(sin(a)*distance*cos(pitch),target+distance*sin(pitch),cos(a)*distance*cos(pitch));
 cam.lookAt(0,target,0);cam.updateMatrixWorld();
 back(t,a,room,area,W,H,cam,distance,focal,e);body.animate(t,e);ram.tick(t,e);lighting(room,t);
 if(e>0&&e<2.12)renderer.shadowMap.needsUpdate=true;
 light.intensity=fade((e-1.02)/.54)*(10-7*fade((e-1.75)/.8));
 lens.focus.value=distance-(yard?.12:.81)+.45*fade(e/1.5);
 // Hold both the front tassels and the collar in focus during close inspection.
 lens.aperture.value=yard?.004:(mode==='dress'?.011:.019)/Math.max(1,zoom);
 lens.render(t)
 }
 frame=requestAnimationFrame(draw);
 function stop(){
   cancelAnimationFrame(frame);
   const owned=new Set([world.environment,world.background,sm]);
   world.traverse(o=>{
     owned.add(o.geometry);owned.add(o.shadow);if(o.isInstancedMesh)owned.add(o);
     for(const m of [o.material].flat())if(m){
       owned.add(m);
       for(const value of Object.values(m))if(value?.isTexture)owned.add(value);
       for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)owned.add(u.value);
     }
   });
   for(const resource of owned)resource?.dispose?.();
   lens.dispose();world.clear();renderer.setRenderTarget(null);
   if(!borrowed)renderer.dispose();
 }
 return {stop,point,paint,objects,thumbnail,get angle(){return angle},get quality(){return limit},get canvas(){return canvas},
 move(a,b=0){if(!calm)body.tug(a);angle=(angle+a+3*PI)%TAU-PI;tilt=clamp(tilt+b,.06,.65);dirty=true},magnify(f){zoom=clamp(zoom*f,.68,1.68);dirty=true},
 fit(v){area=v;dirty=true},zone(v){zone=v;zoom=1;dirty=true},
 load(r,m){body.reset();mode=m;opening=0;angle=0;zoom=1;tilt=.197;paint(r,null);objects()},
 open(){startAngle=angle;opening=performance.now();renderer.shadowMap.needsUpdate=dirty=true},
 anchor(){const p=body.anchor().project(cam);return [(1+p.x)*el.clientWidth*.5,(1-p.y)*el.clientHeight*.5]},
 mouth(){const p=V(0,2.28,.23).project(cam);return [(1+p.x)*el.clientWidth*.5,(1-p.y)*el.clientHeight*.5]},
 finish(){opening=performance.now()-5000;renderer.shadowMap.needsUpdate=dirty=true},
 refresh(){renderer.shadowMap.needsUpdate=dirty=true}}
}
