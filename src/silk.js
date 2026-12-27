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
 // Narrow valleys branch out from the drawstring; keep the seal on the flatter belly.
 const pull=gauss((v-.56)/.146)*(1-.79*q),ridge=cos(13*a+5*sin(a*2)*(.72-v)+.72*sin(5*a+v*11));
 const tuck=pull*(.018*ridge-.027*gauss((ridge+1)*4))+.012*bottom*sin(17*a+12*v+sin(6*a));
 const hem=.009*gauss((v-.119)/.021)+.008*gauss((v-.963)/.014);
 const r=radius(v)+tuck+hem+q*(.49*smooth((v-.4)/.32)-.19*lip)+tension*fold+.043*belly*crease*(1-.78*gauss(sin(a)*2.8))
   +.018*sin(6*a-v*2)+.024*sin(4*a+v*7)+.018*bottom*sin(21*a+6*v)+.006*sin(27*a+19*v)*neck;
 const y=2.43*v+lip*(.079*sin(5*a+.4)+.04*cos(3*a)+.022*crest)-q*.21*neck+.022*sin(a*5+.61)*sin(v*PI)+bottom*.009*sin(11*a)*smooth(v*40);
 return [sin(a)*r,y,cos(a)*r*(.746+.12*neck), (1-.43*neck*trough-.33*gauss((v-.737)/.042)-.19*bottom*trough-.13*pull*gauss((ridge+1)*4))*(.39+.61*smooth(v/.17))]
}
// One tile for all eight silks. Four-shaft twill: at each crossing a different
// yarn rises to the face. Mip filtering removes the fine threads at a distance.
function loom(){
 const n=128,rgba=new Uint8Array(n*n*4),random=rand(41);
 const gain=Array.from({length:32},()=>random()-.5);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(y*n+x),u=TAU*x/n,v=TAU*y/n;
   const a=16*u+.16*sin(3*v+u),b=16*v+.18*sin(2*u-v);
   const top=.5+.45*cos(4*(u-v)),lint=random()-.5;
   const warp=gain[x>>3],weft=gain[16+(y>>3)];
   rgba[i]=128+99*top*sin(a)+22*lint;
   rgba[i+1]=128+99*(1-top)*sin(b)+22*lint;
   rgba[i+2]=128+75*(top*cos(a)+(1-top)*cos(b))+47*(warp+weft)+34*lint;
   rgba[i+3]=128+104*sin(19*u+13*v+.6*sin(4*v)+.3*sin(5*u))+39*lint;
 }
 const t=new T.DataTexture(rgba,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.needsUpdate=true;return t
}
function fabric(){
 const g=tile(2048,1024),embroidery=map(g),damask=map(jacquard()),weave=loom();
 embroidery.wrapS=damask.wrapS=damask.wrapT=T.RepeatWrapping;damask.colorSpace=T.NoColorSpace;
 const color=new T.Color(),pearl=new T.Color(0xffefd7);
 const mat=new T.MeshPhysicalMaterial({map:embroidery,side:T.DoubleSide,sheen:.52,sheenRoughness:.47,roughness:.48,anisotropy:.66,anisotropyRotation:1.57});
 // These belong to this fabric but only live on the compiled shader, not mat.uniforms.
 mat.addEventListener('dispose',()=>{damask.dispose();weave.dispose()});
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{dye:{value:color},brocade:{value:damask},weave:{value:weave}});
   shader.vertexShader='attribute float compression; varying float occlusion;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n occlusion=compression;');
   shader.fragmentShader='uniform vec3 dye; uniform sampler2D brocade, weave; varying float occlusion;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
     vec2 st=vMapUv;
     vec4 yarn=texture2D(weave,st*vec2(33.,12.))*2.-1.;
     float jac=smoothstep(.14,.67,texture2D(brocade,st*vec2(8.,2.5)).r);
     float lustre=.96+.29*yarn.b;
     vec3 satin=(dye*(.91+.46*jac)+vec3(.042,.026,.017)*jac)*lustre;

     // Padded satin stitch: rounded flanks, shadow on the lower right,
     // and a band of twisted floss across the crown of each raised stroke.
     vec4 thread=texture2D(map,st);
     vec2 dx=vec2(2.5/2048.,0.),dy=vec2(0.,2.95/1024.);
     vec4 adj=vec4(texture2D(map,st+dx).a,texture2D(map,st-dx).a,
                   texture2D(map,st+dy).a,texture2D(map,st-dy).a);
     vec2 flank=adj.xz-adj.yw;
     float relief=smoothstep(.005,.91,thread.a);
     float under=1.-(1.-relief)*(.43*max(adj.y,adj.z)+.10*max(adj.x,adj.w));
     vec3 floss=min(vec3(1.),thread.rgb/max(.42,thread.a));
     float gilt=smoothstep(.1,.6,floss.r-floss.b)*smoothstep(.1,.38,floss.g);
     float crest=1.-.21*dot(flank,flank);
     diffuseColor=vec4(mix(satin,floss*crest*(1.05+.29*yarn.a),relief),1.);
    `)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.475-.135*jac-.056*yarn.b,.354-.065*gilt-.065*yarn.a,relief);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=(.17+.44*gilt)*relief;')
    .replace('#include <normal_fragment_maps>',`
      // The UVs stretch around the waist. Re-orthogonalise the tangent frame
      // so even steep folds give the warp and weft equal lighting response.
      vec3 along=normalize(tbn[1]);
      vec3 across=normalize(cross(along,normal))*faceDirection;
      vec2 slope=mix(-yarn.rg*.096,flank*.51+yarn.a*vec2(.12,.08),relief);
      normal=normalize(normal-across*slope.x-along*slope.y);
      float turn=mix(jac*.85,.62,relief);
      tbn[1]=normalize(mix(along,across,turn));
      tbn[0]=normalize(cross(tbn[1],normal))*faceDirection;
      tbn[1]=cross(normal,tbn[0])*faceDirection;`)
    .replace('#include <opaque_fragment>',`
      outgoingLight+=floss*relief*(.065+.12*gilt)*crest;
      outgoingLight*=occlusion*under*(gl_FrontFacing?1.:.21);
      #include <opaque_fragment>`);
 };
 return {mat,paint(r,a){
   color.set(silk[r.silk]);mat.sheenColor.copy(color).lerp(pearl,.32);
   cloth(g,r,a);embroidery.needsUpdate=true
 }}
}
// The hem uses the very same control points as the cloth. Morph a pair of meshes on the GPU.
export function sack(world){
 const group=new T.Group();world.add(group);
 const f=fabric(),geo=new T.PlaneGeometry(1,1,320,108),uv=geo.attributes.uv;
 const ao=new T.BufferAttribute(new Float32Array(uv.count),1);geo.setAttribute('compression',ao);
 const brass=new T.MeshStandardMaterial({color:0xffc66a,roughness:.263,metalness:.82});
 const garnet=new T.MeshPhysicalMaterial({color:0x92091f,roughness:.43,sheen:.58,sheenColor:0xff7661});
 const jade=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.246,clearcoat:.88,clearcoatRoughness:.105,emissive:0x012124,emissiveIntensity:.43});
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
 const token=add(holder,new T.CircleGeometry(.151,56),new T.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.004,roughness:.39,metalness:.26}),0,.006,.29);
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

