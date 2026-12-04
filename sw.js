importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
const V='sam-v17';
const JS=[['patch.js','5'],['patch2.js','3'],['fast.js','4'],['gear.js','3'],['push.js','5'],['scan.js','4']];
const CORE=['./','index.html','manifest.json','icon-192.png','logo-full.jpg?v=2',...JS.map(x=>x[0]+'?v='+x[1])];
const FB=['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/10.14.1/firebase-'+n+'-compat.js');
const H={'Content-Type':'text/html; charset=utf-8'};
/* يضمن إن سكريبتات البرنامج كلها موجودة بالترتيب الصح (patch ثم patch2 ثم fast ثم gear ثم push ثم scan) ويخفي شاشة اللوجو التانية */
function inj(t){
  JS.forEach(([n])=>{t=t.replace(new RegExp('<script src="'+n.replace('.','\\.')+'[^"]*"></script>\\s*','g'),'')});
  t=t.replace('</body>',JS.map(([n,v])=>'<script src="'+n+'?v='+v+'"></script>').join('')+'</body>');
  if(t.indexOf('#sp0{display:none')<0)t=t.replace('<head>','<head><style>#sp0{display:none!important}</style>');
  return t;
}
const mk=t=>new Response(inj(t),{status:200,headers:H});
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all([
    ...CORE.map(u=>fetch(u,{cache:'reload'}).then(r=>{
      if(!r.ok)return;
      return (u==='./'||u==='index.html')?r.text().then(t=>c.put(u,mk(t))):c.put(u,r);
    }).catch(()=>{})),
    ...FB.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))
  ])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  /* مكتبات Firebase: من الجهاز على طول */
  if(u.hostname==='www.gstatic.com'&&u.pathname.indexOf('/firebasejs/')>=0){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{});return res})));
    return;
  }
  if(u.origin!==location.origin)return;
  const doc=r.mode==='navigate'||r.destination==='document';
  e.respondWith(caches.match(r,{ignoreSearch:!!doc}).then(m=>{
    /* يجيب النسخة الجديدة في الخلفية ويحدّث الكاش */
    const net=fetch(r,{cache:'no-cache'}).then(async res=>{
      if(!res.ok)return res;
      let out=res;
      if(doc){
        const t=await res.text();
        out=mk(t);
        if(m){
          const old=await m.clone().text();
          if(old!==inj(t))self.clients.matchAll().then(cs=>cs.forEach(c=>c.postMessage({u:1})));
        }
      }
      const c=out.clone();
      caches.open(V).then(x=>x.put(r,c)).catch(()=>{});
      return out;
    });
    if(m){e.waitUntil(net.catch(()=>{}));return m}
    return net.catch(()=>caches.match(self.registration.scope));
  }));
});
