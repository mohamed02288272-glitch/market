/* مسح الباركود: خانة باركود في المنتج + كاميرا في البحث وفي الفورم + رابط ?scan=1 */
(function(){try{
const cl=v=>nd(v).replace(/[^0-9A-Za-z\-]/g,'');
const zr=s=>String(s==null?'':s).replace(/^0+/,'');
const css=document.createElement('style');
css.textContent=`
.stk #q{padding-inline-end:54px}
.stk .sbc{position:absolute;inset-inline-end:6px;top:8px;width:38px;height:34px;border-radius:10px;background:linear-gradient(135deg,#1971c2,#5f3dc4);color:#fff;font-size:18px;display:grid;place-items:center;padding:0;z-index:1}
.scb{background:linear-gradient(135deg,#1971c2,#5f3dc4);color:#fff;font-weight:800;font-size:14px;padding:9px 14px;border-radius:14px;box-shadow:0 4px 14px rgba(25,113,194,.4);white-space:nowrap}
.bcr{display:flex;gap:8px}.bcr input{flex:1;min-width:0}.bcb{width:46px;height:42px;border-radius:12px;background:var(--btn);color:var(--btnt);font-size:18px;flex:none;padding:0}
#scn{position:fixed;inset:0;z-index:90;background:#000;display:none;flex-direction:column}
#scn.on{display:flex}
#scn video{flex:1;width:100%;min-height:0;object-fit:cover}
.scf{position:absolute;left:10%;right:10%;top:34%;height:22%;border:3px solid #8bc212;border-radius:14px;box-shadow:0 0 0 100vmax rgba(0,0,0,.5);pointer-events:none}
.sct{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;right:12px;display:flex;justify-content:space-between;gap:8px}
.sct button{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.25);color:#fff;font-size:18px;padding:0}
.sct #szm{width:auto;min-width:52px;padding:0 12px;border-radius:21px;font-weight:800;font-size:15px}
.sct .sg{display:flex;gap:8px}
.scm{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);left:0;right:0;text-align:center;color:#fff;font-weight:700;font-size:14px;padding:0 16px}
`;
document.head.appendChild(css);

/* ---------- الماسح ---------- */
const S={t:0,lk:0,open:false,done:0,code:'',cb:null,stream:null,det:null,zx:null,raf:0,last:'',n:0};
const FMT=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf'];
function dom(){
 if($('#scn'))return;
 document.body.insertAdjacentHTML('beforeend','<div id="scn"><video id="scv" playsinline muted autoplay></video><div class="scf"></div><div class="sct"><button id="scx" aria-label="إغلاق">✕</button><div class="sg"><button id="szm" hidden aria-label="زوم">2x</button><button id="sctr" hidden aria-label="كشاف">🔦</button></div></div><div class="scm" id="scm"></div></div>');
 $('#scx').onclick=()=>{history.back();setTimeout(finish,1000)};
}
function loadZX(){return new Promise((ok,no)=>{if(window.ZXing)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function gok(c){/* checksum لـ EAN-8 / UPC-A / EAN-13 / GTIN-14 */
 if(!/^\d{8}$|^\d{12,14}$/.test(c))return false;
 let t=0;for(let i=0;i<c.length-1;i++){const d=+c[c.length-2-i];t+=d*(i%2?1:3)}
 return(10-t%10)%10===+c[c.length-1]
}
function hit(c){
 c=cl(c);if(!c||S.done)return;
 /* باركود سليم (checksum صح) يتقبل من أول قراءة، غير كده لازم قراءتين متطابقتين */
 if(!gok(c)){if(c===S.last)S.n++;else{S.last=c;S.n=1}if(S.n<2)return}
 S.done=1;S.code=c;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
 history.back();setTimeout(finish,1000)
}
function stop(){
 S.open=false;S.t=Date.now();S.done=0;clearTimeout(S.raf);
 if(S.zx){try{S.zx.reset()}catch(e){}S.zx=null}
 if(S.stream){S.stream.getTracks().forEach(t=>t.stop());S.stream=null}
 const v=$('#scv');if(v)v.srcObject=null;
 const o=$('#scn');if(o)o.classList.remove('on');
 S.det=null;S.last='';S.n=0
}
function finish(){
 if(!S.open)return;
 const c=S.code,cb=S.cb;S.code='';S.cb=null;stop();
 if(c&&cb)cb(c)
}
window.scnBusy=()=>S.open||Date.now()-S.t<900;
addEventListener('popstate',e=>{if(!S.open)return;e.stopImmediatePropagation();finish()},true);
/* أوتو فوكس مستمر + زوم تلقائي (يلقط من بعيد) + كشاف */
function cam(st){
 const tr=st.getVideoTracks()[0];if(!tr)return;
 const cap=tr.getCapabilities?tr.getCapabilities():{};
 const ap=a=>tr.applyConstraints({advanced:[a]}).catch(()=>{});
 if(cap.focusMode&&cap.focusMode.includes('continuous'))ap({focusMode:'continuous'});
 if(cap.exposureMode&&cap.exposureMode.includes('continuous'))ap({exposureMode:'continuous'});
 if(cap.zoom&&cap.zoom.max>1){
  const mn=cap.zoom.min||1,mx=cap.zoom.max,lv=[...new Set([1,2,3].map(z=>Math.min(Math.max(z,mn),mx)))];
  let i=lv.length>1?1:0;const b=$('#szm');
  const set=()=>{ap({zoom:lv[i]});b.textContent=(Math.round(lv[i]*10)/10)+'x'};
  b.hidden=false;set();b.onclick=()=>{i=(i+1)%lv.length;set()}
 }
 if(cap.torch){const b=$('#sctr');let on=false;b.hidden=false;b.onclick=()=>{on=!on;ap({torch:on})}}
}
async function openScan(cb){
 if(S.open)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast('الكاميرا مش متاحة في المتصفح ده');
 dom();S.cb=cb;S.code='';S.done=0;S.last='';S.n=0;S.open=true;
 $('#scn').classList.add('on');$('#sctr').hidden=true;$('#szm').hidden=true;$('#scm').textContent='وجّه الكاميرا على الباركود';
 history.pushState({a:1},'');
 try{
  let fm=null;
  if('BarcodeDetector' in window){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))fm=FMT.filter(x=>f.includes(x))}catch(e){}}
  if(!S.open)return;
  if(fm){
   const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:false});
   if(!S.open){st.getTracks().forEach(t=>t.stop());return}
   S.stream=st;const v=$('#scv');v.srcObject=st;await v.play().catch(()=>{});
   cam(st);
   S.det=new BarcodeDetector({formats:fm});
   const tick=async()=>{if(!S.open||!S.det)return;try{if(v.readyState>=2){const r=await S.det.detect(v);for(const x of r){if(gok(cl(x.rawValue))){hit(x.rawValue);break}}if(!S.done&&r.length)hit(r[0].rawValue)}}catch(e){}S.raf=setTimeout(tick,25)};
   tick()
  }else{
   await loadZX();if(!S.open)return;
   const Z=window.ZXing,h=new Map();
   h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.CODE_128,Z.BarcodeFormat.CODE_39,Z.BarcodeFormat.ITF]);
   h.set(Z.DecodeHintType.TRY_HARDER,true);
   const r=new Z.BrowserMultiFormatReader(h,40);S.zx=r;
   await r.decodeFromConstraints({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false},$('#scv'),res=>{if(res)hit(res.getText())});
   setTimeout(()=>{try{const so=$('#scv').srcObject;if(so)cam(so)}catch(e){}},400)
  }
 }catch(e){
  const msg=e&&e.name==='NotAllowedError'?'اسمح للكاميرا من إعدادات المتصفح':'مقدرتش أفتح الكاميرا';
  history.back();setTimeout(finish,1000);toast(msg,5000)
 }
}

