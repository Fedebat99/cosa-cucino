{
/* Se l'app è solo tua, puoi scrivere qui la tua chiave Gemini tra le virgolette:
   così non dovrai inserirla nell'app. Attenzione: chi vede il codice può leggerla. */
const CHIAVE_PREDEFINITA="";

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const fmt=n=>{const r=Math.round(n*10)/10;return String(r).replace('.',',')};
const PLATE='<svg aria-hidden="true" viewBox="540 200 1500 1040"><g class="fork" fill="#FFFFFF"><rect x="597" y="334" width="124" height="256" rx="24"/><rect x="635" y="560" width="48" height="545" rx="24"/></g><g fill="#0A0A0A"><rect x="621" y="300" width="14" height="190" rx="7"/><rect x="683" y="300" width="14" height="190" rx="7"/></g><path class="knife" d="M1980 360 V1081 a24 24 0 0 1 -48 0 V765 h-19 a24 24 0 0 1 -24 -24 V405 a71 71 0 0 1 67 -71 a24 24 0 0 1 24 26 Z" fill="#FFFFFF"/><circle cx="1288" cy="719" r="477" fill="#FFFFFF"/><circle cx="1288" cy="719" r="279" fill="#E3E3E3"/><g class="orbit"><circle cx="1608" cy="356" r="119" fill="#0A0A0A"/><circle cx="1608" cy="356" r="99" fill="#F4B6C6"/></g></svg>';
const POT='<svg aria-hidden="true" class="potsvg" viewBox="780 160 1016 1110"><path d="M966 896 H1610 A322 322 0 0 1 966 896 Z" fill="#E3170A"/><rect x="836" y="896" width="110" height="67" rx="14" fill="#E3170A"/><rect x="1630" y="896" width="110" height="67" rx="14" fill="#E3170A"/><circle class="b b1" cx="1288" cy="724" r="129" fill="#FFD900"/><circle class="b b2" cx="1288" cy="455" r="86" fill="#F0A21A"/><circle class="b b3" cx="1288" cy="263" r="54" fill="#F4B6C6"/></svg>';
const ARTS={spesa:'<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M66 100 V62 Q66 30 100 30 Q134 30 134 62 V100" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/><g class="k1"><circle cx="70" cy="78" r="26" fill="#FFD900"/></g><g class="k2"><circle cx="118" cy="62" r="32" fill="#E3170A"/></g><g class="k3"><circle cx="156" cy="82" r="18" fill="#F4B6C6"/></g><path d="M30 96 H170 L156 176 Q154 186 144 186 H56 Q46 186 44 176 Z" fill="#FFFFFF"/><path d="M36 120 H164 L161.6 134 H38.4 Z" fill="#F0A21A"/></svg>',magazzino:'<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="22" y="96" width="156" height="9" rx="4.5" fill="#FFFFFF"/><rect x="22" y="166" width="156" height="9" rx="4.5" fill="#FFFFFF"/><g class="j1"><rect x="34" y="46" width="34" height="50" rx="9" fill="#FFD900"/><rect x="38" y="38" width="26" height="10" rx="5" fill="#FFFFFF"/></g><g class="j2"><circle cx="96" cy="78" r="18" fill="#F0A21A"/></g><g class="j3"><rect x="126" y="56" width="40" height="40" rx="10" fill="#F4B6C6"/><rect x="132" y="48" width="28" height="10" rx="5" fill="#FFFFFF"/></g><g class="j4"><rect x="36" y="124" width="46" height="42" rx="10" fill="#E3170A"/><rect x="44" y="116" width="30" height="10" rx="5" fill="#FFFFFF"/></g><g class="j5"><circle cx="108" cy="151" r="15" fill="#FFD900"/><circle cx="138" cy="151" r="15" fill="#F0A21A"/></g><g class="j6"><circle cx="165" cy="155" r="10" fill="#F4B6C6"/></g></svg>',crea:'<svg aria-hidden="true" viewBox="780 160 1016 1110"><path d="M966 896 H1610 A322 322 0 0 1 966 896 Z" fill="#E3170A"/><rect x="836" y="896" width="110" height="67" rx="14" fill="#E3170A"/><rect x="1630" y="896" width="110" height="67" rx="14" fill="#E3170A"/><circle class="b b1" cx="1288" cy="724" r="129" fill="#FFD900"/><circle class="b b2" cx="1288" cy="455" r="86" fill="#F0A21A"/><circle class="b b3" cx="1288" cy="263" r="54" fill="#F4B6C6"/></svg>',salvate:'<svg aria-hidden="true" viewBox="900 340 780 760"><rect class="pg1" x="946" y="596" width="320" height="462" rx="40" fill="#FFFFFF"/><rect class="pg2" x="1310" y="596" width="321" height="462" rx="40" fill="#FFFFFF"/><path class="heart" d="M1157 704 L1010 505 A88 88 0 0 1 1157 420 A88 88 0 0 1 1304 505 Z" fill="#F4B6C6"/><circle class="d1" cx="1417" cy="520" r="44" fill="#E3170A"/><circle class="d2" cx="1524" cy="467" r="42" fill="#FFD900"/></svg>'};
const MEAL_ICONS={colazione:'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="70" cy="30" r="18" fill="#FFD900"/><rect x="18" y="44" width="46" height="40" rx="12" fill="#FFFFFF"/><rect x="58" y="52" width="16" height="22" rx="8" fill="none" stroke="#FFFFFF" stroke-width="7"/><circle cx="41" cy="46" r="17" fill="#F0A21A"/></svg>',spuntino:'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="58" r="30" fill="#E3170A"/><path d="M52 30 C54 14 68 10 76 12 C74 24 64 30 52 30 Z" fill="#FFD900"/><rect x="47" y="20" width="6" height="16" rx="3" fill="#FFFFFF"/></svg>',antipasto:'<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="10" y="58" width="80" height="16" rx="8" fill="#FFFFFF"/><circle cx="28" cy="46" r="12" fill="#E3170A"/><circle cx="50" cy="44" r="14" fill="#FFD900"/><circle cx="72" cy="46" r="12" fill="#F4B6C6"/><rect x="48" y="16" width="4" height="20" rx="2" fill="#FFFFFF"/></svg>',primo:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 50 H88 A38 38 0 0 1 12 50 Z" fill="#F0A21A"/><circle cx="38" cy="42" r="11" fill="#FFD900"/><circle cx="56" cy="38" r="13" fill="#FFD900"/><circle cx="70" cy="45" r="8" fill="#FFD900"/><circle cx="48" cy="26" r="7" fill="#E3170A"/></svg>',secondo:'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="38" fill="#FFFFFF"/><circle cx="44" cy="54" r="20" fill="#E3170A"/><circle cx="68" cy="40" r="8" fill="#FFD900"/><circle cx="66" cy="66" r="6" fill="#F4B6C6"/></svg>',contorno:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 54 H86 A36 36 0 0 1 14 54 Z" fill="#FFFFFF"/><ellipse cx="36" cy="40" rx="16" ry="9" transform="rotate(-25 36 40)" fill="#FFD900"/><ellipse cx="62" cy="38" rx="16" ry="9" transform="rotate(25 62 38)" fill="#F4B6C6"/><circle cx="50" cy="46" r="8" fill="#E3170A"/></svg>',dolce:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 78 L82 78 Q86 78 84 74 L56 30 Q50 22 44 30 L16 74 Q14 78 18 78 Z" fill="#F4B6C6"/><rect x="16" y="78" width="68" height="8" rx="4" fill="#FFFFFF"/><circle cx="50" cy="22" r="9" fill="#E3170A"/></svg>'};
const SUBS={spesa:'Compra solo quello che serve.',magazzino:'Sai sempre cosa hai in casa.',crea:'Un\'idea nuova, con quello che hai.',salvate:'Le ricette che ami, sempre pronte.'};
const TITLES={spesa:'Lista della spesa',magazzino:'Il mio magazzino',crea:'Crea ricette',salvate:'Ricette salvate'};
const emptyArt=t=>`<div class="emptyart"><div class="pl">${PLATE}</div><p>${t}</p></div>`;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- stato ---------- */
let mag=store.get('cc-mag',null);
if(!Array.isArray(mag))mag=[{id:uid(),n:'uova',q:6,u:'pz'},{id:uid(),n:'zucchine',q:400,u:'g'},{id:uid(),n:'parmigiano',q:150,u:'g'},{id:uid(),n:'pasta',q:500,u:'g'},{id:uid(),n:'latte',q:1,u:'l'}];
let saved=store.get('cc-saved',[]);if(!Array.isArray(saved))saved=[];
const saveMag=()=>{store.set('cc-mag',mag);$('#c-mag').textContent=mag.length;usesLine();syncDaily()};

/* ---------- impostazioni: stato ---------- */
const AND=(()=>{try{return window.CCAndroid||null}catch(e){return null}})();
/* collegamento con InForma e widget: l'app Android tiene una copia di magazzino e spesa */
let shareT=null;
function syncShare(){
  if(!AND||!AND.setShare)return;clearTimeout(shareT);
  shareT=setTimeout(()=>{try{AND.setShare(JSON.stringify(mag.map(({id,n,q,u})=>({id,n,q,u}))),JSON.stringify(spesa.map(({n,q,u,ok})=>({n,q,u,ok:!!ok}))))}catch(e){}},300);
}
{const set0=store.set;store.set=(k,v)=>{set0(k,v);if(k==='cc-mag'||k==='cc-spesa')syncShare()}}
let useKcal=store.get('cc-usekcal',true)!==false;
let daily=store.get('cc-daily',null);if(!daily||typeof daily!=='object')daily={on:false,h:12,m:0};
const pad=n=>String(n).padStart(2,'0');
const todayStr=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
let syncT=null;
/* passa all'app Android tutto quello che serve per preparare il menu anche ad app chiusa */
function syncDaily(){
  if(!AND)return;clearTimeout(syncT);
  syncT=setTimeout(()=>{try{
    const ms=ordered(store.get('cc-models',null)||['gemini-2.5-flash-lite','gemini-2.5-flash']).slice(0,5);
    AND.saveDaily(JSON.stringify({on:!!daily.on&&aiOk,h:daily.h,m:daily.m,key:getKey(),models:JSON.stringify(ms),prompt:dailyPrompt()}));
  }catch(e){}},400);
}
/* consenso all'uso dell'intelligenza artificiale */
let aiOk=store.get('cc-aiok',false)===true;
/* gusti e allergie */
let pf=store.get('cc-pref',null);if(!pf||typeof pf!=='object')pf={};['all','no','si'].forEach(k=>{if(!Array.isArray(pf[k]))pf[k]=[]});
function prefsText(){
  const L=[];
  if(pf.all.length)L.push(`ALLERGIE E INTOLLERANZE (vincolo ASSOLUTO di sicurezza, prevale su tutte le altre regole): non usare MAI ${pf.all.join(', ')}, nemmeno come ingrediente secondario, derivato, condimento o guarnizione. Escludi anche i prodotti che li contengono (per esempio burro, formaggi e panna per il lattosio; pasta, pane e farina di frumento per il glutine; maionese per le uova). Se un ingrediente del magazzino li contiene, ignoralo.`);
  if(pf.no.length)L.push(`NON MI PIACCIONO, non usarli: ${pf.no.join(', ')}.`);
  if(pf.si.length)L.push(`MI PIACCIONO, preferiscili quando ha senso: ${pf.si.join(', ')}.`);
  return L.length?L.join('\n')+'\n':'';
}
const saveSaved=()=>{store.set('cc-saved',saved);$('#c-sav').textContent=saved.length};

/* ---------- schede ---------- */
const VIEWS=['spesa','magazzino','crea','salvate'];
let firstRoute=true,tx='50%',ty='10%';
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){const r=a.getBoundingClientRect();tx=Math.round(r.left+r.width/2)+'px';ty=Math.round(r.top+r.height/2)+'px'}},true);
function showTrans(v){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const t=$('#trans');t.classList.remove('on');void t.offsetWidth;
  t.style.setProperty('--x',tx);t.style.setProperty('--y',ty);
  t.querySelector('.tart').innerHTML=`<span class="art-${{spesa:'borsa',magazzino:'dispensa',crea:'pentola',salvate:'libro'}[v]}" style="display:block;width:100%;height:100%">${ARTS[v]}</span>`;
  t.querySelector('.tname').textContent=TITLES[v];
  t.classList.add('on');clearTimeout(showTrans.tm);showTrans.tm=setTimeout(()=>t.classList.remove('on'),950);
  tx='50%';ty='10%';
}
function route(){
  let h=location.hash.slice(1);
  if(h==='impostazioni'){history.replaceState(null,'','#magazzino');h='magazzino';setTimeout(openSettings,50)}
  const v=VIEWS.includes(h)?h:'magazzino';
  if(!firstRoute)showTrans(v);firstRoute=false;
  scrollTo(0,0);
  VIEWS.forEach(x=>{$('#v-'+x).hidden=x!==v;const a=document.querySelector(`.tabs a[data-t="${x}"]`);if(!a)return;if(x===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(v==='salvate')renderSaved();
  if(v==='crea')usesLine();
  if(v==='spesa')renderSpesa();
  setHead(v);
  cartBar();
  maybeTour(v);booted=true;
}
addEventListener('hashchange',route);

/* ---------- magazzino ---------- */
const QUICK=[['uova',6,'pz'],['pasta',500,'g'],['riso',500,'g'],['pomodori',500,'g'],['cipolla',2,'pz'],['aglio',1,'pz'],['patate',1,'kg'],['petto di pollo',400,'g'],['tonno',2,'pz'],['mozzarella',125,'g'],['yogurt greco',500,'g'],['latte',1,'l'],['avena',500,'g'],['ceci',400,'g'],['pane',300,'g'],['limone',2,'pz']];
const isLow=x=>(x.u==='pz'&&x.q<=1)||((x.u==='g'||x.u==='ml')&&x.q<=50)||((x.u==='kg'||x.u==='l')&&x.q<=0.05);
function renderMag(){
  const q=norm($('#cerca-mag').value);
  const list=mag.filter(x=>!q||norm(x.n).includes(q));
  $('#inv').innerHTML=mag.length?(list.length?list.map(x=>{
    const low=isLow(x);
    return `<div class="item${low?' low':''}" data-id="${esc(x.id)}">
      <span class="nm">${esc(x.n)}</span>
      <input type="number" inputmode="decimal" min="0" step="any" value="${esc(x.q)}" aria-label="Quantità di ${esc(x.n)}" data-f="q">
      <select aria-label="Unità di ${esc(x.n)}" data-f="u">${['g','kg','ml','l','pz'].map(u=>`<option${u===x.u?' selected':''}>${u}</option>`).join('')}</select>
      <button type="button" class="del" aria-label="Togli ${esc(x.n)}">×</button>
    </div>`}).join(''):'<div class="emptybox">Nessun ingrediente con questo nome.</div>'):emptyArt('Il magazzino è vuoto. Aggiungi qui sopra quello che hai in casa.');
  const have=new Set(mag.map(x=>norm(x.n)));
  $('#sugg').innerHTML=QUICK.filter(([n])=>!have.has(n)).slice(0,10).map(([n,q,u])=>`<button type="button" data-n="${esc(n)}" data-q="${q}" data-u="${u}">+ ${esc(n)} ${esc(fmt(q))} ${esc(u)}</button>`).join('');
  saveMag();
  if(!$('#v-spesa').hidden)renderSpesa();
}
function addItem(n,q,u){
  n=n.trim().toLowerCase();if(!n)return;
  const ex=mag.find(x=>norm(x.n)===norm(n))||mag.find(x=>stems(x.n).join(' ')===stems(n).join(' '));
  if(ex){
    const b=conv(q,u,ex.u);
    if(b!=null)ex.q=Math.round((num(ex.q)+b)*100)/100;else{ex.q=q;ex.u=u}
  }else mag.unshift({id:uid(),n,q,u});
  renderMag();
}
$('#fadd').addEventListener('submit',e=>{
  e.preventDefault();
  const names=$('#nome').value.split(/[,;]/).map(s=>s.trim()).filter(Boolean);
  const q=num($('#qta').value)||( $('#unita').value==='pz'?1:0),u=$('#unita').value;
  names.forEach(n=>addItem(n,q,u));
  $('#nome').value='';$('#qta').value='';$('#nome').focus();
});
$('#sugg').addEventListener('click',e=>{const b=e.target.closest('button[data-n]');if(b)addItem(b.dataset.n,num(b.dataset.q),b.dataset.u)});
$('#inv').addEventListener('change',e=>{
  const row=e.target.closest('.item');if(!row)return;const it=mag.find(x=>x.id===row.dataset.id);if(!it)return;
  if(e.target.dataset.f==='q')it.q=Math.max(0,num(e.target.value));
  if(e.target.dataset.f==='u')it.u=e.target.value;
  renderMag();
});
$('#inv').addEventListener('click',e=>{
  const b=e.target.closest('.del');if(!b)return;const id=b.closest('.item').dataset.id;
  const prev=JSON.parse(JSON.stringify(mag));const it=mag.find(x=>x.id===id);
  mag=mag.filter(x=>x.id!==id);renderMag();toast(`Tolto ${it?it.n:''}`,()=>{mag=prev;renderMag()});
});
$('#cerca-mag').addEventListener('input',renderMag);
$('#svuota-mag').addEventListener('click',()=>{if(!mag.length)return;const prev=mag;mag=[];renderMag();toast('Magazzino svuotato',()=>{mag=prev;renderMag()})});

/* ---------- lista della spesa ---------- */
let spesa=store.get('cc-spesa',[]);if(!Array.isArray(spesa))spesa=[];
let finiti=store.get('cc-finiti',[]);if(!Array.isArray(finiti))finiti=[];
let ricordi=store.get('cc-ricordi',{});if(!ricordi||typeof ricordi!=='object')ricordi={};
let fresh=null;
function saveSpesa(){store.set('cc-spesa',spesa);$('#c-spe').textContent=spesa.filter(x=>!x.ok).length;if(!$('#v-spesa').hidden)renderSpesa();cartBar()}
/* quantità abituale: l'ultima comprata, oppure quella tipica */
function usual(n){const r=ricordi[norm(n)];if(r)return r;const qk=QUICK.find(([x])=>sameIng(x,n));if(qk)return {q:qk[1],u:qk[2]};const m=findMag(n);return m?{q:'',u:m.u}:null}
function spAdd(n,q,u){
  n=String(n).trim().toLowerCase();if(!n)return;
  const ex=spesa.find(x=>!x.ok&&(norm(x.n)===norm(n)||sameIng(x.n,n)));
  if(ex){if(q!==''&&q!=null){if(ex.q===''||ex.q==null){ex.q=q;ex.u=u}else{const b=conv(num(q),u,ex.u);if(b!=null)ex.q=Math.round((num(ex.q)+b)*100)/100}}fresh=ex.id;return}
  if(q===''||q==null){const us=usual(n);if(us){q=us.q;u=us.u}}
  const it={id:uid(),n,q:q===''||q==null?'':q,u:u||'pz',ok:false};spesa.unshift(it);fresh=it.id;
}
function spRow(x){
  const inMag=findMag(x.n);
  return `<div class="sp${x.ok?' ok':''}${x.id===fresh?' new':''}" data-id="${esc(x.id)}">
    <button type="button" class="ck" aria-pressed="${x.ok}" aria-label="${x.ok?'Togli dal carrello':'Messo nel carrello'}: ${esc(x.n)}"></button>
    <span class="nm" data-a="tog">${esc(x.n)}${inMag&&!x.ok?`<small>nel magazzino: ${esc(fmt(num(inMag.q)))} ${esc(inMag.u)}</small>`:''}</span>
    <input type="number" inputmode="decimal" min="0" step="any" value="${esc(x.q)}" placeholder="qtà" aria-label="Quantità di ${esc(x.n)}" data-f="q">
    <select aria-label="Unità di ${esc(x.n)}" data-f="u">${['g','kg','ml','l','pz'].map(u=>`<option${u===x.u?' selected':''}>${u}</option>`).join('')}</select>
    <button type="button" class="del" aria-label="Togli ${esc(x.n)} dalla lista">×</button>
  </div>`;
}
function renderSpesa(){
  const todo=spesa.filter(x=>!x.ok),done=spesa.filter(x=>x.ok);
  let h='';
  if(!spesa.length)h=`<div class="slist">${emptyArt('La lista è vuota. Scrivi qui sopra cosa ti serve, oppure tocca un suggerimento.')}</div>`;
  else{
    if(todo.length)h+=`<div class="grp">Da comprare <b>${todo.length}</b></div><div class="slist">${todo.map(spRow).join('')}</div>`;
    else h+=`<div class="grp">Da comprare <b>0</b></div><div class="slist"><div class="emptybox">Hai preso tutto! Ora premi “Metti nel magazzino”.</div></div>`;
    if(done.length)h+=`<div class="grp">Nel carrello <b>${done.length}</b><button type="button" id="uncheck">Togli le spunte</button></div><div class="slist">${done.map(spRow).join('')}</div>`;
  }
  $('#slist').innerHTML=h;fresh=null;
  /* suggerimenti */
  const inList=n=>spesa.some(x=>!x.ok&&sameIng(x.n,n));
  const low=mag.filter(x=>isLow(x)&&!inList(x.n)).map(x=>x.n);
  const fin=finiti.filter(n=>!inList(n)&&!mag.some(m=>sameIng(m.n,n)&&!isLow(m)));
  const often=QUICK.map(([n])=>n).filter(n=>!inList(n)&&!mag.some(m=>sameIng(m.n,n))&&!fin.includes(n)).slice(0,8);
  const grp=(t,list,col)=>list.length?`<div class="sg"><span>${t}</span>${list.map(n=>`<button type="button" data-n="${esc(n)}" style="--c:${col}">${esc(n)}</button>`).join('')}</div>`:'';
  $('#ssugg').innerHTML=grp('Finiti',fin,'var(--red)')+grp('Quasi finiti',low,'var(--ora)')+grp('Ti mancano',often,'var(--pink)');
  $('#c-spe').textContent=todo.length;
}
function cartBar(){
  const n=spesa.filter(x=>x.ok).length,show=n>0&&!$('#v-spesa').hidden;
  $('#cartbar').hidden=!show;document.body.classList.toggle('hasbar',show);
  if(show)$('#cartn').innerHTML=`<b>${n}</b> nel carrello`;
}
$('#sadd').addEventListener('submit',e=>{
  e.preventDefault();
  const names=$('#snome').value.split(/[,;]/).map(s=>s.trim()).filter(Boolean);
  const q=$('#sqta').value===''?'':num($('#sqta').value),u=$('#sunita').value;
  names.forEach(n=>spAdd(n,names.length>1?'':q,u));
  $('#snome').value='';$('#sqta').value='';$('#sunita').value='pz';saveSpesa();$('#snome').focus();
});
$('#ssugg').addEventListener('click',e=>{const b=e.target.closest('button[data-n]');if(!b)return;spAdd(b.dataset.n,'','pz');saveSpesa()});
$('#slist').addEventListener('click',e=>{
  if(e.target.closest('#uncheck')){spesa.forEach(x=>x.ok=false);saveSpesa();return}
  const row=e.target.closest('.sp');if(!row)return;const it=spesa.find(x=>x.id===row.dataset.id);if(!it)return;
  if(e.target.closest('.del')){const prev=JSON.parse(JSON.stringify(spesa));spesa=spesa.filter(x=>x!==it);saveSpesa();toast(`Tolto ${it.n} dalla lista`,()=>{spesa=prev;saveSpesa()});return}
  if(e.target.closest('.ck')||e.target.closest('[data-a=tog]')){
    it.ok=!it.ok;if(it.ok)burst(row.querySelector('.ck'),['#FFD900','#F0A21A']);
    /* l'elemento spuntato scende nel carrello */
    row.classList.toggle('ok',it.ok);setTimeout(saveSpesa,it.ok?260:0);
  }
});
$('#slist').addEventListener('change',e=>{
  const row=e.target.closest('.sp');if(!row)return;const it=spesa.find(x=>x.id===row.dataset.id);if(!it)return;
  if(e.target.dataset.f==='q')it.q=e.target.value===''?'':Math.max(0,num(e.target.value));
  if(e.target.dataset.f==='u')it.u=e.target.value;
  store.set('cc-spesa',spesa);
});
$('#svuota-spe').addEventListener('click',()=>{if(!spesa.length)return;const prev=spesa;spesa=[];saveSpesa();toast('Lista svuotata',()=>{spesa=prev;saveSpesa()})});
$('#copia-spe').addEventListener('click',e=>{
  const todo=spesa.filter(x=>!x.ok);if(!todo.length){toast('Non c\'è niente da comprare');return}
  const b=e.target;copy('Lista della spesa\n'+todo.map(x=>`- ${x.n}${x.q!==''?` ${fmt(num(x.q))} ${x.u}`:''}`).join('\n'),b);
  setTimeout(()=>b.textContent='Copia la lista',2000);
});
/* dal carrello al magazzino */
function intoMag(list){
  const prevMag=JSON.parse(JSON.stringify(mag)),prevSp=JSON.parse(JSON.stringify(spesa)),prevR={...ricordi},prevF=finiti.slice();
  list.forEach(x=>{addItem(x.n,num(x.q),x.u);ricordi[norm(x.n)]={q:num(x.q),u:x.u}});
  finiti=finiti.filter(n=>!list.some(x=>sameIng(x.n,n)));store.set('cc-finiti',finiti);store.set('cc-ricordi',ricordi);
  const ids=new Set(list.map(x=>x.id));spesa=spesa.filter(x=>!ids.has(x.id));saveSpesa();
  burst($('#intomag'),['#FFD900','#F0A21A','#E3170A','#F4B6C6']);
  toast(`${list.length===1?'1 prodotto messo':list.length+' prodotti messi'} nel magazzino`,()=>{mag=prevMag;spesa=prevSp;ricordi=prevR;finiti=prevF;store.set('cc-ricordi',ricordi);store.set('cc-finiti',finiti);renderMag();saveSpesa()});
}
$('#intomag').addEventListener('click',()=>{
  const done=spesa.filter(x=>x.ok);if(!done.length)return;
  const missing=done.filter(x=>x.q===''||!(num(x.q)>0));
  if(!missing.length){intoMag(done);return}
  $('#shrows').innerHTML=missing.map(x=>`<div class="srow" data-id="${esc(x.id)}"><b>${esc(x.n)}</b><input type="number" inputmode="decimal" min="0" step="any" placeholder="qtà" aria-label="Quantità di ${esc(x.n)}"><select aria-label="Unità di ${esc(x.n)}">${['g','kg','ml','l','pz'].map(u=>`<option${u===x.u?' selected':''}>${u}</option>`).join('')}</select></div>`).join('');
  $('#sheet').hidden=false;const f=$('#shrows input');if(f)f.focus();
});
$('#shno').addEventListener('click',()=>$('#sheet').hidden=true);
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#sheet').hidden=true});
$('#shok').addEventListener('click',()=>{
  let ok=true;
  document.querySelectorAll('#shrows .srow').forEach(r=>{const it=spesa.find(x=>x.id===r.dataset.id);const inp=r.querySelector('input');const v=num(inp.value);
    if(!(v>0)){ok=false;inp.style.borderColor='var(--red)';return}inp.style.borderColor='';if(it){it.q=v;it.u=r.querySelector('select').value}});
  if(!ok)return;
  $('#sheet').hidden=true;intoMag(spesa.filter(x=>x.ok));
});
$('#shrows').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const ins=[...document.querySelectorAll('#shrows input')];const i=ins.indexOf(e.target);if(i>=0&&i<ins.length-1)ins[i+1].focus();else $('#shok').click()}});

