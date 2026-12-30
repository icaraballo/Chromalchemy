/* ---------- El muestrario (v1.37) ----------
   Los 246 colores en cuadrícula, seguidos, como la carta de una tienda de pinturas: la otra vista de la
   gama (wheel.js) y el otro póster (poster.js). Por familias, y dentro de cada una por claridad: una va
   de claro a oscuro y la siguiente de oscuro a claro, para que de una a otra no haya saltos; blancos,
   grises y negros cierran bajando de claro a oscuro. Lo que falta es un hueco con el borde del color de
   su familia: se ve cuánto queda y de qué, pero no qué es. */
import {DATA,FAMS} from './data.js';
import {nodes} from './state.js';
import {lum,esc,$} from './utils.js';

export const FAM_COLOR=Object.fromEntries(FAMS.map(([id,,c])=>[id,c]));
const SUBE=new Set(['rosas','amarillos','azules','marrones']); // de oscuro a claro
export const EN_ORDEN=FAMS.flatMap(([f])=>DATA.filter(d=>d.fam===f).sort((a,b)=>(lum(a.hex)-lum(b.hex))*(SUBE.has(f)?1:-1)));

export function renderMuestrario(){let primero=true;
 $('muestrario').innerHTML=EN_ORDEN.map(d=>{if(!nodes.has(d.id))return`<span class="hueco" style="--fam:${FAM_COLOR[d.fam]}" title="Por descubrir"></span>`;
  const t=primero?0:-1;primero=false;
  return`<button type="button" class="m${lum(d.hex)<.16?' oscura':''}" data-id="${d.id}" tabindex="${t}" style="--c:${d.hex}" title="${esc(d.name)}" aria-label="${esc(d.name)}"></button>`;}).join('');}