/* ---------- البحث بالباركود ---------- */
const find=c=>P.filter(p=>!p.del&&p.bc&&zr(p.bc)===zr(c));
/* بيدوّر على اسم المنتج في قاعدة بيانات عالمية (Open Food Facts) */
async function lookup(c){
 const ac=new AbortController(),t=setTimeout(()=>ac.abort(),6000);
 try{
  const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(c)+'.json?fields=product_name,product_name_ar,generic_name_ar,brands,quantity',{signal:ac.signal});
  if(!r.ok)return null;const j=await r.json();
  if(j.status!==1||!j.product)return null;
  const p=j.product;let n=String(p.product_name_ar||p.product_name||p.generic_name_ar||'').trim();
  if(!n)return null;
  const b=String(p.brands||'').split(',')[0].trim();
  if(b&&n.toLowerCase().indexOf(b.toLowerCase())<0)n+=' '+b;
  const qn=String(p.quantity||'').trim();if(qn&&n.indexOf(qn)<0)n+=' '+qn;
  return n
 }catch(e){return null}finally{clearTimeout(t)}
}
function onSearchScan(c){
 const m=find(c);
 /* 1) موجود عندك: يعرضه بس من غير ما يفتح التعديل */
 if(m.length){const i=$('#q');if(i)i.value=c;sq(c);tb('p');scrollTo(0,0);toast(m.length>1?'في '+m.length+' منتجات بنفس الباركود':'✅ '+m[0].name,2500);return}
 /* مش عندك: يسأل لو عايز تضيفه */
 const ci=esc(c);
 if(!canW){op(hd('السريال ده مش مسجل','')+`<div class="pbd"><div class="cur" dir="ltr" style="text-align:center">${ci}</div><p class="sub" style="text-align:center">مفيش منتج بالسريال ده.</p><button class="sb" style="width:100%;margin-top:8px" onclick="scnAgain()">📷 مسح تاني</button></div>`);return}
 op(hd('السريال ده مش مسجل','')+`<div class="pbd"><div class="cur" dir="ltr" style="text-align:center">${ci}</div><p class="sub" style="text-align:center">تضيف منتج جديد بالسريال ده؟</p><div style="display:flex;gap:8px;margin-top:10px"><button class="addb" style="flex:1" onclick="scnAdd('${ci}')">＋ إضافة منتج</button><button class="sb" style="flex:1" onclick="scnAgain()">📷 مسح تاني</button></div></div>`)
}
/* يفتح إضافة منتج والسريال متعبّي، ويدوّر على الاسم في الخلفية */
window.scnAdd=c=>{
 cs();edit('');const i=$('#fbc');if(i)i.value=c;
 const my=++S.lk;toast('🔎 بدوّر على الاسم…',5000);
 lookup(c).then(n=>{
  const f=$('#fn');if(my!==S.lk||S.open||!f||f.value.trim()||!n)return;
  f.value=n;ag();toast('لقيته: '+n+' — اكتب السعر وإحفظ',4500)
 })
};
if(!('BarcodeDetector' in window))setTimeout(()=>loadZX().catch(()=>{}),2000);
window.scnOpen=()=>openScan(onSearchScan);
window.scnAgain=()=>{cs();openScan(onSearchScan)};