/* unità */
const BASE={g:['g',1],kg:['g',1000],ml:['ml',1],l:['ml',1000],pz:['pz',1]};
function conv(q,from,to){const a=BASE[from],b=BASE[to];if(!a||!b)return null;
  if(a[0]===b[0])return q*a[1]/b[1];
  if((a[0]==='g'&&b[0]==='ml')||(a[0]==='ml'&&b[0]==='g'))return q*a[1]/b[1];
  return null}

/* ---------- toast con annulla ---------- */
let undoFn=null,tt=null;
function toast(msg,undo){
  $('#toastmsg').textContent=msg;undoFn=undo||null;$('#undo').hidden=!undo;$('#toast').hidden=false;
  clearTimeout(tt);tt=setTimeout(()=>{$('#toast').hidden=true;undoFn=null},6000);
}
$('#undo').addEventListener('click',()=>{if(undoFn)undoFn();undoFn=null;$('#toast').hidden=true});

/* ---------- calorie e filtri ---------- */
const kc=$('#kcal');
function showK(){$('#kcalv').textContent=kc.value;document.querySelectorAll('#presets button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kc.value?'true':'false'));store.set('cc-kcal',kc.value);syncDaily()}
kc.value=store.get('cc-kcal','600');kc.addEventListener('input',showK);
$('#presets').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b){kc.value=b.dataset.k;showK()}});
showK();
['tempo','dieta','manca','stile'].forEach(id=>{const el=$('#'+id),v=store.get('cc-'+id,null);if(v!=null)el.value=v;el.addEventListener('change',()=>{store.set('cc-'+id,el.value);syncDaily()})});
const ORDER=['colazione','spuntino','antipasto','primo','secondo','contorno','dolce'];
let pasti=store.get('cc-pasti',null);if(!Array.isArray(pasti))pasti=['secondo','contorno'];
pasti=ORDER.filter(x=>pasti.includes(x));
function syncMeals(){
  document.querySelectorAll('#meals button').forEach(b=>b.setAttribute('aria-pressed',pasti.includes(b.dataset.p)?'true':'false'));
  $('#mealhint').textContent=!pasti.length?'Nessuna scelta: l\'AI decide il piatto':pasti.length===1?`3 ricette di tipo ${pasti[0]}`:`3 menu con: ${pasti.join(' + ')}`;
  store.set('cc-pasti',pasti);
}
$('#meals').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(!b)return;const p=b.dataset.p;pasti=pasti.includes(p)?pasti.filter(x=>x!==p):ORDER.filter(x=>x===p||pasti.includes(x));syncMeals()});
syncMeals();
function burst(el,cols){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<12;i++){const d=document.createElement('span');d.className='burst';const s=6+Math.random()*8;d.style.cssText=`left:${cx-s/2}px;top:${cy-s/2}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]}`;document.body.appendChild(d);
    const a=Math.PI*2*i/12+Math.random()*.4,dist=40+Math.random()*40;
    d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) scale(.3)`,opacity:0}],{duration:650,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>d.remove()}
}
function usesLine(){
  const avail=mag.filter(x=>num(x.q)>0);
  const ex=[...pf.all,...pf.no];
  $('#uses').innerHTML=(avail.length?`Userò il tuo magazzino: ${avail.length} ingredienti (${esc(avail.slice(0,6).map(x=>x.n).join(', '))}${avail.length>6?'…':''}). <a href="#magazzino">Modifica</a>`:'Il magazzino è vuoto: <a href="#magazzino">aggiungi i tuoi ingredienti</a> prima di creare le ricette.')
    +(ex.length?`<span class="ex">Escludo sempre: ${esc(ex.join(', '))} · <button type="button" class="lnk" data-gusti>Modifica</button></span>`:'');
}
$('#uses').addEventListener('click',e=>{if(e.target.closest('[data-gusti]'))openGusti()});

/* ---------- motore AI ---------- */
let claudeSample=null;
try{if(window.claude&&window.claude.use)window.claude.use('sample').then(s=>{claudeSample=s;badge()}).catch(()=>{})}catch(e){}
const getKey=()=>store.get('cc-key','')||CHIAVE_PREDEFINITA;
function badge(){
  const ok=!!(claudeSample||getKey());const b=$('#badge');
  b.textContent=ok?(claudeSample&&!getKey()?'attivo in Claude':'attivo'):'da impostare';b.className='badge '+(ok?'ok':'no');
  if(!ok)$('#set').open=true;return ok;
}
$('#key').value=store.get('cc-key','');
$('#savekey').addEventListener('click',()=>{
  const k=$('#key').value.trim();store.set('cc-key',k);store.set('cc-models',null);
  $('#keymsg').textContent=k?'Chiave salvata su questo dispositivo. Ora premi “Crea ricette”.':'Chiave rimossa.';
  if(badge()&&k)$('#set').open=false;
  syncDaily();
});
badge();

const API='https://generativelanguage.googleapis.com/v1beta/';
let ctl=null;
async function fetchT(url,opts,ms){
  const own=new AbortController();const t=setTimeout(()=>own.abort('timeout'),ms);
  const onStop=()=>own.abort('stop');if(ctl)ctl.signal.addEventListener('abort',onStop);
  try{return await fetch(url,{...opts,signal:own.signal})}
  catch(e){const err=new Error(own.signal.reason==='stop'?'stop':own.signal.reason==='timeout'?'timeout':'rete');err.kind=err.message;throw err}
  finally{clearTimeout(t);if(ctl)ctl.signal.removeEventListener('abort',onStop)}
}
async function gErr(r){try{const j=await r.json();return (j.error&&j.error.message)||''}catch(e){return ''}}
const keyBad=(s,msg)=>s===401||s===403||(s===400&&/api key|api_key/i.test(msg||''));
let modelsP=null;
async function models(){
  if(modelsP)return modelsP;
  modelsP=loadModels();
  try{return await modelsP}finally{modelsP=null}
}
async function loadModels(){
  const cached=store.get('cc-models',null);if(Array.isArray(cached)&&cached.length)return cached;
  let list=[];
  try{
    const r=await fetchT(API+'models?pageSize=200',{headers:{'x-goog-api-key':getKey()}},20000);
    if(!r.ok){const msg=await gErr(r);if(keyBad(r.status,msg)){const e=new Error('key');e.status=r.status;e.detail=msg;throw e}}
    const j=await r.json();
    list=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent'))
      .map(m=>m.name.replace('models/','')).filter(n=>/^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n))
      .sort((a,b)=>{const la=a.endsWith('lite'),lb=b.endsWith('lite');if(la!==lb)return la?1:-1;return parseFloat(b.split('-')[1])-parseFloat(a.split('-')[1])});
  }catch(e){if(e.message==='key'||e.message==='stop')throw e}
  list=[...new Set([...list,'gemini-2.5-flash','gemini-2.5-flash-lite'])];
  store.set('cc-models',list);return list;
}
/* ordine: prima il modello che ha funzionato l'ultima volta, poi i modelli leggeri e quelli stabili (meno affollati), per ultimi i più nuovi */
function ordered(list){
  const ok=store.get('cc-okmodel','');
  const lite=list.filter(x=>x.endsWith('-lite')),full=list.filter(x=>!x.endsWith('-lite'));
  const stable=full.filter(x=>x==='gemini-2.5-flash');
  const others=full.filter(x=>x!=='gemini-2.5-flash');
  const seq=[ok,lite[0],...stable,lite[1],...others.slice().reverse(),...lite.slice(2)].filter(Boolean);
  return [...new Set(seq)].filter(x=>list.includes(x)||x===ok);
}
/* velocità: senza questo i modelli “pensano” a lungo quando i vincoli sono stretti (poche calorie, pochi ingredienti).
   2.5: ragionamento spento; dalla serie 3 in poi: ragionamento basso. Le dosi esatte le sistema comunque verify(). */
const TIMEOUT=60000;
function thinkCfg(m){
  const v=parseFloat((String(m).match(/^gemini-(\d+(?:\.\d+)?)/)||[])[1]||'0');
  if(v>=2.5&&v<3)return {thinkingBudget:0};
  if(v>=3)return {thinkingLevel:'low'};
  return null;
}
/* deadline: entro quando deve arrivare la risposta (ms da epoch); ogni tentativo usa solo il tempo che resta */
async function askGemini(prompt,onTry,deadline){
  const list=ordered(await models());let last=null;const log=[];
  for(const m of list.slice(0,7)){
    const left=(deadline||Infinity)-Date.now();
    if(left<2500){if(!last)last={status:'timeout'};log.push('tempo massimo raggiunto');break}
    /* se un modello resta bloccato, dopo 18 s ne provo un altro col tempo che resta */
    const tmo=deadline?Math.min(left,18000):TIMEOUT;
    if(onTry)onTry(m);
    const t0=Date.now();
    try{
      const call=think=>fetchT(API+'models/'+encodeURIComponent(m)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':getKey()},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:.7,maxOutputTokens:4096,...(think?{thinkingConfig:think}:{})}})},tmo);
      let r=await call(thinkCfg(m));
      /* se il modello non accetta l'impostazione del ragionamento, riprovo senza */
      if(r.status===400&&thinkCfg(m)){const msg=await gErr(r.clone());if(/think/i.test(msg))r=await call(null)}
      const secs=Math.round((Date.now()-t0)/1000);
      if(r.ok){
        const j=await r.json();const c=j.candidates&&j.candidates[0];
        const t=((c&&c.content&&c.content.parts)||[]).map(p=>p.text||'').join('');
        if(t){store.set('cc-okmodel',m);return t}
        const why=(c&&c.finishReason)||(j.promptFeedback&&j.promptFeedback.blockReason)||'risposta vuota';
        log.push(`${m}: ${why} (${secs} s)`);last={status:0};continue;
      }
      const msg=await gErr(r);log.push(`${m}: errore ${r.status} ${msg.slice(0,120)} (${secs} s)`);last={status:r.status,detail:msg};
      if(keyBad(r.status,msg))break;
      if(r.status===404)store.set('cc-models',list.filter(x=>x!==m));
      if(r.status===503||r.status===429)await new Promise(res=>setTimeout(res,800));
    }catch(e){
      if(e.kind==='stop')throw e;
      log.push(`${m}: ${e.kind==='timeout'?`nessuna risposta in ${Math.round(tmo/1000)} s`:'connessione non riuscita'}`);last={status:e.kind==='timeout'?'timeout':'rete'};
    }
  }
  const e=new Error('gemini');e.status=last&&last.status;e.detail=(last&&last.detail)||'';e.log=log;throw e;
}
async function diagnose(){
  const out=$('#diag');out.textContent='Controllo in corso…';
  if(!getKey()){out.textContent='Nessuna chiave salvata.';return}
  const lines=[];ctl=new AbortController();
  try{
    store.set('cc-models',null);
    const t0=Date.now();const list=await models();
    lines.push(`Chiave valida. Modelli disponibili: ${list.slice(0,4).join(', ')} (${Math.round((Date.now()-t0)/1000)} s)`);
    out.textContent=lines.join('\n')+'\nProvo una risposta breve…';
    const t1=Date.now();
    const txt=await askGemini('Rispondi solo con questo JSON: {"ok":true}',m=>{out.textContent=lines.join('\n')+`\nProvo ${m}…`});
    lines.push(`Risposta ricevuta da ${store.get('cc-okmodel','?')} in ${Math.round((Date.now()-t1)/1000)} s: ${txt.slice(0,40)}`);
    lines.push('Tutto funziona.');
  }catch(e){
    if(e.message==='key')lines.push('La chiave non è valida o non è abilitata: '+(e.detail||''));
    else{lines.push('Problema: '+explain(e));if(e.log)lines.push(...e.log)}
  }finally{ctl=null}
  out.textContent=lines.join('\n');
}
function explain(e){
  const s=e&&e.status;
  if(e&&e.kind==='stop')return 'richiesta annullata.';
  if(e&&e.message==='key'||keyBad(s,e&&e.detail))return 'la chiave Gemini non funziona. Controlla di averla copiata tutta in “Collegamento AI”.';
  if(s===429)return 'hai superato il limite gratuito di Google per ora: aspetta qualche minuto (a volte fino a domani) e riprova.';
  if(s==='timeout')return 'Google non ha risposto in tempo. Riprova: spesso alla seconda volta va.';
  if(s==='rete')return 'il telefono non riesce a raggiungere Google. Controlla la connessione internet.';
  if(s===500||s===503)return 'i server di Google sono molto occupati in questo momento: riprova tra qualche minuto.';
  if(e&&e.message==='json')return 'la risposta dell\'AI era incompleta. Riprova.';
  if(e&&e.message==='vuoto')return 'l\'AI non ha trovato ricette con questi vincoli. Prova ad ammettere qualche ingrediente da comprare o ad alzare le calorie.';
  return 'non sono riuscito a creare le ricette. Riprova tra poco.';
}

/* regole di gusto, valide per ricette e menu del giorno */
const gusto=m=>`COME RAGIONARE PRIMA DI SCRIVERE (fondamentale, è la parte più importante):
1. Per ogni portata pensa prima a un PIATTO VERO DI RIFERIMENTO, che esiste davvero nella cucina italiana o internazionale e che un cuoco servirebbe (per esempio "panna cotta", "frittata di zucchine", "pasta al limone"). Scrivilo nel campo "riferimento". La ricetta può essere una variante, ma deve restare riconoscibile.
2. Poi guarda il magazzino ingrediente per ingrediente e chiediti: "questo ingrediente si usa davvero in questo tipo di piatto?". Ragiona sul ruolo di ogni ingrediente (dolce o salato, base, condimento, aroma) e sul tipo di portata. Metti in "adatti" quelli che c'entrano e in "scartati" gli altri, ognuno con il motivo in poche parole.
3. Usa SOLO gli ingredienti "adatti". Non devi usare tutto il magazzino: è normale scartarne molti.
4. Se gli ingredienti adatti non bastano per un piatto buono, ${m==='0'?'fai il piatto più semplice e classico possibile con quei pochi ingredienti adatti (anche solo due o tre) e spiegalo in "nota". Non ripiegare mai su ingredienti che non c\'entrano':'aggiungi tra quelli da comprare gli ingredienti che servono davvero al piatto di riferimento (entro il limite), invece di forzare quelli che non c\'entrano'}.
5. Controllo finale: rileggi la ricetta come un cuoco esperto. Se un ingrediente stona con il piatto, toglilo.
COME RENDERLO BUONO:
- Equilibra i sapori (sapido o dolce, una nota acida, umami quando ha senso) e crea contrasto di consistenze (cremoso e croccante).
- Costruisci il sapore con la tecnica giusta per quel piatto e chiudi con un tocco fresco quando serve.
- Dosi realistiche per una persona. Scegli la tecnica più rapida che dia un buon risultato e fai i passaggi in parallelo.
Nel campo "abbinamento" spiega in massimo 15 parole perché questi sapori stanno bene insieme.
`;
/* rete di sicurezza: ingredienti salati in un dolce e viceversa */
const SALATO=['cipoll','agli','porro','porri','scalogn','acciug','alici','tonno','salmon','pesce','merluzz','gamber','carne','pollo','tacchin','manzo','vitell','maial','prosciutt','salam','speck','pancett','guancial','salsicc','wurstel','bresaol','cappero','capperi','olive','oliva','peperon','melanzan','zucchin','fungh','porcin','cavol','broccol','spinac','sedan','pomodor','parmigian','pecorin','grana','gorgonzol','provol','scamorz','asiago','fontina','emmental','tofu','lenticch','fagiol','piselli','patat','lattuga','rucola','acetosa','senape','maiones'];
const DOLCE_KO=['cioccolat','nutella','cacao','zucchero a velo','crema pasticcera','marmellat','confettur','panna montata'];
const tok=n=>norm(n).split(/[^a-z0-9]+/).filter(Boolean);
/* nomi di ingredienti salati presenti in una portata dolce (l'olio d'oliva in un dolce è ammesso) */
const salatiIn=list=>list.filter(x=>{const t=tok(x.nome);if(t.includes('olio'))return false;return SALATO.some(k=>t.some(w=>w.startsWith(k)))}).map(x=>x.nome);
function incoerenze(r,an){
  const out=[];
  /* l'AI usa un ingrediente che lei stessa aveva scartato come non adatto */
  const sc=[];const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.scartati))o.scartati.forEach(x=>sc.push(String(x).split(/[:(\-–]/)[0].trim()));Object.values(o).forEach(v=>{if(v&&typeof v==='object'&&!Array.isArray(v))walk(v)})};walk(an);
  const used=(Array.isArray(r.ingredienti)?r.ingredienti:[]).map(x=>x.nome);
  const contra=used.filter(u=>sc.some(z=>z&&(norm(z)===norm(u)||sameIng(z,u))));
  if(contra.length)out.push(`usa ingredienti che lei stessa aveva giudicato non adatti: ${[...new Set(contra)].join(', ')}`);
  (Array.isArray(r.portate)?r.portate:[]).forEach(p=>{
    const ing=Array.isArray(p.ingredienti)?p.ingredienti:[];
    if(p.tipo==='dolce'){const b=salatiIn(ing);if(b.length)out.push(`il dolce contiene ingredienti salati: ${[...new Set(b)].join(', ')}`)}
    if(['primo','secondo','contorno','antipasto'].includes(p.tipo)){const b=ing.filter(x=>DOLCE_KO.some(k=>norm(x.nome).includes(k))).map(x=>x.nome);if(b.length)out.push(`il ${p.tipo} contiene ingredienti da dolce: ${[...new Set(b)].join(', ')}`)}
  });
  return out;
}
/* tre direzioni diverse per le tre proposte, chieste in parallelo */
function angles(){
  const st=$('#stile').value,x=st==='qualsiasi'?'':`, stile ${st}`;
  return [`un grande classico, fatto alla perfezione${x}`,`una versione fresca e leggera${x}`,`una versione casalinga e confortante${x}`];
}
let shown=[],recs=[];
function prompt(angle){
  const t=$('#tempo').value,k=kc.value,m=$('#manca').value,wish=$('#desiderio').value.trim();
  const inv=mag.filter(x=>num(x.q)>0).map(x=>`${x.n}: ${fmt(num(x.q))} ${x.u}`).join('; ');
  const dieta=$('#dieta').value,stile=$('#stile').value,P=pasti.slice();
  return `Sei un cuoco italiano e nutrizionista pratico. Inventa 1 proposta NUOVA, per UNA SOLA PERSONA (una porzione).${angle?`\nDIREZIONE DI QUESTA PROPOSTA: ${angle}.`:''}

