export const fabrics=['주홍','다홍','쪽빛','청록','연분홍','옥색','자주','미색'];
export const silk=['#b40f29','#dc3928','#183971','#00625c','#e38095','#57aaa0','#732054','#ebcf98'];
export const thread=['#ffcf69','#fff7d7','#fa9286','#9ce7d0','#ee4c32','#58b5f5','#872047','#302355'];
export const patterns='福 엽전 학 거북이 모란 매화 연꽃 나비 까치 소나무 해 달 구름 산 물결 석류 여의주 노리개 옥 금종 양'.split(' ');
export const goods='떡국 약과 한과 귤 곶감 찻잔 달항아리 연 윷놀이 팽이 제기 복조리 장독대 매화병 연등 복주머니 엽전함 엽전'.split(' ');
export const skies=['첫 일출','눈 오는 밤','새해 불꽃'],lines=['금실','색실','매듭 줄'];
// U wraps around the silk, V runs from the bottom to the rim. Yard coordinates use the entire tabletop.
export const blank=()=>({silk:0,sky:0,lights:0,marks:[],paths:[],items:[]});
export const sample=()=>({...blank(),lights:6,marks:[[0,128,95,0,7,0],[12,91,84,0,4,0],[12,165,85,0,4,0],[5,104,116,1,2,0],[5,152,116,1,2,0],[20,0,95,0,8,0]],items:[[13,31,89,0,4,1],[5,214,151,0,4,0],[1,203,184,0,3,0],[17,55,185,0,3,0]]});
export const scale=i=>2**((i-4)/4);
export const wishes={2:['건강','학 두 마리'],5:['행복','피어나는 매화'],10:['도전','첫 해돋이']};
export function tidyRoom(r){
 const valid=(v,m)=>Number.isInteger(v)&&v>=0&&v<m, byte=v=>valid(v,256);
 if(!r||!valid(r.sky,3)||!valid(r.silk,8)||!valid(r.lights,7))throw Error('palette');
 const take=(list,n,max,path=false)=>{
   if(!Array.isArray(list)||list.length>n)throw Error('count');
   return list.map(a=>{if(!Array.isArray(a)||!a.every(byte)||!valid(a[0],max)||!valid(a[3],list===r.items?9:8)||!valid(a[4],9)||!valid(a[5],16)||a.length%2||(path?(a.length<10||a.length>166):a.length!==6))throw Error('data');return a.slice()});
 };
 const paths=take(r.paths,24,3,true);if(paths.reduce((s,p)=>s+p.length,0)>1344)throw Error('threads');
 const ids=r.wishes;
 if(ids!==undefined&&(!Array.isArray(ids)||ids.length>3||new Set(ids).size!==ids.length||!Array.from(ids).every(x=>Number.isInteger(x)&&x in wishes)))throw Error('wishes');
 return {...(ids?.length?{wishes:ids.slice()}:{}),silk:r.silk,sky:r.sky,lights:r.lights,marks:take(r.marks,60,patterns.length),paths,items:take(r.items,20,18)};
}

// Each ready-made design is editable, never a flattened illustration.
export const editions=[
 {name:'설중매',id:5,silk:0,sky:1,lights:6,marks:sample().marks,items:sample().items},
 {name:'청운학',id:2,silk:2,sky:0,lights:4,
  marks:[[2,128,98,1,7,0],[12,93,103,0,3,0],[12,164,80,0,4,0],[10,151,121,0,2,0],[14,126,62,3,4,0],[20,0,95,0,7,0]],
  items:[[6,39,113,0,4,1],[5,199,158,0,3,0],[2,54,185,0,3,0],[14,219,91,0,3,0]]},
 {name:'새벽빛',id:10,silk:3,sky:2,lights:5,
  marks:[[10,128,112,0,6,0],[13,128,79,1,6,0],[12,91,89,3,4,0],[12,165,105,0,4,0],[20,0,95,0,7,0]],
  items:[[14,36,110,0,4,0],[7,215,99,0,4,2],[3,57,173,0,4,0],[1,199,170,0,3,0]]}
];
export function edition(id){
 const design=editions.find(e=>e.id===id)||editions[0];
 return tidyRoom({...blank(),...design,wishes:[design.id]});
}
