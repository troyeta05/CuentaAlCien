{
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const pos=v=>Math.max(1e-9,num(v));
const KEY='cuentaalcien.datos',KEY_TEMA='cuentaalcien.tema';
/* Nombres que usaron los prototipos anteriores; se ignoran y se pueden borrar desde Perfil. */
const VIEJAS_CLAVES=['calc3d.v1','calc3d.theme','calc3d.prev','calculadoraImpresion3D.datos','calculadoraImpresion3D.tema'],VIEJAS_BD=['calc3d-files','calculadoraImpresion3D'];
let HAY_VIEJOS=VIEJAS_CLAVES.some(k=>{try{return localStorage.getItem(k)!==null}catch(e){return false}});
const COLORS=['#ff5a36','#ffb000','#1f7ae0','#1fae6b','#8b5cf6','#e0459b','#14b8c4','#8a8f96','#a3662b'];
/* Las listas de opciones y las reglas de validación viven en js/validacion.js (compartido con el servidor). */
const V=window.Validacion,ESQ=V.ESQUEMAS,BRANDS=V.LISTAS.MARCAS;
const USO=V.LISTAS.USO;
const AM=V.LISTAS.AM;
const UNITS=V.LISTAS.UNIDADES;
const TIP={
 name:"Nombre con el que guardas la cotización. Aparece en el ticket y en el historial.",
 client:"A quién le cotizas. Solo aparece en el ticket y en el historial.",
 printer:"La impresora con la que vas a imprimir. De ella salen la luz, el desgaste, las refacciones y el aviso de mantenimiento.",
 time:"Tiempo de impresión que te da el laminador (Creality Print, Orca Slicer, etc.), separado en días, horas y minutos.\n\nEjemplos:\n• El laminador dice 1d 6h 46m → Días 1, Horas 6, Minutos 46.\n• Dice 30h 46m → deja Días vacío, Horas 30, Minutos 46.\n• Dice 45m → solo Minutos 45.\n\nAbajo verás cómo se leyó y el total en horas, para que confirmes que no hubo error.\n\nConsejo: si tus impresiones suelen tardar más de lo que dice el laminador, usa el tiempo real. La luz, el desgaste y los insumos dependen de las horas.",

 qty:"Cuántas piezas salen en esta impresión.\n\nCosto por pieza = costo total ÷ piezas\n\nConsejo: imprimir varias piezas juntas reparte el tiempo de máquina y suele bajar el costo de cada una.",
 grams:"Gramos que marca el laminador para cada filamento. Si la pieza es multicolor, agrega una línea por cada filamento.",
 waste:"Filamento que se gasta y el laminador no siempre cuenta: purga al cambiar de color, línea de purga, falda, pruebas.\n\n% = (gramos reales − gramos del laminador) ÷ gramos del laminador × 100\n\nEjemplo: pesas el carrete antes y después de imprimir. Se gastaron 110 g y el laminador decía 100 g → 10 ÷ 100 × 100 = 10 %.\n\nConsejo: en multicolor la purga puede ser mucho mayor. Revisa los gramos de purga que muestra tu laminador.",
 prep:"Minutos de tu trabajo antes de imprimir: laminar, preparar la cama, cargar filamento. Se cobran con “Tu hora de trabajo” del perfil.",
 post:"Minutos de tu trabajo después de imprimir: quitar soportes, lijar, pintar, empacar. Se cobran con “Tu hora de trabajo” del perfil.\n\nConsejo: el postproceso es lo que más se olvida cobrar. Mide cuánto tardas de verdad.",
 extras:"Material que va con la pieza y no es filamento: imanes, insertos, tornillos, pintura, empaque. Pon lo que te cuestan para esta impresión.",
 dryH:"Horas que la secadora estuvo encendida para el filamento de esta impresión.",
 share:"Si secaste un carrete y lo vas a usar en varias impresiones, el costo del secado se reparte entre ellas.\n\nEjemplo: secas 6 h y de ese carrete saldrán 4 impresiones → pon 4.",
 unions:"Cuántas uniones de filamento hiciste para esta impresión. Cada una gasta un tubo de unión y unos minutos de la unidora.",
 multi:"El sistema multimaterial funciona durante toda la impresión, así que usa las horas de impresión automáticamente. Su desgaste se calcula con el % que le pusiste en Equipo.",
 otherH:"Horas que este equipo estuvo encendido para esta impresión.",
 p_brand:"Esta versión está enfocada en Creality. Más marcas llegarán en próximas versiones.",
 p_model:"Modelo de tu impresora. Si no aparece, elige “Otra”.",
 p_name:"Cómo quieres llamarla, por ejemplo “K1 Max del taller”. Útil si tienes varias impresoras.",
 p_price:"Lo que pagaste por la impresora, con envío e impuestos. Es la base del desgaste y de las refacciones.",
 p_watts:"Consumo promedio mientras imprime. No es el máximo que dice la etiqueta de la fuente: la cama consume mucho al calentar y luego baja.\n\nCómo medirlo: conecta la impresora a un medidor de enchufe, imprime unas horas y calcula:\nW = kWh medidos × 1,000 ÷ horas\n\nEjemplo: el medidor marca 0.9 kWh en 4 h → 900 ÷ 4 = 225 W.",
 p_wear:"Cuánto “cobras” por usar tu impresora, para recuperar lo que pagaste.\n\nPregúntate: ¿en cuántas horas de impresión quiero recuperar lo que pagué?\n% = 10,000 ÷ esas horas\n\nEjemplo: imprimes unas 150 h al mes y quieres recuperarla en 2 años → 150 × 24 = 3,600 h → 10,000 ÷ 3,600 = 2.8 %.\n\nReferencia: 1 % = 10,000 h · 2 % = 5,000 h · 5 % = 2,000 h.\n\nConsejo: un % alto encarece mucho las impresiones largas. Si tus precios salen demasiado altos, revisa primero este valor.",
 p_parts:"Dinero que apartas para refacciones (boquillas, PTFE, cama, correas, ventiladores), como % de lo que pagaste, cada 100 h de impresión. Así no dependes del precio de cada pieza, que cambia según dónde y cuándo compres.\n\n% = gasto en refacciones al año × 10,000 ÷ (precio de la impresora × horas que imprimes al año)\n\nEjemplo: gastas $1,500 al año, la impresora costó $10,000 e imprimes 1,800 h al año → 1,500 × 10,000 ÷ (10,000 × 1,800) = 0.8 %.\n\nConsejo: si todavía no sabes cuánto gastas, empieza con un % bajo y ajústalo con tus compras reales.",
 p_every:"El mantenimiento preventivo es limpiar, lubricar y revisar correas, tornillos y boquilla antes de que algo falle.\n\nAquí pones cada cuántas horas de impresión quieres hacerlo. La app va sumando las horas de las impresiones que marcas como impresas en el Historial y te avisa cuando te acercas.\n\nEjemplo: pones 200 h. Cuando llevas 170 h te avisa que se acerca, y al llegar a 200 h te dice que ya toca.\n\nConsejo: revisa el manual de tu impresora. Si no lo indica, elige un número y ajústalo según el desgaste que veas.",

 p_total:"Todas las horas que ha impreso la impresora desde que la tienes, como el kilometraje de un coche. Es informativo; no cambia el costo.\n\nSube cuando marcas una cotización como impresa. Si ya la usabas antes de esta app, pon un cálculo aproximado.",

 p_since:"Cuántas horas has impreso desde la última vez que le diste mantenimiento. Es el contador que la app compara con “Hacerlo cada”.\n\nSube solo cuando marcas una cotización como impresa, y vuelve a cero cuando presionas “Registrar mantenimiento” en la tarjeta de la impresora.\n\nSi la impresora ya tiene uso, pon un cálculo aproximado. Ejemplo: le diste mantenimiento hace un mes y desde entonces imprimiste unas 50 h → pon 50.",

 f_name:"Cómo lo reconoces, por ejemplo “PLA negro Hyper”.",
 f_mat:"Tipo de material del filamento.\n\nSi es reciclado, pon como precio lo que te cuesta producir ese peso: el material más la luz de la trituradora y la extrusora.",
 f_brand:"Marca del filamento.",
 f_color:"Color para reconocerlo rápido en las listas.",
 f_price:"Lo que pagaste por el carrete, con envío si lo pagaste aparte.\n\nCosto por gramo = precio ÷ peso neto\n\nEjemplo: $350 ÷ 1,000 g = $0.35 por gramo.",
 f_weight:"Peso del filamento sin el carrete vacío. Casi siempre 1,000 g; algunos traen 250, 500 o 750 g.",
 e_type:"Tipo de equipo. Cada tipo se calcula distinto:\n• Secadora: por las horas que estuvo encendida.\n• Sistema multimaterial: durante toda la impresión.\n• Unidora: por número de uniones.",
 e_price:"Lo que pagaste por el equipo, con envío e impuestos.",
 e_watts:"Consumo promedio mientras está encendido. Lo más exacto es medirlo con un medidor de enchufe:\nW = kWh medidos × 1,000 ÷ horas",
 e_wear:"Cuánto “cobras” por usar este equipo, para recuperar lo que pagaste.\n\nPregúntate: ¿en cuántas horas de uso quiero recuperarlo?\n% = 10,000 ÷ esas horas\n\nEjemplo: usas la secadora unas 40 h al mes y quieres recuperarla en 2 años → 40 × 24 = 960 h → 10,000 ÷ 960 = 10.4 %.\n\nOjo: aquí cuentan las horas de uso del equipo, no las de impresión.",
 e_tubeP:"Lo que pagaste por el paquete de tubos de unión.",
 e_tubeQ:"Cuántos tubos trae el paquete.\n\nCosto por tubo = precio del paquete ÷ tubos",
 e_min:"Minutos que la unidora está encendida por cada unión.",
 a_pct:"Cuánto suma esta herramienta a cada hora de impresión, para recuperar lo que pagaste.\n\nPregúntate: ¿en cuántas horas de impresión quiero recuperarla?\n% = 10,000 ÷ esas horas\n\nEjemplo: un kit de $800 que quieres recuperar en 2 años imprimiendo 1,800 h al año → 3,600 h → 10,000 ÷ 3,600 = 2.8 % → $0.22 por hora.\n\nConsejo: las herramientas que duran años (pinzas, minitaladro) deben llevar un % bajo. Si agregas muchas, revisa que juntas no encarezcan demasiado cada hora.",
 a_inc:"Si está activo, se suma a todas tus cotizaciones. Desactívalo para herramientas que casi no usas.",
 i_use:"“Cada impresión”: se gasta cada vez que imprimes, como el alcohol para limpiar la cama.\n\n“Mantenimiento preventivo”: se gasta al hacer mantenimiento. Su costo se reparte entre las horas que hay entre un mantenimiento y otro:\nCosto en la impresión = costo del mantenimiento ÷ horas entre mantenimientos × horas de la impresión",
 i_price:"Lo que pagaste en tu última compra.",
 i_qty:"Cuánto trae lo que compraste, en la unidad que elijas.\n\nEjemplo: botella de 1 L → 1,000 ml.",
 i_unit:"Unidad en la que mides este insumo. No tiene que ser estándar; usa la que te sirva.",
 i_per:"Cuánto usas cada vez.\n\nCosto por vez = precio ÷ cantidad que trae × lo que usas\n\nEjemplo: alcohol de $180 por 1,000 ml y usas 5 ml → 180 ÷ 1,000 × 5 = $0.90.\n\nConsejo: mídelo una vez con una jeringa o un vaso medidor; suele ser menos de lo que crees.",
 i_stock:"Cuánto te queda. Baja al marcar impresiones como impresas o al registrar un mantenimiento.",
 i_inc:"Si está activo, su costo se suma a tus cotizaciones.",
 kwh:"Lo que pagas por cada kWh de luz.\n\n$/kWh = total a pagar del recibo ÷ kWh consumidos\n\nEjemplo: recibo de $900 por 300 kWh → 900 ÷ 300 = $3.00 por kWh.\n\nConsejo: usa el total con impuestos y cargos; así reflejas lo que realmente pagas.",
 rate:"Cuánto vale una hora de tu trabajo: preparar, quitar soportes, lijar, empacar. No cuenta el tiempo en que la impresora trabaja sola.\n\nUna forma de calcularla:\nTu hora = lo que quieres ganar al mes ÷ horas que trabajas al mes\n\nEjemplo: $8,000 ÷ 80 h = $100 por hora.\n\nConsejo: aunque sea un pasatiempo, ponerle precio a tu tiempo evita cobrar de menos. Pon 0 si no quieres cobrarlo.",
 fail:"De cada 100 impresiones, cuántas fallan y tienes que repetir.\n\n% = impresiones fallidas ÷ impresiones totales × 100\n\nEjemplo: fallaron 3 de 60 → 3 ÷ 60 × 100 = 5 %.\n\nLa app suma lo que en promedio pierdes por reimprimir:\ncosto × % ÷ (100 − %)\n\nConsejo: lleva la cuenta durante un mes para saber tu % real.",
 margin:"Lo que ganas encima del costo.\n\nPrecio = costo × (1 + ganancia ÷ 100)\n\nEjemplo: costo de $200 con 50 % de ganancia → 200 × 1.5 = $300.\n\nConsejo: el costo ya incluye máquina, luz e insumos; la ganancia es lo que te queda a ti. Si ya cobras tu tiempo en “Tu hora de trabajo”, la ganancia puede ser menor. Compara con lo que cobran otros en tu zona.",
 contact:"Teléfono, Instagram o correo que aparece en el ticket.",
 firma:"Una línea pequeña al pie de tus tickets. Ayuda a que más personas conozcan el proyecto, pero es opcional: desactívala si prefieres que el ticket solo muestre tu taller.",
 note:"Texto al pie del ticket.\n\nEjemplo: “Precio válido por 15 días. Anticipo del 50 %.”"
};
const tip=k=>TIP[k]?`<span class="tip" tabindex="0" role="button" aria-label="¿Qué es esto?" data-tip="${esc(TIP[k])}">?</span>`:'';
const lab=(l,k)=>`<span class="lt">${l}${tip(k)}</span>`;

/* ---------- datos ---------- */
const normEq=e=>{const am=AM.includes(e.type);return Object.assign({kind:am?'amort':'uso',price:'',watts:'',wearPct:'',pct:'',include:true,tubePrice:'',tubeQty:'',minPerUnion:''},e,{kind:am?'amort':'uso'})};
function seed(name){
  return {id:uid(),name,avatar:'',color:'#ff5a36',currency:'MXN',kwh:'',laborRate:'',margin:'',fail:'',contact:'',note:'',firma:true,
    printers:[],filaments:[],equipment:[],consumables:[],history:[],
    calc:{name:'',client:'',qty:1,printer:'',d:'',h:'',m:'',lines:[],waste:'',prep:'',post:'',extras:'',used:[]}};
}
/* Zero trust: todo estado que viene de fuera (navegador, datos.json, respaldo) se revisa completo antes de usarse. */
function migrate(s){
  const r=V.sanearEstado(s);
  if(r.estado&&r.errores.length)setTimeout(()=>toast(`Se corrigieron ${r.errores.length} dato(s) no válidos al cargar. Revisa tus registros.`),400);
  return r.estado;
}
let S;
try{S=migrate(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){S=null}
if(!S){const p=seed('');S={v:2,active:p.id,theme:'',profiles:[p]}}
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('No se pudo guardar en este navegador')}};
const save=()=>{S.edited=true;if(ST)queueWrite();else saveLocal()};
for(const p of S.profiles)(p.history||[]).forEach((h,i)=>{if(!h.ts)h.ts=Date.now()-i*1000});
const P=()=>S.profiles.find(p=>p.id===S.active)||S.profiles[0];
const fmt=v=>{try{return new Intl.NumberFormat('es-MX',{style:'currency',currency:P().currency||'MXN'}).format(v)}catch(e){return '$'+(+v).toFixed(2)}};
const fmtN=(v,d=1)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:d}).format(v);
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)};
/* ---------- marcar errores en campos ---------- */
const ERR=new Set();
function marcar(el,msg){
  el.setAttribute('aria-invalid',msg?'true':'false');
  let e=el.parentElement.querySelector(':scope > .err');
  if(msg){if(!e){e=document.createElement('span');e.className='err';e.setAttribute('role','alert');el.after(e)}e.textContent=msg}
  else if(e)e.remove();
}
/* Valida un campo; si es válido llama a guardar(valor). Devuelve true/false y lleva la cuenta en ERR. */
function revisar(el,regla,clave,guardar){
  const r=V.validar(regla,el.value);
  marcar(el,r.ok?'':r.msg);
  if(r.ok){ERR.delete(clave);guardar(r.valor)}else ERR.add(clave);
  return r.ok;
}
const avatar=(p,cls='')=>`<span class="av ${cls}" style="--c:${esc(p.color)}">${p.avatar?`<img alt="" src="${esc(p.avatar)}">`:esc((p.name||'?').trim().slice(0,1).toUpperCase())}</span>`;
const today=()=>{const d=new Date();return d.toLocaleDateString('es-MX')+' '+d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})};

