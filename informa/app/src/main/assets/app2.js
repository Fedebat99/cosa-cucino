/* InForma: seguito di app.js (stesso ambito: vedi index.html) */
/* ---------- aggiungi alimento ---------- */
let addMeal='pranzo';
function defMeal(){const h=new Date().getHours();return h<11?'colazione':h<15?'pranzo':h<18?'spuntino':'cena'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-add-meal]');if(!b)return;addMeal=b.dataset.addMeal;openFood()});
let HID=store.get('if-hide',[]);if(!Array.isArray(HID))HID=[];
const saveHID=()=>store.set('if-hide',HID);
const isMine=n=>CF.some(x=>x[0]===n);
/* i miei alimenti prima; quelli della banca dati che hai tolto o modificato non compaiono */
function allFoods(){const mine=new Set(CF.map(x=>norm(x[0])));return [...CF.map(x=>[...x.slice(0,7),'I miei alimenti']),...window.IF_FOODS.filter(x=>!HID.includes(x[0])&&!mine.has(norm(x[0])))]}
function openFood(){
  $('#food-t').textContent='Aggiungi a '+MEALS.find(m=>m[0]===addMeal)[1].toLowerCase();
  $('#fq').value='';setMode('cerca');renderFoods();openLayer($('#sh-food'));ccLoad();
}
function setMode(m){$$('#fmode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));$$('#sh-food [data-pane]').forEach(p=>p.hidden=p.dataset.pane!==m)}
$('#fmode').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)setMode(b.dataset.m)});
function renderFoods(){
  const q=norm($('#fq').value),words=q.split(/\s+/).filter(Boolean);
  const all=allFoods();
  let list=words.length?all.filter(x=>{const n=norm(x[0]);return words.every(w=>n.includes(w))}):all;
  const row=(x,i)=>`<div class="fitw"><button type="button" class="fit" data-f="${esc(x[0])}"><span><b>${esc(x[0])}</b><small>${esc(x[6])} = ${it(x[5])} g · ${it(r0(x[1]*x[5]/100))} kcal</small></span><em>${it(r0(x[1]))} kcal/100 g</em></button><button type="button" class="fedit" data-fe="${esc(x[0])}" aria-label="Modifica o elimina ${esc(x[0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="M13.5 6.5l4 4"/></svg></button></div>`;
  let h='';
  if(!words.length){
    const rec=REC.map(n=>all.find(x=>x[0]===n)).filter(Boolean).slice(0,8);
    if(rec.length)h+=`<div class="fcat">Usati di recente</div>${rec.map(row).join('')}`;
    const cats=[...new Set(list.map(x=>x[7]))];
    h+=cats.map(c=>`<div class="fcat">${esc(c)}</div>${list.filter(x=>x[7]===c).map(row).join('')}`).join('');
  }else{
    list.sort((a,b)=>norm(a[0]).indexOf(words[0])-norm(b[0]).indexOf(words[0]));
    h=list.length?list.slice(0,60).map(row).join(''):`<div class="empty">Non lo trovo. Prova con «Con l\'AI» o «A mano».</div>`;
  }
  if(HID.length&&!words.length)h+=`<div class="fhid"><span>${HID.length===1?'1 alimento della banca dati nascosto':HID.length+' alimenti della banca dati nascosti'}</span><button type="button" class="btn-ghost sm" id="fhidr">Ripristina</button></div>`;
  $('#flist').innerHTML=h;
}
$('#fq').addEventListener('input',renderFoods);
/* ---------- 1.4.4: modifica ed elimina alimenti ---------- */
{const st=document.createElement('style');st.textContent=`
.fitw{display:grid;grid-template-columns:minmax(0,1fr) 42px;align-items:center}
.fedit{width:40px;height:40px;min-height:0;padding:0;display:grid;place-items:center;color:var(--mute)}
.fedit svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.fedit:hover{background:var(--soft);color:var(--ink)}
.fhid{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 4px 4px;padding:10px 12px;border-radius:14px;background:var(--soft);font-size:13px;color:var(--mute)}
.btn-ghost.sm{min-height:36px;padding:4px 14px;font-size:13.5px;flex:none}
.fe-src{font-size:13px;color:var(--mute);background:var(--soft);border-radius:12px;padding:8px 12px;margin:0 0 12px}
.fe-por{font-size:14px;font-weight:700;background:var(--gsoft);border-radius:12px;padding:10px 12px}
.fe-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fe-acts .btn-main{margin:0}
.btn-del{background:var(--rsoft);color:var(--red);min-height:52px;width:100%}
.btn-del.arm{background:var(--red);color:#fff}
.dlabel span::after{content:" ▾"}
.dayc .drow{display:flex;gap:8px;align-items:center;margin:4px 0 12px}
.dayc .drow input{flex:1;width:auto;font-weight:700}
.dayc .drow button{flex:none;background:var(--soft);border:1px solid var(--line);min-height:48px}
.dayc .dgrid{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.dayc .dgrid div{background:var(--card);padding:10px 14px}
.dayc .dgrid span{display:block;font-size:12px;font-weight:700;color:var(--mute)}
.dayc .dgrid b{font-family:var(--serif);font-size:26px;font-weight:700;line-height:1.1}
.dayc .dgrid small{display:block;font-size:11.5px;color:var(--mute);line-height:1.35}
.dayc .dgrid .wide{grid-column:1/-1}
.dayc .dacts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.dayc .dacts button{width:100%;margin:0;min-height:48px}
`;document.head.appendChild(st)}
{const d=document.createElement('div');d.className='sheet';d.id='sh-fedit';d.hidden=true;
d.innerHTML=`<div class="sbox" role="dialog" aria-modal="true" aria-labelledby="fe-t"><div class="shead"><h3 id="fe-t">Modifica alimento</h3><button type="button" class="x" data-close aria-label="Chiudi">×</button></div>
<p class="fe-src" id="fe-src"></p>
<form id="fedf" class="fgrid" autocomplete="off">
<label class="full">Nome<input type="text" name="n" required></label>
<label>Porzione<input type="text" name="l" placeholder="es. 1 vasetto"></label>
<label>Grammi della porzione<input type="number" name="g" inputmode="decimal" min="1" step="any" required></label>
<label>Calorie per 100 g<input type="number" name="k" inputmode="decimal" min="0" step="any" required></label>
<label>Proteine per 100 g<input type="number" name="p" inputmode="decimal" min="0" step="any"></label>
<label>Carboidrati per 100 g<input type="number" name="c" inputmode="decimal" min="0" step="any"></label>
<label>Grassi per 100 g<input type="number" name="f" inputmode="decimal" min="0" step="any"></label>
<p class="full fe-por" id="fe-por"></p>
<div class="full fe-acts"><button type="button" class="btn-del" id="fe-del">Elimina</button><button type="submit" class="btn-main">Salva</button></div>
</form></div>`;document.body.appendChild(d)}
let feName=null,feTm=null;
function openFE(name){
  const x=allFoods().find(y=>y[0]===name);if(!x)return;feName=name;const f=$('#fedf');
  f.n.value=x[0];f.l.value=x[6]||'';f.g.value=r0(x[5]*10)/10;f.k.value=r0(x[1]*10)/10;f.p.value=r0(x[2]*10)/10;f.c.value=r0(x[3]*10)/10;f.f.value=r0(x[4]*10)/10;
  $('#fe-src').textContent=isMine(name)?'Uno dei tuoi alimenti: le modifiche valgono da ora, il diario dei giorni passati resta com\'è.':'Alimento della banca dati: la versione modificata diventa uno dei tuoi alimenti e sostituisce l\'originale nelle ricerche.';
  const b=$('#fe-del');b.classList.remove('arm');b.textContent='Elimina';clearTimeout(feTm);
  fePor();openLayer($('#sh-fedit'));
}
function fePor(){const f=$('#fedf'),g=num(f.g.value),q=g/100;$('#fe-por').textContent=g>0?`${f.l.value.trim()||'1 porzione'} = ${it(g)} g · ${it(r0(num(f.k.value)*q))} kcal · P ${it(num(f.p.value)*q,1)} · C ${it(num(f.c.value)*q,1)} · G ${it(num(f.f.value)*q,1)}`:''}
$('#fedf').addEventListener('input',fePor);
const snapF=()=>({CF:JSON.parse(JSON.stringify(CF)),HID:[...HID],REC:[...REC]});
const restF=o=>{CF=o.CF;HID=o.HID;REC=o.REC;store.set('if-cf',CF);saveHID();store.set('if-rec',REC);renderFoods()};
$('#fedf').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,n=f.n.value.trim(),g=num(f.g.value);if(!n||!(g>0))return;
  const old=snapF(),mine=isMine(feName);
  const ent=[n,num(f.k.value),num(f.p.value),num(f.c.value),num(f.f.value),g,f.l.value.trim()||'1 porzione'];
  if(mine){const i=CF.findIndex(x=>x[0]===feName);CF[i]=ent;CF=CF.filter((x,j)=>j===i||norm(x[0])!==norm(n))}
  else{CF=[ent,...CF.filter(x=>norm(x[0])!==norm(n))];if(!HID.includes(feName))HID.push(feName)}
  REC=REC.map(r=>r===feName?n:r).filter((r,i,a)=>a.indexOf(r)===i);
  store.set('if-cf',CF);saveHID();store.set('if-rec',REC);closeLayers(1);renderFoods();toast(`${n} salvato`,()=>restF(old));
});
$('#fe-del').addEventListener('click',e=>{
  const b=e.currentTarget;
  if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent='Tocca ancora per eliminare';clearTimeout(feTm);feTm=setTimeout(()=>{b.classList.remove('arm');b.textContent='Elimina'},4000);return}
  const old=snapF(),n=feName;
  if(isMine(n))CF=CF.filter(x=>x[0]!==n);else if(!HID.includes(n))HID.push(n);
  REC=REC.filter(r=>r!==n);store.set('if-cf',CF);saveHID();store.set('if-rec',REC);closeLayers(1);renderFoods();toast(`Eliminato: ${n}`,()=>restF(old));
});
$('#flist').addEventListener('click',e=>{
  const b=e.target.closest('[data-fe]');if(b){openFE(b.dataset.fe);return}
  if(e.target.closest('#fhidr')){const old=snapF();HID=[];saveHID();renderFoods();toast('Alimenti della banca dati ripristinati',()=>restF(old))}
});

