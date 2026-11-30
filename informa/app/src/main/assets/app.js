{
const APPV='1.2';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
const r0=n=>Math.round(n);
const it=(n,d=0)=>Number(n).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const ds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const diffD=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const today=()=>ds(new Date());
const KCAL_KG=7700;

/* ---------- dati ---------- */
let P=store.get('if-prof',null);if(!P||typeof P!=='object')P={};
P={sex:'',eta:'',alt:'',peso:'',bf:'',bmr:'',pal:'',goal:'perdere',target:'',rate:0.5,eat:true,useplan:true,...P};
let LOG=store.get('if-log',{});if(!LOG||typeof LOG!=='object')LOG={};
let W=store.get('if-w',{});if(!W||typeof W!=='object')W={};
let CF=store.get('if-cf',[]);if(!Array.isArray(CF))CF=[];
let REC=store.get('if-rec',[]);if(!Array.isArray(REC))REC=[];
let PLAN=store.get('if-plan',null);if(!PLAN||!Array.isArray(PLAN.meals)||!PLAN.meals.length)PLAN=null;
let MEAS;
const saveP=()=>{store.set('if-prof',P);MEAS=undefined};
const saveLog=()=>{store.set('if-log',LOG);MEAS=undefined};
const saveW=()=>{store.set('if-w',W);MEAS=undefined};
const savePlan=()=>{store.set('if-plan',PLAN);MEAS=undefined};
/* piano del nutrizionista: calorie e macro di un giorno = somma dei pasti, ogni pasto alla media delle sue opzioni */
const itSum=(its,k)=>its.reduce((s,x)=>s+num(x[k]),0);
function planDay(){
  const o={kcal:0,p:0,c:0,f:0};if(!PLAN)return o;
  PLAN.meals.forEach(m=>{const n=m.opts.length||1;['kcal','p','c','f'].forEach(k=>{o[k]+=m.opts.reduce((s,op)=>s+itSum(op.items,k),0)/n})});
  return o;
}
const planKcal=()=>PLAN?(num(PLAN.kd)>0?num(PLAN.kd):planDay().kcal):0;
const planOn=()=>!!(PLAN&&P.useplan!==false&&planKcal()>0);
/* consumo misurato, ricalcolato solo quando cambiano i dati */
const meas=()=>MEAS===undefined?(MEAS=measured()):MEAS;
const day=d=>{if(!LOG[d])LOG[d]={f:[],a:[]};LOG[d].f=LOG[d].f||[];LOG[d].a=LOG[d].a||[];return LOG[d]};
const peek=d=>LOG[d]||{f:[],a:[]};
let cur=today();

/* ---------- calcoli ---------- */
const ready=()=>!!(P.sex&&num(P.eta)>=14&&num(P.alt)>=120&&num(P.peso)>=30&&num(P.pal));
const minor=()=>num(P.eta)>0&&num(P.eta)<18;
const hM=()=>num(P.alt)/100;
const bmi=w=>w/(hM()*hM());
/* peso alla data: l'ultima pesata fino a quel giorno, altrimenti il peso della scheda */
function weightAt(d){
  const ks=Object.keys(W).filter(k=>k<=d).sort();
  return ks.length?W[ks[ks.length-1]]:num(P.peso);
}
const mifflin=w=>10*w+6.25*num(P.alt)-5*num(P.eta)+(P.sex==='m'?5:-161);
function bmrInfo(w){
  w=w||num(P.peso);
  if(num(P.bmr)>0)return {v:num(P.bmr)+7*(w-num(P.peso)),f:'misurato da te',k:7};
  if(num(P.bf)>0){const lbm=w*(1-num(P.bf)/100);return {v:370+21.6*lbm,f:'formula di Katch-McArdle',k:5.4}}
  return {v:mifflin(w),f:'formula di Mifflin-St Jeor',k:10};
}
const bmr=w=>bmrInfo(w).v;
const goal=()=>minor()?'mantenere':(P.goal||'mantenere');
const minTarget=()=>Math.ceil(18.5*hM()*hM()*10)/10;
/* piano: budget giornaliero (senza allenamenti) con i limiti di sicurezza */
function plan(w,d,base){
  w=w||weightAt(today());
  const m=meas(),b=bmr(w),g=goal();
  const tdee=(base!=null?base:d?baseExp(d,w):b*num(P.pal))*(m?m.factor:1);
  if(planOn()){
    const pk=planKcal(),dr=(pk-tdee)*7/KCAL_KG,nt=[['ok',`Il budget è quello del piano del tuo nutrizionista: ${it(r0(pk))} kcal al giorno. Con il tuo consumo stimato vuol dire circa ${dr>0?'+':''}${it(dr,2)} kg a settimana.`]];
    if(minor())nt.push(['warn','Hai meno di 18 anni: segui il piano con il tuo nutrizionista o il tuo medico.']);
    return {bmr:b,tdee,budget:pk,rate:Math.abs(dr),notes:nt,goal:g,measured:!!m,fromPlan:true};
  }
  let rate=g==='mantenere'?0:num(P.rate)||0.5;
  const notes=[];
  if(minor())notes.push(['warn','Hai meno di 18 anni: l\'app non calcola diete dimagranti. Il budget è quello per mantenere il peso. Per cambiare peso parlane con il medico.']);
  if(g==='perdere'&&rate>w*0.01){notes.push(['warn',`Un ritmo di ${it(rate,2)} kg a settimana è più dell'1% del tuo peso: rischi di perdere muscolo. Meglio ${it(Math.floor(w*0.01*4)/4||0.25,2)} kg o meno.`])}
  let delta=rate*KCAL_KG/7*(g==='perdere'?-1:g==='aumentare'?1:0);
  let budget=tdee+delta;
  const floor=Math.max(b,P.sex==='m'?1500:1200);
  if(g==='perdere'&&budget<floor){budget=floor;notes.push(['warn',`Per sicurezza il budget non scende sotto ${it(r0(floor))} kcal (il tuo metabolismo basale o il minimo raccomandato): il ritmo reale sarà più lento.`])}
  const tw=num(P.target);
  if(g==='perdere'&&tw){
    if(tw<minTarget())notes.push(['warn',`Il peso obiettivo è sotto la soglia di normopeso per la tua altezza (${it(minTarget(),1)} kg, IMC 18,5): per i calcoli uso ${it(minTarget(),1)} kg.`]);
    if(tw>=w)notes.push(['warn','Il peso obiettivo è uguale o più alto del peso attuale: per dimagrire indica un valore più basso.']);
  }
  if(g==='aumentare'&&tw&&tw<=w)notes.push(['warn','Il peso obiettivo è più basso del peso attuale: per aumentare indica un valore più alto.']);
  return {bmr:b,tdee,budget,rate,notes,goal:g,measured:!!m};
}
const targetW=()=>{const g=goal();let t=num(P.target);if(!t)return 0;if(g==='perdere')t=Math.max(t,minTarget());return t};
/* calorie di un allenamento: solo quelle in più rispetto al riposo */
function actKcal(a,w){
  if(num(a.watch)>0)return num(a.watch);
  return Math.max(0,(num(a.met)-1)*w*num(a.min)/60);
}
const exKcal=d=>peek(d).a.reduce((s,a)=>s+actKcal(a,weightAt(d)),0);
/* passi della giornata: lunghezza del passo dall'altezza (0,415 × altezza negli uomini, 0,413 nelle donne);
   camminare costa circa 0,5 kcal per kg per km oltre al riposo (ACSM). I primi 3.000 passi sono già nella vita sedentaria. */
const STEP_BASE=3000,PAL_SED=1.2;
const steps=d=>num(peek(d).steps);
const hasSteps=d=>steps(d)>0;
const stride=()=>num(P.alt)*(P.sex==='m'?0.415:0.413)/100;
const stepsKm=n=>n*stride()/1000;
const stepKcalN=(n,w)=>0.5*w*stepsKm(Math.max(0,n-STEP_BASE));
const stepKcal=d=>hasSteps(d)?stepKcalN(steps(d),weightAt(d)):0;
/* consumo di base del giorno (senza allenamenti): con i passi uso la vita sedentaria + i passi, altrimenti il livello di attività scelto */
const baseExp=(d,w)=>hasSteps(d)?bmr(w)*PAL_SED+stepKcalN(steps(d),w):bmr(w)*num(P.pal);
const eaten=d=>peek(d).f.reduce((s,x)=>s+num(x.kcal),0);
const macro=(d,k)=>peek(d).f.reduce((s,x)=>s+num(x[k]),0);
const hasFood=d=>peek(d).f.length>0;
function dayBudget(d){const p=plan(weightAt(d),d);return p.budget+(P.eat?exKcal(d):0)}
function macroTargets(budget,w){
  if(planOn()){const pd0=planDay();if(pd0.kcal>=planKcal()*0.7)return {p:r0(pd0.p),c:r0(pd0.c),f:r0(pd0.f)}}
  const h=hM(),ref=bmi(w)>30?25*h*h:w;
  const prot=r0(ref*(goal()==='perdere'?1.8:1.6));
  const fat=r0(Math.max(0.28*budget/9,0.6*ref));
  const carb=Math.max(0,r0((budget-prot*4-fat*9)/4));
  return {p:prot,c:carb,f:fat};
}

/* tendenza del peso: media mobile esponenziale che pesa di più le pesate recenti */
function trendSeries(){
  const ks=Object.keys(W).sort();if(!ks.length)return [];
  let t=W[ks[0]],prev=ks[0];const out=[[ks[0],t]];
  for(const k of ks.slice(1)){const g=diffD(prev,k),a=1-Math.pow(0.75,g);t=t+a*(W[k]-t);out.push([k,t]);prev=k}
  return out;
}
function trendAt(d){const s=trendSeries().filter(x=>x[0]<=d);return s.length?s[s.length-1][1]:weightAt(d)}
/* retta di regressione sulle pesate di un periodo: pendenza in kg al giorno, senza il ritardo delle medie mobili */
function regress(from,to){
  const pts=Object.keys(W).filter(k=>k>=from&&k<=to).map(k=>[diffD(from,k),W[k]]);
  if(pts.length<3)return null;
  const n=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/n,my=pts.reduce((s,p)=>s+p[1],0)/n;
  const sxx=pts.reduce((s,p)=>s+(p[0]-mx)**2,0);if(sxx<1)return null;
  const b=pts.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/sxx;
  return {slope:b,at:d=>my+b*(diffD(from,d)-mx),n};
}
/* peso attuale: con almeno 3 pesate nelle ultime 4 settimane uso la retta, altrimenti l'ultima pesata */
function nowWeight(){
  const t=today(),r=regress(addD(t,-27),t);
  return r?r.at(t):weightAt(t);
}

/* abitudini recenti: media delle calorie nei giorni registrati e degli allenamenti */
function habits(n=14){
  const t=today();let fi=0,fd=0,ex=0,sn=0,sd=0;
  for(let i=1;i<=n;i++){const d=addD(t,-i);if(hasFood(d)){fi+=eaten(d);fd++}ex+=exKcal(d);if(hasSteps(d)){sn+=steps(d);sd++}}
  /* con almeno 3 giorni di passi segnati, la giornata tipo usa i tuoi passi medi */
  return {intake:fd?fi/fd:0,days:fd,ex:ex/n,steps:sd?sn/sd:0,useSteps:sd>=3};
}
/* consumo di base di una giornata tipo al peso w */
const typBase=(h,w)=>h.useSteps?bmr(w)*PAL_SED+stepKcalN(h.steps,w):bmr(w)*num(P.pal);
/* consumo reale misurato dai dati: confronta calorie mangiate e andamento del peso (almeno 3 settimane) */
function measured(){
  const ks=Object.keys(W).sort();if(ks.length<3)return null;
  const t=today(),start=addD(t,-27);
  const inWin=ks.filter(k=>k>=start);if(inWin.length<3||diffD(inWin[0],inWin[inWin.length-1])<14)return null;
  let fi=0,fd=0,model=0;
  for(let d=inWin[0];d<=inWin[inWin.length-1];d=addD(d,1)){if(hasFood(d)){fi+=eaten(d);fd++;model+=baseExp(d,weightAt(d))+exKcal(d)}}
  const span=diffD(inWin[0],inWin[inWin.length-1])+1;
  if(fd<Math.max(10,span*0.7))return null;
  const rg=regress(inWin[0],inWin[inWin.length-1]);if(!rg)return null;
  const dw=rg.slope*(span-1);
  const intake=fi/fd,real=intake-dw*KCAL_KG/span,mod=model/fd;
  return {real,model:mod,factor:Math.min(1.25,Math.max(0.75,real/mod)),days:span};
}
/* simulazione giorno per giorno: il metabolismo scende man mano che il peso cala */
function simulate(w0,intakeFn,f,h,maxDays=730){
  const tw=targetW(),g=goal(),pts=[[0,w0]];let w=w0,eta=null;
  for(let i=1;i<=maxDays;i++){
    const exp=(typBase(h,w)+h.ex)*f;
    w+=(intakeFn(w)-exp)/KCAL_KG;
    if(i%3===0||i===maxDays)pts.push([i,w]);
    if(tw&&eta==null&&((g==='perdere'&&w<=tw)||(g==='aumentare'&&w>=tw))){eta=i;pts.push([i,w]);break}
    if(w<25||w>350)break;
  }
  return {pts,eta};
}
function projections(){
  const w0=nowWeight();
  const h=habits(),m=meas(),f=m?m.factor:1;
  const pl=plan(w0,null,typBase(h,w0));
  const planSim=simulate(w0,w=>plan(w,null,typBase(h,w)).budget+(P.eat?h.ex:0),f,h);
  const realSim=h.days>=3?simulate(w0,()=>h.intake,f,h):null;
  return {w0,h,m,f,planSim,realSim,pl};
}

/* ---------- navigazione e livelli (fogli, impostazioni) ---------- */
const VIEWS=['dieta','allenamenti','grafici'];
const SUBS={dieta:'Segna quello che mangi.',allenamenti:'Ogni movimento conta.',grafici:'Dove stai andando.'};
let view='dieta';
function route(){
  const h=location.hash.slice(1);view=VIEWS.includes(h)?h:'dieta';
  VIEWS.forEach(v=>{$('#v-'+v).hidden=v!==view;const a=$(`.tabs a[data-t="${v}"]`);if(v===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const s=$('#hsub');s.textContent=SUBS[view];s.classList.remove('swap');void s.offsetWidth;s.classList.add('swap');
  scrollTo(0,0);render();
}
addEventListener('hashchange',route);
const layers=[];
function openLayer(el){
  el.hidden=false;layers.push(el);document.body.classList.add('noscroll');
  try{history.pushState({lv:layers.length},'')}catch(e){}
  if(el.id==='settings')requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('open')));
}
function hideLayer(el){
  if(el.id==='settings'){el.classList.remove('open');setTimeout(()=>{if(!layers.includes(el))el.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:420);render()}
  else el.hidden=true;
  if(!layers.length)document.body.classList.remove('noscroll');
}
function closeLayers(n=1){n=Math.min(n,layers.length);if(n>0)history.go(-n)}
addEventListener('popstate',e=>{const lv=(e.state&&e.state.lv)||0;while(layers.length>lv)hideLayer(layers.pop())});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-close]'))closeLayers(1);
  else if(e.target.classList.contains('sheet'))closeLayers(1);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&layers.length){e.preventDefault();closeLayers(1)}});