/* ---------- archivos y descargas ---------- */
function download(filename,data){
  const blob=data instanceof Blob?data:new Blob([data]),a=document.createElement('a'),u=URL.createObjectURL(blob);
  a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
}
let jsp;const loadPdf=()=>jsp??=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='js/lib/jspdf.umd.min.js';sc.onload=()=>window.jspdf?res(window.jspdf.jsPDF):rej();sc.onerror=()=>{jsp=null;rej()};document.head.appendChild(sc)});
async function ticketPdf(T){
  const [J,blob]=await Promise.all([loadPdf(),ticketPng(T,3,'image/jpeg')]);
  const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});
  const im=new Image();await new Promise(r=>{im.onload=r;im.src=url});
  const w=90,h=w*im.height/im.width,W=w+12,H=h+12;
  const doc=new J({unit:'mm',format:[W,H],orientation:W>H?'l':'p'});doc.addImage(url,'JPEG',6,6,w,h);doc.setProperties({title:'Cotización '+(T.name||''),creator:'CuentaAlCien'});
  return doc.output('blob');
}
/* ---------- carpeta de datos ---------- */
let ST=null,DIRH=null,lastMod=0,wTimer=null,wChain=Promise.resolve(),writing=false;
const CAN_DIR='showDirectoryPicker' in window,ON_SERVER=location.protocol.startsWith('http');
const fsName=n=>String(n||'archivo').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/^\.+/,'_').slice(0,180)||'archivo';
const encP=p=>p.split('/').map(encodeURIComponent).join('/');
async function errorDe(r){let m='';try{m=(await r.json()).error||''}catch(e){}const err=new Error(m||'servidor');err.status=r.status;return err}
/* Opción 1: servidor local (servidor.js) — cualquier navegador */
const serverStore={kind:'server',label:'la carpeta datos del proyecto',
  async read(){const r=await fetch('api/datos',{cache:'no-store'});if(r.status===204)return null;if(!r.ok)throw new Error('servidor');return {text:await r.text(),mod:+r.headers.get('X-Modificado')||0}},
  async write(t){const r=await fetch('api/datos',{method:'PUT',headers:{'Content-Type':'application/json'},body:t});if(!r.ok)throw await errorDe(r);return +(await r.json()).mod||0},
  async stat(){const r=await fetch('api/datos',{method:'HEAD',cache:'no-store'});return +r.headers.get('X-Modificado')||0},
  async putFile(hid,name,blob){const r=await fetch('api/archivos/'+encP(fsName(hid)+'/'+fsName(name)),{method:'PUT',body:blob});if(!r.ok)throw await errorDe(r);return (await r.json()).path},
  async getFile(path){const r=await fetch('api/'+encP(path),{cache:'no-store'});if(!r.ok)throw new Error('no existe');return r.blob()},
  async remove(path){await fetch('api/'+encP(path),{method:'DELETE'})}};
/* Opción 2: carpeta elegida con permiso (solo Chrome y Edge, sin servidor) */
function dirStore(h){let data=null;const root=async()=>data??=(h.name==='datos'?h:await h.getDirectoryHandle('datos',{create:true}));
  const sub=async(parts,create)=>{let d=await root();for(const x of parts)d=await d.getDirectoryHandle(x,{create});return d};
  const jf=async()=>(await root()).getFileHandle('datos.json');
  return {kind:'folder',label:h.name==='datos'?h.name:h.name+'/datos',
    async read(){try{const f=await (await jf()).getFile();return {text:await f.text(),mod:f.lastModified}}catch(e){if(e?.name==='NotFoundError')return null;throw e}},
    async write(t){const fh=await (await root()).getFileHandle('datos.json',{create:true}),w=await fh.createWritable();await w.write(t);await w.close();return (await fh.getFile()).lastModified},
    async stat(){return (await (await jf()).getFile()).lastModified},
    async putFile(hid,name,blob){const d=await sub(['archivos',fsName(hid)],true);let n=fsName(name),i=1;const dot=n.lastIndexOf('.'),b=dot>0?n.slice(0,dot):n,x=dot>0?n.slice(dot):'';
      for(;;){try{await d.getFileHandle(n);n=`${b} (${++i})${x}`}catch(e){break}}
      const w=await (await d.getFileHandle(n,{create:true})).createWritable();await w.write(blob);await w.close();return `archivos/${fsName(hid)}/${n}`},
    async getFile(path){const parts=path.split('/'),n=parts.pop();return (await (await sub(parts,false)).getFileHandle(n)).getFile()},
    async remove(path){try{const parts=path.split('/'),n=parts.pop();await (await sub(parts,false)).removeEntry(n,{recursive:true})}catch(e){}}}}
/* Opción 3 (sin ST): solo este navegador — localStorage + IndexedDB */
async function getFile(f){if(f.path&&ST)return ST.getFile(f.path);if(f.key)return idb.get(f.key);return null}
function dropFile(f){if(f.path&&ST)ST.remove(f.path).catch(()=>{});else if(f.key)idb.del(f.key).catch(()=>{})}
async function storeFile(h,name,blob){if(ST){const path=await ST.putFile(h.id,name,blob);return {path,name:path.split('/').pop(),size:blob.size}}const key=h.id+'/'+uid();await idb.put(key,blob);return {key,name,size:blob.size}}
function queueWrite(){clearTimeout(wTimer);writing=true;wTimer=setTimeout(()=>{wTimer=null;const t=JSON.stringify(S,null,1);
  wChain=wChain.then(async()=>{lastMod=await ST.write(t)}).catch(err=>{toast(ST.kind==='server'?(err?.status?'No se guardó: '+err.message:'No se pudo guardar: el programa no responde. Vuelve a abrir CuentaAlCien.'):'No se pudo guardar en la carpeta de datos');if(ST.kind==='folder')showGate(DIRH)}).finally(()=>{writing=!!wTimer})},300)}
async function attach(store){
  const got=await store.read(),local=S;
  if(got){const m=migrate(JSON.parse(got.text));if(!m)throw new Error('datos.json no es válido');ST=store;lastMod=got.mod;S=m;
    if(local.edited&&!local.fromStore&&!local.fromFolder){try{await store.putFile('_respaldos',`respaldo navegador ${stamp()}.json`,new Blob([JSON.stringify(local,null,1)]));toast('Lo que tenía este navegador quedó respaldado en datos/archivos/_respaldos')}catch(e){}}}
  else{ST=store;for(const p of S.profiles)for(const h2 of p.history||[])for(const f of h2.files||[]){if(!f.key)continue;try{const b=await idb.get(f.key);if(b){f.path=await store.putFile(h2.id,f.name,b);idb.del(f.key).catch(()=>{});delete f.key}}catch(e){}}
    lastMod=await store.write(JSON.stringify(S,null,1))}
  S.fromStore=true;
  try{localStorage.removeItem(KEY)}catch(e){}
  hideGate();rerender();
}
async function pickFolder(){try{const h=await window.showDirectoryPicker({id:'cuentaalcien',mode:'readwrite'});await attach(dirStore(h));DIRH=h;try{await idb.put('__dir__',h)}catch(e){}}catch(e){if(e?.name!=='AbortError')toast('No se pudo usar esa carpeta: '+(e?.message||'error'))}}
function rerender(){applyTheme();renderAll();route()}
function showGate(h){const g=$('#gate');
  const serverTip='<p class="hint mute m0">Para usarla en cualquier navegador sin pedir permiso, inicia la calculadora con <b>iniciar.vbs</b> (Windows) o <b>iniciar.sh</b> (Mac y Linux).</p>';
  g.innerHTML=`<div class="box"><h2>${h?'Abre tu carpeta de datos':'¿Dónde guardo tus datos?'}</h2>
    ${h?`<p class="mute m0">Tus datos están en <b>${esc(h.name)}${h.name==='datos'?'':'/datos'}</b>. Por seguridad, el navegador pide permiso cada vez que abres la calculadora.</p><button type="button" class="pri" id="gOpen">Abrir mis datos</button><button type="button" class="ghost" id="gPick">Elegir otra carpeta</button>`
    :CAN_DIR?`<p class="mute m0">Elige la carpeta de la calculadora (donde está index.html). Ahí se crea la carpeta <b>datos</b> con tu información y tus archivos .gcode y .3mf.</p><button type="button" class="pri" id="gPick">Elegir carpeta</button><button type="button" class="ghost" id="gSkip">Usar solo este navegador por ahora</button>`
    :`<p class="mute m0">Abriste la calculadora con doble clic, y este navegador no puede escribir en carpetas así. Tus datos se guardarían solo en el navegador.</p><button type="button" class="ghost" id="gSkip">Usar solo este navegador</button>`}${serverTip}</div>`;
  g._h=h;g.classList.add('on')}
