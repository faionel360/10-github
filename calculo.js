// Cálculo del 10% semanal. Todo se maneja en céntimos enteros, sin decimales ni redondeos.
'use strict';
const K=['am','pm','caf','esp'];
// Semanas que no van de miércoles a martes, solo por feriados. Clave: el miércoles de la semana.
// n: cantidad de días; a: días antes del miércoles en que empieza (-1 = martes).
const SEM={'2026-12-23':{n:6},'2026-12-30':{a:-1,n:8}};
const dias=w=>SEM[w]?.n||7,ini=w=>SEM[w]?.a||0,largo=w=>Math.max(7,dias(w)),desde=w=>iso(Date.parse(w+'T00:00:00Z')+ini(w)*864e5);
function parse(t){ // texto -> céntimos enteros, null si vacío, error si es dudoso
  let s=String(t).replace(/[\s₡\u00a0]/g,'');if(!s)return{v:null};
  if(s[0]==='-')return{e:'Escribe el monto sin signo menos; la página pone el signo.'};
  if(!/^\d[\d.,]*$/.test(s))return{e:'Solo números, puntos y comas.'};
  const bad={e:'No se entiende el monto. Escríbelo así: 66.816,00'};let int,dec='';
  const seps=s.replace(/\d/g,''),last=Math.max(s.lastIndexOf('.'),s.lastIndexOf(',')),both=seps.includes('.')&&seps.includes(',');
  if(!seps)int=s;
  else{const tail=s.slice(last+1),c=s[last];
    if(both||(seps.length===1&&tail.length!==3)){ // el último separador es decimal
      dec=tail;int=s.slice(0,last);if(dec.length<1||dec.length>2)return bad;
      if(int.includes(c))return bad;
    }else int=s;
    if(/[.,]/.test(int)){if(!/^[1-9]\d{0,2}([.,]\d{3})+$/.test(int))return bad;int=int.replace(/[.,]/g,'')}
  }
  if(int.length>11)return{e:'El monto es demasiado grande.'};
  return{v:Number(int)*100+Number(dec.padEnd(2,'0'))};
}
function fmt(c,sign){if(c==null)return'—';const a=Math.abs(c),i=String(Math.floor(a/100)).replace(/\B(?=(\d{3})+$)/g,'.');return(c<0?'−':sign&&c>0?'+':'')+i+','+String(a%100).padStart(2,'0')}
const add=a=>a.reduce((x,y)=>x+y,0);
function calc(d){ // d: {am,pm,caf,esp} con 7 céntimos enteros cada uno
  const miss=add(K.map(k=>d[k].filter(x=>x==null).length));if(miss)return{miss};
  const n=d.caf.map((x,i)=>x-d.am[i]),p=d.esp.map((x,i)=>x-d.pm[i]),dia=n.map((x,i)=>x+p[i]);
  const pos=add(dia.filter(x=>x>0)),neg=-add(dia.filter(x=>x<0)),D=pos-neg;
  const hp=Math.trunc(D/2)||0,ha=D-hp;
  const pick=a=>{if(!D)return{i:-1,tie:false};const m=D<0?Math.max(...a):Math.min(...a);return{i:a.indexOf(m),tie:a.filter(x=>x===m).length>1}};
  const pa=pick(d.am),pp=pick(d.pm),fa=d.am.map((x,i)=>i===pa.i?x+ha:x),fp=d.pm.map((x,i)=>i===pp.i?x+hp:x);
  const venta=add(d.caf)+add(d.esp);
  return{miss:0,n,p,dia,pos,neg,D,ha,hp,pa,pp,fa,fp,venta,ok1:D===venta-add(d.am)-add(d.pm),ok2:add(fa)+add(fp)===venta,ok3:ha+hp===D}
}
const iso=t=>new Date(t).toISOString().slice(0,10);
// Lee el cuadro directo del texto del PDF: cada cifra se ubica por su columna (fecha) y su fila (concepto)
function porTexto(items){
  const it=items.filter(x=>x.s.trim()).map(x=>({...x})).sort((a,b)=>b.y-a.y||a.x-b.x),L=[];
  for(const x of it){const l=L.find(l=>Math.abs(l.y-x.y)<x.h*.12);l?l.a.push(x):L.push({y:x.y,a:[x]})}
  const C=[];for(const l of L){l.a.sort((a,b)=>a.x-b.x);let c=null;for(const x of l.a){const e=x.x+x.w;if(c&&x.x-c.x1<x.h*.75){c.s+=(x.x-c.x1>x.h*.12?' ':'')+x.s;c.x1=Math.max(c.x1,e)}else C.push(c={s:x.s,x0:x.x,x1:e,y:l.y,h:x.h})}}
  for(const c of C){c.s=c.s.replace(/\s+/g,' ').trim();c.m=(c.x0+c.x1)/2}
  const ME={jan:1,ene:1,feb:2,mar:3,apr:4,abr:4,may:5,jun:6,jul:7,aug:8,ago:8,sep:9,set:9,oct:10,nov:11,dec:12,dic:12};
  const F=C.map(c=>{const m=c.s.match(/^(\d{1,2})[-\/ ]([A-Za-z]{3,10})\.?[-\/ ](\d{2}|\d{4})$/),k=m&&ME[m[2].slice(0,3).toLowerCase()];return k?{c,f:(m[3].length===2?'20':'')+m[3]+'-'+String(k).padStart(2,'0')+'-'+m[1].padStart(2,'0')}:null}).filter(Boolean).sort((a,b)=>a.c.m-b.c.m);
  const N=F.length;if(N<6||N>8||F.some(x=>Math.abs(x.c.y-F[0].c.y)>x.c.h))return null;
  const tt=C.find(c=>/^total$/i.test(c.s)&&c.m>F[N-1].c.m);if(!tt)return null;
  const cols=[...F.map(x=>x.c.m),tt.m],izq=cols[0]-(cols[1]-cols[0])/2,top=F[0].c.y;
  const rows=C.filter(c=>c.x0<izq&&c.y<top-c.h&&/[a-z]/i.test(c.s)).sort((a,b)=>b.y-a.y).map(c=>({n:c.s,y:c.y,h:c.h,v:Array(N+1).fill(null)}));
  for(const c of C){if(c.x0<izq||c.y>=top-c.h||!/^([-–—]|\d[\d ]*([.,]\d+)*)$/.test(c.s))continue;
    let r=null;for(const q of rows)if(!r||Math.abs(q.y-c.y)<Math.abs(r.y-c.y))r=q;if(!r||Math.abs(r.y-c.y)>c.h*.75)continue;
    let k=0;cols.forEach((x,i)=>{if(Math.abs(x-c.m)<Math.abs(cols[k]-c.m))k=i});if(r.v[k]!=null)return null;r.v[k]=/^\d/.test(c.s)?c.s:'0'}
  const ix=(re,from=0)=>rows.findIndex((r,i)=>i>=from&&re.test(r.n)),e=ix(/^sub-? ?total$/i),b=ix(/^sub-? ?total banquetes/i),c=ix(/^sub-? ?total cafeter/i),m=ix(/^montaje/i,c+1),g=ix(/^sub-? ?total general/i);
  if(e<1||b<e||c<b||m<c||g<m)return null;
  const fila=(r,z)=>({nombre:r.n,valores:r.v.slice(0,N).map(x=>x??(z?'0':null)),total:r.v[N]??(z?'0':null)});
  const tg=ix(/^total general/i,g+1),ap=tg<0?[]:rows.slice(g+1,tg).map(r=>r.v[N]);let aparte=null; // lo que el cuadro suma después del SubTotal General
  if(ap.length){const n=ap.map(x=>x==null?0:parse(x).v);if(n.every(Number.isSafeInteger))aparte=fmt(add(n))}
  return{fechas:F.map(x=>x.f),filas_especies:rows.slice(0,e).map(r=>fila(r,1)),especies:fila(rows[e]),banquetes:fila(rows[b],1),cafeteria:fila(rows[c]),montaje:fila(rows[m],1),comandas:rows.slice(m+1,g).filter(r=>!/total/i.test(r.n)).map(r=>fila(r,1)),general:fila(rows[g]),aparte}
}
function leer(a,b,txt){ // dos lecturas independientes -> montos por fecha, dudas y avisos
  const bad=m=>({error:m});
  const F=x=>Array.isArray(x?.fechas)&&x.fechas.length>=6&&x.fechas.length<=8?x.fechas.map(String):null,fa=F(a),fb=F(b);
  if(!fa||!fb)return bad('No se encontraron los siete días en el cuadro. Prueba con una foto más clara o con el PDF.');
  if(fa.join()!==fb.join())return bad('Las fechas del cuadro no se leyeron igual las dos veces. Prueba con una foto más clara o con el PDF.');
  const t=Date.parse(fa[0]+'T00:00:00Z');
  const wd=isNaN(t)?-1:new Date(t).getUTCDay(),key=isNaN(t)?'':iso(t+((10-wd)%7)*864e5),off=isNaN(t)?-1:(t-Date.parse(desde(key)+'T00:00:00Z'))/864e5,n=fa.length;
  if(!/^\d{4}-\d\d-\d\d$/.test(fa[0])||isNaN(t)||off<0||off+n>largo(key)||!(wd===3&&n===7||off===0&&n===dias(key))||fa.some((f,i)=>f!==iso(t+i*864e5)))return bad('El cuadro no va de miércoles a martes, según las fechas leídas: '+fa.join(', ').slice(0,90)+'.');
  const lim=txt?txt.replace(/[\s.,]/g,''):'';
  const num=x=>{if(x==null||x==='')return null;const r=parse(x);return r.e?null:r.v};
  const one=(x,y)=>{const u=num(x),v=num(y);return u==null||u!==v||(lim&&u!==0&&!lim.includes(String(x).replace(/\D/g,'')))?null:u};
  const row=(x,y)=>({v:fa.map((_,i)=>one(x?.valores?.[i],y?.valores?.[i])),t:one(x?.total,y?.total)});
  const esp=row(a.especies,b.especies),caf=row(a.cafeteria,b.cafeteria),ban=row(a.banquetes,b.banquetes),mon=row(a.montaje,b.montaje),gen=row(a.general,b.general);
  const A=Array.isArray(a.filas_especies)?a.filas_especies:[],B=Array.isArray(b.filas_especies)?b.filas_especies:[];
  const filas=A.length===B.length?A.slice(0,12).map((x,i)=>({n:String(x?.nombre??'').slice(0,60),...row(x,B[i])})):[];
  const ca=Array.isArray(a.comandas)?a.comandas:[],cb=Array.isArray(b.comandas)?b.comandas:[],com=ca.length===cb.length?ca.map((x,i)=>row(x,cb[i])):[{v:Array(fa.length).fill(null)}];
  const avisos=[],near=(x,y)=>Math.abs(x-y)<=5,full=r=>!r.v.includes(null);let hechas=0;
  fa.forEach((f,i)=>{
    if(filas.length&&filas.every(r=>r.v[i]!=null)&&esp.v[i]!=null){hechas++;if(!near(add(filas.map(r=>r.v[i])),esp.v[i]))avisos.push([i,'las filas de Especies no suman su subtotal'])}
    const g=[esp,caf,ban,mon,...com].map(r=>r.v[i]);if(!g.includes(null)&&gen.v[i]!=null){hechas++;if(!near(add(g),gen.v[i]))avisos.push([i,'las secciones no suman el subtotal general'])}
  });
  for(const[r,n]of[[esp,'Especies'],[caf,'Cafetería']])if(full(r)&&r.t!=null){hechas++;if(!near(add(r.v),r.t))avisos.push([-1,n+': los días de la semana no suman el total impreso'])}
  return{w:key,off,esp,caf,filas,aparte:one(a.aparte,b.aparte),avisos,hechas,dudas:[...esp.v,...caf.v].filter(x=>x==null).length}
}
if(typeof module!=='undefined')module.exports={parse,fmt,calc,porTexto,leer,dias,ini,largo,desde};
