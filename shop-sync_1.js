/* بينسخ الاسم + القسم + سعر القطاعي + الوحدة + الصورة بس لمجموعة shop (للعملاء) — من غير سعر الشراء أو الجملة */
(function(){
 const t=setInterval(()=>{if(typeof db!=='undefined'&&db&&window.auth&&auth.currentUser){clearInterval(t);run()}},1000);
 function run(){
  let S=null,Pr=null,h;
  const pub=p=>({name:p.name||'',cat:p.cat||'',retail:+p.retail||0,unit:p.unit||'',img:p.img||'',at:p.at||0});
  const same=(a,b)=>a&&a.name===b.name&&a.cat===b.cat&&a.retail===b.retail&&(a.unit||'')===b.unit&&(a.img||'')===b.img;
  async function go(){
   if(!S||!Pr)return;const ops=[];
   Pr.forEach((p,id)=>{const x=pub(p);if(!same(S.get(id),x))ops.push(b=>b.set(db.doc('shop/'+id),x))});
   S.forEach((x,id)=>{if(!Pr.has(id))ops.push(b=>b.delete(db.doc('shop/'+id)))});
   for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(f=>f(b));try{await b.commit()}catch(e){return}}
  }
  const kick=()=>{clearTimeout(h);h=setTimeout(go,1500)};
  db.collection('shop').onSnapshot(s=>{if(s.metadata.fromCache)return;S=new Map(s.docs.map(d=>[d.id,d.data()]));kick()},()=>{});
  db.collection('products').onSnapshot(s=>{if(s.metadata.fromCache)return;Pr=new Map(s.docs.map(d=>[d.id,d.data()]));kick()},()=>{});
 }
})();