function hideGate(){$('#gate').classList.remove('on')}
$('#gate').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const g=$('#gate');
  if(b.id==='gPick')pickFolder();
  else if(b.id==='gSkip'){hideGate();if(!CAN_DIR){S.dismissGate=true;saveLocal()}}
  else if(b.id==='gOpen'){try{if(await g._h.requestPermission({mode:'readwrite'})==='granted'){DIRH=g._h;await attach(dirStore(g._h))}}catch(err){toast('No se pudo abrir la carpeta; elígela de nuevo');showGate(null)}}});
window.addEventListener('focus',async()=>{if(!ST||writing)return;try{const m=await ST.stat();if(m>lastMod+5){const got=await ST.read();if(!got||editing())return;lastMod=got.mod;const d=migrate(JSON.parse(got.text));if(d){S=d;S.fromStore=true;rerender()}}}catch(e){}});
const editing=()=>document.activeElement?.matches?.('input,textarea,select');
/* Avisa al servidor local que la calculadora sigue abierta; al cerrar la pestaña o el navegador, el servidor se apaga solo. */
function latidos(){const id=uid(),ping=()=>fetch('api/latido?c='+id,{method:'POST',keepalive:true}).catch(()=>{});
  ping();setInterval(ping,5000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ping()});
  addEventListener('pageshow',e=>{if(e.persisted)ping()});
  addEventListener('pagehide',()=>{try{navigator.sendBeacon('api/adios?c='+id)}catch(e){}})}
async function boot(){
  try{if(!HAY_VIEJOS&&indexedDB.databases&&(await indexedDB.databases()).some(d=>VIEJAS_BD.includes(d.name))){HAY_VIEJOS=true;renderProfile()}}catch(e){}
  if(ON_SERVER){try{const r=await fetch('api/estado',{cache:'no-store'});if(r.ok){latidos();await attach(serverStore);return}}catch(e){}}
  if(!CAN_DIR){if(!S.dismissGate)showGate(null);return}
  let h=null;try{h=await idb.get('__dir__')}catch(e){}
  if(h){DIRH=h;try{if(await h.queryPermission({mode:'readwrite'})==='granted'){await attach(dirStore(h));return}}catch(e){}showGate(h)}else showGate(null)}
