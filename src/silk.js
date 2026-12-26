import * as T from 'three';
import {tile,cloth,jacquard,rand,TAU,stitch,circle} from './art.js';
import {silk} from './plan.js';
import {map,add,cord,V,ball,drum} from './props.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {sin,cos,PI,exp}=Math;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const gauss=x=>exp(-x*x);

// Radius along the meridian. Hermite tangents give a loaded bottom and a compressed waist.
const silhouette=[.60,.935,1.105,1.2,1.245,1.248,1.218,1.165,1.085,.98,.858,.728,.60,.48,.382,.36,.417,.49,.586,.68,.785];
function radius(v){
 const i=Math.min(19,Math.floor(v*20)),t=20*v-i,b=silhouette[i],c=silhouette[i+1];
 const m=(c-(silhouette[i-1]??.16))*.5,n=((silhouette[i+2]??.86)-b)*.5;
 return b+(m+((3*(c-b)-2*m-n)+(2*(b-c)+m+n)*t)*t)*t
}
function pleat(a,v,q){
 const neck=smooth((v-.26)/.44),lip=smooth((v-.756)/.244),bottom=gauss((v-.082)/.116);
 const phase=14*a+.83*sin(4*a+.55)+.55*sin(7*a+v*3)+.34*sin(9*a-.26)+2.3*(v-.73)*sin(5*a)+1.25*v;
 const crest=cos(phase),trough=gauss((crest+1)*2.75),fold=.63*crest-.63*trough+.12*sin(phase*2+.2);
 const tension=(.037*bottom+.007+neck*(.073+.032*sin(5*a+v*3))+.088*lip)*(1-.55*q);
 const belly=gauss((v-.45)/.21),crease=sin(a*9+sin(6*a+v*5)+v*3.5);
 const r=radius(v)+q*(.49*smooth((v-.4)/.32)-.19*lip)+tension*fold+.043*belly*crease*(1-.78*gauss(sin(a)*2.8))
   +.018*sin(6*a-v*2)+.024*sin(4*a+v*7)+.018*bottom*sin(21*a+6*v)+.006*sin(27*a+19*v)*neck;
 const y=2.43*v+lip*(.079*sin(5*a+.4)+.04*cos(3*a)+.022*crest)-q*.21*neck+.022*sin(a*5+.61)*sin(v*PI)+bottom*.009*sin(11*a)*smooth(v*40);
 return [sin(a)*r,y,cos(a)*r*(.746+.12*neck), (1-.38*neck*trough-.3*gauss((v-.737)/.035)-.19*bottom*trough)*(.58+.42*smooth(v/.17))]
}
function fabric(){
 const g=tile(2048,1024),embroidery=map(g),damask=map(jacquard());
 embroidery.wrapS=damask.wrapS=damask.wrapT=T.RepeatWrapping;damask.colorSpace=T.NoColorSpace;
 const color=new T.Color();
 const mat=new T.MeshPhysicalMaterial({map:embroidery,side:T.DoubleSide,sheen:.44,sheenRoughness:.41,sheenColor:0xe69a74,roughness:.54,anisotropy:.58,anisotropyRotation:1.57});
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{dye:{value:color},brocade:{value:damask}});
   shader.vertexShader='attribute float compression; varying float occlusion;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n occlusion=compression;');
   shader.fragmentShader='uniform vec3 dye; uniform sampler2D brocade; varying float occlusion;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
     vec2 st=vMapUv;vec4 thread=texture2D(map,st);float gold=thread.a;
     vec2 texel=vec2(1./2048.,1./1024.);
     vec4 adj=vec4(texture2D(map,st+texel*vec2(1.8,0.)).a,texture2D(map,st-texel*vec2(1.8,0.)).a,
                   texture2D(map,st+texel*vec2(0.,1.8)).a,texture2D(map,st-texel*vec2(0.,1.8)).a);
     vec2 bevel=adj.xz-adj.yw;
     float jac=texture2D(brocade,st*vec2(8.,2.5)).r;
     float warp=sin(st.x*3895.57+sin(st.y*70.)*.31),weft=cos(st.y*1590.);
     float crossStitch=sin(st.y*1418.+st.x*2582.+1.6*sin(st.y*90.));
     float silkGlint=.93+.1*warp+.05*weft+.055*warp*weft;
     float under=1.-.57*max(adj.z,adj.x)*(1.-gold);
     vec3 satin=(dye*(.86+.54*jac)+vec3(.038,.021,.009)*jac)*silkGlint*under;
     diffuseColor=vec4(mix(satin,thread.rgb*(.84+.20*crossStitch+.045*warp),gold),1.);
    `)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.51-.15*jac,.285+.073*crossStitch,gold);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=.68*gold;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal-tbn[0]*(bevel.x*.46+.027*warp+.048*gold*crossStitch)-tbn[1]*(bevel.y*.46+.019*weft));`)
    .replace('#include <opaque_fragment>',`outgoingLight*=occlusion*(gl_FrontFacing?1.:.23);
      vec3 viewDir=normalize(vViewPosition);
      float rimThread=pow(1.-abs(clamp(dot(normal,viewDir),-1.,1.)),3.);
      float flash=pow(max(dot(reflect(-viewDir,normal),normalize(vec3(.64,.56,.48))),0.),18.);
      outgoingLight+=gold*vec3(.19,.084,.016)*(.85+.45*crossStitch+4.2*flash);
      outgoingLight+=occlusion*rimThread*vec3(.16,.078,.04)*(.58+.42*jac);
      #include <opaque_fragment>`);
 };
 return {mat,paint(r,a){color.set(silk[r.silk]);cloth(g,r,a);embroidery.needsUpdate=true}}
}
// The hem uses the very same control points as the cloth. Morph a pair of meshes on the GPU.
export function sack(world){
 const group=new T.Group();world.add(group);
 const f=fabric(),geo=new T.PlaneGeometry(1,1,320,108),uv=geo.attributes.uv;
 const ao=new T.BufferAttribute(new Float32Array(uv.count),1);geo.setAttribute('compression',ao);
 const brass=new T.MeshStandardMaterial({color:0xffbd56,roughness:.235,metalness:.86});
 const garnet=new T.MeshPhysicalMaterial({color:0x710415,roughness:.42,sheen:.65,sheenColor:0xff996e});
 const jade=new T.MeshPhysicalMaterial({color:0x0a655d,roughness:.21,clearcoat:1,clearcoatRoughness:.105});
 const profile=q=>{
   const shell=q?geo.clone():geo,xyz=shell.attributes.position;
   for(let i=0;i<uv.count;i++){
     const [x,y,z,d]=pleat((uv.getX(i)-.5)*TAU,uv.getY(i),q);xyz.setXYZ(i,x,y,z);if(!q)ao.setX(i,d)
   }
   shell.computeVertexNormals();const n=shell.attributes.normal;
   for(let j=0;j<=108;j++){const i=j*321,v=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,i+320)).normalize();n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i+320,v.x,v.y,v.z)}
   return shell
 };
 const modes=[];
 function morph(a,b,m){a.morphAttributes.position=[b.attributes.position];a.morphAttributes.normal=[b.attributes.normal];a.computeBoundingSphere();const o=add(group,a,m);modes.push(o);return o}
 const bag=morph(profile(0),profile(1),f.mat);
 for(const [v,r,mat] of [[1,.018,brass],[.976,.009,brass],[.716,.031,garnet],[.733,.023,brass],[.75,.03,garnet],[.766,.015,brass]]){
   function edge(q){const pts=Array.from({length:260},(_,i)=>{const a=TAU*i/260;if(v>.9)return V(...pleat(a,v,q).slice(0,3));
     const d=.449+.486*q+.006*cos(14*a);return V(sin(a)*d,v*2.43-.21*q+.009*sin(a*3),cos(a)*d*.87)});
     return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),390,r,8,true)}
   morph(edge(0),edge(1),mat)
 }
 const ties=[-1,1].map(sign=>knot(group,sign,brass,garnet,jade));
 // A silk roundel on the knot, independent of the sender's editable embroidery.
 const face=tile(256),texture=map(face),holder=ties[1].bow;
 const token=add(holder,new T.CircleGeometry(.151,56),new T.MeshStandardMaterial({map:texture,roughness:.4,metalness:.22}),0,.006,.29);
 const rim=add(holder,new T.TorusGeometry(.15,.011,8,56),brass,0,.006,.29);
 let motif,velocity=0,swing=0,last=0;
 function paint(r,a,id){
   f.paint(r,a);if(motif===id&&id)return;
   motif=id;rim.visible=token.visible=!!id;if(!id)return;
   face.save();face.translate(128,128);circle(face,0,0,131,'#7b1421');face.strokeStyle='#ffda80';face.lineWidth=3;circle(face,0,0,112);
   face.scale(2.05,2.05);stitch(face,id,'#ffde85');face.restore();texture.needsUpdate=true
 }
 group.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 return {bag,paint,anchor:()=>token.getWorldPosition(V()),
 reset(){last=swing=velocity=0},tug(a){velocity=Math.max(-3.4,Math.min(3.4,velocity-a*7))},
 animate(t,e){
   let dt=Math.min(.12,Math.max(0,t-last));last=t;
   while(dt>0){const step=Math.min(dt,1/120);velocity-=(73*swing+5.7*velocity)*step;swing+=velocity*step;dt-=step}
   const q=smooth((e-1.07)/.79),p=smooth((e-.49)/.96);for(const m of modes)m.morphTargetInfluences[0]=q;
   ties.forEach(({bow,pendant},i)=>{const s=i?1:-1;bow.position.set(s*.86*p,1.79-.22*q-.17*p,.46+.24*p);bow.rotation.z=-s*p*.37;bow.scale.x=1-.58*p;
     const release=Math.max(0,e-.78-i*.065);
     pendant.rotation.z=-bow.rotation.z+s*(.025*sin(t*1.4+i)+.15*sin(p*PI)+.26*exp(-release*2.35)*sin(10*release))+swing*(1+i*.16);
     pendant.rotation.x=.18*swing+.05*sin(t*1.9+i)*sin(p*PI)})}}
}

