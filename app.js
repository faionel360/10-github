'use strict';
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DN=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],DF=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],RG=n=>[...Array(n).keys()],MO=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DAY=864e5,utc=w=>Date.parse(w+'T00:00:00Z'),dd=(w,i)=>new Date(utc(desde(w))+i*DAY),lab=(w,i)=>DN[dd(w,i).getUTCDay()]+' '+dd(w,i).getUTCDate(),dfn=(w,i)=>DF[dd(w,i).getUTCDay()];
const nom=w=>{const a=dd(w,0),b=dd(w,dias(w)-1);return`${a.getUTCDate()} ${MO[a.getUTCMonth()]} al ${b.getUTCDate()} ${MO[b.getUTCMonth()]} ${b.getUTCFullYear()}`};
const hoy=()=>{const d=new Date(),t=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());const k=iso(t-((new Date(t).getUTCDay()+4)%7)*DAY),s=iso(utc(k)+7*DAY);return utc(desde(s))<=t?s:k};
const PRE='10gh:',V=w=>Array(largo(w)).fill(null),nuevo=w=>({ini:ini(w),am:V(w),pm:V(w),caf:V(w),esp:V(w),tcaf:null,tesp:null,aparte:null,filas:[],avisos:[],archivo:'',firma:''});
const cut=(x,n)=>Object.fromEntries(K.map(k=>[k,x[k].slice(0,n)])),pad=(v,o)=>[...v,...o.slice(v.length)]; // semana corta: el día que sobra no se toca ni se cuenta
const mem={};let fallo=false; // si el navegador no deja guardar, se sigue en memoria y se avisa
function abrir(w){let x=mem[w];if(!x)try{x=JSON.parse(localStorage.getItem(PRE+w))}catch(e){}
  const a=ini(w);if(a&&!(x&&x.ini===a)){ // semana que empieza antes del miércoles: corre lo guardado y copia (sin borrar) ese día de la semana anterior
    const s=-a,p=iso(utc(w)-7*DAY),j=(utc(desde(w))-utc(desde(p)))/DAY;let y=null;try{y=mem[p]||JSON.parse(localStorage.getItem(PRE+p))}catch(e){}
    x=x&&typeof x==='object'?{...x}:{};for(const k of K){const o=Array.isArray(x[k])?x[k]:[];x[k]=[...RG(s).map(i=>Array.isArray(y?.[k])&&j+i>=dias(p)?y[k][j+i]??null:null),...o]}
    if(Array.isArray(x.filas))x.filas=x.filas.map(f=>Array.isArray(f?.v)?{...f,v:[...Array(s).fill(null),...f.v]}:f);x.ini=a}
  const b=nuevo(w),n=v=>Number.isSafeInteger(v)&&v>=0?v:null;if(x&&typeof x==='object'){for(const k of K)if(Array.isArray(x[k]))b[k]=b[k].map((_,i)=>n(x[k][i]));for(const k of['tcaf','tesp','aparte'])b[k]=n(x[k]);
    if(Array.isArray(x.filas))b.filas=x.filas.filter(f=>Array.isArray(f?.v)&&f.v.length>=7).map(f=>({n:String(f.n),v:RG(largo(w)).map(i=>n(f.v[i]))}));if(Array.isArray(x.avisos))b.avisos=x.avisos.map(String);b.archivo=String(x.archivo||'');b.firma=String(x.firma||'')}return b}
function guardar(w,x){mem[w]=x;try{localStorage.setItem(PRE+w,JSON.stringify(x));fallo=false}catch(e){fallo=true}}
const firma=x=>JSON.stringify(K.map(k=>x[k])); // el resultado vale solo para los montos con que se comprobó
const hay=a=>a.some(x=>x!=null);
let w=hoy(),D=abrir(w),mal={},leyendo=false,aviso='';
{const p=iso(utc(w)-7*DAY);let u=null;try{u=localStorage.getItem(PRE+'ultima')}catch(e){} // vuelve a la última semana vista si es reciente
  if(u===p||u!==w&&!hay([...D.am,...D.pm])&&calc(cut(abrir(p),dias(p))).miss){w=p;D=abrir(p)}}

try{const x=JSON.parse(localStorage.getItem('10gh:actual')); // rescata lo anotado en la versión sin semanas
  if(x){const u=/^\d{4}-\d\d-\d\d$/.test(x.sem)?x.sem:w,y=abrir(u);if(K.some(k=>Array.isArray(x[k])&&hay(x[k]))&&!hay([...y.am,...y.pm])){localStorage.setItem(PRE+u,JSON.stringify(x));w=u;D=abrir(u)}localStorage.removeItem('10gh:actual')}}catch(e){}