const idb=(()=>{let dbp;const open=()=>dbp??=new Promise((res,rej)=>{try{const r=indexedDB.open('cuentaalcien',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
  const tx=(mode,fn)=>open().then(db=>new Promise((res,rej)=>{const t=db.transaction('f',mode);const r=fn(t.objectStore('f'));t.oncomplete=()=>res(r.result);t.onerror=()=>rej(t.error)}));
  return {put:(k,v)=>tx('readwrite',s=>s.put(v,k)),get:k=>tx('readonly',s=>s.get(k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
async function zip(files){
  const parts=[],cen=[],enc=new TextEncoder();let off=0;
  for(const f of files){const d=new Uint8Array(await f.blob.arrayBuffer()),n=enc.encode(f.name),c=crc32(d);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
    parts.push(h,n,d);
    const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);
    cen.push(e,n);off+=30+n.length+d.length}
  const cs=cen.reduce((a,x)=>a+x.byteLength,0),end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
  return new Blob([...parts,...cen,end],{type:'application/zip'});
}
const safeName=s=>String(s||'archivo').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'archivo';

/* ---------- cálculo ---------- */
const horasDe=c=>num(c.d)*24+num(c.h)+num(c.m)/60;
function fmtT(h){const t=Math.round(h*60),d=Math.floor(t/1440),hh=Math.floor(t%1440/60),mm=t%60,a=[];if(d)a.push(d+(d===1?' día':' días'));if(hh)a.push(hh+' h');if(mm||!a.length)a.push(mm+' min');return a.join(' ')}
function compute(p,c=p.calc){
  const pr=p.printers.find(x=>x.id===c.printer)||p.printers[0];
  const h=horasDe(c),kwh=num(p.kwh),w=num(c.waste)/100,qty=Math.max(1,Math.round(num(c.qty)||1));
  const D={fil:[],luz:[],ins:[],pr:[],eq:[],am:[]};
  let mat=0,grams=0;
  for(const l of c.lines||[]){const f=p.filaments.find(x=>x.id===l.f);if(!f)continue;const g=num(l.g)*(1+w),cg=num(f.price)/pos(f.weight);mat+=g*cg;grams+=g;D.fil.push([`${f.name}: ${fmtN(g)} g × ${fmt(cg)}/g`,g*cg])}
  const ePr=pr?num(pr.watts)*h/1000*kwh:0;if(pr)D.luz.push([`Impresora: ${fmtN(num(pr.watts),0)} W × ${fmtN(h,2)} h × ${fmt(kwh)}/kWh`,ePr]);
  let eqE=0,eqW=0;
  for(const u of c.used||[]){const e=p.equipment.find(x=>x.id===u.e);if(!e||e.kind!=='uso')continue;
    let hrs,sh=1,tubes=0,txt;
    if(e.type==='Sistema multimaterial'){hrs=h;txt=`${fmtN(h,2)} h de impresión`}
    else if(e.type==='Unidora de filamento'){const n=Math.max(0,num(u.n));hrs=n*num(e.minPerUnion)/60;tubes=n*num(e.tubePrice)/pos(e.tubeQty);txt=`${n} unión(es), tubos ${fmt(tubes)}`}
    else{hrs=num(u.h);sh=Math.max(1,num(u.share)||1);txt=`${fmtN(hrs,2)} h${sh>1?' ÷ '+sh+' impresiones':''}`}
    const en=num(e.watts)*hrs/1000*kwh/sh,wr=num(e.price)*num(e.wearPct)/1e4*hrs/sh;
    eqE+=en;eqW+=wr+tubes;D.luz.push([`${e.name}: ${fmtN(num(e.watts),0)} W × ${fmtN(hrs,2)} h${sh>1?' ÷ '+sh:''}`,en]);D.eq.push([`${e.name}: ${txt}, desgaste ${fmt(wr)}`,wr+tubes])}
  const wearH=pr?num(pr.price)*num(pr.wearPct)/1e4:0,partsH=pr?num(pr.price)*num(pr.partsPct)/1e4:0,wear=wearH*h,parts=partsH*h;
  if(pr){D.pr.push([`Desgaste ${fmtN(num(pr.wearPct),2)} % de ${fmt(num(pr.price))} por 100 h = ${fmt(wearH)}/h`,wear]);D.pr.push([`Refacciones ${fmtN(num(pr.partsPct),2)} % por 100 h = ${fmt(partsH)}/h`,parts])}
  let insP=0,mCost=0;
  for(const i of p.consumables){if(!i.include)continue;const v=num(i.per)*num(i.price)/pos(i.qty);if(i.use==='print'){insP+=v;D.ins.push([`${i.name}: ${fmtN(num(i.per),2)} ${i.unit} por impresión`,v])}else mCost+=v}
  const insM=pr&&num(pr.maintEvery)>0?mCost/num(pr.maintEvery)*h:0;
  if(mCost)D.ins.push([`Mantenimiento: ${fmt(mCost)} cada ${fmtN(num(pr?.maintEvery),0)} h × ${fmtN(h,2)} h`,insM]);
  let am=0;for(const e of p.equipment){if(e.kind!=='amort'||!e.include)continue;const v=num(e.price)*num(e.pct)/1e4*h;am+=v;D.am.push([`${e.name}: ${fmtN(num(e.pct),2)} % de ${fmt(num(e.price))} por 100 h`,v])}
  const base=mat+ePr+eqE+insP+insM+wear+parts+eqW+am;
  const f=Math.min(.9,Math.max(0,num(p.fail)/100)),fail=base*f/(1-f);
  const labor=(num(c.prep)+num(c.post))/60*num(p.laborRate),extras=num(c.extras);
  const cats=[['Filamento',mat],['Luz',ePr+eqE],['Insumos',insP+insM],['Desgaste y refacciones',wear+parts],['Equipo extra',eqW],['Herramientas amortizadas',am],['Riesgo de falla',fail],['Mano de obra',labor],['Extras',extras]].map((x,i)=>({k:x[0],v:x[1],c:COLORS[i]}));
  const total=cats.reduce((a,x)=>a+x.v,0),per=total/qty,k=1+num(p.margin)/100,price=per*k;
  const ticket={fil:mat*k,print:(total-mat-labor)*k,labor:labor*k,total:total*k,per:price,qty};
  return {pr,h,kwh,qty,grams,D,mat,fail,f,labor,cats,total,per,price,k,ticket,perH:h?total/h:0,since:num(pr?.hoursSince),every:num(pr?.maintEvery)};
}

/* ---------- avisos ---------- */
function alertsFor(p){
  const a=[];
  for(const pr of p.printers){const s=num(pr.hoursSince),e=num(pr.maintEvery);if(e<=0)continue;
    if(s>=e)a.push(['bad',`<b>Ya toca mantenimiento:</b> ${esc(pr.name)} lleva ${fmtN(s)} h impresas desde el último (cada ${fmtN(e,0)} h).`,'impresoras']);
    else if(s>=e*.85)a.push(['',`<b>Mantenimiento próximo:</b> a ${esc(pr.name)} le faltan ${fmtN(e-s)} h de impresión.`,'impresoras'])}
  for(const i of p.consumables){const left=num(i.per)>0?Math.floor(num(i.stock)/num(i.per)):Infinity,lim=i.use==='print'?10:1;
    if(left<=lim)a.push([left<1?'bad':'',`<b>${left<1?'Sin':'Poco'} ${esc(i.name)}:</b> alcanza para ${left} ${i.use==='print'?'impresiones':'mantenimientos'}.`,'insumos'])}
  return a;
}
function renderAlerts(){const a=alertsFor(P());$('#alerts').innerHTML=a.map(([c,t,v])=>`<div class="al ${c}"><span class="sp">${t}</span><a href="#${v}">Ver</a></div>`).join('');$('#alerts').hidden=!a.length}

/* ---------- vista calcular ---------- */
function renderForm(){
  ERR.clear();
  const p=P(),c=p.calc;
  const opt=(arr,sel,l)=>arr.map(x=>`<option value="${esc(x.id)}"${x.id===sel?' selected':''}>${esc(l(x))}</option>`).join('');
  const usoEq=p.equipment.filter(e=>e.kind==='uso');
  const lines=(c.lines||[]).map((l,i)=>`<div class="line"><select data-line="${i}" data-lk="f" aria-label="Filamento ${i+1}">${opt(p.filaments,l.f,x=>`${x.name} · ${x.material}`)}</select><input data-line="${i}" data-lk="g" inputmode="decimal" value="${esc(l.g)}" aria-label="Gramos"><button type="button" class="ghost" data-delline="${i}" aria-label="Quitar filamento">✕</button></div>`).join('');
  const used=(c.used||[]).map((u,i)=>{const e=p.equipment.find(x=>x.id===u.e);let sub='';
    if(e?.type==='Sistema multimaterial')sub=`<p class="hint mute m0">Usa las ${fmtN(horasDe(c),2)} h de impresión. ${tip('multi')}</p>`;
    else if(e?.type==='Unidora de filamento')sub=`<div class="g"><label class="f">${lab('Uniones','unions')}<input data-used="${i}" data-uk="n" inputmode="numeric" value="${esc(u.n??1)}"></label></div>`;
    else if(e)sub=`<div class="g"><label class="f">${lab('Horas encendida',e.type==='Secadora de filamento'?'dryH':'otherH')}<input data-used="${i}" data-uk="h" inputmode="decimal" value="${esc(u.h??'')}"></label><label class="f">${lab('Repartir entre','share')}<input data-used="${i}" data-uk="share" inputmode="numeric" value="${esc(u.share??1)}"></label></div>`;
    return `<div class="used"><div class="top2"><select data-used="${i}" data-uk="e" aria-label="Equipo">${opt(usoEq,u.e,x=>`${x.name} · ${x.type}`)}</select><button type="button" class="ghost" data-delused="${i}" aria-label="Quitar equipo">−</button></div>${sub}</div>`}).join('');
  const fld=(k,l,t)=>`<label class="f">${lab(l,t)}<input data-k="${k}" inputmode="decimal" value="${esc(c[k])}"></label>`;
  const steps=[[!!p.name&&num(p.kwh)>0,'Pon tu nombre y el precio de la luz','perfil'],[p.printers.length>0,'Registra tu impresora','impresoras'],[p.filaments.length>0,'Agrega tus filamentos','filamentos'],[p.consumables.length>0,'Agrega tus insumos (opcional)','insumos'],[p.equipment.length>0,'Agrega tu equipo extra (opcional)','equipo']];
  const guide=steps.slice(0,3).every(x=>x[0])?'':`<div class="pn guia"><h2>Configura tu taller</h2><p class="mute small m0">La calculadora empieza vacía. Completa estos pasos y vuelve aquí.</p>
    ${steps.map(([ok,t,v])=>`<a href="#${v}" class="chk paso-link"><span class="paso${ok?' ok':''}">${ok?'✓':''}</span>${t}</a>`).join('')}</div>`;
  $('#cform').innerHTML=guide+`
  <div class="pn"><div class="hd"><h1>¿Cuánto me cuesta esta impresión?</h1></div>
    <div class="g g-pieza"><label class="f span-all">${lab('Nombre de la pieza','name')}<input data-k="name" value="${esc(c.name)}"></label>
    <label class="f span-all">${lab('Cliente (opcional)','client')}<input data-k="client" value="${esc(c.client)}"></label>
    <label class="f">${lab('Impresora','printer')}<select data-k="printer">${p.printers.length?opt(p.printers,c.printer,x=>x.name):'<option>Agrega una impresora</option>'}</select></label>
    ${fld('qty','Piezas','qty')}
    <fieldset class="tiempo span-all"><legend class="lt">Tiempo de impresión <span class="mute w400">(días : horas : minutos)</span>${tip('time')}</legend>
      <div class="dhm"><label class="f">Días<input data-k="d" inputmode="numeric" value="${esc(c.d??'')}"></label><span class="sep" aria-hidden="true">:</span><label class="f">Horas<input data-k="h" inputmode="numeric" value="${esc(c.h)}"></label><span class="sep" aria-hidden="true">:</span><label class="f">Minutos<input data-k="m" inputmode="numeric" value="${esc(c.m)}"></label></div>
      <p class="hint mute m0" id="tiempoLeido"></p></fieldset></div><div id="maintNote"></div></div>
  <div class="pn"><div class="hd"><h2>Filamento</h2><span class="lt mute small">gramos ${tip('grams')}</span></div>
    ${p.filaments.length?lines+`<button type="button" data-addline>+ Otro filamento</button>`:`<p class="mute">Primero <a href="#filamentos">agrega un filamento</a>.</p>`}
    <div class="g mt12">${fld('waste','Desperdicio (%)','waste')}</div></div>
  <div class="pn"><div class="hd"><h2>Equipo extra usado</h2><a href="#equipo" class="small">Administrar</a></div>
    ${used||'<p class="mute mt0">No usaste equipo extra en esta impresión.</p>'}
    ${usoEq.length?'<button type="button" data-addused>+ Agregar equipo</button>':'<p class="mute small">Registra tu secadora, sistema multimaterial o unidora en <a href="#equipo">Equipo</a>.</p>'}</div>
  <div class="pn"><div class="hd"><h2>Tu trabajo y extras</h2></div><div class="g">${fld('prep','Preparación (min)','prep')}${fld('post','Postproceso (min)','post')}${fld('extras','Extras ($)','extras')}</div>
    <div class="pf mt14"><span class="mute plain">Del perfil:</span><span>Luz ${fmt(num(p.kwh))}/kWh</span><span>Tu hora ${fmt(num(p.laborRate))}</span><span>Falla ${fmtN(num(p.fail))} %</span><span>Ganancia ${fmtN(num(p.margin))} %</span><a href="#perfil">Editar</a></div></div>`;
}
function renderRes(){
  if(ERR.size){
    const tl=$('#tiempoLeido');if(tl&&['calc:d','calc:h','calc:m'].some(k=>ERR.has(k)))tl.textContent='Corrige el tiempo marcado en rojo.';
    $('#cres').innerHTML=`<div class="err-res" role="alert"><h2>Hay ${ERR.size===1?'un dato':ERR.size+' datos'} con error</h2><p class="mute m0">Corrige los campos marcados en rojo para ver el costo. Mientras tanto no se puede guardar la cotización ni generar el ticket, para que nunca mandes un precio mal calculado.</p></div>`;
    $('#mbar').innerHTML='<span>Corrige los datos marcados en rojo</span>';return}
  const p=P(),r=compute(p),c=p.calc;
  const max=Math.max(r.total,1e-9),hTot=Math.min(240,60+r.total/(r.total+150)*180);
  const layers=r.cats.filter(x=>x.v>0).map(x=>`<div class="layer" title="${esc(x.k)}" style="--c:${x.c};--h:${Math.max(3,x.v/max*hTot)}px"></div>`).join('');
  const leg=r.cats.map(x=>`<li class="${x.v>0?'':'z'}"><span class="sw" style="--c:${x.c}"></span><span>${x.k}</span><b>${fmt(x.v)}</b><span class="pc"><i style="--w:${(x.v/max*100).toFixed(1)}%;--c:${x.c}"></i></span></li>`).join('');
  const L=(a,b)=>`<div><span>${esc(a)}</span><span>${fmt(b)}</span></div>`;
  const grp=(t,arr)=>arr.length?`<b class="mt6">${t}</b>`+arr.map(x=>L(x[0],x[1])).join(''):'';
  $('#cres').innerHTML=`<div class="hd"><span class="mute small">${esc(c.name||'Sin nombre')} · ${esc(r.pr?.name||'sin impresora')}</span></div>
    <div class="mute small">Costo total</div><div class="big total">${fmt(r.total)}</div>
    <div class="vis"><div class="printbox"><svg class="noz" viewBox="0 0 46 40" aria-hidden="true"><rect x="4" y="0" width="38" height="18" rx="3" fill="var(--ink)"/><path d="M14 18h18l-6 14h-6z" fill="var(--ink)"/><path d="M21 32h4l-2 5z" fill="var(--acc)"/></svg><div class="stack">${layers}</div><div class="plate"></div></div><ul class="leg">${leg}</ul></div>
    <div class="kp"><div><span class="small mute">Costo por pieza</span><b>${fmt(r.per)}</b></div><div><span class="small mute">Precio sugerido c/u</span><b>${fmt(r.price)}</b></div><div><span class="small mute">Costo por hora</span><b>${fmt(r.perH)}</b></div></div>
    <div class="row mt14"><button type="button" class="pri" id="saveQ">Guardar cotización</button><button type="button" id="ticketQ">Ver ticket</button><button type="button" class="ghost" id="copyQ">Copiar resumen</button></div>
    <details><summary>Cómo se calculó</summary><div class="fx">
      ${grp('Filamento',r.D.fil)}${grp('Luz',r.D.luz)}${grp('Insumos',r.D.ins)}${grp('Impresora',r.D.pr)}${grp('Equipo extra',r.D.eq)}${grp('Herramientas amortizadas',r.D.am)}
      <b class="mt6">Ajustes</b>${L(`Falla ${fmtN(r.f*100)} %: costo base × ${fmtN(r.f,3)} ÷ (1 − ${fmtN(r.f,3)})`,r.fail)}
      ${L(`Mano de obra: ${fmtN(num(c.prep)+num(c.post),0)} min × ${fmt(num(p.laborRate))}/h`,r.labor)}
      ${L(`Precio por pieza = ${fmt(r.per)} × (1 + ${fmtN(num(p.margin))} %)`,r.price)}</div></details>`;
  const tl=$('#tiempoLeido');if(tl)tl.textContent=r.h>0?`Se leyó como ${fmtT(r.h)} (${fmtN(r.h,2)} h en total).`:'Escribe el tiempo que te da el laminador.';
  const mn=$('#maintNote');
  if(mn&&r.pr&&r.every>0){const after=r.since+r.h;mn.innerHTML=after>=r.every?`<div class="al mt12 ${r.since>=r.every?'bad':''}"><span><b>Mantenimiento preventivo:</b> ${r.since>=r.every?`a ${esc(r.pr.name)} ya le toca (lleva ${fmtN(r.since)} de ${fmtN(r.every,0)} h).`:`con esta impresión, ${esc(r.pr.name)} llegará a ${fmtN(after)} de las ${fmtN(r.every,0)} h; conviene hacerlo antes o justo después.`}</span></div>`:`<p class="hint mute mt10">${esc(r.pr.name)}: faltan ${fmtN(r.every-r.since)} h de impresión para su mantenimiento preventivo.</p>`}
  $('#mbar').innerHTML=`<span>Costo ${fmt(r.total)}</span><span>Precio c/u ${fmt(r.price)}</span>`;
}
const calcView=$('#v-calcular');
calcView.addEventListener('input',e=>{
  const t=e.target,p=P(),c=p.calc;
  if(t.dataset.k){const k=t.dataset.k;
    if(k==='printer'){if(p.printers.some(x=>x.id===t.value))c.printer=t.value}
    else if(ESQ.calc[k])revisar(t,ESQ.calc[k],'calc:'+k,v=>{c[k]=v});}
  else if(t.dataset.line!=null){const l=c.lines[+t.dataset.line];if(!l)return;
    if(t.dataset.lk==='f'){if(p.filaments.some(x=>x.id===t.value))l.f=t.value}
    else revisar(t,ESQ.linea.g,'linea:'+t.dataset.line,v=>{l.g=v});}
  else if(t.dataset.used!=null){const u=c.used[+t.dataset.used],k=t.dataset.uk;if(!u)return;
    if(k==='e'){if(p.equipment.some(x=>x.id===t.value&&x.kind==='uso')){u.e=t.value;save();renderForm();renderRes()}return}
    if(ESQ.usado[k])revisar(t,ESQ.usado[k],'usado:'+t.dataset.used+':'+k,v=>{u[k]=v});}
  else return;
  save();renderRes();
});
calcView.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const p=P(),c=p.calc;
  if(t.hasAttribute('data-addline')){c.lines.push({f:p.filaments[0]?.id,g:0});save();renderForm();renderRes()}
  else if(t.dataset.delline!=null){c.lines.splice(+t.dataset.delline,1);save();renderForm();renderRes()}
  else if(t.hasAttribute('data-addused')){const ids=(c.used||[]).map(u=>u.e),e=p.equipment.find(x=>x.kind==='uso'&&!ids.includes(x.id))||p.equipment.find(x=>x.kind==='uso');(c.used=c.used||[]).push({e:e.id,h:1,share:1,n:1});save();renderForm();renderRes()}
  else if(t.dataset.delused!=null){c.used.splice(+t.dataset.delused,1);save();renderForm();renderRes()}
  else if(t.id==='saveQ'){const r=compute(p);p.history.unshift({id:uid(),ts:Date.now(),date:today(),name:c.name||'Sin nombre',client:c.client||'',printer:r.pr?.name||'',printerId:r.pr?.id,hours:r.h,grams:r.grams,qty:r.qty,total:r.total,per:r.per,price:r.price,status:'cotizada',files:[],ticket:r.ticket,calc:JSON.parse(JSON.stringify(c))});save();renderHist();toast('Cotización guardada en el historial')}
  else if(t.id==='ticketQ'){const r=compute(p);showTicket(tData(p,{name:c.name,client:c.client,date:today(),ticket:r.ticket}))}
  else if(t.id==='copyQ'){const r=compute(p);copy([`${c.name} (${r.pr?.name||''})`,`${fmtT(r.h)} · ${fmtN(r.grams)} g · ${r.qty} pieza(s)`,...r.cats.filter(x=>x.v>0).map(x=>`${x.k}: ${fmt(x.v)}`),`Costo total: ${fmt(r.total)}`,`Costo por pieza: ${fmt(r.per)}`,`Precio sugerido por pieza: ${fmt(r.price)}`].join('\n'))}
});
function copy(txt){try{navigator.clipboard.writeText(txt).then(()=>toast('Copiado'),()=>toast('No se pudo copiar'))}catch(e){toast('No se pudo copiar')}}

/* ---------- ticket ---------- */
const tData=(p,h)=>({shop:p.name||'',avatar:p.avatar,color:p.color,contact:p.contact,note:p.note,firma:p.firma!==false,date:h.date,client:h.client,name:h.name,...h.ticket});
function showTicket(T){
  const R=(a,b)=>`<div class="tr"><span>${a}</span><span>${fmt(b)}</span></div>`;
  mb.innerHTML=`<div class="ticket" id="tk">
    ${T.shop||T.avatar||T.contact?`<div class="row gap12">${T.shop||T.avatar?avatar({name:T.shop,avatar:T.avatar,color:T.color}):''}<div><div class="tk-shop">${esc(T.shop)}</div>${T.contact?`<div class="m">${esc(T.contact)}</div>`:''}</div></div><hr>`:''}<div class="tr"><span class="b700">Cotización</span><span class="m w400">${esc(T.date)}</span></div>
    ${T.client?`<div class="m">Para: ${esc(T.client)}</div>`:''}<div>${esc(T.name||'Pieza')}${T.qty>1?` · ${T.qty} piezas`:''}</div><hr>
    ${R('Filamento',T.fil)}${R('Costos de impresión',T.print)}${R('Mano de obra',T.labor)}<hr>
    <div class="tr"><span class="tt">Total</span><span class="tt">${fmt(T.total)}</span></div>
    ${T.qty>1?`<div class="tr m"><span>Precio por pieza</span><span>${fmt(T.per)}</span></div>`:''}
    ${T.note?`<div class="m mt4">${esc(T.note)}</div>`:''}${T.firma?'<div class="m firma">Cotizado con CuentaAlCien</div>':''}</div>
    <div class="row"><button type="button" class="pri" id="tkPdf">Descargar PDF</button><button type="button" id="tkPng">Imagen</button><button type="button" id="tkTxt">Copiar texto</button><span class="sp"></span><button type="button" data-x>Cerrar</button></div>`;
  mb._T=T;openOv();
}
async function ticketPng(T,sc=2,type='image/png'){
  try{await document.fonts.ready}catch(e){}
  const W=640,pad=40,lines=[['Filamento',T.fil],['Costos de impresión',T.print],['Mano de obra',T.labor]];
  const H=520+(T.client?30:0)+(T.qty>1?34:0)+(T.note?40:0)+(T.contact?24:0)+(T.firma?36:0);
  const cv=document.createElement('canvas');cv.width=W*sc;cv.height=H*sc;const x=cv.getContext('2d');x.scale(sc,sc);
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=T.color||'#ff5a36';x.fillRect(0,0,W,8);
  let y=60;
  if(T.avatar){await new Promise(r=>{const im=new Image();im.onload=()=>{x.save();x.beginPath();x.arc(pad+26,y,26,0,7);x.clip();x.drawImage(im,pad,y-26,52,52);x.restore();r()};im.onerror=r;im.src=T.avatar})}
  else{x.fillStyle=T.color||'#ff5a36';x.beginPath();x.arc(pad+26,y,26,0,7);x.fill();x.fillStyle='#fff';x.font='700 24px Sora, sans-serif';x.textAlign='center';x.fillText((T.shop||'?').slice(0,1).toUpperCase(),pad+26,y+9);x.textAlign='left'}
  x.fillStyle='#16181b';x.font='700 24px Sora, sans-serif';x.fillText(T.shop||'',pad+70,T.contact?y-2:y+8);
  if(T.contact){x.fillStyle='#5b626a';x.font='15px Inter, sans-serif';x.fillText(T.contact,pad+70,y+22)}
  y+=60;const dash=()=>{x.strokeStyle='#ccc';x.setLineDash([6,6]);x.lineWidth=2;x.beginPath();x.moveTo(pad,y);x.lineTo(W-pad,y);x.stroke();x.setLineDash([]);y+=34};
  dash();x.fillStyle='#16181b';x.font='700 18px Inter, sans-serif';x.fillText('Cotización',pad,y);x.font='15px Inter, sans-serif';x.fillStyle='#5b626a';x.textAlign='right';x.fillText(T.date||'',W-pad,y);x.textAlign='left';y+=30;
  if(T.client){x.fillText('Para: '+T.client,pad,y);y+=30}
  x.fillStyle='#16181b';x.font='17px Inter, sans-serif';x.fillText((T.name||'Pieza')+(T.qty>1?` · ${T.qty} piezas`:''),pad,y);y+=24;dash();
  for(const[l,v]of lines){x.font='17px Inter, sans-serif';x.fillStyle='#16181b';x.fillText(l,pad,y);x.font='600 17px Inter, sans-serif';x.textAlign='right';x.fillText(fmt(v),W-pad,y);x.textAlign='left';y+=36}
  y-=6;dash();y+=6;x.font='700 30px Sora, sans-serif';x.fillText('Total',pad,y);x.textAlign='right';x.fillText(fmt(T.total),W-pad,y);x.textAlign='left';y+=36;
  if(T.qty>1){x.font='15px Inter, sans-serif';x.fillStyle='#5b626a';x.fillText('Precio por pieza',pad,y);x.textAlign='right';x.fillText(fmt(T.per),W-pad,y);x.textAlign='left';y+=34}
  if(T.note){x.font='15px Inter, sans-serif';x.fillStyle='#5b626a';x.fillText(T.note,pad,y+10);y+=40}
  if(T.firma){y+=T.note?14:4;x.font='13px Inter, sans-serif';x.fillStyle='#8a8f96';x.textAlign='center';x.fillText('Cotizado con CuentaAlCien',W/2,y);x.textAlign='left';y+=10}
  const Hf=Math.min(H,Math.ceil(y+28)),out=document.createElement('canvas');out.width=W*sc;out.height=Hf*sc;out.getContext('2d').drawImage(cv,0,0);
  return new Promise(r=>out.toBlob(r,type,.9));
}
const ticketTxt=T=>[`${T.shop}${T.contact?' · '+T.contact:''}`,`Cotización · ${T.date}`,T.client?`Para: ${T.client}`:'',`${T.name||'Pieza'}${T.qty>1?` · ${T.qty} piezas`:''}`,'',`Filamento: ${fmt(T.fil)}`,`Costos de impresión: ${fmt(T.print)}`,`Mano de obra: ${fmt(T.labor)}`,`Total: ${fmt(T.total)}`,T.qty>1?`Precio por pieza: ${fmt(T.per)}`:'',T.note||'',T.firma?'— Cotizado con CuentaAlCien':''].filter((l,i,a)=>l!==''||a[i-1]!=='').join('\n').trim();

/* ---------- catálogos ---------- */
const SCH={
 printers:{arr:'printers',t:'impresora',f:[
   {t:'sec',l:'Datos de la impresora'},
   {k:'brand',l:'Marca',t:'sel',o:Object.keys(BRANDS),tip:'p_brand'},{k:'model',l:'Modelo',t:'sel',o:BRANDS.Creality,tip:'p_model',ph:'Elige el modelo'},{k:'name',l:'Nombre',t:'text',tip:'p_name'},
   {k:'price',l:'Lo que pagaste ($)',t:'num',tip:'p_price'},{k:'watts',l:'Consumo promedio (W)',t:'num',tip:'p_watts'},
   {t:'sec',l:'Costo por usarla',d:'Lo que suma cada hora de impresión para recuperar la impresora y pagar sus refacciones.'},
   {k:'wearPct',l:'Desgaste (% cada 100 h)',t:'num',tip:'p_wear'},{k:'_paga',l:'Se paga en',t:'out',fn:v=>pagaEn(v.wearPct)+(num(v.wearPct)>0&&num(v.price)>0?` · ${fmt(num(v.price)*num(v.wearPct)/1e4)}/h`:'')},
   {k:'partsPct',l:'Refacciones (% cada 100 h)',t:'num',tip:'p_parts'},{k:'_refa',l:'Apartas para refacciones',t:'out',fn:v=>num(v.partsPct)>0&&num(v.price)>0?`${fmt(num(v.price)*num(v.partsPct)/1e4)} por hora`:'—'},
   {t:'sec',l:'Mantenimiento preventivo',d:'La app suma las horas de cada impresión que marcas como impresa y te avisa cuando toca limpiar, lubricar y revisar la impresora.'},
   {k:'maintEvery',l:'Hacerlo cada (horas impresas)',t:'num',tip:'p_every'},{k:'hoursSince',l:'Horas impresas desde el último',t:'num',tip:'p_since'},
   {k:'_prox',l:'Próximo mantenimiento',t:'out',fn:v=>{const e=num(v.maintEvery),h=num(v.hoursSince);return e>0?(h>=e?'Ya toca hacerlo':`Faltan ${fmtN(e-h)} h de impresión`):'—'}},{k:'hoursTotal',l:'Horas impresas en total',t:'num',tip:'p_total'}],
   blank:()=>({brand:'Creality',model:'',name:'',price:'',watts:'',wearPct:'',partsPct:'',maintEvery:'',hoursTotal:'',hoursSince:'',log:[]})},
 filaments:{arr:'filaments',t:'filamento',f:[{k:'name',l:'Nombre',t:'text',tip:'f_name'},{k:'material',l:'Material',t:'sel',ph:'Elige el material',o:V.LISTAS.MATERIALES,tip:'f_mat'},{k:'brand',l:'Marca',t:'text',tip:'f_brand'},{k:'color',l:'Color',t:'color',tip:'f_color'},{k:'price',l:'Precio del carrete ($)',t:'num',tip:'f_price'},{k:'weight',l:'Peso neto (g)',t:'num',tip:'f_weight'},{k:'_g',l:'Costo por gramo',t:'out',fn:v=>num(v.weight)>0?fmt(num(v.price)/num(v.weight)):'—'}],
   blank:()=>({name:'',material:'',brand:'',color:'#888888',price:'',weight:''})},
 equse:{arr:'equipment',t:'equipo',f:[{k:'name',l:'Nombre',t:'text'},{k:'type',l:'Tipo',t:'sel',o:USO,tip:'e_type'},{k:'price',l:'Lo que pagaste ($)',t:'num',tip:'e_price'},{k:'watts',l:'Consumo promedio (W)',t:'num',tip:'e_watts'},{k:'wearPct',l:'Desgaste (% cada 100 h de uso)',t:'num',tip:'e_wear'},
   {k:'tubePrice',l:'Precio del paquete de tubos ($)',t:'num',tip:'e_tubeP',when:'Unidora de filamento'},{k:'tubeQty',l:'Tubos por paquete',t:'num',tip:'e_tubeQ',when:'Unidora de filamento'},{k:'minPerUnion',l:'Minutos por unión',t:'num',tip:'e_min',when:'Unidora de filamento'},{k:'_tubo',l:'Costo por tubo',t:'out',when:'Unidora de filamento',fn:v=>num(v.tubeQty)>0?fmt(num(v.tubePrice)/num(v.tubeQty)):'—'}],
   blank:()=>normEq({name:'',type:'Secadora de filamento'})},
 eqam:{arr:'equipment',t:'herramienta',f:[{k:'name',l:'Nombre',t:'text'},{k:'type',l:'Tipo',t:'sel',o:AM},{k:'price',l:'Lo que pagaste ($)',t:'num',tip:'e_price'},{k:'pct',l:'Amortización (% cada 100 h)',t:'num',tip:'a_pct'},{k:'_paga',l:'Se paga en',t:'out',fn:v=>pagaEn(v.pct)+(num(v.pct)>0&&num(v.price)>0?` · ${fmt(num(v.price)*num(v.pct)/1e4)}/h`:'')},{k:'include',l:'Incluir en costos',t:'chk',tip:'a_inc'}],
   blank:()=>normEq({name:'',type:'Otra herramienta',include:true})},
 consumables:{arr:'consumables',t:'insumo',f:[{k:'name',l:'Nombre',t:'text'},{k:'use',l:'Se usa en',t:'sel',o:[['print','Cada impresión'],['maint','Mantenimiento preventivo']],tip:'i_use'},{k:'price',l:'Lo que pagaste ($)',t:'num',tip:'i_price'},{k:'qty',l:'Cantidad que trae',t:'num',tip:'i_qty'},{k:'unit',l:'Unidad',t:'sel',o:UNITS,tip:'i_unit'},{k:'per',l:'Cuánto usas cada vez',t:'num',tip:'i_per'},{k:'stock',l:'Cuánto te queda',t:'num',tip:'i_stock'},{k:'include',l:'Incluir en costos',t:'chk',tip:'i_inc'}],
   blank:()=>({name:'',use:'maint',price:'',qty:'',unit:'ml',per:'',stock:'',include:true})}
};
const TPL_USE=['Secadora de filamento','Sistema multimaterial','Unidora de filamento'];
const TPL_AM=['Trituradora de filamento','Máquina de reciclaje de filamento','Kit de mantenimiento','Minitaladro / multiherramienta','Lijas y abrasivos'];
const pagaEn=pct=>num(pct)>0?fmtN(10000/num(pct),0)+' h':'—';
function renderLists(){
  const p=P();
  const card=(arr,x,body,extra='')=>`<div class="pn card"><div class="row">${arr==='filaments'?`<span class="sw lg" style="--c:${esc(x.color)}"></span>`:''}<h3 class="sp">${esc(x.name)}</h3>${extra}</div>${body}</div>`;
  const acts=(s,x,more='')=>`<div class="row">${more}<button type="button" data-edit="${s}" data-id="${esc(x.id)}">Editar</button><button type="button" class="ghost danger" data-del="${s}" data-id="${esc(x.id)}">Borrar</button></div>`;
  const st=a=>`<div class="st">${a.map(([k,v])=>`<span>${k} <b class="nw">${v}</b></span>`).join('')}</div>`;
  const empty=t=>`<div class="empty">Aún no hay ${t}.</div>`;
  $('#l-printers').innerHTML=p.printers.map(x=>{const s=num(x.hoursSince),e=pos(x.maintEvery),pc=Math.min(100,s/e*100),last=(x.log||[]).at(-1);
    return card('printers',x,`${st([['Modelo',esc(`${x.brand||''} ${x.model||''}`)],['Pagaste',fmt(num(x.price))],['Desgaste',fmt(num(x.price)*num(x.wearPct)/1e4)+'/h'],['Se paga en',pagaEn(x.wearPct)],['Refacciones',fmt(num(x.price)*num(x.partsPct)/1e4)+'/h'],['Consumo',fmtN(num(x.watts),0)+' W'],['Total impreso',fmtN(num(x.hoursTotal))+' h']])}
      <div><div class="row small between"><span>Mantenimiento preventivo</span><b class="nw">${num(x.maintEvery)>0?(s>=e?'Ya toca':`faltan ${fmtN(e-s)} h`):'sin definir'}</b></div><div class="meter ${pc>=100?'bad':pc>=85?'warn':''}"><i style="--w:${pc}%"></i></div>${last?`<div class="hint mute">Último: ${esc(last.date)}</div>`:''}</div>
      ${acts('printers',x,`<button type="button" class="pri" data-maint="${esc(x.id)}">Registrar mantenimiento</button>`)}`)}).join('')||empty('impresoras');
  $('#l-filaments').innerHTML=p.filaments.map(x=>card('filaments',x,st([['Material',esc(x.material)],['Kilo',fmt(num(x.price)/pos(x.weight)*1000)],['Gramo',fmt(num(x.price)/pos(x.weight))]])+acts('filaments',x))).join('')||empty('filamentos');
  $('#l-equse').innerHTML=p.equipment.filter(x=>x.kind==='uso').map(x=>card('equse',x,st([['Tipo',esc(x.type)],['Pagaste',fmt(num(x.price))],['Consumo',fmtN(num(x.watts),0)+' W'],['Desgaste',fmt(num(x.price)*num(x.wearPct)/1e4)+'/h'],['Se paga en',pagaEn(x.wearPct)+' de uso'],...(x.type==='Unidora de filamento'?[['Tubo',fmt(num(x.tubePrice)/pos(x.tubeQty))]]:[])])+acts('equse',x))).join('')||empty('equipos de impresión');
  $('#l-eqam').innerHTML=p.equipment.filter(x=>x.kind==='amort').map(x=>card('eqam',x,st([['Tipo',esc(x.type)],['Pagaste',fmt(num(x.price))],['Suma',fmt(num(x.price)*num(x.pct)/1e4)+'/h'],['Se paga en',pagaEn(x.pct)]])+`<label class="chk"><input type="checkbox" data-inc="equipment" data-id="${esc(x.id)}"${x.include?' checked':''}>Incluir en costos ${tip('a_inc')}</label>`+acts('eqam',x))).join('')||empty('herramientas');
  const ins=x=>{const left=num(x.per)>0?Math.floor(num(x.stock)/num(x.per)):0,pc=Math.min(100,num(x.stock)/pos(x.qty)*100),u=esc(x.unit);
    return card('consumables',x,`${st([['Pagaste',`${fmt(num(x.price))} / ${fmtN(num(x.qty))} ${u}`],['Usas',`${fmtN(num(x.per),2)} ${u}`],['Cada vez',fmt(num(x.per)*num(x.price)/pos(x.qty))]])}
      <div><div class="row small between"><span>Quedan ${fmtN(num(x.stock))} ${u}</span><b class="nw">alcanza para ${left} ${x.use==='print'?'impresiones':'mantenimientos'}</b></div><div class="meter ${left<1?'bad':left<=(x.use==='print'?10:1)?'warn':''}"><i style="--w:${pc}%"></i></div></div>
      <label class="chk"><input type="checkbox" data-inc="consumables" data-id="${esc(x.id)}"${x.include?' checked':''}>Incluir en costos ${tip('i_inc')}</label>${acts('consumables',x,`<button type="button" data-restock="${esc(x.id)}">Reabastecer</button>`)}`)};
  $('#l-insP').innerHTML=p.consumables.filter(x=>x.use==='print').map(ins).join('')||empty('insumos por impresión');
  $('#l-insM').innerHTML=p.consumables.filter(x=>x.use!=='print').map(ins).join('')||empty('insumos de mantenimiento');
  $('#tpl-use').innerHTML=TPL_USE.map((t,i)=>`<button type="button" data-tplu="${i}">+ ${t}</button>`).join('');
  $('#tpl-am').innerHTML=TPL_AM.map((t,i)=>`<button type="button" data-tpla="${i}">+ ${t}</button>`).join('');
}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.inc){const x=P()[t.dataset.inc].find(y=>y.id===t.dataset.id);if(x){x.include=t.checked;save();renderRes()}}});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('#mbox'))return;const p=P();
  if(b.dataset.add)openEdit(b.dataset.add,null);
  else if(b.dataset.edit)openEdit(b.dataset.edit,b.dataset.id);
  else if(b.dataset.del){const s=SCH[b.dataset.del],x=p[s.arr].find(y=>y.id===b.dataset.id);ask(`¿Borrar “${x.name}”?`,'Se quita de este perfil. Las cotizaciones guardadas no cambian.',()=>{p[s.arr]=p[s.arr].filter(y=>y.id!==x.id);fixCalc();save();renderAll()})}
  else if(b.dataset.tplu){const t=TPL_USE[+b.dataset.tplu];openEdit('equse',null,{type:t})}
  else if(b.dataset.tpla){const t=TPL_AM[+b.dataset.tpla];openEdit('eqam',null,{type:t})}
  else if(b.dataset.maint)openMaint(b.dataset.maint);
  else if(b.dataset.restock)openRestock(b.dataset.restock);
});
function fixCalc(){const p=P(),c=p.calc;c.used=(c.used||[]).filter(u=>p.equipment.some(e=>e.id===u.e&&e.kind==='uso'));c.lines=c.lines||[];
  if(!p.printers.some(x=>x.id===c.printer))c.printer=p.printers[0]?.id;c.lines=c.lines.filter(l=>p.filaments.some(f=>f.id===l.f));if(!c.lines.length&&p.filaments[0])c.lines=[{f:p.filaments[0].id,g:0}]}

