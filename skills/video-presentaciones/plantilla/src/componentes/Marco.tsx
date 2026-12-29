import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {useArea, useEscena, useLienzo} from '../contexto';
import {guion} from '../guion';
import {color, fuente} from '../tema';
import {Subtitulos} from './Subtitulos';

/** Logo del tema (tema.logo); no dibuja nada si el guion no define uno. */
export const Logo = ({alto, style}: {alto: number; style?: CSSProperties}) =>
  guion.tema?.logo ? (
    <Img src={staticFile(guion.tema.logo)} style={{height: alto, width: 'auto', ...style}} />
  ) : null;

const Encabezado = () => {
  const {escena, numero} = useEscena();
  const {vertical} = useLienzo();
  const margen = vertical ? 64 : 96;
  if (!escena.titulo) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: margen,
        right: margen,
        top: vertical ? 96 : 64,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
      }}
    >
      <div
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: color.fondo,
          backgroundColor: color.acento,
          borderRadius: 8,
          padding: '6px 14px',
          letterSpacing: 1,
        }}
      >
        {String(numero).padStart(2, '0')}
      </div>
      <div style={{flex: 1, fontFamily: fuente.titulos, fontSize: 44, fontWeight: 700, lineHeight: 1.1}}>
        {escena.titulo}
      </div>
      <Logo alto={52} style={{opacity: 0.9}} />
    </div>
  );
};

/** Contenido de la escena con desvanecido de entrada y salida. */
const Desvanecido = ({children}: {children: ReactNode}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {diapositiva} = useLienzo();
  const {indice} = useEscena();
  return (
    <AbsoluteFill
      style={{
        opacity: diapositiva
          ? 1
          : interpolate(frame, [0, 6, durationInFrames - 6, durationInFrames - 1], [indice === 0 ? 1 : 0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Marco común de cada escena: encabezado, contenido, voz y subtítulos. */
export const Marco = ({children}: {children: ReactNode}) => {
  const {fps} = useVideoConfig();
  const {pista} = useEscena();
  const {diapositiva, subtitulos} = useLienzo();
  return (
    <AbsoluteFill>
      <Desvanecido>
        <Encabezado />
        {children}
      </Desvanecido>
      {pista.audio && !diapositiva ? (
        <Audio name="Voz" from={Math.round(pista.entradaS * fps)} src={staticFile(pista.audio)} />
      ) : null}
      {subtitulos ? <Subtitulos /> : null}
    </AbsoluteFill>
  );
};

/** Caja que ocupa la zona de contenido y centra a sus hijos. */
export const Area = ({children, style}: {children: ReactNode; style?: CSSProperties}) => {
  const area = useArea();
  return (
    <div
      style={{
        position: 'absolute',
        left: area.x,
        top: area.y,
        width: area.ancho,
        height: area.alto,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Estilo base de un panel (tarjeta) del tema. */
export const panel: CSSProperties = {
  boxSizing: 'border-box',
  borderRadius: 22,
  backgroundColor: color.panel,
  border: `2px solid ${color.borde}`,
};
