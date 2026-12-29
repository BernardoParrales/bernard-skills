import {useCurrentFrame} from 'remotion';
import {entrada, progreso} from '../anim';
import {Area, Marco} from '../componentes/Marco';
import {useEscena, useLienzo} from '../contexto';
import type {EscenaCita} from '../guion';
import {color, fuente} from '../tema';

/** Cita o testimonio a pantalla completa. */
export const Cita = () => {
  const frame = useCurrentFrame();
  const {vertical} = useLienzo();
  const {escena} = useEscena<EscenaCita>();
  const larga = escena.cita.length > 170;
  return (
    <Marco>
      <Area style={{flexDirection: 'column', alignItems: vertical ? 'stretch' : 'center'}}>
        <div style={{maxWidth: 1420}}>
          <div
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 240,
              lineHeight: 0.8,
              height: 120,
              color: color.acento,
              ...entrada(frame, 6),
            }}
          >
            “
          </div>
          <div
            style={{
              fontFamily: fuente.titulos,
              fontSize: larga ? 46 : vertical ? 54 : 60,
              fontWeight: 600,
              lineHeight: 1.28,
              textWrap: 'balance',
              ...entrada(frame, 14, 34),
            }}
          >
            {escena.cita}
          </div>
          {escena.autor ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 52, ...entrada(frame, 34)}}>
              <div
                style={{
                  width: 8,
                  height: 76 * progreso(frame, 34, 20),
                  borderRadius: 4,
                  backgroundColor: color.acento,
                }}
              />
              <div>
                <div style={{fontSize: 34, fontWeight: 700}}>{escena.autor}</div>
                {escena.cargo ? (
                  <div style={{fontSize: 27, color: color.tenue, marginTop: 4}}>{escena.cargo}</div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </Area>
    </Marco>
  );
};