/* ---------- modal ---------- */
const ov=$('#ov'),mb=$('#mbox');let onOk=null;
const openOv=()=>{ov.classList.add('on')};
const close=()=>{ov.classList.remove('on');onOk=null;mb._T=null;mb._outs=null;mb._sk=null};
ov.addEventListener('click',e=>{if(e.target===ov)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideTip();if(ov.classList.contains('on'))close()}});
function ask(title,msg,fn,okTxt='Borrar'){mb.innerHTML=`<h2>${esc(title)}</h2><p class="mute m0">${esc(msg)}</p><div class="row"><span class="sp"></span><button type="button" data-x>Cancelar</button><button class="pri btn-borrar">${okTxt}</button></div>`;onOk=fn;openOv()}
function field(f,x){
  const w=f.when?` data-when="${esc(f.when)}"${x.type!==f.when?' hidden':''}`:'';
  if(f.t==='sec')return `<div class="fsec"><h3>${esc(f.l)}</h3>${f.d?`<p>${esc(f.d)}</p>`:''}</div>`;
  if(f.t==='out')return `<label class="f"${w}>${f.l}<input readonly tabindex="-1" data-out="${f.k}"></label>`;
  if(f.t==='chk')return `<label class="chk"${w}><input type="checkbox" data-f="${f.k}"${x[f.k]?' checked':''}>${f.l} ${tip(f.tip)}</label>`;
  if(f.t==='sel')return `<label class="f"${w}>${lab(f.l,f.tip)}<select data-f="${f.k}">${f.ph&&!x[f.k]?`<option value="" selected disabled>${esc(f.ph)}</option>`:''}${f.o.map(v=>{const[a,b]=Array.isArray(v)?v:[v,v];return `<option value="${esc(a)}"${x[f.k]===a?' selected':''}>${esc(b)}</option>`}).join('')}</select></label>`;
  return `<label class="f"${w}>${lab(f.l,f.tip)}<input data-f="${f.k}" ${f.t==='num'?'inputmode="decimal"':f.t==='color'?'type="color"':''} value="${esc(x[f.k])}"${f.k==='name'?' required':''}></label>`;
}
function openEdit(sk,id,pre){
  const s=SCH[sk],p=P(),x=id?p[s.arr].find(y=>y.id===id):Object.assign(s.blank(),pre||{});
  mb.innerHTML=`<h2>${id?'Editar':'Nuevo'} ${s.t}</h2><div class="g">${s.f.map(f=>field(f,x)).join('')}</div><div class="row"><span class="sp"></span><button type="button" data-x>Cancelar</button><button class="pri">Guardar</button></div>`;
  mb.querySelectorAll('.g > label').forEach(l=>{if(['name'].includes(l.querySelector('[data-f]')?.dataset.f))l.classList.add('span-all')});
  onOk=()=>{
    const esq=esquemaDe(sk,mb),vals={},campos=[];
    for(const f of s.f){if(f.t==='out'||f.t==='sec')continue;const el=mb.querySelector(`[data-f="${f.k}"]`);if(!el||el.closest('[hidden]'))continue;vals[f.k]=f.t==='chk'?el.checked:el.value;if(esq[f.k])campos.push(f.k)}
    const {datos,errores}=V.validarObjeto(esq,vals,campos);
    if(sk==='equse'&&datos.type==='Unidora de filamento'&&num(datos.tubePrice)>0&&!(num(datos.tubeQty)>0))errores.tubeQty='Indica cuántos tubos trae el paquete.';
    if(sk==='consumables'&&num(datos.per)>num(datos.qty))errores.per='No puede ser mayor que la cantidad que trae.';
    for(const k of campos){const el=mb.querySelector(`[data-f="${k}"]`);marcar(el,errores[k]||'')}
    const malos=Object.keys(errores);
    if(malos.length){mb.querySelector(`[data-f="${malos[0]}"]`)?.focus();toast('Revisa los campos marcados en rojo.');return false}
    const o=id?x:{id:uid(),...x};Object.assign(o,datos);
    if(s.arr==='equipment')Object.assign(o,normEq(o));
    if(!id){p[s.arr].push(o);if(sk==='printers'&&!p.calc.printer)p.calc.printer=o.id}
    fixCalc();save();renderAll();toast('Guardado')};
  mb._outs=s.f.filter(f=>f.t==='out');mb._sk=sk;updOuts();
  openOv();mb.querySelector('input:not([type=checkbox])')?.focus();
}
function updOuts(){const v={};mb.querySelectorAll('[data-f]').forEach(el=>v[el.dataset.f]=el.value);for(const f of mb._outs||[]){const o=mb.querySelector(`[data-out="${f.k}"]`);if(o)o.value=f.fn(v)}}
mb.addEventListener('input',()=>{if(mb._outs)updOuts()});
mb.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.f==='type')mb.querySelectorAll('[data-when]').forEach(l=>l.hidden=l.dataset.when!==t.value);
  if(t.dataset.f==='model'){const n=mb.querySelector('[data-f=name]');if(n&&(!n.value||/^Creality /.test(n.value))&&t.value!=='Otra')n.value='Creality '+t.value}});
