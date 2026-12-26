// Local copy only. Suggestions never inspect the letter or contact an API.
const lines=[
 ['가족','올해는 제가 먼저 더 자주 전화할게요. 우리 건강하게 오래오래 같이 웃어요.','우리 올해는 얼굴 더 자주 보자. 오래오래 건강하고 함께 웃을 일이 가득하길!'],
 ['친구','덕분에 지난해 참 많이 웃었어요. 올해 첫 약속도 우리 같이 잡아요!','올해도 네 편이야. 우리 새해 첫 약속부터 잡자.'],
 ['감사','지난해 건네주신 따뜻한 말이 오래 힘이 됐습니다. 새해에도 건강하세요.','힘든 날 내 얘기를 들어 줘서 정말 고마웠어. 올해는 내가 더 많이 들어 줄게.'],
 ['응원','새로운 길에서 만날 모든 첫걸음을 응원합니다. 올해는 바라던 일이 꼭 이루어지길 빌어요.','처음 해보는 일이 많을 올해, 네가 내딛는 첫걸음을 응원해.']
];
export function phrases($){
 const input=$('text'),dialog=$('suggestions'),trigger=$('suggest');
 let tone=1,prior=null,group=0;
 function draw(){
   $('formal').setAttribute('aria-pressed',tone===1);$('casual').setAttribute('aria-pressed',tone===2);
   Array.from($('relations').children).forEach((b,i)=>b.setAttribute('aria-pressed',group===i));
   $('phrase').textContent=lines[group][tone];
   $('use').textContent=input.value?'내 글 뒤에 추가':'이 문장으로 시작';
 }
 lines.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.type='button';b.onclick=()=>{group=i;draw()};$('relations').append(b)});
 $('formal').onclick=()=>{tone=1;draw()};$('casual').onclick=()=>{tone=2;draw()};
 const reset=()=>{prior=null;$('revert').hidden=true;dialog.hidden=true};
 input.addEventListener('input',reset);
 trigger.onclick=()=>{draw();dialog.hidden=false;$('formal').focus({preventScroll:true})};
 function close(){dialog.hidden=true;trigger.focus({preventScroll:true})}
 $('cancelPhrase').onclick=close;
 dialog.onkeydown=e=>{
   if(e.key==='Escape')close();
   if(e.key==='Tab'){
     const list=dialog.querySelectorAll('button');
     if(e.shiftKey&&e.target===list[0]){e.preventDefault();list[list.length-1].focus()}
     else if(!e.shiftKey&&e.target===list[list.length-1]){e.preventDefault();list[0].focus()}
   }
 };
 $('use').onclick=()=>{
   const old=input.value;close();input.value=(old?old+'\n':'')+lines[group][tone];
   input.dispatchEvent(new Event('input'));prior=old;$('revert').hidden=false;input.scrollTop=input.scrollHeight;
 };
 $('revert').onclick=()=>{if(prior!==null){input.value=prior;input.dispatchEvent(new Event('input'));trigger.focus()}};
 return reset;
}
