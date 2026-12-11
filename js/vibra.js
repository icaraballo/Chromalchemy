/* ---------- Vibración (v1.22.2) ----------
   Vibra al coger una bola (drag.js). En la app, con el plugin Haptics de Capacitor (el vibrador de
   Android): navigator.vibrate en el WebView no vibraba (v1.22.1). En la web, navigator.vibrate,
   sólo en pantallas táctiles (en el iPhone no existe y en el ordenador no hay con qué vibrar).
   Se puede apagar en Ajustes (interruptor «Vibración»); la fila sólo sale donde se puede vibrar.
   Viene encendida y se recuerda aparte de la partida (Reiniciar no la cambia). */
import {$} from './utils.js';

const CLAVE='chromalchemy-vibracion';
const cap=window.Capacitor, Haptics=cap&&cap.isNativePlatform&&cap.isNativePlatform()&&cap.Plugins.Haptics;
export const puede=!!Haptics||(typeof navigator.vibrate==='function'&&matchMedia('(pointer:coarse)').matches);
let activa=true;
try{activa=localStorage.getItem(CLAVE)!=='no';}catch{}

// Tres vibraciones (v1.31). En la app: impacto fuerte (60 ms a tope: 35 ms apenas se notaba en
// algunos móviles) y, para un color nuevo, el patrón «éxito» (dos pulsos). Si el plugin falla,
// se prueba navigator.vibrate del WebView antes de rendirse.
const web=p=>{try{if(typeof navigator.vibrate==='function')navigator.vibrate(p);}catch{}};
function lanzar(nativa,patron){if(!puede||!activa)return;
 try{if(Haptics)nativa().catch(()=>web(patron));else web(patron);}catch{web(patron);}}
const fuerte=()=>Haptics.impact({style:'HEAVY'});
export const vibrarCoger=()=>lanzar(fuerte,60);
export const vibrarNuevo=()=>lanzar(()=>Haptics.notification({type:'SUCCESS'}),[30,60,30]);

const fila=$('ajVibraFila'),btn=$('ajVibra');
function pintar(){btn.setAttribute('aria-checked',String(activa));}
if(fila&&puede){fila.hidden=false;pintar();
 btn.onclick=()=>{activa=!activa;try{localStorage.setItem(CLAVE,activa?'si':'no');}catch{}pintar();if(activa)vibrarCoger();};}  // al encenderla, una vibración para notarla
