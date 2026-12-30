/* ---------- Novedades y versión nueva (v1.36) ----------
   Usa la pieza común js/avisos-version.js (copia de Vault_Proyectos/Comun/, no se edita aquí):
   - la primera vez que se abre una versión nueva, un bocadillo con lo que ha cambiado;
   - en la app de Android, si Play tiene una versión más nueva, hay que actualizar;
   - en la web, si se ha publicado otra versión (version.json), ofrece recargar.
   Cada versión lleva aquí su entrada: «+ » añadido, «~ » cambiado, «- » quitado; [] si no hay nada
   que contar. tests/avisos.test.mjs comprueba que VERSION cuadra con index.html y version.json
   y que la versión actual tiene su entrada. tools/version.sh cambia VERSION. */
import {$} from './utils.js';

export const VERSION='1.37';

const NOVEDADES={
 '1.37':[
  '~ Si te atascas, la ayuda es más clara: tras varios fallos seguidos sólo se encienden unas pocas bolas, las de los colores más fáciles.',
  '+ En «Gama», el muestrario: los 246 colores seguidos, para ver de un vistazo lo que te queda. También como póster.',
  '~ En el móvil, las bolas ya no se quedan pegadas a los lados.',
  '+ En el ordenador se puede jugar entero con el teclado: cómo se hace, en Ajustes.',
 ],
 '1.36':[
  '+ Al abrir una versión nueva, aquí verás lo que ha cambiado.',
  '+ La app te avisa cuando hay una versión nueva en Google Play y se actualiza sin salir del juego.',
 ],
};

// Quien ya tenía partida guardada viene de una versión anterior.
const usuarioPrevio=()=>{try{return!!localStorage.getItem('chromalchemy');}catch{return false;}};

// El bocadillo, cuando se ha quitado la portada: no encima de «Seguir mi partida».
function cuando(){const p=$('portada');const fuera=()=>p.hidden||p.classList.contains('fuera');
 if(fuera())return Promise.resolve();
 return new Promise(ok=>{const o=new MutationObserver(()=>{if(fuera()){o.disconnect();ok();}});
  o.observe(p,{attributes:true,attributeFilter:['hidden','class']});});}

window.AvisosVersion?.iniciar({app:'chromalchemy',nombre:'Chromalchemy',version:VERSION,novedades:NOVEDADES,
 usuarioPrevio,cuando,icono:'img/icono-180.png'});
