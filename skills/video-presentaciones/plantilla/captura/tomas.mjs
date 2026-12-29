// Capturas reales de una app web con Playwright, para las escenas `recorrido`.
// Uso: npm run tomas            -> captura la página de demostración (captura/demo.html)
//      APP=http://127.0.0.1:8787 npm run tomas -> captura tu app (edita antes la sección «Recorrido»)
// Requiere Playwright: npm install --no-save playwright && npx playwright install chromium
// Con CHROME=<ruta a chrome.exe> usa ese navegador en lugar del de Playwright.
// Si la app guarda datos, trabaja sobre una copia con datos ficticios.
import {mkdirSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const APP = process.env.APP ?? pathToFileURL('captura/demo.html').href;
/** Dirección que se muestra en la barra del navegador dibujado. */
const URL_VISIBLE = process.env.URL_VISIBLE ?? 'nimbo.example/pedidos';
const VISTA = {width: 1366, height: 724};

const tomas = {};
let ultima;
mkdirSync('public/tomas', {recursive: true});
const navegador = await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {});
const contexto = await navegador.newContext({viewport: VISTA, deviceScaleFactor: 1.5, locale: 'es-EC', colorScheme: 'light'});
const page = await contexto.newPage();
page.on('pageerror', (e) => console.log('ERROR EN LA PÁGINA', e.message));

const caja = async (l) => {
  const b = await l.first().boundingBox();
  return b && [b.x, b.y, b.width, b.height].map(Math.round);
};
/** Guarda una captura; `resalta` es el elemento que se enmarca en el video. */
const foto = async (nombre, {resalta, ms = 500} = {}) => {
  await page.waitForTimeout(ms);
  await page.screenshot({path: `public/tomas/${nombre}.jpg`, type: 'jpeg', quality: 90});
  tomas[nombre] = {img: `tomas/${nombre}.jpg`, url: URL_VISIBLE};
  if (resalta) tomas[nombre].resalta = await caja(resalta);
  ultima = nombre;
};
/** Hace clic y anota el punto en la última captura, para dibujar ahí el cursor. */
const clic = async (l) => {
  const b = await caja(l);
  if (b) {
    const [x, y] = [Math.round(b[0] + b[2] / 2), Math.round(b[1] + b[3] / 2)];
    if (y > 0 && y < VISTA.height) tomas[ultima].clic = [x, y];
    else console.log('Clic fuera de la vista en', ultima);
  }
  await l.first().click();
};
/** Desplaza la página hasta dejar el elemento a `y` píxeles del borde superior. */
const ver = async (l, y = 110) => {
  await l.first().evaluate((e, y) => window.scrollTo({top: e.getBoundingClientRect().top + scrollY - y, behavior: 'instant'}), y);
  await page.waitForTimeout(250);
};

// --- Recorrido: edita desde aquí ---
await page.goto(APP);
await foto('lista');
await clic(page.locator('#nuevo'));
await ver(page.locator('h1'));
await foto('registrado', {resalta: page.locator('#ultimo')});
// --- Hasta aquí ---

writeFileSync('captura/tomas.json', JSON.stringify(tomas, null, 2) + '\n');
await navegador.close();
console.log(`Listo: ${Object.keys(tomas).length} capturas en public/tomas/. Copia los datos de captura/tomas.json a los pasos de la escena.`);
