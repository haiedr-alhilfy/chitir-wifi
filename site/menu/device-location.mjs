export function readDeviceLocation({geolocation=globalThis.navigator?.geolocation,onReading=()=>{},duration=12000,setTimer=setTimeout,clearTimer=clearTimeout,userAgent=globalThis.navigator?.userAgent||''}={}){
 const safari=/Safari/i.test(userAgent)&&!/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/i.test(userAgent);
 const single=Boolean(safari&&typeof geolocation?.getCurrentPosition==='function');
 const budget=single?Math.max(duration,20000):duration;
 let watch=null,timer=null,stopped=false,best=null,resolveResult;
 const promise=new Promise(resolve=>resolveResult=resolve);
 const finish=result=>{if(stopped)return;stopped=true;if(timer!==null)clearTimer(timer);if(watch!==null)geolocation?.clearWatch?.(watch);resolveResult(result);};
 if(!geolocation){finish({error:'unsupported',message:'Geolocation unavailable'});return{promise,cancel:()=>{}};}
 const fail=e=>finish(best?{coords:best}:{error:e?.code===1?'denied':e?.code===3?'timeout':'unavailable',message:e?.message||'',code:e?.code});
 const success=p=>{if(stopped)return;const c=p.coords||{};if(!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude)||Math.abs(c.latitude)>90||Math.abs(c.longitude)>180)return;
 if(best&&Number.isFinite(best.accuracy)&&(!Number.isFinite(c.accuracy)||c.accuracy>=best.accuracy))return;
 best={latitude:c.latitude,longitude:c.longitude,accuracy:c.accuracy,timestamp:p.timestamp||Date.now()};onReading(best);
 if(single||!geolocation.watchPosition||(Number.isFinite(c.accuracy)&&c.accuracy>=0&&c.accuracy<=30))finish({coords:best});};
 timer=setTimer(()=>finish(best?{coords:best}:{error:'timeout',code:3,message:'No fresh location reading received'}),budget);
 // Safari uses a one-time request directly from the tap, without waiting for Permissions API state.
 try{const options={enableHighAccuracy:true,maximumAge:0,timeout:budget};if(!single&&typeof geolocation.watchPosition==='function'){watch=geolocation.watchPosition(success,fail,options);if(stopped)geolocation.clearWatch?.(watch);}else geolocation.getCurrentPosition(success,fail,options);}catch(e){finish({error:'unavailable',message:e.message||''});}
 return{promise,cancel:()=>finish({error:'cancelled'})};
}
export async function locationEnvironment({window:win=globalThis.window,document:doc=globalThis.document,navigator:nav=globalThis.navigator}={}){
 let permission='unknown',policy='unknown',embedded='unknown';try{permission=(await nav?.permissions?.query({name:'geolocation'}))?.state||'unknown';}catch{}
 try{const p=doc?.permissionsPolicy||doc?.featurePolicy;if(p?.allowsFeature)policy=p.allowsFeature('geolocation');}catch{}
 try{embedded=win.top!==win.self;}catch{embedded=true;}
 return{secureContext:win?.isSecureContext??false,permission,geolocationAllowedByPagePolicy:policy,embedded};
}