mb.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-x'))close();
  else if(b.id==='tkTxt')copy(ticketTxt(mb._T));
  else if(b.id==='tkPdf'){const T=mb._T;b.disabled=true;try{download(`Cotización ${safeName(T.name)}.pdf`,await ticketPdf(T))}catch(err){toast('No se pudo crear el PDF: falta js/lib/jspdf.umd.min.js')}b.disabled=false}
  else if(b.id==='tkPng'){const T=mb._T,blob=await ticketPng(T);if(blob)download(`Cotización ${safeName(T.name)}.png`,blob)}});
mb.addEventListener('submit',e=>{e.preventDefault();const f=onOk;if(f&&f()===false)return;close()});
/* Esquema de validación de cada formulario */
function esquemaDe(sk,form){return {printers:ESQ.impresora,filaments:ESQ.filamento,equse:ESQ.equipoUso,eqam:ESQ.equipoAm,consumables:ESQ.insumo}[sk]||{}}
/* Mientras escribes en un formulario, marca el error en cuanto el dato no es válido */
mb.addEventListener('input',e=>{const t=e.target;if(!mb._sk)return;const esq=esquemaDe(mb._sk);
  if(t.dataset.f&&esq[t.dataset.f]&&t.type!=='checkbox'){const r=V.validar(esq[t.dataset.f],t.value);marcar(t,r.ok||(t.value===''&&esq[t.dataset.f].req)?'':r.msg)}
  else if(t.dataset.mq||t.id==='rq'||t.id==='rp'){const r=V.validar(t.dataset.mq?REG_USO:t.id==='rq'?REG_CANT:REG_DINERO,t.value);marcar(t,r.ok?'':r.msg)}});
