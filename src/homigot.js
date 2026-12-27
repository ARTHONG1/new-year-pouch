import {ornament,swatch,handoff} from './emblem.js';
// Nothing is fetched until a visitor decides to leave. No gift in the URL or referrer.
export function homigot($,received){
 const root=['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:5192/`:'https://arthong1.github.io/new-year-village-2/';
 const panel=$('passage');
 let id=0;
 $('homigot').onclick=()=>{
   const room=received();if(!room)return;
   id=ornament(room);
   $('sampleLabel').textContent=swatch($('sampleWear'),id);
   panel.hidden=false;
   if(panel.showModal)panel.showModal();else panel.setAttribute('open','');
   $('bring').focus();
 };
 $('bring').onclick=()=>{if(id&&received())location.assign(root+handoff(id))};
 $('without').onclick=()=>location.assign(root);
 function close(){if(panel.close)panel.close();else panel.removeAttribute('open');panel.hidden=true;id=0}
 $('cancelTrip').onclick=()=>{close();$('homigot').focus({preventScroll:true})};
 panel.oncancel=()=>{id=0;panel.hidden=true};
 addEventListener('pageshow',e=>{if(e.persisted)close()});
 addEventListener('hashchange',close);
}
