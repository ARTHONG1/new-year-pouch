import {chars} from './link.js';

const W=1080, column=874;
// Use the same bold face for wrapping, ink bounds and final drawing.
const face=size=>`700 ${size}px AppleMyungjo, Batang, "Noto Serif KR", serif`;

// Keep each grapheme intact. Prefer a nearby word boundary but never drop spaces.
function layout(c,{to,from,text}){
 const rows=[];
 const lines=text.split('\n');
 const size=Math.max(38,Math.min(56,Math.floor(2080/lines.length)));
 // Keep letters large on a narrow phone. Reduce leading, not ink, on tall notes.
 const leading=lines.length>36 ? .42 : .6;
 function add(part,px,kind){
  c.font=face(px);
  const units=chars(part);
  let first=0;
  do{
   let last=first,space=first,line='';
   while(last<units.length){
    const next=line+units[last];
    if(last>first&&c.measureText(next).width>column)break;
    line=next;
    if(/\s/u.test(units[last++]))space=last;
   }
   if(last<units.length&&space>first+(last-first)*.65){last=space;line=units.slice(first,last).join('')}
   const m=c.measureText(line),left=Math.max(0,m.actualBoundingBoxLeft||0);
   const width=left+Math.max(m.width,m.actualBoundingBoxRight||0);
   const up=Math.max(.85*px,m.actualBoundingBoxAscent||0),down=Math.max(.22*px,m.actualBoundingBoxDescent||0);
   rows.push({kind,line,px,left,width,up,height:up+down+(line ? leading : .08)*px});
   first=last;
  }while(first<units.length);
 }
 if(to)add(to+'에게',48,'to');
 for(const line of lines)add(line,size,'body');
 if(from)add(from+' 드림',48,'from');
 let y=0;
 for(const [i,r] of rows.entries()){
  if(i&&rows[i-1].kind!==r.kind)y+=r.kind==='from'?58:24;
  r.baseline=y+r.up;y+=r.height;
 }
 const height=Math.max(1400,Math.ceil(560+y+225));
 return {rows,height,top:560+(height-785-y)*.46,center:chars(text).length<=78};
}

