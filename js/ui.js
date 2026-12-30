/* ---------- Avisos, barra superior y modo desarrollador (?dev=1) ---------- */
import {DATA,FAMS,BY,BASICS,gen} from './data.js';
import {st,nodes,order,openFams,logros,addNode,guardar,leerGuardado,reconstruir} from './state.js';
import {renderPalette,updateProgress} from './palette.js';
import {openLore,closeLore,enfocarFicha} from './lore.js';
import {wheel,closeWheel} from './wheel.js';
import {resetCam} from './camera.js';
import {abrirOpinion,yaOpino} from './opinion.js';
import {quitarGesto} from './gesto.js';
import {TAU,esc,$} from './utils.js';

export const hint=$('hint');
const toastEl=$('toast');

/* ---------- La ayuda de arriba (v1.15) ----------
   A quien ya tenía partida de antes de la v1.14 se le enseña una vez, como novedad, al abrir el
   juego, que arrastrar ahora mueve. En partida nueva, desde la v1.17, lo explica el gesto guiado
   (gesto.js), que sustituye a la ayuda de inicio. */
const AYUDA={
 novedad:'<b>Novedad</b>: arrastrar una bola la mueve. Para mezclar, <b>mantenla pulsada medio segundo</b> y suéltala encima de otra.'};
const VISTA='chromalchemy-novedad-mover';
export function ayuda(k){hint.innerHTML=AYUDA[k];hint.dataset.k=k;hint.hidden=false;}
const novedadVista=()=>{try{const v=localStorage.getItem(VISTA);localStorage.setItem(VISTA,'1');return!!v;}catch{return true;}};

/* ---------- Avisos ---------- */
let toastT;
// Un mensaje de texto suelto va en un solo <span>: si no, cada trozo («Ya tienes», la negrita, el punto) sería una columna del flex (CB-02).
export function toast(html,id,label){const body=html.startsWith('<span')?html:`<span>${html}</span>`;
 toastEl.innerHTML=`<span style="display:flex;gap:10px;align-items:center;min-width:0">${body}</span>`+(id?`<button type="button">${esc(label)}</button>`:'');
 toastEl.hidden=false;toastEl.classList.remove('show');void toastEl.offsetWidth;toastEl.classList.add('show');clearTimeout(toastT);
 toastT=setTimeout(()=>{toastEl.hidden=true;},id?5200:2800);
 if(id)toastEl.querySelector('button').onclick=e=>{openLore(id);toastEl.hidden=true;if(!e.detail)enfocarFicha(()=>document.querySelector(`.pi[data-id="${id}"]`));};}
addEventListener('guardado-fallo',()=>toast('Este navegador no deja guardar la partida: se perderá al cerrar.'));

/* ---------- Logros ----------
   La mitad y el total de cada familia (v1.1); el 25, 50 y 75 % de la gama y todas las
   leyendas (v1.9). Arriba de la constelación, para no pisar el aviso de «Nuevo color», que va
   abajo. Si llegan dos a la vez, el segundo espera a que se vaya el primero.
   El del 25 % invita además a opinar (T-15, v1.11): lleva «Opinar» y una ×, y dura 10 s en vez
   de 4,5 para dar tiempo a leerlo. A quien ya ha opinado le sale como los demás. */
const logroEl=$('logro');
const GAMA='conic-gradient(#D7263D,#F5C518,#2E9E4A,#2262D6,#9B4FB0,#D7263D)';
const cola=[];let logroT=null;
function siguienteLogro(){const l=cola.shift();if(!l){logroT=null;logroEl.hidden=true;return;}
 logroEl.style.setProperty('--fam',l.color);
 logroEl.innerHTML=`<span class="logro-dot"${l.dot?` style="background:${l.dot}"`:''}></span><span><small>Logro · ${l.eb}</small><em>${l.titulo}</em><small>${l.sub}</small></span>`
  +(l.opinar?'<button type="button" class="logro-op" data-l="op">Opinar</button><button type="button" class="logro-x" data-l="x" aria-label="Cerrar">×</button>':'');
 logroEl.hidden=false;logroEl.classList.remove('show');void logroEl.offsetWidth;logroEl.classList.add('show');
 logroT=setTimeout(siguienteLogro,l.dur||4500);}
