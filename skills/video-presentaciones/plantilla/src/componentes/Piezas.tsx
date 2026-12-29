// Piezas animadas para las escenas a medida de src/escenas/Dibujos.tsx (lienzo de 1080 × 1350).
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {mezclar, progreso} from '../anim';
import {panel} from './Marco';
import {useEscena} from '../contexto';
import {marca} from '../narracion';
import {alfa, color, fuente} from '../tema';

export const PIEL = '#F3C9A5';
export const TINTA = '#1B2040';
export const VERDE = '#168A4E';
export const papel: CSSProperties = {backgroundColor: '#F7F6FF', color: TINTA, boxSizing: 'border-box'};

/** Fotograma en que la voz dice la frase. */
export const useMarca = () => {
  const {pista} = useEscena();
  const {fps} = useVideoConfig();
  return (frase: string) => Math.round((marca(pista, frase) ?? 0) * fps);
};

export const abs = (left: number, top: number, width: number, height?: number): CSSProperties => ({position: 'absolute', left, top, width, height});

/** Aparición con rebote: pasa un poco de 1 y se asienta. */
export const rebote = (frame: number, inicio: number, duracion = 18) =>
  interpolate(frame, [inicio, inicio + duracion], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.9))});

/** Estilo de un elemento que salta a escena. */
export const salta = (frame: number, inicio: number): CSSProperties => ({opacity: progreso(frame, inicio, 6), scale: String(rebote(frame, inicio))});

/** Latido entre 0 y 1. */
export const latido = (frame: number, periodo = 22) => 0.5 - 0.5 * Math.cos((frame / periodo) * Math.PI * 2);

const CRUCE = 14;

/**
 * Toma de una escena, visible entre `de` y `a`. `modo` es la transición de entrada;
 * `sale`, la de salida (por defecto, la misma). `foco` es el punto hacia el que se acerca la cámara.
 */
export const Toma = ({de = -99, a = 99999, modo = 'zoom', sale = modo, foco = '50% 45%', children}: {de?: number; a?: number; modo?: 'zoom' | 'empuja' | 'sube'; sale?: 'zoom' | 'empuja' | 'sube'; foco?: string; children: ReactNode}) => {
  const frame = useCurrentFrame();
  if (frame < de || frame >= a + CRUCE) {
    return null;
  }
  const opciones = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const e = interpolate(frame, [de, de + CRUCE], [0, 1], {...opciones, easing: Easing.out(Easing.cubic)});
  const s = interpolate(frame, [a, a + CRUCE], [0, 1], {...opciones, easing: Easing.inOut(Easing.cubic)});
  const zoom = (modo === 'zoom' ? 0.72 + 0.28 * e : 1) * (sale === 'zoom' ? 1 + 2.2 * s : 1);
  const x = (modo === 'empuja' ? (1 - e) * 1080 : 0) - (sale === 'empuja' ? s * 1080 : 0);
  const y = (modo === 'sube' ? (1 - e) * 1200 : 0) - (sale === 'sube' ? s * 1200 : 0);
  return (
    <AbsoluteFill style={{transformOrigin: foco, transform: `translate(${x}px, ${y}px) scale(${zoom})`, opacity: (modo === 'zoom' ? e : 1) * (sale === 'zoom' ? 1 - s : 1)}}>
      {children}
    </AbsoluteFill>
  );
};

export const Titulo = ({children, top = 90, size = 68, style}: {children: ReactNode; top?: number; size?: number; style?: CSSProperties}) => (
  <div style={{...abs(64, top, 952), fontFamily: fuente.titulos, fontSize: size, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5, textAlign: 'center', textWrap: 'balance', ...style}}>{children}</div>
);

export const Chip = ({children, tinte = color.acento, lleno = false, style}: {children: ReactNode; tinte?: string; lleno?: boolean; style?: CSSProperties}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, borderRadius: 999, padding: '10px 28px', fontSize: 36, fontWeight: 700, whiteSpace: 'nowrap', color: lleno ? color.fondo : tinte, backgroundColor: lleno ? tinte : mezclar(color.fondo, tinte, 0.16), border: `3px solid ${tinte}`, ...style}}>{children}</div>
);

export const Centro = ({left = 0, top, width = 1080, style, children}: {left?: number; top: number; width?: number; style?: CSSProperties; children: ReactNode}) => (
  <div style={{...abs(left, top, width), display: 'flex', justifyContent: 'center', ...style}}>{children}</div>
);

