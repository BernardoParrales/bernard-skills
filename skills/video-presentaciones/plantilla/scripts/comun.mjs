// Utilidades compartidas por los scripts de npm: argumentos, guion activo y bundle de Remotion.
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {conAliasDeGuion, rutasDelGuion} from './guion-activo.mjs';

// Argumentos: `npm run video -- --vertical --guion=contenido/otro.json`.
const dados = new Map();
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--')) {
    const [clave, ...valor] = arg.slice(2).split('=');
    dados.set(clave, valor.length ? valor.join('=') : true);
  }
}
export const opcion = (nombre) => dados.get(nombre);

if (typeof opcion('guion') === 'string') {
  process.env.GUION = opcion('guion');
}

export const rutas = rutasDelGuion();
export const guion = JSON.parse(readFileSync(rutas.guion, 'utf8'));
/** Sufijo de los archivos de salida cuando no se usa el guion principal. */
export const sufijo = rutas.nombre === 'guion' ? '' : `-${rutas.nombre}`;

/** Props de entrada de las composiciones según los argumentos. */
export const propsDeEntrada = () => ({
  formato: opcion('vertical') ? 'vertical' : opcion('horizontal') ? 'horizontal' : null,
  sinVoz: Boolean(opcion('sin-voz')),
});

/** Empaqueta el proyecto una sola vez y resuelve la composición (mide audios, resolución…). */
export const prepararComposicion = async (id) => {
  const {bundle} = await import('@remotion/bundler');
  const {openBrowser, selectComposition} = await import('@remotion/renderer');
  const inputProps = propsDeEntrada();
  console.log(`Empaquetando (${path.relative(process.cwd(), rutas.guion)})…`);
  const serveUrl = await bundle({
    entryPoint: path.resolve('src/index.ts'),
    webpackOverride: conAliasDeGuion,
  });
  console.log('Abriendo el navegador…');
  const navegador = await openBrowser('chrome', {browserExecutable: process.env.NAVEGADOR ?? null});
  const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: navegador});
  return {serveUrl, composition, inputProps, navegador};
};

export const cronometro = () => {
  const inicio = Date.now();
  return () => `${((Date.now() - inicio) / 1000).toFixed(1)} s`;
};
