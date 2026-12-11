export function mapLinks(latitude,longitude){
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw Error('Invalid coordinates');
 const coordinates=latitude.toFixed(6)+','+longitude.toFixed(6),q=encodeURIComponent(coordinates);
 return{coordinates,google:'https://www.google.com/maps/search/?api=1&query='+q,waze:'https://www.waze.com/ul?ll='+q+'&navigate=yes',embed:'https://maps.google.com/maps?q='+q+'&z=17&output=embed'};
}
export function setupLocation({get,translate,getGeolocation=()=>globalThis.navigator?.geolocation}){
 let candidate=null,confirmed=null,status='',request=0;
 const say=text=>{status=text;get('locationStatus').textContent=translate(text);};
 function refresh(){get('locationStatus').textContent=translate(status);if(candidate)get('locationCoordinates').textContent=candidate.coordinates;}
 function clear(){request++;candidate=null;confirmed=null;get('currentLocation').disabled=false;get('locationPreview').hidden=true;get('clearLocation').hidden=true;get('locationFrame').src='about:blank';get('mapLink').value='';if(['موقعي الحالي — راجع رابط الخريطة','My current location — see map link'].includes(get('address').value))get('address').value='';say('تم حذف الموقع. تكدر تكتب عنوانك أو تحدد موقع جديد.');}
 get('currentLocation').onclick=()=>{const geo=getGeolocation();if(!geo){say('تحديد الموقع غير متاح بهذا المتصفح. اكتب عنوانك أو الصق رابط الخريطة.');return;}const version=++request;candidate=null;get('locationPreview').hidden=true;get('currentLocation').disabled=true;say('جاري تحديد موقعك… وافق على إذن الموقع بالمتصفح.');
 geo.getCurrentPosition(position=>{if(version!==request)return;get('currentLocation').disabled=false;try{candidate=mapLinks(position.coords.latitude,position.coords.longitude);}catch{say('تعذّر قراءة الموقع. حاول مرة ثانية أو اكتب العنوان.');return;}
 get('googleLocation').href=candidate.google;get('wazeLocation').href=candidate.waze;get('locationFrame').src=candidate.embed;get('locationCoordinates').textContent=candidate.coordinates;get('locationPreview').hidden=false;say('راجع النقطة على الخريطة، وبعدين اضغط اعتماد الموقع.');
 },error=>{if(version!==request)return;get('currentLocation').disabled=false;say(error.code===1?'إذن الموقع مرفوض. فعّله من إعدادات المتصفح أو اكتب عنوانك.':error.code===3?'تحديد الموقع أخذ وقت. حاول مرة ثانية أو اكتب العنوان.':'تعذّر تحديد الموقع. تأكد من تشغيل GPS أو اكتب عنوانك.');},{enableHighAccuracy:true,timeout:20000,maximumAge:0});};
 get('confirmLocation').onclick=()=>{if(!candidate)return;confirmed=candidate;get('mapLink').value=confirmed.google;if(!get('address').value.trim()||['موقعي الحالي — راجع رابط الخريطة','My current location — see map link'].includes(get('address').value))get('address').value=translate('موقعي الحالي — راجع رابط الخريطة');get('locationPreview').hidden=true;get('clearLocation').hidden=false;say('تم اعتماد موقعك. رابط Google Maps راح ينرسل ويا الطلب.');};
 get('clearLocation').onclick=clear;
 get('mapLink').addEventListener('input',()=>{confirmed=null;get('clearLocation').hidden=true;say('راح ينرسل رابط الخريطة المكتوب ويا الطلب.');});
 return{refresh};
}
