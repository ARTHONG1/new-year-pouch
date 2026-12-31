// Wire revision 1. Never reorder, replace or derive these tables from the live
// editor: links must reproduce the same stitches even after a design changes.
// Entries are the original v1/v2 decoration bytes, without any letter bytes.
const designs = [
 '', // 0: a complete custom design follows
 'AgABBgEFBgYAgF8ABwAGDFtUAAQABgylVQAEAAYFaHQBAgAGBZh0AQIABhQAXwAIAAQGDR9ZAAQBBgXWlwAEAAYBy7gAAwAGETe5AAMAAA', // 설중매
 'AgIABAECBgYCgGIBBwAGDF1nAAMABgykUAAEAAYKl3kAAgAGDn4-AwQABhQAXwAHAAQGBidxAAQBBgXHngADAAYCNrkAAwAGDttbAAMAAA', // 청운학
 'AgMCBQEKBQYKgHAABgAGDYBPAQYABgxbWQMEAAYMpWkABAAGFABfAAcABAYOJG4ABAAGB9djAAQCBgM5rQAEAAYBx6oAAwAA', // 새벽빛
 'AQAABgYGAIBfAAcABgxbVAAEAAYMpVUABAAGBWh0AQIABgWYdAECAAYUAF8ACAAEBg0fWQAEAQYF1pcABAAGAcu4AAMABhE3uQADAAA',
 'AQAAAAAAAA','AgAAAAEFAAAA','AgAAAAECAAAA','AgAAAAEKAAAA'
];
const phrases = [
 '새해 복 많이 받으세요','새해 복 많이 받아','새해에도','새해에는','새해엔','새해','복 많이','받으세요','건강하세요',
 '건강하고','건강하시고','건강','행복하세요','행복한','행복','좋은 일만','좋은 일','가득하길','가득','항상','고마워','감사합니다','사랑해','올해도','올해는','바랍니다','응원할게','2027년','한 해','하세요',
 '지난 한 해','행복하시고','행복하고','고맙습니다','사랑합니다','소망하는','모든 일이','이루어지길','웃음','보내세요','우리','함께','올 한 해','평안','바랄게','더 많이','새해를','새해가','수고했어','고생했어','고생 많았어','고생 많으셨습니다','건강한','소중한','올해','앞으로도','늘 곁에','좋은','기쁜','즐거운','아프지 말고','행운','많이','많은','감사해요','고마워요','보고 싶어','축하해','가족','친구','하세요!','되세요','되길','되시길','따뜻한','보내고','모두','언제나','행복이','기원합니다','잘 부탁드립니다','하세요.','하길','해요','합니다','입니다','길 바랍니다','습니다','해줘서','있어서','덕분에','사랑하는','새해 첫날','올해에도','웃는 일','하루하루','더욱','이뤄지길','계세요','잘 지내','화이팅','파이팅','건강과 행복','가득한','하시길','만나요','기쁨','이루고','고맙고','복 가득','복 많이 받으세요','사랑해요','감사드립니다','바랄게요'
];
const syllables = '이하의에고는한을가해다로를지은도서요나리게아일수년만기좋늘내잘같며주너들더보사그오행복어우랑건강안면길진많마워시새받세바감께정친구모든원웃음던잊않과자번갈항상날맙스신밝'.split('');
// LF and printable ASCII pass through. 1..9,11..31: phrases, 127..210:
// frequent syllables, 211..254: Hangul pages, 255: extra phrase, 0: scalar.
const byFirst=new Map();
phrases.forEach((s,i)=>{
 if(!byFirst.has(s[0]))byFirst.set(s[0],[]);
 byFirst.get(s[0]).push([s,i]);
});
for(const list of byFirst.values())list.sort((a,b)=>b[0].length-a[0].length);
export function compact(fields,decor,b64){
 const id=Math.max(0,designs.indexOf(b64(decor)));
 const {to,from,text}=fields;
 const out=[64|(to?32:0)|(from?16:0)|id];
 if(!id)out.push(...decor);
 const s=[to,from,text].filter(Boolean).join('\n');
 for(let i=0;i<s.length;){
  const match=byFirst.get(s[i])?.find(([word])=>s.startsWith(word,i));
  if(match){
   const [word,n]=match;i+=word.length;
   if(n<30)out.push(n+(n<9?1:2));else out.push(255,n-30);
   continue;
  }
  const cp=s.codePointAt(i),index=syllables.indexOf(s[i]);i+=cp>65535?2:1;
  if(cp===10||cp>=32&&cp<=126)out.push(cp);
  else if(index>=0)out.push(127+index);
  else if(cp>=0xac00&&cp<=0xd7a3){const n=cp-0xac00;out.push(211+(n>>8),n&255)}
  else out.push(0,cp>>16,(cp>>8)&255,cp&255);
 }
 return Uint8Array.from(out);
}
export function expand(raw,un64,readRoom){
 const flags=raw[0],id=flags&15;
 if(flags>>6!==1||id>=designs.length)throw Error('revision');
 const {room,next}=readRoom(id?un64(designs[id]):raw,id?0:1);
 let i=id?1:next,s='';
 const byte=()=>{if(i>=raw.length)throw Error('truncated');return raw[i++]};
 while(i<raw.length){
  const n=byte();let token;
  if(n===0){
   const cp=byte()*65536+byte()*256+byte();
   if(cp<128||cp>=0xd800&&cp<=0xdfff)throw Error('scalar');
   token=String.fromCodePoint(cp);
  }else if(n===10||n>=32&&n<=126)token=String.fromCharCode(n);
  else if(n<32)token=phrases[n-(n<10?1:2)];
  else if(n<211)token=syllables[n-127];
  else if(n<255){
   const cp=0xac00+(n-211)*256+byte();if(cp>0xd7a3)throw Error('hangul');
   token=String.fromCharCode(cp);
  }else token=phrases[30+byte()];
  if(!token||s.length+token.length>4482)throw Error('token');
  s+=token;
 }
 const name=bit=>{
  if(!(flags&bit))return '';
  const n=s.indexOf('\n');if(n<=0)throw Error('name');
  const value=s.slice(0,n);s=s.slice(n+1);return value;
 };
 const to=name(32),from=name(16);
 return {to,from,text:s,room};
}