IL MIO MAGAZZINO (ingrediente: quantità disponibile): ${inv}.
Ho sempre anche sale, pepe, olio extravergine d'oliva e acqua.

REGOLE OBBLIGATORIE, da rispettare tutte:
1. PORTATE: ${!P.length?'scegli tu il tipo di piatto più adatto (una sola portata)':P.length===1?`ogni proposta è UNA sola portata di tipo "${P[0]}"`:`ogni proposta è un MENU composto ESATTAMENTE da ${P.length} portate, una per ciascun tipo, in quest'ordine: ${P.join(', ')}. Le portate devono abbinarsi bene tra loro (sapori, stagione, cottura) e non ripetere lo stesso ingrediente principale`}.
   Significato dei tipi: colazione = piatto per la colazione; spuntino = piccolo pasto tra i pasti; antipasto = piccola entrata prima del pasto; primo = piatto a base di pasta, riso, cereali, gnocchi, zuppa o minestra; secondo = piatto principale proteico (carne, pesce, uova, legumi, formaggi o tofu); contorno = verdure, insalata o patate di accompagnamento; dolce = dessert.
2. CALORIE: ${useKcal?`ogni proposta deve dare in totale ${k} kcal (tra ${Math.round(k*0.95)} e ${Math.round(k*1.05)})${P.length>1?', sommando tutte le portate; distribuiscile in modo sensato tra le portate':''}. Scegli i grammi di ogni ingrediente per arrivarci. Conta anche l'olio.`:'nessun obiettivo preciso: porzioni normali e sazianti per una persona adulta. Indica comunque le kcal stimate di ogni ingrediente.'}
3. TEMPO: ${t==='qualsiasi'?'nessun limite':`al massimo ${t} minuti in tutto, cottura compresa`}.
4. ESIGENZE ALIMENTARI: ${dieta==='nessuna'?'nessuna':dieta+'. Non usare nessun ingrediente che non la rispetti, anche se è nel magazzino'}.
5. DA COMPRARE: ${m==='0'?'NESSUN ingrediente: usa solo il magazzino più sale, pepe, olio e acqua':`al massimo ${m} ingredienti che non sono nel magazzino, segnati con "da_comprare": true`}.
6. QUANTITÀ: non usare mai più della quantità che ho di un ingrediente. Non serve usare tutto il magazzino.
7. STILE: ${stile}.${wish?`\n8. RICHIESTA PARTICOLARE: ${wish}.`:''}
${shown.length?`Non ripetere queste ricette già proposte e cambia tipo di piatto: ${shown.join('; ')}.\n`:''}
${prefsText()}Se le regole insieme rendono impossibile una ricetta (per esempio un dolce vegano senza ingredienti adatti), proponi comunque la soluzione più vicina e spiega cosa non hai potuto rispettare nel campo "nota". Altrimenti lascia "nota" vuota.
${gusto(m)}Descrizione in massimo 15 parole. Procedimento in massimo 5 passaggi brevi e chiari per ogni portata. Consiglio in massimo 15 parole. "tipo" deve essere esattamente una di queste parole: colazione, spuntino, antipasto, primo, secondo, contorno, dolce.
Per ogni ingrediente indica quantità a crudo come numero "q" e unità "u" tra "g", "ml" o "pz", e le kcal di quella quantità con valori realistici. Per sale, pepe e spezie usa q 0 e u "q.b.". Usa per "nome" lo stesso nome del mio magazzino quando l'ingrediente viene da lì.
VELOCITÀ: rispondi subito, senza cercare la soluzione perfetta. Se i vincoli sono stretti (poche calorie o pochi ingredienti) scegli piatti semplici e porzioni piccole: i grammi esatti per le calorie li ricalcola l'app.
Rispondi SOLO con JSON valido, senza testo e senza blocchi di codice:
{"analisi":{"riferimento":"piatto vero a cui ti ispiri","adatti":["ingrediente"],"scartati":["ingrediente: perché non c'entra"]},"ricette":[{"nome":"nome della proposta","descrizione":"una frase invitante","abbinamento":"","tempo":"20 min in tutto","difficolta":"facile","portate":[{"tipo":"secondo","nome":"","ingredienti":[{"nome":"","q":0,"u":"g","kcal":0,"da_comprare":false}],"passaggi":["passo 1"]}],"proteine_g":0,"carboidrati_g":0,"grassi_g":0,"consiglio":"un trucco utile","nota":""}]}
Tutto in italiano.`;
}

/* ---------- verifica: la ricetta rispetta le impostazioni? ---------- */
const BASICS=['sale','pepe','olio','acqua','spezie','erbe','cannella','vaniglia','noce moscata','origano','basilico','prezzemolo','rosmarino','peperoncino','aceto','lievito','bicarbonato'];
const NOVEG=['carne','pollo','tacchino','manzo','vitello','maiale','prosciutto','speck','salame','guanciale','pancetta','salsiccia','wurstel','bresaola','tonno','salmone','pesce','merluzzo','gamber','acciugh','alici','vongol','cozz'];
const ANIMAL=['uov','latte','burro','formaggio','parmigiano','grana','pecorino','mozzarella','ricotta','mascarpone','yogurt','panna','miele','stracchino','gelatina'];
const GLUTEN=['pasta','pane','farina','couscous','cous cous','orzo','farro','seitan','biscott','pangrattato','crackers','grissini','piadina','pizza','savoiardi','semola'];
const LACTO=['latte','burro','formaggio','parmigiano','grana','pecorino','mozzarella','ricotta','mascarpone','yogurt','panna','stracchino'];
const hasAny=(n,list)=>list.some(w=>n.includes(w));
const STOP=['di','del','della','dei','delle','al','alla','allo','ai','con','e','in','da','il','la','lo','le','gli','i','un','una','fresco','fresca','freschi','fresche','grande','grandi','piccolo','piccola','intero','intera','00','bio','tipo'];
const stem=w=>w.length>3?w.replace(/(he|hi)$/,'h').replace(/[aeiou]$/,''):w;
const SYN={spaghett:'past',penn:'past',fusill:'past',rigaton:'past',linguin:'past',farfall:'past',maccheron:'past',tagliatell:'past',bucatin:'past',paccher:'past',orecchiett:'past',gran:'parmigian',macinat:'carne macinat'};
const stems=s=>norm(s).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w&&!STOP.includes(w)).map(stem).map(w=>SYN[w]||w);
/* due nomi indicano lo stesso ingrediente se tutte le parole del più corto compaiono nel più lungo (singolare/plurale e diminutivi compresi) */
const DIM=['in','ett','ell'];
const wmatch=(w,x)=>w===x||(x.startsWith(w)&&DIM.includes(x.slice(w.length)))||(w.startsWith(x)&&DIM.includes(w.slice(x.length)));
/* parole che cambiano l'ingrediente: latte di cocco non è latte, pasta frolla non è pasta */
const CHANGE=['cocc','soi','mandorl','aven','ris','froll','sfogli','bris','vegetal','secc','polver','concentrat','arachid','condensat','cioccolat','dad','lievit'];
function sameIng(a,b){const A=stems(a),B=stems(b);if(!A.length||!B.length)return false;const [s,l]=A.length<=B.length?[A,B]:[B,A];
  if(!s.every(w=>l.some(x=>wmatch(w,x))))return false;
  const extra=l.filter(x=>!s.some(w=>wmatch(w,x)));return !extra.some(x=>CHANGE.some(c=>x.startsWith(c)))}
function findMag(name){const k=norm(name);return mag.find(m=>norm(m.n)===k)||mag.find(m=>sameIng(m.n,name))}
const CARB=['pasta','spaghett','penne','fusill','rigaton','riso','risott','gnocch','orzo','farro','couscous','cous cous','quinoa','polenta','lasagn','zupp','minestr','vellutat','pane','tortellin','ravioli','noodle','cereal','avena','patat','legum','ceci','lenticch','fagiol'];
const PROT=['carne','pollo','tacchino','manzo','vitello','maiale','agnello','prosciutto','salsiccia','hamburger','polpett','pesce','tonno','salmone','merluzzo','orata','branzino','gamber','calamar','polpo','cozz','vongol','uov','frittat','omelette','legum','ceci','lenticch','fagiol','tofu','tempeh','seitan','formagg','mozzarella','ricotta','feta','halloumi','parmigiano','scamorza','provola'];
function flatten(r){
  if(Array.isArray(r.portate)&&r.portate.length){
    r.portate=r.portate.filter(p=>p&&typeof p==='object');
    r.portate.forEach(p=>{p.tipo=norm(p.tipo||'');(p.ingredienti=Array.isArray(p.ingredienti)?p.ingredienti:[]).forEach(x=>x.portata=p.tipo)});
    r.ingredienti=r.portate.flatMap(p=>p.ingredienti);
    r.passaggi=r.portate.flatMap(p=>Array.isArray(p.passaggi)?p.passaggi:[]);
  }
  return r;
}
const ALG={
  'glutine':{k:[...GLUTEN,'frumento','grano','segale','pancarr','focacc'],ex:/senza glutine|di riso|di mais|di ceci|saraceno|di quinoa|di mandorl|di cocco/},
  'lattosio':{k:LACTO,ex:/senza lattosio|vegetal|di soia|di riso|di avena|di mandorl|di cocco|di arachid/},
  'uova':{k:['uov','tuorl','album','maiones','frittat','omelette']},
  'frutta a guscio':{k:['noci','noce','mandorl','nocciol','pistacch','anacard','pinol','macadamia','pecan'],ex:/moscata|cocco/},
  'arachidi':{k:['arachid']},
  'pesce':{k:['pesce','tonno','salmon','merluzz','orata','branzin','acciug','alici','sgombr','sardin','sarde','baccal','spigol','trota','nasell','sogliol','platess','surimi']},
  'crostacei':{k:['gamber','scamp','aragost','astic','granchi','mazzancoll']},
  'molluschi':{k:['cozz','vongol','calamar','polpo','polip','seppi','totan','ostric','capesant','moscardin']},
  'soia':{k:['soia','tofu','edamame','tempeh','miso','tamari']},
  'sesamo':{k:['sesam','tahin']},
  'sedano':{k:['sedan']},
  'senape':{k:['senap']}
};
const hitTerm=(n,t)=>{const x=norm(t);return !!x&&(n.includes(x)||sameIng(n,t))};
function allergyHits(names){
  const out=[];
  pf.all.forEach(a=>{
    const d=ALG[norm(a)];
    const hit=names.filter(n=>{
      if(!d)return hitTerm(n,a);
      if(d.ex&&d.ex.test(n))return false;
      const tk=n.split(/[^a-z0-9]+/);
      return d.k.some(kw=>kw.includes(' ')?n.includes(kw):tk.some(t=>t.startsWith(kw)));
    });
    if(hit.length)out.push([a,[...new Set(hit)]]);
  });
  return out;
}
function verify(r,set){
  const warns=[];let fixed='';
  flatten(r);
  /* portate scelte */
  if(set.pasti.length&&Array.isArray(r.portate)){
    const got=r.portate.map(p=>p.tipo);
    set.pasti.filter(t=>!got.includes(t)).forEach(t=>warns.push(`manca la portata: ${t}`));
    got.filter(t=>t&&!set.pasti.includes(t)).forEach(t=>warns.push(`portata non richiesta: ${t}`));
    r.portate.forEach(p=>{const txt=norm(p.nome+' '+p.ingredienti.map(x=>x.nome).join(' '));
      if(p.tipo==='primo'&&!hasAny(txt,CARB))warns.push(`“${p.nome}” non sembra un primo`);
      if(p.tipo==='secondo'&&!hasAny(txt,PROT))warns.push(`“${p.nome}” non sembra un secondo (manca una fonte di proteine)`);});
  }
  const ing=Array.isArray(r.ingredienti)?r.ingredienti:[];
  /* ingredienti non presenti nel magazzino: vanno comprati */
  ing.forEach(x=>{const n=norm(x.nome);if(!x.da_comprare&&!findMag(x.nome)&&!hasAny(n,BASICS)&&num(x.q)>0)x.da_comprare=true});
  /* calorie: se l'AI ha sbagliato di poco, adatto le dosi in proporzione */
  const sum=ing.reduce((a,x)=>a+num(x.kcal),0),target=set.kcal;
  if(target&&sum>0&&Math.abs(sum-target)/target>0.06){
    const f=target/sum;
    if(f>=0.6&&f<=1.6){
      ing.forEach(x=>{if(num(x.q)>0){x.q=x.u==='pz'?Math.max(0.5,Math.round(num(x.q)*f*2)/2):Math.round(num(x.q)*f)}x.kcal=Math.round(num(x.kcal)*f)});
      ['proteine_g','carboidrati_g','grassi_g'].forEach(k=>r[k]=Math.round(num(r[k])*f));
      fixed=`Dosi adattate da ${Math.round(sum)} a circa ${target} kcal`;
    }else warns.push(`${Math.round(sum)} kcal invece di ${target}`);
  }
  /* quantità oltre il magazzino */
  ing.forEach(x=>{if(x.da_comprare||!num(x.q))return;const it=findMag(x.nome);if(!it)return;const d=conv(num(x.q),x.u||'g',it.u);if(d!=null&&d>num(it.q)*1.001)warns.push(`${x.nome}: servono ${qtxt(x)}, ne hai ${fmt(num(it.q))} ${it.u}`)});
  /* ingredienti da comprare */
  const buy=ing.filter(x=>x.da_comprare).length;
  const nomi=ing.filter(x=>x.da_comprare).map(x=>x.nome).join(', ');
  if(buy>set.manca)warns.push(set.manca===0?`da comprare: ${nomi} (avevi scelto solo il magazzino)`:`da comprare: ${nomi} (massimo ${set.manca})`);
  /* tempo */
  const tm=parseInt(String(r.tempo||'').replace(/[^0-9]/g,''))||0,ore=/or[ae]/i.test(r.tempo||'');const mins=ore?tm*60:tm;
  if(set.tempo!=='qualsiasi'&&mins>+set.tempo+5)warns.push(`richiede ${r.tempo} (limite ${set.tempo} min)`);
  /* esigenze */
  const names=ing.map(x=>norm(x.nome));
  const bad=list=>names.filter(n=>hasAny(n,list)&&!/vegetal|vegan|senza lattosio|senza glutine|di riso|di mais|di soia|di avena|di mandorl|di cocco|di ceci/.test(n));
  let viol=[];
  if(set.dieta==='vegetariana')viol=bad(NOVEG);
  if(set.dieta==='vegana')viol=bad([...NOVEG,...ANIMAL]);
  if(set.dieta==='senza glutine')viol=bad(GLUTEN);
  if(set.dieta==='senza lattosio')viol=bad(LACTO);
  if(viol.length)warns.push(`non adatto a dieta ${set.dieta}: ${[...new Set(viol)].join(', ')}`);
  /* allergie e gusti */
  allergyHits(names).reverse().forEach(([a,l])=>warns.unshift(`Allergia (${a}): contiene ${l.join(', ')}`));
  const dn=[...new Set(names.filter(n=>pf.no.some(d=>hitTerm(n,d))))];
  if(dn.length)warns.push(`contiene cose che non ti piacciono: ${dn.join(', ')}`);
  incoerenze(r).forEach(w=>warns.unshift(w));
  if(r.nota)warns.push(String(r.nota));
  r.check={warns,fixed};
  return r;
}

/* ---------- schede ricetta ---------- */
const qtxt=x=>x.u==='q.b.'||(!num(x.q)&&!x.quantita)?'q.b.':x.quantita&&!num(x.q)?x.quantita:`${fmt(num(x.q))} ${x.u||'g'}`;
const total=r=>Math.round((r.ingredienti||[]).reduce((a,x)=>a+num(x.kcal),0));
const isSaved=r=>saved.some(s=>s.id===r.id);
/* scheda ricetta: chiusa mostra titolo, calorie e descrizione; si apre per leggere tutto.
   open=true per la ricetta del menu di oggi, che si legge già in un pannello a parte */
function card(r,mode,open){
  const ing=Array.isArray(r.ingredienti)?r.ingredienti:[];
  const alg=r.check&&r.check.warns.filter(w=>w.startsWith('Allergia'));
  const warn=r.check&&r.check.warns.some(w=>!w.startsWith('Allergia'));
  const sum=total(r),target=num(r.target)||(useKcal?+kc.value:0),real=target?Math.round(sum/target*100):0,pct=Math.min(100,real);
  const sv=isSaved(r);
  const mid='rm-'+esc(r.id)+(mode==='saved'?'-s':'');
  return `<article class="rec${open?' open':''}" data-id="${esc(r.id)}">
    <div class="rsum" data-a="apri">
    <div class="rtop"><div><h3>${esc(r.nome)}</h3>
    <div class="meta"><span class="aitag">Creata con IA</span>${r.momento?`<span class="mom">${esc(r.momento)}</span>`:''}${isMenu(r)&&r.portate.length>1?`<span>${esc(r.portate.length)} portate</span>`:''}<span>${esc(r.tempo)}</span><span>${esc(r.difficolta)}</span><span>1 persona</span></div></div>
    <div class="kdisc" aria-label="${esc(sum)} chilocalorie"><div><b>${esc(sum)}</b><small>kcal</small></div></div></div>
    ${mode==='saved'&&r.data?`<div class="date">Salvata il ${esc(new Date(r.data).toLocaleDateString('it-IT',{day:'numeric',month:'long'}))}${r.cucinata?` · cucinata ${esc(r.cucinata)} ${r.cucinata===1?'volta':'volte'}`:''}</div>`:''}
    <p>${esc(r.descrizione)}</p>
    ${alg&&alg.length?`<div class="chk alg" role="alert"><b>Attenzione alle allergie</b>${alg.map(w=>`<div>${esc(w.replace(/^Allergia \((.*?)\)/,(m,a)=>cap1(a)))}</div>`).join('')}</div>`:''}
    </div>
    ${open?'':`<button type="button" class="rtog" data-a="apri" aria-expanded="false" aria-controls="${mid}"><span>Leggi la ricetta</span>${warn?'<i class="rdot" title="Ci sono avvisi"></i>':''}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}
    <div class="rmore" id="${mid}"${open?'':' inert'}><div class="rin">
    ${r.abbinamento?`<p class="abb"><b>Perché funziona:</b> ${esc(r.abbinamento)}</p>`:''}
    ${r.check?(r.check.warns.some(w=>!w.startsWith('Allergia'))?`<div class="chk warn"><b>Attenzione</b>${r.check.warns.filter(w=>!w.startsWith('Allergia')).map(w=>`<div>${esc(w)}</div>`).join('')}</div>`:`<div class="chk ok">Rispetta le tue impostazioni${r.check.fixed?` · ${esc(r.check.fixed)}`:''}</div>`):''}
    ${target?`<div class="goal"><span>${esc(real)}% del tuo obiettivo di ${esc(target)} kcal</span>
    <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div></div>`:''}
    <div class="macro"><div><span><b>${esc(Math.round(num(r.proteine_g)))} g</b>proteine</span></div><div><span><b>${esc(Math.round(num(r.carboidrati_g)))} g</b>carboidrati</span></div><div><span><b>${esc(Math.round(num(r.grassi_g)))} g</b>grassi</span></div></div>
    ${portateHTML(r)}
    ${ing.some(x=>x.da_comprare)?'<div class="legend">In rosso: da comprare</div>':''}
    <details class="steps" open><summary>Procedimento</summary>
      ${stepsHTML(r)}
      ${r.consiglio?`<div class="tip"><b>Consiglio:</b> ${esc(r.consiglio)}</div>`:''}
    </details>
    <div class="acts">
      ${mode==='saved'?'<button type="button" class="btn-ghost sm" data-a="rimuovi">Rimuovi</button>':`<button type="button" class="sm ${sv?'saved-on':'btn-bas'}" data-a="salva" aria-pressed="${sv}">${sv?'Salvata ✓':'Mi piace, salvala'}</button>`}
      ${ing.some(x=>x.da_comprare)?`<button type="button" class="btn-ghost sm" data-a="spesa">Aggiungi alla spesa (${ing.filter(x=>x.da_comprare).length})</button>`:''}
      <button type="button" class="btn-ghost sm" data-a="cucinata">L'ho cucinata</button>
      <button type="button" class="btn-ghost sm" data-a="copia">Copia</button>
    </div>
    </div></div>
  </article>`;
}
const rows=list=>`<table><tbody>${list.map(x=>`<tr class="${x.da_comprare?'miss':''}"><td>${esc(x.nome)}</td><td class="g">${esc(qtxt(x))}</td><td class="n">${esc(Math.round(num(x.kcal)))} kcal</td></tr>`).join('')}</tbody></table>`;
const isMenu=r=>Array.isArray(r.portate)&&r.portate.length>0;
function portateHTML(r){
  if(!isMenu(r))return rows(Array.isArray(r.ingredienti)?r.ingredienti:[]);
  return r.portate.map(p=>`<div class="portata"><div class="ph"><span class="pi">${MEAL_ICONS[p.tipo]||MEAL_ICONS.secondo}</span><span><small>${esc(p.tipo||'portata')}</small><strong>${esc(p.nome)}</strong></span><em>${esc(Math.round(p.ingredienti.reduce((a,x)=>a+num(x.kcal),0)))} kcal</em></div>${rows(p.ingredienti)}</div>`).join('');
}
function stepsHTML(r){
  if(!isMenu(r)||r.portate.length===1)return `<ol>${(Array.isArray(r.passaggi)?r.passaggi:[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`;
  return r.portate.map(p=>`<h4>${esc(p.tipo)}: ${esc(p.nome)}</h4><ol>${(Array.isArray(p.passaggi)?p.passaggi:[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`).join('');
}
function asText(r){
  if(isMenu(r)&&r.portate.length>1){
    const parts=r.portate.map(p=>`${p.tipo.toUpperCase()}: ${p.nome}\n${p.ingredienti.map(x=>`- ${x.nome}: ${qtxt(x)} (${Math.round(num(x.kcal))} kcal)`).join('\n')}\n${(p.passaggi||[]).map((s,i)=>`${i+1}. ${s}`).join('\n')}`).join('\n\n');
    return `${r.nome} (1 persona, circa ${total(r)} kcal)\n\n${parts}${r.consiglio?'\n\nConsiglio: '+r.consiglio:''}`;
  }
  const ing=(r.ingredienti||[]).map(x=>`- ${x.nome}: ${qtxt(x)} (${Math.round(num(x.kcal))} kcal)`).join('\n');
  const st=(r.passaggi||[]).map((p,i)=>`${i+1}. ${p}`).join('\n');
  return `${r.nome} (1 persona, circa ${total(r)} kcal)\n\nIngredienti:\n${ing}\n\nProcedimento:\n${st}${r.consiglio?'\n\nConsiglio: '+r.consiglio:''}`;
}
async function copy(txt,b){
  try{await navigator.clipboard.writeText(txt);b.textContent='Copiata'}catch(err){
    const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');b.textContent='Copiata'}catch(e2){b.textContent='Non riuscito'}ta.remove()}
  setTimeout(()=>b.textContent='Copia',2000);
}
function cooked(r){
  const prev=JSON.parse(JSON.stringify(mag));const changed=[];
  (r.ingredienti||[]).forEach(x=>{
    if(x.da_comprare||!num(x.q))return;
    const it=findMag(x.nome);
    if(!it)return;
    const d=conv(num(x.q),x.u||'g',it.u);if(d==null)return;
    it.q=Math.max(0,Math.round((num(it.q)-d)*100)/100);changed.push(it.n);
  });
  const gone=mag.filter(m=>num(m.q)<=0).map(m=>m.n);
  if(gone.length){finiti=[...gone,...finiti.filter(n=>!gone.includes(n))].slice(0,12);store.set('cc-finiti',finiti)}
  mag=mag.filter(m=>num(m.q)>0);
  const s=saved.find(x=>x.id===r.id);if(s){s.cucinata=(s.cucinata||0)+1;saveSaved()}
  renderMag();
  toast(changed.length?`Magazzino aggiornato: ${changed.length} ingredienti scalati${gone.length?`, finiti: ${gone.join(', ')}`:''}`:'Nessun ingrediente del magazzino da scalare',changed.length?()=>{mag=prev;renderMag()}:null);
  if(!$('#v-salvate').hidden)renderSaved();
}
function toggleCard(c){
  if(!c||!c.querySelector('.rtog'))return;
  const on=!c.classList.contains('open');c.classList.toggle('open',on);
  const t=c.querySelector('.rtog'),m=c.querySelector('.rmore');
  t.setAttribute('aria-expanded',String(on));t.querySelector('span').textContent=on?'Chiudi':'Leggi la ricetta';
  if(on)m.removeAttribute('inert');else{m.setAttribute('inert','');const r=c.getBoundingClientRect();if(r.top<0)c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
}
function onCard(e,list){
  const b=e.target.closest('button[data-a],.rsum[data-a]');if(!b)return;
  const id=b.closest('.rec').dataset.id,r=list().find(x=>x.id===id);if(!r)return;
  const a=b.dataset.a;
  if(a==='apri'){toggleCard(b.closest('.rec'));return}
  if(a==='copia')copy(asText(r),b);
  if(a==='spesa'){
    const prev=JSON.parse(JSON.stringify(spesa));const buy=(r.ingredienti||[]).filter(x=>x.da_comprare);
    buy.forEach(x=>{const u=['g','kg','ml','l','pz'].includes(x.u)?x.u:'pz';spAdd(x.nome,num(x.q)>0&&x.u!=='q.b.'?num(x.q):'',u)});
    saveSpesa();b.textContent='Nella lista ✓';burst(b,['#F0A21A','#FFD900']);
    toast(`Aggiunti alla spesa: ${buy.map(x=>x.nome).join(', ')}`,()=>{spesa=prev;saveSpesa()});
  }
  if(a==='cucinata'){cooked(r);burst(b,['#F0A21A','#E3170A','#FFD900','#F4B6C6'])}
  if(a==='salva'){
    if(isSaved(r)){saved=saved.filter(x=>x.id!==r.id);b.className='sm btn-bas';b.textContent='Mi piace, salvala';b.setAttribute('aria-pressed','false')}
    else{saved.unshift({...r,data:Date.now(),target:num(r.target)||(useKcal?+kc.value:0)});b.className='sm saved-on';b.textContent='Salvata ✓';b.setAttribute('aria-pressed','true');toast('Aggiunta alle ricette salvate');burst(b,['#F4B6C6','#E3170A','#F4B6C6'])}
    saveSaved();
  }
  if(a==='rimuovi'){const prev=saved.slice();saved=saved.filter(x=>x.id!==r.id);saveSaved();renderSaved();toast('Ricetta rimossa',()=>{saved=prev;saveSaved();renderSaved()})}
}
$('#out').addEventListener('click',e=>onCard(e,()=>recs));
$('#saved').addEventListener('click',e=>onCard(e,()=>saved));
function renderSaved(){
  const q=norm($('#cerca-sav').value);
  const list=saved.filter(r=>!q||norm(r.nome+' '+(r.ingredienti||[]).map(x=>x.nome).join(' ')).includes(q));
  $('#saved').innerHTML=saved.length?(list.length?list.map(r=>card(r,'saved')).join(''):'<div class="emptybox">Nessuna ricetta salvata corrisponde.</div>'):'<div style="grid-column:1/-1">'+emptyArt('Non hai ancora ricette salvate. In <a href="#crea" style="font-weight:600">Crea ricette</a> premi “Mi piace, salvala” su quelle che ti piacciono.')+'</div>';
}
$('#cerca-sav').addEventListener('input',renderSaved);

/* ---------- crea ---------- */
const parseJSON=t=>{const s=t.indexOf('{'),e=t.lastIndexOf('}');return JSON.parse(t.slice(s,e+1))};
let busy=false;
/* 3 richieste in parallelo, una ricetta ciascuna: la prima arriva in pochi secondi e ognuna compare appena pronta.
   Tetto massimo: 28 secondi per tutto, poi mostro quello che è arrivato. */
const LIMITE=28000;
async function crea(more){
  if(busy)return;
  const st=$('#status'),out=$('#out'),eb=$('#err');eb.innerHTML='';
  if(!mag.some(x=>num(x.q)>0)){st.innerHTML='Il magazzino è vuoto: <a href="#magazzino" style="font-weight:600">aggiungi i tuoi ingredienti</a>.';return}
  if(!badge()){st.textContent='Prima collega l\'AI: bastano due minuti, segui i passaggi qui sopra.';$('#key').focus();return}
  if(!aiOk){needAi(()=>crea(more));return}
  if(!more){shown=[];recs=[];out.innerHTML=''}
  busy=true;['#crea','#altre'].forEach(s=>$(s).disabled=true);$('#crea').textContent='Sto cucinando le idee…';
  out.insertAdjacentHTML('beforeend',`<div class="skel cook">${POT}<p>Sto mescolando gli ingredienti…</p></div>`);
  const skel=out.lastElementChild;
  ctl=new AbortController();const t0=Date.now(),dl=t0+LIMITE,N=3;let ok=0,ko=0,lastErr=null;
  const word=pasti.length>1?'menu':'ricette';
  const tick=()=>{st.textContent=`Sto inventando 3 ${word}${useKcal?` da circa ${kc.value} kcal`:''}… ${ok} di ${N} pronte · ${Math.round((Date.now()-t0)/1000)} s`};
  tick();const iv=setInterval(tick,500);$('#stop').hidden=false;
  const set={kcal:useKcal?+kc.value:0,manca:+$('#manca').value,tempo:$('#tempo').value,dieta:$('#dieta').value,pasti:pasti.slice()};
  const ang=angles();
  const one=async i=>{
    try{
      let p=prompt(ang[i]),v=null;
      /* se la ricetta usa ingredienti fuori posto, la scarto e ne chiedo un'altra finché c'è tempo */
      for(let tent=0;tent<2;tent++){
        const text=getKey()?await askGemini(p,null,dl):(await claudeSample(p,{cache:false,signal:ctl.signal})).text;
        let data;try{data=parseJSON(text||'')}catch(x){throw new Error('json')}
        const r=(data.ricette||[]).filter(x=>x&&x.nome)[0];if(!r)throw new Error('vuoto');
        if(recs.some(x=>norm(x.nome)===norm(r.nome)))throw new Error('vuoto');
        flatten(r);const inc=incoerenze(r,data.analisi);
        if(inc.length&&tent===0&&dl-Date.now()>9000){p=prompt(ang[i])+`\nATTENZIONE: la proposta "${r.nome}" è stata scartata perché ${inc.join('; ')}. Riparti da un piatto vero di riferimento e usa solo ingredienti adatti a quel piatto.`;continue}
        if(inc.length)throw new Error('vuoto');
        v=verify({...r,id:uid(),target:useKcal?+kc.value:0},set);break;
      }
      recs.push(v);shown.push(v.nome);ok++;
      if(skel.isConnected)skel.insertAdjacentHTML('beforebegin',card(v,'new'));else out.insertAdjacentHTML('beforeend',card(v,'new'));
      if(ok===1)skel.querySelector('p').textContent='Le altre proposte stanno arrivando…';
    }catch(e){ko++;if(!lastErr||e.message==='key'||e.kind==='stop')lastErr=e}
    tick();
  };
  try{
    await Promise.all(Array.from({length:N},(x,i)=>one(i)));
    skel.remove();
    const secs=Math.round((Date.now()-t0)/1000);
    if(!ok)throw lastErr||new Error('vuoto');
    st.textContent=`${recs.length} ${recs.length===1&&word==='ricette'?'ricetta':word} per 1 persona${useKcal?`, circa ${kc.value} kcal${recs.length>1?` ciascun${pasti.length>1?'o':'a'}`:''}`:''} (in ${secs} s)${ko?` · ${ko===1?'1 proposta non è arrivata':ko+' proposte non sono arrivate'} in tempo`:''}. Salva ${pasti.length>1?'quelli':'quelle'} che ti piacciono.`;
    $('#more').hidden=false;
  }catch(e){
    skel.remove();
    st.textContent=recs.length?`${recs.length} ${word} per 1 persona.`:'';
    const msg=explain(e);
    eb.innerHTML=`<div class="err">${esc(msg.charAt(0).toUpperCase()+msg.slice(1))}${e&&e.log&&e.log.length?`<details style="margin-top:6px;font-size:13px"><summary>Dettagli tecnici</summary>${e.log.map(l=>`<div>${esc(l)}</div>`).join('')}</details>`:''}</div>`;
    if(e&&(e.message==='key'||keyBad(e.status,e.detail)))$('#set').open=true;
  }finally{clearInterval(iv);ctl=null;$('#stop').hidden=true;busy=false;['#crea','#altre'].forEach(s=>$(s).disabled=false);$('#crea').textContent='Crea ricette'}
}
$('#crea').addEventListener('click',()=>crea(false));
$('#stop').addEventListener('click',()=>{if(ctl)ctl.abort()});
$('#diagbtn').addEventListener('click',diagnose);
$('#altre').addEventListener('click',()=>crea(true));

/* ---------- menu del giorno ---------- */
function dailyPrompt(){
  const t=$('#tempo').value,k=kc.value,m=$('#manca').value,dieta=$('#dieta').value,stile=$('#stile').value;
  const inv=mag.filter(x=>num(x.q)>0).map(x=>`${x.n}: ${fmt(num(x.q))} ${x.u}`).join('; ')||'vuoto';
  return `Sei un cuoco italiano e nutrizionista. Oggi è {{DATA}}. Crea il MENU DEL GIORNO per UNA SOLA PERSONA: un PRANZO e una CENA.
Devono essere piatti SANI ed equilibrati (verdure, proteine magre, cereali integrali quando possibile, pochi grassi saturi e pochi zuccheri) ma anche BUONI e invitanti. Devono essere ORIGINALI: pranzo e cena diversi tra loro per ingrediente principale, tecnica e sapori, e adatti alla stagione.

IL MIO MAGAZZINO (ingrediente: quantità disponibile): ${inv}.
Ho sempre anche sale, pepe, olio extravergine d'oliva e acqua.

REGOLE OBBLIGATORIE:
1. Pranzo e cena sono ciascuno un pasto completo e bilanciato: un piatto unico oppure al massimo 2 portate.
2. CALORIE: ${useKcal?`circa ${k} kcal per ciascun pasto (tra ${Math.round(k*0.95)} e ${Math.round(k*1.05)}). Scegli i grammi per arrivarci, olio compreso`:'nessun obiettivo preciso: porzioni normali per una persona adulta. Indica comunque le kcal stimate di ogni ingrediente'}.
3. TEMPO: ${t==='qualsiasi'?'nessun limite':`al massimo ${t} minuti per pasto, cottura compresa`}.
4. ESIGENZE ALIMENTARI: ${dieta==='nessuna'?'nessuna':dieta+'. Non usare nessun ingrediente che non la rispetti'}.
5. DA COMPRARE: ${m==='0'?'NESSUN ingrediente: usa solo il magazzino più sale, pepe, olio e acqua':`al massimo ${m} ingredienti per pasto che non sono nel magazzino, segnati con "da_comprare": true`}.
6. QUANTITÀ: non usare più della quantità che ho di un ingrediente, contando pranzo e cena insieme.
7. STILE: ${stile}.
8. NON riproporre questi piatti dei giorni scorsi: {{EVITA}}.
${prefsText()}Se le regole rendono impossibile un pasto, proponi la soluzione più vicina e spiegalo nel campo "nota", altrimenti lascia "nota" vuota.
${gusto(m)}Descrizione in massimo 15 parole. Procedimento in massimo 5 passaggi brevi per ogni portata. "tipo" deve essere una di queste parole: colazione, spuntino, antipasto, primo, secondo, contorno, dolce.
Per ogni ingrediente indica quantità a crudo come numero "q" e unità "u" tra "g", "ml" o "pz", e le kcal di quella quantità. Per sale, pepe e spezie usa q 0 e u "q.b.". Usa per "nome" lo stesso nome del mio magazzino quando l'ingrediente viene da lì.
VELOCITÀ: rispondi subito, senza cercare la soluzione perfetta. Se i vincoli sono stretti (poche calorie o pochi ingredienti) scegli piatti semplici e porzioni piccole: i grammi esatti per le calorie li ricalcola l'app.
Rispondi SOLO con JSON valido, senza testo e senza blocchi di codice:
{"analisi":{"pranzo":{"riferimento":"","adatti":[],"scartati":[]},"cena":{"riferimento":"","adatti":[],"scartati":[]}},"ricette":[{"momento":"pranzo","nome":"","descrizione":"una frase invitante","abbinamento":"","tempo":"20 min in tutto","difficolta":"facile","portate":[{"tipo":"secondo","nome":"","ingredienti":[{"nome":"","q":0,"u":"g","kcal":0,"da_comprare":false}],"passaggi":["passo 1"]}],"proteine_g":0,"carboidrati_g":0,"grassi_g":0,"consiglio":"","nota":""},{"momento":"cena", "...":"stessi campi"}]}
Tutto in italiano.`;
}
let oggiRecs=[],busyDay=false,curView='magazzino';
function readMenu(){
  let m=null;try{m=JSON.parse((AND?AND.getMenu():localStorage.getItem('cc-dmenu'))||'null')}catch(e){m=null}
  return m&&m.date===todayStr()&&m.text?m:null;
}
function dayLabel(){return new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}
function loadOggi(){
  const m=readMenu();oggiRecs=[];if(!m)return oggiRecs;
  let data=null;try{data=parseJSON(m.text)}catch(e){data=null}
  const set={kcal:useKcal?+kc.value:0,manca:+$('#manca').value,tempo:$('#tempo').value,dieta:$('#dieta').value,pasti:[]};
  oggiRecs=((data&&data.ricette)||[]).filter(r=>r&&r.nome).slice(0,2).map((r,i)=>verify({...r,momento:r.momento||(i?'cena':'pranzo'),id:`oggi-${m.date}-${i}`,target:useKcal?+kc.value:0},set));
  if(oggiRecs.length){const hh=store.get('cc-dhist',[]);const ns=oggiRecs.map(r=>r.nome).filter(n=>!hh.includes(n));if(ns.length)store.set('cc-dhist',[...ns,...hh].slice(0,40))}
  return oggiRecs;
}
/* testata: sottotitolo per sezione; in Crea il menu di oggi lo sostituisce */
function setHead(v){
  const changed=v!==curView;curView=v||curView;
  const sub=$('#hsub'),td=$('#today');
  const showToday=curView==='crea';if(showToday)loadOggi();
  if(showToday){sub.hidden=true;td.hidden=false;renderToday()}
  else{td.hidden=true;sub.hidden=false;if(changed||!sub.textContent){sub.textContent=SUBS[curView]||'';sub.classList.remove('swap');void sub.offsetWidth;sub.classList.add('swap')}}
}
function renderToday(){
  const td=$('#today');const cap=`<span class="tcap">Menu di oggi · ${esc(dayLabel())}</span>`;
  const cols={pranzo:'var(--ora)',cena:'var(--pink)'};
  if(busyDay){td.innerHTML=cap+`<div class="tiles">${['pranzo','cena'].map(k=>`<div class="tile load" style="--c:${cols[k]}"><span class="tl">${k}</span><i></i><i></i><span class="tk">Sto preparando…</span></div>`).join('')}</div>`;return}
  if(oggiRecs.length){
    td.innerHTML=cap+`<div class="tiles">${oggiRecs.map((r,i)=>{const k=String(r.momento||'').toLowerCase().startsWith('cena')?'cena':(i?'cena':'pranzo');return `<button type="button" class="tile" data-i="${i}" style="--c:${cols[k]}" aria-label="${k}: ${esc(r.nome)}, ${total(r)} chilocalorie. Apri la ricetta"><span class="tl">${k}</span><b>${esc(r.nome)}</b><span class="tk">${total(r)} kcal</span></button>`}).join('')}</div>`;
    return;
  }
  td.innerHTML=cap+`<div class="tiles"><button type="button" class="tile wide" data-make style="--c:var(--red)"><span class="tl">Pranzo e cena</span><b>Crea il menu di oggi</b><span class="tk">Sani, gustosi, con quello che hai</span></button></div>`;
}
async function makeDay(){
  if(busyDay||busy)return;
  if(!mag.some(x=>num(x.q)>0)){toast('Il magazzino è vuoto: aggiungi prima i tuoi ingredienti');return}
  if(!badge()){toast('Prima collega l\'AI in Crea ricette → Collegamento AI');if(location.hash!=='#crea')location.hash='#crea';setTimeout(()=>{$('#set').open=true;$('#set').scrollIntoView({behavior:'smooth',block:'center'})},800);return}
  if(!aiOk){needAi(makeDay);return}
  busyDay=true;$('#mkday').disabled=true;$('#rdnew').disabled=true;setHead(curView);
  ctl=new AbortController();let ok=false;
  try{
    const hist=store.get('cc-dhist',[]);
    const p=dailyPrompt().replace('{{DATA}}',new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})).replace('{{EVITA}}',hist.slice(0,30).join('; ')||'nessuno');
    const text=getKey()?await askGemini(p,null,Date.now()+LIMITE):(await claudeSample(p,{cache:false,signal:ctl.signal})).text;
    const data=parseJSON(text||'');if(!data||!Array.isArray(data.ricette)||!data.ricette.length)throw new Error('vuoto');
    if(AND)AND.putMenu(todayStr(),text);else store.set('cc-dmenu',{date:todayStr(),text});
    ok=true;
  }catch(e){const msg=explain(e);toast(msg.charAt(0).toUpperCase()+msg.slice(1))}
  finally{ctl=null;busyDay=false;$('#mkday').disabled=false;$('#rdnew').disabled=false}
  setHead(curView);
  if(ok)toast('Ecco il menu di oggi: tocca un piatto per la ricetta');
}
function openOggi(){
  if(location.hash!=='#crea')location.hash='#crea';
  setTimeout(()=>{scrollTo({top:0,behavior:'smooth'});setHead('crea');if(!readMenu())makeDay()},500);
}
function openDetail(i){
  const r=oggiRecs[i];if(!r)return;
  const k=String(r.momento||'').toLowerCase().startsWith('cena')?'Cena':'Pranzo';
  $('#rd-title').textContent=k;$('#rd-kick').textContent='Menu di oggi · '+dayLabel();
  $('#rdout').innerHTML=card(r,'new',true);
  openPanel('rdet');
}
$('#today').addEventListener('click',e=>{
  if(e.target.closest('[data-make]')){makeDay();return}
  const t=e.target.closest('.tile[data-i]');if(t)openDetail(+t.dataset.i);
});
$('#rdout').addEventListener('click',e=>onCard(e,()=>oggiRecs));
$('#rdnew').addEventListener('click',()=>{closePanel();if(AND)AND.putMenu('','');else store.set('cc-dmenu',null);setTimeout(makeDay,300)});

