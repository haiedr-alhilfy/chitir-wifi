import {deliveryQuote} from './delivery.mjs?v=central1';
export function isOfferDay(now=new Date()) {
  return deliveryQuote('bunook-2','delivery',null,now).free===true;
}
export function setupOffer(doc,now=()=>new Date()) {
  const dialog=doc.getElementById('tuesdayOffer');
  if(!dialog)return;
  let shown=false;
  const close=()=>dialog.close();
  doc.getElementById('offerDismiss').addEventListener('click',close);
  doc.getElementById('offerBrowse').addEventListener('click',close);
  const check=()=>{
    if(!isOfferDay(now())){if(dialog.open)close();return;}
    if(!shown&&!doc.hidden&&!doc.querySelector('dialog[open]')){
      shown=true;dialog.showModal();
    }
  };
  check();
  doc.addEventListener('visibilitychange',check);
  return check;
}
if(typeof document!=='undefined') {
  const check=setupOffer(document);
  if(check)setInterval(check,60000);
}
