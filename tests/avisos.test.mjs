// Novedades y versión nueva (v1.36): que la versión diga lo mismo en todos los sitios, que la
// versión actual tenga sus novedades escritas y que la pieza común sea la del vault.
// Uso: npm test
import {readFileSync, existsSync} from 'node:fs';

const leer = r => readFileSync(new URL('../' + r, import.meta.url), 'utf8');
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('  ✗ ' + m); } };

const html = leer('index.html');
const nov = leer('js/novedades.js');
const version = (nov.match(/export const VERSION='([\d.]+)'/) || [])[1];
ok(version, 'js/novedades.js no tiene VERSION');
ok(html.includes(`<span class="tag">v${version}</span>`), `index.html no enseña v${version}`);
ok(JSON.parse(leer('version.json')).version === version, `version.json no dice ${version}`);
ok(JSON.parse(leer('app-android/package.json')).version === version, `app-android/package.json no dice ${version}`);
ok(new RegExp(`versionName "${version.replace('.', '\\.')}"`).test(leer('app-android/android/app/build.gradle')), `build.gradle no dice ${version}`);
ok(new RegExp(`'${version.replace('.', '\\.')}':\\s*\\[`).test(nov), `js/novedades.js no tiene las novedades de la ${version} (pon [] si no hay nada que contar)`);
ok(html.includes('src="js/avisos-version.js'), 'index.html no carga js/avisos-version.js');
ok(JSON.parse(leer('app-android/package.json')).dependencies['@capawesome/capacitor-app-update'], 'falta el plugin de actualizar desde Play');

// La copia del vault manda: si está al lado, las dos tienen que ser iguales.
const vault = new URL('../../Vault_Proyectos/Comun/avisos-version.js', import.meta.url);
if (existsSync(vault)) ok(readFileSync(vault, 'utf8') === leer('js/avisos-version.js'), 'js/avisos-version.js no es igual que la del vault (cópiala de Vault_Proyectos/Comun/)');

console.log(fallos ? `avisos: ${fallos} fallos` : 'avisos: versión y novedades en orden');
process.exit(fallos ? 1 : 0);