const REG_CANT=V.reglas.decimal(0.001,1e7,3,{req:true}),REG_USO=V.reglas.decimal(0,1e7,3),REG_DINERO=V.reglas.decimal(0,1e7,2);
function openMaint(id){
  const p=P(),pr=p.printers.find(x=>x.id===id),its=p.consumables.filter(i=>i.use!=='print');
  mb.innerHTML=`<h2>Mantenimiento de ${esc(pr.name)}</h2><p class="mute m0">Lleva ${fmtN(num(pr.hoursSince))} h desde el último. Marca los insumos que usaste y cuánto; se descuentan de tu inventario y el contador vuelve a cero.</p>
    ${its.map(i=>`<div class="g align-end"><label class="chk"><input type="checkbox" data-mi="${esc(i.id)}" checked>${esc(i.name)}</label><label class="f">Usaste (${esc(i.unit)}) · quedan ${fmtN(num(i.stock))}<input data-mq="${esc(i.id)}" inputmode="decimal" value="${esc(i.per)}"></label></div>`).join('')||'<p class="mute">No tienes insumos de mantenimiento registrados.</p>'}
    <div class="row"><span class="sp"></span><button type="button" data-x>Cancelar</button><button class="pri">Registrar</button></div>`;
  onOk=()=>{let mal=null;const usar=[];
    for(const i of its){if(!mb.querySelector(`[data-mi="${i.id}"]`)?.checked)continue;const el=mb.querySelector(`[data-mq="${i.id}"]`),r=V.validar(REG_USO,el.value);marcar(el,r.ok?'':r.msg);if(!r.ok){mal=mal||el;continue}usar.push([i,num(r.valor)])}
    if(mal){mal.focus();return false}
    for(const [i,q] of usar)i.stock=Math.max(0,num(i.stock)-q);
    (pr.log=pr.log||[]).push({date:today(),hours:num(pr.hoursSince)});pr.hoursSince=0;save();renderAll();toast('Mantenimiento registrado')};
  mb._sk='maint';openOv();
}
function openRestock(id){
  const i=P().consumables.find(x=>x.id===id);
  mb.innerHTML=`<h2>Reabastecer ${esc(i.name)}</h2><div class="g"><label class="f">${lab(`Cantidad que compraste (${esc(i.unit)})`,'i_qty')}<input id="rq" inputmode="decimal" value="${esc(i.qty)}"></label><label class="f">${lab('Lo que pagaste ($)','i_price')}<input id="rp" inputmode="decimal" value="${esc(i.price)}"></label></div>
    <div class="row"><span class="sp"></span><button type="button" data-x>Cancelar</button><button class="pri">Agregar al inventario</button></div>`;
  onOk=()=>{const eq=$('#rq'),ep=$('#rp'),rq=V.validar(REG_CANT,eq.value),rp=V.validar(REG_DINERO,ep.value);marcar(eq,rq.ok?'':rq.msg);marcar(ep,rp.ok?'':rp.msg);if(!rq.ok||!rp.ok)return false;
    i.stock=num(i.stock)+rq.valor;i.qty=rq.valor;if(rp.valor!=='')i.price=rp.valor;save();renderAll();toast('Inventario actualizado')};mb._sk='restock';openOv();
}

/* ---------- historial ---------- */
function applyPrint(p,h,sign){
  const pr=p.printers.find(x=>x.id===h.printerId)||p.printers.find(x=>x.name===h.printer);
  if(pr){pr.hoursTotal=Math.max(0,num(pr.hoursTotal)+sign*num(h.hours));pr.hoursSince=Math.max(0,num(pr.hoursSince)+sign*num(h.hours))}
  for(const i of p.consumables)if(i.use==='print')i.stock=Math.max(0,num(i.stock)-sign*num(i.per));
}
function renderHist(){
  const p=P();
  $('#hist').innerHTML=p.history.map(h=>`<div class="pn card"><div class="row"><h3 class="sp">${esc(h.name)}${h.qty>1?` ×${h.qty}`:''}</h3><span class="badge ${h.status==='impresa'?'ok':''}">${h.status==='impresa'?'Impresa':'Cotizada'}</span></div>
    <div class="st">${h.client?`<span>Cliente <b>${esc(h.client)}</b></span>`:''}<span>Fecha <b class="nw">${esc(h.date)}</b></span><span>Impresora <b>${esc(h.printer)}</b></span><span>Tiempo <b class="nw">${fmtT(num(h.hours))}</b></span><span>Costo <b class="nw">${fmt(num(h.total))}</b></span><span>Precio <b class="nw">${fmt(h.ticket?h.ticket.total:num(h.price)*num(h.qty||1))}</b></span></div>
    <div class="files">${(h.files||[]).map((f,i)=>`<span class="file">${esc(f.name)} <span class="mute">${f.size<1048576?fmtN(f.size/1024,0)+' KB':fmtN(f.size/1048576,1)+' MB'}</span><button type="button" data-fdel="${i}" data-h="${esc(h.id)}" aria-label="Quitar archivo">✕</button></span>`).join('')}</div>
    <div class="row">${h.ticket?`<button type="button" class="pri" data-htk="${esc(h.id)}">Ticket</button>`:''}<button type="button" data-hprint="${esc(h.id)}">${h.status==='impresa'?'Deshacer impresa':'Marcar impresa'}</button><button type="button" data-load="${esc(h.id)}">Cargar</button></div>
    <div class="row"><label class="btn" for="fi-${esc(h.id)}">Adjuntar .gcode / .3mf</label><input type="file" id="fi-${esc(h.id)}" data-hfile="${esc(h.id)}" accept=".gcode,.3mf,.bgcode,.gco,.stl" multiple hidden>${(h.files||[]).length?`<button type="button" data-hzip="${esc(h.id)}">Descargar archivos</button>`:''}<span class="sp"></span><button type="button" class="ghost danger" data-hdel="${esc(h.id)}">Borrar</button></div></div>`).join('')
  ||`<div class="empty">Todavía no guardas cotizaciones. En Calcular, usa “Guardar cotización”.</div>`;
}
const hv=$('#hist');
hv.addEventListener('change',async e=>{const t=e.target;if(!t.dataset.hfile||!t.files.length)return;const p=P(),h=p.history.find(x=>x.id===t.dataset.hfile);
  const files=[...t.files];t.value='';const rechazados=[];let ok=0;
  for(const f of files){const r=V.validarArchivo(f.name,f.size);if(!r.ok){rechazados.push(r.msg);continue}
    if((h.files||[]).length>=V.LIMITES.archivosPorCotizacion){rechazados.push(`Máximo ${V.LIMITES.archivosPorCotizacion} archivos por cotización.`);break}
    try{(h.files=h.files||[]).push(await storeFile(h,f.name,f));ok++}catch(err){rechazados.push('No se pudo guardar '+f.name)}}
  save();renderHist();toast(rechazados.length?rechazados[0]+(rechazados.length>1?` (y ${rechazados.length-1} más)`:''):ok+' archivo(s) guardado(s)')});hv.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const p=P();
  const h=p.history.find(x=>x.id===(b.dataset.htk||b.dataset.hprint||b.dataset.load||b.dataset.hzip||b.dataset.hdel||b.dataset.h));if(!h)return;
  if(b.dataset.htk)showTicket(tData(p,h));
  else if(b.dataset.hprint){const on=h.status!=='impresa';applyPrint(p,h,on?1:-1);h.status=on?'impresa':'cotizada';save();renderAll();toast(on?'Horas e insumos actualizados':'Se revirtió')}
  else if(b.dataset.load){p.calc=JSON.parse(JSON.stringify(h.calc));p.calc.used=p.calc.used||[];fixCalc();save();location.hash='calcular';renderAll();toast('Cotización cargada')}
  else if(b.dataset.fdel!=null){const f=h.files.splice(+b.dataset.fdel,1)[0];dropFile(f);save();renderHist()}
  else if(b.dataset.hzip){toast('Preparando archivos…');try{const fs=[];for(const f of h.files){try{const blob=await getFile(f);let n=f.name,i=1;const dot=n.lastIndexOf('.');while(fs.some(x=>x.name===n))n=dot>0?`${f.name.slice(0,dot)} (${++i})${f.name.slice(dot)}`:`${f.name} (${++i})`;if(blob)fs.push({name:n,blob})}catch(err){}}
    if(!fs.length){toast('No se encontraron los archivos');return}download(`${safeName(h.name)}.zip`,await zip(fs))}catch(err){toast('No se pudieron leer los archivos')}}
  else if(b.dataset.hdel)ask(`¿Borrar “${h.name}”?`,'Se borra la cotización y sus archivos guardados.',()=>{for(const f of h.files||[])dropFile(f);if(ST)ST.remove('archivos/'+fsName(h.id)).catch(()=>{});p.history=p.history.filter(x=>x.id!==h.id);save();renderHist()});
});