/* ---------- 1.4.4: un giorno preciso: calorie bruciate, scelta della data, azzera ---------- */
/* calorie bruciate in un giorno: metabolismo e vita quotidiana + passi + allenamenti (oggi: fino a quest'ora) */
function burnInfo(d){
  if(!ready())return null;const w=weightAt(d),m=meas(),f=m?m.factor:1,t=today();
  const now=new Date(),frac=d===t?(now.getHours()*60+now.getMinutes())/1440:d>t?0:1;
  const base=(hasSteps(d)?bmr(w)*PAL_SED:bmr(w)*num(P.pal))*f*frac,stepK=stepKcal(d)*f,ex=exKcal(d);
  return {base,stepK,ex,tot:base+stepK+ex,partial:d===t};
}
const burned=d=>{const b=burnInfo(d);return b?b.tot:0};
function dayCard(){
  const d=cur,t=today(),dd=peek(d),E=eaten(d),b=burnInfo(d),n=steps(d);
  const bal=b?E-b.tot:0;
  return `<div class="dayc"><div class="drow"><input type="date" class="dpick" value="${d}" max="${t}" aria-label="Scegli il giorno"><button type="button" data-dtoday${d===t?' disabled':''}>Oggi</button></div>
  <div class="dgrid">
   <div><span>Mangiate</span><b>${it(r0(E))}</b><small>kcal · ${dd.f.length} ${dd.f.length===1?'voce':'voci'}</small></div>
   <div><span>Bruciate${b&&b.partial?' finora':''}</span><b>${b?it(r0(b.tot)):'–'}</b><small>${b?`metabolismo ${it(r0(b.base))} · passi ${it(r0(b.stepK))} · allenamenti ${it(r0(b.ex))}`:'compila la scheda tecnica'}</small></div>
   <div><span>Bilancio</span><b style="color:${!b||!E?'inherit':bal>0?'var(--amber)':'var(--green)'}">${b&&E?(bal>0?'+':'')+it(r0(bal)):'–'}</b><small>${b&&E?(bal>0?'mangiate più di quelle bruciate':'deficit: '+it(-bal/KCAL_KG*1000)+' g di grasso circa'):'segna i pasti di questo giorno'}</small></div>
   <div><span>Passi</span><b>${n?it(n):'0'}</b><small>${dd.a.length?dd.a.length+(dd.a.length===1?' allenamento':' allenamenti'):'nessun allenamento'}${dd.stepsSrc==='man'?' · passi scritti a mano':dd.stepsSrc==='auto'?' · dal contapassi':''}</small></div>
  </div>
  <div class="dacts"><button type="button" class="btn-ghost" data-dopen>Apri nel diario</button><button type="button" class="btn-del" data-dreset>Azzera giorno</button></div></div>`;
}
{const d=document.createElement('div');d.className='sheet';d.id='sh-day';d.hidden=true;
d.innerHTML=`<div class="sbox" role="dialog" aria-modal="true" aria-labelledby="day-t"><div class="shead"><h3 id="day-t">Scegli il giorno</h3><button type="button" class="x" data-close aria-label="Chiudi">×</button></div><div id="dayin"></div><p class="hint">«Azzera giorno» toglie pasti, allenamenti e passi di quel giorno e fa ripartire da zero il contapassi.</p></div>`;document.body.appendChild(d)}
{const c=document.createElement('article');c.className='board chart';c.id='cD';const c1=$('#c1');c1.parentNode.insertBefore(c,c1);
 const cB=document.createElement('article');cB.className='board chart';cB.id='cB';c1.after(cB)}