const filas=(a,b)=>RG(8).map(i=>`<tr><td id="l-${a}-${i}"></td>${[a,b].map(k=>`<td><input id="${k}-${i}" inputmode="decimal" autocomplete="off"></td>`).join('')}</tr>`).join('');
$('b1').innerHTML=filas('am','pm');$('b2').innerHTML=filas('caf','esp');
const NAME={am:'10% AM',pm:'10% PM',caf:'Cafetería',esp:'Especies'},ins=[...document.querySelectorAll('td input')];
ins.forEach(e=>{const[k,i]=e.id.split('-');
  e.onchange=()=>{const r=parse(e.value);caja();if(r.e){mal[e.id]={t:e.value,m:r.e}}else{delete mal[e.id];D[k][i]=r.v;e.value=r.v==null?'':fmt(r.v);guardar(w,D)}pintar()};
  e.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();const t=+i+1<dias(w)&&$(k+'-'+(+i+1));t?t.focus():e.blur()}};e.onfocus=()=>e.select()});

const T=(h,b,f)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${b.map(r=>`<tr>${r.map(c=>c.h?`<td class="hit">${c.h}</td>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr>${f.map(c=>`<td>${c}</td>`).join('')}</tr></tfoot></table>`;
function final(){
  const N=dias(w),C=cut(D,N),z=(a,b)=>a.map((x,i)=>x-b[i]),n=z(C.caf,C.am),p=z(C.esp,C.pm),q=n.map((x,i)=>x+p[i]);
  const tr=(l,a,c,s)=>`<tr class="${c}"><td>${esc(l)}</td>${[...a.slice(0,N),a.slice(0,N).includes(null)?null:add(a.slice(0,N))].map(x=>`<td${s&&x<0?' class="neg"':''}>${fmt(x,s)}</td>`).join('')}</tr>`;
  return`<div class="scroll"><table class="an"><thead><tr><th>Concepto</th>${RG(N).map(i=>`<th>${lab(w,i)}</th>`).join('')}<th>Semana</th></tr></thead><tbody>`+D.filas.map(f=>tr(f.n,f.v,'g')).join('')
  +tr('Especies',C.esp,'s')+tr('10% PM',C.pm,'')+tr('Especies − PM',p,'m',1)+tr('Cafetería',C.caf,'s')+tr('10% AM',C.am,'')+tr('Cafetería − AM',n,'m',1)+tr('Descuadre del día',q,'m s',1)+'</tbody></table></div>'}
function resultado(){
  const N=dias(w),d=Object.fromEntries(K.map(k=>[k,D[k].slice(0,N).map((x,i)=>mal[k+'-'+i]?null:x)])),r=calc(d),f=[];
  if(r.miss){for(const k of['am','pm']){const a=d[k].map((x,i)=>x==null?lab(w,i):'').filter(Boolean);if(a.length)f.push(`la bitácora ${k.toUpperCase()} (${a.length===N?'toda la semana':a.join(', ')})`)}
    const c=[...d.caf,...d.esp].filter(x=>x==null).length;if(c)f.push(c===2*N?'el cuadro':c===1?'1 monto del cuadro':c+' montos del cuadro');return{falta:`Falta ${f.join(' y ')}.`}}
  if(D.avisos.length)return{falta:'Primero revisa los avisos del cuadro.'};
  if(D.firma!==firma(D))return{listo:D.firma?'Los montos cambiaron. Toca «Comprobación de cuadro» otra vez.':'Todo listo. Toca «Comprobación de cuadro».'};
  if(!(r.ok1&&r.ok2&&r.ok3))return{falta:'Las comprobaciones no cuadran. No uses estos montos.'};
  const fin=(a,o,p)=>RG(N).map(i=>i===p.i?{h:`<b>${fmt(a[i])}</b><small>antes ${fmt(o[i])}</small>`}:fmt(a[i])),A=fin(r.fa,D.am,r.pa),P=fin(r.fp,D.pm,r.pp),ojo=[],bien=['El descuadre da igual por otro camino: venta total − AM − PM.','Las dos mitades suman el descuadre completo.','AM y PM ajustados suman la venta total, al céntimo.'];
  for(const[k,t,n]of[['caf','tcaf','Cafetería'],['esp','tesp','Especies']]){if(D[t]==null)continue;const x=add(d[k])-D[t];if(Math.abs(x)>3)ojo.push(`${n}: la suma difiere ${fmt(x,1)} del total impreso en el cuadro.`);else bien.push(x?`${n}: la suma difiere ${fmt(Math.abs(x))} del total impreso, por el redondeo del cuadro.`:`${n}: la suma es igual al total impreso.`)}
  r.n.forEach((x,i)=>{if(x>0)ojo.push(`${lab(w,i)}: Cafetería − AM dio positivo y normalmente es negativo.`)});r.p.forEach((x,i)=>{if(x<0)ojo.push(`${lab(w,i)}: Especies − PM dio negativo y normalmente es positivo.`)});
  for(const[p,t]of[[r.pa,'AM'],[r.pp,'PM']])if(p.tie)ojo.push(`${t} tiene dos días empatados; se ajustó el primero.`);if([...r.fa,...r.fp].some(x=>x<0))ojo.push('Un día quedó por debajo de cero después del ajuste.');
  const dato=(a,b)=>`<div><span>${a}</span><strong>${b}</strong></div>`;
  return{html:`<div class="res"><div class="big"><span>Descuadre de la semana</span><strong>${fmt(r.D,1)}</strong></div>`+dato('Días positivos',fmt(r.pos,1))+dato('Días negativos',fmt(-r.neg))+dato('Mitad AM',fmt(r.ha,1))+dato('Mitad PM',fmt(r.hp,1))+dato('Venta total',fmt(r.venta))+(D.aparte?dato('Ventas del carrito',fmt(D.aparte))+dato('Venta con carrito',fmt(r.venta+D.aparte)):'')+'</div>'
  +(ojo.length?`<p class="err">Hay ${ojo.length} ${ojo.length===1?'punto':'puntos'} por revisar, abajo en Comprobaciones.</p>`:'')
  +'<h3>AM y PM ajustados</h3><p>'+(r.D?`La mitad ${r.D<0?'se resta al día más alto':'se suma al día más bajo'} de cada turno: AM el ${dfn(w,r.pa.i)}, PM el ${dfn(w,r.pp.i)}.`:'No hay descuadre, así que no se ajusta ningún día.')+'</p>'
  +T(['Día','AM final','PM final'],RG(N).map(i=>[lab(w,i),A[i],P[i]]),['Total',fmt(add(r.fa)),fmt(add(r.fp))])+'<h3>Cuadro 10% final</h3>'+final()+'<h3>Comprobaciones</h3><ul class="chk">'+ojo.map(x=>`<li><b class="neg">Revisar</b><span>${x}</span></li>`).join('')+bien.map(x=>`<li><b>Correcto</b><span>${x}</span></li>`).join('')+'</ul>'}}
function pintar(){
  try{localStorage.setItem(PRE+'ultima',w)}catch(e){}
  $('est').classList.remove('err');$('semana').textContent=$('pie').textContent=nom(w);$('mem').textContent=fallo?'Este navegador no deja guardar. Los montos se pierden al cerrar la página.':'';
  const E={b:'',c:''};ins.forEach(e=>{const[k,i]=e.id.split('-'),m=mal[e.id];e.setAttribute('aria-invalid',!!m);e.setAttribute('aria-label',NAME[k]+', '+lab(w,+i));if(m)E[k==='am'||k==='pm'?'b':'c']=m.m;if(document.activeElement!==e)e.value=m?m.t:D[k][i]==null?'':fmt(D[k][i])});
  $('e1').textContent=E.b;$('e3').textContent=E.c;for(const k of['am','caf'])RG(8).forEach(i=>$(`l-${k}-${i}`).textContent=lab(w,i));for(const k of K)$('s-'+k).textContent=fmt(add(D[k].slice(0,dias(w)).map(x=>x||0)));ins.forEach(e=>{e.closest('tr').style.display=+e.id.split('-')[1]>=dias(w)?'none':''});
  $('dt').textContent=leyendo?'Leyendo el cuadro…':D.archivo?'Cambiar cuadro':'Cargar cuadro';$('ds').textContent=D.archivo?'Cargado: '+D.archivo:'El PDF original de la semana.';$('file').disabled=leyendo;$('e2').textContent=aviso;
  $('av').innerHTML=D.avisos.length?`<p class="err">Compara estos montos con el cuadro y corrige el que esté mal:</p><ul>${D.avisos.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button id="oka">Ya los revisé</button>`:'';if($('oka'))$('oka').onclick=()=>{D.avisos=[];guardar(w,D);pintar()};
  $('rei').disabled=leyendo||!K.some(k=>hay(D[k]))&&!Object.keys(mal).length;const q=resultado();$('res').innerHTML=q.html||'<p>Aquí sale el resultado después de la comprobación.</p>';$('est').textContent=q.html?'':q.falta||q.listo;$('com').disabled=leyendo}

function caja(t,bs,en='avc'){$('caja').hidden=!t;if(!t)return;$(en).append($('caja'));$('caja').firstElementChild.textContent=t;const r=$('caja').lastElementChild;r.textContent='';for(const[n,f]of bs){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{caja();f?.()};r.append(b)}$('caja').scrollIntoView({block:'nearest'})}
const ir=x=>{document.activeElement?.blur();caja();aviso='';mal={};w=x;D=abrir(x);pintar()};
$('com').onclick=()=>{document.activeElement?.blur();const q=resultado();if(q.listo){D.firma=firma(D);guardar(w,D)}pintar();if(q.falta){$('est').classList.add('err');return}$('tres').scrollIntoView({block:'start'})};
$('ant').onclick=()=>ir(iso(utc(w)-7*DAY));$('sig').onclick=()=>ir(iso(utc(w)+7*DAY));
$('rei').onclick=()=>{const f=todo=>()=>{const antes=JSON.stringify(D),x=w;mal={};aviso='';D=todo?nuevo(w):{...D,am:V(w),pm:V(w)};guardar(w,D);pintar();caja('Listo, ya puedes ingresar los datos de nuevo.',[['Deshacer',()=>{guardar(x,JSON.parse(antes));ir(x)}],['Cerrar']],'pc')};
  caja(`¿Qué quieres borrar del ${nom(w)}?`,[['Solo la bitácora',f(0)],['Bitácora y cuadro',f(1)],['Cancelar']],'pc')};

const script=u=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=no;document.head.append(e)});
async function cargar(f){
  if(!f||leyendo)return;document.activeElement?.blur();caja();aviso='';leyendo=true;pintar();let r=null;
  try{if(!window.pdfjsLib){await script('lib/pdf.min.js');await script('lib/pdf.worker.min.js')}pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';
    const pg=await(await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise).getPage(1),it=(await pg.getTextContent()).items.map(x=>({s:x.str,x:x.transform[4],y:x.transform[5],w:x.width,h:Math.hypot(x.transform[2],x.transform[3])||x.height})),x=porTexto(it);
    if(!it.some(i=>/\d/.test(i.s)))aviso='Ese PDF es una imagen escaneada y no se puede leer. Usa el PDF original o escribe los montos abajo.';
    else if(!x)aviso='No se reconoció el formato del cuadro. Escribe los montos abajo.';else{r=leer(x,x,'');if(r.error){aviso=r.error;r=null}}
  }catch(e){aviso='No se pudo abrir ese archivo. Usa el PDF original del cuadro.'}
  leyendo=false;$('file').value='';if(!r){$('fix').open=true;pintar();return}
  const av=r.avisos.map(([i,m])=>(i<0?'':lab(r.w,i+r.off)+': ')+m);if(r.caf.t==null||r.esp.t==null||r.hechas<16)av.push('No se pudieron comprobar todas las sumas del cuadro; compara cada monto.');
  const de=w,B=D,X=r.w===w?D:abrir(r.w),put=(v,o)=>o.map((x,i)=>i>=r.off&&i<r.off+v.length?v[i-r.off]:x);Object.assign(X,{caf:put(r.caf.v,X.caf),esp:put(r.esp.v,X.esp),tcaf:r.caf.t,tesp:r.esp.t,aparte:r.aparte,filas:r.filas.map(q=>({n:q.n,v:put(q.v,V(r.w))})),avisos:av,firma:'',archivo:f.name.slice(0,120)});guardar(r.w,X);
  for(const k in mal)if(/^(caf|esp)/.test(k)||r.w!==de)delete mal[k];w=r.w;D=X;if(r.dudas||av.length)$('fix').open=true;
  if(r.dudas)aviso='Algunos montos no se leyeron con seguridad y quedaron vacíos. Escríbelos abajo.';pintar();
  if(de!==w){const mover=largo(de)===largo(w)&&ini(de)===ini(w)&&hay([...B.am,...B.pm])&&!hay([...D.am,...D.pm])&&calc(cut(B,dias(de))).miss;
    if(mover)caja(`El cuadro es del ${nom(w)}, pero la bitácora está anotada en la semana del ${nom(de)}. ¿La paso a la semana del cuadro?`,[['Sí, pasarla',()=>{D.am=B.am;D.pm=B.pm;guardar(w,D);guardar(de,{...B,am:V(de),pm:V(de)});pintar()}],['No, dejarla']]);
    else caja(`El cuadro es del ${nom(w)}, así que la página cambió a esa semana.`,[['Entendido']])}}
$('file').onchange=e=>cargar(e.target.files[0]);
{const l=document.querySelector('.drop');for(const n of['dragover','dragleave','drop'])l.addEventListener(n,e=>{e.preventDefault();l.classList.toggle('on',n==='dragover');if(n==='drop')cargar(e.dataTransfer.files[0])})}
pintar();
}