/* ---------- toast ---------- */
let undoFn=null,tt=null;
function toast(msg,undo){$('#toastmsg').textContent=msg;undoFn=undo||null;$('#undo').hidden=!undo;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>{$('#toast').hidden=true;undoFn=null},5500)}
$('#undo').addEventListener('click',()=>{if(undoFn)undoFn();undoFn=null;$('#toast').hidden=true});

/* ---------- barra del giorno ---------- */
function dayName(d){const t=today();if(d===t)return 'Oggi';if(d===addD(t,-1))return 'Ieri';return pd(d).toLocaleDateString('it-IT',{weekday:'long'})}
function renderDaybars(){
  $$('[data-day]').forEach(b=>{
    b.querySelector('.dlabel b').textContent=dayName(cur);
    b.querySelector('.dlabel span').textContent=pd(cur).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
    b.querySelector('[data-d="1"]').disabled=cur>=today();
  });
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-day] [data-d]');if(!b)return;const n=+b.dataset.d;cur=n===0?today():addD(cur,n);if(cur>today())cur=today();render()});

/* ---------- render ---------- */
function setupBox(id){
  const el=$(id);
  if(ready()){el.hidden=true;return}
  el.hidden=false;
  el.innerHTML=`<b>Compila la tua scheda tecnica</b><p>Con età, altezza, peso e stile di vita calcolo il tuo metabolismo, quante calorie ti servono e quanto tempo ti serve per arrivare al tuo obiettivo.</p><button type="button" data-open-set>Compila ora</button>`;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-open-set]'))openSettings()});
