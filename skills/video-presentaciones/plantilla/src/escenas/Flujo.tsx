import {useCurrentFrame} from 'remotion';
import {entrada, progreso} from '../anim';
import {Flecha} from '../componentes/Diagrama';
import {Icono} from '../componentes/Iconos';
import {Marco} from '../componentes/Marco';
import {useArea, useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaFlujo} from '../guion';
import {ciclo, color, tono} from '../tema';

/** Flujo de pasos: cajas unidas por flechas que se dibujan al avanzar la narración. */
export const Flujo = () => {
  const frame = useCurrentFrame();
  const {vertical, diapositiva} = useLienzo();
  const area = useArea();
  const {escena} = useEscena<EscenaFlujo>();
  const {pasos} = escena;
  const n = pasos.length;
  const tiempos = useTiempos(pasos);

  // En horizontal las cajas van en fila; en vertical, en columna.
  const hueco = vertical ? 46 : n > 4 ? 52 : 70;
  const ancho = vertical ? area.ancho : Math.min(400, (area.ancho - hueco * (n - 1)) / n);
  const alto = vertical ? Math.min(220, (area.alto - hueco * (n - 1)) / n) : Math.min(360, area.alto);
  const largo = (vertical ? alto : ancho) * n + hueco * (n - 1);
  const x0 = vertical ? 0 : (area.ancho - largo) / 2;
  const y0 = vertical ? (area.alto - largo) / 2 : (area.alto - alto) / 2;
  const caja = (i: number) => ({
    x: vertical ? x0 : x0 + i * (ancho + hueco),
    y: vertical ? y0 + i * (alto + hueco) : y0,
  });
  const compacto = !vertical && n > 4;

  return (
    <Marco>
      <div style={{position: 'absolute', left: area.x, top: area.y, width: area.ancho, height: area.alto}}>
        <svg width={area.ancho} height={area.alto} style={{position: 'absolute', overflow: 'visible'}}>
          {pasos.slice(1).map((_, i) => {
            const a = caja(i);
            const b = caja(i + 1);
            return (
              <Flecha
                key={i}
                p={progreso(frame, tiempos[i + 1] - 12, 12)}
                tono={color.tenue}
                puntos={
                  vertical
                    ? [
                        [a.x + ancho / 2, a.y + alto + 6],
                        [b.x + ancho / 2, b.y - 8],
                      ]
                    : [
                        [a.x + ancho + 8, a.y + alto / 2],
                        [b.x - 10, b.y + alto / 2],
                      ]
                }
              />
            );
          })}
        </svg>
        {pasos.map((paso, i) => {
          const tinte = tono(paso.tono, ciclo[i % ciclo.length]);
          // Resalta el paso del que se está hablando.
          const activo = diapositiva
            ? 0
            : progreso(frame, tiempos[i], 12) - (i < n - 1 ? progreso(frame, tiempos[i + 1], 12) : 0);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: caja(i).x,
                top: caja(i).y,
                width: ancho,
                height: alto,
                boxSizing: 'border-box',
                borderRadius: 20,
                border: `3px solid ${tinte}`,
                backgroundColor: color.panel,
                boxShadow: `0 0 ${40 * activo}px ${tinte}`,
                display: 'flex',
                flexDirection: vertical ? 'row' : 'column',
                alignItems: 'center',
                justifyContent: vertical ? 'flex-start' : 'center',
                textAlign: vertical ? 'left' : 'center',
                gap: vertical ? 28 : 14,
                padding: vertical ? '16px 36px' : '20px 18px',
                ...entrada(frame, tiempos[i]),
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  top: 12,
                  fontSize: 22,
                  fontWeight: 800,
                  color: tinte,
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              {paso.icono ? <Icono nombre={paso.icono} size={compacto ? 56 : 68} color={tinte} /> : null}
              <div style={{marginLeft: vertical && !paso.icono ? 40 : 0}}>
                <div style={{fontSize: compacto ? 27 : 32, fontWeight: 700, lineHeight: 1.18, textWrap: 'balance'}}>
                  {paso.titulo}
                </div>
                {paso.detalle ? (
                  <div
                    style={{
                      fontSize: compacto ? 21 : 24,
                      color: color.tenue,
                      lineHeight: 1.28,
                      marginTop: 8,
                      textWrap: 'balance',
                    }}
                  >
                    {paso.detalle}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Marco>
  );
};
