/* InForma: seguito di app.js (stesso ambito: vedi index.html) */
/* ---------- piano del nutrizionista ---------- */
const SLOTS={colazione:'Colazione',pranzo:'Pranzo',cena:'Cena',spuntino:'Spuntino'};
const planSlot=k=>PLAN?PLAN.meals.map((m,i)=>[m,i]).filter(([m])=>m.slot===k):[];
const optKcal=op=>itSum(op.items,'kcal');
const gTxt=x=>x.q?`${esc(x.q)}${num(x.g)>0&&!/\d\s*g\b/.test(x.q)?` (${it(num(x.g))} g)`:''}`:`${it(num(x.g))} g`;
function renderPlanBox(){
  const el=$('#planbox');
  if(!PLAN){
    el.innerHTML=`<div class="frow col"><span>Hai una dieta del nutrizionista? <small>Caricala con una foto, un PDF o il testo: l'app la trasforma in un piano flessibile con alternative equivalenti, puoi segnare i pasti con un tocco e il budget diventa quello del tuo nutrizionista.</small></span><button type="button" class="btn-main violet" data-plan-imp>Carica il piano</button></div>`;
    return;
  }
  const pd0=planDay(),nOpt=PLAN.meals.reduce((s,m)=>s+m.opts.length,0);
  el.innerHTML=`<div class="res"><div><span>Calorie del piano</span><b>${it(r0(planKcal()))}</b><small>kcal al giorno${num(PLAN.kd)>0?' · indicate dal nutrizionista':' · calcolate'}</small></div><div><span>Pasti</span><b>${PLAN.meals.length}</b><small>${nOpt} opzioni in tutto</small></div><div class="wide"><span>Macronutrienti del piano al giorno</span><b>${r0(pd0.p)} g · ${r0(pd0.c)} g · ${r0(pd0.f)} g</b><small>proteine · carboidrati · grassi</small></div></div>
    <div class="frow"><span>Usa le calorie del piano come budget <small>al posto di quelle calcolate dall'app</small></span><label class="sw"><input type="checkbox" id="puseplan"${P.useplan!==false?' checked':''}><span></span></label></div>
    ${row('view','var(--violet)','#fff','Vedi il piano','Tutti i pasti, le opzioni e le alternative','data-plan-view')}
    ${row('up','var(--green)','#06210f','Carica un piano nuovo','Sostituisce quello attuale','data-plan-imp')}
    ${row('del','var(--red)','#fff','Togli il piano','Il diario resta com\'è','id="plandel"',true)}`;
}
document.addEventListener('change',e=>{if(e.target.id==='puseplan'){P.useplan=e.target.checked;saveP();fillRes()}});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-plan-imp]'))openPlanImp();
  else if(e.target.closest('[data-plan-view]'))openPlan(null);
  else if(e.target.closest('#plandel')){const old=PLAN;PLAN=null;savePlan();renderPlanBox();fillRes();toast('Piano tolto',()=>{PLAN=old;savePlan();renderPlanBox();fillRes()})}
  else{const b=e.target.closest('[data-plan-slot]');if(b){addMeal=b.dataset.planSlot;openPlan(b.dataset.planSlot)}}
});
/* scelta dei file */
let planFiles=[];
function openPlanImp(){planFiles=[];$('#plantxt').value='';$('#planst').textContent='';renderPFiles();openLayer($('#sh-planimp'))}
$('#planpick').addEventListener('click',()=>{const f=$('#planfile');f.value='';f.click()});
function renderPFiles(){$('#pfiles').innerHTML=planFiles.map((f,i)=>`<span><em>${f.mime==='application/pdf'?'PDF':'Foto'} · ${esc(f.name)}</em><button type="button" data-pf="${i}" aria-label="Togli ${esc(f.name)}">×</button></span>`).join('')}
$('#pfiles').addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(b){planFiles.splice(+b.dataset.pf,1);renderPFiles()}});
const readB64=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(file)});
/* le foto del telefono sono enormi: le riduco a 2000 px, abbastanza per leggere ogni riga */
function shrink(file){
  return new Promise((res,rej)=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{try{const s=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.85).split(',')[1])}catch(err){rej(err)}};
    im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u;
  });
}
$('#planfile').addEventListener('change',async e=>{
  const fs=[...e.target.files];if(!fs.length)return;$('#planst').textContent='Preparo i file…';
  for(const f of fs){
    try{
      const pdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);
      if(pdf){if(f.size>15e6){toast(`${f.name} è troppo grande (massimo 15 MB)`);continue}planFiles.push({name:f.name,mime:'application/pdf',data:await readB64(f)})}
      else{let d;try{d=await shrink(f)}catch(err){d=null}planFiles.push(d?{name:f.name||'foto',mime:'image/jpeg',data:d}:{name:f.name||'foto',mime:f.type||'image/jpeg',data:await readB64(f)})}
    }catch(err){toast(`Non riesco a leggere ${f.name}`)}
  }
  $('#planst').textContent='';renderPFiles();
});
const planPrompt=txt=>`Sei un dietista. Ti do la scheda alimentare preparata da un nutrizionista per una persona${txt?' (testo qui sotto)':' (nelle immagini o nel PDF allegati)'}. Trasformala in un piano strutturato e flessibile.
${txt?'SCHEDA:\n'+txt+'\n':''}
REGOLE
1. Rispetta la scheda: stessi alimenti, stesse quantità, stessi pasti. Non inventare pasti o alimenti che non ci sono e non cambiare le grammature.
2. Ogni pasto ha uno "slot" tra: colazione, pranzo, cena, spuntino (spuntini di metà mattina, merende e dopocena sono "spuntino"). "nome" è il nome del pasto come nella scheda.
3. Se la scheda cambia giorno per giorno, ogni giorno diventa un'opzione di quel pasto con il nome del giorno (es. "Lunedì"). Se propone menu alternativi (A/B, opzione 1/2), ogni menu è un'opzione. Se è un solo menu fisso, una sola opzione.
4. Quando la scheda dice "in alternativa", "oppure", "a scelta tra", il primo alimento è la voce e gli altri vanno in "alt" con le quantità della scheda e "ai":false.
5. Poi rendi il piano più vario: per ogni voce principale (non per condimenti, sale, spezie, acqua, caffè) aggiungi in "alt" da 3 a 5 alternative equivalenti dello stesso gruppo alimentare, con grammi ricalcolati per avere calorie e macronutrienti simili, con "ai":true. Esempi: pasta 80 g -> riso 80 g, pane 100 g; petto di pollo 150 g -> tacchino 150 g, merluzzo 200 g; yogurt greco 170 g -> fiocchi di latte 150 g. Scegli alimenti comuni in Italia e adatti a quel pasto. Al massimo 6 alternative per voce in tutto.
6. Ogni voce e ogni alternativa ha "g" (peso in grammi come indicato nella scheda: crudo se la scheda indica il crudo) e kcal, proteine (p), carboidrati (c), grassi (f) calcolati per quella quantità con le tabelle CREA o USDA. Se la scheda usa unità come "1 vasetto", "2 fette", "1 cucchiaio", metti la dicitura in "q" e stima i grammi in "g".
7. "kcal_dichiarate": le calorie giornaliere scritte nella scheda, se ci sono; altrimenti 0.
8. "note": le indicazioni generali della scheda (acqua, condimenti del giorno, cotture, cose da evitare), in frasi brevi. Massimo 8.
9. Nomi in italiano, brevi. Arrotonda kcal all'unità e i macronutrienti a 1 decimale.
Se nei file non c'è una scheda alimentare, rispondi {"errore":"non è una scheda alimentare"}.
Rispondi SOLO con JSON valido:
{"kcal_dichiarate":0,"note":[""],"pasti":[{"slot":"colazione","nome":"Colazione","opzioni":[{"nome":"Opzione unica","voci":[{"nome":"","q":"","g":0,"kcal":0,"p":0,"c":0,"f":0,"alt":[{"nome":"","q":"","g":0,"kcal":0,"p":0,"c":0,"f":0,"ai":true}]}]}]}]}`;
function cleanItem(x){return {n:String(x.nome||'').trim(),q:String(x.q||'').trim(),g:num(x.g),kcal:num(x.kcal),p:num(x.p),c:num(x.c),f:num(x.f)}}
function parsePlan(j){
  const meals=(Array.isArray(j.pasti)?j.pasti:[]).map(m=>({
    slot:SLOTS[norm(m.slot)]?norm(m.slot):'spuntino',name:String(m.nome||SLOTS[norm(m.slot)]||'Pasto').trim(),
    opts:(Array.isArray(m.opzioni)?m.opzioni:[]).map((o,oi)=>({name:String(o.nome||`Opzione ${oi+1}`).trim(),
      items:(Array.isArray(o.voci)?o.voci:[]).map(v=>({...cleanItem(v),alt:(Array.isArray(v.alt)?v.alt:[]).map(a=>({...cleanItem(a),ai:a.ai!==false})).filter(a=>a.n).slice(0,7)})).filter(v=>v.n)
    })).filter(o=>o.items.length)
  })).filter(m=>m.opts.length);
  return {at:today(),kd:num(j.kcal_dichiarate),notes:(Array.isArray(j.note)?j.note:[]).map(String).filter(Boolean).slice(0,8),meals};
}
$('#plango').addEventListener('click',()=>{
  const txt=$('#plantxt').value.trim();
  if(!planFiles.length&&!txt){$('#planst').textContent='Scegli le foto o il PDF della scheda, oppure incolla il testo.';return}
  if(!getKey()){$('#planst').textContent='Serve la chiave Gemini: inseriscila nelle impostazioni, sezione «Intelligenza artificiale».';return}
  const size=planFiles.reduce((s,f)=>s+f.data.length,0);
  if(size>19e6){$('#planst').textContent='I file sono troppo pesanti tutti insieme: togline qualcuno.';return}
  needAi(async()=>{
    const b=$('#plango');b.disabled=true;b.textContent='Sto leggendo la scheda…';$('#planst').textContent='Può volerci fino a un minuto.';
    const t0=Date.now();
    try{
      const parts=planFiles.map(f=>({inline_data:{mime_type:f.mime,data:f.data}}));
      const out=await askGemini(planPrompt(txt),{parts,max:32000,total:170000,per:120000,strong:true});
      const j=JSON.parse(out.slice(out.indexOf('{'),out.lastIndexOf('}')+1));
      if(j.errore&&!j.pasti){$('#planst').textContent='Nei file non trovo una scheda alimentare. Prova con una foto più nitida e dritta.';return}
      const np=parsePlan(j);
      if(!np.meals.length)throw new Error('vuoto');
      const old=PLAN;PLAN=np;P.useplan=true;savePlan();saveP();planFiles=[];
      closeLayers(1);renderPlanBox();fillRes();render();
      setTimeout(()=>openPlan(null),80);
      toast(`Piano letto in ${Math.round((Date.now()-t0)/1000)} s: ${np.meals.length} pasti, ${it(r0(planKcal()))} kcal`,()=>{PLAN=old;savePlan();renderPlanBox();fillRes();render()});
    }catch(e){
      $('#planst').textContent=e instanceof SyntaxError||e.message==='vuoto'?'Non sono riuscito a leggere bene la scheda. Riprova con foto più nitide, una pagina per foto.':aiErr(e,'Non sono riuscito a leggere la scheda. Riprova.');
    }finally{b.disabled=false;b.textContent='Leggi il piano con l\'AI'}
  });
});
/* vista del piano: tutto (dalle impostazioni) o un pasto (dalla Dieta), con le alternative da scegliere */
let planSel={},planOnly=null,planTab={},moreBusy=false;
function openPlan(slot){planOnly=slot;planSel={};planTab={};ccLoad();renderPlan();openLayer($('#sh-plan'));$('#sh-plan .sbox').scrollTop=0}
function pick(mi,oi,ii){const it0=PLAN.meals[mi].opts[oi].items[ii],k=planSel[`${mi}-${oi}-${ii}`];return k>=0&&it0.alt[k]?it0.alt[k]:it0}
/* giorno da mostrare: quello di oggi se le opzioni sono i giorni della settimana, altrimenti il primo */
const WDAYS=['domenica','lunedi','martedi','mercoledi','giovedi','venerdi','sabato'];
function tabOf(mi){
  if(planTab[mi]!=null)return planTab[mi];
  const m=PLAN.meals[mi],wd=WDAYS[pd(cur).getDay()],i=m.opts.findIndex(o=>norm(o.name).startsWith(wd));
  return planTab[mi]=i>=0?i:0;
}
const tabName=n=>{const w=WDAYS.find(d=>norm(n).startsWith(d));return w?n.slice(0,3):n.replace(/\s*\(.*?\)\s*/g,'').trim()||n};
const tabTag=n=>{const m=String(n).match(/\((.*?)\)/);return m?m[1]:''};
/* voci che non ha senso sostituire: condimenti, acqua, verdure a piacere, pasto libero */
const noAlt=x=>/sale|pepe|spezie|acqua|caff|t[eè]\b|tisan|aceto|verdur|libero/.test(norm(x.n))||/piacere/.test(norm(x.q))||num(x.kcal)<15;
function renderPlan(){
  if(!PLAN){closeLayers(1);return}
  const ms=PLAN.meals.map((m,i)=>[m,i]).filter(([m])=>!planOnly||m.slot===planOnly);
  $('#plan-t').textContent=planOnly?`${SLOTS[planOnly]} dal piano`:'Il tuo piano';
  let h='';
  if(!planOnly)h+=`<div class="qtot"><span><b>${it(r0(planKcal()))}</b> kcal al giorno</span><span>caricato il ${pd(PLAN.at).toLocaleDateString('it-IT',{day:'numeric',month:'long'})}</span></div>${PLAN.notes.length?`<details class="pnotesd"><summary>Indicazioni del nutrizionista (${PLAN.notes.length})</summary><ul class="pnotes">${PLAN.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></details>`:''}`;
  const canMore=ms.some(([m])=>m.opts.some(o=>o.items.some(x=>!noAlt(x))));
  h+=`<div class="pbar"><p class="plegend">Tocca un alimento qui sotto per cambiarlo. <b>≈</b> = proposta dall'AI con calorie simili.</p>${canMore?`<button type="button" class="pmore" id="pmore"${moreBusy?' disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true">${RIC.ai}</svg>${moreBusy?'Sto cercando…':'Più alternative'}</button>`:''}</div>`;
  h+=ms.map(([m,mi])=>{
    const oi=Math.min(tabOf(mi),m.opts.length-1),o=m.opts[oi];
    const kcO=(op,i)=>itSum(op.items.map((x,ii)=>pick(mi,i,ii)),'kcal');
    const its=o.items.map((x,ii)=>pick(mi,oi,ii)),kc=itSum(its,'kcal');
    const miss=ccOn()?missingOf(its.map(s=>({name:s.n,g:s.g,q:s.q}))):null;
    const tabs=m.opts.length>1?`<div class="ptabs" role="tablist" aria-label="${esc(m.name)}">${m.opts.map((op,i)=>`<button type="button" role="tab" data-tab="${mi}:${i}" aria-selected="${i===oi}"><b>${esc(tabName(op.name))}</b><span>${tabTag(op.name)?esc(tabTag(op.name)):it(r0(kcO(op,i)))+' kcal'}</span></button>`).join('')}</div>`:'';
    return `<section class="pmealbox">${!planOnly||ms.length>1?`<h4 class="pmeal">${esc(m.name)}</h4>`:''}${tabs}
    <div class="popt">
      <div class="ph"><b>${esc(m.opts.length>1?o.name:m.name)}</b><span>${it(r0(kc))} kcal</span></div>
      ${miss?`<p class="pstock ${miss.length?'n':'y'}">${miss.length?`In casa ${its.length-miss.length} di ${its.length} · manca ${esc(miss.map(z=>z.m?z.m.n:z.x.name).join(', '))}`:'Hai tutto in casa'}</p>`:''}
      ${o.items.map((x,ii)=>{const s=pick(mi,oi,ii),k=planSel[`${mi}-${oi}-${ii}`]??-1,hv=miss?miss.some(z=>z.x.name===s.n):null;
        return `<div class="pit">
          <div class="pit-h">${hv==null?'':`<i class="pdot ${hv?'n':'y'}" title="${hv?'manca':'in casa'}"></i>`}<span class="pit-n"><b>${esc(s.n)}</b><small>${gTxt(s)} · ${it(r0(s.kcal))} kcal${k>=0?` · <em>${s.ai?'≈ proposta AI':'alternativa del nutrizionista'}</em>`:''}</small></span></div>
          ${x.alt.length?`<div class="palts" role="group" aria-label="Alternative a ${esc(x.n)}">${[x,...x.alt].map((a,ai)=>`<button type="button" class="${a.ai&&ai?'ai':''}" data-alt="${mi}:${oi}:${ii}:${ai-1}" aria-pressed="${ai-1===k}">${a.ai&&ai?'<i>≈</i>':''}${esc(a.n)} <small>${a.q?esc(a.q):it(num(a.g))+' g'}</small></button>`).join('')}</div>`:''}
        </div>`}).join('')}
      <div class="pfoot">
        <button type="button" class="btn-main" data-plan-log="${mi}-${oi}">Segna nel diario · ${it(r0(kc))} kcal</button>
        ${miss&&miss.length?`<button type="button" class="btn-ghost pshop" data-plan-shop="${mi}-${oi}">Aggiungi ${miss.length===1?'1 ingrediente':miss.length+' ingredienti'} alla spesa</button>`:''}
      </div>
    </div></section>`}).join('');
  $('#planview').innerHTML=h;
  const t=$('#planview .ptabs [aria-selected=true]');if(t)t.scrollIntoView({block:'nearest',inline:'center'});
}
/* chiede all'AI altre alternative equivalenti per le voci del piano */
async function moreAlts(){
  if(moreBusy)return;
  if(!getKey()){toast('Serve la chiave Gemini: inseriscila nelle impostazioni');return}
  const uniq=[];
  PLAN.meals.forEach(m=>m.opts.forEach(o=>o.items.forEach(x=>{if(!noAlt(x)&&!uniq.some(u=>norm(u.n)===norm(x.n)))uniq.push(x)})));
  if(!uniq.length){toast('Non ci sono alimenti da sostituire');return}
  needAi(async()=>{
    moreBusy=true;renderPlan();
    try{
      const list=uniq.map((x,i)=>`${i}. ${x.n} ${x.q||num(x.g)+' g'} = ${r0(x.kcal)} kcal, P ${x.p} C ${x.c} G ${x.f}. Già presenti: ${x.alt.map(a=>a.n).join(', ')||'nessuna'}`).join('\n');
      const p=`Sei un dietista. Per ogni alimento di questo piano alimentare proponi 4 alternative NUOVE ed equivalenti: stesso gruppo alimentare e stesso ruolo nel pasto, grammi ricalcolati per avere calorie e macronutrienti simili (entro il 10%). Alimenti comuni in Italia, facili da trovare. Non ripetere quelle già presenti né l'alimento stesso.
ALIMENTI:
${list}
Per ogni alternativa: "g" in grammi, kcal, proteine p, carboidrati c, grassi f per quella quantità (tabelle CREA o USDA). Se ha senso un'unità (1 vasetto, 2 fette) mettila in "q". Nomi brevi in italiano.
Rispondi SOLO con JSON valido: {"voci":[{"i":0,"alt":[{"nome":"","q":"","g":0,"kcal":0,"p":0,"c":0,"f":0}]}]}`;
      const out=await askGemini(p,{max:16000,total:120000,per:70000,strong:true});
      const j=JSON.parse(out.slice(out.indexOf('{'),out.lastIndexOf('}')+1));
      let added=0;
      (j.voci||[]).forEach(v=>{const u=uniq[num(v.i)];if(!u||!Array.isArray(v.alt))return;
        const nu=v.alt.map(a=>({...cleanItem(a),ai:true})).filter(a=>a.n&&a.g>0&&norm(a.n)!==norm(u.n));
        PLAN.meals.forEach(m=>m.opts.forEach(o=>o.items.forEach(x=>{if(norm(x.n)!==norm(u.n))return;
          nu.forEach(a=>{if(x.alt.length<7&&!x.alt.some(b=>norm(b.n)===norm(a.n))){x.alt.push({...a});added++}})})));
      });
      if(!added)throw new Error('vuoto');
      savePlan();toast(`Aggiunte ${added} alternative proposte dall'AI`);
    }catch(e){toast(e instanceof SyntaxError||e.message==='vuoto'?'L\'AI non ha trovato nuove alternative. Riprova.':aiErr(e,'Non sono riuscito a cercare altre alternative.'))}
    finally{moreBusy=false;if(layers.includes($('#sh-plan')))renderPlan()}
  });
}
$('#planview').addEventListener('click',e=>{
  if(e.target.closest('#pmore')){moreAlts();return}
  const tb=e.target.closest('[data-tab]');
  if(tb){const [mi,oi]=tb.dataset.tab.split(':').map(Number);planTab[mi]=oi;const y=$('#sh-plan .sbox').scrollTop;renderPlan();$('#sh-plan .sbox').scrollTop=y;return}
  const a=e.target.closest('[data-alt]');
  if(a){const [mi,oi,ii,k]=a.dataset.alt.split(':').map(Number);planSel[`${mi}-${oi}-${ii}`]=k;const y=$('#sh-plan .sbox').scrollTop;renderPlan();$('#sh-plan .sbox').scrollTop=y;return}
  const sb=e.target.closest('[data-plan-shop]');
  if(sb){const [mi,oi]=sb.dataset.planShop.split('-').map(Number),o=PLAN.meals[mi].opts[oi];
    const ms=missingOf(o.items.map((x,ii)=>{const s=pick(mi,oi,ii);return {name:s.n,g:s.g,q:s.q}}));
    if(sendOps(shopOps(ms))){burst(sb,['#F0A21A','#FFD900','#E3170A']);toast(`Nella spesa di Cosa cucino: ${ms.map(z=>(z.m?z.m.n:z.x.name)).join(', ')}`);renderPlan()}else toast('Non riesco a raggiungere Cosa cucino');return}
  const l=e.target.closest('[data-plan-log]');
  if(l){
    const [mi,oi]=l.dataset.planLog.split('-').map(Number),m=PLAN.meals[mi],o=m.opts[oi];
    const meal=planOnly||m.slot,d=day(cur),added=o.items.map((x,ii)=>{const s=pick(mi,oi,ii);return addFood(meal,{name:s.n,g:s.g,kcal:s.kcal,p:s.p,c:s.c,f:s.f,src:'plan'})});
    const kc=added.reduce((s,x)=>s+num(x.kcal),0);
    const cc=ccAfterAdd(o.items.map((x,ii)=>{const s=pick(mi,oi,ii);return {name:s.n,g:s.g,q:s.q}}),LK.use);
    closeLayers(1);render();setTimeout(()=>burst($('#dsum .ring'),BRAND),120);
    toast(`${m.opts.length>1?o.name:m.name}: ${it(r0(kc))} kcal nel diario${cc}`,()=>{d.f=d.f.filter(x=>!added.includes(x));saveLog();render()});
  }
});

/* ---------- collegamento con Cosa cucino ---------- */
/* stesso modo di riconoscere gli ingredienti che usa Cosa cucino */
const STOPW=['di','del','della','dei','delle','al','alla','allo','ai','con','e','in','da','il','la','lo','le','gli','i','un','una','fresco','fresca','freschi','fresche','grande','grandi','piccolo','piccola','intero','intera','00','bio','tipo','crudo','cruda','crudi','crude','cotto','cotta','cotti','cotte','secco','secca'];
const stemW=w=>w.length>3?w.replace(/(he|hi)$/,'h').replace(/[aeiou]$/,''):w;
const SYNW={spaghett:'past',penn:'past',fusill:'past',rigaton:'past',linguin:'past',farfall:'past',maccheron:'past',tagliatell:'past',bucatin:'past',paccher:'past',orecchiett:'past',gran:'parmigian',macinat:'carne macinat'};
const stemsOf=s=>norm(s).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w&&!STOPW.includes(w)).map(stemW).map(w=>SYNW[w]||w);
const DIMW=['in','ett','ell'];
const wm=(w,x)=>w===x||(x.startsWith(w)&&DIMW.includes(x.slice(w.length)))||(w.startsWith(x)&&DIMW.includes(w.slice(x.length)));
const CHANGEW=['cocc','soi','mandorl','aven','ris','froll','sfogli','bris','vegetal','polver','concentrat','arachid','condensat','cioccolat','dad','lievit'];
function sameIng(a,b){const A=stemsOf(a),B=stemsOf(b);if(!A.length||!B.length)return false;const [s,l]=A.length<=B.length?[A,B]:[B,A];
  if(!s.every(w=>l.some(x=>wm(w,x))))return false;
  const extra=l.filter(x=>!s.some(w=>wm(w,x)));return !extra.some(x=>CHANGEW.some(c=>x.startsWith(c)))}
let LK=store.get('if-link',null);if(!LK||typeof LK!=='object')LK={use:true};
const saveLK=()=>store.set('if-link',LK);
let CCD=null;
/* legge magazzino e spesa da Cosa cucino (solo nell'app installata) */
function ccLoad(){
  if(!AND||!AND.ccGet){CCD={ok:false,why:'preview',mag:[],spesa:[]};return CCD}
  try{CCD=JSON.parse(AND.ccGet())}catch(e){CCD={ok:false,why:'error'}}
  if(!Array.isArray(CCD.mag))CCD.mag=[];if(!Array.isArray(CCD.spesa))CCD.spesa=[];
  return CCD;
}
const ccOn=()=>!!(CCD&&CCD.ok);
const pantryOf=name=>ccOn()?(CCD.mag.find(x=>norm(x.n)===norm(name))||CCD.mag.find(x=>sameIng(x.n,name))):null;
const qfmt=(q,u)=>`${it(num(q),num(q)%1?1:0)} ${u}`;
/* quantità di un alimento nell'unità del magazzino: g e ml si equivalgono, i pezzi dal peso di un pezzo */
function inUnit(g,u,pieceG,count){
  if(u==='g'||u==='ml')return g;if(u==='kg'||u==='l')return g/1000;
  if(u==='pz'){if(count>0)return count;if(pieceG>0)return Math.round(g/pieceG*10)/10;return null}
  return null;
}
const pieceOf=name=>{const f=window.IF_FOODS.find(x=>x[0]===name);return f&&/^1\s/.test(f[6])?f[5]:0};
const countOf=q=>{const m=String(q||'').match(/^\s*(\d+(?:[.,]\d+)?)\s/);return m?num(m[1]):0};
/* che cosa togliere dal magazzino per una lista di alimenti {name,g,q,pieceG} */
function useOps(items){
  const ops=[],names=[];
  items.forEach(x=>{const m=pantryOf(x.name);if(!m)return;const q=inUnit(num(x.g),m.u,x.pieceG,countOf(x.q));if(q==null||!(q>0))return;
    ops.push({t:'use',id:m.id,n:m.n,q:Math.min(num(m.q),Math.round(q*100)/100),u:m.u});if(!names.includes(m.n))names.push(m.n)});
  return {ops,names};
}
/* che cosa manca per cucinare: non c'è, oppure non basta */
function missingOf(items){
  return items.map(x=>{const m=pantryOf(x.name);
    if(!m)return {x,need:x.g,have:0,m:null};
    const q=inUnit(num(x.g),m.u,x.pieceG,countOf(x.q));if(q==null)return null;
    return num(m.q)+1e-9<q?{x,need:q-num(m.q),m}:null}).filter(Boolean);
}
function sendOps(ops){
  if(!ops.length||!AND||!AND.ccOps)return false;
  let ok=false;try{ok=AND.ccOps(JSON.stringify(ops))}catch(e){ok=false}
  if(ok)ccLoad();
  return ok;
}
function shopOps(miss){
  return miss.map(({x,need,m})=>{const u=m?m.u:(countOf(x.q)>0&&!x.g?'pz':'g');const q=m?Math.round(need*100)/100:(countOf(x.q)>0&&!x.g?countOf(x.q):Math.round(num(x.g)));
    return {t:'shop',n:(m?m.n:x.name).toLowerCase().replace(/\s*\(.*?\)\s*/g,' ').trim(),q,u}});
}
/* riga sotto la scelta del pasto: scala dal magazzino o aggiungi alla spesa */
function ccQtyRow(){
  const el=$('#qty-cc');if(!el)return;
  if(!ccOn()||!selF){el.innerHTML='';el.hidden=true;return}
  el.hidden=false;const m=pantryOf(selF[0]);
  el.innerHTML=m?`<label class="ccchk"><input type="checkbox" id="qty-use"${LK.use?' checked':''}><span><b>Togli dal magazzino di Cosa cucino</b><small>Hai ${esc(m.n)}: ${esc(qfmt(m.q,m.u))}</small></span></label>`
    :`<div class="ccmiss"><span>Non è nel magazzino di Cosa cucino</span><button type="button" class="btn-ghost sm" id="qty-shop">Aggiungi alla spesa</button></div>`;
}
document.addEventListener('change',e=>{if(e.target.id==='qty-use'||e.target.id==='ai-use'){LK.use=e.target.checked;saveLK()}});
document.addEventListener('click',e=>{
  if(e.target.closest('#qty-shop')){const g=num($('#qty-g').value)||selF[5];
    if(sendOps(shopOps([{x:{name:selF[0],g,q:''},need:g,m:null}]))){toast(`${selF[0]} aggiunto alla spesa di Cosa cucino`);e.target.closest('#qty-shop').textContent='Nella lista ✓';e.target.closest('#qty-shop').disabled=true}
    else toast('Non riesco a raggiungere Cosa cucino');}
});
function ccAfterAdd(items,checked){
  if(!ccOn()||!checked)return '';
  const {ops,names}=useOps(items);if(!ops.length)return '';
  return sendOps(ops)?` · tolto dal magazzino: ${names.join(', ')}`:'';
}
/* impostazioni: cartella Cosa cucino */
function renderCC(){
  const el=$('#ccgroup');if(!el)return;ccLoad();
  const st=ccOn()?'ok':CCD.why;
  const head=st==='ok'?`<b>Collegata</b><span>${CCD.synced?`${CCD.mag.length} prodotti nel magazzino · ${CCD.spesa.filter(x=>!x.ok).length} nella lista della spesa`:'Apri Cosa cucino una volta per mandare il magazzino a InForma'}</span>`
    :st==='preview'?'<b>Disponibile nell\'app installata</b><span>Nell\'anteprima le due app non possono parlarsi</span>'
    :st==='missing'?'<b>Cosa cucino non è installata</b><span>Installa Cosa cucino sullo stesso telefono per collegarle</span>'
    :st==='denied'?'<b>Collegamento non autorizzato</b><span>Aggiorna entrambe le app all\'ultima versione</span>'
    :'<b>Non riesco a collegarmi</b><span>Apri Cosa cucino e poi torna qui</span>';
  el.innerHTML=`<div class="st-row"><span class="st-ic" style="--c:${st==='ok'?'#F0A21A':'#8a8580'}" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.4"/><circle cx="16" cy="8" r="3.4"/><circle cx="8" cy="16" r="3.4"/><circle cx="16" cy="16" r="3.4"/></svg></span><span class="st-txt">${head}</span>${st==='ok'?'<span class="ccdot" aria-hidden="true"></span>':''}</div>
    <div class="st-row"><span class="st-ic" style="--c:var(--green);--g:#06210f" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h16v1.5a8 8 0 0 1-16 0Z"/><circle cx="9" cy="9" r="2.6"/><circle cx="14.5" cy="7.6" r="3.1"/></svg></span><span class="st-txt"><b id="lbl-lkuse">Scala dal magazzino quando segni un pasto</b><span>Quello che mangi viene tolto dal magazzino di Cosa cucino. Puoi deciderlo ogni volta.</span></span><label class="sw"><input type="checkbox" id="lkuse" aria-labelledby="lbl-lkuse"${LK.use?' checked':''}><span></span></label></div>
    ${st==='ok'?row('go','#F0A21A','#2a1a00','Apri Cosa cucino','Magazzino, lista della spesa e ricette','id="opencc"'):''}
    <p class="fold-hint">Dal piano del nutrizionista vedi cosa hai in casa e, se manca qualcosa per un pasto, lo mandi con un tocco alla lista della spesa di Cosa cucino.</p>`;
}
document.addEventListener('change',e=>{if(e.target.id==='lkuse'){LK.use=e.target.checked;saveLK()}});
document.addEventListener('click',e=>{if(e.target.closest('#opencc')){try{AND.openCC()}catch(err){}}});

/* ---------- contapassi del telefono ---------- */
let SA=store.get('if-stepsauto',false)===true;
const stepsPerm=()=>{try{return AND&&AND.stepsPerm?AND.stepsPerm():'preview'}catch(e){return 'preview'}};
let stepsInfo=null;
/* il telefono manda i passi di oggi e dei giorni passati: li metto nel diario, tranne dove li hai scritti a mano */
window.ifSteps=raw=>{
  let o;try{o=typeof raw==='string'?JSON.parse(raw):raw}catch(e){return}
  if(!o||!SA)return;stepsInfo=o;let ch=false;
  const put=(d,n)=>{n=Math.round(num(n));if(!(n>0))return;const dd=day(d);if(dd.stepsRaw!==n){dd.stepsRaw=n;ch=true}if(dd.stepsSrc==='man')return;
    /* dopo \u00abAzzera il giorno\u00bb conto solo i passi fatti da allora */
    const v=Math.max(0,n-num(dd.stepsOff));if(v>0){if(dd.steps!==v||dd.stepsSrc!=='auto'){dd.steps=v;dd.stepsSrc='auto';ch=true}}else if(dd.steps&&dd.stepsSrc==='auto'){delete dd.steps;delete dd.stepsSrc;ch=true}};
  Object.entries(o.hist||{}).forEach(([d,n])=>put(d,n));
  if(o.date)put(o.date,o.today);
  if(ch){saveLog();render()}else if(view==='allenamenti')renderAllen();
};
window.ifStepsPerm=st=>{
  if(st==='ok'){SA=true;store.set('if-stepsauto',true);toast('Contapassi attivo: da ora i passi si contano da soli');syncStatus()}
  else if(st==='no'){SA=false;store.set('if-stepsauto',false);toast('Serve il permesso «Attività fisica»: puoi darlo dalle impostazioni del telefono')}
  render();
};
function stepsAutoRow(){
  const st=stepsPerm();
  if(st==='nosensor')return `<p class="hint full">Questo telefono non ha un contapassi: scrivi i passi qui sopra.</p>`;
  const on=SA&&st==='ok',man=day(cur).stepsSrc==='man'&&on;
  const sub=st==='preview'?'Nell\'app installata conta i passi da solo'
    :st==='no'&&SA?'Serve il permesso «Attività fisica»'
    :on?(stepsInfo&&!stepsInfo.started?'Comincio a contare da adesso':man?'Oggi hai scritto i passi a mano':'Conta da solo i passi che fai con il telefono in tasca')
    :'Conta da solo i passi che fai con il telefono in tasca';
  return `<div class="autorow full"><span class="st-txt"><b id="lbl-sa">Contapassi del telefono</b><span>${sub}</span></span>${man?'<button type="button" class="lnk" id="sareset">Usa il contapassi</button>':''}${st==='no'&&SA?'<button type="button" class="lnk" id="saperm">Apri le impostazioni</button>':''}<label class="sw"><input type="checkbox" id="sauto" aria-labelledby="lbl-sa"${on?' checked':''}${st==='preview'?' disabled':''}><span></span></label></div>`;
}
document.addEventListener('change',e=>{
  if(e.target.id!=='sauto')return;const on=e.target.checked;
  if(!AND||!AND.setAutoSteps){e.target.checked=false;return}
  if(!on){SA=false;store.set('if-stepsauto',false);try{AND.setAutoSteps(false)}catch(err){}syncStatus();renderAllen();return}
  SA=true;store.set('if-stepsauto',true);e.target.checked=false;try{AND.setAutoSteps(true)}catch(err){}
});
document.addEventListener('click',e=>{
  if(e.target.closest('#sareset')){const dd=day(cur);delete dd.stepsSrc;saveLog();try{window.ifSteps(AND.steps())}catch(err){}render()}
  if(e.target.closest('#saperm')){try{AND.openAppSettings()}catch(err){}}
});
function refreshAuto(){if(SA&&AND&&AND.steps){try{window.ifSteps(AND.steps())}catch(e){}}}

/* ---------- avvio ---------- */
$('#ver').textContent='InForma · versione '+APPV;
window.ccResume=()=>{if(cur>today())cur=today();refreshAuto();render();syncStatus();if(layers.includes($('#settings'))){renderNotif();renderCC();foldSums()}};
route();
if(!ready())setTimeout(()=>{if(!ready()&&!layers.length)openSettings()},1500);
setTimeout(()=>{const s=$('#splash');if(s)s.remove()},2050);
if(reduced()){const s=$('#splash');if(s)s.remove()}
refreshAuto();syncStatus();
