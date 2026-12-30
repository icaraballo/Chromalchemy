/* ---------- El foco del teclado en las ventanas (v1.37) ----------
   Con una ventana abierta (o la portada), el tabulador da vueltas dentro de ella y no se escapa a lo
   que queda detrás. Un solo aviso para todas, en el orden en que se tapan (la de encima, primero):
   una ventana nueva se añade a CAPAS y ya está. Las novedades y la pantalla de actualizar son de la
   pieza común (avisos-version.js) y no pasan por aquí. */
import {$} from './utils.js';

const abierta=e=>!e.hidden&&(!e.classList.contains('opinion')||e.classList.contains('abierta'))&&!e.classList.contains('fuera');
const CAPAS=['privacidad','cero','opinion','ajustes','poster','wheel','portada'];
const SE_ENFOCA='button:not([disabled]),a[href],input,textarea,[tabindex]:not([tabindex="-1"])';
const dentro=c=>[...c.querySelectorAll(SE_ENFOCA)].filter(e=>e.getClientRects().length);
window.addEventListener('keydown',e=>{if(e.key!=='Tab'||document.querySelector('.av-bocadillo,.av-bloqueo'))return;
 const c=CAPAS.map($).find(abierta);if(!c)return;
 const es=dentro(c);if(!es.length)return;
 const a=document.activeElement,fin=e.shiftKey?es[0]:es[es.length-1];
 if(a===fin||!c.contains(a)){e.preventDefault();(e.shiftKey?es[es.length-1]:es[0]).focus();}},true);