export const Lienzo = ({children}: {children: ReactNode}) => (
  <svg width={1080} height={1350} viewBox="0 0 1080 1350" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);

/** Texto que se escribe letra por letra, con cursor. */
export const Tecleo = ({texto, de, dura = 30, cursor = true}: {texto: string; de: number; dura?: number; cursor?: boolean}) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [de, de + dura], [0, texto.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return <>{texto.slice(0, n)}{cursor && n < texto.length && frame >= de ? <span style={{color: color.acento}}>|</span> : null}</>;
};

type Gesto = 'feliz' | 'serio' | 'duda';

/** Persona de frente: respira, parpadea, habla y levanta la mano (`mano` de 0 a 1). */
export const Persona = ({x, y, s = 1, tinte, mano = 0, habla = false, gesto = 'feliz', fase = 0, pelo = '#70492F'}: {x: number; y: number; s?: number; tinte: string; mano?: number; habla?: boolean; gesto?: Gesto; fase?: number; pelo?: string}) => {
  const frame = useCurrentFrame();
  const t = frame + fase * 17;
  const hx = 48 + 22 * mano + (mano > 0.9 ? Math.sin(t / 5) * 4 : 0);
  const hy = 124 - 172 * mano;
  const ojo = t % 80 < 4 ? 0.8 : 5;
  const boca = habla ? 3 + 6 * Math.abs(Math.sin(t / 2.6)) : 0;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 14) * 2.5 * s}) scale(${s})`}>
      {mano > 0.05 ? <><path d={`M44 66 L${hx} ${hy}`} stroke={tinte} strokeWidth={24} strokeLinecap="round" /><circle cx={hx + 1} cy={hy - 12} r={15} fill={PIEL} /></> : null}
      <path d="M-56 130 V88 Q-56 44 -12 44 H12 Q56 44 56 88 V130 Z" fill={tinte} />
      <g transform={`rotate(${gesto === 'duda' ? 9 : Math.sin(t / 20) * 3})`}>
        <circle r={36} fill={PIEL} />
        <path d="M-37 -2 Q-38 -40 0 -40 Q38 -40 37 -2 Q20 -20 0 -18 Q-20 -20 -37 -2 Z" fill={pelo} />
        <ellipse cx={-13} cy={2} rx={4.5} ry={ojo} fill={TINTA} />
        <ellipse cx={13} cy={2} rx={4.5} ry={ojo} fill={TINTA} />
        {gesto === 'duda' ? <path d="M5 -11 L21 -15" stroke={TINTA} strokeWidth={4} strokeLinecap="round" /> : null}
        {boca ? <ellipse cy={18} rx={8} ry={boca} fill="#8E3B3B" /> : <path d={gesto === 'feliz' ? 'M-10 14 Q0 25 10 14' : 'M-9 19 H9'} stroke="#8E3B3B" strokeWidth={4} strokeLinecap="round" fill="none" />}
      </g>
    </g>
  );
};

export const Robot = ({x, y, s = 1, giro = 0}: {x: number; y: number; s?: number; giro?: number}) => {
  const frame = useCurrentFrame();
  const ojo = frame % 70 < 4 ? 1 : 7;
  return (
    <g transform={`translate(${x} ${y + Math.sin(frame / 9) * 4 * s}) scale(${s}) rotate(${giro})`}>
      <path d="M0 -44 V-64" stroke={color.azul} strokeWidth={7} strokeLinecap="round" />
      <circle cy={-68} r={8 + 3 * latido(frame)} fill={color.acento} />
      <path d="M-52 130 V86 Q-52 46 -12 46 H12 Q52 46 52 86 V130 Z" fill={color.azul} />
      <rect x={-50} y={-44} width={100} height={78} rx={24} fill={color.azul} />
      <rect x={-36} y={-26} width={72} height={40} rx={16} fill={color.fondo} />
      <ellipse cx={-15} cy={-6} rx={7} ry={ojo} fill={color.verde} />
      <ellipse cx={15} cy={-6} rx={7} ry={ojo} fill={color.verde} />
    </g>
  );
};

/** Hoja cuyos renglones se van escribiendo (`avance` de 0 a 1). */
export const Hoja = ({x, y, w, h, filas, tinte, avance = 1, giro = 0, op = 1}: {x: number; y: number; w: number; h: number; filas: number[]; tinte: string; avance?: number; giro?: number; op?: number}) => {
  const paso = (h - 110) / filas.length;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro} ${w / 2} ${h / 2})`} opacity={op}>
      <rect width={w} height={h} rx={18} fill="#F7F6FF" stroke={tinte} strokeWidth={6} />
      <rect x={30} y={34} width={w * 0.45} height={22} rx={11} fill={tinte} />
      {filas.map((f, i) => {
        const p = Math.min(1, Math.max(0, avance * filas.length - i));
        return p ? (
          <g key={i} transform={`translate(30 ${88 + i * paso})`}>
            <circle cx={9} cy={9} r={9} fill={tinte} opacity={0.75} />
            <rect x={32} width={(w - 92) * f * p} height={18} rx={9} fill="#B9BED9" />
          </g>
        ) : null;
      })}
    </g>
  );
};

