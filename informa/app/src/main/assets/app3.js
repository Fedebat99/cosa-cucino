/* InForma: seguito di app.js (stesso ambito: vedi index.html) */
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
  closeLayers(1);render();toast(`${a.name}: ${it(r0(actKcal(a,weightAt(cur))))} kcal`);setTimeout(()=>burst($('#addact'),['#3A86FF','#8fb8ff','#D4F03C']),120);
});

/* ---------- grafici ---------- */
let range=store.get('if-range',30);
$('#range').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;range=+b.dataset.r;store.set('if-range',range);renderCharts()});
const SV=(w,h,inner)=>`<svg viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;
function niceMax(v){if(v<=0)return 100;const p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return (n<=1.2?1.2:n<=1.5?1.5:n<=2?2:n<=2.5?2.5:n<=3?3:n<=4?4:n<=5?5:n<=6?6:n<=8?8:10)*p}
const shortD=d=>pd(d).toLocaleDateString('it-IT',{day:'numeric',month:'short'}).replace('.','');
/* grafico a barre con linea di riferimento facoltativa */
function bars(id,dates,vals,col,ref,unit,tipFn,stack,refCol){
  const W0=340,H0=170,L=34,B=22,T=8,R=6,cw=W0-L-R,ch=H0-T-B;
  const mx=niceMax(Math.max(...vals.map((v,i)=>v+(stack?stack[i]:0)),...(ref||[]).filter(Boolean),1));
  const n=dates.length,bw=cw/n,gap=n>40?0.15:n>14?0.25:0.35;
  let g='';
  for(let i=0;i<=4;i++){const y=T+ch-ch*i/4;g+=`<line class="grid" x1="${L}" x2="${W0-R}" y1="${y}" y2="${y}"/><text class="axis" x="${L-5}" y="${y+3.5}" text-anchor="end">${(v=>mx>=2000&&v?it(v/1000,v%1000?1:0)+'k':it(r0(v)))(mx*i/4)}</text>`}
  vals.forEach((v,i)=>{const s2=stack?stack[i]:0,h=ch*v/mx,h2=ch*s2/mx,x=L+i*bw+bw*gap/2,bwi=Math.max(1,bw*(1-gap)),rx=Math.min(4,bwi/2);
    g+=`<g class="bar" data-i="${i}" style="--i:${i}">${s2?`<rect x="${x}" y="${T+ch-h-h2}" width="${bwi}" height="${h2}" rx="${rx}" fill="#8fb8ff"/>`:''}<rect x="${x}" y="${T+ch-h}" width="${bwi}" height="${Math.max(0,h)}" rx="${rx}" fill="${col}"/></g>`});
  if(ref){const pts=ref.map((v,i)=>v?`${L+i*bw+bw/2},${T+ch-ch*v/mx}`:null);let seg=[],paths=[];pts.forEach(p=>{if(p)seg.push(p);else{if(seg.length)paths.push(seg);seg=[]}});if(seg.length)paths.push(seg);
    paths.forEach(s=>{g+=s.length>1?`<polyline class="lim fadein" points="${s.join(' ')}" stroke="${refCol||'var(--ink)'}"${refCol?' stroke-dasharray="0" stroke-width="2.4"':''}/>`:`<circle cx="${s[0].split(',')[0]}" cy="${s[0].split(',')[1]}" r="${refCol?3:2}" fill="${refCol||'var(--ink)'}"/>`})}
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
    if(s.dots)s.pts.forEach((p,i)=>{g+=`<circle class="dotin" style="--i:${i}" cx="${X(p[0])}" cy="${Y(p[1])}" r="2.6" fill="${s.col}" opacity=".45"/>`});
    else g+=`<polyline class="${s.dash?'fadein':'draw'}"${s.dash?'':' pathLength="1"'} points="${s.pts.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${s.col}" stroke-width="${s.w||2.4}" stroke-linejoin="round" stroke-linecap="round"${s.dash?` stroke-dasharray="${s.dash}"`:''}/>`});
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
  /* 1b: mangiate e bruciate */
  {const el=$('#cB');
   if(!ready())el.innerHTML='<h3>Mangiate e bruciate</h3><div class="nodata">Compila la scheda tecnica per vedere quante calorie bruci ogni giorno.</div>';
   else{const bv=dates.map(burned),ld=dates.filter(hasFood),bAvg=bv.reduce((s,v)=>s+v,0)/range;
    const balT=ld.reduce((s,d)=>s+eaten(d)-burned(d),0),balA=ld.length?balT/ld.length:0;
    el.innerHTML=`<h3>Mangiate e bruciate</h3><p class="sub">Bruciate = metabolismo e vita quotidiana + passi + allenamenti${dates.includes(today())?' (oggi: fino a quest\'ora)':''}</p>
    <div class="big"><div><b>${it(r0(bAvg))}</b><span>bruciate al giorno</span></div>${ld.length?`<div><b style="color:${balA>0?'var(--amber)':'var(--green)'}">${balA>0?'+':''}${it(r0(balA))}</b><span>bilancio medio</span></div><div><b>${balT>0?'+':''}${it(balT/KCAL_KG,1)}</b><span>kg nel periodo, circa</span></div>`:''}</div>
    <div class="tip">Tocca una barra per i dettagli</div><div class="plot"></div>
    <div class="legend"><span><i style="background:var(--green)"></i>mangiate</span><span><i style="background:var(--amber)"></i>bruciate</span></div>
    <div class="note">Il bilancio conta solo i giorni in cui hai segnato i pasti. Sotto la linea arancione sei in deficit.</div>`;
    bars('#cB',dates,dates.map(d=>hasFood(d)?eaten(d):0),'var(--green)',bv,'kcal',i=>{const d=dates[i],b=burnInfo(d);return `${dayName(d)} ${shortD(d)}: ${hasFood(d)?it(r0(eaten(d)))+' mangiate':'pasti non segnati'} \u00b7 ${it(r0(b.tot))} bruciate (metabolismo ${it(r0(b.base))}, passi ${it(r0(b.stepK))}, allenamenti ${it(r0(b.ex))})`},null,'var(--amber)');}}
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
  closeLayers(1);render();setTimeout(()=>burst($('#addw'),['#9B6BFF','#D4F03C','#2FBF71']),120);toast(`Peso salvato: ${it(v,1)} kg`,()=>{if(prev)W[today()]=prev;else delete W[today()];saveW();P.peso=weightAt(today());saveP();render()});
});

/* ---------- impostazioni ---------- */
function openSettings(){fillSettings();if(!ready())setFold('prof',true);openLayer($('#settings'));$('#settings .st-body').scrollTop=0;$('#settings .st-head').classList.remove('shadow')}
/* cartelle apribili */
function setFold(k,open){
  const f=$(`.fold[data-fold="${k}"]`);if(!f)return;f.classList.toggle('open',open);
  f.querySelector('.fold-h').setAttribute('aria-expanded',String(open));f.querySelector('.fold-b').inert=!open;
}
$$('.fold').forEach(f=>{f.querySelector('.fold-b').inert=true});
document.addEventListener('click',e=>{
  const h=e.target.closest('.fold-h');if(!h)return;const f=h.closest('.fold'),open=!f.classList.contains('open');setFold(f.dataset.fold,open);
  if(open)setTimeout(()=>{const b=$('#settings .st-body'),r=f.getBoundingClientRect(),br=b.getBoundingClientRect();if(r.bottom>br.bottom-20)b.scrollBy({top:Math.min(r.top-br.top-12,r.bottom-br.bottom+40),behavior:'smooth'})},300);
});
$$('.st-body').forEach(b=>b.addEventListener('scroll',e=>{const h=e.target.parentElement.querySelector('.st-head');if(h)h.classList.toggle('shadow',e.target.scrollTop>4)},{passive:true}));
function foldSums(){
  $('#fs-prof').textContent=ready()?`${P.sex==='m'?'Uomo':'Donna'} · ${it(num(P.eta))} anni · ${it(weightAt(today()),1)} kg · budget ${it(r0(plan(weightAt(today()),null,typBase(habits(),weightAt(today()))).budget))} kcal`:'Da compilare: serve per tutti i calcoli';
  $('#fs-notif').textContent=NT.on?`Attiva · ${NT.style==='testo'?'semplice':'due sfere'}`:'Spenta';
  $('#fs-ai').textContent=getKey()?'Chiave inserita':'Da configurare';
  const fc=$('#fs-cc');if(fc)fc.textContent=!AND?'Nell\'app installata':CCD&&CCD.ok?'Collegata: magazzino e lista della spesa':'Da collegare';
}
$('#opengear').addEventListener('click',openSettings);
document.addEventListener('click',e=>{if(e.target.closest('[data-sclose]'))closeLayers(1)});
function segSet(sel,v){$$(sel+' button').forEach(b=>b.setAttribute('aria-pressed',String(String(b.dataset.v)===String(v))))}
function fillSettings(){
  const f=$('#pform');['eta','alt','peso','bf','bmr'].forEach(k=>{f[k].value=P[k]??''});
  $('#gform').target.value=P.target??'';segSet('#psex',P.sex);segSet('#ppal',P.pal);segSet('#pgoal',P.goal);segSet('#prate',P.rate);
  $('#peat').checked=!!P.eat;if($('#paisave'))$('#paisave').checked=aiSave();$('#pkey').value=getKey();$('#pkeymsg').textContent='';renderPlanBox();fillRes();renderNotif();renderLists();renderCC();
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
  $$('#prate button').forEach(b=>{b.firstChild.textContent=b.dataset.v.replace('.',',')+' kg'});renderNPrev();
  foldSums();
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
  foldSums();
});
/* backup */
const KEYS=['if-prof','if-log','if-w','if-cf','if-rec','if-lastact','if-range','if-plan','if-notif','if-link'];
document.addEventListener('click',async e=>{if(!e.target.closest('#bexp'))return;
  const data={app:'InForma',v:1,data:Object.fromEntries(KEYS.map(k=>[k,store.get(k,null)]))};const txt=JSON.stringify(data);
  try{await navigator.clipboard.writeText(txt);toast('Backup copiato: incollalo in una nota o in una chat')}
  catch(e){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Backup copiato')}catch(e2){toast('Non sono riuscito a copiare')}ta.remove()}
});
document.addEventListener('click',e=>{if(e.target.closest('#bimp')){$('#imptxt').value='';openLayer($('#sh-imp'))}});
$('#impok').addEventListener('click',()=>{
  try{const j=JSON.parse($('#imptxt').value.trim());if(j.app!=='InForma'||!j.data)throw 0;
    KEYS.forEach(k=>{if(j.data[k]!=null)store.set(k,j.data[k])});location.reload();
  }catch(e){toast('Questo testo non è un backup di InForma')}
});
/* ---------- notifica delle calorie di oggi ---------- */
/* consumate finora = metabolismo e movimento di base fino a quest'ora + passi + allenamenti di oggi */
function todayStatus(){
  const t=today(),w=weightAt(t),m=meas(),f=m?m.factor:1,ok=ready();
  const base=ok?(hasSteps(t)?bmr(w)*PAL_SED:bmr(w)*num(P.pal))*f:0,stepK=ok?stepKcal(t)*f:0,ex=ok?exKcal(t):0;
  const now=new Date(),frac=(now.getHours()*60+now.getMinutes())/1440;
  return {date:t,eaten:eaten(t),budget:ok?dayBudget(t):0,base,stepK,ex,steps:steps(t),burned:base*frac+stepK+ex,ready:ok,
    stepsOff:num(peek(t).stepsOff),bmrF:ok?bmr(w)*f:0,pal:num(P.pal),kmStep:ok?stride()/1000:0,w,f,stepsMan:peek(t).stepsSrc==='man'};
}
let syncTm=null;
function syncStatus(){
  clearTimeout(syncTm);
  syncTm=setTimeout(()=>{if(!AND||!AND.setStatus)return;const s=todayStatus();try{AND.setStatus(JSON.stringify({...s,on:!!NT.on,style:NT.style}))}catch(e){}},250);
}
const saveNT=()=>{store.set('if-notif',NT);syncStatus();renderNotif();foldSums()};
const notifState=()=>{try{return AND&&AND.notif?AND.notif():'preview'}catch(e){return 'preview'}};
let wantOn=false;
function renderNotif(){
  const st=notifState(),blocked=st==='no';
  $('#non').checked=!!NT.on&&!blocked;
  $('#nstate').textContent=blocked?'Le notifiche di InForma sono bloccate nel telefono':NT.on?'Attiva: resta nella tendina e si aggiorna da sola':'Resta nella tendina e si aggiorna da sola';
  const note=$('#nnote');
  if(blocked){note.hidden=false;$('#nnote-t').textContent='Per vedere la notifica, consenti le notifiche di InForma nelle impostazioni del telefono.';$('#nnote-b').hidden=false}
  else if(st==='preview'&&NT.on){note.hidden=false;$('#nnote-t').textContent='Questa è l\'anteprima: la notifica comparirà nella tendina dell\'app installata.';$('#nnote-b').hidden=true}
  else note.hidden=true;
  $$('#nstyle [data-ns]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ns===NT.style)));
  renderNPrev();
}
/* anteprima delle due notifiche con i numeri di oggi */
function renderNPrev(){
  const s=todayStatus(),E=r0(s.eaten),B=r0(s.burned),T=r0(s.budget),L=T-E;
  const head='<span class="nh"><i></i>InForma</span>';
  const line=T>0?(L>=0?`Restano ${it(L)} kcal su ${it(T)}`:`Oltre di ${it(-L)} kcal su ${it(T)}`)+` · consumate ${it(B)}`:`Consumate ${it(B)}`;
  $('#npv-testo').innerHTML=`${head}<span class="nt" style="display:block">${it(E)} kcal mangiate oggi</span><span class="nx" style="display:block">${line}</span><span class="nb" style="display:block"><i style="width:${T>0?Math.min(100,E/T*100):0}%"></i></span>`;
  $('#npv-sfere').innerHTML=`${head}<span class="sph"><span style="display:grid;justify-items:center;gap:3px"><b class="g">${it(E)}</b><small>mangiate</small></span><span style="display:grid;justify-items:center;gap:3px"><b class="u">${it(B)}</b><small>consumate</small></span></span>`;
}
$('#non').addEventListener('change',e=>{
  const on=e.target.checked;
  if(!on){NT.on=false;saveNT();return}
  const st=notifState();
  if(st==='ok'||st==='preview'){NT.on=true;saveNT();if(AND)setTimeout(()=>burst($('#non').parentElement,['#2FBF71','#D4F03C','#3A86FF']),50);return}
  if(st==='ask'){wantOn=true;e.target.checked=false;try{AND.askNotif()}catch(err){}return}
  e.target.checked=false;renderNotif();
});
window.ifNotif=st=>{if(wantOn&&st==='ok'){NT.on=true;saveNT()}wantOn=false;renderNotif()};
$('#nnote-b').addEventListener('click',()=>{try{AND.openNotifSettings()}catch(e){}});
$('#nstyle').addEventListener('click',e=>{const b=e.target.closest('[data-ns]');if(!b)return;NT.style=b.dataset.ns;saveNT()});
$('#ntest').addEventListener('click',()=>{
  if(!AND){toast('Nell\'app installata la vedi subito nella tendina');return}
  const st=notifState();
  if(st==='ask'){wantOn=true;try{AND.askNotif()}catch(e){}return}
  if(st==='no'){renderNotif();toast('Prima consenti le notifiche di InForma');return}
  syncStatus();setTimeout(()=>{try{AND.testNotify()}catch(e){}},320);toast('Guarda nella tendina delle notifiche');
});

/* ---------- elenchi delle impostazioni: dati, aiuto, note legali ---------- */
const CHEV='<svg class="st-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const RIC={
  faq:'<path fill-rule="evenodd" d="M12 2.6a9.4 9.4 0 1 1 0 18.8 9.4 9.4 0 0 1 0-18.8Zm-.1 4.2c-1.9 0-3.3 1.1-3.5 2.9h2.2c.1-.7.6-1.1 1.3-1.1.8 0 1.3.5 1.3 1.1 0 .6-.3.9-1.1 1.4-.9.6-1.3 1.2-1.3 2.4v.5h2.1v-.4c0-.6.2-.9 1-1.4.9-.6 1.6-1.3 1.6-2.6 0-1.7-1.4-2.8-3.6-2.8Zm-.2 8.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/>',
  calc:'<path fill-rule="evenodd" d="M6 2.5h12A1.5 1.5 0 0 1 19.5 4v16a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5ZM7.5 5v4h9V5Zm0 6.5v2h2v-2Zm3.5 0v2h2v-2Zm3.5 0v2h2v-2Zm-7 3.5v2h2v-2Zm3.5 0v2h2v-2Zm3.5 0v2h2v-2Z"/>',
  contatti:'<path fill-rule="evenodd" d="M3 5.5h18v13H3Zm2.3 2.2V16h13.4V7.7L12 12.4Zm1.6-.1L12 11.1l5.1-3.5Z"/>',
  terms:'<path fill-rule="evenodd" d="M6 2.5h8.5L19 7v14.5H6Zm2.5 7v1.8h8V9.5Zm0 3.6v1.8h8v-1.8Zm0 3.6v1.8h5.5v-1.8Z"/>',
  privacy:'<path fill-rule="evenodd" d="M7.6 10V7.6a4.4 4.4 0 0 1 8.8 0V10H18v11H6V10Zm2.3 0h4.2V7.6a2.1 2.1 0 0 0-4.2 0Zm2.1 3.4a1.5 1.5 0 0 0-.9 2.7v1.7h1.8v-1.7a1.5 1.5 0 0 0-.9-2.7Z"/>',
  ai:'<path d="M11 2.5 13.2 9l6.3 2.2-6.3 2.2L11 20l-2.2-6.6L2.5 11.2 8.8 9Z"/><path d="M18.5 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
  salute:'<path d="M9.4 3h5.2v6.4H21v5.2h-6.4V21H9.4v-6.4H3V9.4h6.4Z"/>',
  perms:'<path fill-rule="evenodd" d="M12 2.4 20 5.5v6c0 5-3.4 8.7-8 10.1-4.6-1.4-8-5.1-8-10.1v-6Zm3.6 6.4-4.5 4.6-2.3-2.3-1.4 1.4 3.7 3.7 5.9-6Z"/>',
  lic:'<path d="M4 4.5h6a2.6 2.6 0 0 1 2 1 2.6 2.6 0 0 1 2-1h6v14h-6a2.4 2.4 0 0 0-2 1 2.4 2.4 0 0 0-2-1H4Z"/>',
  wipe:'<path d="M9 2.8h6l1 1.7h4.2v2.6H3.8V4.5H8Zm-3.6 5.7h13.2l-1 13H6.4Z"/>',
  copy:'<path d="M8 2.5h11.5V17H8Z" opacity=".55"/><path d="M4.5 6.5H16V21H4.5Z"/>',
  paste:'<path fill-rule="evenodd" d="M8.5 3h7v2H19v16.5H5V5h3.5Zm1.5 1.5v2h4v-2Zm-2 7h8V13H8Zm0 3.5h8v1.5H8Z"/>',
  view:'<path fill-rule="evenodd" d="M12 5c5 0 8.6 4.2 9.6 7-1 2.8-4.6 7-9.6 7S3.4 14.8 2.4 12C3.4 9.2 7 5 12 5Zm0 3.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/>',
  up:'<path d="M12 3 6 9.2h4V16h4V9.2h4Z"/><path d="M4 18h16v3H4Z"/>',
  go:'<path d="M14 3.5h6.5V10h-2.2V7.3l-7.4 7.4-1.6-1.6 7.4-7.4H14Z"/><path d="M4 6h7v2.2H6.2v9.6h9.6V13H18v7H4Z"/>',
  del:'<path d="M9 2.8h6l1 1.7h4.2v2.6H3.8V4.5H8Zm-3.6 5.7h13.2l-1 13H6.4Z"/>'
};
const row=(ic,c,g,t,sub,attr,danger)=>`<button type="button" class="st-row st-link${danger?' danger':''}" ${attr}><span class="st-ic" style="--c:${c};--g:${g}" aria-hidden="true"><svg viewBox="0 0 24 24">${RIC[ic]}</svg></span><span class="st-txt"><b>${t}</b><span>${sub}</span></span>${CHEV}</button>`;
function renderLists(){
  $('#datagroup').innerHTML=row('copy','var(--blue)','#fff','Copia un backup','Tutti i dati come testo, da incollare dove vuoi','id="bexp"')
    +row('paste','var(--green)','#06210f','Ripristina un backup','Incolla il testo di un backup','id="bimp"')
    +row('wipe','var(--red)','#fff','Elimina tutti i miei dati','Cancella tutto da questo telefono','data-doc="wipe"',true);
  $('#helpgroup').innerHTML=row('faq','var(--lime)','#141a00','Domande frequenti','Le risposte ai dubbi più comuni','data-doc="faq"')
    +row('calc','var(--green)','#06210f','Come calcolo i tuoi numeri','Metabolismo, passi, allenamenti e proiezioni','data-doc="calc"')
    +row('contatti','#3a8f6b','#fff','Contatti','Domande, segnalazioni, richieste sui dati','data-doc="contatti"');
  $('#legalgroup').innerHTML=row('terms','#5b6b8a','#fff','Termini e condizioni','Le regole d\'uso dell\'app','data-doc="terms"')
    +row('privacy','var(--blue)','#fff','Informativa sulla privacy','Quali dati usiamo e perché (GDPR)','data-doc="privacy"')
    +row('ai','var(--violet)','#fff','Intelligenza artificiale','Come e dove usiamo l\'AI','data-doc="ai"')
    +row('salute','var(--red)','#fff','Salute e sicurezza','Avvertenze importanti','data-doc="salute"')
    +row('perms','#8a8580','#fff','Permessi dell\'app','A cosa servono','data-doc="perms"')
    +row('lic','#8a8580','#fff','Licenze e crediti','Caratteri, librerie, dati e marchi','data-doc="lic"')
    +row('wipe','var(--red)','#fff','Elimina tutti i miei dati','Cancella tutto da questo telefono','data-doc="wipe"',true);
}

/* ---------- documenti ---------- */
function docHTML(x){
  const d=window.IFDEV||{};
  return String(x).split('{{NOME}}').join(d.nome?esc(d.nome):'<span class="phd">[nome dello sviluppatore]</span>')
    .split('{{EMAIL}}').join(d.email?`<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`:'<span class="phd">[email di contatto]</span>')
    .split('{{CITTA}}').join(d.citta?', '+esc(d.citta):'').split('{{DATA}}').join(esc(window.IFDOCS_DATE||''));
}
function openDoc(k){
  const D=(window.IFDOCS||{})[k];if(!D)return;
  $('#doc-t').textContent=D.t;
  $('#docin').innerHTML=D.items?(D.search?'<input type="search" class="faq-q" id="faqq" placeholder="Cerca una domanda" aria-label="Cerca tra le domande">':'')
    +`<div class="faqs">${D.items.map(([q,a])=>`<details class="faq"><summary>${esc(q)}</summary><div>${docHTML(a)}</div></details>`).join('')}</div><p class="faq-none" id="faqnone" hidden>Nessuna domanda trovata. Scrivici dai Contatti.</p>`
    :docHTML(D.html);
  $('#docbody').scrollTop=0;$('#doc .st-head').classList.remove('shadow');
  if(!layers.includes($('#doc')))openLayer($('#doc'));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(b){e.preventDefault();openDoc(b.dataset.doc)}});
$('#docin').addEventListener('input',e=>{
  if(e.target.id!=='faqq')return;const q=norm(e.target.value);let n=0;
  $$('#docin .faq').forEach(d=>{const ok=!q||norm(d.textContent).includes(q);d.hidden=!ok;if(ok)n++;if(q&&ok&&norm(d.querySelector('summary').textContent).includes(q))d.open=true});
  $('#faqnone').hidden=n>0;
});
let wipeTm=null;
$('#docin').addEventListener('click',e=>{
  const b=e.target.closest('#wipebtn');if(!b)return;
  if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent='Tocca di nuovo per confermare';$('#wipehint').textContent='Attenzione: non si può annullare.';
    clearTimeout(wipeTm);wipeTm=setTimeout(()=>{b.classList.remove('arm');b.textContent='Elimina tutti i miei dati';$('#wipehint').textContent=''},5000);return}
  clearTimeout(wipeTm);b.disabled=true;
  try{localStorage.clear()}catch(err){}
  try{if(AND&&AND.wipe)AND.wipe()}catch(err){}
  $('#wipehint').textContent='Dati eliminati. Riavvio l\'app…';
  setTimeout(()=>{location.replace(location.href.split('#')[0])},900);
});

