// Five original pentatonic phrases, each developed in four variations. Stereo PCM, generated in half-second chunks.
export const RATE=44100;
const songs=[
 ['매듭 사이로 첫빛',60,116,[0,1,3,0],['2.054.23','1.364.51','43.576.4','2.310...']],
 ['새해 첫 햇살',60,104,[0,2,4,1],['023.5.32','1.35.43.','6.53.201','2..10...']],
 ['복이 오는 길',62,124,[0,3,1,2],['303.4245','6.53.53.','241.0321','5.3.20..']],
 ['눈 내리는 한옥',55,82,[0,1,3,2],['2..3.5..','41..2.3.','6..5.2.1','0...1.0.']],
 ['소원을 담아',65,111,[0,2,1,3],['02.346.5','7.56.423','5..31.02','3.2.0...']]
];
export function score(){let time=0;const events=[],chords=[];
 for(const [index,[name,root,bpm,bass,lines]] of songs.entries()){
 const step=30/bpm,note=i=>root+[0,2,4,7,9][i%5]+12*Math.floor(i/5);
 for(let bar=0;bar<16;bar++){
 const line=lines[bar%4],base=bass[bar%4],part=bar>>2,soft=name==='눈 내리는 한옥';
 chords.push({name,at:time,tones:[0,2,3].map(n=>note(base+n)%12)});
 for(let j=0;j<8;j++){
 const at=time+j*step,add=(m,vol,kind,duration,pan,lag=0)=>events.push({at:at+lag,m,vol,kind,duration,pan});
 if(line[j]!=='.'){
 let degree=+line[j]+(part===1&&j>3?1:0);if(bar===15&&j>=4)degree=0;
 add(note(degree),soft?.108:.137,soft||part===2?'air':'silk',step*(line[j+1]==='.'?3.8:2.1),.24);
 if((index===4||index===0||part===3)&&j%2===0)add(note(degree)+12,.042,'bell',1.82,-.3,.021);
 }
 if(j===0||j===4)add(note(base)-12,.105,'low',step*5,-.12);
 if(j%2===1&&(!soft||j===3))add(note(base+[0,1,2,3][(j-1)/2]),.072,'silk',1.08,-.39,.017);
 if(index===2||index===4||part===1){if([0,3,6].includes(j))add(42,.075,'drum',.34,.08);else if(j===2||j===7)add(66,.047,'wood',.17,-.3)}
 }time+=step*8;
 }}return {events:events.sort((a,b)=>a.at-b.at),chords,length:time}
}
export function player(){const {events,length}=score();let list=[],t=0,next=0;
 return {take(n){const left=new Float32Array(n),right=new Float32Array(n);
 for(let i=0;i<n;i++,t+=1/RATE){if(t>=length){t-=length;next=0}
 while(next<events.length&&events[next].at<=t){let a=events[next++];list.push({...a,u:0,w:2*Math.PI*440*2**((a.m-69)/12)})}
 let L=0,R=0;
 for(let j=list.length-1;j>=0;j--){const a=list[j],{u,w,kind:k,duration:d}=a;if(u>=d){list.splice(j,1);continue}a.u+=1/RATE;
 const air=k==='air',p=w*u+(air?.4*Math.sin(u*32):k==='silk'?.5*Math.sin(u*15)*Math.min(1,u*5):0),s=Math.sin;
 const y=k==='drum'?s(p+18*(1-Math.exp(-u*60))):k==='wood'?s(p*2.7)+.6*s(p*4.51):air?s(p)+.18*s(2*p)+.05*s(3*p):k==='bell'?s(p)+.32*s(3.01*p):k==='low'?s(p)+.15*s(p*2):s(p)+.38*s(p*2.001)+(.15+.4*Math.exp(-u*26))*s(p*3.007);
 const v=y*a.vol*Math.min(1,u*(air?15:330),(d-u)*35)*Math.exp(-u*(air?1.18:k==='low'?2.4:4.1)/d);L+=v*(1-a.pan);R+=v*(1+a.pan)
 }left[i]=L;right[i]=R
 }return [left,right]}}
}
