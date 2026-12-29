// Saca un fotograma cada N segundos (2 por defecto) en out/revision/, para revisar sin renderizar el video.
// Uso: node scripts/revisar.mjs [--cada=2]
import {mkdirSync, rmSync} from 'node:fs';
import {renderStill} from '@remotion/renderer';
import {opcion, prepararComposicion} from './comun.mjs';

const {serveUrl, composition, inputProps, navegador} = await prepararComposicion('Presentacion');
rmSync('out/revision', {recursive: true, force: true});
mkdirSync('out/revision', {recursive: true});
const paso = Math.round(Number(opcion('cada') ?? 2) * composition.fps);
const pendientes = [];
for (let f = Math.min(20, paso); f < composition.durationInFrames; f += paso) pendientes.push(f);
await Promise.all([0, 1, 2, 3].map(async () => {
  while (pendientes.length) {
    const frame = pendientes.shift();
    await renderStill({composition, serveUrl, inputProps, frame, scale: 0.3, imageFormat: 'jpeg', output: `out/revision/${String(frame).padStart(5, '0')}.jpeg`, puppeteerInstance: navegador});
  }
}));
await navegador.close({silent: true});
console.log(`Listo: ${composition.durationInFrames / composition.fps} s de video`);
