/* push.js v5 — إشعارات Push للتيم عن طريق OneSignal (نسخة مصلّحة) */
(function(){
const APP_ID='d5fa4285-4d4d-4dc4-82e8-35cbd65b50ae';
const WORKER='https://withered-pine-1e0d.mohamed02288272.workers.dev';
const BASE=location.pathname.replace(/[^\/]*$/,'');

/* promise بتتحل لما OneSignal يخلّص تحميل، أو بترفض لو فشل */
let _res,_rej;
const ready=new Promise((a,b)=>{_res=a;_rej=b});
ready.catch(()=>{});
window.OSERR=null;

window.OneSignalDeferred=window.OneSignalDeferred||[];
const sc=document.createElement('script');
sc.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';sc.defer=true;
sc.onerror=()=>{window.OSERR='تحميل مكتبة OneSignal فشل (النت أو حظر)';_rej(new Error(window.OSERR))};
document.head.appendChild(sc);

/* نستنى سكريبت sw.js بتاع البرنامج يتسجّل الأول، عشان OneSignal يستخدمه بدل ما يسجّل واحد تاني ويحصل تعارض */
const swReady=new Promise(res=>{
 if(!('serviceWorker' in navigator))return res();
 const go=()=>Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,8000))]).then(()=>setTimeout(res,300),res);
 document.readyState==='complete'?go():window.addEventListener('load',go);
});

OneSignalDeferred.push(async OS=>{
 try{
  await swReady;
  await OS.init({
   appId:APP_ID,
   serviceWorkerPath:BASE.replace(/^\//,'')+'OneSignalSDKWorker.js',
   serviceWorkerParam:{scope:BASE},
   notifyButton:{enable:false},
   allowLocalhostAsSecureOrigin:true
  });
  window.OSX=OS;
  _res(OS);
  stUpd();
  /* نربط الموبايل باسم المستخدم عشان ما يجيلوش إشعار تعديله هو */
  const t=setInterval(()=>{
   if(typeof me==='string'&&me.indexOf('u:')===0){
    clearInterval(t);
    try{OS.User.addTag('u',me.slice(2))}catch(e){}
   }
  },2000);
 }catch(e){
  window.OSERR=(e&&e.message)||String(e);
  console.error('OneSignal init failed',e);
  _rej(e);stUpd();
 }
});

async function notify(title,body){
 try{
  const u=window.auth&&auth.currentUser;if(!u)return;
  const token=await u.getIdToken();
  fetch(WORKER,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,title,body})}).catch(()=>{});
 }catch(e){}
}

function isOn(){
 try{
  const O=window.OSX;if(!O)return false;
  return !!(O.Notifications.permission&&O.User.PushSubscription.optedIn!==false);
 }catch(e){return false}
}
function stTxt(){
 if(window.OSX)return isOn()?'مفعّلة ✅ (اضغط للتأكد)':'اضغط لتفعيلها على الموبايل ده';
 if(window.OSERR)return 'في مشكلة في التحميل — اضغط لمعرفة السبب';
 return 'بتتحمّل... (اضغط للتفعيل)';
}
function stUpd(){const s=document.getElementById('pnst');if(s)s.textContent=stTxt()}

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
  b.insertAdjacentHTML('afterbegin',
   '<button class="gm" onclick="pushOn()"><span class="e">🔔</span><span class="t">إشعارات الأسعار<small id="pnst">'+stTxt()+'</small></span><span class="b">‹</span></button>');
 };

 window.pushOn=async function(){
  /* بدل ما نرفض على طول، نستنى OneSignal يخلّص (لحد 15 ثانية) */
  if(!window.OSX){
   toast('بنجهّز الإشعارات... ثواني',15000);
   try{
    await Promise.race([ready,new Promise((_,r)=>setTimeout(()=>r(new Error('انتهى الوقت وOneSignal لسه مجهزش')),15000))]);
   }catch(e){
    const m=(window.OSERR||(e&&e.message)||'').slice(0,400);
    return toast('الإشعارات مش جاهزة: '+m,15000);
   }
  }
  try{
   await OSX.Notifications.requestPermission();
   if(OSX.Notifications.permission){
    try{await OSX.User.PushSubscription.optIn()}catch(e){}
    if(typeof me==='string'&&me.indexOf('u:')===0)OSX.User.addTag('u',me.slice(2));
    toast('الإشعارات اتفعّلت ✅',2500);
   }else toast('الإشعارات مرفوضة — فعّلها من إعدادات الموقع في كروم',4500);
  }catch(e){toast('حصلت مشكلة: '+((e&&e.message)||'جرّب تاني').slice(0,120),6000)}
  stUpd();
 };
});
})();
