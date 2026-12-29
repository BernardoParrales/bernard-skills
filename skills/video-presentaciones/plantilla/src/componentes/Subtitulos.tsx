import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useEscena, useLienzo} from '../contexto';

/** Subtítulos quemados, sincronizados con los tiempos por palabra de edge-tts. */
export const Subtitulos = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {ancho, alto, vertical} = useLienzo();
  const {pista} = useEscena();
  const ms = (frame / fps - pista.entradaS) * 1000;
  const actual = pista.subtitulos.find((s) => ms >= s.startMs && ms < s.endMs);
  if (!actual) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: vertical ? (alto < 1500 ? 64 : 150) : 56,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          maxWidth: ancho - (vertical ? 100 : 440),
          padding: '14px 34px',
          borderRadius: 14,
          backgroundColor: 'rgba(4, 10, 20, 0.82)',
          color: '#F2F6FC',
          fontSize: vertical ? 46 : 40,
          fontWeight: 500,
          lineHeight: 1.3,
          textAlign: 'center',
          textWrap: 'balance',
        }}
      >
        {actual.text}
      </div>
    </div>
  );
};
