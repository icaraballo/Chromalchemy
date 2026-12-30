/* ---------- El póster: la constelación (T-20, v1.20) ----------
   Una imagen 4:5 de 1080×1350 con la constelación tal como la tiene el jugador, en cualquier
   momento de la partida: arriba «Mi constelación» y el título; en medio las bolas, los hilos y las
   nebulosas (sin nombres, aros ni ayudas); abajo «N / 246 colores» y la dirección del juego. Se
   dibuja y se descarga en el propio navegador: nada sale de él. En los navegadores de dentro de
   las apps (LinkedIn, Facebook, Instagram) no se puede descargar: se abre la imagen para
   guardarla con una pulsación larga, y se dice. En la app de Android abre «Compartir» (v1.21).
   El botón va en la ventana de la gama. Desde la v1.37 hay otro póster, el del muestrario, con los
   mismos título y pie: sale el de la vista de la gama que se esté viendo. */
import {DATA,BY} from './data.js';
import {st,nodes,order} from './state.js';
import {dibujarNebulosas} from './constellation.js';
import {toast} from './ui.js';
import {vistaGama} from './wheel.js';
import {EN_ORDEN,FAM_COLOR} from './muestrario.js';
import {rgba,lighten,lum,TAU,$} from './utils.js';

const PW=1080, PH=1350, MARGEN=70, ARRIBA=250, ABAJO=150;
const enApp=/LinkedInApp|FBAN|FBAV|Instagram/i.test(navigator.userAgent);

function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);}
// Estrellas fijas para el póster (no las de la pantalla, que dependen de su tamaño).
function estrellas(c){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<220;i++){c.fillStyle=`rgba(220,225,255,${.12+.35*r()})`;circ(c,r()*PW,r()*PH,r()*1.6+.3);c.fill();}}

async function lienzo(){
 await Promise.all(['italic 400 96px "Instrument Serif"','400 26px "IBM Plex Mono"'].map(f=>document.fonts.load(f).catch(()=>{})));
 const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const c=cv.getContext('2d');
 c.fillStyle='#06070d';c.fillRect(0,0,PW,PH);estrellas(c);return[cv,c];}

export async function dibujarPoster(){const[cv,c]=await lienzo();
 // La constelación, encajada en el hueco del medio sin deformarla.
 const ns=[...nodes.values()];
 let x0=Math.min(...ns.map(n=>n.x-n.r*3)),x1=Math.max(...ns.map(n=>n.x+n.r*3)),y0=Math.min(...ns.map(n=>n.y-n.r*3)),y1=Math.max(...ns.map(n=>n.y+n.r*3));
 const aw=PW-2*MARGEN,ah=PH-ARRIBA-ABAJO,k=Math.min(aw/(x1-x0),ah/(y1-y0),3.2);
 const ox=MARGEN+(aw-(x1-x0)*k)/2-x0*k,oy=ARRIBA+(ah-(y1-y0)*k)/2-y0*k;
 c.save();c.beginPath();c.rect(0,ARRIBA-20,PW,ah+40);c.clip();c.setTransform(k,0,0,k,ox,oy);
 dibujarNebulosas(c);
 c.globalCompositeOperation='lighter';
 for(const n of ns){const p=BY[n.id].p;if(!p)continue;for(const pid of p){const q=nodes.get(pid);if(!q)continue;
  const g=c.createLinearGradient(q.x,q.y,n.x,n.y);g.addColorStop(0,rgba(BY[pid].hex,.3));g.addColorStop(1,rgba(BY[n.id].hex,.3));
  c.strokeStyle=g;c.lineWidth=1.3/k*1.6;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(n.x,n.y);c.stroke();}}
 for(const n of ns){const hex=BY[n.id].hex,dark=lum(hex)<.16,r=n.r,hc=dark?'#8c8aa8':hex;
  const g=c.createRadialGradient(n.x,n.y,r*.2,n.x,n.y,r*3.4);g.addColorStop(0,rgba(hc,dark?.3:.55));g.addColorStop(.35,rgba(hc,dark?.1:.17));g.addColorStop(1,rgba(hc,0));
  c.fillStyle=g;circ(c,n.x,n.y,r*3.4);c.fill();}
 c.globalCompositeOperation='source-over';
 for(const n of ns){const hex=BY[n.id].hex,dark=lum(hex)<.16,r=n.r;
  const g=c.createRadialGradient(n.x-r*.25,n.y-r*.25,0,n.x,n.y,r);g.addColorStop(0,lighten(hex,dark?.25:.62));g.addColorStop(.55,hex);g.addColorStop(1,hex);
  c.fillStyle=g;circ(c,n.x,n.y,r);c.fill();
  if(dark){c.strokeStyle='rgba(220,218,240,.35)';c.lineWidth=1/k*1.6;circ(c,n.x,n.y,r);c.stroke();}}
 c.restore();rotular(c,'MI CONSTELACIÓN');return cv;}

