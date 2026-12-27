import {compose} from './main.js';
import {scene} from './stage.js';
// Template is a build-time constant. No text from a letter enters innerHTML.
export function mount(root,host){
 root.innerHTML=TEMPLATE;
 const silent=()=>{},sound={playing:false,toggle:silent,chime:silent,paper:silent,bloom:silent};
 const $=id=>root.getElementById(id);
 $('app').insertAdjacentHTML('beforeend','<button id="leaveShop" type="button">‹ 걷던 곳으로</button>');
 $('leaveShop').onclick=host.leave;
 $('home').querySelector('p').textContent='이 탭의 공방 초안은 하루 동안 이어 쓸 수 있어요.';
 const editor=compose({root,host,sound,scene});
 $('leaveShop').focus({preventScroll:true});
 return editor;
}
