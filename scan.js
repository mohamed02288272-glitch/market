/* مسح الباركود: خانة باركود في المنتج + كاميرا في البحث وفي الفورم + رابط ?scan=1 */
(function(){try{
const cl=v=>nd(v).replace(/[^0-9A-Za-z\-]/g,'');
const zr=s=>String(s==null?'':s).replace(/^0+/,'');
const css=document.createElement('style');
css.textContent=`
.sbw{position:relative}.sbw #q{padding-inline-end:48px}
.sbc{position:absolute;inset-inline-end:5px;top:5px;width:32px;height:32px;border-radius:10px;background:var(--btn);color:var(--btnt);font-size:16px;display:grid;place-items:center;padding:0}
.scb{background:linear-gradient(135deg,#1971c2,#5f3dc4);color:#fff;font-weight:800;font-size:14px;padding:9px 14px;border-radius:14px;box-shadow:0 4px 14px rgba(25,113,194,.4);white-space:nowrap}
#scf2{position:fixed;left:14px;bottom:calc(72px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#1971c2,#5f3dc4);color:#fff;font-size:26px;z-index:6;box-shadow:0 6px 18px rgba(0,0,0,.4);place-items:center;padding:0;display:none}
.bcr{display:flex;gap:8px}.bcr input{flex:1;min-width:0}.bcb{width:46px;height:42px;border-radius:12px;background:var(--btn);color:var(--btnt);font-size:18px;flex:none;padding:0}
#scn{position:fixed;inset:0;z-index:90;background:#000;display:none;flex-direction:column}
#scn.on{display:flex}
#scn video{flex:1;width:100%;min-height:0;object-fit:cover}
.scf{position:absolute;left:10%;right:10%;top:34%;height:22%;border:3px solid #8bc212;border-radius:14px;box-shadow:0 0 0 100vmax rgba(0,0,0,.5);pointer-events:none}
.sct{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;right:12px;display:flex;justify-content:space-between;gap:8px}
.sct button{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.25);color:#fff;font-size:18px;padding:0}
.scm{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);left:0;right:0;text-align:center;color:#fff;font-weight:700;font-size:14px;padding:0 16px}
`;
document.head.appendChild(css);

/* ---------- الماسح ---------- */
const S={open:false,done:0,code:'',cb:null,stream:null,det:null,zx:null,raf:0,last:'',n:0};
const FMT=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf'];
function dom(){
 if($('#scn'))return;
 document.body.insertAdjacentHTML('beforeend','<div id="scn"><video id="scv" playsinline muted autoplay></video><div class="scf"></div><div class="sct"><button id="scx" aria-label="إغلاق">✕</button><button id="sctr" hidden aria-label="كشاف">🔦</button></div><div class="scm" id="scm"></div></div>');
 $('#scx').onclick=()=>{history.back();setTimeout(finish,1000)};
}
function loadZX(){return new Promise((ok,no)=>{if(window.ZXing)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function hit(c){
 c=cl(c);if(!c||S.done)return;
 if(c===S.last)S.n++;else{S.last=c;S.n=1}
 if(S.n<2)return;
 S.done=1;S.code=c;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
 history.back();setTimeout(finish,1000)
}
function stop(){
 S.open=false;S.done=0;clearTimeout(S.raf);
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
addEventListener('popstate',e=>{if(!S.open)return;e.stopImmediatePropagation();finish()},true);
async function openScan(cb){
 if(S.open)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return toast('الكاميرا مش متاحة في المتصفح ده');
 dom();S.cb=cb;S.code='';S.done=0;S.last='';S.n=0;S.open=true;
 $('#scn').classList.add('on');$('#sctr').hidden=true;$('#scm').textContent='وجّه الكاميرا على الباركود';
 history.pushState({a:1},'');
 try{
  let fm=null;
  if('BarcodeDetector' in window){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))fm=FMT.filter(x=>f.includes(x))}catch(e){}}
  if(!S.open)return;
  if(fm){
   const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(!S.open){st.getTracks().forEach(t=>t.stop());return}
   S.stream=st;const v=$('#scv');v.srcObject=st;await v.play().catch(()=>{});
   const tr=st.getVideoTracks()[0],cap=tr.getCapabilities?tr.getCapabilities():null;
   if(cap&&cap.torch){const b=$('#sctr');let on=false;b.hidden=false;b.onclick=()=>{on=!on;tr.applyConstraints({advanced:[{torch:on}]}).catch(()=>{})}}
   S.det=new BarcodeDetector({formats:fm});
   const tick=async()=>{if(!S.open||!S.det)return;try{if(v.readyState>=2){const r=await S.det.detect(v);if(r.length)hit(r[0].rawValue)}}catch(e){}S.raf=setTimeout(tick,120)};
   tick()
  }else{
   await loadZX();if(!S.open)return;
   const Z=window.ZXing,h=new Map();
   h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.CODE_128,Z.BarcodeFormat.CODE_39,Z.BarcodeFormat.ITF]);
   h.set(Z.DecodeHintType.TRY_HARDER,true);
   const r=new Z.BrowserMultiFormatReader(h,150);S.zx=r;
   await r.decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},$('#scv'),res=>{if(res)hit(res.getText())})
  }
 }catch(e){
  const msg=e&&e.name==='NotAllowedError'?'اسمح للكاميرا من إعدادات المتصفح':'مقدرتش أفتح الكاميرا';
  history.back();setTimeout(finish,1000);toast(msg,5000)
 }
}

