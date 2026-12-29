import type {ReactNode} from 'react';
import {AbsoluteFill, Sequence, Series, useCurrentFrame, useVideoConfig} from 'remotion';
import {type DatosEscena, EscenaCtx, LienzoCtx} from './contexto';
import {tipos} from './escenas';
import {guion} from './guion';
import {fotogramasEscena, obtenerPistas} from './narracion';
import {alfa, color, fuente} from './tema';

export type PropsVideo = {
  /** Fuerza el formato; null respeta `meta.resolucion` del guion. */
  formato: 'horizontal' | 'vertical' | null;
  /** Ignora los audios y usa duraciones fijas (también `meta.sinVoz` en el guion). */
  sinVoz: boolean;
  /** Duración real (segundos) del MP3 de cada escena; la mide `calculateMetadata`. */
  duracionesAudio: (number | null)[];
};

const Fondo = () => {
  const linea = alfa(color.texto, 0.03);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 20% 0%, ${color.fondo2} 0%, ${color.fondo} 62%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${linea} 1px, transparent 1px), linear-gradient(90deg, ${linea} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />
    </AbsoluteFill>
  );
};

const BarraProgreso = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        height: 8,
        width: `${(100 * frame) / Math.max(1, durationInFrames - 1)}%`,
        backgroundColor: color.acento,
      }}
    />
  );
};

/**
 * Lienzo de diseño: las escenas se maquetan siempre con el lado corto en 1080 px
 * (1920×1080 o 1080×1920) y se escalan a la resolución real de salida.
 */
const Escenario = ({diapositiva, children}: {diapositiva: boolean; children: ReactNode}) => {
  const {width, height} = useVideoConfig();
  const escala = Math.min(width, height) / 1080;
  const lienzo = {
    ancho: width / escala,
    alto: height / escala,
    vertical: height > width,
    diapositiva,
    subtitulos: !diapositiva && guion.meta.subtitulos !== false,
  };
  return (
    <AbsoluteFill style={{backgroundColor: color.fondo}}>
      <div
        style={{
          position: 'absolute',
          width: lienzo.ancho,
          height: lienzo.alto,
          scale: escala,
          transformOrigin: '0 0',
          overflow: 'hidden',
          fontFamily: fuente.texto,
          color: color.texto,
        }}
      >
        <LienzoCtx.Provider value={lienzo}>
          <Fondo />
          {children}
        </LienzoCtx.Provider>
      </div>
    </AbsoluteFill>
  );
};

const useEscenas = ({sinVoz, duracionesAudio}: PropsVideo) => {
  const {fps} = useVideoConfig();
  const pistas = obtenerPistas(sinVoz);
  let numero = 0;
  return guion.escenas.map((escena, indice) => {
    const Componente = tipos[escena.tipo];
    if (!Componente) {
      throw new Error(
        `Tipo de escena desconocido «${escena.tipo}» (escena «${escena.id}»). Disponibles: ${Object.keys(tipos).join(', ')}`,
      );
    }
    const datos: DatosEscena = {
      indice,
      numero: escena.titulo ? ++numero : numero,
      escena,
      pista: pistas[indice],
    };
    return {
      datos,
      Componente,
      fotogramas: fotogramasEscena(pistas[indice], duracionesAudio[indice] ?? null, fps),
    };
  });
};

/** Video completo: una escena tras otra, con voz, subtítulos y barra de progreso. */
export const Presentacion = (props: PropsVideo) => {
  const escenas = useEscenas(props);
  return (
    <Escenario diapositiva={false}>
      <Series>
        {escenas.map(({datos, Componente, fotogramas}) => (
          <Series.Sequence
            key={datos.escena.id}
            name={`${datos.indice + 1} · ${datos.escena.titulo ?? datos.escena.id}`}
            durationInFrames={fotogramas}
          >
            <EscenaCtx.Provider value={datos}>
              <Componente />
            </EscenaCtx.Provider>
          </Series.Sequence>
        ))}
      </Series>
      <BarraProgreso />
    </Escenario>
  );
};

/** Diapositivas: el fotograma N muestra la escena N en su estado final, sin voz ni subtítulos. */
export const Diapositivas = (props: PropsVideo) => {
  const frame = useCurrentFrame();
  const escenas = useEscenas(props);
  const {datos, Componente, fotogramas} = escenas[Math.min(frame, escenas.length - 1)];
  return (
    <Escenario diapositiva>
      {/* El «from» negativo hace que este fotograma coincida con el último de la escena. */}
      <Sequence key={datos.escena.id} from={frame - (fotogramas - 1)} durationInFrames={fotogramas}>
        <EscenaCtx.Provider value={datos}>
          <Componente />
        </EscenaCtx.Provider>
      </Sequence>
    </Escenario>
  );
};
