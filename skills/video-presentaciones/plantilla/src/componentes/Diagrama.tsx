import type {CSSProperties, ReactNode} from 'react';
import {color} from '../tema';

export type Punto = readonly [number, number];

/**
 * Flecha poligonal dentro de un <svg>. `p` (0→1) la dibuja progresivamente;
 * las flechas punteadas aparecen con desvanecido.
 */
export const Flecha = ({
  puntos,
  p,
  tono = color.tenue,
  punteada = false,
  grosor = 4,
}: {
  puntos: readonly Punto[];
  p: number;
  tono?: string;
  punteada?: boolean;
  grosor?: number;
}) => {
  const [x1, y1] = puntos[puntos.length - 2];
  const [x2, y2] = puntos[puntos.length - 1];
  const angulo = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const d = puntos.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  return (
    <g opacity={punteada ? p : 1}>
      <path
        d={d}
        fill="none"
        stroke={tono}
        strokeWidth={grosor}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={punteada ? '0.035 0.03' : '1'}
        strokeDashoffset={punteada ? 0 : 1 - p}
      />
      <polygon
        points="0,0 -16,-8 -16,8"
        fill={tono}
        opacity={punteada ? 1 : p > 0.92 ? 1 : 0}
        transform={`translate(${x2} ${y2}) rotate(${angulo})`}
      />
    </g>
  );
};

/** Rótulo pequeño centrado en un punto (p. ej. sobre una flecha). */
export const Rotulo = ({
  x,
  y,
  children,
  tono = color.tenue,
  style,
}: {
  x: number;
  y: number;
  children: ReactNode;
  tono?: string;
  style?: CSSProperties;
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      translate: '-50% -50%',
      fontSize: 20,
      fontWeight: 600,
      color: tono,
      backgroundColor: color.fondo,
      borderRadius: 8,
      padding: '0 10px',
      lineHeight: 1.3,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);