function ring(v,max,col){
  const r=56,c=2*Math.PI*r,p=max>0?Math.min(1,v/max):0;
  return `<svg viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="${r}"/><circle class="fg" cx="66" cy="66" r="${r}" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}"/></svg>`;
}
const MEALS=[['colazione','Colazione'],['pranzo','Pranzo'],['cena','Cena'],['spuntino','Spuntini']];
function renderDieta(){
  setupBox('#setup-d');
  const d=peek(cur),eat=eaten(cur),ex=exKcal(cur);
  const sum=$('#dsum');
  if(ready()){
    const w=weightAt(cur),p=plan(w,cur),bud=p.budget+(P.eat?ex:0),left=bud-eat,mt=macroTargets(bud,w);
    sum.classList.toggle('over',left<0);
    sum.innerHTML=`<div class="ring">${ring(eat,bud,'var(--green)')}<div class="in"><b>${it(Math.abs(r0(left)))}</b><small>${left>=0?'kcal restano':'kcal oltre'}</small></div></div>
    <div class="sumtxt">
      <div class="kv"><span>Budget del giorno</span><b>${it(r0(bud))}</b></div>
      <div class="kv"><span>Mangiate</span><b>${it(r0(eat))}</b></div>
      ${hasSteps(cur)?`<div class="kv"><span>Passi (${it(steps(cur))})</span><b>+${it(r0(stepKcal(cur)))}</b></div>`:''}
      ${ex?`<div class="kv"><span>Allenamento${P.eat?' (aggiunte)':''}</span><b>${P.eat?'+':''}${it(r0(ex))}</b></div>`:''}
    </div>
    <div class="macros">${[['p','Proteine','var(--blue)'],['c','Carboidrati','var(--green)'],['f','Grassi','var(--violet)']].map(([k,l,c])=>{const v=macro(cur,k),t=mt[k];return `<div class="mac"><span>${l}</span><span class="bar"><i style="width:${t?Math.min(100,v/t*100):0}%;background:${c}"></i></span><b>${r0(v)}/${t} g</b></div>`}).join('')}</div>`;
  }else{
    sum.classList.remove('over');
    sum.innerHTML=`<div class="ring">${ring(0,1,'var(--green)')}<div class="in"><b>${it(r0(eat))}</b><small>kcal mangiate</small></div></div><div class="sumtxt"><div class="kv"><span>Budget del giorno</span><b>–</b></div><p class="hint">Compila la scheda tecnica per vedere il tuo budget.</p></div>`;
  }
  $('#meals').innerHTML=MEALS.map(([k,l])=>{
    const items=d.f.filter(x=>(x.meal||'spuntino')===k),tot=items.reduce((s,x)=>s+num(x.kcal),0);
    return `<div class="meal"><div class="mhead"><h3>${l}</h3><span>${tot?it(r0(tot))+' kcal':''}</span></div><div class="mlist">
      ${items.map(x=>`<div class="row" data-id="${esc(x.id)}"><span class="nm">${esc(x.name)}${x.src==='ai'?'<span class="ai">AI</span>':x.src==='plan'?'<span class="ai">PIANO</span>':''}<small>${it(num(x.g))} g · P ${r0(num(x.p))} · C ${r0(num(x.c))} · G ${r0(num(x.f))}</small></span><span class="kc">${it(r0(num(x.kcal)))} kcal</span><button type="button" class="del" data-del-food aria-label="Togli ${esc(x.name)}">×</button></div>`).join('')}
      ${planSlot(k).length?`<button type="button" class="add plan" data-plan-slot="${k}">+ Dal piano del nutrizionista</button>`:''}
      <button type="button" class="add" data-add-meal="${k}">+ Aggiungi a ${l.toLowerCase()}</button></div></div>`;
  }).join('');
}
/* icone a tratto, disegnate su una griglia di 24 */
const ICONS={
 steps:'<ellipse cx="8" cy="7.6" rx="2.9" ry="4.4"/><ellipse cx="8.3" cy="15.4" rx="2" ry="2.3"/><ellipse cx="16" cy="10.6" rx="2.9" ry="4.4"/><ellipse cx="15.7" cy="18.4" rx="2" ry="2.3"/>',
 walk:'<circle cx="12.5" cy="3.8" r="2"/><path d="M12.2 7.5 11 13.2"/><path d="M11 13.2 8.6 21M11 13.2l3 3.4 1.2 4.4"/><path d="M12 8.6 8.6 11.4M12 8.6l3.3 2.6"/>',
 run:'<circle cx="15" cy="4.2" r="1.7"/><path d="M5.5 20.5l3.8-.6 2.2-3.4"/><path d="M15.5 21l-.6-4.6-3.4-2.5 1.6-4.7"/><path d="M6.5 11.2l2.5-2.4h4.1l2.2 3.2 3.2.8"/>',
 bike:'<circle cx="5.8" cy="16.5" r="3.7"/><circle cx="18.2" cy="16.5" r="3.7"/><path d="M5.8 16.5l3.6-7h6.2l2.6 7"/><path d="M9.4 9.5l3.4 7h-7"/><path d="M8.2 6.5h3"/><path d="M15.6 9.5l-.9-3h2.2"/>',
 swim:'<circle cx="16.5" cy="7" r="1.8"/><path d="M4 11.5l4.5-3 3.2 2.2 2.8-1.8"/><path d="M2.5 16.2c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3 1.2"/><path d="M2.5 20.2c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3 1.2"/>',
 weight:'<path d="M8 12h8"/><rect x="4.6" y="7" width="3.4" height="10" rx="1.2"/><rect x="16" y="7" width="3.4" height="10" rx="1.2"/><path d="M2.5 10v4M21.5 10v4"/>',
 hiit:'<path d="M13.2 2.8 5.5 13.2h5.6l-1.3 8 7.7-10.4h-5.6Z"/>',
 ellip:'<path d="M4.5 12c0-3 3.4-5.5 7.5-5.5s7.5 2.5 7.5 5.5-3.4 5.5-7.5 5.5c-2.6 0-4.9-1-6.2-2.5"/><path d="M4.6 17.4l1.2-2.4 2.6.6"/>',
 row:'<path d="M3 15.5h14l4-3"/><path d="M4.5 15.5l2 4h9l2-4"/><path d="M9 15.5 15 4"/><circle cx="15.6" cy="3.6" r=".1"/>',
 hike:'<path d="M2.5 19.5 9 8.5l3.6 6 2.4-3.6 6.5 8.6Z"/><path d="M7.2 11.5l1.8 1.3 1.6-1.1"/>',
 soccer:'<circle cx="12" cy="12" r="9"/><path d="M12 8.2l3.4 2.5-1.3 4h-4.2l-1.3-4Z"/><path d="M12 8.2V3.2M15.4 10.7l4.6-1.6M14.1 14.7l2.8 4M9.9 14.7l-2.8 4M8.6 10.7 4 9.1"/>',
 racket:'<ellipse cx="9.5" cy="9" rx="5.6" ry="6.2" transform="rotate(-40 9.5 9)"/><path d="M13.4 13.4l6.6 6.6"/><path d="M6.4 6.2l6.2 5.4M5.6 9.8l4.8 3.6M9.2 4.6l3.8 5.2"/><circle cx="19" cy="5" r="1.9"/>',
 basket:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.6 5.6c2.4 2.4 2.4 10.4 0 12.8M18.4 5.6c-2.4 2.4-2.4 10.4 0 12.8"/>',
 volley:'<circle cx="12" cy="12" r="9"/><path d="M12 3c-1.5 4 0 8 4 9.5 2.2.8 4.2.3 5-.5"/><path d="M12 12c-3.5 2.5-7.5 2.8-8.7.9"/><path d="M12 12c1 4.3-.5 7.8-2 9"/>',
 dance:'<path d="M9 18V5.5l11-2.3V16"/><circle cx="6.6" cy="18" r="2.6"/><circle cx="17.6" cy="16" r="2.6"/><path d="M9 9.6l11-2.3"/>',
 box:'<path d="M7.5 11V7.6A4.6 4.6 0 0 1 12.1 3h1.3a4.6 4.6 0 0 1 4.6 4.6v5.2a3.7 3.7 0 0 1-3.7 3.7H10a2.5 2.5 0 0 1-2.5-2.5V11Z"/><path d="M7.5 11H6a2 2 0 0 0-2 2v.2a2 2 0 0 0 2 2h1.5"/><path d="M9.5 16.5V21h7v-4.5"/><path d="M12 10.5h4"/>',
 rope:'<path d="M6 3.5v6M18 3.5v6"/><rect x="4.6" y="2.5" width="2.8" height="6" rx="1.4"/><rect x="16.6" y="2.5" width="2.8" height="6" rx="1.4"/><path d="M6 9.5c0 8 2.6 11 6 11s6-3 6-11"/>',
 yoga:'<circle cx="12" cy="4.6" r="1.8"/><path d="M12 8v6.5"/><path d="M5 10.5l3.6 1.5h6.8l3.6-1.5"/><path d="M4.5 19c2.2-1.8 4.7-2.6 7.5-2.6s5.3.8 7.5 2.6"/><path d="M8.6 15.2 12 16.4l3.4-1.2"/>',
 pilates:'<circle cx="12" cy="12" r="7.6"/><rect x="2.4" y="10" width="2.8" height="4" rx="1"/><rect x="18.8" y="10" width="2.8" height="4" rx="1"/>',
 stretch:'<circle cx="12" cy="4" r="1.8"/><path d="M5.5 7.5 12 9l6.5-1.5"/><path d="M12 9v5.5l-4 6.5M12 14.5l4 6.5"/>'
};
ICONS.ball=ICONS.soccer;
const icon=k=>`<span class="aico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]||ICONS.hiit}</svg></span>`;
const svgI=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const INT=['bassa','media','alta'];
function renderAllen(){
  setupBox('#setup-a');
  const d=peek(cur),w=weightAt(cur),n=steps(cur),tot=exKcal(cur),mins=d.a.reduce((s,a)=>s+num(a.min),0);
  $('#stepsb').innerHTML=`<div class="ring">${ring(n,10000,'var(--blue)')}<div class="in"><b>${n?it(n):'0'}</b><small>passi</small></div></div>
    <div><h3>${svgI('steps')}Passi del giorno</h3>
    ${n&&ready()?`<div class="kv"><span>Distanza</span><b>${it(stepsKm(n),1)} km</b></div><div class="kv"><span>Calorie in più</span><b>+${it(r0(stepKcal(cur)))} kcal</b></div>`:`<p class="hint">Tutti i passi della giornata, anche al lavoro: li trovi nel contapassi del telefono o dello smartwatch.</p>`}
    </div>
    <form class="srow2 full" id="stepsf" autocomplete="off"><input type="number" id="stepsv" inputmode="numeric" min="0" max="100000" step="1" placeholder="Passi di oggi, es. 12000" value="${n||''}" aria-label="Passi del giorno"><button type="submit">${n?'Aggiorna':'Salva'}</button></form>
    ${n?`<p class="hint full">Il budget di questo giorno usa i tuoi passi al posto del livello di attività della scheda. Se il contapassi conta anche i passi di un allenamento segnato qui sotto, togli quell'allenamento o i suoi passi.</p>`:''}`;
  $('#aday').textContent=d.a.length?`${it(r0(tot))} kcal · ${it(mins)} min`:'';
  $('#alist').innerHTML=d.a.length?d.a.map(a=>`<div class="row arow" data-id="${esc(a.id)}">${icon(a.icon)}<span class="nm">${esc(a.name)}<small>${it(num(a.min))} min · intensità ${INT[a.int]||'media'}${num(a.watch)>0?' · dallo smartwatch':''}</small></span><span class="kc">${it(r0(actKcal(a,w)))} kcal</span><button type="button" class="del" data-del-act aria-label="Togli ${esc(a.name)}">×</button></div>`).join(''):'<div class="empty">Nessun allenamento in questo giorno. Conto solo le calorie in più rispetto allo stare fermi.</div>';
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='stepsf')return;e.preventDefault();
  const v=Math.round(num($('#stepsv').value));if(v<0||v>100000){$('#stepsv').focus();return}
  const dd=day(cur),prev=dd.steps;if(v>0)dd.steps=v;else delete dd.steps;saveLog();render();
  toast(v?`Passi salvati: ${it(v)}${ready()?` · +${it(r0(stepKcal(cur)))} kcal`:''}`:'Passi tolti',()=>{if(prev)dd.steps=prev;else delete dd.steps;saveLog();render()});
});
function render(){
  renderDaybars();
  if(view==='dieta')renderDieta();
  if(view==='allenamenti')renderAllen();
  if(view==='grafici')renderCharts();
}