/* ---------- impostazioni ---------- */
function applyKcal(){$('.kcal').hidden=!useKcal}
function renderSettings(){
  $('#opt-kcal').checked=useKcal;$('#opt-daily').checked=!!daily.on;
  $('#opt-time').value=`${pad(daily.h)}:${pad(daily.m)}`;
  $('#timerow').classList.toggle('off',!daily.on);
  $('#kstate').textContent=getKey()?'Collegata e pronta':(claudeSample?'Attiva in Claude':'Da impostare: tocca per collegarla');
  const ns=$('#nstate');
  if(!AND){ns.textContent='Le notifiche funzionano nell\'app Android. Qui puoi creare il menu di oggi con il pulsante qui sotto.';$('#exactnote').hidden=true;$('#batnote').hidden=true;return}
  const s=AND.notif();
  if(!daily.on)ns.textContent='Spenta';
  else if(!aiOk)ns.innerHTML='In pausa: serve la tua conferma sull\'uso dell\'intelligenza artificiale. <button type="button" class="btn-ghost sm" id="askai">Conferma</button>';
  else if(s==='ok')ns.textContent=`Attiva: ogni giorno alle ${pad(daily.h)}:${pad(daily.m)}`+(getKey()?'':' · serve il collegamento AI');
  else if(s==='ask')ns.innerHTML='Serve il permesso per mostrare le notifiche. <button type="button" class="btn-ghost sm" id="asknot">Consenti</button>';
  else ns.innerHTML='Le notifiche dell\'app sono bloccate. <button type="button" class="btn-ghost sm" id="opennot">Attivale</button>';
  $('#exactnote').hidden=!daily.on||AND.exactOk();
  $('#batnote').hidden=!daily.on||AND.batteryOk();
}
$('#opt-kcal').addEventListener('change',e=>{useKcal=e.target.checked;store.set('cc-usekcal',useKcal);applyKcal();syncDaily();toast(useKcal?'Calorie attive nelle ricette':'Calorie spente: porzioni normali per una persona')});
$('#opt-daily').addEventListener('change',e=>{
  if(e.target.checked&&!aiOk){e.target.checked=false;needAi(()=>{const c=$('#opt-daily');c.checked=true;c.dispatchEvent(new Event('change'))});return}
  daily.on=e.target.checked;store.set('cc-daily',daily);
  if(daily.on&&AND&&AND.notif()==='ask')AND.askNotif();
  renderSettings();syncDaily();setHead(curView);
  if(daily.on)toast(`Ogni giorno alle ${pad(daily.h)}:${pad(daily.m)} riceverai pranzo e cena`);
});
$('#opt-time').addEventListener('change',e=>{const [h,m]=String(e.target.value||'12:00').split(':').map(Number);daily.h=isFinite(h)?h:12;daily.m=isFinite(m)?m:0;store.set('cc-daily',daily);renderSettings();syncDaily()});
$('#settings').addEventListener('click',e=>{
  if(e.target.closest('#askai')){needAi(()=>{syncDaily();renderSettings()});return}
  if(!AND)return;
  if(e.target.closest('#asknot'))AND.askNotif();
  if(e.target.closest('#opennot'))AND.openNotifSettings();
  if(e.target.closest('#openexact'))AND.openExact();
  if(e.target.closest('#openbat'))AND.openBattery();
});
$('#testlater').addEventListener('click',()=>{if(!AND){toast('Le notifiche funzionano nell\'app Android');return}if(AND.notif()!=='ok'){AND.askNotif();return}AND.testLater();toast('Ora chiudi l\'app: tra 1 minuto arriva la notifica')});
$('#testnot').addEventListener('click',()=>{if(!AND){toast('Le notifiche funzionano nell\'app Android');return}if(AND.notif()!=='ok'){AND.askNotif();return}AND.testNotify();toast('Notifica inviata: guarda in alto sul telefono')});
$('#mkday').addEventListener('click',()=>{closePanel();setTimeout(openOggi,350)});
$('#gokey').addEventListener('click',()=>{closePanel();setTimeout(()=>{if(location.hash!=='#crea')location.hash='#crea';setTimeout(()=>{$('#set').open=true;$('#set').scrollIntoView({behavior:'smooth',block:'center'})},800)},350)});