function renderDayCards(){
  if(layers.includes($('#sh-day')))$('#dayin').innerHTML=dayCard();
  const c=$('#cD');if(c&&view==='grafici')c.innerHTML=`<h3>Un giorno preciso</h3><p class="sub">Scegli la data: calorie mangiate e bruciate, passi, e se vuoi azzeri il giorno</p>${dayCard()}`;
}
function openDay(){$('#dayin').innerHTML=dayCard();openLayer($('#sh-day'))}
const goDay=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;cur=v>today()?today():v;render()};
document.addEventListener('change',e=>{if(e.target.matches('.dpick'))goDay(e.target.value)});
let dTm=null;
document.addEventListener('click',e=>{
  if(e.target.closest('[data-dtoday]')){goDay(today());return}
  if(e.target.closest('[data-dopen]')){if(layers.includes($('#sh-day')))closeLayers(1);location.hash='#dieta';return}
  const r=e.target.closest('[data-dreset]');if(!r)return;
  if(!r.classList.contains('arm')){r.classList.add('arm');r.textContent='Tocca per confermare';clearTimeout(dTm);dTm=setTimeout(()=>{r.classList.remove('arm');r.textContent='Azzera giorno'},4000);return}
  resetDay(cur);
});
function resetDay(d){
  if(d===today())refreshAuto();
  const had=LOG[d]?JSON.parse(JSON.stringify(LOG[d])):null,dd=day(d);
  /* il contapassi riparte da zero: da ora conto solo i passi in più rispetto a quelli già contati */
  const raw=num(dd.stepsRaw)||(dd.stepsSrc==='auto'?num(dd.steps)+num(dd.stepsOff):num(dd.stepsOff));
  dd.f=[];dd.a=[];delete dd.steps;delete dd.stepsSrc;if(raw>0)dd.stepsOff=raw;else delete dd.stepsOff;
  saveLog();render();toast(`${dayName(d)} azzerato`,()=>{if(had)LOG[d]=had;else delete LOG[d];saveLog();render()});
}
let selF=null;
$('#flist').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;selF=allFoods().find(x=>x[0]===b.dataset.f);if(selF)openQty()});
function openQty(){
  const x=selF;$('#qty-t').textContent=x[0];
  $('#qty-per').textContent=`Per 100 g: ${it(r0(x[1]))} kcal · proteine ${it(x[2],1)} g · carboidrati ${it(x[3],1)} g · grassi ${it(x[4],1)} g`;
  $('#qty-g').value=x[5];
  const por=[[x[6],x[5]],...[50,100,150,200].filter(g=>g!==x[5]).map(g=>[g+' g',g])];
  $('#qty-por').innerHTML=por.map(([l,g])=>`<button type="button" data-g="${g}">${esc(l)}${l.endsWith(' g')?'':` (${g} g)`}</button>`).join('');
  $('#qty-meal').innerHTML=MEALS.map(([k,l])=>`<option value="${k}"${k===addMeal?' selected':''}>${l}</option>`).join('');
  qtyTot();ccQtyRow();openLayer($('#sh-qty'));
}
function qtyTot(){const x=selF,g=num($('#qty-g').value),f=g/100;$('#qty-tot').innerHTML=`<span><b>${it(r0(x[1]*f))}</b> kcal</span><span>P ${it(x[2]*f,1)} g</span><span>C ${it(x[3]*f,1)} g</span><span>G ${it(x[4]*f,1)} g</span>`}
$('#qty-g').addEventListener('input',qtyTot);
$('#sh-qty').addEventListener('click',e=>{
  const q=e.target.closest('[data-q]'),g=e.target.closest('[data-g]');
  if(q){$('#qty-g').value=Math.max(1,num($('#qty-g').value)+ +q.dataset.q);qtyTot()}
  if(g){$('#qty-g').value=g.dataset.g;qtyTot()}
});
function addFood(meal,o){
  const d=day(cur);const item={id:uid(),meal,...o};d.f.push(item);saveLog();
  REC=[o.name,...REC.filter(n=>n!==o.name)].slice(0,20);store.set('if-rec',REC);
  return item;
}
$('#qty-ok').addEventListener('click',()=>{
  const x=selF,g=num($('#qty-g').value);if(!(g>0)){$('#qty-g').focus();return}
  const f=g/100,meal=$('#qty-meal').value;
  addFood(meal,{name:x[0],g,kcal:x[1]*f,p:x[2]*f,c:x[3]*f,f:x[4]*f});
  const cc=ccAfterAdd([{name:x[0],g,pieceG:pieceOf(x[0])}],!!($('#qty-use')&&$('#qty-use').checked));
  closeLayers(2);render();toast(`${x[0]}: ${it(r0(x[1]*f))} kcal${cc}`);setTimeout(()=>burst($('#dsum .ring'),BRAND),120);
});
$('#fnew').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,g=num(f.g.value),k=num(f.k.value),name=f.n.value.trim();if(!name||!(g>0))return;
  addFood(addMeal,{name,g,kcal:k,p:num(f.p.value),c:num(f.c.value),f:num(f.f.value)});
  if(f.save.checked){const s=100/g;CF=[[name,k*s,num(f.p.value)*s,num(f.c.value)*s,num(f.f.value)*s,g,'1 porzione'],...CF.filter(x=>x[0]!==name)];store.set('if-cf',CF)}
  f.reset();f.g.value=100;f.save.checked=true;closeLayers(1);render();toast(`${name}: ${it(r0(k))} kcal`);setTimeout(()=>burst($('#dsum .ring'),BRAND),120);
});