// El muestrario: 18 por fila, en el orden de muestrario.js, con los huecos de lo que falta.
const COL=18,PASO_X=52.6,PASO_Y=67;
export async function dibujarPosterMuestrario(){const[cv,c]=await lienzo();
 EN_ORDEN.forEach((d,i)=>{const x=MARGEN+i%COL*PASO_X,y=ARRIBA+12+Math.floor(i/COL)*PASO_Y;
  c.beginPath();c.roundRect(x,y,45,58,6);c.lineWidth=1.5;
  if(nodes.has(d.id)){c.fillStyle=d.hex;c.fill();if(lum(d.hex)<.16){c.strokeStyle='rgba(220,218,240,.35)';c.stroke();}}
  else{c.strokeStyle=rgba(FAM_COLOR[d.fam],d.fam==='negros'?.9:.5);c.setLineDash([4,5]);c.stroke();c.setLineDash([]);}});
 rotular(c,'MI MUESTRARIO');return cv;}

function rotular(c,ceja){
 // Arriba: qué es y el título, como en la barra.
 c.textBaseline='alphabetic';c.fillStyle='#8F8BA6';c.font='400 26px "IBM Plex Mono", monospace';
 c.letterSpacing='5px';c.fillText(ceja,MARGEN,110);c.letterSpacing='0px';
 c.font='400 96px "Instrument Serif", Georgia, serif';c.fillStyle='#ECEAF2';c.fillText('Chrom',MARGEN,200);
 const wc=c.measureText('Chrom').width;c.font='italic 400 96px "Instrument Serif", Georgia, serif';
 const wa=c.measureText('alchemy').width,gr=c.createLinearGradient(MARGEN+wc,0,MARGEN+wc+wa,0);
 ['#ff6a7a','#ffc65a','#5fd3a8','#6aa0ff','#c58cff'].forEach((col,i)=>gr.addColorStop(i/4,col));
 c.fillStyle=gr;c.fillText('alchemy',MARGEN+wc,200);
 // Abajo: cuántos colores y la dirección.
 c.font='400 26px "IBM Plex Mono", monospace';c.fillStyle='#ECEAF2';c.fillText(`${order.length} / ${DATA.length} colores`,MARGEN,PH-70);
 c.fillStyle='#8F8BA6';c.textAlign='right';c.fillText('icaraballo.github.io/Chromalchemy',PW-MARGEN,PH-70);}

const vista=$('poster');
// En la app de Android (v1.21) no hay descargas: el póster se guarda en la caché de la app y se abre
// el menú «Compartir» de Android (guardar en Fotos, WhatsApp…). Plugins Filesystem y Share de Capacitor.
const cap=window.Capacitor,nativa=cap&&cap.isNativePlatform&&cap.isNativePlatform();
async function compartir(cv,que){const {Filesystem,Share}=cap.Plugins;
 const data=cv.toDataURL('image/png').split(',')[1];
 const {uri}=await Filesystem.writeFile({path:`chromalchemy-${que}.png`,data,directory:'CACHE'});
 await Share.share({title:que==='muestrario'?'Mi muestrario de Chromalchemy':'Mi constelación de Chromalchemy',files:[uri],dialogTitle:'Guardar o compartir el póster'});}

async function descargar(){const que=vistaGama()==='muestrario'?'muestrario':'constelacion';
 const cv=await(que==='muestrario'?dibujarPosterMuestrario():dibujarPoster());
 if(nativa)return compartir(cv,que);
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob){toast('No se ha podido crear la imagen.');return;}
 const url=URL.createObjectURL(blob);
 if(enApp){const img=$('posterImg');if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);img.src=url;img.alt=que==='muestrario'?'Tu muestrario de Chromalchemy':'Tu constelación de Chromalchemy';vista.hidden=false;$('posterCerrar').focus({preventScroll:true});return;}
 const a=document.createElement('a');a.href=url;a.download=`chromalchemy-${que}.png`;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);}
if(nativa)$('posterQue').textContent='Compartir póster';
$('posterBtn').onclick=()=>{descargar().catch(()=>toast('No se ha podido crear la imagen.'));};
$('posterCerrar').onclick=()=>{vista.hidden=true;const img=$('posterImg');if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);img.removeAttribute('src');};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!vista.hidden){e.stopImmediatePropagation();$('posterCerrar').click();}},true);
