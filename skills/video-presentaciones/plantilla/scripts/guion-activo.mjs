// Decide qué guion usa el proyecto y lo expone a webpack con los alias @guion y @narracion.
// Por defecto es contenido/guion.json; se cambia con la variable de entorno GUION
// (los scripts de npm la fijan a partir de --guion=ruta).
import {existsSync} from 'node:fs';
import path from 'node:path';

/** Rutas del guion activo, su narración generada y su carpeta de audios (dentro de public/). */
export const rutasDelGuion = (ruta = process.env.GUION || 'contenido/guion.json') => {
  const guion = path.resolve(ruta);
  if (!existsSync(guion)) {
    throw new Error(`No existe el guion ${guion}`);
  }
  const nombre = path.basename(guion, '.json');
  const esPrincipal = nombre === 'guion';
  return {
    guion,
    nombre,
    // contenido/guion.json -> contenido/narracion.json; otro.json -> otro.narracion.json
    narracion: path.join(path.dirname(guion), esPrincipal ? 'narracion.json' : `${nombre}.narracion.json`),
    audio: esPrincipal ? 'audio' : `audio/${nombre}`,
  };
};

const SIN_NARRACION = path.resolve('contenido/sin-narracion.json');

/** Override de webpack para Remotion (CLI y API). */
export const conAliasDeGuion = (config) => {
  const rutas = rutasDelGuion();
  return {
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...(config.resolve?.alias ?? {}),
        '@guion': rutas.guion,
        '@narracion': existsSync(rutas.narracion) ? rutas.narracion : SIN_NARRACION,
      },
    },
  };
};
