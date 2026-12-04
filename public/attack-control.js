// In-game animation control only. No target selection, damage, or hit detection.
import {SWORD_PREVIEWS} from './sword-preview.js';
export function canPlayAttack({held,ready,busy,modal,building,resting,defeated,hidden}){
 return Object.hasOwn(SWORD_PREVIEWS,held)&&ready&&!busy&&!modal&&!building&&!resting&&!defeated&&!hidden;
}
export function playEquippedAttack({held,ready,busy,modal,building,resting,defeated,hidden},play){
 if(!canPlayAttack({held,ready,busy,modal,building,resting,defeated,hidden}))return false;
 return Boolean(play('varkhen_slash_horizontal',held));
}