function landscape(c,h){
 let seed=170129;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function wash(x,y,r,color){
  const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r);
 }
 c.fillStyle='#f7ebd3';c.fillRect(0,0,W,h);
 for(let i=0;i<h/23;i++)wash(rand()*W,rand()*h,90+rand()*260,i%3?'#bb803610':'#fffcef6b');
 for(const x of [0,W]){
  const edge=c.createLinearGradient(x,0,x?W-100:100,0);edge.addColorStop(0,'#a96e2e26');edge.addColorStop(1,'#a96e2e00');
  c.fillStyle=edge;c.fillRect(x?W-100:0,0,100,h);
 }
 wash(540,277,330,'#ffd188cc');wash(540,260,190,'#fff5c9');
 const sun=c.createLinearGradient(0,165,0,327);sun.addColorStop(0,'#c9422a');sun.addColorStop(1,'#fc9c51');
 c.fillStyle=sun;c.beginPath();c.arc(540,249,81,0,Math.PI*2);c.fill();
 for(let i=0;i<42;i++){
  c.fillStyle='#fff0c336';c.fillRect(rand()*830,265+rand()*58,65+rand()*300,rand()*4);
 }
 // Irregular ridgelines; dilute each stroke toward the waterline.
 function ridge(x0,x1,base,rise,ink,trees=false){
  const profile=[base-rise,base];
  for(let k=0;k<9;k++){
   for(let j=profile.length-1;j>0;j--){
    const mid=(profile[j]+profile[j-1])/2;
    profile.splice(j,0,mid+(rand()-.5)*rise*1.12*.59**k);
   }
  }
  for(let pass=0;pass<3;pass++){
   const g=c.createLinearGradient(0,base-rise*.8,0,base+18);
   g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');c.fillStyle=g;
   c.beginPath();c.moveTo(x0,base+19);
   profile.forEach((y,i)=>c.lineTo(x0+(x1-x0)*i/512,y+pass*7+rand()*4));
   c.lineTo(x1,base+19);c.closePath();c.fill();
  }
  if(!trees)return;
  c.fillStyle='#34373395';
  for(let i=0;i<90;i++){
   const n=Math.floor(rand()**2*420),x=x0+(x1-x0)*n/512,y=profile[n]+6,t=(9+rand()**4*45)*(1-n/540);
   c.fillRect(x,y-t,1.4,t+3);
   for(let j=1;j<13;j++){
    const a=t*j/15,b=(j%2?-1:1)*a*(.16+rand()*.26);
    c.beginPath();c.moveTo(x,y-t+a*.65);c.lineTo(x+b,y-t+a);c.lineTo(x,y-t+a+1);c.fill();
   }
  }
 }
 ridge(0,684,334,174,'#81736133');ridge(W,399,348,198,'#84796936');
 ridge(0,540,385,209,'#53595149');ridge(W,523,389,136,'#57574c44');
 ridge(0,397,444,126,'#30363581',true);ridge(W,735,461,154,'#35393688',true);
 for(let i=0;i<300;i++){
  const t=rand(),x=(rand()-.5)*(128+370*t);
  c.fillStyle=Math.abs(x)<42+t*24?'#e4783640':i%2?'#fff7da96':'#9a845025';
  c.fillRect(540+x-rand()*42,349+t*145,rand()*65+2,rand()*2.4);
 }
 for(const [x,y,s] of [[689,167,1],[731,147,.77],[764,148,.5],[659,200,.57],[814,132,.4]]){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#464238';c.beginPath();c.moveTo(-20,-9);
  c.quadraticCurveTo(-8,-10,0,0);c.quadraticCurveTo(7,-14,20,-14);c.quadraticCurveTo(7,-9,1,5);c.quadraticCurveTo(-9,-6,-20,-9);c.fill();c.restore();
 }
 ridge(0,660,h+28,162,'#68675140');ridge(W,387,h+32,209,'#6e6d593b');
 ridge(W,620,h+55,160,'#41453976',true);ridge(0,385,h+56,120,'#41453964',true);
 // A small red knot seal, without lettering.
 c.save();c.translate(540,h-143);c.rotate(-.05);c.fillStyle='#b44d35';c.fillRect(-29,-29,58,58);
 c.strokeStyle='#fff0d5';c.lineWidth=2;c.strokeRect(-24,-24,48,48);
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-9,0);c.bezierCurveTo(-19,-23,19,-23,9,0);c.stroke()}
 c.restore();
 // Fine paper fibres and a small tile of grain, independent of message content.
 for(let i=0;i<Math.min(22000,h*6);i++){
  const x=rand()*W,y=rand()*h;c.strokeStyle=i%3?'#885a2810':'#fffdf983';c.lineWidth=rand()*1.2;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*7,y+rand()*5-2,x+rand()*15-4,y+rand()*14-7);c.stroke();
 }
 const tile=document.createElement('canvas');tile.width=tile.height=233;
 const tc=tile.getContext('2d'),grain=tc.createImageData(233,233);
 for(let i=0;i<grain.data.length;i+=4){
  const v=rand()<.5?32:255;grain.data[i]=grain.data[i+1]=grain.data[i+2]=v;grain.data[i+3]=rand()*15;
 }
 tc.putImageData(grain,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,h);
}

function render(data){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 c.textAlign='left';const {rows,height,top,center}=layout(c,data);
 // Fit very tall multiline letters inside mobile canvas limits, without cropping.
 const scale=Math.min(1,4096/height);
 canvas.width=Math.ceil(scale*W);canvas.height=Math.min(4096,Math.ceil(scale*height));
 c.scale(canvas.width/W,canvas.height/height);
 landscape(c,height);c.textAlign='left';
 for(const r of rows){
  if(!r.line)continue;
  const ratio=Math.min(1,column/r.width),space=column-r.width*ratio;
  const x=(W-column)/2+(r.kind==='from'?space:r.kind==='body'&&center?space/2:0);
  c.save();c.translate(x,top+r.baseline);c.scale(ratio,1);c.font=face(r.px);
  c.fillStyle=r.kind==='body'?'#211912':'#492c20';c.fillText(r.line,r.left,0);c.restore();
 }
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
  canvas.width=canvas.height=1; if(blob)resolve(blob);else reject(new Error('PNG'));
 },'image/png'));
}

