/* InForma: il codice è diviso in app.js, app2.js, app3.js, app4.js, caricati in ordine con lo stesso ambito */
const APPV='1.4.4';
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
/* ponte con l'app Android (assente nell'anteprima) */
const AND=window.IFAndroid||null;
let NT=store.get('if-notif',null);if(!NT||typeof NT!=='object')NT={on:false,style:'sfere'};
const saveP=()=>{store.set('if-prof',P);MEAS=undefined;syncStatus()};
const saveLog=()=>{store.set('if-log',LOG);MEAS=undefined;syncStatus()};
const saveW=()=>{store.set('if-w',W);MEAS=undefined;syncStatus()};
const savePlan=()=>{store.set('if-plan',PLAN);MEAS=undefined;syncStatus()};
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
const TITLES={dieta:'Dieta',allenamenti:'Allenamenti',grafici:'Grafici'};
/* illustrazioni delle sezioni, animate dal CSS */
const ARTS={
 dieta:'<svg viewBox="0 0 100 100" aria-hidden="true"><rect class="a-fk" x="7" y="20" width="6" height="64" rx="3" fill="#D4F03C"/><rect class="a-kn" x="87" y="20" width="6" height="64" rx="3" fill="#D4F03C"/><circle cx="50" cy="52" r="33" fill="#f5f2ee"/><circle cx="50" cy="52" r="24" fill="none" stroke="#d9d4cc" stroke-width="2"/><circle class="a-b a1" cx="40" cy="46" r="10" fill="#2FBF71"/><circle class="a-b a2" cx="60" cy="48" r="9" fill="#3A86FF"/><circle class="a-b a3" cx="50" cy="63" r="8.5" fill="#9B6BFF"/></svg>',
 allenamenti:'<svg viewBox="0 0 100 100" aria-hidden="true"><g class="a-db"><rect x="22" y="40" width="56" height="9" rx="4.5" fill="#f5f2ee"/><rect x="13" y="25" width="13" height="39" rx="5" fill="#3A86FF"/><rect x="74" y="25" width="13" height="39" rx="5" fill="#3A86FF"/><rect x="4" y="33" width="9" height="23" rx="4" fill="#8fb8ff"/><rect x="87" y="33" width="9" height="23" rx="4" fill="#8fb8ff"/></g><circle class="a-st s1" cx="26" cy="86" r="5" fill="#2FBF71"/><circle class="a-st s2" cx="42" cy="80" r="5" fill="#2FBF71"/><circle class="a-st s3" cx="58" cy="86" r="5" fill="#2FBF71"/><circle class="a-st s4" cx="74" cy="80" r="5" fill="#2FBF71"/></svg>',
 grafici:'<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="86" width="84" height="3.5" rx="1.75" fill="#4a4a4a"/><rect class="a-bar b1" x="15" y="52" width="16" height="34" rx="4" fill="#2FBF71"/><rect class="a-bar b2" x="42" y="36" width="16" height="50" rx="4" fill="#3A86FF"/><rect class="a-bar b3" x="69" y="60" width="16" height="26" rx="4" fill="#9B6BFF"/><polyline class="a-ln" points="12,40 36,24 58,32 86,12" pathLength="1" fill="none" stroke="#D4F03C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle class="a-dot" cx="86" cy="12" r="5.5" fill="#D4F03C"/></svg>'
};
$$('[data-art]').forEach(a=>{a.innerHTML=ARTS[a.dataset.art]});
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let view='dieta',firstRoute=true,tx='50%',ty='10%',enterTm=null;
document.addEventListener('click',e=>{const a=e.target.closest('.tabs a');if(a){const r=a.getBoundingClientRect();tx=Math.round(r.left+r.width/2)+'px';ty=Math.round(r.top+r.height/2)+'px'}},true);
/* passaggio animato: un cerchio scuro si apre dal pulsante toccato con il disegno della sezione */
function showTrans(v){
  if(reduced())return;
  const t=$('#trans');t.classList.remove('on');void t.offsetWidth;
  t.style.setProperty('--x',tx);t.style.setProperty('--y',ty);
  t.querySelector('.tart').innerHTML=ARTS[v];t.querySelector('.tname').textContent=TITLES[v];
  t.classList.add('on');clearTimeout(showTrans.tm);showTrans.tm=setTimeout(()=>t.classList.remove('on'),950);
  tx='50%';ty='10%';
}
function route(){
  const h=location.hash.slice(1),prev=view;view=VIEWS.includes(h)?h:'dieta';
  if(!firstRoute&&prev!==view)showTrans(view);
  VIEWS.forEach(v=>{$('#v-'+v).hidden=v!==view;const a=$(`.tabs a[data-t="${v}"]`);if(v===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const s=$('#hsub');s.textContent=SUBS[view];s.classList.remove('swap');void s.offsetWidth;s.classList.add('swap');
  const sec=$('#v-'+view);
  if(!firstRoute)enterSec(sec);
  else if(!reduced()){const v0=view;setTimeout(()=>{if(view===v0){enterSec(sec);render()}},1550)}
  scrollTo(0,0);render();firstRoute=false;
}
function enterSec(sec){
  $$('.band').forEach(b=>b.classList.remove('enter'));if(reduced())return;
  void sec.offsetWidth;sec.classList.add('enter');clearTimeout(enterTm);enterTm=setTimeout(()=>sec.classList.remove('enter'),1700);
}
/* numeri che salgono da zero quando entri in una sezione */
function countUp(root){
  if(reduced())return;
  root.querySelectorAll('[data-n]').forEach(b=>{
    const n=+b.dataset.n,d=+(b.dataset.dec||0),t0=performance.now()+450,dur=900;
    const step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/dur)),e=1-Math.pow(1-p,3);b.textContent=it(n*e,d);if(p<1)requestAnimationFrame(step)};
    b.textContent=it(0,d);requestAnimationFrame(step);
  });
}
const entering=id=>{const s=$(id);return s&&s.classList.contains('enter')};
/* coriandoli colorati quando aggiungi qualcosa */
function burst(el,cols){
  if(!el||reduced())return;
  const r=el.getBoundingClientRect();if(!r.width)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<14;i++){const d=document.createElement('span');d.className='burst';const s=6+Math.random()*8;d.style.cssText=`left:${cx-s/2}px;top:${cy-s/2}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]}`;document.body.appendChild(d);
    const a=Math.PI*2*i/14+Math.random()*.4,dist=46+Math.random()*44;
    d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) scale(.3)`,opacity:0}],{duration:700,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>d.remove()}
}
const BRAND=['#2FBF71','#3A86FF','#9B6BFF','#D4F03C'];
addEventListener('hashchange',route);
const layers=[];
function openLayer(el){
  el.hidden=false;layers.push(el);document.body.classList.add('noscroll');
  try{history.pushState({lv:layers.length},'')}catch(e){}
  if(el.matches('.settings,.doc'))requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('open')));
}
function hideLayer(el){
  if(el.matches('.settings,.doc')){el.classList.remove('open');setTimeout(()=>{if(!layers.includes(el))el.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:420);if(el.id==='settings')render()}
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
document.addEventListener('click',e=>{const b=e.target.closest('[data-day] [data-d]');if(!b)return;const n=+b.dataset.d,old=cur;if(n===0){openDay();return}cur=n===0?today():addD(cur,n);if(cur>today())cur=today();render();
  if(cur!==old&&!reduced())['#dsum','#meals','#stepsb','#alist'].forEach(id=>{const el=$(id);el.classList.remove('sl','sr');void el.offsetWidth;el.classList.add(cur>old?'sr':'sl')})});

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
  return `<svg viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="${r}"/><circle class="fg" cx="66" cy="66" r="${r}" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" style="--c0:${c}"/></svg>`;
}
const MEALS=[['colazione','Colazione'],['pranzo','Pranzo'],['cena','Cena'],['spuntino','Spuntini']];
function renderDieta(){
  setupBox('#setup-d');
  const d=peek(cur),eat=eaten(cur),ex=exKcal(cur);
  const sum=$('#dsum');
  if(ready()){
    const w=weightAt(cur),p=plan(w,cur),bud=p.budget+(P.eat?ex:0),left=bud-eat,mt=macroTargets(bud,w);
    sum.classList.toggle('over',left<0);
    sum.innerHTML=`<div class="ring">${ring(eat,bud,'var(--green)')}<div class="in"><b data-n="${Math.abs(r0(left))}">${it(Math.abs(r0(left)))}</b><small>${left>=0?'kcal restano':'kcal oltre'}</small></div></div>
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
  if(entering('#v-dieta'))countUp(sum);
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
  $('#stepsb').innerHTML=`<div class="ring">${ring(n,10000,'var(--blue)')}<div class="in"><b data-n="${n}">${n?it(n):'0'}</b><small>passi</small></div></div>
    <div><h3>${svgI('steps')}Passi del giorno</h3>
    ${n&&ready()?`<div class="kv"><span>Distanza</span><b>${it(stepsKm(n),1)} km</b></div><div class="kv"><span>Calorie in più</span><b>+${it(r0(stepKcal(cur)))} kcal</b></div>`:`<p class="hint">Tutti i passi della giornata, anche al lavoro: li trovi nel contapassi del telefono o dello smartwatch.</p>`}
    </div>
    <form class="srow2 full" id="stepsf" autocomplete="off"><input type="number" id="stepsv" inputmode="numeric" min="0" max="100000" step="1" placeholder="Passi di oggi, es. 12000" value="${n||''}" aria-label="Passi del giorno"><button type="submit">${n?'Aggiorna':'Salva'}</button></form>
    ${stepsAutoRow()}
    ${n?`<p class="hint full">Il budget di questo giorno usa i tuoi passi al posto del livello di attività della scheda. Se il contapassi conta anche i passi di un allenamento segnato qui sotto, togli quell'allenamento o i suoi passi.</p>`:''}`;
  if(entering('#v-allenamenti'))countUp($('#stepsb'));
  $('#aday').textContent=d.a.length?`${it(r0(tot))} kcal · ${it(mins)} min`:'';
  $('#alist').innerHTML=d.a.length?d.a.map(a=>`<div class="row arow" data-id="${esc(a.id)}">${icon(a.icon)}<span class="nm">${esc(a.name)}<small>${it(num(a.min))} min · intensità ${INT[a.int]||'media'}${num(a.watch)>0?' · dallo smartwatch':''}</small></span><span class="kc">${it(r0(actKcal(a,w)))} kcal</span><button type="button" class="del" data-del-act aria-label="Togli ${esc(a.name)}">×</button></div>`).join(''):'<div class="empty">Nessun allenamento in questo giorno. Conto solo le calorie in più rispetto allo stare fermi.</div>';
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='stepsf')return;e.preventDefault();
  const v=Math.round(num($('#stepsv').value));if(v<0||v>100000){$('#stepsv').focus();return}
  const dd=day(cur),prev=dd.steps,prevS=dd.stepsSrc;if(v>0){dd.steps=v;dd.stepsSrc='man'}else{delete dd.steps;delete dd.stepsSrc}saveLog();render();if(v>0)burst($('#stepsb .ring'),['#3A86FF','#8fb8ff','#2FBF71']);
  toast(v?`Passi salvati: ${it(v)}${ready()?` · +${it(r0(stepKcal(cur)))} kcal`:''}`:'Passi tolti',()=>{if(prev)dd.steps=prev;else delete dd.steps;if(prevS)dd.stepsSrc=prevS;else delete dd.stepsSrc;saveLog();render()});
});
function render(){
  renderDaybars();
  if(view==='dieta')renderDieta();
  if(view==='allenamenti')renderAllen();
  if(view==='grafici')renderCharts();
  renderDayCards();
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