function mostrarLogro(l){cola.push(l);if(!logroT)siguienteLogro();}
function quitarLogros(){cola.length=0;clearTimeout(logroT);logroT=null;logroEl.hidden=true;}
export function logro(fid,completa){const [,fname,fc]=FAMS.find(f=>f[0]===fid);const all=DATA.filter(d=>d.fam===fid),got=all.filter(d=>nodes.has(d.id)).length;
 const nombre=fname.toLowerCase();
 mostrarLogro({color:fc,eb:completa?'familia completa':'la mitad',titulo:completa?`Todos los ${nombre}`:`Ya tienes la mitad de los ${nombre}`,sub:`${got} de ${all.length} colores`});}
export function logroGama(pct){const sub=`${order.length} de ${DATA.length} colores`;
 if(pct===25&&!yaOpino()){mostrarLogro({color:'#C9BEFF',dot:GAMA,eb:'25 % de la gama',titulo:'¿Te está gustando?',sub,opinar:true,dur:10000});return;}
 mostrarLogro({color:'#C9BEFF',dot:GAMA,eb:`${pct} % de la gama`,titulo:pct===25?'Un cuarto de la gama':pct===50?'Media gama descubierta':'Tres cuartos de la gama',sub});}
export function logroLeyendas(n){mostrarLogro({color:'#C79BFF',eb:'leyendas',titulo:'Todos los colores con leyenda',sub:`Las ${n} historias que no se pueden probar`});}
// Tocar un logro lo quita; en el del 25 %, «Opinar» además abre la hoja.
logroEl.onclick=e=>{const op=e.target.closest('[data-l="op"]');clearTimeout(logroT);siguienteLogro();if(op)abrirOpinion();};

/* ---------- Partida nueva: los cinco básicos en pentágono ----------
   La explicación la da el gesto guiado, que arranca portada.js al empezar. */
export function reset(){quitarGesto();resetCam();st.revelado=false;st.mueve=null;st.tecla=null;st.pista=null;st.pistasUsadas=0;st.pistasGastadas=0;st.fallos=0;nodes.clear();order.length=0;logros.clear();st.effects=[];st.selected=null;st.hover=null;closeLore();toastEl.hidden=true;quitarLogros();openFams.clear();
 BASICS.forEach((id,i)=>{const a=-Math.PI/2+i*TAU/5;addNode(id,st.W/2+Math.cos(a)*120*st.S,st.H/2+Math.sin(a)*120*st.S,i*.09);openFams.add(BY[id].fam);});
 renderPalette();updateProgress();hint.hidden=true;novedadVista();guardar();dispatchEvent(new Event('pistas'));}
// «Reiniciar» pregunta con la hoja de «¿Empezar de cero?» (portada.js, v1.17).

/* ---------- Seguir la partida guardada ----------
   Los básicos en su pentágono y cada color junto a sus padres, en el orden en que se
   descubrieron; la simulación los asienta. Si cambió una receta entre versiones, ningún color
   descubierto se pierde (reconstruir, en posibles.js). Devuelve false si no hay nada que cargar. */
function posPadre(id){const d=BY[id],a=d.p&&nodes.get(d.p[0]),b=d.p&&nodes.get(d.p[1]),ang=Math.random()*TAU,r=30*st.S;
 const x=a&&b?(a.x+b.x)/2:a?a.x:b?b.x:st.W/2,y=a&&b?(a.y+b.y)/2:a?a.y:b?b.y:st.H/2;
 return[x+Math.cos(ang)*r,y+Math.sin(ang)*r];}