/* ---------- perfil ---------- */
function renderProfile(){
  const p=P(),pf=(id,l,k,v,im='decimal')=>`<label class="f">${lab(l,k)}<input id="${id}" inputmode="${im}" value="${esc(v)}"></label>`;
  renderProfs();
  $('#pedit').innerHTML=`<div class="pn"><h2>Personalizar</h2>
    <div class="row">${avatar(p,'lg')}<div class="row"><label class="btn" for="avIn">Cambiar imagen</label><input id="avIn" type="file" accept="image/*" hidden>${p.avatar?'<button type="button" class="ghost" id="avDel">Quitar imagen</button>':''}</div></div>
    <div class="g2"><label class="f full">Nombre<input id="pName" value="${esc(p.name)}"></label>
    <label class="f">Color<input id="pColor" type="color" value="${esc(p.color)}"></label><label class="f">Moneda<select id="pCur">${V.LISTAS.MONEDAS.map(c=>`<option${c===p.currency?' selected':''}>${c}</option>`).join('')}</select></label></div>
    ${S.profiles.length>1?'<div class="row"><button type="button" class="ghost danger" id="pDel">Borrar este perfil</button></div>':''}</div>
    <div class="pn"><h2>Valores para tus cálculos</h2><p class="mute small m0">Se usan en todas tus cotizaciones; solo se cambian aquí.</p>
    <div class="g2">${pf('pKwh','Luz ($/kWh)','kwh',p.kwh)}${pf('pRate','Tu hora de trabajo ($)','rate',p.laborRate)}${pf('pFail','Tasa de falla (%)','fail',p.fail)}${pf('pMargin','Ganancia (%)','margin',p.margin)}</div>
    <h3>Ticket</h3><div class="g2">${pf('pContact','Contacto','contact',p.contact,'text')}${pf('pNote','Nota al pie','note',p.note,'text')}</div>
    <label class="chk"><input type="checkbox" id="pFirma"${p.firma!==false?' checked':''}>Mostrar “Cotizado con CuentaAlCien” al pie del ticket ${tip('firma')}</label></div>
    <div class="pn"><h2>Carpeta de datos</h2>
    ${ST?`<p class="small m0">Tus datos y archivos se guardan en <b>${esc(ST.label)}</b>: <code>datos.json</code> y la carpeta <code>archivos</code>.${ST.kind==='server'?' Cualquier navegador que abras con el servidor ve lo mismo.':' Chrome y Edge que usen esta carpeta ven lo mismo.'}</p>${ST.kind==='folder'?'<div class="row"><button type="button" id="chDir">Cambiar carpeta</button></div>':''}`
    :`<p class="small m0">Ahora tus datos están solo en este navegador. Para guardarlos en la carpeta <code>datos</code> del proyecto, inicia la calculadora con <b>iniciar.vbs</b> (Windows) o <b>iniciar.sh</b> (Mac y Linux).</p>${CAN_DIR?'<div class="row"><button type="button" id="chDir">O elige la carpeta aquí</button></div>':''}`}</div>
    <div class="pn"><h2>Exportar e importar</h2><p class="mute small m0">Para tener un respaldo aparte o pasar tus datos a otra computadora. El .zip incluye tus .gcode y .3mf; importar reemplaza los datos actuales.</p>
    <div class="row"><button type="button" class="pri" id="exJson">Exportar datos (.json)</button><button type="button" id="exZip">Exportar con archivos (.zip)</button><label class="btn" for="imFile">Importar respaldo</label><input type="file" id="imFile" accept=".json,.zip,application/json,application/zip" hidden></div></div>
    ${HAY_VIEJOS?`<div class="pn full"><h2>Restos de versiones anteriores</h2><p class="small m0">Este navegador todavía guarda datos de prueba de versiones anteriores de la calculadora. Esta versión no los usa; puedes borrarlos.</p><div class="row"><button type="button" class="danger" id="limpiarViejos">Borrar datos de versiones anteriores</button></div></div>`:''}`;
}
const pv=$('#v-perfil'),PF={pKwh:'kwh',pRate:'laborRate',pFail:'fail',pMargin:'margin',pContact:'contact',pNote:'note'};
pv.addEventListener('input',e=>{const p=P(),t=e.target;
  if(t.id==='pName'){if(!revisar(t,ESQ.perfil.name,'perfil:name',v=>{p.name=v}))return;renderWho()}
  else if(t.id==='pColor'){if(!revisar(t,ESQ.perfil.color,'perfil:color',v=>{p.color=v}))return;applyAcc();renderWho();for(const a of document.querySelectorAll('#pedit .av, #profs .on .av'))a.style.setProperty('--c',p.color)}
  else if(PF[t.id]){if(!revisar(t,ESQ.perfil[PF[t.id]],'perfil:'+PF[t.id],v=>{p[PF[t.id]]=v}))return}
  else return;save()});
pv.addEventListener('change',e=>{const p=P(),t=e.target;
  if(t.id==='pFirma'){p.firma=t.checked;save();return}
  if(t.id==='pCur'){if(V.LISTAS.MONEDAS.includes(t.value)){p.currency=t.value;save()}renderAll()}
  else if(t.id==='pName'||t.id==='pColor'||PF[t.id]){if(t.getAttribute('aria-invalid')!=='true')renderSinPerfil()}
  else if(t.id==='avIn'&&t.files[0]){const fi=t.files[0];t.value='';if(!/^image\/(png|jpeg|webp|gif)$/.test(fi.type)){toast('La imagen debe ser PNG, JPG, WEBP o GIF.');return}if(fi.size>10*1024*1024){toast('La imagen pesa más de 10 MB.');return}const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onerror=()=>toast('No se pudo leer esa imagen.');im.onload=()=>{const cv=document.createElement('canvas'),z=160;cv.width=cv.height=z;const s=Math.min(im.width,im.height);cv.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);p.avatar=cv.toDataURL('image/jpeg',.85);save();renderAll()};im.src=fr.result};fr.readAsDataURL(fi)}});
pv.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=P();
  if(b.dataset.prof){S.active=b.dataset.prof;save();renderAll()}
  else if(b.id==='newProf'){const n=seed('Perfil '+(S.profiles.length+1));S.profiles.push(n);S.active=n.id;save();renderAll();toast('Perfil creado')}
  else if(b.id==='avDel'){p.avatar='';save();renderAll()}
  else if(b.id==='pDel')ask(`¿Borrar el perfil “${p.name}”?`,'Se pierden sus impresoras, filamentos, equipo, insumos e historial.',()=>{S.profiles=S.profiles.filter(x=>x.id!==p.id);S.active=S.profiles[0].id;save();renderAll()});
  else if(b.id==='exJson')download(`Respaldo CuentaAlCien ${stamp()}.json`,JSON.stringify(S,null,1));
  else if(b.id==='exZip')exportZip();
  else if(b.id==='chDir')pickFolder();
  else if(b.id==='limpiarViejos')ask('¿Borrar los datos de versiones anteriores?','Solo borra lo que guardaron en este navegador los prototipos anteriores. Tus datos actuales no se tocan.',()=>{for(const k of VIEJAS_CLAVES)try{localStorage.removeItem(k)}catch(e){}for(const n of VIEJAS_BD)try{indexedDB.deleteDatabase(n)}catch(e){}HAY_VIEJOS=false;renderProfile();toast('Datos anteriores borrados')});});
const stamp=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const zName=f=>f.path||`archivos/${f.key}/${f.name}`;
async function exportZip(){toast('Preparando respaldo…');const fs=[{name:'datos.json',blob:new Blob([JSON.stringify(S,null,1)])}];let miss=0;
  for(const p of S.profiles)for(const h of p.history||[])for(const f of h.files||[]){try{const b=await getFile(f);if(b)fs.push({name:zName(f),blob:b});else miss++}catch(e){miss++}}
  download(`Respaldo CuentaAlCien ${stamp()}.zip`,await zip(fs));if(miss)toast(miss+' archivo(s) no estaban en este navegador')}
async function unzip(buf){const v=new DataView(buf),u=new Uint8Array(buf),dec=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;
  const n=v.getUint16(e+10,true);let o=v.getUint32(e+16,true);const out={};
  for(let i=0;i<n;i++){const m=v.getUint16(o+10,true),cs=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),xl=v.getUint16(o+30,true),cl=v.getUint16(o+32,true),lo=v.getUint32(o+42,true),name=dec.decode(u.subarray(o+46,o+46+nl));
    const ds=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=u.slice(ds,ds+cs);
    out[name]=m===0?new Blob([raw]):m===8?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():null;o+=46+nl+xl+cl}
  return out}
pv.addEventListener('change',async e=>{const t=e.target;if(t.id!=='imFile'||!t.files[0])return;const file=t.files[0];t.value='';
  if(!/\.(json|zip)$/i.test(file.name)){toast('El respaldo debe ser un archivo .json o .zip de CuentaAlCien.');return}
  if(file.size>V.LIMITES.respaldo){toast('El respaldo pesa más de 1 GB.');return}
  try{let data,files={};
    if(/\.zip$/i.test(file.name)){files=await unzip(await file.arrayBuffer());if(!files['datos.json'])throw 0;data=JSON.parse(await files['datos.json'].text())}
    else data=JSON.parse(await file.text());
    const d=migrate(data);if(!d)throw 0;
    ask('¿Importar este respaldo?',`Trae ${d.profiles.length} perfil(es). Reemplaza todos los datos de este navegador.`,async()=>{
      let n=0;for(const p of d.profiles)for(const h of p.history||[])for(const f of h.files||[]){const b=files[zName(f)];if(b&&V.validarArchivo(f.name,b.size).ok){try{const nf=await storeFile(h,f.name,b);delete f.key;delete f.path;Object.assign(f,nf);n++}catch(err){}}}
      S=d;S.fromStore=!!ST;if(!S.profiles.some(x=>x.id===S.active))S.active=S.profiles[0].id;save();applyTheme();renderAll();toast('Respaldo importado'+(n?` con ${n} archivo(s)`:''))},'Importar')}
  catch(err){toast('Ese archivo no es un respaldo válido')}});

/* ---------- ayudas (?) ---------- */
const tb=$('#tipbox');let tipEl=null,tipFijo=false;
function showTip(el){tipEl=el;tb.textContent=el.dataset.tip;tb.classList.add('on');const r=el.getBoundingClientRect(),w=tb.offsetWidth,hh=tb.offsetHeight;
  let x=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12),y=r.top-hh-8;if(y<8)y=r.bottom+8;y=Math.max(8,Math.min(y,innerHeight-hh-8));tb.style.left=x+'px';tb.style.top=y+'px'}
function hideTip(){tb.classList.remove('on');tipEl=null;tipFijo=false}
document.addEventListener('mouseover',e=>{const t=e.target.closest?.('.tip');if(t&&!tipFijo)showTip(t)});
document.addEventListener('mouseout',e=>{if(e.target.closest?.('.tip')&&!tipFijo)hideTip()});
document.addEventListener('focusin',e=>{if(e.target.classList?.contains('tip'))showTip(e.target)});
document.addEventListener('focusout',e=>{if(e.target.classList?.contains('tip')&&!tipFijo)hideTip()});
document.addEventListener('click',e=>{const t=e.target.closest?.('.tip');if(t){e.preventDefault();e.stopPropagation();showTip(t);tipFijo=true}else if(tipEl&&!e.target.closest?.('#tipbox'))hideTip()},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('tip')){e.preventDefault();showTip(e.target)}});
window.addEventListener('scroll',e=>{if(e.target!==tb&&tipEl)hideTip()},{passive:true,capture:true});

/* ---------- general ---------- */
const root=document.documentElement;
function applyAcc(){root.style.setProperty('--acc',P().color||'#ff5a36')}
function renderWho(){const p=P();$('#who').innerHTML=avatar(p)+`<span>${esc(p.name||'Mi perfil')}</span>`}
const sun='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const moon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const mq=matchMedia('(prefers-color-scheme: dark)');
const wantDark=()=>S.theme?S.theme==='dark':root.dataset.theme?root.dataset.theme==='dark':mq.matches;
function applyTheme(){const d=wantDark();root.classList.toggle('dk',d);$('#themeBtn').innerHTML=(d?sun:moon)+`<span>${d?'Modo claro':'Modo oscuro'}</span>`}
$('#themeBtn').addEventListener('click',()=>{S.theme=wantDark()?'light':'dark';try{localStorage.setItem(KEY_TEMA,S.theme)}catch(e){}save();applyTheme()});
const themeObs=new MutationObserver(applyTheme);themeObs.observe(root,{attributes:true,attributeFilter:['data-theme']});
try{mq.addEventListener('change',applyTheme)}catch(e){}
const VIEWS=['calcular','impresoras','filamentos','equipo','insumos','historial','perfil'];
function route(){const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'calcular';
  for(const n of VIEWS)$('#v-'+n).classList.toggle('on',n===v);
  for(const a of $$('#tabs a'))a.classList.toggle('on',a.getAttribute('href')==='#'+v);
  $('#mbar').classList.toggle('on',v==='calcular');hideTip()}
function renderProfs(){const p=P();$('#profs').innerHTML=S.profiles.map(x=>`<button type="button" class="prof${x.id===p.id?' on':''}" data-prof="${esc(x.id)}">${avatar(x)}${esc(x.name||'Mi perfil')}</button>`).join('');}
function renderSinPerfil(){applyAcc();renderWho();fixCalc();renderForm();renderRes();renderLists();renderHist();renderAlerts();renderProfs()}
function renderAll(){applyAcc();renderWho();fixCalc();renderForm();renderRes();renderLists();renderHist();renderProfile();renderAlerts()}
window.addEventListener('hashchange',route);
applyTheme();renderAll();route();boot();
}
