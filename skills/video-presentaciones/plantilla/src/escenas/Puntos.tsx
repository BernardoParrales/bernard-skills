import {useCurrentFrame} from 'remotion';
import {entrada} from '../anim';
import {Icono} from '../componentes/Iconos';
import {Area, Marco, panel} from '../componentes/Marco';
import {useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaPuntos} from '../guion';
import {alfa, ciclo, color, fuente, tono} from '../tema';

/** Lista de puntos (viñetas) con icono o número. */
export const Puntos = () => {
  const frame = useCurrentFrame();
  const {vertical} = useLienzo();
  const {escena} = useEscena<EscenaPuntos>();
  const tiempos = useTiempos(escena.puntos);
  const columnas = !vertical && escena.puntos.length > 4 ? 2 : 1;
  return (
    <Marco>
      <Area>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columnas}, 1fr)`,
            gap: 24,
            width: columnas === 1 && !vertical ? 1300 : '100%',
          }}
        >
          {escena.puntos.map((punto, i) => {
            const tinte = tono(punto.tono, ciclo[i % ciclo.length]);
            return (
              <div
                key={i}
                style={{
                  ...panel,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                  padding: '24px 32px',
                  ...entrada(frame, tiempos[i]),
                }}
              >
                <div
                  style={{
                    width: 78,
                    height: 78,
                    flexShrink: 0,
                    borderRadius: 20,
                    backgroundColor: alfa(tinte, 0.16),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fuente.titulos,
                    fontSize: 38,
                    fontWeight: 800,
                    color: tinte,
                  }}
                >
                  {punto.icono ? <Icono nombre={punto.icono} size={46} color={tinte} /> : i + 1}
                </div>
                <div>
                  <div style={{fontSize: 34, fontWeight: 700, lineHeight: 1.2}}>{punto.titulo}</div>
                  {punto.detalle ? (
                    <div style={{fontSize: 26, color: color.tenue, lineHeight: 1.3, marginTop: 6}}>{punto.detalle}</div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </Area>
    </Marco>
  );
};