export function restaurar(){const r=reconstruir(leerGuardado());if(!r)return false;
 st.revelado=false;nodes.clear();order.length=0;logros.clear();openFams.clear();
 // Las bolas movidas a mano (v1.14) nacen ya donde se dejaron, y sus hijas junto a ellas (lo raro se ignora).
 const poner=(id,x,y,delay)=>{const f=r.fijas[id];
  const nodo=addNode(id,f?f[0]*st.W:x,f?f[1]*st.H:y,delay);if(f)nodo.fija=f;return nodo;};
 BASICS.forEach((id,i)=>{const a=-Math.PI/2+i*TAU/5;poner(id,st.W/2+Math.cos(a)*120*st.S,st.H/2+Math.sin(a)*120*st.S,i*.09);openFams.add(BY[id].fam);});
 let i=0;
 for(const id of r.order){if(nodes.has(id))continue;
  const[x,y]=posPadre(id);poner(id,x,y,.45+i*.01);i++;}
 r.logros.forEach(k=>logros.add(k));
 // Partidas de antes de la v1.9: lo de la gama y las leyendas que ya estuviera conseguido se
 // da por visto, para que no salten todos de golpe en el siguiente color.
 for(const pct of [25,50,75])if(order.length>=Math.ceil(DATA.length*pct/100))logros.add('gama:'+pct);
 if(DATA.filter(d=>d.cert==='ley'||(d.nota&&d.nota.cert==='ley')).every(d=>nodes.has(d.id)))logros.add('leyendas');
 st.pistasUsadas=r.pistas;st.pistasGastadas=r.gastadas;st.pista=r.pista;
 if(!r.limpio)guardar();
 dispatchEvent(new Event('pistas'));
 renderPalette();updateProgress();
 // Sin nada descubierto es una partida nueva: la portada ofrece «Empezar a mezclar» y el gesto.
 if(order.length===BASICS.length){hint.hidden=true;novedadVista();}else if(!novedadVista())ayuda('novedad');else hint.hidden=true;
 return true;}

// Con dos pestañas abiertas (H-04), lo descubierto en una entra en la otra sin pisarse.
window.addEventListener('storage',e=>{if(e.key!=='chromalchemy'||st.revelado)return;
 const r=reconstruir(leerGuardado());if(!r)return;let nuevo=false;
 for(const id of r.order)if(!nodes.has(id)){const[x,y]=posPadre(id),n=addNode(id,x,y,0);if(r.fijas[id])n.fija=r.fijas[id];openFams.add(BY[id].fam);nuevo=true;}
 if(nuevo){r.logros.forEach(k=>logros.add(k));renderPalette();updateProgress();dispatchEvent(new Event('pistas'));}});

window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!wheel.hidden)closeWheel();else closeLore();}});

/* ---------- Modo desarrollador: «Revelar todo» sólo con ?dev=1 en la URL ----------
   Mismo interruptor que en el resto de juegos de Iñigo (p. ej. el de trail).
   No guarda ni da logros: probar con ?dev=1 no estropea la partida de verdad, que vuelve al recargar.
   Desde la v1.15 tampoco guarda lo que se haga después (mover, reordenar, pistas): st.revelado. */
$('reveal').hidden=new URLSearchParams(location.search).get('dev')!=='1';
$('reveal').onclick=()=>{st.revelado=true;let i=0;const todo=DATA.filter(d=>!nodes.has(d.id)).sort((a,b)=>gen(a.id)-gen(b.id));
 for(const d of todo){const a=nodes.get(d.p[0]),b=nodes.get(d.p[1]);const ang=Math.random()*TAU;
  addNode(d.id,(a.x+b.x)/2+Math.cos(ang)*30*st.S,(a.y+b.y)/2+Math.sin(ang)*30*st.S,i*.05);openFams.add(d.fam);i++;}
 renderPalette();updateProgress();hint.hidden=true;if(st.selected)openLore(st.selected);dispatchEvent(new Event('pistas'));};