export const Visto = ({de, tam = 44, tinte = VERDE}: {de: number; tam?: number; tinte?: string}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={tam} height={tam} viewBox="0 0 44 44" style={{flexShrink: 0}}>
      <rect x={3} y={3} width={38} height={38} rx={10} fill="none" stroke="#8890B8" strokeWidth={4} />
      {frame >= de ? <path d="M11 22 L19 31 L34 13" fill="none" stroke={tinte} strokeWidth={7} strokeLinecap="round" strokeDasharray={40} strokeDashoffset={40 * (1 - progreso(frame, de, 10))} /> : null}
    </svg>
  );
};

/** Punto rojo de grabación, con parpadeo. */
export const Grabando = ({texto = 'Grabando'}: {texto?: string}) => {
  const frame = useCurrentFrame();
  return (
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 700, color: color.rojo}}>
      <span style={{width: 20, height: 20, borderRadius: 10, backgroundColor: color.rojo, opacity: 0.35 + 0.65 * latido(frame, 30)}} />{texto}
    </span>
  );
};

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
const HORAS = ['9:00', '10:00', '11:00', '12:00', '13:00'];
const OTRAS = [[0, 0, 1], [2, 1, 1], [3, 0, 1], [0, 3, 1], [4, 2, 1], [2, 3, 1], [3, 3, 1], [1, 3, 1]];
export const FOCO_CALENDARIO = '39% 45%';