/* (اتشال زر الكاميرا من شريط البحث وزر "مسح" الكبير — الزر العايم بس) */
/* لو الرقم مكتوب في البحث بيفتح المنتج بالباركود */
const orp=window.rp;
window.rp=function(){
 const t=nd(q||'').trim();
 if(/^\d{5,}$/.test(t)){
  const m=find(t);
  if(m.length){const A=P,q0=q,c0=cat;P=m;q='';cat='all';try{orp()}finally{P=A;q=q0;cat=c0}const e=$('#cnt');if(e)e.textContent=A.filter(p=>!p.del).length+' منتج مسجّل';return}
 }
 orp()
};

/* ---------- خانة الباركود في فورم المنتج ---------- */
function inject(){
 const n=$('#fn');if(!n||$('#fbc'))return;
 const p=sel&&sel.id?P.find(x=>x.id===sel.id):null;
 n.insertAdjacentHTML('afterend','<label>الباركود</label><div class="bcr"><input id="fbc" dir="ltr" inputmode="numeric" placeholder="امسح أو اكتب الرقم" autocomplete="off" value="'+esc(p&&p.bc||'')+'"><button class="bcb" type="button" onclick="scnFill()" aria-label="مسح باركود">📷</button></div>')
}
const oed=window.edit;
window.edit=function(id){oed(id);inject()};
function chk(c){
 c=cl(c);if(!c)return;
 const d=P.find(p=>!p.del&&p.id!==(sel&&sel.id)&&p.bc&&zr(p.bc)===zr(c));
 if(d)toast('⚠️ الباركود ده مسجل على «'+d.name+'»',5000)
}
window.scnFill=()=>openScan(async c=>{
 let i=$('#fbc');
 if(!i){edit(sel&&sel.id||'');i=$('#fbc')}   /* لو الفورم اتقفل لأي سبب يرجّعه */
 if(!i)return;
 i.value=c;chk(c);
 const f=$('#fn');
 if(f&&!f.value.trim()){
  toast('🔎 بدوّر على الاسم…',7000);
  const n=await lookup(c),f2=$('#fn');
  if(n&&f2&&!f2.value.trim()){f2.value=n;ag();toast('لقيت الاسم: '+n,3500)}else toast('الباركود اتسجل ✅',2000)
 }
});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='fbc')chk(e.target.value)});