// Cloudy jade beneath a polished skin. Bake the veins and transmitted glow
// into the stone, not its lighting: the clearcoat still tracks the windows.
function stone(parent,jade,x,y,z,r,h,d){
 const sphere=new T.SphereGeometry(1,32,22),pos=sphere.attributes.position;
 const rgb=new Float32Array(pos.count*3),deep=new T.Color(0x034740),pale=new T.Color(0x76e6b6),c=new T.Color();
 for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
   const grain=sin(u*6+v*4+w*3+.48*sin(v*14-w*4));
   const cloud=.23+.16*grain+.07*sin(v*11+u*4)+.24*gauss((grain-.57)*6);
   c.copy(deep).lerp(pale,Math.max(0,cloud-.19*v)).multiplyScalar(1-.53*v*v).toArray(rgb,i*3)
 }
 sphere.setAttribute('color',new T.BufferAttribute(rgb,3));
 add(parent,sphere,jade,x,y,z).scale.set(r,h,d)
}
// Keep the moving pendant independent, but draw all its goldwork at once.
function batch(parent,mat){
 const parts=parent.children.filter(o=>o.material===mat);
 if(parts.length<2)return;
 const mesh=mergeGeometries(parts.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}));
 parent.remove(...parts);add(parent,mesh,mat)
}
// These tiny granules are only a few pixels across even at maximum zoom.
function granule(parent,mat,x,y,z,r){
 add(parent,new T.SphereGeometry(r,9,6),mat,x,y,z)
}
function knot(group,s,gold,red,jade){
 const bow=new T.Group(),pendant=new T.Group(),random=rand(s+45);group.add(bow);bow.add(pendant);
 // Darken the inside of each ply where it presses into the other two.
 const silkCord=red.clone(),giltCord=gold.clone();
 silkCord.vertexColors=giltCord.vertexColors=true;giltCord.roughness=.32;
 // Twist three cords along parallel-transport frames rather than using an untwisted tube.
 function braid(path,r,n){
   const spline=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x*s,y,z))),frame=spline.computeFrenetFrames(n,false);
   for(let i=0;i<3;i++){
     const points=Array.from({length:n+1},(_,k)=>{const a=k*.69+TAU*i/3;
       return spline.getPointAt(k/n).addScaledVector(frame.normals[k],r*.48*sin(a)).addScaledVector(frame.binormals[k],r*.48*cos(a)).toArray()});
     const ply=cord(bow,i===0?giltCord:silkCord,points,r*.61,n);
     const {position,uv,normal}=ply.geometry.attributes,colors=new Float32Array(3*uv.count);
     const center=V(),radial=V(),out=V(),ring=ply.geometry.parameters.radialSegments+1;
     for(let j=0;j<uv.count;j++){
       if(j%ring===0)spline.getPointAt(uv.getX(j),center);
       radial.fromBufferAttribute(position,j).sub(center).normalize();out.fromBufferAttribute(normal,j);
       const light=.51+.47*smooth(.12+.88*radial.dot(out))+.095*cos(TAU*(uv.getX(j)*n*.41+uv.getY(j)*2));
       colors.fill(light,j*3,j*3+3)
     }
     ply.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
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
 if(s===1){
   ball(bow,gold,0,.006,.2,.122,.122,.061);stone(bow,jade,0,.006,.24,.087,.087,.045);
   add(bow,new T.TorusGeometry(.086,.008,8,48),gold,0,.006,.248);
   for(let i=0;i<20;i++)granule(bow,gold,.105*sin(TAU*i/20),.006+.105*cos(TAU*i/20),.237,.012)
 }
 pendant.position.set(.785*s,-.52,.365);
 for(const [y,r,h,m] of [[-.02,.046,.035,gold],[-.054,.042,.036,red],[-.092,.06,.045,gold],[-.238,.061,.035,gold],[-.271,.046,.046,red]])ball(pendant,m,0,y,0,r,h,r);
 stone(pendant,jade,0,-.164,0,.087,.091,.087);
 for(const y of [-.104,-.224])add(pendant,new T.TorusGeometry(.067,.008,7,32),gold,0,y).rotation.x=PI/2;
 // Scalloped bead caps, and a pair of fillets just above the tassel.
 for(let j=0;j<12;j++){
   const a=TAU*j/12;
   for(const side of [-1,1]){
     const leaf=add(pendant,new T.SphereGeometry(1,8,6),gold,.067*sin(a),-.164+side*.054,.067*cos(a));
     leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=-side*.66;
     leaf.scale.set(.013,j%2?.018:.029,.006)
   }
 }
 for(let j=0;j<7;j++)drum(pendant,gold,-.307-j*.008,.045+j*.005,.054+j*.005,.007);
 for(let j=0;j<11;j++){const a=TAU*j/11;granule(pendant,gold,.076*sin(a),-.36,.076*cos(a),.013)}
 for(const m of [gold,red,silkCord,giltCord])batch(bow,m);
 batch(pendant,gold);batch(pendant,red);
 const thread=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.5,sheen:.48,sheenColor:0xff8766,sheenRoughness:.4});
 const yarn=[];
 for(let i=0;i<98;i++){
   const a=i*2.39996,d=Math.sqrt(random()),l=.448+random()*.054+.024*sin(3*a),u=.12+d*.86;
   const curve=new T.CatmullRomCurve3([0,.15,.48,.74,1].map(h=>{
     const r=(.068+.052*h)*u;return V(cos(a)*r+s*h*.022+.007*sin(h*8+a),-.346-h*l,sin(a)*r+.028*h+.018*sin(h*4)+.009*random())
   }));
   const fiber=new T.TubeGeometry(curve,9,.0062+random()*.0022,4),col=new T.Color(i%13?0xc50925:0xffb343).multiplyScalar((.43+random()*.76)*(.45+.65*d));
   const rgb=new Float32Array(fiber.attributes.position.count*3);for(let j=0;j<rgb.length;j+=3){
     const root=.42+.58*smooth(fiber.attributes.uv.getX(j/3)*4);rgb[j]=col.r*root;rgb[j+1]=col.g*root;rgb[j+2]=col.b*root
   }
   fiber.setAttribute('color',new T.BufferAttribute(rgb,3));yarn.push(fiber)
 }
 add(pendant,mergeGeometries(yarn),thread);return {bow,pendant}
}
