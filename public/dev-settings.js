export const devSettings={freeCraft:false,freeBuild:false};
export function setDevSetting(key,value){if(!Object.hasOwn(devSettings,key)||typeof value!=='boolean')return false;devSettings[key]=value;if(typeof document!=='undefined')document.dispatchEvent(new Event('dev-settings-change'));return true;}
// Advance only forward, including across midnight.
export function skipToHour(seconds,hour){if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(hour)||hour<0||hour>=24)return seconds;const current=(8+seconds/30)%24;return seconds+((hour-current+24)%24)*30;}
