import {useCurrentFrame} from 'remotion';
import {entrada, mezclar, progreso} from '../anim';
import {Area, Marco, panel} from '../componentes/Marco';
import {useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaChecklist} from '../guion';
import {alfa, color} from '../tema';

/** Lista de verificación (próximos pasos, requisitos, acuerdos): cada casilla se marca a su turno. */
export const Checklist = () => {
  const frame = useCurrentFrame();
  const {vertical} = useLienzo();
  const {escena} = useEscena<EscenaChecklist>();
  const {items} = escena;
  const tiempos = useTiempos(items);
  const compacto = items.length > 5;
  return (
    <Marco>
      <Area style={{flexDirection: 'column', gap: compacto ? 14 : 20}}>
        {items.map((item, i) => {
          const marcado = progreso(frame, tiempos[i] + 10, 14);
          return (
            <div
              key={i}
              style={{
                ...panel,
                width: vertical ? '100%' : 1340,
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                padding: compacto ? '14px 28px' : '20px 30px',
                ...entrada(frame, tiempos[i]),
              }}
            >
              <svg width={54} height={54} viewBox="0 0 54 54" style={{flexShrink: 0}}>
                <rect
                  x={3}
                  y={3}
                  width={48}
                  height={48}
                  rx={13}
                  fill={alfa(color.acento, 0.9 * marcado)}
                  stroke={mezclar(color.borde, color.acento, marcado)}
                  strokeWidth={3}
                />
                <path
                  d="M15 28l8 8 16-17"
                  fill="none"
                  stroke={color.fondo}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - marcado}
                  opacity={marcado > 0 ? 1 : 0}
                />
              </svg>
              <div style={{flex: 1}}>
                <div style={{fontSize: compacto ? 30 : 34, fontWeight: 700, lineHeight: 1.2}}>{item.texto}</div>
                {item.detalle ? (
                  <div style={{fontSize: compacto ? 23 : 26, color: color.tenue, lineHeight: 1.3, marginTop: 4}}>
                    {item.detalle}
                  </div>
                ) : null}
              </div>
              {item.etiqueta ? (
                <div
                  style={{
                    fontSize: 23,
                    fontWeight: 700,
                    color: color.acento,
                    border: `2px solid ${alfa(color.acento, 0.5)}`,
                    borderRadius: 999,
                    padding: '6px 20px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.etiqueta}
                </div>
              ) : null}
            </div>
          );
        })}
      </Area>
    </Marco>
  );
};