// KakaoTalk cannot reliably hand a local blob: URL to its download manager.
// data: is used only as an inline image source, never as a navigation target.
function inlinePNG(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);reader.onerror=reject;
  reader.readAsDataURL(blob);
 });
}
export function letterImages($,signal,getData,getLetterURL,resize){
 const inTalk=/KAKAOTALK/i.test(navigator.userAgent);
 const resets=['saveLetter','saveReceived'].map(id=>{
  const button=$(id),box=button.parentElement,link=box.querySelector('a'),image=box.querySelector('img'),status=box.querySelector('span');
  const external=box.querySelector('.externalSave'),copy=external.querySelector('button'),hint=external.querySelector('small'),field=external.querySelector('input');
  let url,version=0;
  image.addEventListener('load',resize,{signal});
  image.addEventListener('error',()=>{
   if(image.hasAttribute('src'))status.textContent='이미지가 열리지 않으면 아래 링크를 복사해 다른 브라우저에서 저장하세요.';
  },{signal});
  copy.addEventListener('click',async()=>{
   const current=version,address=getLetterURL();
   if(!address||external.hidden)return;
   const steps='Chrome 또는 Safari 주소창에 붙여넣고 ‘바로 읽기’ → ‘편지 이미지 저장’을 누르세요.';
   copy.disabled=true;
   try{
    await navigator.clipboard.writeText(address);if(current!==version)return;
    field.hidden=true;hint.textContent='복사했어요. '+steps;
   }catch{
    if(current!==version)return;
    hint.textContent='아래 주소를 직접 복사하세요. '+steps;
    field.value=address;field.hidden=false;field.focus();field.select();
   }finally{if(current===version){copy.disabled=false;resize()}}
  },{signal});
  function save(){
   if(!link.hidden){try{link.click();return}catch{link.hidden=true;link.removeAttribute('href')}}
   status.textContent='아래 편지 원본을 길게 눌러 저장하세요.';
   box.scrollIntoView({block:'start'});
  }
  button.addEventListener('click',async()=>{
   if(image.hasAttribute('src')){save();return}
   const current=++version;button.disabled=true;status.textContent='편지를 한지에 담고 있어요…';
   external.hidden=false;hint.textContent='저장 메뉴가 없으면 Chrome이나 Safari에서 열어 보세요. 링크를 가진 사람은 편지를 읽을 수 있어요.';
   try{
    const blob=await render(getData());if(version!==current)return;
    if(!blob.size||blob.type!=='image/png')throw new Error('PNG');
    if(!inTalk&&'download' in link){try{url=URL.createObjectURL(blob)}catch{/* Inline fallback */}}
    const src=url||await inlinePNG(blob);if(version!==current)return;
    image.src=src;image.hidden=false;
    if(url){link.href=url;link.hidden=false}
    status.textContent='저장이 안 되면 아래 이미지를 길게 누르거나 우클릭하세요.';
    save();
   }catch{if(version===current)status.textContent='이미지를 만들지 못했어요. 다시 눌러 주세요.'}
   finally{if(version===current){button.disabled=false;resize()}}
  },{signal});
  return ()=>{
   version++;button.disabled=copy.disabled=false;status.textContent=hint.textContent=field.value='';
   external.hidden=field.hidden=link.hidden=image.hidden=true;
   link.removeAttribute('href');image.removeAttribute('src');if(url)URL.revokeObjectURL(url);url=null;
  };
 });
 const reset=()=>resets.forEach(fn=>fn());signal.addEventListener('abort',reset,{once:true});return reset;
}