/* ---------- AI: Gemini ---------- */
const API='https://generativelanguage.googleapis.com/v1beta/';
const getKey=()=>store.get('if-key','');
let aiOk=store.get('if-aiok',false)===true,aiCb=null;
function needAi(fn){if(aiOk){fn();return}aiCb=fn;openLayer($('#aiok'))}
$('#aiokyes').addEventListener('click',()=>{aiOk=true;store.set('if-aiok',true);const c=aiCb;aiCb=null;closeLayers(1);if(c)setTimeout(c,60)});
$('#aiokno').addEventListener('click',()=>{aiCb=null;closeLayers(1)});
async function fetchT(url,opts,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{...opts,signal:c.signal})}finally{clearTimeout(t)}}
async function models(){
  const c=store.get('if-models',null);if(Array.isArray(c)&&c.length)return c;
  let list=[];
  try{const r=await fetchT(API+'models?pageSize=200',{headers:{'x-goog-api-key':getKey()}},15000);
    if(r.status===400||r.status===401||r.status===403){const e=new Error('key');throw e}
    const j=await r.json();list=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/','')).filter(n=>/^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n));
  }catch(e){if(e.message==='key')throw e;if(!inApp()){const x=new Error('rete');x.status='rete';throw x}}
  list=[...new Set([store.get('if-okmodel',''),'gemini-2.5-flash-lite','gemini-2.5-flash',...list])].filter(Boolean);
  store.set('if-models',list);return list;
}
function thinkCfg(m){const v=parseFloat((String(m).match(/^gemini-(\d+(?:\.\d+)?)/)||[])[1]||'0');if(v>=2.5&&v<3)return {thinkingBudget:0};if(v>=3)return {thinkingLevel:'low'};return null}
async function askGemini(prompt,o={}){
  let list=await models();const dl=Date.now()+(o.total||30000);let last=null;
  /* per leggere documenti lunghi preferisco i modelli flash completi ai lite */
  if(o.strong)list=[...list.filter(m=>!/lite/.test(m)),...list.filter(m=>/lite/.test(m))];
  for(const m of list.slice(0,5)){
    const left=dl-Date.now();if(left<2500)break;
    try{
      const call=th=>fetchT(API+'models/'+encodeURIComponent(m)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':getKey()},body:JSON.stringify({contents:[{parts:[...(o.parts||[]),{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:.2,maxOutputTokens:o.max||2048,...(th?{thinkingConfig:th}:{})}})},Math.min(left,o.per||15000));
      let r=await call(thinkCfg(m));
      if(r.status===400&&thinkCfg(m)){const t=await r.clone().text();if(/think/i.test(t))r=await call(null)}
      if(r.ok){const j=await r.json();const cd=j.candidates&&j.candidates[0];const t=((cd&&cd.content&&cd.content.parts)||[]).map(p=>p.text||'').join('');if(cd&&cd.finishReason==='MAX_TOKENS'){last='lungo';continue}if(t){store.set('if-okmodel',m);return t}last='vuota';continue}
      if(r.status===404){store.set('if-models',list.filter(x=>x!==m));last=404;continue}
      last=r.status;if(r.status===400||r.status===401||r.status===403){const t=await r.text();if(/api key|api_key|permission/i.test(t)||r.status!==400)throw new Error('key')}
      if(r.status===429||r.status===503)await new Promise(res=>setTimeout(res,700));
    }catch(e){if(e.message==='key')throw e;last=e.name==='AbortError'?'timeout':'rete'}
  }
  const e=new Error('ai');e.status=last;throw e;
}
/* risposta veloce: chiedo a due modelli leggeri insieme e tengo la prima risposta valida */
async function askFast(prompt,o={}){
  const all=await models();
  const ver=m=>parseFloat((String(m).match(/^gemini-(\d+(?:\.\d+)?)/)||[])[1]||'0');
  const lite=all.filter(m=>/lite/.test(m)).sort((a,b)=>ver(b)-ver(a)),full=all.filter(m=>!/lite/.test(m)).sort((a,b)=>ver(a)-ver(b));
  const order=[...new Set([...lite.slice(0,1),'gemini-2.5-flash-lite',...full.filter(m=>ver(m)>=2.5).slice(0,1),'gemini-2.5-flash',...lite.slice(1),...full])].filter(m=>all.includes(m)||/^gemini-2\.5-flash/.test(m));
  const dl=Date.now()+(o.total||30000);let last=null;
  const one=(m,ctl)=>{
    const think=m=>{const v=ver(m);if(v>=2.5&&v<3)return {thinkingBudget:0};if(v>=3)return {thinkingLevel:'minimal'};return null};
    const body=th=>JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:.1,maxOutputTokens:o.max||4096,...(th?{thinkingConfig:th}:{})}});
    const req=th=>fetch(API+'models/'+encodeURIComponent(m)+':generateContent',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','x-goog-api-key':getKey()},body:body(th)});
    return (async()=>{
      let r=await req(think(m));
      if(r.status===400&&think(m)){const t=await r.clone().text();if(/think/i.test(t))r=await req(null)}
      if(!r.ok){if(r.status===404)store.set('if-models',(store.get('if-models',[])||[]).filter(x=>x!==m));const t=await r.text();const e=new Error(r.status===400&&/api key|api_key/i.test(t)||r.status===401||r.status===403?'key':'ai');e.status=r.status;throw e}
      const j=await r.json(),cd=j.candidates&&j.candidates[0],t=((cd&&cd.content&&cd.content.parts)||[]).map(p=>p.text||'').join('');
      if(!t){const e=new Error('ai');e.status=cd&&cd.finishReason==='MAX_TOKENS'?'lungo':'vuota';throw e}
      const v=o.check?o.check(t):t;store.set('if-okmodel',m);return v;
    })();
  };
  for(let i=0;i<order.length&&Date.now()<dl-2000;i+=2){
    const pair=order.slice(i,i+2),ctls=pair.map(()=>new AbortController());
    const tm=setTimeout(()=>ctls.forEach(c=>c.abort()),Math.min(o.per||20000,dl-Date.now()));
    try{
      const v=await Promise.any(pair.map((m,k)=>one(m,ctls[k])));
      ctls.forEach(c=>c.abort());clearTimeout(tm);return v;
    }catch(agg){
      clearTimeout(tm);
      const errs=(agg&&agg.errors)||[agg];
      const k=errs.find(e=>e&&e.message==='key');if(k)throw k;
      last=errs.map(e=>e&&e.name==='AbortError'?'timeout':e&&e.status||'rete').find(x=>x===429)||errs.map(e=>e&&e.name==='AbortError'?'timeout':(e&&e.status)||'rete')[0];
      if(last===429)await new Promise(res=>setTimeout(res,600));
    }
  }
  const e=new Error('ai');e.status=last;throw e;
}
/* il motivo preciso per cui l'AI non ha risposto */
const inApp=()=>location.hostname==='appassets.androidplatform.net';
function aiErr(e,generic){
  if(e.message==='key')return 'La chiave Gemini non è valida: ricopiala da aistudio.google.com nelle impostazioni.';
  if(e.status===429)return 'Hai superato il limite gratuito di Google per ora: riprova tra qualche minuto.';
  if(e.status==='rete'||e.status==null&&e.message==='rete')return inApp()?'Non riesco a raggiungere Google: controlla la connessione a internet.':'Questa è l\'anteprima: da qui l\'AI non può collegarsi a Google. Funziona nell\'app installata.';
  if(e.status==='timeout')return 'Google ci sta mettendo troppo: riprova tra poco.';
  if(e.status==='lungo')return 'La risposta era troppo lunga. Prova con meno pagine alla volta.';
  return generic+(e.status?` (codice ${e.status})`:'');
}
const aiPrompt=t=>`Sei un nutrizionista italiano molto preciso. Calcola calorie e macronutrienti di quello che ho mangiato, scritto qui sotto.
COSA HO MANGIATO: ${t}
COME LEGGERE IL TESTO
- Il testo può essere scritto senza accenti o senza apostrofi, o con errori di battitura: interpretalo come farebbe una persona (es. "pasta al fume" = pasta al fumè, "allamatriciana" = all'amatriciana, "caffe" = caffè). Nei nomi che scrivi usa l'italiano corretto, con accenti e apostrofi.
- Pasta, riso, cereali, couscous, farro, orzo, legumi secchi e farina: i grammi che scrivo sono SEMPRE il peso da CRUDO, prima della cottura, a meno che io scriva esplicitamente "cotta" o "cotto". Esempio: "pasta al pomodoro 120 g" = 120 g di pasta cruda (circa 424 kcal) PIÙ il condimento.
- Se scrivo i grammi di un piatto di pasta o riso, quei grammi sono della pasta o del riso crudi: il condimento si aggiunge in più, nelle quantità tipiche della ricetta casalinga italiana per quella quantità di pasta.
- Carne, pesce e verdure: i grammi sono da crudo, salvo che io scriva cotto/cotta.
- Se la quantità non c'è, usa una porzione standard italiana per un adulto (pasta 80-100 g crudi, un filo d'olio 10 g).
COME CALCOLARE
- Scomponi ogni piatto nei suoi ingredienti reali, con i grammi di ciascuno (per esempio la pasta al fumè ha pasta, panna da cucina, prosciutto cotto, passata di pomodoro, burro o olio, parmigiano). Conta SEMPRE olio, burro, panna, formaggio grattugiato, zucchero e salse.
- Per ogni ingrediente indica i valori per 100 g dalle tabelle CREA o USDA, nello stato giusto (crudo o cotto): kcal100, p100 (proteine), c100 (carboidrati), f100 (grassi). Valori di riferimento: pasta di semola cruda 353 kcal, riso crudo 358, pane 270, olio 900, burro 717, panna da cucina 205, parmigiano 392, prosciutto cotto 180, petto di pollo crudo 100, zucchero 392.
- Controlla che kcal100 sia coerente con 4×proteine + 4×carboidrati + 9×grassi.
- "g" della voce: il peso che ho scritto io (per la pasta, quello da crudo); se non ho scritto niente, il peso totale della porzione. "base": a cosa si riferisce, in 2-3 parole (es. "pasta cruda", "porzione").
Rispondi SOLO con JSON valido:
{"voci":[{"nome":"Pasta al fumè","g":120,"base":"pasta cruda","ingredienti":[{"nome":"pasta di semola","crudo":true,"g":120,"kcal100":353,"p100":12.5,"c100":72,"f100":1.5}]}]}`;
/* valori della banca dati per un ingrediente, se lo conosco: stesso alimento e stesso stato (crudo, cotto, integrale...) */
const ARTW=['di','del','della','dei','delle','d','al','alla','allo','ai','agli','con','e','in','da','il','la','lo','le','gli','i','un','una','tipo','bio','fresco','fresca','freschi','fresche'];
const QUALW=['cott','integral','uov','light','magr','sgrassat','affumicat','fritt','arrost','grigliat','lessat','sott','scremat','zuccherat','dolc','vegetal','soi','cocc','mandorl','aven','ris','arachid','cacao','nocciol','sciropp','condit','precott','surgel','in'];
const stemsS=s=>norm(s).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w&&!ARTW.includes(w)&&!/^crud/.test(w)).map(stemW);
function localFood(n,crudo){
  let best=null,bs=99;const B=stemsS(n);if(!B.length)return null;
  window.IF_FOODS.forEach(f=>{
    const par=(f[0].match(/\((.*?)\)/)||[])[1]||'',raw=/crud/i.test(par);
    if(/cott|condit/i.test(par))return;if(crudo===false&&(raw||['Carne','Pesce','Cereali','Legumi','Verdure'].includes(f[7])))return;
    const A=stemsS(f[0].replace(/\(.*?\)/g,' '));if(!A.length)return;
    const [sh,lo]=A.length<=B.length?[A,B]:[B,A];
    if(!sh.every(w=>lo.includes(w)))return;
    const extra=lo.filter(w=>!sh.includes(w));
    if(extra.some(w=>QUALW.some(q=>w.startsWith(q))))return;
    if(extra.length<bs){bs=extra.length;best=f}
  });
  return best;
}
/* calcolo io le calorie dagli ingredienti: valori della banca dati quando li ho, controllo di coerenza con i macronutrienti */
function fromIngredients(v){
  const ing=(Array.isArray(v.ingredienti)?v.ingredienti:[]).filter(x=>x&&x.nome&&num(x.g)>0);
  if(!ing.length)return null;
  const tot={kcal:0,p:0,c:0,f:0},list=[];
  ing.forEach(x=>{
    const crudo=x.crudo===true?true:x.crudo===false?false:null;
    const lf=localFood(String(x.nome),crudo);
    let k=num(x.kcal100),p=num(x.p100),c=num(x.c100),f=num(x.f100);
    if(lf){k=lf[1];p=lf[2];c=lf[3];f=lf[4]}
    else{const m=4*p+4*c+9*f;if(m>0&&(!(k>0)||Math.abs(k-m)/Math.max(k,m)>0.2))k=m}
    const g=num(x.g),q=g/100;tot.kcal+=k*q;tot.p+=p*q;tot.c+=c*q;tot.f+=f*q;
    list.push({n:String(x.nome),g,crudo});
  });
  return {...tot,ings:list};
}
let aiItems=[];
{const h=document.querySelector('#sh-food [data-pane=ai] .hint');if(h)h.textContent='Scrivi cosa hai mangiato, con le quantità se le sai. Per pasta, riso e legumi secchi i grammi sono da crudi: il condimento lo aggiungo io. Gemini scompone il piatto negli ingredienti e calcola le calorie.'}
/* tastiera: accenti, apostrofi e correzione automatica */
['#aitxt','#plantxt'].forEach(id=>{const el=$(id);if(el){el.setAttribute('lang','it');el.setAttribute('spellcheck','true');el.setAttribute('autocorrect','on');el.setAttribute('autocapitalize','sentences');el.setAttribute('autocomplete','off')}});
$('#aigo').addEventListener('click',()=>{
  const t=$('#aitxt').value.replace(/[’‘`´]/g,"'").trim();if(!t){$('#aitxt').focus();return}
  if(!getKey()){$('#aist').innerHTML='Serve la chiave Gemini: inseriscila nelle impostazioni, sezione «Intelligenza artificiale».';return}
  needAi(async()=>{
    const b=$('#aigo');b.disabled=true;b.textContent='Sto calcolando…';$('#aist').textContent='';$('#aires').innerHTML='';
    const t0=Date.now(),tk=setInterval(()=>{$('#aist').textContent=`Sto calcolando… ${Math.round((Date.now()-t0)/1000)} s`},1000);
    try{
      const ck=x=>{const j=JSON.parse(x.slice(x.indexOf('{'),x.lastIndexOf('}')+1));if(!Array.isArray(j.voci)||!j.voci.length)throw new Error('vuoto');return j};
      const j=await askFast(aiPrompt(t),{max:4096,total:40000,per:18000,check:ck});clearInterval(tk);
      aiItems=(j.voci||[]).filter(x=>x&&x.nome).map(x=>{
        const fi=fromIngredients(x);
        const g=num(x.g)||(fi?fi.ings.reduce((s,y)=>s+y.g,0):0);
        return fi?{name:String(x.nome),g,base:String(x.base||''),kcal:fi.kcal,p:fi.p,c:fi.c,f:fi.f,ings:fi.ings}
          :{name:String(x.nome),g,base:String(x.base||''),kcal:num(x.kcal),p:num(x.p),c:num(x.c),f:num(x.f),ings:[]};
      }).filter(x=>x.g>0&&x.kcal>0);
      if(!aiItems.length)throw new Error('vuoto');
      $('#aist').textContent=`Stima pronta in ${Math.round((Date.now()-t0)/1000)} s. Controlla i grammi: le calorie si aggiornano da sole.`;
      renderAi();
    }catch(e){
      $('#aist').textContent=aiErr(e,'Non sono riuscito a fare la stima. Riprova, magari descrivendo meglio le quantità.');
    }finally{clearInterval(tk);b.disabled=false;b.textContent='Stima con l\'AI'}
  });
});
/* alimenti stimati dall'AI salvati tra «I miei alimenti»: valori per 100 g della quantità di riferimento */
const aiSave=()=>store.get('if-aisave',true)!==false;
function saveMine(items){
  items.forEach(x=>{if(!(x.g>0))return;const s=100/x.g,lab=x.base?`1 porzione (${x.base})`:'1 porzione';
    CF=[[x.name,x.kcal*s,x.p*s,x.c*s,x.f*s,Math.round(x.g),lab],...CF.filter(y=>norm(y[0])!==norm(x.name))]});
  CF=CF.slice(0,300);store.set('if-cf',CF);
}
document.addEventListener('change',e=>{if(e.target.id==='ai-save'||e.target.id==='paisave'){store.set('if-aisave',e.target.checked)}});
/* impostazione nella cartella «Intelligenza artificiale» */
{const fi=document.querySelector('.fold[data-fold=ai] .fold-in');if(fi){const d=document.createElement('div');d.className='frow';d.innerHTML='<span>Salva i cibi stimati dall\'AI nei miei alimenti <small>Li ritrovi in «Cerca» con le stesse calorie, senza chiedere di nuovo all\'AI</small></span><label class="sw"><input type="checkbox" id="paisave"><span></span></label>';fi.appendChild(d)}}
const aiPantry=x=>(x.ings.length?x.ings.map(y=>pantryOf(y.n)):[pantryOf(x.name)]).filter(Boolean);
const ingTxt=x=>x.ings&&x.ings.length?x.ings.map(y=>`${y.n} ${it(r0(y.g))} g${y.crudo?' crudi':''}`).join(' · '):'';
function renderAi(){
  const tot=aiItems.reduce((s,x)=>s+x.kcal,0);
  $('#aires').innerHTML=`<div class="ares">${aiItems.map((x,i)=>`<div class="aitem" data-i="${i}"><span><b>${esc(x.name)}</b><small>${it(r0(x.kcal))} kcal · P ${it(x.p,1)} · C ${it(x.c,1)} · G ${it(x.f,1)}</small>${x.ings.length?`<small class="aing">${esc(ingTxt(x))}</small>`:''}</span><label class="qin"><input type="number" inputmode="decimal" min="1" step="any" value="${r0(x.g)}" aria-label="Grammi di ${esc(x.name)}" data-ag><span>g</span>${x.base?`<em class="abase">${esc(x.base)}</em>`:''}</label><button type="button" class="del" data-adel aria-label="Togli ${esc(x.name)}">×</button></div>`).join('')}</div>
  <div class="qtot"><span><b>${it(r0(tot))}</b> kcal in tutto</span></div>
  <label class="mealsel">Pasto<select id="ai-meal">${MEALS.map(([k,l])=>`<option value="${k}"${k===addMeal?' selected':''}>${l}</option>`).join('')}</select></label>
  ${ccOn()&&aiItems.some(x=>aiPantry(x).length)?`<label class="ccchk"><input type="checkbox" id="ai-use"${LK.use?' checked':''}><span><b>Togli dal magazzino di Cosa cucino</b><small>Nel magazzino: ${esc([...new Set(aiItems.flatMap(aiPantry).map(m=>m.n))].join(', '))}</small></span></label>`:''}
  <label class="ccchk savechk"><input type="checkbox" id="ai-save"${aiSave()?' checked':''}><span><b>Salva nei miei alimenti</b><small>La prossima volta li trovi in «Cerca», senza chiedere all'AI</small></span></label>
  <button type="button" class="btn-main" id="aiadd">Aggiungi ${aiItems.length===1?'la voce':'tutte le '+aiItems.length+' voci'}</button>`;
}
$('#aires').addEventListener('input',e=>{
  if(!e.target.matches('[data-ag]'))return;const i=+e.target.closest('.aitem').dataset.i,x=aiItems[i],g=num(e.target.value);if(!(g>0))return;
  const f=g/x.g;x.kcal*=f;x.p*=f;x.c*=f;x.f*=f;x.g=g;x.ings.forEach(y=>y.g*=f);
  const ai=e.target.closest('.aitem').querySelector('.aing');if(ai)ai.textContent=ingTxt(x);
  e.target.closest('.aitem').querySelector('small').textContent=`${it(r0(x.kcal))} kcal · P ${it(x.p,1)} · C ${it(x.c,1)} · G ${it(x.f,1)}`;
  $('#aires .qtot b').textContent=it(r0(aiItems.reduce((s,y)=>s+y.kcal,0)));
});
$('#aires').addEventListener('click',e=>{
  if(e.target.closest('[data-adel]')){aiItems.splice(+e.target.closest('.aitem').dataset.i,1);if(aiItems.length)renderAi();else $('#aires').innerHTML='';return}
  if(e.target.closest('#aiadd')){
    const meal=$('#ai-meal').value,tot=aiItems.reduce((s,x)=>s+x.kcal,0);
    aiItems.forEach(x=>addFood(meal,{name:x.name,g:x.g,kcal:x.kcal,p:x.p,c:x.c,f:x.f,src:'ai'}));
    const sv=$('#ai-save')&&$('#ai-save').checked;if(sv)saveMine(aiItems);
    const cc=ccAfterAdd(aiItems.flatMap(x=>x.ings.length?x.ings.map(y=>({name:y.n,g:y.g})):[{name:x.name,g:x.g}]),!!($('#ai-use')&&$('#ai-use').checked));
    aiItems=[];$('#aires').innerHTML='';$('#aitxt').value='';$('#aist').textContent='';
    closeLayers(1);render();toast(`Aggiunte ${it(r0(tot))} kcal${cc}`);setTimeout(()=>burst($('#dsum .ring'),BRAND),120);
  }
});

