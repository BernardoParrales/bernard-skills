import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {progreso} from '../anim';
import {Marco} from '../componentes/Marco';
import {useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaRecorrido} from '../guion';
import {alfa, color, fuente} from '../tema';

const ALTO_BARRA = 54;
const ALTO = 836;
const VIAJE = 24;

/** Recorrido de la app: capturas reales paso a paso, con cursor, clics y resaltados sincronizados con la voz. */
export const Recorrido = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {diapositiva, ancho} = useLienzo();
  const {escena} = useEscena<EscenaRecorrido>();
  const {pasos, vista} = escena;
  const tiempos = useTiempos(pasos).map((t, i) => (i === 0 ? 0 : t));
  const escala = ALTO / vista.alto;
  const w = vista.ancho * escala;

  let actual = 0;
  tiempos.forEach((t, i) => {
    if (frame >= t) actual = i;
  });
  if (diapositiva) actual = pasos.length - 1;
  const paso = pasos[actual];

  // Posición del cursor: viaja hacia el clic de cada paso justo antes de pasar al siguiente.
  let cx = vista.ancho * 0.62;
  let cy = vista.alto * 0.72;
  let onda: {x: number; y: number; p: number} | null = null;
  pasos.forEach((p, i) => {
    if (!p.clic || i + 1 >= pasos.length) return;
    const fin = tiempos[i + 1] - 5;
    const ini = Math.max(tiempos[i] + 4, fin - VIAJE);
    if (frame >= ini) {
      const t = interpolate(frame, [ini, Math.max(ini + 1, fin)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      cx += (p.clic[0] - cx) * t;
      cy += (p.clic[1] - cy) * t;
    }
    if (frame >= fin && frame < fin + 16) onda = {x: p.clic[0], y: p.clic[1], p: (frame - fin) / 16};
  });
  const ondaVisible = onda as {x: number; y: number; p: number} | null;

  const marcoResalte = paso.resalta;
  const pr = progreso(frame, tiempos[actual] + 10, 14);
  const pie = paso.nota ?? null;

  return (
    <Marco>
      <div
        style={{
          position: 'absolute',
          left: (ancho - w) / 2,
          top: 34,
          width: w,
          height: ALTO + ALTO_BARRA,
          borderRadius: 18,
          overflow: 'hidden',
          border: `2px solid ${color.borde}`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
          backgroundColor: color.panel,
        }}
      >
        <div style={{height: ALTO_BARRA, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', backgroundColor: color.panelClaro}}>
          {[color.rojo, color.ambar, color.verde].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, backgroundColor: c}} />
          ))}
          <div style={{marginLeft: 16, flex: 1, height: 34, borderRadius: 17, backgroundColor: color.fondo, color: color.tenue, fontSize: 20, display: 'flex', alignItems: 'center', padding: '0 20px'}}>
            {paso.url}
          </div>
          <div style={{fontFamily: fuente.titulos, fontSize: 21, fontWeight: 700, color: color.fondo, backgroundColor: color.acento, borderRadius: 8, padding: '5px 14px'}}>
            {escena.seccion}
          </div>
        </div>
        <div style={{position: 'relative', width: w, height: ALTO, overflow: 'hidden', backgroundColor: '#fff'}}>
          {pasos.map((p, i) => {
            if (i !== actual && i !== actual - 1) return null;
            const op = i === actual ? (i === 0 || diapositiva ? 1 : interpolate(frame, [tiempos[i], tiempos[i] + 6], [0, 1], {extrapolateRight: 'clamp'})) : 1;
            return <Img key={i} src={staticFile(p.img)} style={{position: 'absolute', left: 0, top: 0, width: w, height: ALTO, opacity: op}} />;
          })}
          {marcoResalte && !diapositiva ? (
            <div
              style={{
                position: 'absolute',
                left: marcoResalte[0] * escala - 8,
                top: marcoResalte[1] * escala - 8,
                width: marcoResalte[2] * escala + 16,
                height: marcoResalte[3] * escala + 16,
                borderRadius: 14,
                border: `5px solid ${color.ambar}`,
                boxShadow: `0 0 0 4000px ${alfa('#0A1628', 0.34 * pr)}`,
                opacity: pr,
              }}
            />
          ) : null}
          {ondaVisible ? (
            <div
              style={{
                position: 'absolute',
                left: ondaVisible.x * escala - 44,
                top: ondaVisible.y * escala - 44,
                width: 88,
                height: 88,
                borderRadius: 44,
                border: `6px solid ${color.ambar}`,
                scale: 0.3 + ondaVisible.p,
                opacity: 1 - ondaVisible.p,
              }}
            />
          ) : null}
          {diapositiva || frame > durationInFrames - 6 ? null : (
            <svg width={40} height={48} viewBox="0 0 20 24" style={{position: 'absolute', left: cx * escala - 4, top: cy * escala - 3, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.45))'}}>
              <path d="M2 1 L2 18 L6.6 13.9 L9.6 21 L12.6 19.7 L9.6 12.8 L15.8 12.6 Z" fill="#111" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
            </svg>
          )}
          {pie ? (
            <div style={{position: 'absolute', right: 20, bottom: 18, fontSize: 24, fontWeight: 600, color: color.texto, backgroundColor: alfa('#0A1628', 0.9), borderRadius: 12, padding: '10px 20px', opacity: pr}}>
              {pie}
            </div>
          ) : null}
        </div>
      </div>
    </Marco>
  );
};
