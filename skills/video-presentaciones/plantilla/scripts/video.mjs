// Renderiza el video: out/video.mp4 (o out/video-vertical.mp4 con --vertical).
// Uso: npm run video [-- --vertical] [-- --sin-voz] [-- --guion=contenido/otro.json]
import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {cronometro, propsDeEntrada, sufijo} from './comun.mjs';

const props = propsDeEntrada();
const salida = `out/video${sufijo}${props.formato === 'vertical' ? '-vertical' : ''}.mp4`;
mkdirSync('out', {recursive: true});
writeFileSync('out/.props.json', JSON.stringify(props));

const tiempo = cronometro();
const {status} = spawnSync('npx', ['remotion', 'render', 'Presentacion', salida, '--props=out/.props.json', '--concurrency=4', ...(process.env.NAVEGADOR ? [`--browser-executable=${process.env.NAVEGADOR}`] : [])], {
  stdio: 'inherit',
  shell: true,
});
if (status !== 0) {
  process.exit(status ?? 1);
}
console.log(`\nVideo listo: ${salida} (${tiempo()})`);
