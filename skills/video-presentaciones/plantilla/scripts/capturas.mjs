// Exporta fotogramas del video (con subtítulos) a docs/capturas/ como PNG.
// Uso: npm run capturas                       -> 3 capturas repartidas a lo largo del video
//      npm run capturas -- --segundos=4,12,30 -> en esos segundos
//      npm run capturas -- --cantidad=5       -> 5 capturas repartidas
import {mkdirSync} from 'node:fs';
import {renderStill} from '@remotion/renderer';
import {opcion, prepararComposicion, sufijo} from './comun.mjs';

const {serveUrl, composition, inputProps, navegador} = await prepararComposicion('Presentacion');
const {fps, durationInFrames} = composition;
const total = durationInFrames / fps;

const pedido = opcion('segundos');
const cantidad = Number(opcion('cantidad') ?? 3);
const segundos =
  typeof pedido === 'string'
    ? pedido.split(',').map(Number)
    : Array.from({length: cantidad}, (_, i) => Math.round(((i + 0.75) * total) / cantidad));

const carpeta = opcion('salida') ?? 'docs/capturas';
mkdirSync(carpeta, {recursive: true});
for (const [i, segundo] of segundos.entries()) {
  const archivo = `${carpeta}/${String(i + 1).padStart(2, '0')}${sufijo}_${segundo}s.png`;
  await renderStill({
    composition,
    serveUrl,
    inputProps,
    frame: Math.min(durationInFrames - 1, Math.round(segundo * fps)),
    output: archivo,
    imageFormat: 'png',
    puppeteerInstance: navegador,
  });
  console.log(`  ${archivo}`);
}
await navegador.close({silent: true});