/* ---------- البحث بالباركود ---------- */
const find=c=>P.filter(p=>!p.del&&p.bc&&zr(p.bc)===zr(c));
function onSearchScan(c){
 const m=find(c);
 if(m.length===1&&canW){edit(m[0].id);return}
 if(m.length){const i=$('#q');if(i)i.value=c;sq(c);tb('p');if(m.length>1)toast('في '+m.length+' منتجات بنفس الباركود');return}
 op(hd('المنتج مش مسجل','')+`<div class="pbd"><div class="cur" dir="ltr" style="text-align:center">${esc(c)}</div><p class="sub">مفيش منتج بالباركود ده.</p>${canW?`<button class="pb" style="width:100%;margin-top:8px" onclick="scnAdd('${esc(c)}')">＋ إضافة منتج بالباركود ده</button>`:''}<button class="sb" style="width:100%;margin-top:8px" onclick="scnAgain()">مسح تاني</button></div>`)
}
window.scnOpen=()=>openScan(onSearchScan);
window.scnAgain=()=>{cs();openScan(onSearchScan)};
window.scnAdd=c=>{cs();edit('');const i=$('#fbc');if(i)i.value=c};

/* ---------- زر الكاميرا في شريط البحث ---------- */
(function(){
 const q0=document.getElementById('q');if(!q0||q0.parentNode.classList.contains('sbw'))return;
 const w=document.createElement('div');w.className='sbw';q0.parentNode.insertBefore(w,q0);w.appendChild(q0);
 w.insertAdjacentHTML('beforeend','<button class="sbc" type="button" onclick="scnOpen()" aria-label="مسح باركود">📷</button>')
})();
/* زرار "مسح" كبير جنب إضافة منتج */
(function(){
 const tr=document.querySelector('.tr'),ab=tr&&tr.querySelector('.addb');
 if(!tr||!ab||tr.querySelector('.scb'))return;
 const g=document.createElement('div');g.style.cssText='display:flex;gap:6px;align-items:center';
 tr.insertBefore(g,ab);g.appendChild(ab);
 g.insertAdjacentHTML('afterbegin','<button class="scb" type="button" onclick="scnOpen()">📷 مسح</button>')
})();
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
window.scnFill=()=>openScan(c=>{const i=$('#fbc');if(!i)return;i.value=c;chk(c)});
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

/* زرار كاميرا عايم (احتياطي) على شاشة المنتجات */
(function(){
 if(document.getElementById('scf2'))return;
 const b=document.createElement('button');b.id='scf2';b.type='button';b.setAttribute('aria-label','مسح باركود');b.textContent='📷';b.onclick=()=>scnOpen();document.body.appendChild(b);
 const up=()=>{const v=document.getElementById('vp');b.style.display=(v&&!v.hidden&&!S.open)?'grid':'none'};
 up();setInterval(up,500)
})();
toast('📷 الماسح جاهز',2000);
}catch(e){try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:999;background:#c92a2a;color:#fff;padding:8px;font-size:12px;direction:ltr;text-align:left';d.textContent='scan.js error: '+(e&&e.message);document.body.appendChild(d)}catch(x){}}
})();