/* ---------- diario: rimuovi ---------- */
document.addEventListener('click',e=>{
  const fd=e.target.closest('[data-del-food]'),ad=e.target.closest('[data-del-act]');
  if(!fd&&!ad)return;
  const id=e.target.closest('.row').dataset.id,d=day(cur),k=fd?'f':'a';
  const i=d[k].findIndex(x=>x.id===id);if(i<0)return;
  const [x]=d[k].splice(i,1);saveLog();render();
  toast(`Tolto: ${x.name}`,()=>{d[k].splice(i,0,x);saveLog();render()});
});

/* ---------- aggiungi alimento ---------- */
let addMeal='pranzo';
function defMeal(){const h=new Date().getHours();return h<11?'colazione':h<15?'pranzo':h<18?'spuntino':'cena'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-add-meal]');if(!b)return;addMeal=b.dataset.addMeal;openFood()});
function allFoods(){return [...CF.map(x=>[...x.slice(0,7),'I miei alimenti']),...window.IF_FOODS]}
function openFood(){
  $('#food-t').textContent='Aggiungi a '+MEALS.find(m=>m[0]===addMeal)[1].toLowerCase();
  $('#fq').value='';setMode('cerca');renderFoods();openLayer($('#sh-food'));
}
function setMode(m){$$('#fmode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));$$('#sh-food [data-pane]').forEach(p=>p.hidden=p.dataset.pane!==m)}
$('#fmode').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)setMode(b.dataset.m)});
function renderFoods(){
  const q=norm($('#fq').value),words=q.split(/\s+/).filter(Boolean);
  const all=allFoods();
  let list=words.length?all.filter(x=>{const n=norm(x[0]);return words.every(w=>n.includes(w))}):all;
  const row=(x,i)=>`<button type="button" class="fit" data-f="${esc(x[0])}"><span><b>${esc(x[0])}</b><small>${esc(x[6])} = ${it(x[5])} g · ${it(r0(x[1]*x[5]/100))} kcal</small></span><em>${it(r0(x[1]))} kcal/100 g</em></button>`;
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
  $('#flist').innerHTML=h;
}
$('#fq').addEventListener('input',renderFoods);
let selF=null;
$('#flist').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;selF=allFoods().find(x=>x[0]===b.dataset.f);if(selF)openQty()});
function openQty(){
  const x=selF;$('#qty-t').textContent=x[0];
  $('#qty-per').textContent=`Per 100 g: ${it(r0(x[1]))} kcal · proteine ${it(x[2],1)} g · carboidrati ${it(x[3],1)} g · grassi ${it(x[4],1)} g`;
  $('#qty-g').value=x[5];
  const por=[[x[6],x[5]],...[50,100,150,200].filter(g=>g!==x[5]).map(g=>[g+' g',g])];
  $('#qty-por').innerHTML=por.map(([l,g])=>`<button type="button" data-g="${g}">${esc(l)}${l.endsWith(' g')?'':` (${g} g)`}</button>`).join('');
  $('#qty-meal').innerHTML=MEALS.map(([k,l])=>`<option value="${k}"${k===addMeal?' selected':''}>${l}</option>`).join('');
  qtyTot();openLayer($('#sh-qty'));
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
  closeLayers(2);render();toast(`${x[0]}: ${it(r0(x[1]*f))} kcal`);
});
$('#fnew').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,g=num(f.g.value),k=num(f.k.value),name=f.n.value.trim();if(!name||!(g>0))return;
  addFood(addMeal,{name,g,kcal:k,p:num(f.p.value),c:num(f.c.value),f:num(f.f.value)});
  if(f.save.checked){const s=100/g;CF=[[name,k*s,num(f.p.value)*s,num(f.c.value)*s,num(f.f.value)*s,g,'1 porzione'],...CF.filter(x=>x[0]!==name)];store.set('if-cf',CF)}
  f.reset();f.g.value=100;f.save.checked=true;closeLayers(1);render();toast(`${name}: ${it(r0(k))} kcal`);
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
const aiPrompt=t=>`Sei un nutrizionista. Stima calorie e macronutrienti di quello che ho mangiato, scritto qui sotto.
COSA HO MANGIATO: ${t}
Regole:
- Separa ogni alimento o piatto in una voce.
- Se la quantità non è indicata, usa una porzione standard italiana per un adulto (per esempio pasta 80-100 g crudi = 1 piatto, un filo d'olio = 5-10 g).
- "g" è il peso della porzione come la si mangia (cotta e condita se è un piatto pronto).
- Usa valori realistici delle tabelle nutrizionali (CREA, USDA). Conta l'olio e i condimenti.
- Arrotonda kcal all'unità e i macronutrienti a 1 decimale.
Rispondi SOLO con JSON valido: {"voci":[{"nome":"nome breve in italiano","g":0,"kcal":0,"p":0,"c":0,"f":0}]}`;
let aiItems=[];
$('#aigo').addEventListener('click',()=>{
  const t=$('#aitxt').value.trim();if(!t){$('#aitxt').focus();return}
  if(!getKey()){$('#aist').innerHTML='Serve la chiave Gemini: inseriscila nelle impostazioni, sezione «Intelligenza artificiale».';return}
  needAi(async()=>{
    const b=$('#aigo');b.disabled=true;b.textContent='Sto calcolando…';$('#aist').textContent='';$('#aires').innerHTML='';
    const t0=Date.now();
    try{
      const txt=await askGemini(aiPrompt(t));const j=JSON.parse(txt.slice(txt.indexOf('{'),txt.lastIndexOf('}')+1));
      aiItems=(j.voci||[]).filter(x=>x&&x.nome&&num(x.g)>0).map(x=>({name:String(x.nome),g:num(x.g),kcal:num(x.kcal),p:num(x.p),c:num(x.c),f:num(x.f),base:num(x.g)}));
      if(!aiItems.length)throw new Error('vuoto');
      $('#aist').textContent=`Stima pronta in ${Math.round((Date.now()-t0)/1000)} s. Controlla i grammi: le calorie si aggiornano da sole.`;
      renderAi();
    }catch(e){
      $('#aist').textContent=aiErr(e,'Non sono riuscito a fare la stima. Riprova, magari descrivendo meglio le quantità.');
    }finally{b.disabled=false;b.textContent='Stima con l\'AI'}
  });
});
function renderAi(){
  const tot=aiItems.reduce((s,x)=>s+x.kcal,0);
  $('#aires').innerHTML=`<div class="ares">${aiItems.map((x,i)=>`<div class="aitem" data-i="${i}"><span><b>${esc(x.name)}</b><small>${it(r0(x.kcal))} kcal · P ${it(x.p,1)} · C ${it(x.c,1)} · G ${it(x.f,1)}</small></span><label class="qin"><input type="number" inputmode="decimal" min="1" step="any" value="${r0(x.g)}" aria-label="Grammi di ${esc(x.name)}" data-ag><span>g</span></label><button type="button" class="del" data-adel aria-label="Togli ${esc(x.name)}">×</button></div>`).join('')}</div>
  <div class="qtot"><span><b>${it(r0(tot))}</b> kcal in tutto</span></div>
  <label class="mealsel">Pasto<select id="ai-meal">${MEALS.map(([k,l])=>`<option value="${k}"${k===addMeal?' selected':''}>${l}</option>`).join('')}</select></label>
  <button type="button" class="btn-main" id="aiadd">Aggiungi ${aiItems.length===1?'la voce':'tutte le '+aiItems.length+' voci'}</button>`;
}
$('#aires').addEventListener('input',e=>{
  if(!e.target.matches('[data-ag]'))return;const i=+e.target.closest('.aitem').dataset.i,x=aiItems[i],g=num(e.target.value);if(!(g>0))return;
  const f=g/x.g;x.kcal*=f;x.p*=f;x.c*=f;x.f*=f;x.g=g;
  e.target.closest('.aitem').querySelector('small').textContent=`${it(r0(x.kcal))} kcal · P ${it(x.p,1)} · C ${it(x.c,1)} · G ${it(x.f,1)}`;
  $('#aires .qtot b').textContent=it(r0(aiItems.reduce((s,y)=>s+y.kcal,0)));
});
$('#aires').addEventListener('click',e=>{
  if(e.target.closest('[data-adel]')){aiItems.splice(+e.target.closest('.aitem').dataset.i,1);if(aiItems.length)renderAi();else $('#aires').innerHTML='';return}
  if(e.target.closest('#aiadd')){
    const meal=$('#ai-meal').value,tot=aiItems.reduce((s,x)=>s+x.kcal,0);
    aiItems.forEach(x=>addFood(meal,{name:x.name,g:x.g,kcal:x.kcal,p:x.p,c:x.c,f:x.f,src:'ai'}));
    aiItems=[];$('#aires').innerHTML='';$('#aitxt').value='';$('#aist').textContent='';
    closeLayers(1);render();toast(`Aggiunte ${it(r0(tot))} kcal`);
  }
});

