import * as T from 'three';
import {thread,scale} from './plan.js';
import {tile,rand,TAU} from './art.js';
export const V=(...a)=>new T.Vector3(...a);
export function map(g){const m=new T.CanvasTexture(g.canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
export function add(p,geom,c,x=0,y=0,z=0){const m=new T.Mesh(geom,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.46}));p.add(m);m.position.set(x,y,z);return m}
export function ball(p,c,x,y,z,a,b=a,d=a){let o=add(p,new T.SphereGeometry(1,16,12),c,x,y,z);o.scale.set(a,b,d);return o}
export function drum(p,c,y,a,b,h,n=32){return add(p,new T.CylinderGeometry(a,b,h,n),c,0,y,0)}
export function cord(p,c,points,r,steps=32){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),steps,r,7,false),c)}
export function clear(group){group.traverse(o=>{o.geometry?.dispose();if(o.material&&!o.material.userData.keep)o.material.dispose()});group.clear()}
export function shade(){const g=tile(128),a=g.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,'#160507ff');a.addColorStop(.6,'#1b060995');a.addColorStop(1,'#16090700');g.fillStyle=a;g.fillRect(0,0,128,128);const m=new T.MeshBasicMaterial({transparent:true,map:map(g),depthWrite:false});m.userData.keep=true;return m}
export function shadow(p,m,x,z,w,h){const o=add(p,new T.PlaneGeometry(w,h),m,x,.004,z);o.rotation.x=-Math.PI/2;return o}
export function tray(p,m){
 const g=tile(1024),r=rand(24);g.fillStyle='#652e20';g.fillRect(0,0,1024,1024);
 for(let i=0;i<4000;i++){let v=r()*1040;g.beginPath();g.moveTo(0,v);for(let x=0;x<=1050;x+=12)g.lineTo(x,v+8*Math.sin(v*.013+x*.005)+3*Math.sin(v*.11-x*.022)+r());g.strokeStyle=r()>.5?'#ffc06c17':'#12050a33';g.lineWidth=r()*2;g.stroke()}
 const mat=new T.MeshStandardMaterial({map:map(g),roughness:.32});drum(p,mat,-.074,2.45,2.38,.145,64);drum(p,'#daa452',-.13,2.42,2.42,.029,64);drum(p,'#321714',-.216,2.38,2.25,.15,64);
 for(let i=0;i<10;i++)add(p,new T.BoxGeometry(.19,.86,.19),'#522018',1.98*Math.sin(i*TAU/10),-.68,1.98*Math.cos(i*TAU/10)).rotation.y=i*TAU/10;
 for(let radius of [2.26,2.31,2.438])add(p,new T.TorusGeometry(radius,.009,6,90),'#c4924e').rotation.x=Math.PI/2;
 shadow(p,m,0,0,3.4,2.45);
}
export function place(a){const x=(a[1]-128)/59,z=(a[2]-128)/59,l=Math.hypot(x,z),ratio=Math.max(1.3,Math.min(2.15,l))/(l||1);return l?[x*ratio,z*ratio]:[0,1.4]}
export function prop(a){
 const [k,,,tone,size,turn]=a,p=new T.Group(),gold='#eab658',dark='#472122',white='#ffeccd',red='#c6272a',jade='#277366';
 const C=tone?thread[tone-1]:[white,'#cb742b','#f9cb7f','#fe7912','#c95423',jade,white,red,'#d6994b',red,'#ee4358','#e1ab55','#623128','#d3e0d2',red,red,'#802419',gold][k];
 const b=(...v)=>ball(p,...v),d=(...v)=>drum(p,...v),box=(c,x,y,z,w,h,t)=>add(p,new T.BoxGeometry(w,h,t),c,x,y,z);
 if([0,5].includes(k)){
 d(C,.12,.245,.13,.22);d(gold,.23,.248,.248,.014);d(k?'#a5682f':'#e6af67',.24,.225,.225,.008);d(dark,.012,.12,.12,.02);
 if(!k)for(let i=0;i<9;i++)b(i<6?white:jade,.14*Math.cos(i*2.4),.25,.12*Math.sin(i*2.4),.053,.014,.024).rotation.y=i
 }else if(k===1){for(let i=0;i<8;i++)b(C,.12*Math.cos(i*.785),.05,.12*Math.sin(i*.785),.083,.046);d(C,.05,.11,.13,.08);d(gold,.1,.04,.05,.023)}
 else if(k===2){for(let i=0;i<3;i++)box(i===1?red:C,(i-1)*.14,.068,0,.137,.12,.36)}
 else if(k===3||k===4){b(C,0,.145,0,.174,.15);b(jade,.04,.299,0,.11,.016,.04).rotation.y=.33;d(dark,.309,.017,.02,.045)}
 else if([6,12,13].includes(k)){
 const t=k===12;b(C,0,.237,0,.232,.25);d(C,.46,t?.18:.085,.11,.1);d(t?dark:gold,.514,t?.224:.093,t?.23:.093,.026);d(dark,.527,t?.16:.072,t?.16:.072,.013);
 if(k===13)for(let i=-1;i<=1;i++){
 const x=i*.29+.08,y=1.16-i*.14;cord(p,'#432018',[[0,.5,0],[x*.35,.78,i*.08],[x,y,0]],.012,8);
 for(let j=0;j<5;j++){let z=i*.03,xx=x*(1-j*.12),yy=y-j*.082;for(let h=0;h<5;h++)b(j%2?'#ff8b92':'#db2042',xx+Math.sin(h*1.257)*.042,yy+.041*Math.cos(h*1.257),z,.032,.031,.022);b(gold,xx,yy,z+.03,.016)}
 }}else if(k===7){box('#b17347',0,.41,0,.02,.82,.02);box(white,0,.7,.01,.51,.63,.025);box(C,0,.94,.03,.51,.138,.021);b('#234062',0,.68,.04,.137,.137,.015);b(C,0,.724,.054,.128,.083,.015)}
 else if(k===8){for(let i=0;i<4;i++){let x=(i-1.5)*.113;let o=d(C,.05,.048,.048,.47);o.rotation.x=1.57;o.position.x=x;for(let z of [-.12,0,.12])for(let a of [-1,1])box(dark,x,.098,z,.062,.006,.01).rotation.y=a*.8}}
 else if(k===9||k===10){d(gold,.09,.136,.01,.18);d(C,.187,.136,.135,.04);d('#143d73',.22,.1,.12,.025);d(gold,.268,.032,.033,.1);if(k===10)for(let j=0;j<12;j++)cord(p,j%2?gold:C,[[0,.2,0],[j*.02-.12,.44,0],[j*.04-.22,.4+Math.sin(j)*.09,.11]],.013,8)}
 else if(k===11){for(let i=0;i<12;i++)cord(p,C,[[0,.7,0],[i*.02-.11,.13,0],[i*.035-.2,.05,.16],[i*.03-.17,.15,.3]],.012,9);d(red,.46,.073,.076,.07)}
 else if(k===14||k===15){b(C,0,.235,0,.22,.24);d(gold,.42,.122,.122,.03);d(k===14?dark:C,.474,.16,.11,.087);d(dark,.018,.13,.13,.03);b(gold,0,.21,.219,.054,.052,.008)}
 else if(k===16){box(C,0,.14,0,.5,.28,.35);box(gold,0,.22,0,.51,.02,.36);box(gold,0,.16,.18,.1,.11,.01)}
 else for(let i=0;i<5;i++){let o=d(C,.02+i*.04,.138,.137,.035);o.position.x=.03*Math.sin(i);box(dark,0,.2,0,.07,.009,.07)}
 const [x,z]=place(a);p.position.set(x,0,z);p.rotation.y=turn*TAU/16;p.scale.setScalar(scale(size));p.traverse(o=>o.userData.pick=a);return p
}
