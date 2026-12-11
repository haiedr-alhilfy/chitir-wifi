import{readDeviceLocation}from'./device-location.mjs?v=safari-gps1';
import{mapLinks}from'./location.mjs';
export function setupLocation({get,translate,getGeolocation=()=>globalThis.navigator?.geolocation}){
 let run=null,sequence=0,candidate=null,status='',readingStatus='';
 const setStatus=text=>{status=text;get('locationStatus').textContent=translate(text);};
 const setReadingStatus=text=>{readingStatus=text;get('mapStatus').textContent=translate(text);};
 function refresh(){get('locationStatus').textContent=translate(status);get('mapStatus').textContent=translate(readingStatus);}
 async function capture(){run?.cancel();const token=++sequence;candidate=null;get('mapConfirm').disabled=true;get('coordinateReadout').hidden=true;get('showCurrentMap').hidden=true;get('directMap').hidden=true;get('directMapFrame').removeAttribute?.('src');setReadingStatus('جاري قراءة موقعك الحالي من التلفون…');
 run=readDeviceLocation({geolocation:getGeolocation(),onReading:c=>{if(token!==sequence||!get('mapDialog').open)return;const links=mapLinks(c.latitude,c.longitude);get('coordinateReadout').hidden=false;get('coordinatesValue').textContent=links.coordinates;get('coordinateAccuracy').textContent=Number.isFinite(c.accuracy)?translate('الدقة التقريبية: ')+Math.round(c.accuracy)+translate(' متر'):translate('دقة غير معروفة');
 if(Number.isFinite(c.accuracy)&&c.accuracy>=0&&c.accuracy<=100){candidate=links;get('mapConfirm').disabled=false;get('showCurrentMap').hidden=false;setReadingStatus('تم تحديد موقعك الحالي. اضغط اعتماد لإضافته للطلب.');}else{candidate=null;get('mapConfirm').disabled=true;setReadingStatus('الموقع تقريبي حالياً. انتظر تحسين الدقة أو اضغط إعادة المحاولة.');}}});
 const result=await run.promise;if(token!==sequence||!get('mapDialog').open||result.error==='cancelled')return;
 if(result.error)setReadingStatus(result.error==='denied'?'طلب الموقع مرفوض على هذا المتصفح. تقدر تتأكد من السبب بزر فحص الموقع.':result.error==='timeout'?'ما وصلتنا قراءة من التلفون. اضغط إعادة المحاولة.':'تعذر تحديد الموقع حالياً. اضغط إعادة المحاولة.');
 }
 get('currentLocation').onclick=()=>{if(!get('mapDialog').open)get('mapDialog').showModal();return capture();};
 get('mapLocate').onclick=capture;
 get('showCurrentMap').onclick=()=>{if(!candidate)return;get('directMapFrame').src=candidate.embed;get('directMap').hidden=false;get('directMapLink').href=candidate.google;};
 get('mapConfirm').onclick=()=>{if(!candidate||get('mapConfirm').disabled)return;get('mapLink').value=candidate.google;get('savedCoordinates').value=candidate.coordinates;get('savedLocationField').hidden=false;get('clearLocation').hidden=false;get('mapDialog').close();setStatus('تم حفظ موقع التوصيل. ينرسل ويا الطلب تلقائياً.');};
 get('clearLocation').onclick=()=>{get('mapLink').value='';get('savedCoordinates').value='';get('savedLocationField').hidden=true;get('clearLocation').hidden=true;setStatus('تم حذف الموقع المحفوظ.');};
 get('mapLink').addEventListener('input',()=>{setStatus('راح ينرسل رابط الخريطة المكتوب ويا الطلب.');});
 get('mapDialog').addEventListener('close',()=>{sequence++;run?.cancel();});
 return{refresh};
}