/* الباركود بيتحفظ مع المنتج جوه نفس الحفظ */
let BC=null,HK=0,pt=0;
function patch(){
 if(pt||!db)return;pt=1;
 const ob=db.batch.bind(db);
 db.batch=function(){
  const b=ob(),os=b.set.bind(b);
  b.set=function(ref,data,o){
   if(HK&&BC!==null&&ref&&typeof ref.path==='string'&&ref.path.indexOf('products/')===0)data=Object.assign({},data,{bc:BC});
   return o===undefined?os(ref,data):os(ref,data,o)
  };
  return b
 }
};
const osv=window.sv;
window.sv=function(){
 patch();
 const e=$('#fbc'),old=sel&&sel.id?P.find(p=>p.id===sel.id):null;
 BC=e?cl(e.value):(old&&old.bc!=null?old.bc:null);
 HK=1;try{osv()}finally{HK=0}
};

inject();

/* فتح الماسح مباشرة من اختصار الأيقونة (?scan=1) */
if(/[?&]scan=1/.test(location.search)){
 let n=0;
 const t=setInterval(()=>{n++;
  if(window.auth&&auth.currentUser){clearInterval(t);try{history.replaceState(history.state,'',location.pathname+location.hash)}catch(e){}setTimeout(()=>openScan(onSearchScan),600)}
  else if(n>40)clearInterval(t)},300)
}

/* زرار الكاميرا جوه شريط البحث */
(function(){
 if(document.getElementById('sbcam'))return;
 const stk=document.querySelector('.stk');if(!stk)return;
 const b=document.createElement('button');b.id='sbcam';b.className='sbc';b.type='button';b.setAttribute('aria-label','مسح باركود');b.textContent='📷';b.onclick=()=>scnOpen();
 stk.insertBefore(b,stk.firstChild.nextSibling)
})();
toast('📷 الماسح جاهز',2000);
}catch(e){try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:999;background:#c92a2a;color:#fff;padding:8px;font-size:12px;direction:ltr;text-align:left';d.textContent='scan.js error: '+(e&&e.message);document.body.appendChild(d)}catch(x){}}
})();
document.head.appendChild(Object.assign(document.createElement('script'),{src:'shop-sync.js?v=1'}));
