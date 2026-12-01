/* push.js — إشعارات Push للتيم عن طريق OneSignal */
(function(){
const APP_ID='d5fa4285-4d4d-4dc4-82e8-35cbd65b50ae';
const WORKER='https://withered-pine-1e0d.mohamed02288272.workers.dev';

/* تحميل OneSignal */
window.OneSignalDeferred=window.OneSignalDeferred||[];
const sc=document.createElement('script');
sc.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';sc.defer=true;
document.head.appendChild(sc);
OneSignalDeferred.push(async OS=>{
 await OS.init({
  appId:APP_ID,
  serviceWorkerPath:'sw.js',
  serviceWorkerParam:{scope:location.pathname.replace(/[^\/]*$/,'')},
  notifyButton:{enable:false},
  allowLocalhostAsSecureOrigin:true
 });
 window.OSX=OS;
 /* نربط الموبايل باسم المستخدم عشان ما يجيلوش إشعار تعديله هو */
 const t=setInterval(()=>{
  if(typeof me==='string'&&me.indexOf('u:')===0){
   clearInterval(t);
   try{OS.User.addTag('u',me.slice(2))}catch(e){}
  }
 },2000);
});

async function notify(title,body){
 try{
  const u=window.auth&&auth.currentUser;if(!u)return;
  const token=await u.getIdToken();
  fetch(WORKER,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,title,body})}).catch(()=>{});
 }catch(e){}
}

/* نلفّ الدوال بعد ما كل السكريبتات الباقية تتحمل */
window.addEventListener('load',()=>{

 /* 1) بعد كل حفظ ناجح نبعت الإشعار */
 const o=window.sv;
 window.sv=function(){
  const f=$('#fn');
  if(!f||!f.value.trim())return o();
  const name=f.value.trim(),old=sel.id?P.find(p=>p.id===sel.id):null;
  const n=i=>{const v=parseFloat(nd($(i).value));return isNaN(v)?0:v};
  const nw={retail:n('#fr'),carton:n('#fc'),buy:n('#fb')},parts=[];
  OR.forEach(k=>{const x=old?(+old[k]||0):0;if(old?x!==nw[k]:nw[k])parts.push(FL[k]+' '+fm(nw[k]))});
  o();
  if($('#ov').classList.contains('on')||!parts.length)return; /* الحفظ فشل */
  notify(who(me)+(old?' عدّل «':' أضاف «')+name+'»',parts.join(' · '));
 };

 /* 2) زر "الإشعارات" في قايمة الترس */
 const ot=window.team;
 window.team=function(){
  ot();
  const b=document.querySelector('#pn .pbd');if(!b)return;
  const on=window.OSX&&OSX.Notifications.permission;
  b.insertAdjacentHTML('afterbegin',
   '<button class="gm" onclick="pushOn()"><span class="e">🔔</span><span class="t">إشعارات الأسعار<small>'+
   (on?'مفعّلة ✅ (اضغط للتأكد)':'اضغط لتفعيلها على الموبايل ده')+'</small></span><span class="b">‹</span></button>');
 };
 window.pushOn=async function(){
  if(!window.OSX)return toast('استنى ثانية وجرّب تاني');
  try{
   await OSX.Notifications.requestPermission();
   if(OSX.Notifications.permission){
    OSX.User.addTag('u',me.slice(2));
    toast('الإشعارات اتفعّلت ✅',2500);
   }else toast('الإشعارات مرفوضة — فعّلها من إعدادات الموقع في كروم',4500);
  }catch(e){toast('حصلت مشكلة — جرّب تاني')}
  team();
 };
});
})();
