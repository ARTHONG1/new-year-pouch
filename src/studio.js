import * as T from 'three';
import {TAU} from './art.js';
// Build a spherical light field from the paper doors, overhead diffuser and strips of sunlight.
function windows(){
 const w=384,h=192,rgb=new Uint16Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const phi=(j/h-.5)*Math.PI,a=(i/w-.5)*TAU,y=Math.sin(phi),x=Math.cos(a)*Math.cos(phi),z=Math.sin(a)*Math.cos(phi);
   const panel=(u,v,b,c)=>Math.abs(u)<b&&Math.abs(v)<c;
   const grid=(u,v)=>Math.abs(Math.sin(u*28))>.16&&Math.abs(Math.sin(v*32))>.12;
   const key=x<0&&panel(z-.34,y-.33,.35,.47)?(grid(z,y)?4.8:.35):0;
   const doorway=x>0&&panel(z+.25,y-.08,.16,.55)?(grid(z,y)?6.4:.7):0;
   const strip=z<0&&panel(x,y-.12,.9,.045)?8:0;
   const crown=4.2*Math.pow(Math.max(0,y),22),bare=.024+.075*(1+y);
   const rgbf=[bare+key+doorway+strip+crown,bare+.78*key+.51*doorway+.7*strip+.94*crown,bare+.54*key+.21*doorway+.32*strip+1.12*crown,1];
   for(let k=0;k<4;k++)rgb[(j*w+i)*4+k]=T.DataUtils.toHalfFloat(rgbf[k]);
 }
 const t=new T.DataTexture(rgb,w,h,T.RGBAFormat,T.HalfFloatType);t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
export function lightRoom(renderer,world,key,rim,ambient){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
 if(hdr){world.environment=windows();world.environmentIntensity=.41}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 key.castShadow=true;key.position.set(-4.8,5,3.4);key.target.position.set(0,1,0);world.add(key.target);
 const sh=key.shadow;sh.mapSize.set(1536,1536);sh.bias=-.00022;sh.normalBias=.006;sh.radius=3.25;
 Object.assign(sh.camera,{left:-2.65,right:2.65,top:2.3,bottom:-2.8,near:.7,far:13});sh.camera.updateProjectionMatrix();
 rim.position.set(3.6,3.2,-3.7);
 const fill=new T.DirectionalLight(0xffd496,.54);fill.position.set(1.2,.61,4);world.add(fill);
 return (room,t)=>{
   const day=!room.sky,flame=room.lights*(1+.023*Math.sin(t*3.2));
   key.color.set(day?0xffefe0:0xc3d5ff);key.intensity=day?2.72:1.76;
   ambient.color.set(day?0xffe9dd:0x95b1ff);ambient.intensity=(day?.43:.32)+(hdr?0:.58);
   rim.color.set(day?0xffcb83:0x98baff);rim.intensity=day?4.85:3.6;
   fill.intensity=.21+flame*.11;world.environmentIntensity=(day?.44:.29)+flame*.019;
 }
}
