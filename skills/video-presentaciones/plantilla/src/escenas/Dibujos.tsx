// Escenas dibujadas a medida: cada una encadena varias tomas al ritmo de la voz (lienzo de 1080 × 1350).
// Es un ejemplo ficticio. Para tu video, reemplaza estas escenas y registra las tuyas en `dibujos`.
import type {ReactNode} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {entrada, progreso} from '../anim';
import {Marco} from '../componentes/Marco';
import {Centro, Chip, Hoja, Icono, latido, Lienzo, Persona, rebote, Robot, salta, type TipoTrabajo, Titulo, Toma, useMarca} from '../componentes/Piezas';
import {useEscena} from '../contexto';
import type {EscenaDibujo} from '../guion';
import {color} from '../tema';

const TAREAS: [string, TipoTrabajo][] = [['Correos', 'correo'], ['Informes', 'informe'], ['Citas', 'reloj']];
const lineal = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Portada: título, subtítulo y nombre se leen desde el fotograma 0; solo se mueve el dibujo. */
const Portada = () => {
  const frame = useCurrentFrame();
  return (
    <Toma>
      <Titulo top={90} size={104}>Una tarde <span style={{color: color.acento}}>libre</span></Titulo>
      <Titulo top={340} size={46} style={{fontWeight: 600, letterSpacing: 0, color: color.tenue}}>Cómo Lucía dejó de repetir el mismo trabajo</Titulo>
      <Lienzo>
        <Persona x={330} y={680} s={2} tinte={color.azul} mano={lineal(frame, 20, 34)} habla />
        <Robot x={750} y={690} s={1.7} giro={Math.sin(frame / 12) * 4} />
      </Lienzo>
      <Titulo top={1010} size={38} style={{letterSpacing: 0}}>Nombre Apellido</Titulo>
    </Toma>
  );
};

/** Dos tomas: el trabajo se acumula y, al decir «Hasta que», la cámara pasa al robot que lo ordena. */
const Cambio = () => {
  const frame = useCurrentFrame();
  const m = useMarca();
  const giro = m('Hasta que');
  const listo = m('en orden');
  return (
    <>
      <Toma a={giro} sale="empuja">
        <Titulo>Cada día, lo mismo</Titulo>
        <Lienzo>
          <Persona x={540} y={820} s={2} tinte={color.azul} gesto="duda" />
          {TAREAS.map(([t, tipo], i) => {
            const de = m(t);
            return (
              <g key={t} transform={`translate(${220 + i * 320} ${430 + 8 * latido(frame + i * 9, 40)}) scale(${rebote(frame, de)})`}>
                <rect x={-130} y={-120} width={260} height={240} rx={30} fill={color.panel} stroke={color.rojo} strokeWidth={6} />
                <Icono tipo={tipo} tinte={color.rojo} y={-25} />
                <text y={88} textAnchor="middle" fontSize={40} fontWeight={700} fill={color.texto}>{t}</text>
              </g>
            );
          })}
        </Lienzo>
      </Toma>
      <Toma de={giro} modo="empuja">
        <Titulo>Hasta que pidió ayuda</Titulo>
        <Lienzo>
          <Robot x={280} y={560} s={2} />
          <path d="M440 580 H560" stroke={color.acento} strokeWidth={12} strokeLinecap="round" strokeDasharray="4 22" strokeDashoffset={-frame * 2} />
          <Hoja x={610} y={370} w={370} h={440} filas={[0.9, 0.7, 0.95, 0.6, 0.8]} tinte={color.verde} avance={lineal(frame, giro + 12, listo)} />
        </Lienzo>
        <Centro top={900} style={salta(frame, listo)}><Chip lleno tinte={color.verde} style={{fontSize: 48}}>Todo en orden</Chip></Centro>
      </Toma>
    </>
  );
};

const Cierre = () => {
  const frame = useCurrentFrame();
  return (
    <Toma>
      <Lienzo><Persona x={540} y={480} s={2.8} tinte={color.azul} mano={progreso(frame, 10)} habla /></Lienzo>
      <Titulo top={890} size={76} style={entrada(frame, 14)}>¿Y tú qué repites?</Titulo>
      <Titulo top={1010} size={38} style={{letterSpacing: 0}}>Nombre Apellido</Titulo>
    </Toma>
  );
};

const dibujos: Record<string, () => ReactNode> = {portada: Portada, cambio: Cambio, cierre: Cierre};

export const Dibujos = () => {
  const {escena} = useEscena<EscenaDibujo>();
  const Escena = dibujos[escena.dibujo];
  if (!Escena) {
    throw new Error(`Dibujo desconocido «${escena.dibujo}». Disponibles: ${Object.keys(dibujos).join(', ')}`);
  }
  return <Marco><Escena /></Marco>;
};
