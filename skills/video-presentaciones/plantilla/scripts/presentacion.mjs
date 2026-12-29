// Exporta la presentación: una diapositiva por escena (su fotograma final, sin subtítulos)
// y las une en out/presentacion.pdf. Con --png conserva también los PNG en out/diapositivas/.
// Uso: npm run presentacion [-- --png] [-- --vertical] [-- --guion=contenido/otro.json]
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {renderStill} from '@remotion/renderer';
import {PDFDocument} from 'pdf-lib';
import {cronometro, guion, opcion, prepararComposicion, sufijo} from './comun.mjs';

const tiempo = cronometro();
const {serveUrl, composition, inputProps, navegador} = await prepararComposicion('Diapositivas');
const vertical = composition.height > composition.width;
const carpeta = `out/diapositivas${sufijo}${vertical ? '-vertical' : ''}`;
rmSync(carpeta, {recursive: true, force: true});
mkdirSync(carpeta, {recursive: true});

const pdf = await PDFDocument.create();
pdf.setTitle(guion.meta.titulo);
if (guion.meta.cliente) {
  pdf.setSubject(guion.meta.cliente);
}
// Página a 72 pt por cada 144 px: 1920×1080 -> 960×540 pt (16:9).
const [ancho, alto] = [composition.width / 2, composition.height / 2];

for (const [i, escena] of guion.escenas.entries()) {
  const archivo = path.join(carpeta, `${String(i + 1).padStart(2, '0')}_${escena.id}.png`);
  await renderStill({
    composition,
    serveUrl,
    inputProps,
    frame: i,
    output: archivo,
    imageFormat: 'png',
    puppeteerInstance: navegador,
  });
  const imagen = await pdf.embedPng(readFileSync(archivo));
  pdf.addPage([ancho, alto]).drawImage(imagen, {x: 0, y: 0, width: ancho, height: alto});
  console.log(`  ${i + 1}/${guion.escenas.length}  ${escena.id}`);
}
await navegador.close({silent: true});

const salida = `out/presentacion${sufijo}${vertical ? '-vertical' : ''}.pdf`;
writeFileSync(salida, await pdf.save());
if (opcion('png')) {
  console.log(`PNG sueltos: ${carpeta}/`);
} else {
  rmSync(carpeta, {recursive: true, force: true});
}
console.log(`Presentación lista: ${salida} (${guion.escenas.length} diapositivas, ${tiempo()})`);
