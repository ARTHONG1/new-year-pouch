import * as T from 'three';
import {ball,cord,shadow,place} from './props.js';
import {rand} from './art.js';

// A miniature felt ram. Keep the curls in one batch per moving part.
export function lamb(world,sm){
 const root=new T.Group(),head=new T.Group(),random=rand(27),eyes=[];
 const wool=new T.MeshPhysicalMaterial({color:0xffebca,sheen:1,sheenColor:0xffebdb,roughness:.92});
 const brass=new T.MeshStandardMaterial({color:0xe6ae56,metalness:.77,roughness:.34});
 const red=new T.MeshPhysicalMaterial({color:0xad0e26,sheen:.8,sheenColor:0xfc7051,roughness:.76});
 world.add(root);root.add(head);head.position.set(0,.54,.085);shadow(root,sm,0,0,.96,.61);
 function fleece(parent,n,x,y,z,w,h,d){
   ball(parent,wool,x,y,z,w,h,d);
   const curls=new T.InstancedMesh(new T.SphereGeometry(1,9,7),wool,n),dummy=new T.Object3D();
   for(let i=0;i<n;i++){
     const f=2*(i+.5)/n-1,a=i*2.39996,r=Math.sqrt(1-f*f);
     dummy.position.set(x+w*r*Math.cos(a),y+h*f,z+d*r*Math.sin(a));
     dummy.scale.setScalar(.043+random()*.025);dummy.updateMatrix();curls.setMatrixAt(i,dummy.matrix);
   }
   curls.instanceMatrix.needsUpdate=true;parent.add(curls);
 }
 fleece(root,104,0,.29,-.036,.23,.191,.229);
 fleece(head,72,0,.094,-.034,.192,.141,.16);
 ball(head,'#c78b61',0,.008,.082,.192,.165,.146);
 ball(head,'#efc293',0,-.059,.183,.139,.089,.07);
 ball(head,'#4b231d',0,-.036,.25,.035,.021,.013);
 for(const s of [-1,1]){
   for(const z of [-.12,.085])ball(root,'#46221c',s*.124,.091,z,.049,.09,.049);
   ball(head,'#af603d',s*.236,.003,0,.111,.045,.061).rotation.z=-s*.43;
   const curl=Array.from({length:40},(_,i)=>{const a=i*.174,r=.137-.00276*i;return [s*(.21-r*Math.cos(a)),.107+r*Math.sin(a),.018+i*.0032]});
   cord(head,brass,curl,.033,48);
   const eye=new T.Group();head.add(eye);eye.position.set(.089*s,.02,.212);eyes.push(eye);
   ball(eye,'#180d0b',0,0,0,.023,.029,.014);ball(eye,'#fff6df',-.006,.01,.013,.006);
   cord(head,'#663329',[[0,-.047,.254],[0,-.07,.254],[s*.038,-.076,.25],[s*.052,-.065,.246]],.004,10);
 }
 for(let j=0;j<4;j++)ball(root,red,0,.399+j*.026,.028,.265-j*.009,.038,.252-j*.01);
 ball(root,red,.146,.331,.214,.058,.148,.039).rotation.z=.31;
 ball(root,brass,0,.379,.282,.045);ball(root,'#60311f',0,.365,.324,.012);
 root.visible=false;
 return {
   place(room,show){
     // Never evict a decoration. Prefer the side with a clear space on the tray.
     const positions=[[-1.19,.62],[1.19,.62],[-1.1,1.14],[1.1,1.14]];
     const pos=show&&positions.find(([x,z])=>room.items.every(a=>{const [u,v]=place(a);return Math.hypot(u-x,v-z)>.33+.265*2**((a[4]-4)/4)}));
     root.visible=!!pos;if(pos){root.position.set(pos[0],.013,pos[1]);root.rotation.y=-Math.sign(pos[0])*.38}
   },
   tick(t,e){if(!root.visible)return;
     head.rotation.z=.064*Math.sin(t*1.41);head.rotation.x=.048*Math.sin(2*t)-.45*Math.min(1,e);
     head.rotation.y=.14*Math.sin(.87*t);const blink=1-.95*Math.max(0,1-Math.abs((t%4.27)-2)/.108);
     for(const eye of eyes)eye.scale.y=blink;
   }
 };
}