/* gusti e allergie: editor */
const IC_ALL='<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.8 1.8 20.6h20.4Zm-1.1 6.4h2.2v5.9h-2.2Zm0 7.4h2.2v2.1h-2.2Z"/></svg>';
const IC_NO='<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 2.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2Z"/><rect x="10.9" y="3.4" width="2.2" height="17.2" rx="1.1" transform="rotate(-45 12 12)"/></svg>';
const IC_SI='<svg viewBox="0 0 24 24"><path d="M12 20.6 4.3 13A4.9 4.9 0 0 1 12 6.7a4.9 4.9 0 0 1 7.7 6.3Z"/></svg>';
const PF={
  all:{t:'Allergie e intolleranze',d:'Non li userò mai, né nelle ricette né nel menu del giorno. Se una ricetta li contiene comunque, te lo segnalo.',ic:IC_ALL,c:'var(--red)',g:'#fff',ct:'#fff',ph:'Altro, es. kiwi',pre:['glutine','lattosio','uova','frutta a guscio','arachidi','pesce','crostacei','molluschi','soia','sesamo','sedano','senape']},
  no:{t:'Non mi piace',d:'Cerco di non usarli.',ic:IC_NO,c:'var(--ora)',g:'#1a1000',ct:'#1a1000',ph:'Altro, es. cavolfiore',pre:['funghi','cipolla','aglio','peperoni','melanzane','olive','capperi','acciughe','coriandolo','piccante']},
  si:{t:'Mi piace',d:'Li preferisco quando ha senso.',ic:IC_SI,c:'var(--pink)',g:'#4a1424',ct:'#3a0f1c',ph:'Altro, es. zucca',pre:['pollo','pesce','legumi','pasta','riso','verdure','formaggi','uova','cucina asiatica','dolci']}
};
const cap1=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
function savePf(){store.set('cc-pref',pf);syncDaily();usesLine()}
function renderPf(){
  $('#pfgroup').innerHTML=Object.entries(PF).map(([k,d])=>{
    const sel=pf[k],extra=sel.filter(x=>!d.pre.includes(x));
    return `<div class="st-block" data-pf="${k}" style="--cc:${d.c};--ct:${d.ct}">
      <div class="pf-head"><span class="st-ic" style="--c:${d.c};--g:${d.g}" aria-hidden="true">${d.ic}</span><div class="st-txt"><b>${d.t}</b><span>${d.d}</span></div></div>
      <div class="chips" role="group" aria-label="${d.t}">${d.pre.map(x=>`<button type="button" class="chip" data-v="${esc(x)}" aria-pressed="${sel.includes(x)}">${esc(cap1(x))}</button>`).join('')}${extra.map(x=>`<button type="button" class="chip" data-v="${esc(x)}" aria-pressed="true" aria-label="Togli ${esc(x)}">${esc(cap1(x))}<span class="rm" aria-hidden="true">×</span></button>`).join('')}</div>
      <form class="pf-add" autocomplete="off"><input type="text" placeholder="${d.ph}" aria-label="Aggiungi a: ${d.t}"><button type="submit" class="btn-ghost">Aggiungi</button></form>
    </div>`}).join('');
}
function pfToggle(k,v,on){
  pf[k]=pf[k].filter(x=>x!==v);if(on)pf[k].push(v);
  if(on&&(k==='no'||k==='si')){const o=k==='no'?'si':'no';pf[o]=pf[o].filter(x=>x!==v)}
  savePf();
}
$('#pfgroup').addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;const k=b.closest('[data-pf]').dataset.pf,v=b.dataset.v;
  const on=b.getAttribute('aria-pressed')!=='true';pfToggle(k,v,on);
  if(!PF[k].pre.includes(v)&&!on){b.remove();return}
  if(on&&(k==='no'||k==='si')){renderPf();return}
  b.setAttribute('aria-pressed',String(on));
});
$('#pfgroup').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,k=f.closest('[data-pf]').dataset.pf,inp=f.querySelector('input');
  const vals=inp.value.split(/[,;]/).map(s=>s.trim().toLowerCase()).filter(Boolean);if(!vals.length)return;
  vals.forEach(v=>{if(!pf[k].includes(v))pfToggle(k,v,true)});
  renderPf();const ni=$(`[data-pf="${k}"] .pf-add input`);if(ni)ni.focus();
  toast(k==='all'?'Allergia salvata: non lo userò mai':'Gusti aggiornati');
});
function openGusti(){openSettings();setTimeout(()=>{const g=$('#gusti');if(g)g.scrollIntoView({behavior:'smooth',block:'start'})},450)}