/** Semana laboral con la reunión del martes a las 10: en alerta (rojo, late) o en calma (verde). */
/** `resto` es el fotograma en que los demás trabajos de la semana también pasan a verde. */
export const Calendario = ({alerta, de = 0, resto}: {alerta: boolean; de?: number; resto?: number}) => {
  const frame = useCurrentFrame() - de;
  const l = latido(frame, 20);
  const tinte = alerta ? color.rojo : color.verde;
  const x0 = 150;
  const y0 = 150;
  const col = 150;
  const fila = 140;
  const p = rebote(frame, 8);
  return (
    <div style={{...panel, ...abs(60, 100, 960, 900), overflow: 'visible'}}>
      <div style={{...abs(36, 26, 600), fontSize: 44, fontWeight: 800}}>Mi semana</div>
      {DIAS.map((d, i) => (
        <div key={d} style={{...abs(x0 + i * col, 96, col), textAlign: 'center', fontSize: 34, fontWeight: 700, color: i === 1 ? tinte : color.tenue}}>{d}</div>
      ))}
      {HORAS.map((h, i) => (
        <div key={h} style={{...abs(20, y0 + i * fila, 900, fila), borderTop: `2px solid ${color.borde}`, boxSizing: 'border-box'}}>
          <span style={{fontSize: 30, color: h === '10:00' ? tinte : color.tenue, fontWeight: h === '10:00' ? 800 : 500, lineHeight: '56px', marginLeft: 8}}>{h}</span>
        </div>
      ))}
      {OTRAS.map(([d, h, n], i) => {
        const v = resto === undefined ? 0 : rebote(frame, resto + i * 5, 14);
        return v > 0 ? (
          <div key={i} style={{...abs(x0 + d * col + 4, y0 + h * fila + 8, col - 8, fila * n - 16), borderRadius: 16, border: `5px solid ${color.verde}`, backgroundColor: mezclar(color.panel, color.verde, 0.28), boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, scale: String(0.7 + 0.3 * v)}}>{['Informe', '', 'Cotización', 'Soporte', 'Informe', 'Acta', 'Cotización', 'Soporte'][i]}</div>
        ) : (
        <div key={i} style={{...abs(x0 + d * col + 8, y0 + h * fila + 10, col - 16, fila * n - 20), borderRadius: 14, backgroundColor: color.panelClaro, borderLeft: `8px solid ${color.azul}`, boxSizing: 'border-box', padding: 18, opacity: 0.75 * progreso(frame, i * 2, 10)}}>
          <div style={{height: 12, borderRadius: 6, backgroundColor: color.borde, marginBottom: 12}} />
          <div style={{height: 12, width: '60%', borderRadius: 6, backgroundColor: color.borde}} />
        </div>
        );
      })}
      <div style={{...abs(x0 + col - 34, y0 + fila - 18, col + 68, fila + 36), boxSizing: 'border-box', borderRadius: 20, border: `8px solid ${tinte}`, backgroundColor: mezclar(color.panel, tinte, 0.28), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: progreso(frame, 8, 6), scale: String(p * (1 + (alerta ? 0.09 : 0.02) * l)), boxShadow: `0 0 ${20 + 60 * l}px ${alfa(tinte, alerta ? 0.75 : 0.3)}`}}>
        <span style={{fontSize: 38, fontWeight: 800}}>Reunión</span>
        <span style={{fontSize: 42, fontWeight: 800, color: tinte}}>10:00</span>
      </div>
      {alerta ? (
        <>
          {[0, 1].map((k) => <div key={k} style={{...abs(x0 + col - 34, y0 + fila - 18, col + 68, fila + 36), boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${tinte}`, opacity: frame > 20 ? 0.7 * (1 - ((frame + k * 15) % 30) / 30) : 0, scale: String(1 + ((frame + k * 15) % 30) / 65)}} />)}
          {[[-86, -76, -14], [172, -92, 6], [236, 20, 16]].map(([dx, dy, g], i) => (
            <div key={i} style={{...abs(x0 + col + dx, y0 + fila + dy, 60), textAlign: 'center', fontSize: 120, lineHeight: 1, fontWeight: 900, color: color.rojo, rotate: `${g + Math.sin(frame / 3 + i * 2) * 7}deg`, ...salta(frame, 16 + i * 5)}}>!</div>
          ))}
        </>
      ) : null}
    </div>
  );
};

export type Asistente = {nombre: string; tinte: string; pelo?: string; gesto?: Gesto};
export const SALA: Asistente[] = [
  {nombre: 'Cliente', tinte: '#C79BFF', pelo: '#6B3B22'},
  {nombre: 'Yo', tinte: '#7FB2FF'},
  {nombre: 'Compañera', tinte: '#FF9F7A', pelo: '#A65A2A'},
  {nombre: 'Compañero', tinte: '#5FD99A', pelo: '#66667F'},
];

/** Ventana de videollamada genérica (sin marcas), con quien habla resaltado. */
export const Videollamada = ({top = 90, alto = 780, titulo = 'Reunión con el cliente', estado, sobre, apagado = 0, asistentes = SALA, extra}: {top?: number; alto?: number; titulo?: string; estado?: ReactNode; sobre?: ReactNode; apagado?: number; asistentes?: Asistente[]; extra?: (i: number) => ReactNode}) => {
  const frame = useCurrentFrame();
  const turno = [0, 0, 1, 0, 2, 0, 3][Math.floor(frame / 28) % 7] % asistentes.length;
  const uno = asistentes.length === 1;
  const w = uno ? 912 : 450;
  const h = uno ? alto - 200 : (alto - 212) / 2;
  return (
    <div style={{...abs(60, top, 960, alto), boxSizing: 'border-box', borderRadius: 30, backgroundColor: '#0B0E1C', border: `3px solid ${color.borde}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.45)'}}>
      <div style={{height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', backgroundColor: color.panel}}>
        <span style={{fontSize: 34, fontWeight: 700}}>{titulo}</span>{estado}
      </div>
      {asistentes.map((a, i) => {
        const activo = turno === i && !apagado;
        return (
          <div key={a.nombre} style={{...abs(21 + (i % 2) * (w + 12), 88 + Math.floor(i / 2) * (h + 12), w, h), boxSizing: 'border-box', borderRadius: 20, overflow: 'hidden', backgroundColor: mezclar('#1C2342', a.tinte, 0.16), border: `6px solid ${activo ? color.verde : 'transparent'}`, opacity: 1 - apagado, scale: String(1 - 0.25 * apagado)}}>
            <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`}><Persona x={w / 2} y={h * 0.46} s={h / 215} tinte={a.tinte} pelo={a.pelo} fase={i * 3} gesto={a.gesto} habla={activo} /></svg>
            <span style={{position: 'absolute', left: 14, top: 12, padding: '4px 16px', borderRadius: 10, backgroundColor: 'rgba(8,10,22,.75)', fontSize: 28, fontWeight: 600}}>{a.nombre}</span>
            {extra?.(i)}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - apagado}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{width: i === 3 ? 110 : 74, height: 74, borderRadius: 37, backgroundColor: i === 3 ? '#E5484D' : color.panelClaro, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={40} height={40} viewBox="0 0 40 40" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
              {[<path key={0} d="M20 5 a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -12 0 v-8 a6 6 0 0 1 6 -6 M8 19 a12 12 0 0 0 24 0 M20 31 v5" />, <path key={1} d="M5 11 h20 v18 h-20 Z M25 18 l10 -6 v16 l-10 -6" />, <path key={2} d="M5 7 h30 v20 h-18 l-8 7 v-7 h-4 Z" />, <path key={3} d="M4 24 q16 -14 32 0 l-3 5 l-7 -3 v-5 q-6 -2 -12 0 v5 l-7 3 Z" />][i]}
            </svg>
          </div>
        ))}
      </div>
      {sobre}
    </div>
  );
};

/** Barra de reproducción de una grabación; `pos` de 0 a 1. */
export const Reproductor = ({pos}: {pos: number}) => {
  const min = Math.round(pos * 60);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, backgroundColor: 'rgba(8,10,22,.94)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', boxSizing: 'border-box'}}>
      <svg width={64} height={64}><circle cx={32} cy={32} r={30} fill={color.acento} /><path d="M25 19 L47 32 L25 45 Z" fill={color.fondo} /></svg>
      <div style={{flex: 1, height: 16, borderRadius: 8, backgroundColor: color.borde, position: 'relative'}}>
        <div style={{width: `${pos * 100}%`, height: 16, borderRadius: 8, backgroundColor: color.acento}} />
        <div style={{position: 'absolute', left: `calc(${pos * 100}% - 18px)`, top: -10, width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff'}} />
      </div>
      <span style={{fontSize: 36, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>{min === 60 ? '1:00:00' : `${String(min).padStart(2, '0')}:00`}</span>
    </div>
  );
};

/** Onda de audio en movimiento. */
export const Onda = ({x, y, w, h, n = 34, avance = 1}: {x: number; y: number; w: number; h: number; n?: number; avance?: number}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({length: Math.round(n * avance)}, (_, i) => {
        const alto = h * (0.18 + 0.82 * Math.abs(Math.sin(i * 1.7 + frame / 6) * Math.cos(i * 0.6 - frame / 11)));
        return <rect key={i} x={x + (i * w) / n} y={y - alto / 2} width={(w / n) * 0.55} height={alto} rx={6} fill={mezclar(color.azul, color.acento, i / n)} />;
      })}
    </g>
  );
};

/** Marca que recuerda que la reunión es solo el ejemplo. */
export const Ejemplo = ({de = 0}: {de?: number}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', right: 34, top: 16, rotate: '3deg'}}>
      <div style={salta(frame, de)}><Chip lleno tinte="#C79BFF" style={{fontSize: 32, padding: '6px 24px'}}>Ejemplo</Chip></div>
    </div>
  );
};

export type TipoTrabajo = 'reunion' | 'informe' | 'cotizacion' | 'soporte' | 'documento' | 'audio' | 'texto' | 'caso' | 'pedido' | 'engranaje' | 'robot' | 'chat' | 'correo' | 'ticket' | 'prueba' | 'skill' | 'reloj' | 'lista' | 'carpeta' | 'presentacion' | 'candado' | 'persona' | 'casa' | 'dato';

/** Icono de línea de 100 × 100, centrado en el origen. */
export const Icono = ({tipo, tinte, x = 0, y = 0, s = 1}: {tipo: TipoTrabajo; tinte: string; x?: number; y?: number; s?: number}) => {
  const hoja = <path d="M-30 -42 H14 L32 -24 V42 H-30 Z" />;
  const dibujo: Record<TipoTrabajo, ReactNode> = {
    reunion: <><rect x={-44} y={-28} width={60} height={56} rx={12} /><path d="M16 -8 L44 -24 V24 L16 8" /></>,
    informe: <>{hoja}<path d="M-14 26 V6 M2 26 V-10 M18 26 V-2" /></>,
    cotizacion: <>{hoja}<path d="M14 -8 Q0 -18 -10 -8 Q-14 4 2 7 Q18 10 12 22 Q0 32 -14 22 M1 -20 V34" strokeWidth={6} /></>,
    soporte: <><path d="M-36 12 V-4 A36 36 0 0 1 36 -4 V12" /><rect x={-44} y={6} width={18} height={30} rx={8} /><rect x={26} y={6} width={18} height={30} rx={8} /><path d="M35 36 Q34 46 8 46" /></>,
    documento: <>{hoja}<path d="M-14 -8 H12 M-14 8 H16 M-14 24 H8" /></>,
    audio: <path d="M-40 -8 V8 M-24 -24 V24 M-8 -40 V40 M8 -18 V18 M24 -32 V32 M40 -10 V10" />,
    texto: <path d="M-38 -28 H38 M-38 -8 H24 M-38 12 H34 M-38 32 H6" />,
    caso: <><path d="M-42 -30 H42 V22 H-6 L-24 42 V22 H-42 Z" /><path d="M0 -20 V0 M0 10 V11" /></>,
    pedido: <><path d="M-44 -34 H-28 L-16 16 H30 L42 -18 H-22" /><circle cx={-10} cy={34} r={6} /><circle cx={24} cy={34} r={6} /></>,
    engranaje: <><circle r={17} />{[0, 45, 90, 135, 180, 225, 270, 315].map((g) => <path key={g} d="M0 -28 V-40" strokeWidth={13} transform={`rotate(${g})`} />)}</>,
    chat: <><path d="M-42 -32 H42 V20 H-8 L-28 40 V20 H-42 Z" /><path d="M-20 -14 H20 M-20 2 H6" /></>,
    correo: <><rect x={-44} y={-30} width={88} height={62} rx={8} /><path d="M-42 -24 L0 8 L42 -24" /></>,
    ticket: <><path d="M-44 -28 H44 V-10 A11 11 0 0 0 44 12 V30 H-44 V12 A11 11 0 0 0 -44 -10 Z" /><path d="M14 -20 V-10 M14 -2 V8 M14 16 V24" /></>,
    prueba: <><rect x={-34} y={-34} width={68} height={76} rx={8} /><path d="M-12 -44 H12 V-28 H-12 Z M-16 6 L-4 20 L18 -8" /></>,
    skill: <>{hoja}<path d="M0 -20 L6 -4 L22 2 L6 8 L0 24 L-6 8 L-22 2 L-6 -4 Z" /></>,
    reloj: <><circle r={40} /><path d="M0 -24 V0 L18 12" /></>,
    lista: <path d="M-42 -26 L-34 -18 L-22 -32 M-4 -24 H42 M-42 4 L-34 12 L-22 -2 M-4 6 H42 M-40 34 H-26 M-4 34 H42" />,
    carpeta: <path d="M-44 -30 H-12 L0 -16 H44 V34 H-44 Z" />,
    presentacion: <><path d="M-46 -34 H46 M-38 -34 V18 H38 V-34 M0 18 V30 M-20 44 L0 28 L20 44" /><path d="M-18 4 V-8 M0 4 V-18 M18 4 V-2" /></>,
    candado: <><rect x={-32} y={-6} width={64} height={48} rx={10} /><path d="M-20 -6 V-20 A20 20 0 0 1 20 -20 V-6 M0 12 V24" /></>,
    persona: <><circle cy={-20} r={20} /><path d="M-38 40 Q-38 8 0 8 Q38 8 38 40" /></>,
    casa: <path d="M-44 0 L0 -38 L44 0 M-30 -8 V38 H30 V-8 M-8 38 V14 H8 V38" />,
    dato: <><ellipse cy={-26} rx={34} ry={12} /><path d="M-34 -26 V26 A34 12 0 0 0 34 26 V-26 M-34 0 A34 12 0 0 0 34 0" /></>,
    robot: <><rect x={-40} y={-24} width={80} height={58} rx={18} /><path d="M0 -24 V-42 M-16 4 V6 M16 4 V6" strokeWidth={10} /></>,
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={tinte} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">{dibujo[tipo]}</g>;
};