/* ---------- allenamenti ---------- */
let selA=null,selI=1;
$('#addact').addEventListener('click',()=>{
  $('#agrid').innerHTML=window.IF_ACTS.map((a,i)=>`<button type="button" data-a="${i}">${icon(a[5])}<span>${esc(a[0])}</span></button>`).join('');
  $('#agrid').hidden=false;$('#aform').hidden=true;$('#act-t').textContent='Che allenamento?';openLayer($('#sh-act'));
});
$('#agrid').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;selA=window.IF_ACTS[+b.dataset.a];
  const last=store.get('if-lastact',{})[selA[0]];selI=last?last.i:1;$('#amin').value=last?last.m:30;$('#awatch').value='';
  $('#aname').innerHTML=icon(selA[5])+esc(selA[0]);$('#act-t').textContent='Allenamento';
  $('#agrid').hidden=true;$('#aform').hidden=false;
  $('#aint').hidden=selA[1]===selA[3];actTot();
});
$('#aback').addEventListener('click',()=>{$('#agrid').hidden=false;$('#aform').hidden=true;$('#act-t').textContent='Che allenamento?'});
function actTot(){
  $$('#aint button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===selI)));
  const parts=(selA[4]||'').split(' · ');$('#aintd').textContent=parts[selI]?`Intensità ${INT[selI]}: ${parts[selI]}`:'';
  const w=weightAt(cur),a={met:selA[1+selI],min:num($('#amin').value),watch:num($('#awatch').value)};
  $('#atot').innerHTML=ready()||num($('#awatch').value)?`<span><b>${it(r0(actKcal(a,w)))}</b> kcal consumate</span><span>${num(a.watch)>0?'dallo smartwatch':`MET ${it(a.met,1)} · ${it(w,1)} kg`}</span>`:'<span>Compila la scheda tecnica per calcolare le calorie.</span>';
}
$('#aint').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){selI=+b.dataset.i;actTot()}});
$('#amin').addEventListener('input',actTot);$('#awatch').addEventListener('input',actTot);
$('#aform').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){$('#amin').value=Math.max(5,num($('#amin').value)+ +b.dataset.m);actTot()}});
$('#aok').addEventListener('click',()=>{
  const m=num($('#amin').value);if(!(m>0)){$('#amin').focus();return}
  const a={id:uid(),name:selA[0],icon:selA[5],met:selA[1+selI],int:selI,min:m,watch:num($('#awatch').value)||0};
  day(cur).a.push(a);saveLog();const la=store.get('if-lastact',{});la[selA[0]]={i:selI,m};store.set('if-lastact',la);
  closeLayers(1);render();toast(`${a.name}: ${it(r0(actKcal(a,weightAt(cur))))} kcal`);
});