function knot(group,s,gold,red,jade){
 const bow=new T.Group(),pendant=new T.Group(),random=rand(s+45);group.add(bow);bow.add(pendant);
 // Twist three cords along parallel-transport frames rather than using an untwisted tube.
 function braid(path,r,n){
   const spline=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x*s,y,z))),frame=spline.computeFrenetFrames(n,false);
   for(let i=0;i<3;i++){
     const points=Array.from({length:n+1},(_,k)=>{const a=k*.69+TAU*i/3;
       return spline.getPointAt(k/n).addScaledVector(frame.normals[k],r*.48*sin(a)).addScaledVector(frame.binormals[k],r*.48*cos(a)).toArray()});
     cord(bow,i===0?gold:red,points,r*.58,n)
   }
 }
 braid([[.02,-.03,.09],[.25,.103,.08],[.56,.24,.014],[.72,.18,-.019],[.616,.043,.05],[.31,-.023,.136],[.045,.041,.132]],.038,166);
 braid([[0,.015,.17],[.264,-.076,.15],[.472,-.125,.115],[.538,-.019,.03],[.29,.053,.068],[0,.034,.18]],.03,108);
 braid([[.05,.034,.156],[.266,-.108,.187],[.55,-.238,.22],[.735,-.38,.304],[.785,-.529,.365]],.026,92);
 for(let j=0;j<3;j++){
   const a=TAU*j/6+PI*.175;
   const points=Array.from({length:35},(_,i)=>{const u=TAU*i/34,r=.086*(1-cos(u));return [s*(r*sin(a)+.056*sin(u)*cos(a)),r*cos(a)-.056*sin(u)*sin(a),.14+.033*sin(2*u+j)]});
   cord(bow,j===1?red:gold,points,.019,40)
 }
 if(s===1){ball(bow,gold,0,.006,.202,.108,.108,.056);ball(bow,jade,0,.006,.244,.075,.075,.038);
   for(let i=0;i<16;i++)ball(bow,gold,.092*sin(TAU*i/16),.006+.092*cos(TAU*i/16),.238,.013)}
 pendant.position.set(.785*s,-.52,.365);
 for(const [y,r,h,m] of [[-.02,.046,.035,gold],[-.054,.042,.036,red],[-.092,.06,.045,gold],[-.164,.083,.085,jade],[-.238,.061,.035,gold],[-.271,.046,.046,red]])ball(pendant,m,0,y,0,r,h,r);
 for(let j=0;j<7;j++)drum(pendant,gold,-.307-j*.008,.045+j*.005,.054+j*.005,.007);
 for(let j=0;j<11;j++){const a=TAU*j/11;ball(pendant,gold,.076*sin(a),-.36,.076*cos(a),.013)}
 const thread=new T.MeshStandardMaterial({vertexColors:true,roughness:.42});
 const yarn=[];
 for(let i=0;i<98;i++){
   const a=i*2.39996,d=Math.sqrt(random()),l=.448+random()*.054+.024*sin(3*a),u=.12+d*.86;
   const curve=new T.CatmullRomCurve3([0,.15,.48,.74,1].map(h=>{
     const r=(.068+.052*h)*u;return V(cos(a)*r+s*h*.022+.007*sin(h*8+a),-.346-h*l,sin(a)*r+.028*h+.018*sin(h*4)+.009*random())
   }));
   const fiber=new T.TubeGeometry(curve,9,.0062+random()*.0022,4),col=new T.Color(i%13?0xbc0a24:0xffb343).multiplyScalar(.34+random()*.88);
   const rgb=new Float32Array(fiber.attributes.position.count*3);for(let j=0;j<rgb.length;j+=3)col.toArray(rgb,j);
   fiber.setAttribute('color',new T.BufferAttribute(rgb,3));yarn.push(fiber)
 }
 add(pendant,mergeGeometries(yarn),thread);return {bow,pendant}
}
