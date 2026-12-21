/* cust.js v1 — أيقونة 🛍️ في الهيدر: لوحة التحكم في برنامج العملاء (إضافة/تغيير/حذف صور المنتجات) */
(function(){try{
const CUST_URL='https://mohamed02288272-glitch.github.io/market-shop/'; /* لو غيّرت رابط برنامج العملاء غيّره هنا */
const css=document.createElement('style');
css.textContent=`
.cpt{display:flex;gap:8px;margin:4px 0 10px}
.cpb{flex:1;background:var(--btn);color:var(--btnt);border-radius:12px;padding:9px 6px;font-weight:800;font-size:13px}
.cpf{display:flex;gap:6px;margin:8px 0 4px;overflow-x:auto}
.cpr{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line)}
.cpi{width:56px;height:56px;border-radius:14px;background:var(--inp);border:1px solid var(--line);display:grid;place-items:center;font-size:22px;overflow:hidden;flex:none}
.cpi img{width:100%;height:100%;object-fit:contain;background:#fff}
.cpn{flex:1;min-width:0;font-weight:700;font-size:14px;overflow-wrap:anywhere}
.cpn small{display:block;color:var(--mut);font-weight:600;font-size:11px}
.cpa{background:var(--lime);color:var(--limet);border-radius:10px;padding:8px 12px;font-weight:800;font-size:13px;flex:none}
.cpd{width:34px;height:34px;border-radius:10px;background:var(--line);flex:none}
.cpm{color:var(--mut);font-size:12px;font-weight:600;margin:6px 0}
`;
document.head.appendChild(css);
let OV={},SI=null,F='all',Q='',CPID='';
const live=()=>P.filter(p=>!p.del).sort((a,b)=>(a.name||'').localeCompare(b.name||'','ar'));
function cpOpen(){
 SI=SI||null;F='all';Q='';
 op(hd('برنامج العملاء','تحكم في اللي بيشوفه العملاء')+`<div class="pbd"><div class="cpt"><button class="cpb" onclick="window.open('${CUST_URL}','_blank')">🔗 افتح برنامج العملاء</button><button class="cpb" onclick="cpCopy()">📋 نسخ الرابط</button></div><div class="cpt"><button class="cpb" onclick="cpSet()">⚙️ إعدادات المحل والأقسام</button></div><input id="cpq" placeholder="دوّر على منتج…" oninput="cpQ(this.value)" autocomplete="off"><div class="cpf" id="cpc"></div><div class="cpm" id="cpn"></div><div id="cpl"></div></div><input id="cpx" type="file" accept="image/*" hidden onchange="cpPick(this)">`);
 cpr();
 if(!SI)db.collection('shop').get().then(s=>{SI={};s.docs.forEach(d=>{const v=d.data();OV[d.id]=v;if(v.img)SI[d.id]=v.img});cpr()}).catch(()=>{SI={};cpr();toast('مقدرتش أحمّل الصور الحالية')})
}
function cpr(){
 const l=$('#cpl');if(!l)return;
 if(!SI){l.innerHTML='<div class="cpm">جاري التحميل…</div>';return}
 const all=live(),n=all.filter(p=>!SI[p.id]).length,t=nz(Q.trim());
 $('#cpn').textContent=n?n+' منتج من '+all.length+' من غير صورة':'كل المنتجات ليها صور ✅';
 $('#cpc').innerHTML=[['all','الكل'],['no','بدون صورة'],['yes','بصورة']].map(([k,v])=>`<button class="ch ${F===k?'on':''}" onclick="cpF('${k}')">${v}</button>`).join('');
 const ps=all.filter(p=>(F==='all'||(F==='no')===!SI[p.id])&&(!t||nz(p.name).includes(t)));
 l.innerHTML=ps.length?ps.map(p=>{const i=SI[p.id];return`<div class="cpr"><div class="cpi">${i?`<img src="${i}" alt="">`:'📷'}</div><div class="cpn">${esc(p.name)}<small>${esc(cn(p.cat))}${(OV[p.id]||{}).hide?' · 🚫 مخفي':''}</small></div><div><button class="cpa" onclick="cpEd('${esc(p.id)}')">تعديل</button></div><button class="cpa" onclick="cpAdd('${esc(p.id)}')">${i?'تغيير':'إضافة'}</button>${i?`<button class="cpd" onclick="cpDel('${esc(p.id)}')" aria-label="حذف الصورة">🗑</button>`:''}</div>`}).join(''):'<div class="cpm" style="text-align:center">مفيش منتجات</div>'
}
window.cpOpen=cpOpen;
window.cpQ=v=>{Q=v;cpr()};
window.cpF=k=>{F=k;cpr()};
window.cpCopy=()=>{try{navigator.clipboard.writeText(CUST_URL).then(()=>toast('اتنسخ الرابط ✅',2000))}catch(e){toast(CUST_URL,6000)}};
window.cpAdd=id=>{if(!canW)return toast('الصلاحية للعرض فقط');CPID=id;const i=$('#cpx');if(i)i.click()};
window.cpPick=inp=>{
 const f=inp.files&&inp.files[0];inp.value='';const id=CPID;if(!f||!id)return;
 const im=new Image(),u=URL.createObjectURL(f);
 im.onerror=()=>{URL.revokeObjectURL(u);toast('الصورة دي مش مدعومة — جرّب صورة تانية')};
 im.onload=()=>{
  URL.revokeObjectURL(u);
  const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,240/Math.max(w,h)),dw=Math.max(1,Math.round(w*k)),dh=Math.max(1,Math.round(h*k)),c=document.createElement('canvas');
  c.width=dw;c.height=dh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,dw,dh);x.drawImage(im,0,0,dw,dh);
  let q=.72,url=c.toDataURL('image/jpeg',q);while(url.length>90000&&q>.3){q-=.1;url=c.toDataURL('image/jpeg',q)}
  const prev=SI&&SI[id];SI=SI||{};SI[id]=url;cpr();
  db.doc('shop/'+id).set({img:url},{merge:true}).then(()=>toast('✅ الصورة اتحفظت وهتظهر عند العملاء',2500)).catch(()=>{if(prev)SI[id]=prev;else delete SI[id];cpr();toast('مقدرناش نحفظ الصورة — اتأكد من النت والصلاحية',5000)})
 };
 im.src=u
};
window.cpDel=id=>{
 if(!canW)return toast('الصلاحية للعرض فقط');
 if(!confirm('تمسح صورة المنتج؟'))return;
 const prev=SI&&SI[id];if(SI)delete SI[id];cpr();
 db.doc('shop/'+id).set({img:firebase.firestore.FieldValue.delete()},{merge:true}).then(()=>toast('اتمسحت الصورة',2000)).catch(()=>{if(prev&&SI)SI[id]=prev;cpr();toast('مفيش صلاحية',4000)})
};
/* تعديل منتج للعملاء بس + إعدادات المحل */
const save=(id,d)=>{if(!canW)return toast('الصلاحية للعرض فقط');db.doc('shop/'+id).set(d,{merge:true}).then(()=>{OV[id]=Object.assign({},OV[id],d);toast('اتحفظ ✅',2000);cpOpen()}).catch(()=>toast('مقدرناش نحفظ — اتأكد من النت والصلاحية',5000))};
const fld=(i,l,v,t)=>`<label>${l}</label><input id="${i}" ${t||''} value="${esc(v==null?'':v)}">`;
const chk=(c,on,l)=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="${c}" ${on?'checked':''} style="width:auto"> ${l}</label>`;
const val=i=>$('#'+i).value.trim();
window.cpEd=id=>{const p=P.find(x=>x.id===id),o=OV[id]||{};if(!p)return;
 op(hd(esc(p.name),'التعديل ده للعملاء بس')+`<div class="pbd">${fld('cen','الاسم عند العملاء (فاضي = نفس الاسم)',o.cname)}${fld('cep','السعر عند العملاء (فاضي = '+(+p.retail||0)+')',o.cprice||'','type="number" inputmode="decimal"')}<div class="cpm">لو كتبت سعر أقل هيظهر كعرض</div>${chk('ceh',o.hide,'إخفاء المنتج عن العملاء')}<button class="sb" style="width:100%;margin-top:10px" onclick="cpSave('${esc(id)}')">حفظ</button></div>`)};
window.cpSave=id=>save(id,{cname:val('cen'),cprice:+val('cep')||0,hide:$('.ceh').checked});
window.cpSet=()=>{const o=OV._cfg||{},h=o.hideCats||[];
 op(hd('إعدادات المحل','سيب الخانة فاضية عشان الكلام الأصلي')+`<div class="pbd">${fld('s1','اسم المحل',o.title)}${fld('s2','السطر اللي تحت الاسم',o.sub)}${fld('s3','عنوان المربع',o.banT)}${fld('s4','كلام المربع',o.banS)}${fld('s5','شريط إعلان / عرض',o.notice)}${fld('s6','رقم الواتساب (بكود 20)',o.wa,'inputmode="numeric"')}${chk('scl',o.closed,'وقف استقبال الطلبات مؤقتًا')}<label>أقسام مخفية عن العملاء</label>${C.map(c=>chk('shc" value="'+esc(c.id),h.includes(c.id),esc(c.name))).join('')}<button class="sb" style="width:100%;margin-top:10px" onclick="cpSaveSet()">حفظ</button></div>`)};
window.cpSaveSet=()=>save('_cfg',{title:val('s1'),sub:val('s2'),banT:val('s3'),banS:val('s4'),notice:val('s5'),wa:val('s6').replace(/\D/g,''),closed:$('.scl').checked,hideCats:[...document.querySelectorAll('.shc:checked')].map(x=>x.value)});
/* الأيقونة في الهيدر */
function inj(){const hb=document.querySelector('.hb');if(!hb||document.getElementById('cpic'))return;const b=document.createElement('button');b.className='ic';b.id='cpic';b.type='button';b.setAttribute('aria-label','برنامج العملاء');b.textContent='🛍️';b.onclick=cpOpen;hb.insertBefore(b,hb.firstChild)}
inj();setTimeout(inj,1200);setTimeout(inj,4000);
}catch(e){try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:999;background:#c92a2a;color:#fff;padding:8px;font-size:12px;direction:ltr;text-align:left';d.textContent='cust.js error: '+(e&&e.message);document.body.appendChild(d)}catch(x){}}
})();