/* ---------- tutorial ---------- */
const TOURS={
  spesa:[
    {t:'Lista della spesa',p:'Qui scrivi cosa comprare e, quando fai la spesa, con un tocco i prodotti passano nel magazzino. Ti mostro come.'},
    {sel:'#sadd',t:'Scrivi cosa ti serve',p:'Scrivi un prodotto e premi Aggiungi. Puoi metterne tanti insieme separati da virgola: «latte, uova, pane». La quantità è facoltativa.'},
    {sel:'#ssugg',t:'Suggerimenti automatici',p:'Qui trovi quello che è finito o sta per finire nel magazzino. Toccalo per metterlo in lista.'},
    {sel:'#slist',t:'Spunta mentre compri',p:'Tocca il cerchio quando metti un prodotto nel carrello. Alla fine premi «Metti nel magazzino»: i prodotti passano nel magazzino da soli.'},
    {sel:'#copia-spe',t:'Condividi la lista',p:'Copia la lista e incollala dove vuoi, per esempio su WhatsApp.'}
  ],
  magazzino:[
    {t:'Benvenuto in Cosa cucino',p:'Questo è il tuo magazzino: tutto quello che hai in frigo e in dispensa. Le ricette partono da qui.'},
    {sel:'#fadd',t:'Aggiungi quello che hai',p:'Scrivi l\'ingrediente, la quantità e l\'unità. Se c\'è già, le quantità si sommano.'},
    {sel:'#sugg',t:'Aggiunte rapide',p:'Un tocco e aggiungi gli ingredienti più comuni con una quantità tipica.'},
    {sel:'#inv',t:'Il tuo magazzino',p:'Cambia quantità e unità direttamente qui. Il pallino rosso vuol dire che sta per finire. Con × lo togli, e puoi sempre annullare.'},
    {sel:'.tabs',t:'Le quattro sezioni',p:'Spesa, Magazzino, Crea e Salvate. I numeri dicono quanti elementi ci sono in ognuna.'},
    {sel:'#opengear',t:'Impostazioni',p:'Qui imposti allergie e gusti, le calorie, la notifica del menu del giorno e rivedi questi tutorial quando vuoi.'}
  ],
  crea:[
    {t:'Crea ricette',p:'Qui l\'AI inventa ricette nuove con quello che hai nel magazzino, per una persona.'},
    {sel:'#today',t:'Il menu di oggi',p:'Un pranzo e una cena sani pensati per te. Tocca un riquadro per leggere la ricetta completa.'},
    {sel:'.kcal',t:'Le calorie',p:'Scegli quante calorie vuoi per questo pasto: le dosi si adattano da sole.'},
    {sel:'#meals',t:'Le portate',p:'Scegline una o più. Se ne scegli più di una, creo un menu completo che sta bene insieme.'},
    {sel:'.opts',t:'Tempo, dieta e spesa',p:'Decidi quanto tempo hai, se segui una dieta e quanti ingredienti sei disposto a comprare.'},
    {sel:'.extra',t:'Hai un desiderio?',p:'Scrivi cosa ti va: «qualcosa di caldo», «usa le zucchine», «niente forno»…'},
    {sel:'#crea',t:'Crea!',p:'Ricevi 3 proposte nuove. Se non ti convincono, chiedine altre 3 diverse. Quelle che ti piacciono salvale con un tocco.'},
    {sel:'#set',t:'Collegamento AI',p:'Le ricette le scrive Google Gemini: qui inserisci la chiave gratuita, una volta sola.'}
  ],
  salvate:[
    {t:'Ricette salvate',p:'Qui trovi le ricette che ti sono piaciute, sempre pronte da rifare.'},
    {sel:'#cerca-sav',t:'Cerca',p:'Cerca per nome o per ingrediente.'},
    {sel:'#saved',t:'Le tue ricette',p:'«L\'ho cucinata» toglie dal magazzino gli ingredienti usati. «Aggiungi alla spesa» mette in lista quelli che mancano.'}
  ]
};
let seenT=store.get('cc-tut',{});if(!seenT||typeof seenT!=='object')seenT={};
let tour=null,booted=false;
function visEl(sel){const e=document.querySelector(sel);if(!e||e.hidden||e.closest('[hidden]'))return null;const r=e.getBoundingClientRect();return r.width>4&&r.height>4?e:null}
function maybeTour(v){
  if(seenT[v])return;clearTimeout(maybeTour.tm);
  maybeTour.tm=setTimeout(()=>{if(curView===v&&!seenT[v])startTour(v)},booted?1150:2500);
}
function startTour(v){
  if(tour||panel||docK||!TOURS[v]||curView!==v||!$('#sheet').hidden||!$('#aiok').hidden)return;
  const steps=TOURS[v].filter(s=>!s.sel||visEl(s.sel));if(!steps.length)return;
  seenT[v]=true;store.set('cc-tut',seenT);
  tour={v,steps,i:0,opener:document.activeElement};
  const t=$('#tour');t.hidden=false;t.classList.add('first');document.body.classList.add('noscroll');
  try{history.pushState({cc:'tour'},'')}catch(e){}
  requestAnimationFrame(()=>t.classList.add('on'));
  showStep(0);
  setTimeout(()=>t.classList.remove('first'),450);
}
function showStep(i){
  if(!tour)return;tour.i=i;const s=tour.steps[i],n=tour.steps.length,tip=$('#tourtip');
  $('#tour-k').textContent=`${TITLES[tour.v]} · ${i+1} di ${n}`;
  $('#tour-t').textContent=s.t;$('#tour-p').textContent=s.p;
  $('#tour-dots').innerHTML=tour.steps.map((x,k)=>`<i class="${k===i?'on':''}"></i>`).join('');
  tip.querySelector('[data-tour=prev]').hidden=i===0;
  tip.querySelector('[data-tour=next]').textContent=i===n-1?'Ho capito':'Avanti';
  tip.classList.remove('in');
  const el=s.sel&&document.querySelector(s.sel);
  if(el){const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-230)scrollTo({top:Math.max(0,scrollY+r.top-Math.max(80,innerHeight*.18)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
  setTimeout(()=>{placeTour();const b=tip.querySelector('[data-tour=next]');if(b)b.focus({preventScroll:true})},el?360:30);
}
function placeTour(){
  if(!tour)return;const s=tour.steps[tour.i],el=s.sel&&document.querySelector(s.sel);
  const tip=$('#tourtip'),hole=$('#tourhole'),vw=innerWidth,vh=innerHeight,tw=tip.offsetWidth,th=tip.offsetHeight;
  const ov=$('#tour');
  if(!el){hole.classList.add('none');ov.classList.add('dim');
    tip.dataset.arrow='none';tip.style.top=Math.max(12,(vh-th)/2)+'px';tip.style.left=Math.max(12,(vw-tw)/2)+'px';tip.classList.add('in');return}
  hole.classList.remove('none');ov.classList.remove('dim');
  const r=el.getBoundingClientRect(),pad=8;
  let top=Math.max(6,r.top-pad),left=Math.max(6,r.left-pad);
  let w=Math.min(r.right+pad,vw-6)-left,h=Math.min(r.bottom+pad,vh-6)-top;
  h=Math.min(h,vh*.5);
  Object.assign(hole.style,{top:top+'px',left:left+'px',width:w+'px',height:h+'px'});
  const below=top+h+16;let tt;
  if(vh-below-12>=th){tt=below;tip.dataset.arrow='up'}
  else if(top-16-12>=th){tt=top-16-th;tip.dataset.arrow='down'}
  else{tt=vh-th-12;tip.dataset.arrow='none'}
  const cx=left+w/2;let tl=Math.max(12,Math.min(vw-tw-12,cx-tw/2));
  tip.style.top=tt+'px';tip.style.left=tl+'px';tip.style.setProperty('--ax',Math.max(22,Math.min(tw-22,cx-tl))+'px');
  tip.classList.add('in');
}
function endTour(fromPop){
  if(!tour)return;const op=tour.opener;tour=null;
  const t=$('#tour');t.classList.remove('on');$('#tourtip').classList.remove('in');
  setTimeout(()=>{if(!tour)t.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:260);
  if(!panel)document.body.classList.remove('noscroll');
  if(!fromPop&&history.state&&history.state.cc==='tour'){try{history.back()}catch(e){}}
  if(op&&op.focus)try{op.focus({preventScroll:true})}catch(e){}
}
$('#tour').addEventListener('click',e=>{
  const b=e.target.closest('[data-tour]');if(!b||!tour)return;const a=b.dataset.tour;
  if(a==='end')endTour();
  if(a==='prev'&&tour.i>0)showStep(tour.i-1);
  if(a==='next'){if(tour.i<tour.steps.length-1)showStep(tour.i+1);else endTour()}
});
addEventListener('resize',()=>{if(tour)placeTour()});
addEventListener('scroll',()=>{if(tour)requestAnimationFrame(placeTour)},{passive:true});
document.addEventListener('keydown',e=>{
  if(!tour)return;
  if(e.key==='Escape'){e.preventDefault();endTour()}
  else if(e.key==='ArrowRight'){e.preventDefault();$('#tourtip [data-tour=next]').click()}
  else if(e.key==='ArrowLeft'&&tour.i>0){e.preventDefault();showStep(tour.i-1)}
  else if(e.key==='Tab'){const f=[...$('#tourtip').querySelectorAll('button')].filter(x=>!x.hidden);const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
});
const TUTC={spesa:['var(--ora)','#1a1000'],magazzino:['var(--yel)','#2a2100'],crea:['var(--red)','#fff'],salvate:['var(--pink)','#4a1424']};
const CHEV='<svg class="st-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function renderTut(){
  $('#tutlist').innerHTML=VIEWS.map(v=>`<button type="button" class="st-row st-link" data-tut="${v}"><span class="st-ic" style="--c:${TUTC[v][0]};--g:${TUTC[v][1]}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.6v12.8l10.2-6.4Z"/></svg></span><span class="st-txt"><b>${TITLES[v]}</b><span>${TOURS[v].length} passaggi${seenT[v]?' · già visto':''}</span></span>${CHEV}</button>`).join('')
    +`<button type="button" class="st-row st-link" data-tut="reset"><span class="st-ic" style="--c:#8a8580" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4.5a7.5 7.5 0 1 1-7.1 9.9l2.2-.8A5.2 5.2 0 1 0 8.3 8.3L10.5 10.5H4V4l2.6 2.6A7.5 7.5 0 0 1 12 4.5Z"/></svg></span><span class="st-txt"><b>Rivedi i tutorial da capo</b><span>Ripartono da soli la prima volta che apri ogni sezione</span></span>${CHEV}</button>`;
}
$('#tutlist').addEventListener('click',e=>{
  const b=e.target.closest('[data-tut]');if(!b)return;const v=b.dataset.tut;
  if(v==='reset'){seenT={};store.set('cc-tut',seenT);renderTut();closePanel();setTimeout(()=>maybeTour(curView),400);toast('Tutorial riattivati');return}
  closePanel();const same=curView===v;
  setTimeout(()=>{if(!same)location.hash='#'+v;setTimeout(()=>{if(curView===v)startTour(v)},same?150:1150)},380);
});

/* ---------- consenso IA ---------- */
let aiCb=null;
function needAi(yes,no){if(aiOk){yes();return}aiCb=[yes,no];$('#aiok').hidden=false;setTimeout(()=>$('#aiokyes').focus({preventScroll:true}),50)}
function aiDone(ok){$('#aiok').hidden=true;const c=aiCb;aiCb=null;if(ok){aiOk=true;store.set('cc-aiok',true);syncDaily()}if(c&&c[ok?0:1])c[ok?0:1]()}
$('#aiokyes').addEventListener('click',()=>aiDone(true));
$('#aiokno').addEventListener('click',()=>aiDone(false));
$('#aiok').addEventListener('click',e=>{if(e.target.id==='aiok')aiDone(false)});

/* ---------- aiuto e note legali ---------- */
const LEGAL_IC={
  faq:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.6a9.4 9.4 0 1 1 0 18.8 9.4 9.4 0 0 1 0-18.8Zm-.1 4.2c-1.9 0-3.3 1.1-3.5 2.9h2.2c.1-.7.6-1.1 1.3-1.1.8 0 1.3.5 1.3 1.1 0 .6-.3.9-1.1 1.4-.9.6-1.3 1.2-1.3 2.4v.5h2.1v-.4c0-.6.2-.9 1-1.4.9-.6 1.6-1.3 1.6-2.6 0-1.7-1.4-2.8-3.6-2.8Zm-.2 8.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/></svg>',
  contatti:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M3 5.5h18v13H3Zm2.3 2.2V16h13.4V7.7L12 12.4Zm1.6-.1L12 11.1l5.1-3.5Z"/></svg>',
  terms:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M6 2.5h8.5L19 7v14.5H6Zm2.5 7v1.8h8V9.5Zm0 3.6v1.8h8v-1.8Zm0 3.6v1.8h5.5v-1.8Z"/></svg>',
  privacy:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M7.6 10V7.6a4.4 4.4 0 0 1 8.8 0V10H18v11H6V10Zm2.3 0h4.2V7.6a2.1 2.1 0 0 0-4.2 0Zm2.1 3.4a1.5 1.5 0 0 0-.9 2.7v1.7h1.8v-1.7a1.5 1.5 0 0 0-.9-2.7Z"/></svg>',
  ai:'<svg viewBox="0 0 24 24"><path d="M11 2.5 13.2 9l6.3 2.2-6.3 2.2L11 20l-2.2-6.6L2.5 11.2 8.8 9Z"/><path d="M18.5 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/></svg>',
  salute:'<svg viewBox="0 0 24 24"><path d="M9.4 3h5.2v6.4H21v5.2h-6.4V21H9.4v-6.4H3V9.4h6.4Z"/></svg>',
  perms:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.4 20 5.5v6c0 5-3.4 8.7-8 10.1-4.6-1.4-8-5.1-8-10.1v-6Zm3.6 6.4-4.5 4.6-2.3-2.3-1.4 1.4 3.7 3.7 5.9-6Z"/></svg>',
  lic:'<svg viewBox="0 0 24 24"><path d="M4 4.5h6a2.6 2.6 0 0 1 2 1 2.6 2.6 0 0 1 2-1h6v14h-6a2.4 2.4 0 0 0-2 1 2.4 2.4 0 0 0-2-1H4Z"/></svg>',
  wipe:'<svg viewBox="0 0 24 24"><path d="M9 2.8h6l1 1.7h4.2v2.6H3.8V4.5H8Zm-3.6 5.7h13.2l-1 13H6.4Z"/></svg>'
};
const LEGAL=[
  ['helpgroup',[['faq','var(--ora)','#1a1000','Domande frequenti','Le risposte ai dubbi più comuni'],['contatti','#3a8f6b','#fff','Contatti','Domande, segnalazioni, richieste sui dati']]],
  ['legalgroup',[['terms','#5b6b8a','#fff','Termini e condizioni','Le regole d\'uso dell\'app'],['privacy','#2f6fd6','#fff','Informativa sulla privacy','Quali dati usiamo e perché (GDPR)'],['ai','var(--pink)','#4a1424','Intelligenza artificiale','Come e dove usiamo l\'IA'],['salute','var(--red)','#fff','Salute e allergie','Avvertenze importanti'],['perms','#8a8580','#fff','Permessi dell\'app','A cosa servono'],['lic','#8a8580','#fff','Licenze e crediti','Caratteri, librerie e marchi'],['wipe','var(--red)','#fff','Elimina tutti i miei dati','Cancella tutto da questo telefono']]]
];
function renderLegal(){
  LEGAL.forEach(([id,rows])=>{$('#'+id).innerHTML=rows.map(([k,c,g,t,s])=>`<button type="button" class="st-row st-link${k==='wipe'?' danger':''}" data-doc="${k}"><span class="st-ic" style="--c:${c};--g:${g}" aria-hidden="true">${LEGAL_IC[k]}</span><span class="st-txt"><b>${t}</b><span>${s}</span></span>${CHEV}</button>`).join('')});
}
let docK=null,docOpener=null,skipPop=0;
function docHTML(s){
  const d=window.CCDEV||{};
  return String(s).split('{{NOME}}').join(d.nome?esc(d.nome):'<span class="phd">[nome dello sviluppatore]</span>')
    .split('{{EMAIL}}').join(d.email?`<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`:'<span class="phd">[email di contatto]</span>')
    .split('{{CITTA}}').join(d.citta?', '+esc(d.citta):'').split('{{DATA}}').join(esc(window.CCDOCS_DATE||''));
}
function openDoc(k){
  const D=(window.CCDOCS||{})[k];if(!D)return;
  $('#doc-t').textContent=D.t;
  $('#docin').innerHTML=D.items?(D.search?'<input type="search" class="faq-q" id="faqq" placeholder="Cerca una domanda" aria-label="Cerca tra le domande">':'')
    +`<div class="faqs">${D.items.map(([q,a])=>`<details class="faq"><summary>${esc(q)}</summary><div>${docHTML(a)}</div></details>`).join('')}</div><p class="faq-none" id="faqnone" hidden>Nessuna domanda trovata. Scrivici dai Contatti.</p>`
    :docHTML(D.html);
  $('#docbody').scrollTop=0;$('#doc .st-head').classList.remove('shadow');
  if(!docK){
    docOpener=document.activeElement;const el=$('#doc');el.hidden=false;document.body.classList.add('noscroll');
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('open')));
    try{history.pushState({cc:'doc'},'')}catch(e){}
  }
  docK=k;setTimeout(()=>$('#docback').focus({preventScroll:true}),60);
}
function closeDoc(fromPop){
  if(!docK)return;docK=null;const el=$('#doc');el.classList.remove('open');
  setTimeout(()=>{if(!docK)el.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:380);
  if(!panel&&!tour)document.body.classList.remove('noscroll');
  if(!fromPop&&history.state&&history.state.cc==='doc'){skipPop++;try{history.back()}catch(e){skipPop--}}
  if(docOpener&&docOpener.focus)try{docOpener.focus({preventScroll:true})}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(b){e.preventDefault();openDoc(b.dataset.doc)}});
$('#docback').addEventListener('click',()=>closeDoc());
$('#docbody').addEventListener('scroll',e=>$('#doc .st-head').classList.toggle('shadow',e.target.scrollTop>4),{passive:true});
$('#docin').addEventListener('input',e=>{
  if(e.target.id!=='faqq')return;const q=norm(e.target.value);let n=0;
  document.querySelectorAll('#docin .faq').forEach(d=>{const ok=!q||norm(d.textContent).includes(q);d.hidden=!ok;if(ok)n++;if(q&&ok&&norm(d.querySelector('summary').textContent).includes(q))d.open=true});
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

/* pannelli a tutto schermo (impostazioni e ricetta del menu di oggi) */
let panel=null,panelTm=null,opener=null;
function openPanel(id){
  if(panel)return;const s=$('#'+id);panel=s;opener=document.activeElement;clearTimeout(panelTm);
  s.hidden=false;const b=s.querySelector('.st-body');if(b)b.scrollTop=0;s.querySelector('.st-head').classList.remove('shadow');
  document.body.classList.add('noscroll');
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('open')));
  try{history.pushState({cc:id},'')}catch(e){}
  setTimeout(()=>{const c=s.querySelector('[data-close]');if(c)c.focus({preventScroll:true})},60);
}
function closePanel(fromPop){
  if(!panel)return;const s=panel;panel=null;
  s.classList.remove('open');document.body.classList.remove('noscroll');
  clearTimeout(panelTm);panelTm=setTimeout(()=>{s.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:440);
  if(!fromPop&&history.state&&history.state.cc){try{history.back()}catch(e){}}
  if(opener&&opener.focus)opener.focus({preventScroll:true});
}
function openSettings(){renderSettings();renderPf();renderTut();renderLegal();openPanel('settings')}
const closeSettings=closePanel;
$('#opengear').addEventListener('click',openSettings);
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closePanel()));
addEventListener('popstate',()=>{if(skipPop){skipPop--;return}if(docK){closeDoc(true);return}if(panel)closePanel(true);if(tour)endTour(true)});
document.querySelectorAll('.settings .st-body').forEach(b=>b.addEventListener('scroll',e=>e.target.closest('.st-panel').querySelector('.st-head').classList.toggle('shadow',e.target.scrollTop>4),{passive:true}));
document.addEventListener('keydown',e=>{
  if(docK){if(e.key==='Escape'){e.preventDefault();closeDoc()}return}
  if(!$('#aiok').hidden){if(e.key==='Escape'){e.preventDefault();$('#aiokno').click()}return}
  if(!panel)return;
  if(e.key==='Escape'){e.preventDefault();closePanel();return}
  if(e.key!=='Tab')return;
  const f=[...panel.querySelectorAll('button:not([disabled]),input,a[href],summary')].filter(x=>x.offsetParent!==null);
  if(!f.length)return;const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
window.ccNotif=()=>renderSettings();
window.ccResume=()=>{if(panel&&panel.id==='settings')renderSettings();syncDaily();setHead(curView);window.ccOps()};
window.ccOpen=()=>{const o=AND?AND.takeOpen():'';if(o==='oggi')openOggi();if(o==='spesa'){if(panel)closePanel();setTimeout(()=>{location.hash='#spesa'},350)}};
/* operazioni arrivate da InForma: scala dal magazzino quello che hai mangiato, aggiungi alla spesa quello che manca */
window.ccOps=()=>{
  if(!AND||!AND.takeOps)return;let ops=[];try{ops=JSON.parse(AND.takeOps()||'[]')}catch(e){ops=[]}
  if(!Array.isArray(ops)||!ops.length)return;
  const used=[],shop=[];
  ops.forEach(o=>{
    if(!o||typeof o!=='object')return;
    if(o.t==='use'){
      const it=mag.find(m=>m.id===o.id)||findMag(o.n||'');if(!it)return;
      const d=o.u&&o.u!==it.u?conv(num(o.q),o.u,it.u):num(o.q);if(d==null||!(d>0))return;
      it.q=Math.max(0,Math.round((num(it.q)-d)*100)/100);if(!used.includes(it.n))used.push(it.n);
    }else if(o.t==='shop'&&o.n){
      spAdd(o.n,o.q===''||o.q==null||!(num(o.q)>0)?'':num(o.q),['g','kg','ml','l','pz'].includes(o.u)?o.u:'pz');shop.push(String(o.n).toLowerCase());
    }
  });
  const gone=mag.filter(m=>num(m.q)<=0).map(m=>m.n);
  if(gone.length){finiti=[...gone,...finiti.filter(n=>!gone.includes(n))].slice(0,12);store.set('cc-finiti',finiti)}
  mag=mag.filter(m=>num(m.q)>0);renderMag();saveSpesa();
  const parts=[];if(used.length)parts.push(`scalati dal magazzino: ${used.join(', ')}`);if(shop.length)parts.push(`in lista: ${shop.join(', ')}`);
  if(parts.length)toast('Da InForma · '+parts.join(' · '));
};

const APPV='1.20';
{const sf=document.querySelector('.st-foot');if(sf&&sf.firstChild)sf.firstChild.textContent='Cosa cucino · versione '+APPV;}
applyKcal();renderMag();saveSaved();saveSpesa();route();syncDaily();
if(daily.on&&!aiOk&&AND)setTimeout(()=>needAi(()=>{syncDaily()}),2300);
if(AND){try{const o=AND.takeOpen();if(o==='oggi')setTimeout(openOggi,300);if(o==='spesa')location.hash='#spesa'}catch(e){}}
setTimeout(()=>{window.ccOps();syncShare()},600);
setTimeout(()=>{const s=$('#splash');if(s)s.remove()},2000);
if(matchMedia('(prefers-reduced-motion: reduce)').matches){const s=$('#splash');if(s)s.remove()}
}
