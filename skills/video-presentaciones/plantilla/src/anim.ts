import type {CSSProperties} from 'react';
import {Easing, interpolate} from 'remotion';

const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);

/** Progreso 0→1 que arranca en el fotograma `inicio` y dura `duracion` fotogramas. */
export const progreso = (frame: number, inicio: number, duracion = 16) =>
  interpolate(frame, [inicio, inicio + duracion], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: SUAVE,
  });

/** Aparición con desvanecido y un leve desplazamiento hacia arriba. */
export const entrada = (frame: number, inicio: number, dy = 26): CSSProperties => {
  const p = progreso(frame, inicio);
  return {opacity: p, translate: `0px ${(1 - p) * dy}px`};
};

/** Mezcla lineal entre dos colores hexadecimales (#RRGGBB). */
export const mezclar = (a: string, b: string, t: number) => {
  const canal = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const rgb = [0, 1, 2].map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * t));
  return `rgb(${rgb.join(', ')})`;
};
