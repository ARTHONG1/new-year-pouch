export const fabrics=['주홍','다홍','쪽빛','청록','연분홍','옥색','자주','미색'];
export const silk=['#b40f29','#dc3928','#183971','#00625c','#e38095','#57aaa0','#732054','#ebcf98'];
export const thread=['#ffcf69','#fff7d7','#fa9286','#9ce7d0','#ee4c32','#58b5f5','#872047','#302355'];
export const patterns='福 엽전 학 거북이 모란 매화 연꽃 나비 까치 소나무 해 달 구름 산 물결 석류 여의주 노리개 옥 금종'.split(' ');
export const goods='떡국 약과 한과 귤 곶감 찻잔 달항아리 연 윷놀이 팽이 제기 복조리 장독대 매화병 연등 복주머니 엽전함 엽전'.split(' ');
export const skies=['첫 일출','눈 오는 밤','새해 불꽃'],lines=['금실','색실','매듭 줄'];
// U wraps around the silk, V runs from the bottom to the rim. Yard coordinates use the entire tabletop.
export const blank=()=>({silk:0,sky:0,lights:0,marks:[],paths:[],items:[]});
export const sample=()=>({...blank(),lights:6,marks:[[0,128,95,0,7,0],[12,91,84,0,4,0],[12,165,85,0,4,0],[5,104,116,1,2,0],[5,152,116,1,2,0],[6,0,95,0,7,0]],items:[[13,40,117,0,6,0],[7,193,71,0,5,15],[5,199,168,0,4,0],[3,54,172,0,3,0],[1,71,187,0,3,0],[17,184,192,0,3,0]]});
export const scale=i=>2**((i-4)/4);
export function tidyRoom(r){
 const valid=(v,m)=>Number.isInteger(v)&&v>=0&&v<m, byte=v=>valid(v,256);
 if(!r||!valid(r.sky,3)||!valid(r.silk,8)||!valid(r.lights,7))throw Error('palette');
 const take=(list,n,max,path=false)=>{
   if(!Array.isArray(list)||list.length>n)throw Error('count');
   return list.map(a=>{if(!Array.isArray(a)||!a.every(byte)||!valid(a[0],max)||!valid(a[3],list===r.items?9:8)||!valid(a[4],9)||!valid(a[5],16)||a.length%2||(path?(a.length<10||a.length>166):a.length!==6))throw Error('data');return a.slice()});
 };
 const paths=take(r.paths,24,3,true);if(paths.reduce((s,p)=>s+p.length,0)>1344)throw Error('threads');
 return {silk:r.silk,sky:r.sky,lights:r.lights,marks:take(r.marks,60,20),paths,items:take(r.items,20,18)};
}