/* ---------- grafici ---------- */
let range=store.get('if-range',30);
$('#range').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;range=+b.dataset.r;store.set('if-range',range);renderCharts()});
const SV=(w,h,inner)=>`<svg viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;
function niceMax(v){if(v<=0)return 100;const p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return (n<=1.2?1.2:n<=1.5?1.5:n<=2?2:n<=2.5?2.5:n<=3?3:n<=4?4:n<=5?5:n<=6?6:n<=8?8:10)*p}
const shortD=d=>pd(d).toLocaleDateString('it-IT',{day:'numeric',month:'short'}).replace('.','');
/* grafico a barre con linea di riferimento facoltativa */
function bars(id,dates,vals,col,ref,unit,tipFn,stack){
  const W0=340,H0=170,L=34,B=22,T=8,R=6,cw=W0-L-R,ch=H0-T-B;
  const mx=niceMax(Math.max(...vals.map((v,i)=>v+(stack?stack[i]:0)),...(ref||[]).filter(Boolean),1));
  const n=dates.length,bw=cw/n,gap=n>40?0.15:n>14?0.25:0.35;
  let g='';
  for(let i=0;i<=4;i++){const y=T+ch-ch*i/4;g+=`<line class="grid" x1="${L}" x2="${W0-R}" y1="${y}" y2="${y}"/><text class="axis" x="${L-5}" y="${y+3.5}" text-anchor="end">${(v=>mx>=2000&&v?it(v/1000,v%1000?1:0)+'k':it(r0(v)))(mx*i/4)}</text>`}
  vals.forEach((v,i)=>{const s2=stack?stack[i]:0,h=ch*v/mx,h2=ch*s2/mx,x=L+i*bw+bw*gap/2,bwi=Math.max(1,bw*(1-gap)),rx=Math.min(4,bwi/2);
    g+=`<g class="bar" data-i="${i}">${s2?`<rect x="${x}" y="${T+ch-h-h2}" width="${bwi}" height="${h2}" rx="${rx}" fill="#8fb8ff"/>`:''}<rect x="${x}" y="${T+ch-h}" width="${bwi}" height="${Math.max(0,h)}" rx="${rx}" fill="${col}"/></g>`});
  if(ref){const pts=ref.map((v,i)=>v?`${L+i*bw+bw/2},${T+ch-ch*v/mx}`:null);let seg=[],paths=[];pts.forEach(p=>{if(p)seg.push(p);else{if(seg.length)paths.push(seg);seg=[]}});if(seg.length)paths.push(seg);
    paths.forEach(s=>{g+=s.length>1?`<polyline class="lim" points="${s.join(' ')}" stroke="var(--ink)"/>`:`<circle cx="${s[0].split(',')[0]}" cy="${s[0].split(',')[1]}" r="2" fill="var(--ink)"/>`})}
  const step=Math.ceil(n/6);dates.forEach((d,i)=>{if(i%step===0||i===n-1&&n<=8)g+=`<text class="axis" x="${L+i*bw+bw/2}" y="${H0-6}" text-anchor="middle">${n<=7?pd(d).toLocaleDateString('it-IT',{weekday:'short'}).replace('.',''):shortD(d)}</text>`});
  g+=`<rect x="${L}" y="${T}" width="${cw}" height="${ch}" fill="transparent" data-hit/>`;
  const el=$(id+' .plot');el.innerHTML=SV(W0,H0,g);
  const svg=el.querySelector('svg'),tip=$(id+' .tip');
  const pick=ev=>{const r=svg.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*W0,i=Math.floor((x-L)/bw);if(i<0||i>=n)return;svg.querySelectorAll('.bar').forEach(b=>b.classList.toggle('dim',+b.dataset.i!==i));tip.textContent=tipFn(i)};
  svg.addEventListener('pointerdown',pick);svg.addEventListener('pointermove',e=>{if(e.buttons)pick(e)});
}
function lineChart(id,series,xs,xe,goalW,todayX){
  const W0=340,H0=190,L=34,B=22,T=10,R=8,cw=W0-L-R,ch=H0-T-B;
  const all=series.flatMap(s=>s.pts.map(p=>p[1])).concat(goalW?[goalW]:[]);
  let lo=Math.min(...all),hi=Math.max(...all);const pad0=Math.max(0.8,(hi-lo)*0.12);lo=Math.floor(lo-pad0);hi=Math.ceil(hi+pad0);
  const X=x=>L+cw*(x-xs)/Math.max(1,xe-xs),Y=v=>T+ch-ch*(v-lo)/(hi-lo);
  let g='';const st=Math.max(1,Math.round((hi-lo)/4));
  for(let v=lo;v<=hi;v+=st){g+=`<line class="grid" x1="${L}" x2="${W0-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${L-5}" y="${Y(v)+3.5}" text-anchor="end">${it(v)}</text>`}
  if(goalW)g+=`<line class="lim" x1="${L}" x2="${W0-R}" y1="${Y(goalW)}" y2="${Y(goalW)}" stroke="var(--green)"/>`;
  if(todayX!=null&&todayX>xs&&todayX<xe)g+=`<line x1="${X(todayX)}" x2="${X(todayX)}" y1="${T}" y2="${T+ch}" stroke="var(--mute)" stroke-width="1" opacity=".5"/><text class="axis" x="${X(todayX)+3}" y="${T+9}">oggi</text>`;
  series.forEach(s=>{if(!s.pts.length)return;
    if(s.dots)s.pts.forEach(p=>{g+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.6" fill="${s.col}" opacity=".45"/>`});
    else g+=`<polyline points="${s.pts.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${s.col}" stroke-width="${s.w||2.4}" stroke-linejoin="round" stroke-linecap="round"${s.dash?` stroke-dasharray="${s.dash}"`:''}/>`});
  const ticks=5;for(let i=0;i<=ticks;i++){const x=xs+(xe-xs)*i/ticks;g+=`<text class="axis" x="${X(x)}" y="${H0-6}" text-anchor="${i===0?'start':i===ticks?'end':'middle'}">${shortD(addD(today(),Math.round(x)))}</text>`}
  $(id+' .plot').innerHTML=SV(W0,H0,g);
}
function renderCharts(){
  $$('#range button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.r===range)));
  setupBox('#setup-g');
  const t=today(),dates=Array.from({length:range},(x,i)=>addD(t,i-range+1));
  /* 1: calorie mangiate */
  const ev=dates.map(d=>hasFood(d)?eaten(d):0),bud=dates.map(d=>ready()?dayBudget(d):0);
  const logged=dates.filter(hasFood),avg=logged.length?logged.reduce((s,d)=>s+eaten(d),0)/logged.length:0;
  const avgDiff=ready()&&logged.length?logged.reduce((s,d)=>s+eaten(d)-dayBudget(d),0)/logged.length:0;
  $('#c1').innerHTML=`<h3>Calorie mangiate</h3><p class="sub">Ogni giorno, rispetto al tuo budget</p>
    <div class="big"><div><b>${logged.length?it(r0(avg)):'–'}</b><span>media al giorno</span></div><div><b>${logged.length}/${range}</b><span>giorni registrati</span></div>${ready()&&logged.length?`<div><b style="color:${avgDiff>0?'var(--amber)':'var(--green)'}">${avgDiff>0?'+':''}${it(r0(avgDiff))}</b><span>rispetto al budget</span></div>`:''}</div>
    <div class="tip">${logged.length?'Tocca una barra per i dettagli':''}</div><div class="plot"></div>
    <div class="legend"><span><i style="background:var(--green)"></i>mangiate</span>${ready()?'<span><i class="d"></i>budget del giorno</span>':''}</div>`;
  if(logged.length)bars('#c1',dates,ev,'var(--green)',ready()?bud:null,'kcal',i=>{const d=dates[i];return hasFood(d)?`${dayName(d)} ${shortD(d)}: ${it(r0(ev[i]))} kcal${ready()?` su ${it(r0(bud[i]))}`:''}`:`${dayName(d)} ${shortD(d)}: non registrato`});
  else $('#c1 .plot').innerHTML='<div class="nodata">Quando segni i pasti nella Dieta, qui vedi l\'andamento giorno per giorno.</div>';
  /* 2: calorie del movimento: allenamenti + passi */
  const xv=dates.map(exKcal),sv=dates.map(stepKcal),xd=dates.filter(d=>peek(d).a.length),sdd=dates.filter(hasSteps);
  const tot=xv.reduce((s,v)=>s+v,0)+sv.reduce((s,v)=>s+v,0),mins=dates.reduce((s,d)=>s+peek(d).a.reduce((a,b)=>a+num(b.min),0),0);
  const avgSteps=sdd.length?sdd.reduce((s,d)=>s+steps(d),0)/sdd.length:0;
  $('#c2').innerHTML=`<h3>Calorie consumate in movimento</h3><p class="sub">Allenamenti e passi, solo le calorie in più rispetto allo stare fermi</p>
    <div class="big"><div><b>${it(r0(tot))}</b><span>kcal nel periodo</span></div><div><b>${it(r0(tot/range))}</b><span>media al giorno</span></div>${sdd.length?`<div><b>${it(r0(avgSteps))}</b><span>passi medi</span></div>`:''}<div><b>${mins>=120?it(mins/60,1)+' h':it(mins)+' min'}</b><span>di allenamento</span></div></div>
    <div class="tip">${xd.length||sdd.length?'Tocca una barra per i dettagli':''}</div><div class="plot"></div>
    <div class="legend"><span><i style="background:var(--blue)"></i>allenamenti</span><span><i style="background:#8fb8ff"></i>passi</span></div>`;
  if(xd.length||sdd.length)bars('#c2',dates,xv,'var(--blue)',null,'kcal',i=>{const d=dates[i],a=peek(d).a,parts=[];if(hasSteps(d))parts.push(`${it(steps(d))} passi (+${it(r0(sv[i]))})`);if(a.length)parts.push(`${a.map(x=>x.name).join(', ')} (+${it(r0(xv[i]))})`);return `${dayName(d)} ${shortD(d)}: ${parts.length?it(r0(xv[i]+sv[i]))+' kcal · '+parts.join(' · '):'riposo'}`},sv);
  else $('#c2 .plot').innerHTML='<div class="nodata">Quando segni passi o allenamenti, qui vedi quante calorie hai consumato.</div>';
  /* 3: prospettiva di dimagrimento */
  renderProj(dates);
}
function etaTxt(days){if(days==null)return '–';const d=addD(today(),days);return pd(d).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})}
function durTxt(days){if(days==null)return '';if(days<14)return `${days} giorni`;if(days<70)return `${Math.round(days/7)} settimane`;return `${it(days/30.4,1)} mesi`}
function renderProj(dates){
  const el=$('#c3');
  if(!ready()){el.innerHTML=`<h3>Prospettiva di peso</h3><div class="nodata">Compila la scheda tecnica per vedere quando raggiungerai il tuo obiettivo.</div>`;return}
  const pr=projections(),g=goal(),tw=targetW(),xs=-(range-1);
  const tr=trendSeries().filter(p=>p[0]>=dates[0]).map(p=>[diffD(today(),p[0]),p[1]]);
  const raw=Object.keys(W).filter(k=>k>=dates[0]).sort().map(k=>[diffD(today(),k),W[k]]);
  const main=pr.realSim||pr.planSim,eta=main.eta;
  const hor=Math.min(730,Math.max(range,eta!=null?eta+7:Math.max(range,60)));
  const cut=s=>s.pts.filter(p=>p[0]<=hor);
  const series=[{pts:raw,col:'var(--violet)',dots:true},{pts:tr.length>1?tr:[],col:'var(--violet)',w:2.8}];
  series.push({pts:cut(pr.planSim),col:'var(--green)',dash:'2 5',w:2});
  if(pr.realSim)series.push({pts:cut(pr.realSim),col:'var(--violet)',dash:'7 5',w:2.4});
  const wk=pr.realSim&&pr.realSim.pts.length>1?(pr.realSim.pts[Math.min(pr.realSim.pts.length-1,10)][1]-pr.w0)/pr.realSim.pts[Math.min(pr.realSim.pts.length-1,10)][0]*7:null;
  const planWk=(pr.planSim.pts[Math.min(pr.planSim.pts.length-1,10)][1]-pr.w0)/Math.max(1,pr.planSim.pts[Math.min(pr.planSim.pts.length-1,10)][0])*7;
  const showWk=wk!=null?wk:planWk;
  let notes='';
  if(pr.m)notes+=`<div class="note ok"><b>Consumo misurato sui tuoi dati:</b> ${it(r0(pr.m.real))} kcal al giorno (il calcolo teorico diceva ${it(r0(pr.m.model))}). Il budget e la proiezione ora usano questo valore.</div>`;
  else notes+=`<div class="note">Per una proiezione più precisa pesati 2-3 volte a settimana e segna i pasti: dopo 3 settimane misuro il tuo consumo reale.</div>`;
  if(pr.realSim&&g==='perdere'&&showWk>=0)notes+=`<div class="note warn">Con quello che hai mangiato negli ultimi giorni (in media ${it(r0(pr.h.intake))} kcal) il peso non scende. Il tuo budget è ${it(r0(pr.pl.budget))} kcal.</div>`;
  if(!pr.realSim)notes+=`<div class="note">La linea viola tratteggiata comparirà quando avrai segnato i pasti di almeno 3 giorni: mostra dove ti portano le tue abitudini reali.</div>`;
  if(g==='perdere'&&!tw)notes+=`<div class="note">Imposta un peso obiettivo nelle impostazioni per vedere la data stimata.</div>`;
  el.innerHTML=`<h3>Prospettiva di peso</h3><p class="sub">${g==='perdere'?'Quando arriverai al tuo obiettivo':g==='aumentare'?'Quando arriverai al tuo obiettivo':'Come si muove il tuo peso'}${pr.realSim?', in base a quello che mangi davvero':', se rispetti il budget'}</p>
    <div class="big"><div><b>${it(pr.w0,1)}</b><span>kg ora${Object.keys(W).length?' (tendenza)':''}</span></div><div><b>${showWk>0?'+':''}${it(showWk,2)}</b><span>kg a settimana</span></div>${tw&&g!=='mantenere'?`<div><b>${eta!=null?durTxt(eta):'–'}</b><span>${eta!=null?'al '+etaTxt(eta):'obiettivo non raggiunto in 2 anni'}</span></div>`:''}</div>
    <div class="tip"></div><div class="plot"></div>
    <div class="legend"><span><i style="background:var(--violet)"></i>peso reale (tendenza)</span>${pr.realSim?'<span style="color:var(--violet)"><i class="d"></i>con le tue abitudini</span>':''}<span style="color:var(--green)"><i class="d"></i>${g==='mantenere'?'piano':'se rispetti il budget'}</span>${tw&&g!=='mantenere'?'<span style="color:var(--green)"><i class="d"></i>obiettivo '+it(tw,1)+' kg</span>':''}</div>
    ${notes}<button type="button" class="btn-ghost" id="addw">Registra il peso di oggi</button>`;
  lineChart('#c3',series,xs,hor,g!=='mantenere'?tw:0,0);
}
document.addEventListener('click',e=>{if(e.target.closest('#addw')){$('#peso-v').value=W[today()]||weightAt(today())||'';openLayer($('#sh-peso'))}});
$('#sh-peso').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){$('#peso-v').value=(num($('#peso-v').value)+ +b.dataset.w).toFixed(1)}});
$('#peso-ok').addEventListener('click',()=>{
  const v=num($('#peso-v').value);if(!(v>=25&&v<=350)){$('#peso-v').focus();return}
  const prev=W[today()];W[today()]=Math.round(v*10)/10;saveW();P.peso=W[today()];saveP();
  closeLayers(1);render();toast(`Peso salvato: ${it(v,1)} kg`,()=>{if(prev)W[today()]=prev;else delete W[today()];saveW();P.peso=weightAt(today());saveP();render()});
});

