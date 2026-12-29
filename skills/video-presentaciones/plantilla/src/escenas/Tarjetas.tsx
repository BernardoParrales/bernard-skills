import {useCurrentFrame} from 'remotion';
import {entrada} from '../anim';
import {Icono} from '../componentes/Iconos';
import {Area, Marco, panel} from '../componentes/Marco';
import {useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaTarjetas} from '../guion';
import {ciclo, color, tono} from '../tema';

/** Tarjetas en rejilla: alcance por bloques, beneficios, planes, equipo… */
export const Tarjetas = () => {
  const frame = useCurrentFrame();
  const {vertical} = useLienzo();
  const {escena} = useEscena<EscenaTarjetas>();
  const {tarjetas} = escena;
  const n = tarjetas.length;
  const tiempos = useTiempos(tarjetas);
  const columnas = vertical ? (n > 3 ? 2 : 1) : n > 4 ? Math.ceil(n / 2) : n;
  const compacto = vertical ? columnas === 2 : n > 3;
  return (
    <Marco>
      <Area>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columnas}, 1fr)`,
            gap: 30,
            width: !vertical && n < 3 ? 1200 : '100%',
          }}
        >
          {tarjetas.map((tarjeta, i) => {
            const tinte = tono(tarjeta.tono, ciclo[i % ciclo.length]);
            return (
              <div
                key={i}
                style={{
                  ...panel,
                  borderTop: `8px solid ${tinte}`,
                  padding: compacto ? '24px 26px' : '32px 34px',
                  ...entrada(frame, tiempos[i], 34),
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 50}}>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 800,
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                      color: tinte,
                    }}
                  >
                    {tarjeta.etiqueta}
                  </div>
                  {tarjeta.icono ? <Icono nombre={tarjeta.icono} size={48} color={tinte} /> : null}
                </div>
                <div style={{fontSize: compacto ? 30 : 36, fontWeight: 700, lineHeight: 1.18, marginTop: 14}}>
                  {tarjeta.titulo}
                </div>
                {tarjeta.detalle ? (
                  <div style={{fontSize: compacto ? 23 : 26, color: color.tenue, lineHeight: 1.3, marginTop: 10}}>
                    {tarjeta.detalle}
                  </div>
                ) : null}
                {(tarjeta.puntos ?? []).map((punto, j) => (
                  <div
                    key={j}
                    style={{
                      display: 'flex',
                      gap: 12,
                      fontSize: compacto ? 22 : 25,
                      lineHeight: 1.3,
                      marginTop: j === 0 ? 18 : 9,
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: tinte,
                        flexShrink: 0,
                        marginTop: '0.5em',
                      }}
                    />
                    {punto}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Area>
    </Marco>
  );
};
