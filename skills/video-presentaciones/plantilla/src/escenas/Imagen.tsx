import {Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {entrada} from '../anim';
import {Area, Marco} from '../componentes/Marco';
import {useEscena, useLienzo} from '../contexto';
import type {EscenaImagen} from '../guion';
import {color} from '../tema';

/** Imagen o captura de pantalla con zoom lento (efecto Ken Burns) y pie opcional. */
export const Imagen = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {escena} = useEscena<EscenaImagen>();
  const {desde = 1, hasta = 1.14, foco = [50, 50]} = escena.zoom ?? {};
  const conMarco = escena.marco !== 'ninguno';
  // En las diapositivas la imagen se muestra completa, sin el acercamiento final.
  const {diapositiva} = useLienzo();
  return (
    <Marco>
      <Area style={{flexDirection: 'column', alignItems: 'stretch', gap: 22}}>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 20,
            overflow: 'hidden',
            border: conMarco ? `2px solid ${color.borde}` : 'none',
            backgroundColor: conMarco ? color.panel : 'transparent',
            boxShadow: conMarco ? '0 30px 80px rgba(0, 0, 0, 0.45)' : 'none',
            ...entrada(frame, 6, 30),
          }}
        >
          {conMarco ? (
            <div
              style={{
                height: 50,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 20px',
                backgroundColor: color.panelClaro,
              }}
            >
              {[color.rojo, color.ambar, color.verde].map((c) => (
                <div key={c} style={{width: 15, height: 15, borderRadius: 8, backgroundColor: c}} />
              ))}
            </div>
          ) : null}
          <div style={{flex: 1, minHeight: 0, overflow: 'hidden', position: 'relative'}}>
            <Img
              src={staticFile(escena.src)}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                objectFit: escena.ajuste === 'contener' ? 'contain' : 'cover',
                objectPosition: 'top center',
                transformOrigin: `${foco[0]}% ${foco[1]}%`,
                scale: diapositiva
                  ? desde
                  : interpolate(frame, [0, durationInFrames], [desde, hasta], {extrapolateRight: 'clamp'}),
              }}
            />
          </div>
        </div>
        {escena.pie ? (
          <div style={{fontSize: 28, color: color.tenue, textAlign: 'center', ...entrada(frame, 20)}}>{escena.pie}</div>
        ) : null}
      </Area>
    </Marco>
  );
};