/* ---------- impostazioni ---------- */
function openSettings(){fillSettings();openLayer($('#settings'));$('#settings .st-body').scrollTop=0}
$('#opengear').addEventListener('click',openSettings);
document.addEventListener('click',e=>{if(e.target.closest('[data-sclose]'))closeLayers(1)});
function segSet(sel,v){$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',String(String(b.dataset.v)===String(v))))}
function fillSettings(){
  const f=$('#pform');['eta','alt','peso','bf','bmr'].forEach(k=>{f[k].value=P[k]??''});
  $('#gform').target.value=P.target??'';segSet('#psex',P.sex);segSet('#ppal',P.pal);segSet('#pgoal',P.goal);segSet('#prate',P.rate);
  $('#peat').checked=!!P.eat;$('#pkey').value=getKey();$('#pkeymsg').textContent='';renderPlanBox();fillRes();
}
const LIM={eta:[14,100],alt:[120,230],peso:[30,300],bf:[3,60],bmr:[800,4000],target:[35,250]};
function onField(e){
  const k=e.target.name;if(!LIM[k])return;const v=e.target.value.trim(),n=num(v),[a,b]=LIM[k];
  const bad=v!==''&&(n<a||n>b);e.target.closest('.frow').classList.toggle('bad',bad);
  if(bad)return;P[k]=v===''?'':n;
  if(k==='peso'&&v!==''){/* il peso della scheda diventa la pesata di oggi */W[today()]=Math.round(n*10)/10;saveW()}
  saveP();fillRes();
}
$('#pform').addEventListener('input',onField);$('#gform').addEventListener('input',onField);
$('#psex').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){P.sex=b.dataset.v;saveP();segSet('#psex',P.sex);fillRes()}});
$('#ppal').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){P.pal=num(b.dataset.v);saveP();segSet('#ppal',P.pal);fillRes()}});
$('#pgoal').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){P.goal=b.dataset.v;saveP();segSet('#pgoal',P.goal);fillRes()}});
$('#prate').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){P.rate=num(b.dataset.v);saveP();segSet('#prate',P.rate);fillRes()}});
$('#peat').addEventListener('change',e=>{P.eat=e.target.checked;saveP()});
function fillRes(){
  const g=P.goal;$('#rtarget').hidden=g==='mantenere';$('#rrate').hidden=g==='mantenere'||planOn();
  $$('#prate button').forEach(b=>{b.firstChild.textContent=b.dataset.v.replace('.',',')+' kg'});
  const el=$('#pres');
  if(!ready()){el.innerHTML='<div class="note">Inserisci sesso, età, altezza, peso e attività: qui vedrai metabolismo, consumo giornaliero e budget.</div>';return}
  const pr=projections(),eta=pr.planSim.eta;
  const w=weightAt(today()),bi=bmrInfo(w),p=plan(w,null,typBase(pr.h,w)),mt=macroTargets(p.budget,w),b=bmi(w);
  const cat=b<18.5?'sottopeso':b<25?'normopeso':b<30?'sovrappeso':'obesità';
  el.innerHTML=`<div class="res">
    <div><span>Indice di massa corporea</span><b>${it(b,1)}</b><small>${cat}</small></div>
    <div><span>Metabolismo basale</span><b>${it(r0(bi.v))}</b><small>kcal · ${bi.f}</small></div>
    <div><span>Consumo giornaliero</span><b>${it(r0(p.tdee))}</b><small>kcal, senza allenamenti${p.measured?' · misurato sui tuoi dati':''}${pr.h.useSteps?` · con i tuoi ${it(r0(pr.h.steps))} passi medi`:''}</small></div>
    <div><span>Budget giornaliero</span><b>${it(r0(p.budget))}</b><small>kcal${p.fromPlan?' · dal piano del nutrizionista':''}${P.eat?' + quelle degli allenamenti':''}</small></div>
    <div class="wide"><span>Macronutrienti consigliati al giorno</span><b>${mt.p} g · ${mt.c} g · ${mt.f} g</b><small>proteine · carboidrati · grassi</small></div>
    ${p.goal!=='mantenere'&&targetW()?`<div class="wide"><span>Obiettivo ${it(targetW(),1)} kg, rispettando il budget</span><b>${eta!=null?etaTxt(eta):'oltre 2 anni'}</b><small>${eta!=null?'tra circa '+durTxt(eta):''}${pr.m?' · stima corretta con il tuo consumo misurato':''}</small></div>`:''}
  </div>${p.notes.map(([c,t])=>`<div class="note ${c}">${esc(t)}</div>`).join('')}`;
}
$('#pkeysave').addEventListener('click',async()=>{
  const k=$('#pkey').value.trim(),msg=$('#pkeymsg');store.set('if-key',k);store.set('if-models',null);
  if(!k){msg.textContent='Chiave rimossa.';return}
  msg.textContent='Chiave salvata. La provo…';
  try{
    const r=await fetchT(API+'models?pageSize=200',{headers:{'x-goog-api-key':k}},15000);
    if(r.ok){const j=await r.json();const n=(j.models||[]).filter(m=>/flash/.test(m.name)).length;msg.textContent=`La chiave funziona ✓ Google risponde${n?` con ${n} modelli Gemini disponibili`:''}.`}
    else msg.textContent=r.status===400||r.status===401||r.status===403?'Google rifiuta questa chiave: controlla di averla copiata tutta, senza spazi.':`Google ha risposto con un errore (codice ${r.status}). Riprova più tardi.`;
  }catch(e){msg.textContent=inApp()?'Non riesco a raggiungere Google: controlla la connessione a internet.':'Chiave salvata. Questa è l\'anteprima: da qui non posso collegarmi a Google per provarla, nell\'app installata sì.'}
});
/* backup */
const KEYS=['if-prof','if-log','if-w','if-cf','if-rec','if-lastact','if-range','if-plan'];
$('#bexp').addEventListener('click',async()=>{
  const data={app:'InForma',v:1,data:Object.fromEntries(KEYS.map(k=>[k,store.get(k,null)]))};const txt=JSON.stringify(data);
  try{await navigator.clipboard.writeText(txt);toast('Backup copiato: incollalo in una nota o in una chat')}
  catch(e){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Backup copiato')}catch(e2){toast('Non sono riuscito a copiare')}ta.remove()}
});
$('#bimp').addEventListener('click',()=>{$('#imptxt').value='';openLayer($('#sh-imp'))});
$('#impok').addEventListener('click',()=>{
  try{const j=JSON.parse($('#imptxt').value.trim());if(j.app!=='InForma'||!j.data)throw 0;
    KEYS.forEach(k=>{if(j.data[k]!=null)store.set(k,j.data[k])});location.reload();
  }catch(e){toast('Questo testo non è un backup di InForma')}
});
let wipeArm=0;
$('#bwipe').addEventListener('click',e=>{
  const b=e.currentTarget;
  if(Date.now()-wipeArm>5000){wipeArm=Date.now();b.querySelector('span').textContent='Tocca di nuovo per confermare: non si può annullare';return}
  try{localStorage.clear()}catch(err){}location.replace(location.href.split('#')[0]);
});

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
    <button type="button" class="st-row" data-plan-view><b>Vedi il piano</b><span>Tutti i pasti, le opzioni e le alternative</span></button>
    <button type="button" class="st-row" data-plan-imp><b>Carica un piano nuovo</b><span>Sostituisce quello attuale</span></button>
    <button type="button" class="st-row danger" id="plandel"><b>Togli il piano</b><span>Il diario resta com'è</span></button>`;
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
5. Poi rendi il piano più vario: per ogni voce principale (non per condimenti, sale, spezie, acqua, caffè) aggiungi in "alt" fino a 3 alternative equivalenti dello stesso gruppo alimentare, con grammi ricalcolati per avere calorie e macronutrienti simili, con "ai":true. Esempi: pasta 80 g -> riso 80 g, pane 100 g; petto di pollo 150 g -> tacchino 150 g, merluzzo 200 g; yogurt greco 170 g -> fiocchi di latte 150 g. Scegli alimenti comuni in Italia e adatti a quel pasto. Al massimo 5 alternative per voce.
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
      items:(Array.isArray(o.voci)?o.voci:[]).map(v=>({...cleanItem(v),alt:(Array.isArray(v.alt)?v.alt:[]).map(a=>({...cleanItem(a),ai:a.ai!==false})).filter(a=>a.n).slice(0,5)})).filter(v=>v.n)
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
let planSel={},planOnly=null;
function openPlan(slot){planOnly=slot;planSel={};renderPlan();openLayer($('#sh-plan'));$('#sh-plan .sbox').scrollTop=0}
function pick(mi,oi,ii){const it0=PLAN.meals[mi].opts[oi].items[ii],k=planSel[`${mi}-${oi}-${ii}`];return k>=0&&it0.alt[k]?it0.alt[k]:it0}
function renderPlan(){
  if(!PLAN){closeLayers(1);return}
  const ms=PLAN.meals.map((m,i)=>[m,i]).filter(([m])=>!planOnly||m.slot===planOnly);
  $('#plan-t').textContent=planOnly?`${SLOTS[planOnly]} dal piano`:'Il tuo piano';
  const anyAi=ms.some(([m])=>m.opts.some(o=>o.items.some(x=>x.alt.some(a=>a.ai))));
  let h='';
  if(!planOnly)h+=`<div class="qtot"><span><b>${it(r0(planKcal()))}</b> kcal al giorno</span><span>caricato il ${pd(PLAN.at).toLocaleDateString('it-IT',{day:'numeric',month:'long'})}</span></div>${PLAN.notes.length?`<ul class="pnotes">${PLAN.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}`;
  if(anyAi)h+=`<p class="plegend">Tocca un'alternativa per cambiarla. Quelle con ≈ le ha proposte l'AI con calorie simili: le altre sono del tuo nutrizionista.</p>`;
  h+=ms.map(([m,mi])=>`${!planOnly||ms.length>1?`<div class="pmeal">${esc(m.name)}</div>`:''}${m.opts.map((o,oi)=>{
    const its=o.items.map((x,ii)=>pick(mi,oi,ii)),kc=itSum(its,'kcal');
    return `<div class="popt"><div class="ph"><b>${m.opts.length>1?esc(o.name):esc(m.name)}</b><span>${it(r0(kc))} kcal</span></div>
      ${o.items.map((x,ii)=>{const s=pick(mi,oi,ii),k=planSel[`${mi}-${oi}-${ii}`]??-1;return `<div class="pit"><div><b>${esc(s.n)}</b><small>${gTxt(s)} · ${it(r0(s.kcal))} kcal</small></div>${x.alt.length?`<div class="palts">${[x,...x.alt].map((a,ai)=>`<button type="button" data-alt="${mi}:${oi}:${ii}:${ai-1}" aria-pressed="${ai-1===k}">${a.ai&&ai?'≈ ':''}${esc(a.n)} ${a.q?esc(a.q):it(num(a.g))+' g'}</button>`).join('')}</div>`:''}</div>`}).join('')}
      <button type="button" class="btn-main" data-plan-log="${mi}-${oi}">Segna nel diario${planOnly?'':` (${SLOTS[m.slot].toLowerCase()})`}</button></div>`}).join('')}`).join('');
  $('#planview').innerHTML=h;
}
$('#planview').addEventListener('click',e=>{
  const a=e.target.closest('[data-alt]');
  if(a){const [mi,oi,ii,k]=a.dataset.alt.split(':').map(Number);planSel[`${mi}-${oi}-${ii}`]=k;const y=$('#sh-plan .sbox').scrollTop;renderPlan();$('#sh-plan .sbox').scrollTop=y;return}
  const l=e.target.closest('[data-plan-log]');
  if(l){
    const [mi,oi]=l.dataset.planLog.split('-').map(Number),m=PLAN.meals[mi],o=m.opts[oi];
    const meal=planOnly||m.slot,d=day(cur),added=o.items.map((x,ii)=>{const s=pick(mi,oi,ii);return addFood(meal,{name:s.n,g:s.g,kcal:s.kcal,p:s.p,c:s.c,f:s.f,src:'plan'})});
    const kc=added.reduce((s,x)=>s+num(x.kcal),0);
    closeLayers(1);render();
    toast(`${m.opts.length>1?o.name:m.name}: ${it(r0(kc))} kcal nel diario`,()=>{d.f=d.f.filter(x=>!added.includes(x));saveLog();render()});
  }
});

/* ---------- avvio ---------- */
$('#ver').textContent='InForma · versione '+APPV;
window.ccResume=()=>{if(cur>today())cur=today();render()};
route();
if(!ready())setTimeout(()=>{if(!ready()&&!layers.length)openSettings()},1500);
setTimeout(()=>{const s=$('#splash');if(s)s.remove()},1700);
}
